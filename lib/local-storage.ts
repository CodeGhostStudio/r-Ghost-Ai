import {
  ChatMessage,
  ChatSession,
  DEFAULT_WORKSPACE_CONFIG,
  Persona,
  RedditEntry,
  WorkspaceConfig,
} from '@/types/studio';

const KEYS = {
  config: 'rghost_config_v1',
  personas: 'rghost_personas_v1',
  chats: 'rghost_chats_v1',
  messages: 'rghost_messages_v1',
  reddit: 'rghost_reddit_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateLocalId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function loadLocalConfig(): WorkspaceConfig {
  const stored = readJson<Partial<WorkspaceConfig>>(KEYS.config, {});
  return { ...DEFAULT_WORKSPACE_CONFIG, ...stored };
}

export function saveLocalConfig(config: WorkspaceConfig): void {
  writeJson(KEYS.config, config);
}

export function loadLocalPersonas(): Persona[] {
  return readJson<Persona[]>(KEYS.personas, []);
}

export function saveLocalPersonas(personas: Persona[]): void {
  writeJson(KEYS.personas, personas);
}

export function loadLocalChats(): ChatSession[] {
  return readJson<ChatSession[]>(KEYS.chats, []);
}

export function saveLocalChats(chats: ChatSession[]): void {
  writeJson(KEYS.chats, chats);
}

export function loadLocalMessagesMap(): Record<string, ChatMessage[]> {
  return readJson<Record<string, ChatMessage[]>>(KEYS.messages, {});
}

export function saveLocalMessagesForChat(chatId: string, msgs: ChatMessage[]): void {
  const map = loadLocalMessagesMap();
  const compact = msgs.map((m) =>
    m.media && m.media.url.startsWith('data:')
      ? {
          ...m,
          media: undefined,
          content: m.content || `[${m.media.kind.toUpperCase()}${m.media.meta ? ` · ${m.media.meta}` : ''}]`,
        }
      : m
  );
  map[chatId] = compact;
  writeJson(KEYS.messages, map);
}

export function deleteLocalChatMessages(chatId: string): void {
  const map = loadLocalMessagesMap();
  delete map[chatId];
  writeJson(KEYS.messages, map);
}

export function loadLocalRedditEntries(): RedditEntry[] {
  return readJson<RedditEntry[]>(KEYS.reddit, []);
}

export function saveLocalRedditEntries(entries: RedditEntry[]): void {
  writeJson(KEYS.reddit, entries);
}
