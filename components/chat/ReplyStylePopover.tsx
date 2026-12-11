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
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="absolute left-3 bottom-28 z-30 w-80 max-w-[calc(100vw-24px)] space-y-3 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#1c1c1e]/95 p-3 shadow-2xl backdrop-blur-xl sm:left-6"
    >
      <div>
        <p className="px-1 pb-1.5 text-[11px] font-medium text-zinc-400">Reply Mode</p>
        <div className="space-y-0.5" role="radiogroup" aria-label="Reply mode">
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
                  onClose();
                }}
                className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors ${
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
        </div>
      </div>

      <div className="border-t border-white/[0.06] pt-2.5">
        <p className="px-1 pb-1.5 text-[11px] font-medium text-zinc-400">Comment Length</p>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#141417] p-1">
          {COMMENT_LENGTH_OPTIONS.map((opt) => {
            const active = styleOptions.commentLength === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                onClick={() =>
                  onChangeStyleOptions({ ...styleOptions, commentLength: opt.id })
                }
                className={`min-h-[34px] rounded-lg px-2 text-xs font-medium transition-colors ${
                  active ? 'bg-[#2c2c30] text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="px-1 pt-1 text-[11px] text-zinc-500">
          {COMMENT_LENGTH_OPTIONS.find((o) => o.id === styleOptions.commentLength)?.hint}
        </p>
      </div>

      <div className="border-t border-white/[0.06] pt-2.5">
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-xs font-medium text-zinc-300">Variations</span>
          <div className="flex items-center gap-1 rounded-xl bg-[#141417] p-1">
            {VARIATIONS.map((count) => {
              const active = styleOptions.variationCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() =>
                    onChangeStyleOptions({ ...styleOptions, variationCount: count })
                  }
                  className={`min-h-[30px] min-w-[34px] rounded-lg text-xs font-medium tabular-nums transition-colors ${
                    active ? 'bg-[#2c2c30] text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.06] pt-2.5">
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-xs font-medium text-zinc-300">Use emojis?</span>
          <button
            type="button"
            role="switch"
            aria-checked={styleOptions.useEmojis}
            aria-label="Use emojis"
            onClick={() =>
              onChangeStyleOptions({ ...styleOptions, useEmojis: !styleOptions.useEmojis })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
              styleOptions.useEmojis ? 'bg-[#30d158]' : 'bg-[#39393d]'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                styleOptions.useEmojis ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
