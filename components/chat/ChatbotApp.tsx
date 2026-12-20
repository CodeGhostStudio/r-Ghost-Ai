'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertCircle, EyeOff, Menu, SlidersHorizontal, X } from 'lucide-react';
import { compileSystemPrompt } from '@/lib/prompt-compiler';
import { PRESET_PERSONAS } from '@/lib/presets';
import { IOS_EASE, IOS_SHEET_SPRING, triggerHaptic } from '@/lib/haptics';
import {
  deleteLocalChatMessages,
  generateLocalId,
  loadLocalChats,
  loadLocalConfig,
  loadLocalMessagesMap,
  loadLocalPersonas,
  loadLocalRedditEntries,
  saveLocalChats,
  saveLocalConfig,
  saveLocalMessagesForChat,
  saveLocalPersonas,
  saveLocalRedditEntries,
} from '@/lib/local-storage';
import {
  ChatMessage,
  ChatSession,
  ChatStyleOptions,
  DEFAULT_CHAT_STYLE_OPTIONS,
  DEFAULT_MEDIA_OPTIONS,
  DEFAULT_WORKSPACE_CONFIG,
  MediaGenerationKind,
  MediaOptions,
  Persona,
  RedditEntry,
  RedditStatus,
  ReplyMode,
  WorkspaceConfig,
} from '@/types/studio';
import { BrandMark } from './BrandMark';
import { ChatComposer } from './ChatComposer';
import { GhostCausticBackground } from './GhostCausticBackground';
import { HistoryDrawer } from './HistoryDrawer';
import { MessageList } from './MessageList';
import { OfflineIndicator } from '@/components/pwa/OfflineIndicator';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { StudioSheet, StudioTab } from '@/components/studio/StudioSheet';

