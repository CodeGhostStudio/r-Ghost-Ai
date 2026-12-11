'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  Bold,
  ChevronDown,
  Code2,
  List,
  Mic,
  MicOff,
  Plus,
  Square,
} from 'lucide-react';
import { MODEL_OPTIONS, REPLY_MODE_OPTIONS, ReplyMode } from '@/types/studio';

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
  isGenerating: boolean;
}

type FormatKind = 'code' | 'bold' | 'list';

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
  isGenerating,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [showModels, setShowModels] = useState(false);
  const [showReplyModes, setShowReplyModes] = useState(false);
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
        insert = selected.includes('\n') ? `\`\`\`\n${selected}\n\`\`\`` : `\`\`\`\n${selected}\n\`\`\``;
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
        {showReplyModes && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute left-3 bottom-28 z-30 w-72 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#1c1c1e]/95 p-1.5 shadow-2xl backdrop-blur-xl sm:left-6"
            role="radiogroup"
            aria-label="Reply mode"
          >
            {REPLY_MODE_OPTIONS.map((opt) => {
              const selected = replyMode === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onSelectReplyMode(opt.id);
                    setShowReplyModes(false);
                  }}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                    selected ? 'bg-white/[0.1] text-white' : 'text-zinc-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected ? 'border-white' : 'border-zinc-500'
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium">{opt.label}</span>
                    <span className="block truncate text-[11px] text-zinc-500">{opt.hint}</span>
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModels && (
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

      <div className="mb-1.5 flex items-center gap-1 px-1" role="toolbar" aria-label="Prompt formatting">
        {[
          { id: 'code' as const, label: 'Code Block', icon: Code2 },
          { id: 'bold' as const, label: 'Bold', icon: Bold },
          { id: 'list' as const, label: 'List', icon: List },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => applyFormat(item.id)}
              aria-label={item.label}
              className="flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#161619] px-2.5 text-[11px] font-medium text-zinc-400 transition-colors hover:border-white/[0.12] hover:bg-[#1e1e23] hover:text-zinc-100"
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span className="whitespace-nowrap">{item.label}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="rounded-[26px] border border-white/[0.08] bg-[#18181b]/95 px-4 pt-3.5 pb-2.5 backdrop-blur-xl apple-bevel">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="How can I help you today?"
          aria-label="Message input"
          className="max-h-[148px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onNewChat}
              aria-label="New conversation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setShowReplyModes((prev) => !prev);
                setShowModels(false);
              }}
              aria-haspopup="listbox"
              aria-expanded={showReplyModes}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.05] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-300" />
              <span className="whitespace-nowrap">{activeReplyLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
            </motion.button>
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setShowModels((prev) => !prev);
                setShowReplyModes(false);
              }}
              className="flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <span className="max-w-[115px] truncate whitespace-nowrap">{activeModelLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
            </motion.button>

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
                    : 'bg-white/20 text-zinc-900/50 cursor-not-allowed'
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
