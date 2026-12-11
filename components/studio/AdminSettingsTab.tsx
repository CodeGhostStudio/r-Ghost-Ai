'use client';

import React from 'react';
import { User } from 'firebase/auth';
import { Check, LogIn, LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import { MODEL_OPTIONS, ThinkingLevelOption, WorkspaceConfig } from '@/types/studio';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

interface AdminSettingsTabProps {
  config: WorkspaceConfig;
  onChange: (next: WorkspaceConfig) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveUserConfig: () => Promise<void>;
  onSaveGlobalConfig: () => Promise<void>;
  onResetBlank: () => void;
  isSaving: boolean;
  saveStatus: string | null;
}

const THINKING_LEVELS: ThinkingLevelOption[] = ['MINIMAL', 'LOW', 'MEDIUM', 'HIGH'];

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  config,
  onChange,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  onSaveUserConfig,
  onSaveGlobalConfig,
  onResetBlank,
  isSaving,
  saveStatus,
}) => {
  const toggleField = (field: 'streaming' | 'markdownEnabled' | 'saveHistory') => {
    onChange({ ...config, [field]: !config[field] });
  };

  return (
    <div className="space-y-6 pb-4">
      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Model & Reasoning</h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          <div className="flex flex-col gap-2 px-4 py-3.5">
            <label htmlFor="admin-model-select" className="text-sm font-medium text-zinc-100">
              Active Gemini Model
            </label>
            <select
              id="admin-model-select"
              value={config.model}
              onChange={(e) => onChange({ ...config, model: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-white/[0.08] bg-[#141417] px-3 text-sm text-zinc-100 focus:border-white/25 focus:outline-none"
            >
              {MODEL_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.id})
                </option>
              ))}
            </select>
          </div>

          <div className="px-4 py-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-100">Thinking Depth</span>
              <span className="text-xs text-zinc-400 tabular-nums">{config.thinkingLevel}</span>
            </div>
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#141417] p-1">
              {THINKING_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onChange({ ...config, thinkingLevel: level })}
                  className={`min-h-[38px] rounded-lg text-xs font-medium transition ${
                    config.thinkingLevel === level
                      ? 'bg-[#2c2c30] text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {level.charAt(0) + level.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Runtime Behavior</h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          {[
            {
              key: 'streaming' as const,
              label: 'Stream Responses',
              desc: 'Render tokens progressively as they generate',
            },
            {
              key: 'markdownEnabled' as const,
              label: 'Rich Markdown',
              desc: 'Format headings, lists, and code blocks',
            },
            {
              key: 'saveHistory' as const,
              label: 'Sync History to Firebase',
              desc: 'Store conversation threads in your Firestore database',
            },
          ].map((item) => {
            const checked = config[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-100">{item.label}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  onClick={() => toggleField(item.key)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                    checked ? 'bg-[#30d158]' : 'bg-[#39393d]'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                      checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Firebase Account & Admin</h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          {user ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-100">
                  {user.displayName || user.email}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-zinc-400">
                  {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-zinc-200 shrink-0" />}
                  <span>{isAdmin ? 'Admin · Firebase Connected' : 'Member · Firebase Connected'}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.12]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-100">Connect Google Account</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Sign in to persist settings, personas, and chats
                </p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <PWAInstallButton />

      <div className="space-y-2.5 pt-1">
        {user && (
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveUserConfig}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-60"
          >
            {saveStatus === 'saved' ? (
              <>
                <Check className="h-4 w-4" />
                <span>Saved to Firebase</span>
              </>
            ) : (
              <span>{isSaving ? 'Saving...' : 'Save Settings to Firebase'}</span>
            )}
          </button>
        )}

        {user && isAdmin && (
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveGlobalConfig}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#1c1c1e] px-4 text-sm font-medium text-zinc-200 transition hover:bg-[#252529] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-zinc-300" />
            <span>Publish as Workspace Default</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetBlank}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-transparent px-4 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset to Blank Slate</span>
        </button>
      </div>
    </div>
  );
};
