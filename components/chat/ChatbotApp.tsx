'use client';

import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { motion, MotionConfig } from 'motion/react';
import { AlertCircle, EyeOff, Menu, SlidersHorizontal, X } from 'lucide-react';
import { auth, googleProvider } from '@/lib/firebase';
import { compileSystemPrompt } from '@/lib/prompt-compiler';
import { PRESET_PERSONAS } from '@/lib/presets';
import {
  addChatMessage,
  checkAdminAccess,
  createChatSession,
  deleteChatSession,
  deletePersona,
  deleteRedditEntry,
  generateFirestoreId,
  listChats,
  listPersonas,
  listRedditEntries,
  loadChatMessages,
  loadWorkspaceConfig,
  saveGlobalAppConfig,
  savePersona,
  saveRedditEntry,
  saveUserWorkspaceConfig,
  updateChatMetadata,
  updateRedditEntryStatus,
} from '@/lib/firestore-service';
import {
  ChatMessage,
  ChatSession,
  ChatStyleOptions,
  DEFAULT_CHAT_STYLE_OPTIONS,
  DEFAULT_MEDIA_OPTIONS,
  DEFAULT_WORKSPACE_CONFIG,
  MediaGenerationKind,
  MediaOptions,
  Persona,
  RedditEntry,
  RedditStatus,
  ReplyMode,
  WorkspaceConfig,
} from '@/types/studio';
import { BrandMark } from './BrandMark';
import { ChatComposer } from './ChatComposer';
import { HistoryDrawer } from './HistoryDrawer';
import { MessageList } from './MessageList';
import { OfflineIndicator } from '@/components/pwa/OfflineIndicator';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { StudioSheet, StudioTab } from '@/components/studio/StudioSheet';

