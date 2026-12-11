'use client';

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import {
  Bold,
  Code2,
  Film,
  Image as ImageIcon,
  List,
  MessageSquare,
  Music,
  Paperclip,
  X,
} from 'lucide-react';
import { MediaGenerationKind, MediaOptions } from '@/types/studio';

export type FormatKind = 'code' | 'bold' | 'list';

interface MediaToolbarProps {
  generationKind: MediaGenerationKind;
  onSelectKind: (kind: MediaGenerationKind) => void;
  mediaOptions: MediaOptions;
  onChangeMediaOptions: (next: MediaOptions) => void;
  onApplyFormat: (kind: FormatKind) => void;
}

const MODE_TABS: {
  id: MediaGenerationKind;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'image', label: 'Image', icon: ImageIcon },
  { id: 'video', label: 'Video', icon: Film },
  { id: 'audio', label: 'Audio', icon: Music },
];

export const MediaToolbar: React.FC<MediaToolbarProps> = ({
  generationKind,
  onSelectKind,
  mediaOptions,
  onChangeMediaOptions,
  onApplyFormat,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) return;
      onChangeMediaOptions({
        ...mediaOptions,
        referenceImageData: result.slice(commaIdx + 1),
        referenceImageMimeType: file.type || 'image/png',
        referenceImageName: file.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const clearReference = () => {
    onChangeMediaOptions({
      ...mediaOptions,
      referenceImageData: undefined,
      referenceImageMimeType: undefined,
      referenceImageName: undefined,
    });
  };

  return (
    <div className="mb-1.5 space-y-1.5 px-1">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div
          className="inline-flex items-center gap-0.5 rounded-xl border border-white/[0.06] bg-[#161619] p-0.5"
          role="tablist"
          aria-label="Creation mode"
        >
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = generationKind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectKind(tab.id)}
                className={`relative flex min-h-[30px] items-center gap-1.5 rounded-[10px] px-2.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="composer-media-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-[10px] bg-[#2c2c30]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" strokeWidth={1.85} />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {generationKind === 'chat' && (
          <div className="flex items-center gap-1" role="toolbar" aria-label="Prompt formatting">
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
                  onClick={() => onApplyFormat(item.id)}
                  aria-label={item.label}
                  className="flex min-h-[32px] items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#161619] px-2.5 text-[11px] font-medium text-zinc-400 transition-colors hover:border-white/[0.12] hover:bg-[#1e1e23] hover:text-zinc-100"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {generationKind !== 'chat' && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#141417] px-2.5 py-1.5 text-[11px]"
        >
          {generationKind === 'image' && (
            <>
              <select
                aria-label="Image model"
                value={mediaOptions.imageModel}
                onChange={(e) =>
                  onChangeMediaOptions({
                    ...mediaOptions,
                    imageModel: e.target.value as MediaOptions['imageModel'],
                  })
                }
                className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
              >
                <option value="gemini-3.1-flash-lite-image">Flash Image</option>
                <option value="gemini-nano-banana-3">Nano Banana 3</option>
              </select>

              <select
                aria-label="Image aspect ratio"
                value={mediaOptions.aspectRatio}
                onChange={(e) =>
                  onChangeMediaOptions({
                    ...mediaOptions,
                    aspectRatio: e.target.value as MediaOptions['aspectRatio'],
                  })
                }
                className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
              >
                <option value="1:1">1:1</option>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="4:3">4:3</option>
                <option value="3:4">3:4</option>
              </select>

              {mediaOptions.imageModel === 'gemini-nano-banana-3' && (
                <select
                  aria-label="Image resolution"
                  value={mediaOptions.imageSize}
                  onChange={(e) =>
                    onChangeMediaOptions({
                      ...mediaOptions,
                      imageSize: e.target.value as MediaOptions['imageSize'],
                    })
                  }
                  className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
                >
                  <option value="1K">1K</option>
                  <option value="2K">2K</option>
                  <option value="4K">4K</option>
                </select>
              )}
            </>
          )}

          {generationKind === 'video' && (
            <>
              <span className="rounded-lg bg-white/[0.06] px-2 py-1 font-medium text-zinc-200">
                Flow · Omni Flash
              </span>
              <select
                aria-label="Video aspect ratio"
                value={mediaOptions.aspectRatio === '9:16' ? '9:16' : '16:9'}
                onChange={(e) =>
                  onChangeMediaOptions({
                    ...mediaOptions,
                    aspectRatio: e.target.value as MediaOptions['aspectRatio'],
                  })
                }
                className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
              >
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
              </select>
              <select
                aria-label="Video duration"
                value={mediaOptions.videoDuration}
                onChange={(e) =>
                  onChangeMediaOptions({
                    ...mediaOptions,
                    videoDuration: e.target.value as MediaOptions['videoDuration'],
                  })
                }
                className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
              >
                <option value="5s">5s</option>
                <option value="10s">10s</option>
                <option value="15s">15s</option>
              </select>
              <select
                aria-label="Video resolution"
                value={mediaOptions.videoResolution}
                onChange={(e) =>
                  onChangeMediaOptions({
                    ...mediaOptions,
                    videoResolution: e.target.value as MediaOptions['videoResolution'],
                  })
                }
                className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
              >
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
              </select>
            </>
          )}

          {generationKind === 'audio' && (
            <select
              aria-label="Flow Music model"
              value={mediaOptions.audioModel}
              onChange={(e) =>
                onChangeMediaOptions({
                  ...mediaOptions,
                  audioModel: e.target.value as MediaOptions['audioModel'],
                })
              }
              className="min-h-[28px] rounded-lg bg-[#1e1e22] px-2 text-zinc-200 focus:outline-none"
            >
              <option value="lyria-3-clip-preview">Flow Music · 30s Clip</option>
              <option value="lyria-3-pro-preview">Flow Music · Full Track</option>
            </select>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {mediaOptions.referenceImageName ? (
            <button
              type="button"
              onClick={clearReference}
              className="ml-auto flex min-h-[28px] max-w-[160px] items-center gap-1 rounded-lg bg-white/[0.08] px-2 text-zinc-200 hover:bg-white/[0.14]"
              title="Remove reference image"
            >
              <span className="truncate">{mediaOptions.referenceImageName}</span>
              <X className="h-3 w-3 shrink-0 text-zinc-400" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="ml-auto flex min-h-[28px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-zinc-300 transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <Paperclip className="h-3 w-3" />
              <span>Ref Image</span>
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
};
