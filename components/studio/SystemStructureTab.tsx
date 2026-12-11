'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { OutputFormatOption, Persona, WorkspaceConfig } from '@/types/studio';
import { compileSystemPrompt } from '@/lib/prompt-compiler';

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
    onChange({
      ...config,
      structuralRules: [...config.structuralRules, trimmed.slice(0, 400)],
    });
    setNewRule('');
  };

  const removeRule = (index: number) => {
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
        <div className="flex items-center justify-between px-1 pb-2">
          <h3 className="text-xs font-medium text-zinc-400">Core System Directive</h3>
          <span className="text-xs text-zinc-500 tabular-nums">
            {config.systemInstruction.length}/8000
          </span>
        </div>
        <div className="overflow-hidden rounded-2xl bg-[#1c1c1e] p-3">
          <textarea
            rows={4}
            maxLength={8000}
            value={config.systemInstruction}
            onChange={(e) => onChange({ ...config, systemInstruction: e.target.value })}
            placeholder="Write your core system prompt here, or leave blank..."
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between px-1 pb-2">
          <h3 className="text-xs font-medium text-zinc-400">Structural Rules</h3>
          <span className="text-xs text-zinc-500 tabular-nums">
            {config.structuralRules.length}/20
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl bg-[#1c1c1e]">
          {config.structuralRules.length === 0 ? (
            <p className="px-4 py-3.5 text-xs text-zinc-500">
              No structural rules defined yet. Add constraints below.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {config.structuralRules.map((rule, index) => (
                <li key={`${index}-${rule.slice(0, 12)}`} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 text-xs font-medium text-zinc-500 tabular-nums">
                    {index + 1}.
                  </span>
                  <span className="flex-1 text-sm leading-snug text-zinc-200 break-words">
                    {rule}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRule(index)}
                    aria-label="Remove rule"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2 border-t border-white/[0.06] p-2.5">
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
              className="min-h-[40px] flex-1 bg-transparent px-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={addRule}
              disabled={!newRule.trim() || config.structuralRules.length >= 20}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.1] text-zinc-100 transition hover:bg-white/[0.18] disabled:opacity-40"
              aria-label="Add structural rule"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Output Format</h3>
        <div className="rounded-2xl bg-[#1c1c1e] p-3">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#141417] p-1">
            {OUTPUT_FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onChange({ ...config, outputFormat: fmt.id })}
                className={`min-h-[38px] rounded-lg text-xs font-medium transition ${
                  config.outputFormat === fmt.id
                    ? 'bg-[#2c2c30] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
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
              className="mt-3 w-full resize-none rounded-xl border border-white/[0.06] bg-[#141417] p-3 font-mono text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
            />
          )}
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Compiled System Prompt</h3>
        <pre className="max-h-40 overflow-auto rounded-2xl border border-white/[0.06] bg-[#101013] p-3.5 font-mono text-xs leading-relaxed text-zinc-400 whitespace-pre-wrap">
          {compiled || 'Blank — no system instructions or persona currently applied.'}
        </pre>
      </section>

      {canSave && (
        <button
          type="button"
          disabled={isSaving}
          onClick={handleSave}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-60"
        >
          {savedNotice ? (
            <>
              <Check className="h-4 w-4" />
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
