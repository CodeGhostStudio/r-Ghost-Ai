'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import {
  ChatMessage,
  ChatSession,
  DEFAULT_WORKSPACE_CONFIG,
  Persona,
  RedditEntry,
  RedditStatus,
  ReplyMode,
  WorkspaceConfig,
} from '@/types/studio';

function clampInt(value: number, min: number, max: number): number {
  const num = Number.isFinite(value) ? Math.round(value) : min;
  return Math.max(min, Math.min(max, num));
}

function sanitizeRules(rules: string[]): string[] {
  return rules
    .map((r) => String(r).slice(0, 400))
    .filter((r) => r.trim().length > 0)
    .slice(0, 20);
}

function sanitizeConfig(config: WorkspaceConfig): WorkspaceConfig {
  return {
    model: (config.model || 'gemini-4-hydrogen').trim().slice(0, 64) || 'gemini-4-hydrogen',
    thinkingLevel: config.thinkingLevel || 'LOW',
    streaming: Boolean(config.streaming),
    markdownEnabled: Boolean(config.markdownEnabled),
    saveHistory: Boolean(config.saveHistory),
    systemInstruction: String(config.systemInstruction || '').slice(0, 8000),
    structuralRules: sanitizeRules(config.structuralRules || []),
    outputFormat: config.outputFormat || 'prose',
    customFormatTemplate: String(config.customFormatTemplate || '').slice(0, 2000),
    activePersonaId: String(config.activePersonaId || '').slice(0, 128),
    customApiKey: String(config.customApiKey || '').trim().slice(0, 200),
  };
}

function toTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function generateFirestoreId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export async function checkAdminAccess(uid: string, email: string | null): Promise<boolean> {
  if (email === 'codeghostdev@gmail.com') return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function loadWorkspaceConfig(uid: string): Promise<WorkspaceConfig> {
  const userConfigPath = `users/${uid}/settings/config`;
  try {
    const userSnap = await getDoc(doc(db, 'users', uid, 'settings', 'config'));
    if (userSnap.exists()) {
      return sanitizeConfig({
        ...DEFAULT_WORKSPACE_CONFIG,
        ...(userSnap.data() as Partial<WorkspaceConfig>),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userConfigPath);
  }

  const appConfigPath = 'appConfig/default';
  try {
    const appSnap = await getDoc(doc(db, 'appConfig', 'default'));
    if (appSnap.exists()) {
      return sanitizeConfig({
        ...DEFAULT_WORKSPACE_CONFIG,
        ...(appSnap.data() as Partial<WorkspaceConfig>),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, appConfigPath);
  }

  return DEFAULT_WORKSPACE_CONFIG;
}

export async function saveUserWorkspaceConfig(
  uid: string,
  config: WorkspaceConfig
): Promise<void> {
  const path = `users/${uid}/settings/config`;
  const clean = sanitizeConfig(config);
  const ref = doc(db, 'users', uid, 'settings', 'config');

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGlobalAppConfig(
  uid: string,
  config: WorkspaceConfig
): Promise<void> {
  const path = 'appConfig/default';
  const clean = sanitizeConfig(config);
  try {
    await setDoc(doc(db, 'appConfig', 'default'), {
      ...clean,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listPersonas(uid: string): Promise<Persona[]> {
  const path = `users/${uid}/personas`;
  try {
    const q = query(collection(db, 'users', uid, 'personas'), where('ownerId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Persona, 'id'>) }))
      .sort((a, b) => toTimestampMs(b.updatedAt) - toTimestampMs(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePersona(
  uid: string,
  persona: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }
): Promise<Persona> {
  const id = persona.id || generateFirestoreId('persona');
  const path = `users/${uid}/personas/${id}`;
  const clean = {
    name: (persona.name || 'Untitled Persona').trim().slice(0, 60) || 'Untitled Persona',
    role: String(persona.role || '').trim().slice(0, 120),
    instructions: String(persona.instructions || '').trim().slice(0, 4000),
    conciseness: clampInt(persona.conciseness, 0, 100),
    formality: clampInt(persona.formality, 0, 100),
    creativity: clampInt(persona.creativity, 0, 100),
  };

  try {
    const ref = doc(db, 'users', uid, 'personas', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    return { id, ownerId: uid, ...clean };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePersona(uid: string, personaId: string): Promise<void> {
  const path = `users/${uid}/personas/${personaId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'personas', personaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listChats(uid: string): Promise<ChatSession[]> {
  const path = `users/${uid}/chats`;
  try {
    const q = query(collection(db, 'users', uid, 'chats'), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ChatSession, 'id'>) }))
      .sort((a, b) => toTimestampMs(b.updatedAt) - toTimestampMs(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createChatSession(
  uid: string,
  chatId: string,
  title: string,
  personaId: string,
  model: string
): Promise<void> {
  const path = `users/${uid}/chats/${chatId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'chats', chatId), {
      ownerId: uid,
      title: (title || 'New Chat').trim().slice(0, 120) || 'New Chat',
      personaId: personaId.slice(0, 128),
      model: model.slice(0, 64) || 'gemini-4-hydrogen',
      messageCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateChatMetadata(
  uid: string,
  chatId: string,
  messageCount: number,
  model: string,
  personaId: string
): Promise<void> {
  const path = `users/${uid}/chats/${chatId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'chats', chatId), {
      messageCount: clampInt(messageCount, 0, 5000),
      model: model.slice(0, 64) || 'gemini-4-hydrogen',
      personaId: personaId.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addChatMessage(
  uid: string,
  chatId: string,
  message: ChatMessage
): Promise<void> {
  const path = `users/${uid}/chats/${chatId}/messages/${message.id}`;
  const cleanContent = (message.content || '').slice(0, 32000);
  if (!cleanContent) return;

  try {
    await setDoc(doc(db, 'users', uid, 'chats', chatId, 'messages', message.id), {
      ownerId: uid,
      chatId,
      role: message.role,
      content: cleanContent,
      model: (message.model || 'gemini-4-hydrogen').slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadChatMessages(uid: string, chatId: string): Promise<ChatMessage[]> {
  const path = `users/${uid}/chats/${chatId}/messages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chats', chatId, 'messages'),
      where('ownerId', '==', uid),
      where('chatId', '==', chatId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }))
      .sort((a, b) => toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteChatSession(uid: string, chatId: string): Promise<void> {
  const chatPath = `users/${uid}/chats/${chatId}`;
  try {
    const messagesQuery = query(
      collection(db, 'users', uid, 'chats', chatId, 'messages'),
      where('ownerId', '==', uid),
      where('chatId', '==', chatId),
      limit(100)
    );
    const msgSnap = await getDocs(messagesQuery);
    const batch = writeBatch(db);
    msgSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'chats', chatId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, chatPath);
  }
}

export async function listRedditEntries(uid: string): Promise<RedditEntry[]> {
  const path = `users/${uid}/redditEntries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'redditEntries'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<RedditEntry, 'id'>) }))
      .sort((a, b) => toTimestampMs(b.updatedAt) - toTimestampMs(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveRedditEntry(
  uid: string,
  draft: {
    id?: string;
    chatId: string;
    subreddit: string;
    replyMode: ReplyMode;
    commentUrl: string;
    note: string;
    status: RedditStatus;
  }
): Promise<RedditEntry> {
  const id = draft.id || generateFirestoreId('reddit');
  const path = `users/${uid}/redditEntries/${id}`;
  const normalizedSub = draft.subreddit.trim().replace(/^\/+/, '');
  const cleanSub = (normalizedSub.startsWith('r/') ? normalizedSub : `r/${normalizedSub}`).slice(0, 64);

  const clean = {
    chatId: String(draft.chatId || '').slice(0, 128),
    subreddit: cleanSub === 'r/' ? 'r/general' : cleanSub,
    replyMode: draft.replyMode,
    commentUrl: String(draft.commentUrl || '').trim().slice(0, 500),
    note: String(draft.note || '').trim().slice(0, 2000),
    status: draft.status,
  };

  try {
    const ref = doc(db, 'users', uid, 'redditEntries', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    return { id, ownerId: uid, ...clean };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateRedditEntryStatus(
  uid: string,
  entryId: string,
  status: RedditStatus
): Promise<void> {
  const path = `users/${uid}/redditEntries/${entryId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'redditEntries', entryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRedditEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/redditEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'redditEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

