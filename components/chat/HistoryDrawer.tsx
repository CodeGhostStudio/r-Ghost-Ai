'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Braces,
  ChevronRight,
  MessageSquare,
  Plus,
  SlidersHorizontal,
  Trash2,
  UserCircle,
  X,
} from 'lucide-react';
import { ChatSession, RedditEntry, RedditStatus, ReplyMode } from '@/types/studio';
import { StudioTab } from '@/components/studio/StudioSheet';
import { IOS_EASE, IOS_SHEET_SPRING, IOS_SPRING, triggerHaptic } from '@/lib/haptics';
import { BrandMark } from './BrandMark';
import { RedditTrackerPanel } from './RedditTrackerPanel';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onNewChat: () => void;
  onOpenStudio: (tab: StudioTab) => void;
  redditEntries: RedditEntry[];
  defaultReplyMode: ReplyMode;
  latestAssistantNote: string;
  onSaveRedditEntry: (draft: {
    chatId: string;
    subreddit: string;
    replyMode: ReplyMode;
    commentUrl: string;
    note: string;
    status: RedditStatus;
  }) => Promise<void>;
  onUpdateRedditStatus: (entryId: string, status: RedditStatus) => Promise<void>;
  onDeleteRedditEntry: (entryId: string) => Promise<void>;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  chats,
  activeChatId,
  onSelectChat,
  onDeleteChat,
  onNewChat,
  onOpenStudio,
  redditEntries,
  defaultReplyMode,
  latestAssistantNote,
  onSaveRedditEntry,
  onUpdateRedditStatus,
  onDeleteRedditEntry,
}) => {
  const [section, setSection] = useState<'chats' | 'tracker'>('chats');

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={IOS_SHEET_SPRING}
            className="ios-hairline-r relative z-10 flex h-full w-[85%] max-w-xs flex-col bg-[#000000] pt-safe pb-safe pl-safe"
          >
            <div className="flex items-center justify-between px-4 pb-3">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" linked={false} />
                <span className="text-[20px] font-bold tracking-[-0.025em] text-white">
                  r/Ghost Ai
                </span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C1E] text-[rgba(235,235,245,0.75)] transition-colors hover:bg-[#2C2C2E] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={2.2} />
              </motion.button>
            </div>

            <div className="px-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onNewChat();
                  onClose();
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0A84FF] px-4 text-[15px] font-semibold tracking-[-0.015em] text-white transition-colors hover:bg-[#3399FF]"
              >
                <Plus className="h-[18px] w-[18px]" strokeWidth={2.4} />
                <span>New Chat</span>
              </motion.button>
            </div>

            <div className="mt-5 px-4">
              <p className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.5)]">
                Studio Settings
              </p>
              <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
                {[
                  { id: 'admin' as const, label: 'Admin Settings', icon: SlidersHorizontal },
                  { id: 'structure' as const, label: 'System Structure', icon: Braces },
                  { id: 'persona' as const, label: 'Persona', icon: UserCircle },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        onOpenStudio(item.id);
                        onClose();
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 text-left text-[15px] font-normal text-white transition-colors hover:bg-white/[0.04]"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-[18px] w-[18px] text-[#0A84FF]" strokeWidth={1.9} />
                        <span>{item.label}</span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 text-[rgba(235,235,245,0.3)]"
                        strokeWidth={2}
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 px-4">
              <div className="grid grid-cols-2 gap-0.5 rounded-[10px] bg-[#1C1C1E] p-0.5">
                {[
                  { id: 'chats' as const, label: 'Chats' },
                  { id: 'tracker' as const, label: 'Reddit Tracker' },
                ].map((tab) => {
                  const active = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setSection(tab.id);
                      }}
                      className={`relative min-h-[34px] rounded-[8px] text-[13px] font-medium transition-colors ${
                        active ? 'text-white' : 'text-[rgba(235,235,245,0.6)] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="drawer-section-pill"
                          transition={IOS_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-[#3A3A3C] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex-1 overflow-y-auto px-4 pb-3 no-scrollbar">
              <AnimatePresence mode="wait">
                {section === 'chats' ? (
                  <motion.div
                    key="drawer-chats"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.16, ease: IOS_EASE }}
                  >
                    {chats.length === 0 ? (
                      <p className="px-2 py-3 text-[13px] text-[rgba(235,235,245,0.48)]">
                        No saved conversations yet.
                      </p>
                    ) : (
                      <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
                        {chats.map((chat) => {
                          const isActive = chat.id === activeChatId;
                          return (
                            <motion.div
                              key={chat.id}
                              whileTap={{ scale: 0.99 }}
                              className={`flex items-center gap-1 px-3 py-1 transition-colors ${
                                isActive ? 'bg-[#0A84FF]/15' : 'hover:bg-white/[0.04]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectChat(chat.id);
                                  onClose();
                                }}
                                className="flex min-h-[44px] flex-1 items-center gap-2.5 overflow-hidden text-left text-[15px]"
                              >
                                <MessageSquare
                                  className={`h-4 w-4 shrink-0 ${
                                    isActive ? 'text-[#0A84FF]' : 'text-[rgba(235,235,245,0.42)]'
                                  }`}
                                  strokeWidth={1.85}
                                />
                                <span
                                  className={`truncate ${
                                    isActive ? 'font-medium text-white' : 'text-[rgba(255,255,255,0.85)]'
                                  }`}
                                >
                                  {chat.title}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteChat(chat.id)}
                                aria-label={`Delete ${chat.title}`}
                                className="ios-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[rgba(235,235,245,0.45)] hover:text-[#FF453A]"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.85} />
                              </button>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="drawer-tracker"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.16, ease: IOS_EASE }}
                  >
                    <RedditTrackerPanel
                      entries={redditEntries}
                      activeChatId={activeChatId}
                      defaultReplyMode={defaultReplyMode}
                      defaultNote={latestAssistantNote}
                      onSaveEntry={onSaveRedditEntry}
                      onUpdateStatus={onUpdateRedditStatus}
                      onDeleteEntry={onDeleteRedditEntry}
                      onOpenChat={(chatId) => {
                        onSelectChat(chatId);
                        onClose();
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
