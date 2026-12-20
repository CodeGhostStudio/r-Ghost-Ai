'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { Persona, WorkspaceConfig } from '@/types/studio';
import { PRESET_PERSONAS } from '@/lib/presets';
import { IOS_EASE, IOS_SHEET_SPRING, IOS_SPRING } from '@/lib/haptics';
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
  onSaveConfig: () => Promise<void>;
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
  onSaveConfig,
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
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="r/Ghost Ai Studio"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.4 }}
            transition={IOS_SHEET_SPRING}
            className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-[#000000] apple-sheet sm:rounded-[28px]"
          >
            <div className="ios-vibrancy-dark ios-hairline-b flex flex-col items-center px-4 pt-2 pb-3">
              <div className="mb-2.5 h-[5px] w-9 rounded-full bg-[rgba(235,235,245,0.28)] sm:hidden" />

              <div className="flex w-full items-center justify-between gap-3">
                <h2 className="text-[17px] font-semibold tracking-[-0.022em] text-white">
                  r/Ghost Ai Studio
                </h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={onClose}
                  aria-label="Close studio"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2C2C2E] text-[rgba(235,235,245,0.75)] transition-colors hover:bg-[#3A3A3C] hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={2.4} />
                </motion.button>
              </div>

              <div className="mt-3 grid w-full grid-cols-3 gap-0.5 rounded-[10px] bg-[#1C1C1E] p-0.5">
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
                      className={`relative min-h-[34px] rounded-[8px] text-[13px] font-medium transition-colors ${
                        isActive ? 'text-white' : 'text-[rgba(235,235,245,0.6)] hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="studio-tab-pill"
                          transition={IOS_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-[#3A3A3C] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-y-contain px-4 pt-4 pb-safe no-scrollbar">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: IOS_EASE }}
                >
                  {activeTab === 'admin' && (
                    <AdminSettingsTab
                      config={config}
                      onChange={onConfigChange}
                      onSaveConfig={onSaveConfig}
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
                      onSave={onSaveConfig}
                      canSave={true}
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
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
