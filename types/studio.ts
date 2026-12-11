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
  imageModel: 'dall-e-3' | 'dall-e-2';
  aspectRatio: '1:1' | '16:9' | '9:16';
  imageSize: '1K' | '2K' | '4K';
  videoDuration: '5s' | '10s' | '15s';
  videoResolution: '720p' | '1080p';
  audioModel: 'tts-1' | 'tts-1-hd';
  referenceImageData?: string;
  referenceImageMimeType?: string;
  referenceImageName?: string;
}

export const DEFAULT_MEDIA_OPTIONS: MediaOptions = {
  imageModel: 'dall-e-3',
  aspectRatio: '1:1',
  imageSize: '1K',
  videoDuration: '10s',
  videoResolution: '720p',
  audioModel: 'tts-1',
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
  openAiApiKey: string;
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
  model: 'gpt-4o-mini',
  thinkingLevel: 'LOW',
  streaming: true,
  markdownEnabled: true,
  saveHistory: true,
  systemInstruction: '',
  structuralRules: [],
  outputFormat: 'prose',
  customFormatTemplate: '',
  activePersonaId: '',
  openAiApiKey: '',
};

export const MODEL_OPTIONS = [
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini (Best Free / Fast Compatible Agent)' },
  { id: 'gpt-4o', label: 'GPT-4o' },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  { id: 'o3-mini', label: 'OpenAI o3-mini' },
] as const;
