'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  ChatStyleOptions,
  COMMENT_LENGTH_OPTIONS,
  REPLY_MODE_OPTIONS,
  ReplyMode,
  VariationCount,
} from '@/types/studio';
import { IOS_SPRING, triggerHaptic } from '@/lib/haptics';

interface ReplyStylePopoverProps {
  replyMode: ReplyMode;
  onSelectReplyMode: (mode: ReplyMode) => void;
  styleOptions: ChatStyleOptions;
  onChangeStyleOptions: (next: ChatStyleOptions) => void;
  onClose: () => void;
}

const VARIATIONS: VariationCount[] = [1, 3, 5];

export const ReplyStylePopover: React.FC<ReplyStylePopoverProps> = ({
  replyMode,
  onSelectReplyMode,
  styleOptions,
  onChangeStyleOptions,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.95 }}
      transition={IOS_SPRING}
      className="ios-vibrancy absolute left-3 bottom-32 z-30 w-80 max-w-[calc(100vw-24px)] space-y-3 overflow-hidden rounded-[22px] p-3.5 apple-bevel sm:left-6"
    >
      <div>
        <p className="px-1.5 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.6)]">
          Reply Mode
        </p>
        <div className="space-y-0.5" role="radiogroup" aria-label="Reply mode">
          {REPLY_MODE_OPTIONS.map((opt) => {
            const selected = replyMode === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onSelectReplyMode(opt.id);
                  onClose();
                }}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-[14px] px-2.5 py-1.5 text-left transition-colors ${
                  selected ? 'bg-white/[0.1] text-white' : 'text-[rgba(235,235,245,0.8)] hover:bg-white/[0.05]'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    selected ? 'border-[#0A84FF] bg-[#0A84FF]' : 'border-[rgba(235,235,245,0.3)]'
                  }`}
                >
                  {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium tracking-[-0.01em]">
                    {opt.label}
                  </span>
                  <span className="block truncate text-[12px] text-[rgba(235,235,245,0.5)]">
                    {opt.hint}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="ios-hairline-t pt-3">
        <p className="px-1.5 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.6)]">
          Comment Length
        </p>
        <div className="grid grid-cols-3 gap-0.5 rounded-[10px] bg-black/60 p-0.5">
          {COMMENT_LENGTH_OPTIONS.map((opt) => {
            const active = styleOptions.commentLength === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                onClick={() => {
                  triggerHaptic('selection');
                  onChangeStyleOptions({ ...styleOptions, commentLength: opt.id });
                }}
                className={`ios-press min-h-[34px] rounded-[8px] px-2 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#3A3A3C] text-white shadow-sm'
                    : 'text-[rgba(235,235,245,0.6)] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="px-1.5 pt-1.5 text-[12px] text-[rgba(235,235,245,0.48)]">
          {COMMENT_LENGTH_OPTIONS.find((o) => o.id === styleOptions.commentLength)?.hint}
        </p>
      </div>

      <div className="ios-hairline-t pt-3">
        <div className="flex items-center justify-between gap-3 px-1.5">
          <span className="text-[14px] font-medium text-white">Variations</span>
          <div className="flex items-center gap-0.5 rounded-[10px] bg-black/60 p-0.5">
            {VARIATIONS.map((count) => {
              const active = styleOptions.variationCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    onChangeStyleOptions({ ...styleOptions, variationCount: count });
                  }}
                  className={`ios-press min-h-[32px] min-w-[36px] rounded-[8px] text-[13px] font-medium tabular-nums transition-colors ${
                    active
                      ? 'bg-[#3A3A3C] text-white shadow-sm'
                      : 'text-[rgba(235,235,245,0.6)] hover:text-white'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="ios-hairline-t pt-3">
        <div className="flex items-center justify-between gap-3 px-1.5">
          <span className="text-[14px] font-medium text-white">Use Emojis</span>
          <button
            type="button"
            role="switch"
            aria-checked={styleOptions.useEmojis}
            aria-label="Use emojis"
            onClick={() => {
              triggerHaptic('light');
              onChangeStyleOptions({ ...styleOptions, useEmojis: !styleOptions.useEmojis });
            }}
            className={`relative inline-flex h-[31px] w-[51px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors ${
              styleOptions.useEmojis ? 'bg-[#30D158]' : 'bg-[#39393D]'
            }`}
          >
            <span
              className={`inline-block h-[27px] w-[27px] transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                styleOptions.useEmojis ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
