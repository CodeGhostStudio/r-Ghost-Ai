'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { Check, Copy, Download, RotateCw } from 'lucide-react';
import { ChatMessage } from '@/types/studio';

interface MessageListProps {
  messages: ChatMessage[];
  markdownEnabled: boolean;
  isGenerating: boolean;
  onRegenerate: (assistantIndex: number) => void;
}

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

function getDownloadExt(mimeType: string, kind: 'image' | 'video' | 'audio'): string {
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
  if (mimeType.includes('webp')) return 'webp';
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('wav')) return 'wav';
  if (mimeType.includes('mpeg') || mimeType.includes('mp3')) return 'mp3';
  if (kind === 'image') return 'png';
  if (kind === 'video') return 'mp4';
  return 'mp3';
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  markdownEnabled,
  isGenerating,
  onRegenerate,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-8 sm:px-6">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user';
        const isLast = index === messages.length - 1;
        const hasMedia = Boolean(msg.media?.url);
        const isThinking = !msg.content && !hasMedia && isGenerating && isLast;

        if (isUser) {
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.24, ease: APPLE_EASE }}
              className="flex justify-end"
            >
              <div className="max-w-[84%] rounded-[20px] border border-white/[0.07] bg-[#1c1c1e] px-4 py-2.5 text-[15px] leading-relaxed text-zinc-100 whitespace-pre-wrap break-words transition-colors hover:border-white/[0.12] apple-bevel">
                {msg.content}
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className="flex flex-col items-start"
          >
            {msg.media && (
              <div className="mb-3 w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141417] p-2.5 apple-bevel">
                {msg.media.kind === 'image' && (
                  <Image
                    src={msg.media.url}
                    alt="Generated visual"
                    width={1024}
                    height={1024}
                    referrerPolicy="no-referrer"
                    className="h-auto max-h-[420px] w-full rounded-xl object-contain"
                  />
                )}

                {msg.media.kind === 'video' && (
                  <video
                    src={msg.media.url}
                    controls
                    playsInline
                    className="max-h-[420px] w-full rounded-xl bg-black"
                  />
                )}

                {msg.media.kind === 'audio' && (
                  <div className="rounded-xl bg-[#1c1c1e] p-3">
                    <audio src={msg.media.url} controls className="w-full" />
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] text-zinc-400">
                  <span className="truncate">
                    {msg.media.kind === 'image'
                      ? 'Image'
                      : msg.media.kind === 'video'
                        ? 'Flow Video'
                        : 'Flow Music'}
                    {msg.media.meta ? ` · ${msg.media.meta}` : ''}
                  </span>
                  <a
                    href={msg.media.url}
                    download={`rghost-${msg.media.kind}.${getDownloadExt(
                      msg.media.mimeType,
                      msg.media.kind
                    )}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 font-medium text-zinc-200 transition-colors hover:bg-white/[0.12]"
                  >
                    <Download className="h-3 w-3" strokeWidth={1.75} />
                    <span>Save</span>
                  </a>
                </div>
              </div>
            )}

            <div className="w-full text-[15px] leading-[1.68] text-zinc-200">
              {msg.content ? (
                markdownEnabled ? (
                  <div className="prose prose-invert prose-sm max-w-none prose-p:my-2.5 prose-ul:my-2.5 prose-li:my-1 prose-headings:font-semibold prose-headings:text-white prose-code:rounded prose-code:bg-white/[0.08] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-zinc-100 prose-pre:rounded-2xl prose-pre:border prose-pre:border-white/[0.08] prose-pre:bg-[#141417]">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                )
              ) : (
                isThinking && (
                  <div className="flex items-center gap-1.5 py-2" aria-label="Generating response">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" />
                  </div>
                )
              )}
            </div>

            {msg.content && !(isGenerating && isLast) && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: APPLE_EASE }}
                className="mt-2 flex items-center gap-1"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleCopy(msg.id, msg.content)}
                  aria-label="Copy response"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                >
                  {copiedId === msg.id ? (
                    <Check className="h-4 w-4 text-zinc-200" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </motion.button>
                {!hasMedia && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => onRegenerate(index)}
                    aria-label="Regenerate response"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                  >
                    <RotateCw className="h-4 w-4" strokeWidth={1.75} />
                  </motion.button>
                )}
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
