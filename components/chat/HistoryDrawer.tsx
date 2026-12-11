'use client';

import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  Braces,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  SlidersHorizontal,
  Trash2,
  UserCircle,
  X,
} from 'lucide-react';
import { ChatSession, RedditEntry, RedditStatus, ReplyMode } from '@/types/studio';
import { StudioTab } from '@/components/studio/StudioSheet';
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
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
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
  user,
  onSignIn,
  onSignOut,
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
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
            className="relative z-10 flex h-full w-[86%] max-w-xs flex-col border-r border-white/[0.08] bg-[#121215] pt-safe pb-safe"
          >
            <div className="flex items-center justify-between px-4 pb-3">
              <span className="text-sm font-semibold tracking-tight text-white">r/Ghost Ai</span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="px-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onNewChat();
                  onClose();
                }}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#1c1c1e] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#252529]"
              >
                <Plus className="h-4 w-4" />
                <span>New Chat</span>
              </motion.button>
            </div>

            <div className="mt-4 px-3">
              <p className="px-2 pb-1.5 text-xs font-medium text-zinc-500">Configuration</p>
              <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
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
                      className="flex min-h-[44px] w-full items-center gap-3 px-3.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.05]"
                    >
                      <Icon className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 px-3">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#1c1c1e] p-1">
                {[
                  { id: 'chats' as const, label: 'Chats' },
                  { id: 'tracker' as const, label: 'Reddit Tracker' },
                ].map((tab) => {
                  const active = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className={`relative min-h-[36px] rounded-lg text-xs font-medium transition-colors ${
                        active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="drawer-section-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-[#2c2c30]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex-1 overflow-y-auto px-3 pb-3">
              {section === 'chats' ? (
                !user ? (
                  <p className="px-2 py-2 text-xs leading-relaxed text-zinc-500">
                    Sign in with Google to save and browse conversation history.
                  </p>
                ) : chats.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-zinc-500">No saved conversations yet.</p>
                ) : (
                  <div className="space-y-1">
                    {chats.map((chat) => {
                      const isActive = chat.id === activeChatId;
                      return (
                        <motion.div
                          key={chat.id}
                          whileTap={{ scale: 0.99 }}
                          className={`flex items-center gap-1 rounded-xl px-2 py-1 transition-colors ${
                            isActive ? 'bg-white/[0.1] text-white' : 'text-zinc-400 hover:bg-white/[0.04]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectChat(chat.id);
                              onClose();
                            }}
                            className="flex min-h-[40px] flex-1 items-center gap-2.5 overflow-hidden text-left text-sm"
                          >
                            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                            <span className="truncate">{chat.title}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteChat(chat.id)}
                            aria-label={`Delete ${chat.title}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                )
              ) : (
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
                  isSignedIn={Boolean(user)}
                />
              )}
            </div>

            <div className="border-t border-white/[0.06] px-3 pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#1c1c1e] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-100">
                      {user.displayName || user.email}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">{user.email}</p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={onSignOut}
                    aria-label="Sign out"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onSignIn}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-black transition-colors hover:bg-zinc-200"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign in with Google</span>
                </motion.button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
