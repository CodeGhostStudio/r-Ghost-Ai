'use client';

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Bold, Code2, List, Paperclip, X } from 'lucide-react';
import { MediaGenerationKind, MediaOptions } from '@/types/studio';
import { IOS_EASE, triggerHaptic } from '@/lib/haptics';

export type FormatKind = 'code' | 'bold' | 'list';

interface MediaToolbarProps {
  generationKind: MediaGenerationKind;
  onSelectKind: (kind: MediaGenerationKind) => void;
  mediaOptions: MediaOptions;
  onChangeMediaOptions: (next: MediaOptions) => void;
  onApplyFormat: (kind: FormatKind) => void;
}

export const MediaToolbar: React.FC<MediaToolbarProps> = ({
  generationKind,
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
      triggerHaptic('success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const clearReference = () => {
    triggerHaptic('selection');
    onChangeMediaOptions({
      ...mediaOptions,
      referenceImageData: undefined,
      referenceImageMimeType: undefined,
      referenceImageName: undefined,
    });
  };

  return (
    <div className="mb-2 space-y-2 px-0.5">
      {generationKind === 'chat' && (
        <div className="flex items-center gap-1.5" role="toolbar" aria-label="Prompt formatting">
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
                whileTap={{ scale: 0.94 }}
                onClick={() => onApplyFormat(item.id)}
                aria-label={item.label}
                className="flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#1C1C1E] px-3 text-[12px] font-medium text-[rgba(235,235,245,0.72)] transition-colors hover:bg-[#2C2C2E] hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span className="whitespace-nowrap">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {generationKind !== 'chat' && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: IOS_EASE }}
          className="flex flex-wrap items-center gap-1.5 rounded-[16px] bg-[#1C1C1E] px-2.5 py-2 text-[12px]"
        >
          {generationKind === 'image' && (
            <>
              <select
                aria-label="Image model"
                value={mediaOptions.imageModel}
                onChange={(e) => {
                  triggerHaptic('selection');
                  onChangeMediaOptions({
                    ...mediaOptions,
                    imageModel: e.target.value as MediaOptions['imageModel'],
                  });
                }}
                className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-white focus:outline-none"
              >
                <option value="dall-e-3">DALL-E 3</option>
                <option value="dall-e-2">DALL-E 2</option>
              </select>

              <select
                aria-label="Image aspect ratio"
                value={mediaOptions.aspectRatio}
                onChange={(e) => {
                  triggerHaptic('selection');
                  onChangeMediaOptions({
                    ...mediaOptions,
                    aspectRatio: e.target.value as MediaOptions['aspectRatio'],
                  });
                }}
                className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-white focus:outline-none"
              >
                <option value="1:1">1:1 Square</option>
                <option value="16:9">16:9 Widescreen</option>
                <option value="9:16">9:16 Portrait</option>
              </select>
            </>
          )}

          {generationKind === 'video' && (
            <>
              <span className="px-2 py-1 font-medium text-[rgba(235,235,245,0.75)]">
                Video
              </span>
              <select
                aria-label="Video aspect ratio"
                value={mediaOptions.aspectRatio === '9:16' ? '9:16' : '16:9'}
                onChange={(e) => {
                  triggerHaptic('selection');
                  onChangeMediaOptions({
                    ...mediaOptions,
                    aspectRatio: e.target.value as MediaOptions['aspectRatio'],
                  });
                }}
                className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-white focus:outline-none"
              >
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
              </select>
              <select
                aria-label="Video duration"
                value={mediaOptions.videoDuration}
                onChange={(e) => {
                  triggerHaptic('selection');
                  onChangeMediaOptions({
                    ...mediaOptions,
                    videoDuration: e.target.value as MediaOptions['videoDuration'],
                  });
                }}
                className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-white focus:outline-none"
              >
                <option value="5s">5s</option>
                <option value="10s">10s</option>
                <option value="15s">15s</option>
              </select>
            </>
          )}

          {generationKind === 'audio' && (
            <select
              aria-label="Audio TTS model"
              value={mediaOptions.audioModel}
              onChange={(e) => {
                triggerHaptic('selection');
                onChangeMediaOptions({
                  ...mediaOptions,
                  audioModel: e.target.value as MediaOptions['audioModel'],
                });
              }}
              className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-white focus:outline-none"
            >
              <option value="tts-1">TTS · Standard</option>
              <option value="tts-1-hd">TTS · HD</option>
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
              className="ios-press ml-auto flex min-h-[34px] max-w-[160px] items-center gap-1 rounded-[10px] bg-[#2C2C2E] px-2.5 text-white hover:bg-[#3A3A3C]"
              title="Remove reference image"
            >
              <span className="truncate">{mediaOptions.referenceImageName}</span>
              <X className="h-3.5 w-3.5 shrink-0 text-[rgba(235,235,245,0.6)]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                fileInputRef.current?.click();
              }}
              className="ios-press ml-auto flex min-h-[34px] items-center gap-1.5 rounded-[10px] bg-[#2C2C2E] px-3 font-medium text-[#0A84FF] transition-colors hover:bg-[#3A3A3C]"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span>Ref Image</span>
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
};
