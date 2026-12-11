'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  ChevronDown,
  Film,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  Music,
  Plus,
  Square,
} from 'lucide-react';
import {
  ChatStyleOptions,
  COMMENT_LENGTH_OPTIONS,
  MediaGenerationKind,
  MediaOptions,
  MODEL_OPTIONS,
  REPLY_MODE_OPTIONS,
  ReplyMode,
} from '@/types/studio';
import { FormatKind, MediaToolbar } from './MediaToolbar';
import { ReplyStylePopover } from './ReplyStylePopover';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface ChatComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSend: () => void;
  onStop: () => void;
  onNewChat: () => void;
  model: string;
  onSelectModel: (model: string) => void;
  replyMode: ReplyMode;
  onSelectReplyMode: (mode: ReplyMode) => void;
  styleOptions: ChatStyleOptions;
  onChangeStyleOptions: (next: ChatStyleOptions) => void;
  generationKind: MediaGenerationKind;
  onSelectKind: (kind: MediaGenerationKind) => void;
  mediaOptions: MediaOptions;
  onChangeMediaOptions: (next: MediaOptions) => void;
  isGenerating: boolean;
}

const PLACEHOLDERS: Record<MediaGenerationKind, string> = {
  chat: 'How can I help you today?',
  image: 'Describe the image you want to generate...',
  video: 'Describe the video scene for Flow...',
  audio: 'Describe the track, mood, or lyrics for Flow Music...',
};

const MODE_MENU_ITEMS: {
  id: MediaGenerationKind;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'chat', label: 'Chat Mode', icon: MessageSquare },
  { id: 'image', label: 'Generate Image', icon: ImageIcon },
  { id: 'video', label: 'Generate Video (Flow)', icon: Film },
  { id: 'audio', label: 'Generate Audio (Flow Music)', icon: Music },
];

