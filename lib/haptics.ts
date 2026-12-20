export type HapticKind = 'selection' | 'light' | 'medium' | 'success' | 'warning';

const PATTERNS: Record<HapticKind, number | number[]> = {
  selection: 4,
  light: 7,
  medium: 12,
  success: [8, 36, 12],
  warning: [14, 30, 14],
};

export function triggerHaptic(kind: HapticKind = 'light'): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(PATTERNS[kind]);
    }
  } catch {
    // Silently ignore in environments that block vibration
  }
}

export const IOS_EASE = [0.32, 0.72, 0, 1] as const;

export const IOS_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 36,
  mass: 0.85,
};

export const IOS_SHEET_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
  mass: 0.9,
};
