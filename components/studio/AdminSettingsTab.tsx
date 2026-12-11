'use client';

import React from 'react';
import { Check, KeyRound, RotateCcw } from 'lucide-react';
import { MODEL_OPTIONS, ThinkingLevelOption, WorkspaceConfig } from '@/types/studio';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

interface AdminSettingsTabProps {
  config: WorkspaceConfig;
  onChange: (next: WorkspaceConfig) => void;
  onSaveConfig: () => Promise<void>;
  onResetBlank: () => void;
  isSaving: boolean;
  saveStatus: string | null;
}

const THINKING_LEVELS: ThinkingLevelOption[] = ['MINIMAL', 'LOW', 'MEDIUM', 'HIGH'];

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  config,
  onChange,
  onSaveConfig,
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
        <div className="flex items-center justify-between px-1 pb-2">
          <h3 className="text-xs font-medium text-zinc-400">Gemini API Key (BYOK)</h3>
          {config.customApiKey && config.customApiKey.trim().length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#30d158]/15 px-2 py-0.5 text-[10px] font-semibold text-[#30d158]">
              <Check className="h-3 w-3" />
              Custom Key Active
            </span>
          ) : (
            <span className="text-[10px] font-medium text-zinc-500">Using Default Key</span>
          )}
        </div>
        <div className="rounded-2xl bg-[#1c1c1e] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
            <KeyRound className={`h-4 w-4 ${config.customApiKey?.trim() ? 'text-[#30d158]' : 'text-zinc-400'}`} />
            <span>Enter Your Gemini API Key</span>
          </div>
          <input
            type="password"
            value={config.customApiKey}
            onChange={(e) => onChange({ ...config, customApiKey: e.target.value })}
            placeholder="AIzaSy..."
            aria-label="Custom Gemini API Key"
            className="min-h-[44px] w-full rounded-xl border border-white/[0.08] bg-[#141417] px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white/25 focus:outline-none"
          />
          <p className="text-[11px] leading-relaxed text-zinc-500">
            Your key is used exclusively for generating responses, images, videos, and music. If left blank, the environment default key is used.
          </p>
        </div>
      </section>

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
              label: 'Save Conversation History',
              desc: 'Store threads and messages locally in your browser',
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

      <PWAInstallButton />

      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          disabled={isSaving}
          onClick={onSaveConfig}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-60"
        >
          {saveStatus === 'saved' ? (
            <>
              <Check className="h-4 w-4" />
              <span>Settings Saved</span>
            </>
          ) : (
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          )}
        </button>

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
