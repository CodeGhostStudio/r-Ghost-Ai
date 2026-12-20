'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { Check, Copy, Download, RotateCw } from 'lucide-react';
import { ChatMessage } from '@/types/studio';
import { IOS_EASE, triggerHaptic } from '@/lib/haptics';

interface MessageListProps {
  messages: ChatMessage[];
  markdownEnabled: boolean;
  isGenerating: boolean;
  onRegenerate: (assistantIndex: number) => void;
}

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
      triggerHaptic('success');
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-5 pb-8 sm:px-6">
      {messages.map((msg, index) => {
        const isUser = msg.role === 'user';
        const isLast = index === messages.length - 1;
        const hasMedia = Boolean(msg.media?.url);
        const isThinking = !msg.content && !hasMedia && isGenerating && isLast;

        if (isUser) {
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: IOS_EASE }}
              className="flex justify-end"
            >
              <div className="max-w-[82%] rounded-[20px] rounded-br-[6px] bg-[#0A84FF] px-4 py-2.5 text-[16px] leading-[1.42] tracking-[-0.014em] text-white whitespace-pre-wrap break-words">
                {msg.content}
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: IOS_EASE }}
            className="flex flex-col items-start"
          >
            {msg.media && (
              <div className="mb-2.5 w-full max-w-xl overflow-hidden rounded-[20px] bg-[#1C1C1E] p-2.5 apple-bevel">
                {msg.media.kind === 'image' && (
                  <Image
                    src={msg.media.url}
                    alt="Generated visual"
                    width={1024}
                    height={1024}
                    referrerPolicy="no-referrer"
                    className="h-auto max-h-[420px] w-full rounded-[14px] object-contain"
                  />
                )}

                {msg.media.kind === 'video' && (
                  <video
                    src={msg.media.url}
                    controls
                    playsInline
                    className="max-h-[420px] w-full rounded-[14px] bg-black"
                  />
                )}

                {msg.media.kind === 'audio' && (
                  <div className="rounded-[14px] bg-[#2C2C2E] p-3">
                    <audio src={msg.media.url} controls className="w-full" />
                  </div>
                )}

                <div className="mt-2.5 flex items-center justify-between gap-2 px-1.5 text-[12px] text-[rgba(235,235,245,0.6)]">
                  <span className="truncate">
                    {msg.media.kind === 'image'
                      ? 'Image'
                      : msg.media.kind === 'video'
                        ? 'Video'
                        : 'Audio'}
                    {msg.media.meta ? ` · ${msg.media.meta}` : ''}
                  </span>
                  <a
                    href={msg.media.url}
                    onClick={() => triggerHaptic('light')}
                    download={`rghost-${msg.media.kind}.${getDownloadExt(
                      msg.media.mimeType,
                      msg.media.kind
                    )}`}
                    className="ios-press inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#2C2C2E] px-3 text-[12px] font-semibold text-[#0A84FF] transition-colors hover:bg-[#3A3A3C]"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Save</span>
                  </a>
                </div>
              </div>
            )}

            <div className="w-full text-[16px] leading-[1.52] tracking-[-0.011em] text-[rgba(255,255,255,0.92)]">
              {msg.content ? (
                markdownEnabled ? (
                  <div className="prose prose-invert max-w-none text-[16px] leading-[1.52] prose-p:my-2.5 prose-ul:my-2.5 prose-li:my-1 prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-white prose-code:rounded-md prose-code:bg-[#2C2C2E] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[13px] prose-code:text-white prose-pre:rounded-[16px] prose-pre:bg-[#1C1C1E] prose-pre:border-0 prose-a:text-[#0A84FF]">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                )
              ) : (
                isThinking && (
                  <div
                    className="inline-flex items-center gap-1.5 rounded-[20px] rounded-bl-[6px] bg-[#1C1C1E] px-4 py-3"
                    aria-label="Generating response"
                  >
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[rgba(235,235,245,0.55)] [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[rgba(235,235,245,0.55)] [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[rgba(235,235,245,0.55)]" />
                  </div>
                )
              )}
            </div>

            {msg.content && !(isGenerating && isLast) && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: IOS_EASE }}
                className="mt-2 flex items-center gap-1"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleCopy(msg.id, msg.content)}
                  aria-label="Copy response"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[rgba(235,235,245,0.5)] transition-colors hover:bg-[#1C1C1E] hover:text-white"
                >
                  {copiedId === msg.id ? (
                    <Check className="h-4 w-4 text-[#30D158]" strokeWidth={2.2} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.85} />
                  )}
                </motion.button>
                {!hasMedia && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onRegenerate(index)}
                    aria-label="Regenerate response"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[rgba(235,235,245,0.5)] transition-colors hover:bg-[#1C1C1E] hover:text-white"
                  >
                    <RotateCw className="h-4 w-4" strokeWidth={1.85} />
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
