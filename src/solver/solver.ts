import type { GuessResult } from '../api/wordleApi';
import { WORD_LIST } from './wordList';
import { FrequencyStrategy, type GuessStrategy } from './strategy';

export type Attempt = { guess: string; results: GuessResult[] };

/**
 * Per-letter feedback rules with correct duplicate handling.
 *
 * For each letter in the guess we compute:
 *   - minCount: count of `correct` + `present` for that letter → target has at least this many
 *   - hasAbsent: any `absent` result for that letter → target has at most `minCount` (an exact cap)
 */
export function filterCandidates(candidates: readonly string[], attempt: Attempt): string[] {
  const { guess, results } = attempt;

  const perLetter: Record<string, { min: number; capped: boolean }> = {};
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const r = results[i].result;
    if (!perLetter[letter]) perLetter[letter] = { min: 0, capped: false };
    if (r === 'absent') {
      perLetter[letter].capped = true;
    } else if (r === 'correct' || r === 'present') {
      perLetter[letter].min += 1;
    }
  }

  return candidates.filter((word) => {
    if (word.length !== guess.length) return false;

    for (let i = 0; i < guess.length; i++) {
      const r = results[i].result;
      const gLetter = guess[i];
      if (r === 'correct' && word[i] !== gLetter) return false;
      if (r === 'present' && word[i] === gLetter) return false;
      if (r === 'absent' && word[i] === gLetter) return false;
    }

    const counts: Record<string, number> = {};
    for (const ch of word) counts[ch] = (counts[ch] ?? 0) + 1;

    for (const [letter, info] of Object.entries(perLetter)) {
      const inWord = counts[letter] ?? 0;
      if (inWord < info.min) return false;
      if (info.capped && inWord !== info.min) return false;
    }

    return true;
  });
}

let currentStrategy: GuessStrategy = new FrequencyStrategy();
let cachedStarter: string | null = null;

export function setStrategy(s: GuessStrategy): void {
  currentStrategy = s;
  cachedStarter = null;
}

export function resetStrategy(): void {
  currentStrategy = new FrequencyStrategy();
  cachedStarter = null;
}

export function narrowCandidates(history: readonly Attempt[]): string[] {
  let list: string[] = [...WORD_LIST];
  for (const attempt of history) {
    list = filterCandidates(list, attempt);
  }
  return list;
}

export function pickNextGuess(history: readonly Attempt[]): string {
  if (history.length === 0) {
    if (cachedStarter === null) {
      cachedStarter = currentStrategy.pickGuess(WORD_LIST, []);
    }
    return cachedStarter;
  }
  const candidates = narrowCandidates(history);
  if (candidates.length === 0) {
    return currentStrategy.pickGuess(WORD_LIST, history);
  }
  return currentStrategy.pickGuess(candidates, history);
}
