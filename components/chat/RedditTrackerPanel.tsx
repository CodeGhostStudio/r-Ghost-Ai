'use client';

import React, { useState } from 'react';
import { Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  RedditEntry,
  RedditStatus,
  REPLY_MODE_OPTIONS,
  ReplyMode,
} from '@/types/studio';
import { triggerHaptic } from '@/lib/haptics';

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
      <form onSubmit={handleSubmit} className="ios-grouped-card space-y-2.5 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-white">Save to Reddit Tracker</span>
          {defaultNote && !note && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setNote(defaultNote);
              }}
              className="ios-press text-[12px] font-medium text-[#0A84FF]"
            >
              Use latest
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
          className="min-h-[42px] w-full rounded-[12px] bg-[#2C2C2E] px-3 text-[13px] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
        />

        <input
          type="url"
          maxLength={500}
          value={commentUrl}
          onChange={(e) => setCommentUrl(e.target.value)}
          placeholder="Thread URL (https://reddit.com/...)"
          aria-label="Reddit URL"
          className="min-h-[42px] w-full rounded-[12px] bg-[#2C2C2E] px-3 text-[13px] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
        />

        <div className="grid grid-cols-2 gap-2">
          <select
            value={replyMode}
            onChange={(e) => {
              triggerHaptic('selection');
              setReplyMode(e.target.value as ReplyMode);
            }}
            aria-label="Reply type"
            className="min-h-[42px] rounded-[12px] bg-[#2C2C2E] px-2.5 text-[13px] text-white focus:outline-none"
          >
            {REPLY_MODE_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              triggerHaptic('selection');
              setStatus(e.target.value as RedditStatus);
            }}
            aria-label="Reply status"
            className="min-h-[42px] rounded-[12px] bg-[#2C2C2E] px-2.5 text-[13px] text-white focus:outline-none"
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
          className="w-full resize-none rounded-[12px] bg-[#2C2C2E] px-3 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
        />

        <button
          type="submit"
          disabled={saving || !subreddit.trim()}
          className="ios-press flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[12px] bg-[#0A84FF] px-3 text-[14px] font-semibold text-white transition hover:bg-[#3399FF] disabled:opacity-40"
        >
          {savedNotice ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.4} />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              <span>{saving ? 'Saving...' : 'Save Thread'}</span>
            </>
          )}
        </button>
      </form>

      <div className="space-y-2">
        {entries.length === 0 ? (
          <p className="px-2 py-2 text-[13px] text-[rgba(235,235,245,0.48)]">
            No tracked Reddit threads yet.
          </p>
        ) : (
          entries.map((entry) => {
            const modeLabel =
              REPLY_MODE_OPTIONS.find((m) => m.id === entry.replyMode)?.label || entry.replyMode;
            return (
              <div key={entry.id} className="ios-grouped-card space-y-2 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-white">
                      {entry.subreddit}
                    </p>
                    <p className="text-[12px] text-[rgba(235,235,245,0.5)]">{modeLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Delete ${entry.subreddit}`}
                    className="ios-press flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(235,235,245,0.45)] hover:text-[#FF453A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                  </button>
                </div>

                {entry.note && (
                  <p className="line-clamp-2 text-[13px] leading-relaxed text-[rgba(235,235,245,0.68)]">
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
                    className="min-h-[34px] rounded-[10px] bg-[#2C2C2E] px-2.5 text-[12px] font-medium text-white focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-3">
                    {entry.chatId && (
                      <button
                        type="button"
                        onClick={() => onOpenChat(entry.chatId)}
                        className="ios-press text-[12px] font-medium text-[#0A84FF]"
                      >
                        Open
                      </button>
                    )}
                    {entry.commentUrl && (
                      <a
                        href={entry.commentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ios-press flex items-center gap-1 text-[12px] font-medium text-[#0A84FF]"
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
