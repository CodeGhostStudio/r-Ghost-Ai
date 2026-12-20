'use client';

import React from 'react';
import { Check, KeyRound, RotateCcw } from 'lucide-react';
import { MODEL_OPTIONS, ThinkingLevelOption, WorkspaceConfig } from '@/types/studio';
import { triggerHaptic } from '@/lib/haptics';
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
    triggerHaptic('light');
    onChange({ ...config, [field]: !config[field] });
  };

  const hasKey = Boolean(config.openAiApiKey && config.openAiApiKey.trim().length > 0);

  return (
    <div className="space-y-6 pb-4">
      <section>
        <div className="flex items-center justify-between px-3 pb-1.5">
          <h3 className="text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
            OpenAI API Key
          </h3>
          <span
            className={`inline-flex items-center gap-1 text-[12px] font-medium ${
              hasKey ? 'text-[#30D158]' : 'text-[rgba(235,235,245,0.45)]'
            }`}
          >
            {hasKey && <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
            <span>{hasKey ? 'Active' : 'Not Set'}</span>
          </span>
        </div>
        <div className="ios-grouped-card p-4 space-y-3">
          <div className="flex items-center gap-2.5 text-[14px] font-medium text-white">
            <KeyRound
              className={`h-4 w-4 ${hasKey ? 'text-[#30D158]' : 'text-[#0A84FF]'}`}
              strokeWidth={2}
            />
            <span>API Key (Stored Locally)</span>
          </div>
          <input
            type="password"
            value={config.openAiApiKey}
            onChange={(e) => onChange({ ...config, openAiApiKey: e.target.value })}
            placeholder="sk-..."
            aria-label="Custom OpenAI API Key"
            className="min-h-[44px] w-full rounded-[12px] bg-[#2C2C2E] px-3.5 font-mono text-[13px] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
          />
          <p className="text-[12px] leading-relaxed text-[rgba(235,235,245,0.5)]">
            Saved exclusively in your browser for GPT-4o Mini, GPT-4o, DALL-E 3, and TTS.
          </p>
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Model & Reasoning
        </h3>
        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
          <div className="flex flex-col gap-2 px-4 py-3.5">
            <label htmlFor="admin-model-select" className="text-[15px] font-medium text-white">
              Active Model
            </label>
            <select
              id="admin-model-select"
              value={config.model}
              onChange={(e) => {
                triggerHaptic('selection');
                onChange({ ...config, model: e.target.value });
              }}
              className="min-h-[44px] w-full rounded-[12px] bg-[#2C2C2E] px-3 text-[14px] text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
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
              <span className="text-[15px] font-medium text-white">Thinking Depth</span>
              <span className="text-[13px] text-[rgba(235,235,245,0.55)] tabular-nums">
                {config.thinkingLevel.charAt(0) + config.thinkingLevel.slice(1).toLowerCase()}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-0.5 rounded-[10px] bg-black/60 p-0.5">
              {THINKING_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    onChange({ ...config, thinkingLevel: level });
                  }}
                  className={`ios-press min-h-[36px] rounded-[8px] text-[12px] font-medium transition-colors ${
                    config.thinkingLevel === level
                      ? 'bg-[#3A3A3C] text-white shadow-sm'
                      : 'text-[rgba(235,235,245,0.6)] hover:text-white'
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
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Runtime Behavior
        </h3>
        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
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
              desc: 'Store threads locally on this device',
            },
          ].map((item) => {
            const checked = config[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-white">{item.label}</p>
                  <p className="mt-0.5 text-[12px] text-[rgba(235,235,245,0.5)]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  onClick={() => toggleField(item.key)}
                  className={`relative inline-flex h-[31px] w-[51px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors ${
                    checked ? 'bg-[#30D158]' : 'bg-[#39393D]'
                  }`}
                >
                  <span
                    className={`inline-block h-[27px] w-[27px] transform rounded-full bg-white shadow-md transition-transform duration-200 ${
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

      <div className="space-y-2 pt-1">
        <button
          type="button"
          disabled={isSaving}
          onClick={onSaveConfig}
          className="ios-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0A84FF] px-4 text-[15px] font-semibold text-white transition hover:bg-[#3399FF] disabled:opacity-60"
        >
          {saveStatus === 'saved' ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.4} />
              <span>Settings Saved</span>
            </>
          ) : (
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          )}
        </button>

        <button
          type="button"
          onClick={onResetBlank}
          className="ios-press flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-medium text-[#FF453A] transition hover:bg-[#FF453A]/10"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Reset to Default</span>
        </button>
      </div>
    </div>
  );
};