export const ChatbotApp: React.FC = () => {
  const [config, setConfig] = useState<WorkspaceConfig>(DEFAULT_WORKSPACE_CONFIG);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [redditEntries, setRedditEntries] = useState<RedditEntry[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState('');
  const [replyMode, setReplyMode] = useState<ReplyMode>('new_post');
  const [styleOptions, setStyleOptions] = useState<ChatStyleOptions>(DEFAULT_CHAT_STYLE_OPTIONS);
  const [generationKind, setGenerationKind] = useState<MediaGenerationKind>('chat');
  const [mediaOptions, setMediaOptions] = useState<MediaOptions>(DEFAULT_MEDIA_OPTIONS);
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('admin');

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setConfig(loadLocalConfig());
      setPersonas(loadLocalPersonas());
      setChats(loadLocalChats());
      setRedditEntries(loadLocalRedditEntries());
    });
    return () => {
      active = false;
    };
  }, []);

  const lastMessageContent = messages[messages.length - 1]?.content ?? '';

  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages.length, lastMessageContent]);

  const handleSaveConfig = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      saveLocalConfig(config);
      triggerHaptic('success');
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 1800);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePersona = async (
    draft: Omit<Persona, 'ownerId' | 'createdAt' | 'updatedAt'>
  ): Promise<Persona> => {
    const id = draft.id || generateLocalId('persona');
    const saved: Persona = { ...draft, id, ownerId: 'local' };
    setPersonas((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists ? prev.map((p) => (p.id === id ? saved : p)) : [saved, ...prev];
      saveLocalPersonas(next);
      return next;
    });
    triggerHaptic('success');
    return saved;
  };

  const handleDeletePersona = async (personaId: string) => {
    triggerHaptic('warning');
    setPersonas((prev) => {
      const next = prev.filter((p) => p.id !== personaId);
      saveLocalPersonas(next);
      return next;
    });
    if (config.activePersonaId === personaId) {
      const nextConfig = { ...config, activePersonaId: '' };
      setConfig(nextConfig);
      saveLocalConfig(nextConfig);
    }
  };

  const handleSelectPersona = (personaId: string) => {
    triggerHaptic('selection');
    const nextConfig = { ...config, activePersonaId: personaId };
    setConfig(nextConfig);
    saveLocalConfig(nextConfig);
  };

  const handleSelectChat = (chatId: string) => {
    triggerHaptic('selection');
    setErrorMsg(null);
    setActiveChatId(chatId);
    const map = loadLocalMessagesMap();
    setMessages(map[chatId] || []);
  };

  const handleDeleteChat = (chatId: string) => {
    triggerHaptic('warning');
    deleteLocalChatMessages(chatId);
    setChats((prev) => {
      const next = prev.filter((c) => c.id !== chatId);
      saveLocalChats(next);
      return next;
    });
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  };

  const handleNewChat = () => {
    triggerHaptic('light');
    if (abortRef.current) abortRef.current.abort();
    setIsGenerating(false);
    setActiveChatId(null);
    setMessages([]);
    setErrorMsg(null);
  };

  const handleSaveRedditEntry = async (draft: {
    chatId: string;
    subreddit: string;
    replyMode: ReplyMode;
    commentUrl: string;
    note: string;
    status: RedditStatus;
  }) => {
    const normalized = draft.subreddit.trim().replace(/^\/+/, '');
    const cleanSub = normalized.startsWith('r/') ? normalized : `r/${normalized}`;
    const localEntry: RedditEntry = {
      id: generateLocalId('reddit'),
      ownerId: 'local',
      ...draft,
      subreddit: cleanSub === 'r/' ? 'r/general' : cleanSub,
    };
    setRedditEntries((prev) => {
      const next = [localEntry, ...prev];
      saveLocalRedditEntries(next);
      return next;
    });
    triggerHaptic('success');
  };

  const handleUpdateRedditStatus = async (entryId: string, status: RedditStatus) => {
    triggerHaptic('selection');
    setRedditEntries((prev) => {
      const next = prev.map((e) => (e.id === entryId ? { ...e, status } : e));
      saveLocalRedditEntries(next);
      return next;
    });
  };

  const handleDeleteRedditEntry = async (entryId: string) => {
    triggerHaptic('warning');
    setRedditEntries((prev) => {
      const next = prev.filter((e) => e.id !== entryId);
      saveLocalRedditEntries(next);
      return next;
    });
  };

  const persistConversation = (
    chatId: string | null,
    nextMessages: ChatMessage[],
    usedModel: string
  ) => {
    if (!chatId || !config.saveHistory || isEphemeral) return;
    saveLocalMessagesForChat(chatId, nextMessages);
    setChats((prev) => {
      const next = prev.map((c) =>
        c.id === chatId
          ? { ...c, messageCount: nextMessages.length, model: usedModel, personaId: config.activePersonaId }
          : c
      );
      saveLocalChats(next);
      return next;
    });
  };

  const runCompletion = async (historyForApi: ChatMessage[], existingChatId: string | null) => {
    const activePersona =
      [...personas, ...PRESET_PERSONAS].find((p) => p.id === config.activePersonaId) || null;
    const systemInstruction = compileSystemPrompt(config, activePersona, replyMode, styleOptions);
    const assistantMsgId = generateLocalId('msg');

    setMessages([
      ...historyForApi,
      { id: assistantMsgId, role: 'assistant', content: '', model: config.model },
    ]);
    setIsGenerating(true);
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;
    let finalText = '';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi.map((m) => ({ role: m.role, content: m.content })),
          model: config.model,
          thinkingLevel: config.thinkingLevel,
          systemInstruction,
          outputFormat: config.outputFormat,
          streaming: config.streaming,
          openAiApiKey: config.openAiApiKey,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }

      if (!config.streaming || !res.body) {
        const data = (await res.json()) as { text?: string };
        finalText = data.text || '';
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: finalText } : m))
        );
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === '[DONE]') continue;
            const parsed = JSON.parse(payload) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              finalText += parsed.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, content: finalText } : m))
              );
            }
          }
        }
      }

      if (finalText.trim()) {
        const completed: ChatMessage[] = [
          ...historyForApi,
          { id: assistantMsgId, role: 'assistant', content: finalText, model: config.model },
        ];
        persistConversation(existingChatId, completed, config.model);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        triggerHaptic('warning');
        const msg = err instanceof Error ? err.message : 'Unable to generate response.';
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => !(m.id === assistantMsgId && !m.content)));
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const runMediaGeneration = async (
    promptText: string,
    historyForApi: ChatMessage[],
    existingChatId: string | null,
    kind: 'image' | 'video' | 'audio'
  ) => {
    const assistantMsgId = generateLocalId('msg');
    const selectedMediaModel =
      kind === 'image'
        ? mediaOptions.imageModel
        : kind === 'video'
          ? 'gpt-4o-mini-video-sim'
          : mediaOptions.audioModel;

    setMessages([
      ...historyForApi,
      { id: assistantMsgId, role: 'assistant', content: '', model: selectedMediaModel },
    ]);
    setIsGenerating(true);
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          kind,
          prompt: promptText,
          imageModel: mediaOptions.imageModel,
          aspectRatio: mediaOptions.aspectRatio,
          imageSize: mediaOptions.imageSize,
          videoDuration: mediaOptions.videoDuration,
          videoResolution: mediaOptions.videoResolution,
          audioModel: mediaOptions.audioModel,
          referenceImageData: mediaOptions.referenceImageData,
          referenceImageMimeType: mediaOptions.referenceImageMimeType,
          openAiApiKey: config.openAiApiKey,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        kind?: 'image' | 'video' | 'audio';
        model?: string;
        mediaUrl?: string;
        mimeType?: string;
        caption?: string;
        meta?: string;
      };

      if (!res.ok || !data.mediaUrl || !data.kind) {
        throw new Error(data.error || `Media generation failed (${res.status})`);
      }

      const captionText = data.caption || '';
      const resolvedModel = data.model || selectedMediaModel;
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: captionText,
        model: resolvedModel,
        media: {
          kind: data.kind,
          url: data.mediaUrl,
          mimeType: data.mimeType || 'application/octet-stream',
          meta: data.meta,
        },
      };

      setMessages((prev) => prev.map((m) => (m.id === assistantMsgId ? assistantMsg : m)));
      persistConversation(existingChatId, [...historyForApi, assistantMsg], resolvedModel);
      triggerHaptic('success');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        triggerHaptic('warning');
        const msg = err instanceof Error ? err.message : 'Unable to generate media.';
        setErrorMsg(msg);
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && !m.content && !m.media))
        );
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;

    triggerHaptic('medium');
    const userMessage: ChatMessage = {
      id: generateLocalId('msg'),
      role: 'user',
      content: trimmed,
      model: config.model,
    };

    const nextHistory = [...messages, userMessage];
    setInput('');

    let targetChatId = activeChatId;
    if (config.saveHistory && !isEphemeral) {
      if (!targetChatId) {
        targetChatId = generateLocalId('chat');
        const title = trimmed.slice(0, 60);
        setActiveChatId(targetChatId);
        const newSession: ChatSession = {
          id: targetChatId,
          ownerId: 'local',
          title,
          personaId: config.activePersonaId,
          model: config.model,
          messageCount: 1,
        };
        setChats((prev) => {
          const next = [newSession, ...prev];
          saveLocalChats(next);
          return next;
        });
      }
      saveLocalMessagesForChat(targetChatId, nextHistory);
    }

    if (generationKind !== 'chat') {
      await runMediaGeneration(trimmed, nextHistory, targetChatId, generationKind);
      return;
    }

    await runCompletion(nextHistory, targetChatId);
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (isGenerating) return;
    triggerHaptic('light');
    const truncated = messages.slice(0, assistantIndex);
    if (truncated.length === 0) return;
    await runCompletion(truncated, activeChatId);
  };

  const activePersona =
    [...personas, ...PRESET_PERSONAS].find((p) => p.id === config.activePersonaId) || null;
  const latestAssistantNote =
    [...messages].reverse().find((m) => m.role === 'assistant')?.content.slice(0, 600) || '';
  const openStudio = (tab: StudioTab) => {
    triggerHaptic('light');
    setStudioTab(tab);
    setStudioOpen(true);
  };

  const isOverlayActive = studioOpen || drawerOpen;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-dvh w-full overflow-hidden bg-black text-white">
        <GhostCausticBackground />
        <OfflineIndicator />

        <motion.div
          animate={
            studioOpen
              ? { scale: 0.94, borderRadius: 24, opacity: 0.72 }
              : drawerOpen
                ? { scale: 0.96, x: 18, borderRadius: 20, opacity: 0.76 }
                : { scale: 1, x: 0, borderRadius: 0, opacity: 1 }
          }
          transition={IOS_SHEET_SPRING}
          className="flex h-full w-full flex-col overflow-hidden bg-black will-change-transform"
        >
          <header className="ios-vibrancy-dark ios-hairline-b sticky top-0 z-30 flex w-full items-center justify-between gap-3 px-3 pt-safe pb-2.5 pl-safe pr-safe sm:px-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                triggerHaptic('light');
                setDrawerOpen(true);
              }}
              aria-label="Open workspace menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1C1E] text-white transition-colors hover:bg-[#2C2C2E]"
            >
              <Menu className="h-[19px] w-[19px]" strokeWidth={1.9} />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => openStudio('persona')}
              className="flex min-h-[40px] max-w-[220px] items-center gap-2 rounded-full bg-[#1C1C1E] px-4 text-[15px] font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-[#2C2C2E]"
            >
              <SlidersHorizontal
                className="h-3.5 w-3.5 shrink-0 text-[#0A84FF]"
                strokeWidth={2}
              />
              <span className="truncate whitespace-nowrap">
                {activePersona ? activePersona.name : 'r/Ghost Ai'}
              </span>
            </motion.button>

            <div className="flex shrink-0 items-center gap-2">
              <PWAInstallButton compact />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  triggerHaptic('selection');
                  setIsEphemeral((prev) => !prev);
                }}
                aria-label={isEphemeral ? 'Disable temporary chat' : 'Enable temporary chat'}
                title={isEphemeral ? 'Temporary mode on' : 'Temporary mode off'}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                  isEphemeral
                    ? 'bg-[#0A84FF] text-white'
                    : 'bg-[#1C1C1E] text-[rgba(235,235,245,0.72)] hover:bg-[#2C2C2E] hover:text-white'
                }`}
              >
                <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </motion.button>
            </div>
          </header>

          <main
            ref={scrollRef}
            className="flex-1 overflow-y-auto overscroll-y-contain no-scrollbar"
            aria-hidden={isOverlayActive}
          >
            <AnimatePresence mode="wait">
              {messages.length === 0 ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: IOS_EASE }}
                  className="flex h-full flex-col items-center justify-center px-6 text-center"
                >
                  <div className="rounded-[24px] p-0.5 shadow-[0_12px_40px_-8px_rgba(255,107,43,0.28)]">
                    <BrandMark className="h-24 w-24" />
                  </div>
                  <h1 className="ghost-hero-text mt-5 font-display text-[34px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[40px]">
                    r/Ghost
                  </h1>
                  <p className="mt-2 max-w-[260px] text-[15px] leading-[1.45] tracking-[-0.011em] text-[rgba(235,235,245,0.55)]">
                    {isEphemeral
                      ? 'Temporary chat active. Nothing is saved.'
                      : 'Ask anything, draft replies, or create media.'}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeChatId || 'active-thread'}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: IOS_EASE }}
                >
                  <MessageList
                    messages={messages}
                    markdownEnabled={config.markdownEnabled}
                    isGenerating={isGenerating}
                    onRegenerate={handleRegenerate}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.2, ease: IOS_EASE }}
                className="mx-auto mb-1.5 w-full max-w-3xl px-3 sm:px-6"
              >
                <div className="flex items-center justify-between gap-3 rounded-[16px] bg-[#1C1C1E] px-4 py-3 text-[13px] text-[#FF453A] apple-bevel">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#FF453A]" strokeWidth={2} />
                    <span className="truncate text-[rgba(255,69,58,0.95)]">{errorMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setErrorMsg(null);
                    }}
                    aria-label="Dismiss error"
                    className="ios-press flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[rgba(235,235,245,0.75)] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <ChatComposer
            value={input}
            onChange={setInput}
            onSend={handleSend}
            onStop={() => {
              triggerHaptic('light');
              abortRef.current?.abort();
            }}
            onNewChat={handleNewChat}
            model={config.model}
            onSelectModel={(model) => {
              triggerHaptic('selection');
              setConfig((prev) => ({ ...prev, model }));
            }}
            replyMode={replyMode}
            onSelectReplyMode={(mode) => {
              triggerHaptic('selection');
              setReplyMode(mode);
            }}
            styleOptions={styleOptions}
            onChangeStyleOptions={setStyleOptions}
            generationKind={generationKind}
            onSelectKind={(kind) => {
              triggerHaptic('selection');
              setGenerationKind(kind);
            }}
            mediaOptions={mediaOptions}
            onChangeMediaOptions={setMediaOptions}
            isGenerating={isGenerating}
          />
        </motion.div>

        <HistoryDrawer
          open={drawerOpen}
          onClose={() => {
            triggerHaptic('light');
            setDrawerOpen(false);
          }}
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          onNewChat={handleNewChat}
          onOpenStudio={openStudio}
          redditEntries={redditEntries}
          defaultReplyMode={replyMode}
          latestAssistantNote={latestAssistantNote}
          onSaveRedditEntry={handleSaveRedditEntry}
          onUpdateRedditStatus={handleUpdateRedditStatus}
          onDeleteRedditEntry={handleDeleteRedditEntry}
        />

        <StudioSheet
          open={studioOpen}
          activeTab={studioTab}
          onTabChange={(tab) => {
            triggerHaptic('selection');
            setStudioTab(tab);
          }}
          onClose={() => {
            triggerHaptic('light');
            setStudioOpen(false);
          }}
          config={config}
          onConfigChange={setConfig}
          personas={personas}
          onSelectPersona={handleSelectPersona}
          onSavePersona={handleSavePersona}
          onDeletePersona={handleDeletePersona}
          onSaveConfig={handleSaveConfig}
          onResetBlank={() => {
            triggerHaptic('warning');
            setConfig(DEFAULT_WORKSPACE_CONFIG);
            saveLocalConfig(DEFAULT_WORKSPACE_CONFIG);
          }}
          isSaving={isSaving}
          saveStatus={saveStatus}
        />
      </div>
    </MotionConfig>
  );
};