export const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  onChange,
  onSend,
  onStop,
  onNewChat,
  model,
  onSelectModel,
  replyMode,
  onSelectReplyMode,
  styleOptions,
  onChangeStyleOptions,
  generationKind,
  onSelectKind,
  mediaOptions,
  onChangeMediaOptions,
  isGenerating,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [showModels, setShowModels] = useState(false);
  const [showStylePopover, setShowStylePopover] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [value]);

  const activeModelLabel =
    MODEL_OPTIONS.find((m) => m.id === model)?.label || model || 'Gemini 4 Hydrogen';
  const activeReplyLabel =
    REPLY_MODE_OPTIONS.find((r) => r.id === replyMode)?.label || 'New Post';
  const activeLengthLabel =
    COMMENT_LENGTH_OPTIONS.find((c) => c.id === styleOptions.commentLength)?.label || 'Standard';

  const styleSummaryParts = [activeReplyLabel];
  if (styleOptions.commentLength !== 'balanced') styleSummaryParts.push(activeLengthLabel);
  if (styleOptions.variationCount > 1) styleSummaryParts.push(`${styleOptions.variationCount}x`);
  if (styleOptions.useEmojis) styleSummaryParts.push('Emoji');

  const activeMediaBadge =
    generationKind === 'image'
      ? mediaOptions.imageModel === 'gemini-nano-banana-3'
        ? 'Nano Banana 3'
        : 'Flash Image'
      : generationKind === 'video'
        ? 'Flow Video'
        : 'Flow Music';

  const applyFormat = (kind: FormatKind) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const selected = value.slice(start, end);

    let insert = '';
    let nextCursorStart = start;
    let nextCursorEnd = start;

    if (kind === 'bold') {
      if (selected) {
        insert = `**${selected}**`;
        nextCursorStart = start + 2;
        nextCursorEnd = start + 2 + selected.length;
      } else {
        insert = '****';
        nextCursorStart = start + 2;
        nextCursorEnd = start + 2;
      }
    } else if (kind === 'code') {
      if (selected) {
        insert = `\`\`\`\n${selected}\n\`\`\``;
        nextCursorStart = start + 4;
        nextCursorEnd = start + 4 + selected.length;
      } else {
        const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
        insert = `${prefix}\`\`\`\n\n\`\`\``;
        nextCursorStart = start + prefix.length + 4;
        nextCursorEnd = nextCursorStart;
      }
    } else if (kind === 'list') {
      if (selected) {
        insert = selected
          .split('\n')
          .map((line) => (line.startsWith('- ') ? line : `- ${line}`))
          .join('\n');
        nextCursorStart = start;
        nextCursorEnd = start + insert.length;
      } else {
        const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
        insert = `${prefix}- `;
        nextCursorStart = start + insert.length;
        nextCursorEnd = nextCursorStart;
      }
    }

    const nextValue = value.slice(0, start) + insert + value.slice(end);
    onChange(nextValue);

    requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(nextCursorStart, nextCursorEnd);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && value.trim()) {
        onSend();
      }
    }
  };

  const toggleDictation = () => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        onChange(value ? `${value.trimEnd()} ${transcript}` : transcript);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const canSend = value.trim().length > 0;

  return (
    <div className="relative mx-auto w-full max-w-3xl px-3 pb-safe pt-2 sm:px-6">
      <AnimatePresence>
        {showStylePopover && generationKind === 'chat' && (
          <ReplyStylePopover
            replyMode={replyMode}
            onSelectReplyMode={onSelectReplyMode}
            styleOptions={styleOptions}
            onChangeStyleOptions={onChangeStyleOptions}
            onClose={() => setShowStylePopover(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPlusMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute left-3 bottom-28 z-35 w-64 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#1c1c1e]/95 p-1.5 shadow-2xl backdrop-blur-xl sm:left-6"
            role="menu"
          >
            {MODE_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = generationKind === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onSelectKind(item.id);
                    setShowPlusMenu(false);
                    setShowStylePopover(false);
                  }}
                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium transition-colors ${
                    active ? 'bg-white/[0.12] text-white' : 'text-zinc-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-zinc-400" strokeWidth={1.85} />
                  <span className="truncate">{item.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModels && generationKind === 'chat' && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute right-4 bottom-28 z-30 w-60 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#1c1c1e]/95 p-1.5 shadow-2xl backdrop-blur-xl sm:right-6"
            role="menu"
          >
            {MODEL_OPTIONS.map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onSelectModel(opt.id);
                  setShowModels(false);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                  model === opt.id
                    ? 'bg-white/[0.12] text-white'
                    : 'text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {model === opt.id && (
                  <span className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <MediaToolbar
        generationKind={generationKind}
        onSelectKind={onSelectKind}
        mediaOptions={mediaOptions}
        onChangeMediaOptions={onChangeMediaOptions}
        onApplyFormat={applyFormat}
      />

      <div className="rounded-[26px] border border-white/[0.08] bg-[#18181b]/95 px-4 pt-3.5 pb-2.5 backdrop-blur-xl apple-bevel">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDERS[generationKind]}
          aria-label="Message input"
          className="max-h-[148px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setShowPlusMenu((prev) => !prev);
                setShowStylePopover(false);
                setShowModels(false);
              }}
              aria-haspopup="menu"
              aria-expanded={showPlusMenu}
              aria-label="Creation mode menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
            </motion.button>

            {generationKind === 'chat' ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setShowStylePopover((prev) => !prev);
                  setShowPlusMenu(false);
                  setShowModels(false);
                }}
                aria-haspopup="dialog"
                aria-expanded={showStylePopover}
                className="flex min-h-[40px] max-w-[210px] items-center gap-1.5 rounded-xl bg-white/[0.05] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-white"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-300" />
                <span className="truncate whitespace-nowrap">
                  {styleSummaryParts.join(' · ')}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" strokeWidth={1.75} />
              </motion.button>
            ) : (
              <span className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.05] px-2.5 text-xs font-medium text-zinc-300">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                <span className="whitespace-nowrap">{activeMediaBadge}</span>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {generationKind === 'chat' && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setShowModels((prev) => !prev);
                  setShowPlusMenu(false);
                  setShowStylePopover(false);
                }}
                className="flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <span className="max-w-[115px] truncate whitespace-nowrap">{activeModelLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleDictation}
              aria-label={isListening ? 'Stop dictation' : 'Start voice dictation'}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isListening
                  ? 'bg-red-500/20 text-red-400'
                  : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Mic className="h-4 w-4" strokeWidth={1.75} />
              )}
            </motion.button>

            {isGenerating ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onStop}
                aria-label="Stop response"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-zinc-200"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={canSend ? { scale: 0.92 } : undefined}
                onClick={onSend}
                disabled={!canSend}
                aria-label="Send message"
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  canSend
                    ? 'bg-white text-black hover:bg-zinc-200'
                    : 'cursor-not-allowed bg-white/20 text-zinc-900/50'
                }`}
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
