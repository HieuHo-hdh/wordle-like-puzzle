import { describe, it, expect, afterEach } from 'vitest';
import {
  filterCandidates,
  narrowCandidates,
  pickNextGuess,
  setStrategy,
  resetStrategy,
  type Attempt,
} from './solver';
import { FrequencyStrategy } from './strategy';
import { WORD_LIST } from './wordList';
import type { GuessResult } from '../api/wordleApi';

function attempt(guess: string, pattern: string): Attempt {
  // pattern: '.' absent, 'p' present, 'c' correct
  const map = { '.': 'absent', 'p': 'present', 'c': 'correct' } as const;
  return {
    guess,
    results: [...pattern].map((ch, slot) => ({
      slot,
      guess: guess[slot],
      result: map[ch as keyof typeof map],
    })),
  };
}

describe('filterCandidates', () => {
  it('keeps only words with the correct letter in the correct slot', () => {
    const list = ['crash', 'brave', 'grape', 'crazy'];
    const a = attempt('crane', 'ccc..');
    const result = filterCandidates(list, a);
    expect(result).toEqual(['crash', 'crazy']);
  });

  it('removes words that contain absent letters', () => {
    const list = ['apple', 'brave', 'stone'];
    const a = attempt('crane', '.....');
    const result = filterCandidates(list, a);
    expect(result).toEqual([]);
  });

  it('handles a "present" letter — letter is elsewhere, not in that slot', () => {
    const list = ['apple', 'grape', 'plane', 'crane'];
    // guess "cabin" pattern '.p...' — c,b,i,n absent; a present at slot 1
    const a = attempt('cabin', '.p...');
    const result = filterCandidates(list, a);
    // apple, grape contain 'a' (not at slot 1) and none of c/b/i/n
    expect(result).toContain('apple');
    expect(result).toContain('grape');
    // plane has 'n' → excluded (n absent)
    expect(result).not.toContain('plane');
    // crane has 'c' at slot 0 → excluded
    expect(result).not.toContain('crane');
  });

  it('handles duplicate letters — target abide vs guess eerie', () => {
    // Real Wordle rules: correct is assigned first, then present against remaining.
    // target='abide' (1 'e' at slot 4), guess='eerie' (3 e's):
    //   slot 4 e vs e -> correct (consumes the one target 'e')
    //   slot 0 e vs a -> absent (no remaining 'e')
    //   slot 1 e vs b -> absent
    //   slot 2 r vs i -> absent (no 'r' in target)
    //   slot 3 i vs d -> present ('i' is in target at slot 2)
    const a: Attempt = {
      guess: 'eerie',
      results: [
        { slot: 0, guess: 'e', result: 'absent' },
        { slot: 1, guess: 'e', result: 'absent' },
        { slot: 2, guess: 'r', result: 'absent' },
        { slot: 3, guess: 'i', result: 'present' },
        { slot: 4, guess: 'e', result: 'correct' },
      ],
    };
    const list = ['abide', 'ester', 'reset', 'ivies'];
    const result = filterCandidates(list, a);
    expect(result).toEqual(['abide']);
  });

  it('all-correct filter narrows to exactly the target when present', () => {
    const list = ['apple', 'ample', 'ankle'];
    const a = attempt('apple', 'ccccc');
    expect(filterCandidates(list, a)).toEqual(['apple']);
  });
});

describe('FrequencyStrategy', () => {
  const strategy = new FrequencyStrategy();

  it('picks a word that maximizes positional letter frequency', () => {
    const candidates = ['sates', 'sated', 'satin', 'salty'];
    const pick = strategy.pickGuess(candidates, []);
    expect(candidates).toContain(pick);
    expect(pick).toBe('sated');
  });

  it('prefers words with unique letters when frequencies are close', () => {
    const candidates = ['aback', 'about'];
    const pick = strategy.pickGuess(candidates, []);
    expect(pick).toBe('about');
  });

  it('returns a word from the candidate list', () => {
    const candidates = ['apple', 'grape'];
    const pick = strategy.pickGuess(candidates, []);
    expect(candidates).toContain(pick);
  });
});

describe('narrowCandidates', () => {
  it('returns the full word list when history is empty', () => {
    const result = narrowCandidates([]);
    expect(result.length).toBe(WORD_LIST.length);
  });

  it('narrows over multiple attempts by folding filterCandidates', () => {
    const attempts: Attempt[] = [
      {
        guess: 'crane',
        results: [
          { slot: 0, guess: 'c', result: 'absent' },
          { slot: 1, guess: 'r', result: 'absent' },
          { slot: 2, guess: 'a', result: 'present' },
          { slot: 3, guess: 'n', result: 'absent' },
          { slot: 4, guess: 'e', result: 'correct' },
        ],
      },
    ];
    const result = narrowCandidates(attempts);
    for (const w of result) {
      expect(w[4]).toBe('e');
      expect(w).toContain('a');
      expect(w[2]).not.toBe('a');
      expect(w).not.toContain('c');
      expect(w).not.toContain('r');
      expect(w).not.toContain('n');
    }
  });
});

describe('pickNextGuess', () => {
  afterEach(() => resetStrategy());

  it('returns a valid 5-letter word on empty history', () => {
    const guess = pickNextGuess([]);
    expect(guess).toMatch(/^[a-z]{5}$/);
  });

  it('is deterministic for empty history (memoized starter)', () => {
    const a = pickNextGuess([]);
    const b = pickNextGuess([]);
    expect(a).toBe(b);
  });

  it('uses the injected strategy', () => {
    setStrategy({ pickGuess: () => 'xxxxx' });
    expect(pickNextGuess([])).toBe('xxxxx');
  });
});

function scoreOne(actual: string, guess: string): Attempt {
  const results = [] as GuessResult[];
  const remaining: Record<string, number> = {};
  for (const ch of actual) remaining[ch] = (remaining[ch] ?? 0) + 1;
  const marks: Array<'correct' | 'present' | 'absent' | null> = Array(actual.length).fill(null);
  for (let i = 0; i < actual.length; i++) {
    if (guess[i] === actual[i]) {
      marks[i] = 'correct';
      remaining[guess[i]]!--;
    }
  }
  for (let i = 0; i < actual.length; i++) {
    if (marks[i]) continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      marks[i] = 'present';
      remaining[ch]!--;
    } else {
      marks[i] = 'absent';
    }
  }
  for (let i = 0; i < actual.length; i++) {
    results.push({ slot: i, guess: guess[i], result: marks[i]! });
  }
  return { guess, results };
}

describe('solver end-to-end (mocked feedback)', () => {
  it('wins in <=6 for a sample of dictionary words', () => {
    const step = Math.floor(WORD_LIST.length / 20);
    const targets = Array.from({ length: 20 }, (_, i) => WORD_LIST[i * step]);
    let wins = 0;
    let totalGuesses = 0;
    for (const target of targets) {
      resetStrategy();
      const history: Attempt[] = [];
      let won = false;
      for (let turn = 0; turn < 6; turn++) {
        const guess = pickNextGuess(history);
        const attempt = scoreOne(target, guess);
        history.push(attempt);
        totalGuesses++;
        if (attempt.results.every((r) => r.result === 'correct')) {
          won = true;
          break;
        }
      }
      if (won) wins++;
    }
    const winRate = wins / targets.length;
    expect(winRate).toBeGreaterThanOrEqual(0.8);
    expect(totalGuesses / targets.length).toBeLessThan(6);
  });
});
