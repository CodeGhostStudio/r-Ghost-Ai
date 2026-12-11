export type ThinkingLevelOption = 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH';
export type OutputFormatOption = 'prose' | 'bullets' | 'json' | 'custom';
export type ReplyMode = 'new_post' | 'reply_back' | 'follow_up';
export type RedditStatus = 'draft' | 'posted' | 'waiting' | 'replied';

export interface WorkspaceConfig {
  model: string;
  thinkingLevel: ThinkingLevelOption;
  streaming: boolean;
  markdownEnabled: boolean;
  saveHistory: boolean;
  systemInstruction: string;
  structuralRules: string[];
  outputFormat: OutputFormatOption;
  customFormatTemplate: string;
  activePersonaId: string;
}

export interface Persona {
  id: string;
  ownerId: string;
  name: string;
  role: string;
  instructions: string;
  conciseness: number;
  formality: number;
  creativity: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatSession {
  id: string;
  ownerId: string;
  title: string;
  personaId: string;
  model: string;
  messageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  ownerId?: string;
  chatId?: string;
  role: 'user' | 'assistant';
  content: string;
  model: string;
  createdAt?: unknown;
}

export interface RedditEntry {
  id: string;
  ownerId: string;
  chatId: string;
  subreddit: string;
  replyMode: ReplyMode;
  commentUrl: string;
  note: string;
  status: RedditStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const REPLY_MODE_OPTIONS: { id: ReplyMode; label: string; hint: string }[] = [
  { id: 'new_post', label: 'New Post', hint: 'Standalone Reddit post with title and body' },
  { id: 'reply_back', label: 'Reply Back', hint: 'Direct comment responding to a thread' },
  { id: 'follow_up', label: 'Follow Up', hint: 'Continue an ongoing comment chain' },
];

export const DEFAULT_WORKSPACE_CONFIG: WorkspaceConfig = {
  model: 'gemini-4-hydrogen',
  thinkingLevel: 'LOW',
  streaming: true,
  markdownEnabled: true,
  saveHistory: true,
  systemInstruction: '',
  structuralRules: [],
  outputFormat: 'prose',
  customFormatTemplate: '',
  activePersonaId: '',
};

export const MODEL_OPTIONS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon' },
] as const;
