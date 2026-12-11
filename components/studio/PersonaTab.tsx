'use client';

import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { Persona } from '@/types/studio';
import { PRESET_PERSONAS } from '@/lib/presets';

interface PersonaTabProps {
  personas: Persona[];
  activePersonaId: string;
  onSelectPersona: (id: string) => void;
  onSavePersona: (
    draft: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<Persona>;
  onDeletePersona: (id: string) => Promise<void>;
  isSignedIn: boolean;
}

export const PersonaTab: React.FC<PersonaTabProps> = ({
  personas,
  activePersonaId,
  onSelectPersona,
  onSavePersona,
  onDeletePersona,
  isSignedIn,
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
        <div className="flex items-center justify-between px-1 pb-2">
          <h3 className="text-xs font-medium text-zinc-400">Your Personas</h3>
          <button
            type="button"
            onClick={() => loadPersonaIntoEditor(null)}
            className="flex items-center gap-1 text-xs font-medium text-zinc-200 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Persona</span>
          </button>
        </div>

        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          <button
            type="button"
            onClick={() => handleSelectRow('')}
            className={`flex min-h-[44px] w-full items-center justify-between px-4 py-3 text-left text-sm transition ${
              activePersonaId === '' ? 'bg-white/[0.06] text-white' : 'text-zinc-300 hover:bg-white/[0.03]'
            }`}
          >
            <span>None (Blank Default)</span>
            {activePersonaId === '' && <Check className="h-4 w-4 text-white" />}
          </button>

          {personas.map((persona) => {
            const isSelected = activePersonaId === persona.id;
            return (
              <div
                key={persona.id}
                className={`flex items-center justify-between gap-2 px-4 py-2.5 ${
                  isSelected ? 'bg-white/[0.06]' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectRow(persona.id)}
                  className="flex min-h-[40px] flex-1 flex-col items-start justify-center text-left"
                >
                  <span className="text-sm font-medium text-zinc-100">{persona.name}</span>
                  {persona.role && (
                    <span className="max-w-[220px] truncate text-xs text-zinc-500">
                      {persona.role}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-1">
                  {isSelected && <Check className="mr-1 h-4 w-4 text-white" />}
                  <button
                    type="button"
                    onClick={() => onDeletePersona(persona.id)}
                    aria-label={`Delete ${persona.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-white/[0.06] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">
          Human Voice & Technical Presets
        </h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          {PRESET_PERSONAS.map((preset) => {
            const isSelected = activePersonaId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectRow(preset.id)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition ${
                  isSelected ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-zinc-100">{preset.name}</p>
                  <p className="truncate text-xs text-zinc-500">{preset.role}</p>
                </div>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-white" />}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">
          {editingId ? 'Edit Persona' : 'Create Custom Persona'}
        </h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          <div className="px-4 py-3">
            <label htmlFor="persona-name" className="block text-xs text-zinc-500">
              Name
            </label>
            <input
              id="persona-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Executive Editor"
              className="mt-1 min-h-[36px] w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
          <div className="px-4 py-3">
            <label htmlFor="persona-role" className="block text-xs text-zinc-500">
              Role
            </label>
            <input
              id="persona-role"
              type="text"
              maxLength={120}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Concise product strategist"
              className="mt-1 min-h-[36px] w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
          <div className="px-4 py-3">
            <label htmlFor="persona-instructions" className="block text-xs text-zinc-500">
              Voice & Behavior Notes
            </label>
            <textarea
              id="persona-instructions"
              rows={3}
              maxLength={4000}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Describe how this persona thinks, writes, and responds..."
              className="mt-1.5 w-full resize-none bg-transparent text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-1 pb-2 text-xs font-medium text-zinc-400">Tone Calibration</h3>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-[#1c1c1e]">
          {[
            { label: 'Conciseness', value: conciseness, setter: setConciseness },
            { label: 'Formality', value: formality, setter: setFormality },
            { label: 'Creativity', value: creativity, setter: setCreativity },
          ].map((slider) => (
            <div key={slider.label} className="px-4 py-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-100">{slider.label}</span>
                <span className="text-xs text-zinc-400 tabular-nums">{slider.value}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={slider.value}
                onChange={(e) => slider.setter(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-white"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        disabled={saving || !name.trim()}
        onClick={handleSave}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-50"
      >
        {savedFlag ? (
          <>
            <Check className="h-4 w-4" />
            <span>{isSignedIn ? 'Persona Saved to Firebase' : 'Persona Applied'}</span>
          </>
        ) : (
          <span>
            {saving
              ? 'Saving...'
              : editingId
              ? isSignedIn
                ? 'Update Persona'
                : 'Apply Persona Locally'
              : isSignedIn
              ? 'Save Custom Copy'
              : 'Apply Custom Persona'}
          </span>
        )}
      </button>
    </div>
  );
};
