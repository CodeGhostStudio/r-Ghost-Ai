'use client';

import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { OutputFormatOption, Persona, WorkspaceConfig } from '@/types/studio';
import { compileSystemPrompt } from '@/lib/prompt-compiler';
import { triggerHaptic } from '@/lib/haptics';

interface SystemStructureTabProps {
  config: WorkspaceConfig;
  activePersona: Persona | null;
  onChange: (next: WorkspaceConfig) => void;
  onSave?: () => Promise<void>;
  canSave: boolean;
  isSaving: boolean;
}

const OUTPUT_FORMATS: { id: OutputFormatOption; label: string }[] = [
  { id: 'prose', label: 'Prose' },
  { id: 'bullets', label: 'Bullets' },
  { id: 'json', label: 'JSON' },
  { id: 'custom', label: 'Custom' },
];

export const SystemStructureTab: React.FC<SystemStructureTabProps> = ({
  config,
  activePersona,
  onChange,
  onSave,
  canSave,
  isSaving,
}) => {
  const [newRule, setNewRule] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const addRule = () => {
    const trimmed = newRule.trim();
    if (!trimmed || config.structuralRules.length >= 20) return;
    triggerHaptic('light');
    onChange({
      ...config,
      structuralRules: [...config.structuralRules, trimmed.slice(0, 400)],
    });
    setNewRule('');
  };

  const removeRule = (index: number) => {
    triggerHaptic('warning');
    onChange({
      ...config,
      structuralRules: config.structuralRules.filter((_, i) => i !== index),
    });
  };

  const compiled = compileSystemPrompt(config, activePersona);

  const handleSave = async () => {
    if (!onSave) return;
    await onSave();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-6 pb-4">
      <section>
        <div className="flex items-center justify-between px-3 pb-1.5">
          <h3 className="text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
            Core System Directive
          </h3>
          <span className="text-[12px] text-[rgba(235,235,245,0.4)] tabular-nums">
            {config.systemInstruction.length}/8000
          </span>
        </div>
        <div className="ios-grouped-card overflow-hidden p-3.5">
          <textarea
            rows={4}
            maxLength={8000}
            value={config.systemInstruction}
            onChange={(e) => onChange({ ...config, systemInstruction: e.target.value })}
            placeholder="Write your core system prompt here, or leave blank..."
            className="w-full resize-none bg-transparent text-[15px] leading-[1.48] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none"
          />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between px-3 pb-1.5">
          <h3 className="text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
            Structural Rules
          </h3>
          <span className="text-[12px] text-[rgba(235,235,245,0.4)] tabular-nums">
            {config.structuralRules.length}/20
          </span>
        </div>

        <div className="ios-grouped-card overflow-hidden">
          {config.structuralRules.length === 0 ? (
            <p className="px-4 py-3.5 text-[13px] text-[rgba(235,235,245,0.48)]">
              No structural rules defined yet. Add constraints below.
            </p>
          ) : (
            <ul className="divide-y divide-[rgba(84,84,88,0.45)]">
              {config.structuralRules.map((rule, index) => (
                <li
                  key={`${index}-${rule.slice(0, 12)}`}
                  className="flex items-start gap-3 px-4 py-3"
                >
                  <span className="mt-0.5 text-[13px] font-medium text-[rgba(235,235,245,0.45)] tabular-nums">
                    {index + 1}.
                  </span>
                  <span className="flex-1 text-[15px] leading-snug text-white break-words">
                    {rule}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRule(index)}
                    aria-label="Remove rule"
                    className="ios-press flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(235,235,245,0.45)] hover:text-[#FF453A]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="ios-hairline-t flex items-center gap-2 p-2.5">
            <input
              type="text"
              maxLength={400}
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addRule();
                }
              }}
              placeholder="Add a rule or constraint..."
              className="min-h-[42px] flex-1 bg-transparent px-2 text-[15px] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none"
            />
            <button
              type="button"
              onClick={addRule}
              disabled={!newRule.trim() || config.structuralRules.length >= 20}
              className="ios-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-white transition disabled:opacity-35"
              aria-label="Add structural rule"
            >
              <Plus className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Output Format
        </h3>
        <div className="ios-grouped-card p-3">
          <div className="grid grid-cols-4 gap-0.5 rounded-[10px] bg-black/60 p-0.5">
            {OUTPUT_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  onChange({ ...config, outputFormat: fmt.id });
                }}
                className={`ios-press min-h-[36px] rounded-[8px] text-[13px] font-medium transition-colors ${
                  config.outputFormat === fmt.id
                    ? 'bg-[#3A3A3C] text-white shadow-sm'
                    : 'text-[rgba(235,235,245,0.6)] hover:text-white'
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          {config.outputFormat === 'custom' && (
            <textarea
              rows={3}
              maxLength={2000}
              value={config.customFormatTemplate}
              onChange={(e) => onChange({ ...config, customFormatTemplate: e.target.value })}
              placeholder="Define custom response template..."
              className="mt-3 w-full resize-none rounded-[12px] bg-[#2C2C2E] p-3 font-mono text-[12px] text-white placeholder:text-[rgba(235,235,245,0.3)] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
            />
          )}
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Compiled System Prompt
        </h3>
        <pre className="ios-grouped-card max-h-40 overflow-auto p-3.5 font-mono text-[12px] leading-relaxed text-[rgba(235,235,245,0.65)] whitespace-pre-wrap">
          {compiled || 'Blank — no system instructions or persona currently applied.'}
        </pre>
      </section>

      {canSave && (
        <button
          type="button"
          disabled={isSaving}
          onClick={handleSave}
          className="ios-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0A84FF] px-4 text-[15px] font-semibold text-white transition hover:bg-[#3399FF] disabled:opacity-60"
        >
          {savedNotice ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.4} />
              <span>Structure Saved</span>
            </>
          ) : (
            <span>{isSaving ? 'Saving...' : 'Save System Structure'}</span>
          )}
        </button>
      )}
    </div>
  );
};