export const ChatbotApp: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [config, setConfig] = useState<WorkspaceConfig>(DEFAULT_WORKSPACE_CONFIG);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [redditEntries, setRedditEntries] = useState<RedditEntry[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState('');
  const [replyMode, setReplyMode] = useState<ReplyMode>('new_post');
  const [styleOptions, setStyleOptions] = useState<ChatStyleOptions>(DEFAULT_CHAT_STYLE_OPTIONS);
  const [generationKind, setGenerationKind] = useState<MediaGenerationKind>('chat');
  const [mediaOptions, setMediaOptions] = useState<MediaOptions>(DEFAULT_MEDIA_OPTIONS);
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('admin');

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setIsAdmin(false);
        setPersonas([]);
        setChats([]);
        setRedditEntries([]);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    const uid = user.uid;

    (async () => {
      try {
        const [adminFlag, loadedConfig, loadedPersonas, loadedChats, loadedReddit] =
          await Promise.all([
            checkAdminAccess(uid, user.email),
            loadWorkspaceConfig(uid),
            listPersonas(uid),
            listChats(uid),
            listRedditEntries(uid),
          ]);
        if (cancelled) return;
        setIsAdmin(adminFlag);
        setConfig(loadedConfig);
        setPersonas(loadedPersonas);
        setChats(loadedChats);
        setRedditEntries(loadedReddit);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load Firebase workspace.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveChatId(null);
    setMessages([]);
    setConfig(DEFAULT_WORKSPACE_CONFIG);
  };

  const handleSaveUserConfig = async () => {
    if (!user) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await saveUserWorkspaceConfig(user.uid, config);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 1800);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveGlobalConfig = async () => {
    if (!user || !isAdmin) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await saveGlobalAppConfig(user.uid, config);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 1800);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish global settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePersona = async (
    draft: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'>
  ): Promise<Persona> => {
    if (!user) {
      const localId = draft.id || generateFirestoreId('persona');
      const localPersona: Persona = { ...draft, id: localId, ownerId: 'local' };
      setPersonas((prev) => {
        const exists = prev.some((p) => p.id === localId);
        return exists
          ? prev.map((p) => (p.id === localId ? localPersona : p))
          : [localPersona, ...prev];
      });
      return localPersona;
    }

    const saved = await savePersona(user.uid, draft);
    setPersonas((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
    return saved;
  };

  const handleDeletePersona = async (personaId: string) => {
    if (user) {
      await deletePersona(user.uid, personaId);
    }
    setPersonas((prev) => prev.filter((p) => p.id !== personaId));
    if (config.activePersonaId === personaId) {
      setConfig((prev) => ({ ...prev, activePersonaId: '' }));
    }
  };

  const handleSelectPersona = (personaId: string) => {
    setConfig((prev) => ({ ...prev, activePersonaId: personaId }));
  };

  const handleSelectChat = async (chatId: string) => {
    if (!user) return;
    setErrorMsg(null);
    setActiveChatId(chatId);
    try {
      const loaded = await loadChatMessages(user.uid, chatId);
      setMessages(loaded);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load conversation.');
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    if (!user) return;
    await deleteChatSession(user.uid, chatId);
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  };

  const handleNewChat = () => {
    if (abortRef.current) abortRef.current.abort();
    setIsGenerating(false);
    setActiveChatId(null);
    setMessages([]);
    setErrorMsg(null);
  };

  const handleSaveRedditEntry = async (draft: {
    chatId: string;
    subreddit: string;
    replyMode: ReplyMode;
    commentUrl: string;
    note: string;
    status: RedditStatus;
  }) => {
    if (!user) {
      const localEntry: RedditEntry = {
        id: generateFirestoreId('reddit'),
        ownerId: 'local',
        ...draft,
        subreddit: draft.subreddit.startsWith('r/') ? draft.subreddit : `r/${draft.subreddit}`,
      };
      setRedditEntries((prev) => [localEntry, ...prev]);
      return;
    }
    const saved = await saveRedditEntry(user.uid, draft);
    setRedditEntries((prev) => [saved, ...prev]);
  };

  const handleUpdateRedditStatus = async (entryId: string, status: RedditStatus) => {
    setRedditEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, status } : e))
    );
    if (user) {
      await updateRedditEntryStatus(user.uid, entryId, status);
    }
  };

  const handleDeleteRedditEntry = async (entryId: string) => {
    setRedditEntries((prev) => prev.filter((e) => e.id !== entryId));
    if (user) {
      await deleteRedditEntry(user.uid, entryId);
    }
  };

  const runCompletion = async (historyForApi: ChatMessage[], existingChatId: string | null) => {
    const activePersona =
      [...personas, ...PRESET_PERSONAS].find((p) => p.id === config.activePersonaId) || null;
    const systemInstruction = compileSystemPrompt(config, activePersona, replyMode, styleOptions);
    const assistantMsgId = generateFirestoreId('msg');

    setMessages([
      ...historyForApi,
      { id: assistantMsgId, role: 'assistant', content: '', model: config.model },
    ]);
    setIsGenerating(true);
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;
    let finalText = '';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi.map((m) => ({ role: m.role, content: m.content })),
          model: config.model,
          thinkingLevel: config.thinkingLevel,
          systemInstruction,
          outputFormat: config.outputFormat,
          streaming: config.streaming,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }

      if (!config.streaming || !res.body) {
        const data = (await res.json()) as { text?: string };
        finalText = data.text || '';
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: finalText } : m))
        );
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === '[DONE]') continue;
            const parsed = JSON.parse(payload) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              finalText += parsed.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, content: finalText } : m))
              );
            }
          }
        }
      }

      if (user && config.saveHistory && !isEphemeral && existingChatId && finalText.trim()) {
        await addChatMessage(user.uid, existingChatId, {
          id: assistantMsgId,
          role: 'assistant',
          content: finalText,
          model: config.model,
        });
        await updateChatMetadata(
          user.uid,
          existingChatId,
          historyForApi.length + 1,
          config.model,
          config.activePersonaId
        );
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const msg = err instanceof Error ? err.message : 'Unable to generate response.';
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => !(m.id === assistantMsgId && !m.content)));
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const runMediaGeneration = async (
    promptText: string,
    historyForApi: ChatMessage[],
    existingChatId: string | null,
    kind: 'image' | 'video' | 'audio'
  ) => {
    const assistantMsgId = generateFirestoreId('msg');
    const selectedMediaModel =
      kind === 'image'
        ? mediaOptions.imageModel
        : kind === 'video'
          ? 'gemini-omni-1.2-flash'
          : mediaOptions.audioModel;

    setMessages([
      ...historyForApi,
      { id: assistantMsgId, role: 'assistant', content: '', model: selectedMediaModel },
    ]);
    setIsGenerating(true);
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          kind,
          prompt: promptText,
          imageModel: mediaOptions.imageModel,
          aspectRatio: mediaOptions.aspectRatio,
          imageSize: mediaOptions.imageSize,
          videoDuration: mediaOptions.videoDuration,
          videoResolution: mediaOptions.videoResolution,
          audioModel: mediaOptions.audioModel,
          referenceImageData: mediaOptions.referenceImageData,
          referenceImageMimeType: mediaOptions.referenceImageMimeType,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        kind?: 'image' | 'video' | 'audio';
        model?: string;
        mediaUrl?: string;
        mimeType?: string;
        caption?: string;
        meta?: string;
      };

      if (!res.ok || !data.mediaUrl || !data.kind) {
        throw new Error(data.error || `Media generation failed (${res.status})`);
      }

      const captionText = data.caption || '';
      const resolvedModel = data.model || selectedMediaModel;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: captionText,
                model: resolvedModel,
                media: {
                  kind: data.kind!,
                  url: data.mediaUrl!,
                  mimeType: data.mimeType || 'application/octet-stream',
                  meta: data.meta,
                },
              }
            : m
        )
      );

      if (user && config.saveHistory && !isEphemeral && existingChatId) {
        const firestoreSummary = `[${data.kind.toUpperCase()}${data.meta ? ` · ${data.meta}` : ''}]${
          captionText ? `\n${captionText.slice(0, 800)}` : ''
        }`;
        await addChatMessage(user.uid, existingChatId, {
          id: assistantMsgId,
          role: 'assistant',
          content: firestoreSummary,
          model: resolvedModel,
        });
        await updateChatMetadata(
          user.uid,
          existingChatId,
          historyForApi.length + 1,
          resolvedModel,
          config.activePersonaId
        );
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const msg = err instanceof Error ? err.message : 'Unable to generate media.';
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => !(m.id === assistantMsgId && !m.content && !m.media)));
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;

    const userMessage: ChatMessage = {
      id: generateFirestoreId('msg'),
      role: 'user',
      content: trimmed,
      model: config.model,
    };

    const nextHistory = [...messages, userMessage];
    setInput('');

    let targetChatId = activeChatId;
    if (user && config.saveHistory && !isEphemeral) {
      try {
        if (!targetChatId) {
          targetChatId = generateFirestoreId('chat');
          const title = trimmed.slice(0, 60);
          await createChatSession(user.uid, targetChatId, title, config.activePersonaId, config.model);
          setActiveChatId(targetChatId);
          setChats((prev) => [
            {
              id: targetChatId!,
              ownerId: user.uid,
              title,
              personaId: config.activePersonaId,
              model: config.model,
              messageCount: 1,
            },
            ...prev,
          ]);
        }
        await addChatMessage(user.uid, targetChatId, userMessage);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to save message to Firebase.');
      }
    }

    if (generationKind !== 'chat') {
      await runMediaGeneration(trimmed, nextHistory, targetChatId, generationKind);
      return;
    }

    await runCompletion(nextHistory, targetChatId);
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (isGenerating) return;
    const truncated = messages.slice(0, assistantIndex);
    if (truncated.length === 0) return;
    await runCompletion(truncated, activeChatId);
  };

  const activePersona =
    [...personas, ...PRESET_PERSONAS].find((p) => p.id === config.activePersonaId) || null;
  const latestAssistantNote =
    [...messages].reverse().find((m) => m.role === 'assistant')?.content.slice(0, 600) || '';
  const openStudio = (tab: StudioTab) => {
    setStudioTab(tab);
    setStudioOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0d0d10] text-zinc-100">
        <OfflineIndicator />

        <header className="sticky top-0 z-30 flex w-full items-center justify-between gap-3 bg-[#0d0d10]/80 px-3 pt-safe pb-2.5 backdrop-blur-xl sm:px-5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open workspace menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181b] text-zinc-200 transition-colors hover:bg-[#222226]"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => openStudio('persona')}
            className="flex min-h-[42px] max-w-[220px] items-center gap-2 rounded-xl border border-white/[0.07] bg-[#18181b] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-[#222226]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-zinc-400" strokeWidth={1.75} />
            <span className="truncate whitespace-nowrap">
              {activePersona ? activePersona.name : 'r/Ghost Ai'}
            </span>
          </motion.button>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton compact />
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => setIsEphemeral((prev) => !prev)}
              aria-label={isEphemeral ? 'Disable temporary chat' : 'Enable temporary chat'}
              title={isEphemeral ? 'Temporary mode on' : 'Temporary mode off'}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                isEphemeral
                  ? 'border-white/30 bg-white text-black'
                  : 'border-white/[0.06] bg-[#18181b] text-zinc-300 hover:bg-[#222226]'
              }`}
            >
              <EyeOff className="h-4 w-4" strokeWidth={1.75} />
            </motion.button>
          </div>
        </header>

      <main ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex h-full flex-col items-center justify-center px-6 text-center"
          >
            <BrandMark className="h-9 w-9 text-zinc-100" />
            <h1 className="ghost-hero-text mt-4 font-display text-3xl font-normal tracking-tight sm:text-4xl">
              r/Ghost
            </h1>
          </motion.div>
        ) : (
          <MessageList
            messages={messages}
            markdownEnabled={config.markdownEnabled}
            isGenerating={isGenerating}
            onRegenerate={handleRegenerate}
          />
        )}
      </main>

      {errorMsg && (
        <div className="mx-auto mb-1 w-full max-w-3xl px-3 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-[#1c1c1e] px-3.5 py-2.5 text-xs text-red-300">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span className="truncate">{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Dismiss error"
              className="shrink-0 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <ChatComposer
        value={input}
        onChange={setInput}
        onSend={handleSend}
        onStop={() => abortRef.current?.abort()}
        onNewChat={handleNewChat}
        model={config.model}
        onSelectModel={(model) => setConfig((prev) => ({ ...prev, model }))}
        replyMode={replyMode}
        onSelectReplyMode={setReplyMode}
        styleOptions={styleOptions}
        onChangeStyleOptions={setStyleOptions}
        generationKind={generationKind}
        onSelectKind={setGenerationKind}
        mediaOptions={mediaOptions}
        onChangeMediaOptions={setMediaOptions}
        isGenerating={isGenerating}
      />

      <HistoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onNewChat={handleNewChat}
        onOpenStudio={openStudio}
        redditEntries={redditEntries}
        defaultReplyMode={replyMode}
        latestAssistantNote={latestAssistantNote}
        onSaveRedditEntry={handleSaveRedditEntry}
        onUpdateRedditStatus={handleUpdateRedditStatus}
        onDeleteRedditEntry={handleDeleteRedditEntry}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <StudioSheet
        open={studioOpen}
        activeTab={studioTab}
        onTabChange={setStudioTab}
        onClose={() => setStudioOpen(false)}
        config={config}
        onConfigChange={setConfig}
        personas={personas}
        onSelectPersona={handleSelectPersona}
        onSavePersona={handleSavePersona}
        onDeletePersona={handleDeletePersona}
        user={user}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSaveUserConfig={handleSaveUserConfig}
        onSaveGlobalConfig={handleSaveGlobalConfig}
        onResetBlank={() => setConfig(DEFAULT_WORKSPACE_CONFIG)}
        isSaving={isSaving}
        saveStatus={saveStatus}
      />
      </div>
    </MotionConfig>
  );
};
