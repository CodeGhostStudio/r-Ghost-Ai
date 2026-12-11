import {
  ChatStyleOptions,
  DEFAULT_CHAT_STYLE_OPTIONS,
  Persona,
  ReplyMode,
  WorkspaceConfig,
} from '@/types/studio';
import { HUMAN_VOICE_AND_CODE_GUARDRAILS } from '@/lib/presets';

const REPLY_MODE_DIRECTIVES: Record<ReplyMode, string> = {
  new_post:
    'Format as a fresh standalone Reddit post. Include a concise, natural post title and a human-sounding body written for the subreddit.',
  reply_back:
    'Format as a direct Reddit comment replying to another user. Jump straight into the response with zero intro fluff.',
  follow_up:
    'Format as a natural follow-up comment in an existing thread. Build directly on prior context and keep the discussion moving.',
};

const LENGTH_DIRECTIVES: Record<ChatStyleOptions['commentLength'], string> = {
  short: 'Length: Short. Keep the response quick, punchy, and concise (around 1 to 3 sentences).',
  balanced: 'Length: Standard. Match length naturally to the question without padding.',
  long: 'Length: Long. Write a detailed, engaging response with concrete context and depth while staying natural.',
};

export function compileSystemPrompt(
  config: WorkspaceConfig,
  persona: Persona | null,
  replyMode: ReplyMode = 'new_post',
  styleOptions: ChatStyleOptions = DEFAULT_CHAT_STYLE_OPTIONS
): string {
  const sections: string[] = [];

  sections.push(`# Voice & Code Standards\n${HUMAN_VOICE_AND_CODE_GUARDRAILS}`);
  sections.push(`# Reply Mode (${replyMode})\n${REPLY_MODE_DIRECTIVES[replyMode]}`);

  const styleDirectives: string[] = [
    LENGTH_DIRECTIVES[styleOptions.commentLength],
    styleOptions.variationCount > 1
      ? `Variations: Generate ${styleOptions.variationCount} distinct variations, clearly separated with brief labels (Option 1 through Option ${styleOptions.variationCount}), offering genuinely different angles or phrasing.`
      : 'Variations: Provide 1 single cohesive response.',
    styleOptions.useEmojis
      ? 'Emojis: Enabled. Include natural, sparing emojis only where they genuinely fit the mood.'
      : 'Emojis: Disabled. Do not include any emojis anywhere in the response.',
  ];
  sections.push(`# Response Style Controls\n${styleDirectives.join('\n')}`);

  if (config.systemInstruction.trim()) {
    sections.push(`# Core System Directive\n${config.systemInstruction.trim()}`);
  }

  if (persona) {
    const traitParts: string[] = [];
    if (persona.role.trim()) {
      traitParts.push(`Role: ${persona.role.trim()}`);
    }
    traitParts.push(
      `Style Calibration: Conciseness ${persona.conciseness}/100, Formality ${persona.formality}/100, Creativity ${persona.creativity}/100.`
    );
    if (persona.instructions.trim()) {
      traitParts.push(persona.instructions.trim());
    }
    sections.push(`# Active Persona (${persona.name})\n${traitParts.join('\n')}`);
  }

  const activeRules = config.structuralRules.map((r) => r.trim()).filter(Boolean);
  if (activeRules.length > 0) {
    const formattedRules = activeRules.map((rule, idx) => `${idx + 1}. ${rule}`).join('\n');
    sections.push(`# Structural Rules & Constraints\n${formattedRules}`);
  }

  if (config.outputFormat === 'bullets') {
    sections.push('# Output Structure\nFormat answers using crisp, scannable bullet points.');
  } else if (config.outputFormat === 'json') {
    sections.push('# Output Structure\nRespond strictly with valid JSON.');
  } else if (config.outputFormat === 'custom' && config.customFormatTemplate.trim()) {
    sections.push(`# Output Structure Template\n${config.customFormatTemplate.trim()}`);
  }

  return sections.join('\n\n').trim();
}
