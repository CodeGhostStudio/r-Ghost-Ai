'use client';

import React from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { Persona, WorkspaceConfig } from '@/types/studio';
import { PRESET_PERSONAS } from '@/lib/presets';
import { AdminSettingsTab } from './AdminSettingsTab';
import { SystemStructureTab } from './SystemStructureTab';
import { PersonaTab } from './PersonaTab';

export type StudioTab = 'admin' | 'structure' | 'persona';

interface StudioSheetProps {
  open: boolean;
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  onClose: () => void;
  config: WorkspaceConfig;
  onConfigChange: (next: WorkspaceConfig) => void;
  personas: Persona[];
  onSelectPersona: (id: string) => void;
  onSavePersona: (
    draft: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<Persona>;
  onDeletePersona: (id: string) => Promise<void>;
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

export const StudioSheet: React.FC<StudioSheetProps> = ({
  open,
  activeTab,
  onTabChange,
  onClose,
  config,
  onConfigChange,
  personas,
  onSelectPersona,
  onSavePersona,
  onDeletePersona,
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
  const activePersona =
    [...personas, ...PRESET_PERSONAS].find((p) => p.id === config.activePersonaId) || null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="r/Ghost Ai Studio"
        >
          <motion.div
            initial={{ y: 56, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 48, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.85 }}
            className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-white/[0.09] bg-[#141417] apple-sheet sm:rounded-[28px]"
          >
            <div className="flex flex-col items-center border-b border-white/[0.06] px-5 pt-2.5 pb-3">
              <div className="mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

              <div className="flex w-full items-center justify-between gap-3">
                <h2 className="text-base font-semibold tracking-tight text-white">
                  r/Ghost Ai Studio
                </h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  aria-label="Close studio"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300 transition-colors hover:bg-white/[0.14] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="mt-3 grid w-full grid-cols-3 gap-1 rounded-xl bg-[#0d0d10] p-1">
                {[
                  { id: 'admin' as const, label: 'Admin' },
                  { id: 'structure' as const, label: 'Structure' },
                  { id: 'persona' as const, label: 'Persona' },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onTabChange(tab.id)}
                      className={`relative min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                        isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="studio-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-[#27272c] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pt-4 pb-safe">
              {activeTab === 'admin' && (
                <AdminSettingsTab
                  config={config}
                  onChange={onConfigChange}
                  user={user}
                  isAdmin={isAdmin}
                  onSignIn={onSignIn}
                  onSignOut={onSignOut}
                  onSaveUserConfig={onSaveUserConfig}
                  onSaveGlobalConfig={onSaveGlobalConfig}
                  onResetBlank={onResetBlank}
                  isSaving={isSaving}
                  saveStatus={saveStatus}
                />
              )}
              {activeTab === 'structure' && (
                <SystemStructureTab
                  config={config}
                  activePersona={activePersona}
                  onChange={onConfigChange}
                  onSave={onSaveUserConfig}
                  canSave={Boolean(user)}
                  isSaving={isSaving}
                />
              )}
              {activeTab === 'persona' && (
                <PersonaTab
                  personas={personas}
                  activePersonaId={config.activePersonaId}
                  onSelectPersona={onSelectPersona}
                  onSavePersona={onSavePersona}
                  onDeletePersona={onDeletePersona}
                  isSignedIn={Boolean(user)}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
