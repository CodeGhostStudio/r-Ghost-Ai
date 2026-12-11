export type ThinkingLevelOption = 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH';
export type OutputFormatOption = 'prose' | 'bullets' | 'json' | 'custom';
export type ReplyMode = 'new_post' | 'reply_back' | 'follow_up';
export type RedditStatus = 'draft' | 'posted' | 'waiting' | 'replied';
export type MediaGenerationKind = 'chat' | 'image' | 'video' | 'audio';
export type CommentLength = 'short' | 'balanced' | 'long';
export type VariationCount = 1 | 3 | 5;

export interface ChatStyleOptions {
  commentLength: CommentLength;
  variationCount: VariationCount;
  useEmojis: boolean;
}

export const DEFAULT_CHAT_STYLE_OPTIONS: ChatStyleOptions = {
  commentLength: 'balanced',
  variationCount: 1,
  useEmojis: false,
};

export interface MediaAttachment {
  kind: 'image' | 'video' | 'audio';
  url: string;
  mimeType: string;
  meta?: string;
}

export interface MediaOptions {
  imageModel: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-3';
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  imageSize: '1K' | '2K' | '4K';
  videoDuration: '5s' | '10s' | '15s';
  videoResolution: '720p' | '1080p';
  audioModel: 'lyria-3-clip-preview' | 'lyria-3-pro-preview';
  referenceImageData?: string;
  referenceImageMimeType?: string;
  referenceImageName?: string;
}

export const DEFAULT_MEDIA_OPTIONS: MediaOptions = {
  imageModel: 'gemini-3.1-flash-lite-image',
  aspectRatio: '1:1',
  imageSize: '1K',
  videoDuration: '10s',
  videoResolution: '720p',
  audioModel: 'lyria-3-clip-preview',
};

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
  customApiKey: string;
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
  media?: MediaAttachment;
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

export const COMMENT_LENGTH_OPTIONS: { id: CommentLength; label: string; hint: string }[] = [
  { id: 'short', label: 'Short', hint: 'Quick and concise' },
  { id: 'balanced', label: 'Standard', hint: 'Natural mid-length' },
  { id: 'long', label: 'Long', hint: 'Detailed and engaging' },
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
  customApiKey: '',
};

export const MODEL_OPTIONS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon' },
] as const;
