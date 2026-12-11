'use client';

import React, { useState } from 'react';
import { Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  RedditEntry,
  RedditStatus,
  REPLY_MODE_OPTIONS,
  ReplyMode,
} from '@/types/studio';

interface RedditTrackerPanelProps {
  entries: RedditEntry[];
  activeChatId: string | null;
  defaultReplyMode: ReplyMode;
  defaultNote: string;
  onSaveEntry: (draft: {
    chatId: string;
    subreddit: string;
    replyMode: ReplyMode;
    commentUrl: string;
    note: string;
    status: RedditStatus;
  }) => Promise<void>;
  onUpdateStatus: (entryId: string, status: RedditStatus) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onOpenChat: (chatId: string) => void;
  isSignedIn: boolean;
}

const STATUS_OPTIONS: { id: RedditStatus; label: string }[] = [
  { id: 'draft', label: 'Draft' },
  { id: 'posted', label: 'Posted' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'replied', label: 'Replied' },
];

export const RedditTrackerPanel: React.FC<RedditTrackerPanelProps> = ({
  entries,
  activeChatId,
  defaultReplyMode,
  defaultNote,
  onSaveEntry,
  onUpdateStatus,
  onDeleteEntry,
  onOpenChat,
  isSignedIn,
}) => {
  const [subreddit, setSubreddit] = useState('');
  const [commentUrl, setCommentUrl] = useState('');
  const [replyMode, setReplyMode] = useState<ReplyMode>(defaultReplyMode);
  const [status, setStatus] = useState<RedditStatus>('posted');
  const [note, setNote] = useState(defaultNote);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subreddit.trim()) return;
    setSaving(true);
    try {
      await onSaveEntry({
        chatId: activeChatId || '',
        subreddit,
        replyMode,
        commentUrl,
        note,
        status,
      });
      setSubreddit('');
      setCommentUrl('');
      setNote('');
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="space-y-2.5 rounded-2xl border border-white/[0.06] bg-[#1c1c1e] p-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">Save to Reddit Tracker</span>
          {defaultNote && !note && (
            <button
              type="button"
              onClick={() => setNote(defaultNote)}
              className="text-[11px] font-medium text-zinc-400 hover:text-white"
            >
              Use latest reply
            </button>
          )}
        </div>

        <input
          type="text"
          maxLength={64}
          value={subreddit}
          onChange={(e) => setSubreddit(e.target.value)}
          placeholder="Subreddit (e.g. r/nextjs)"
          aria-label="Subreddit"
          className="min-h-[40px] w-full rounded-xl border border-white/[0.06] bg-[#141417] px-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white/20 focus:outline-none"
        />

        <input
          type="url"
          maxLength={500}
          value={commentUrl}
          onChange={(e) => setCommentUrl(e.target.value)}
          placeholder="Comment or thread URL (https://reddit.com/...)"
          aria-label="Reddit URL"
          className="min-h-[40px] w-full rounded-xl border border-white/[0.06] bg-[#141417] px-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white/20 focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-2">
          <select
            value={replyMode}
            onChange={(e) => setReplyMode(e.target.value as ReplyMode)}
            aria-label="Reply type"
            className="min-h-[40px] rounded-xl border border-white/[0.06] bg-[#141417] px-2.5 text-xs text-zinc-200 focus:outline-none"
          >
            {REPLY_MODE_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as RedditStatus)}
            aria-label="Reply status"
            className="min-h-[40px] rounded-xl border border-white/[0.06] bg-[#141417] px-2.5 text-xs text-zinc-200 focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={2}
          maxLength={2000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Notes or reply snippet..."
          aria-label="Notes"
          className="w-full resize-none rounded-xl border border-white/[0.06] bg-[#141417] px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-white/20 focus:outline-none"
        />

        <button
          type="submit"
          disabled={saving || !subreddit.trim()}
          className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-40"
        >
          {savedNotice ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{isSignedIn ? 'Saved to Firebase' : 'Saved Locally'}</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Thread'}</span>
            </>
          )}
        </button>
      </form>

      <div className="space-y-2">
        {entries.length === 0 ? (
          <p className="px-2 py-2 text-xs text-zinc-500">
            No tracked Reddit threads yet. Save a subreddit and URL above.
          </p>
        ) : (
          entries.map((entry) => {
            const modeLabel =
              REPLY_MODE_OPTIONS.find((m) => m.id === entry.replyMode)?.label || entry.replyMode;
            return (
              <div
                key={entry.id}
                className="space-y-2 rounded-2xl border border-white/[0.06] bg-[#1c1c1e] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-100">
                      {entry.subreddit}
                    </p>
                    <p className="text-[11px] text-zinc-500">{modeLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Delete ${entry.subreddit}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/[0.06] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {entry.note && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {entry.note}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <select
                    value={entry.status}
                    onChange={(e) =>
                      onUpdateStatus(entry.id, e.target.value as RedditStatus)
                    }
                    aria-label="Update status"
                    className="min-h-[32px] rounded-lg border border-white/[0.08] bg-[#141417] px-2 text-[11px] font-medium text-zinc-200 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    {entry.chatId && (
                      <button
                        type="button"
                        onClick={() => onOpenChat(entry.chatId)}
                        className="text-[11px] font-medium text-zinc-300 hover:text-white"
                      >
                        Open Chat
                      </button>
                    )}
                    {entry.commentUrl && (
                      <a
                        href={entry.commentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] font-medium text-zinc-200 hover:text-white"
                      >
                        <span>Link</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
