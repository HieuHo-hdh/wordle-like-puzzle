import type { Attempt } from './solver';

export interface GuessStrategy {
  pickGuess(candidates: readonly string[], history: readonly Attempt[]): string;
}

export class FrequencyStrategy implements GuessStrategy {
  pickGuess(candidates: readonly string[], _history: readonly Attempt[]): string {
    if (candidates.length === 0) throw new Error('FrequencyStrategy: empty candidate list');
    if (candidates.length === 1) return candidates[0];

    const wordLength = candidates[0].length;

    const freq: Array<Record<string, number>> = Array.from({ length: wordLength }, () => ({}));
    for (const word of candidates) {
      for (let i = 0; i < wordLength; i++) {
        const ch = word[i];
        freq[i][ch] = (freq[i][ch] ?? 0) + 1;
      }
    }

    let bestWord = '';
    let bestScore = -Infinity;

    const sorted = [...candidates].sort();
    for (const word of sorted) {
      let score = 0;
      for (let i = 0; i < wordLength; i++) {
        score += freq[i][word[i]] ?? 0;
      }
      const unique = new Set(word).size;
      score *= unique / wordLength;

      if (score > bestScore) {
        bestScore = score;
        bestWord = word;
      }
    }

    return bestWord;
  }
}
