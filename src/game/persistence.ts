import type { GameState } from './gameState';

export const STORAGE_KEY = 'softee/wordle/v1';

export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota exceeded or storage unavailable — silent */
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function loadState(now: Date = new Date()): GameState | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  let parsed: GameState;
  try {
    parsed = JSON.parse(raw) as GameState;
  } catch {
    return null;
  }

  if (parsed.mode === 'daily') {
    if (parsed.dailyDate !== todayIso(now)) return null;
  } else if (parsed.mode === 'random') {
    if (parsed.seed === undefined) return null;
  }

  if (parsed.status === 'error') {
    parsed.status = 'playing';
    delete parsed.errorMessage;
  }

  return parsed;
}
