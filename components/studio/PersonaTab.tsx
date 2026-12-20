'use client';

import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { Persona } from '@/types/studio';
import { PRESET_PERSONAS } from '@/lib/presets';
import { triggerHaptic } from '@/lib/haptics';

interface PersonaTabProps {
  personas: Persona[];
  activePersonaId: string;
  onSelectPersona: (id: string) => void;
  onSavePersona: (
    draft: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<Persona>;
  onDeletePersona: (id: string) => Promise<void>;
}

export const PersonaTab: React.FC<PersonaTabProps> = ({
  personas,
  activePersonaId,
  onSelectPersona,
  onSavePersona,
  onDeletePersona,
}) => {
  const allPersonas = [...personas, ...PRESET_PERSONAS];
  const initialActive = allPersonas.find((p) => p.id === activePersonaId) || null;

  const [editingId, setEditingId] = useState<string>(
    initialActive && initialActive.ownerId !== 'system' ? initialActive.id : ''
  );
  const [name, setName] = useState(initialActive?.name || '');
  const [role, setRole] = useState(initialActive?.role || '');
  const [instructions, setInstructions] = useState(initialActive?.instructions || '');
  const [conciseness, setConciseness] = useState(initialActive?.conciseness ?? 50);
  const [formality, setFormality] = useState(initialActive?.formality ?? 50);
  const [creativity, setCreativity] = useState(initialActive?.creativity ?? 50);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const loadPersonaIntoEditor = (persona: Persona | null) => {
    setEditingId(persona && persona.ownerId !== 'system' ? persona.id : '');
    setName(persona?.name || '');
    setRole(persona?.role || '');
    setInstructions(persona?.instructions || '');
    setConciseness(persona?.conciseness ?? 50);
    setFormality(persona?.formality ?? 50);
    setCreativity(persona?.creativity ?? 50);
  };

  const handleSelectRow = (id: string) => {
    onSelectPersona(id);
    const target = allPersonas.find((p) => p.id === id) || null;
    loadPersonaIntoEditor(target);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const saved = await onSavePersona({
        id: editingId,
        name: name.trim(),
        role: role.trim(),
        instructions: instructions.trim(),
        conciseness,
        formality,
        creativity,
      });
      setEditingId(saved.id);
      onSelectPersona(saved.id);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <section>
        <div className="flex items-center justify-between px-3 pb-1.5">
          <h3 className="text-[12px] font-medium text-[rgba(235,235,245,0.55)]">Your Personas</h3>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              loadPersonaIntoEditor(null);
            }}
            className="ios-press flex items-center gap-1 text-[13px] font-medium text-[#0A84FF] hover:text-[#409CFF]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>New</span>
          </button>
        </div>

        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
          <button
            type="button"
            onClick={() => handleSelectRow('')}
            className={`ios-press flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-[15px] transition-colors ${
              activePersonaId === '' ? 'bg-[#0A84FF]/15 text-white' : 'text-white hover:bg-white/[0.03]'
            }`}
          >
            <span>None (Blank Default)</span>
            {activePersonaId === '' && (
              <Check className="h-4 w-4 text-[#0A84FF]" strokeWidth={2.4} />
            )}
          </button>

          {personas.map((persona) => {
            const isSelected = activePersonaId === persona.id;
            return (
              <div
                key={persona.id}
                className={`flex items-center justify-between gap-2 px-4 py-2 ${
                  isSelected ? 'bg-[#0A84FF]/15' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectRow(persona.id)}
                  className="ios-press flex min-h-[44px] flex-1 flex-col items-start justify-center text-left"
                >
                  <span className="text-[15px] font-medium text-white">{persona.name}</span>
                  {persona.role && (
                    <span className="max-w-[220px] truncate text-[12px] text-[rgba(235,235,245,0.5)]">
                      {persona.role}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-1">
                  {isSelected && (
                    <Check className="mr-1 h-4 w-4 text-[#0A84FF]" strokeWidth={2.4} />
                  )}
                  <button
                    type="button"
                    onClick={() => onDeletePersona(persona.id)}
                    aria-label={`Delete ${persona.name}`}
                    className="ios-press flex h-9 w-9 items-center justify-center rounded-full text-[rgba(235,235,245,0.45)] hover:text-[#FF453A]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Human Voice & Technical Presets
        </h3>
        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
          {PRESET_PERSONAS.map((preset) => {
            const isSelected = activePersonaId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectRow(preset.id)}
                className={`ios-press flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                  isSelected ? 'bg-[#0A84FF]/15' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium text-white">{preset.name}</p>
                  <p className="truncate text-[12px] text-[rgba(235,235,245,0.5)]">{preset.role}</p>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-[#0A84FF]" strokeWidth={2.4} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          {editingId ? 'Edit Persona' : 'Create Custom Persona'}
        </h3>
        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
          <div className="px-4 py-3">
            <label htmlFor="persona-name" className="block text-[12px] text-[rgba(235,235,245,0.5)]">
              Name
            </label>
            <input
              id="persona-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Executive Editor"
              className="mt-1 min-h-[36px] w-full bg-transparent text-[15px] text-white placeholder:text-[rgba(235,235,245,0.28)] focus:outline-none"
            />
          </div>
          <div className="px-4 py-3">
            <label htmlFor="persona-role" className="block text-[12px] text-[rgba(235,235,245,0.5)]">
              Role
            </label>
            <input
              id="persona-role"
              type="text"
              maxLength={120}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Concise product strategist"
              className="mt-1 min-h-[36px] w-full bg-transparent text-[15px] text-white placeholder:text-[rgba(235,235,245,0.28)] focus:outline-none"
            />
          </div>
          <div className="px-4 py-3">
            <label
              htmlFor="persona-instructions"
              className="block text-[12px] text-[rgba(235,235,245,0.5)]"
            >
              Voice & Behavior Notes
            </label>
            <textarea
              id="persona-instructions"
              rows={3}
              maxLength={4000}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Describe how this persona thinks, writes, and responds..."
              className="mt-1.5 w-full resize-none bg-transparent text-[15px] leading-[1.45] text-white placeholder:text-[rgba(235,235,245,0.28)] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-3 pb-1.5 text-[12px] font-medium text-[rgba(235,235,245,0.55)]">
          Tone Calibration
        </h3>
        <div className="ios-grouped-card divide-y divide-[rgba(84,84,88,0.45)] overflow-hidden">
          {[
            { label: 'Conciseness', value: conciseness, setter: setConciseness },
            { label: 'Formality', value: formality, setter: setFormality },
            { label: 'Creativity', value: creativity, setter: setCreativity },
          ].map((slider) => (
            <div key={slider.label} className="px-4 py-3.5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[15px] font-medium text-white">{slider.label}</span>
                <span className="text-[13px] text-[rgba(235,235,245,0.55)] tabular-nums">
                  {slider.value}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={slider.value}
                onChange={(e) => slider.setter(Number(e.target.value))}
                className="ios-slider w-full cursor-pointer"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        disabled={saving || !name.trim()}
        onClick={handleSave}
        className="ios-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0A84FF] px-4 text-[15px] font-semibold text-white transition hover:bg-[#3399FF] disabled:opacity-45"
      >
        {savedFlag ? (
          <>
            <Check className="h-4 w-4" strokeWidth={2.4} />
            <span>Persona Saved</span>
          </>
        ) : (
          <span>
            {saving ? 'Saving...' : editingId ? 'Update Persona' : 'Save Custom Persona'}
          </span>
        )}
      </button>
    </div>
  );
};
