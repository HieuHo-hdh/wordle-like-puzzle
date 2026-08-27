import { describe, it, expect } from 'vitest';
import { reduce, initialState, MAX_ATTEMPTS, type GameState } from './gameState';
import type { Attempt } from '../solver/solver';

function winningAttempt(word: string): Attempt {
  return {
    guess: word,
    results: [...word].map((ch, slot) => ({ slot, guess: ch, result: 'correct' as const })),
  };
}

function nonWinningAttempt(word: string): Attempt {
  return {
    guess: word,
    results: [...word].map((ch, slot) => ({ slot, guess: ch, result: 'absent' as const })),
  };
}

describe('reduce', () => {
  it('initialState is idle', () => {
    expect(initialState.status).toBe('idle');
    expect(initialState.attempts).toEqual([]);
  });

  it('start sets mode and moves to playing', () => {
    const next = reduce(initialState, { type: 'start', mode: 'random', seed: 42 });
    expect(next.status).toBe('playing');
    expect(next.mode).toBe('random');
    expect(next.seed).toBe(42);
    expect(next.attempts).toEqual([]);
  });

  it('start with target sets word mode', () => {
    const next = reduce(initialState, { type: 'start', mode: 'word', target: 'apple' });
    expect(next.mode).toBe('word');
    expect(next.target).toBe('apple');
  });

  it('submitSuccess appends attempt and stays in playing when not solved', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitSuccess', attempt: nonWinningAttempt('crane') });
    expect(next.status).toBe('playing');
    expect(next.attempts).toHaveLength(1);
  });

  it('submitSuccess transitions to won when all results are correct', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitSuccess', attempt: winningAttempt('apple') });
    expect(next.status).toBe('won');
  });

  it('submitSuccess transitions to lost when MAX_ATTEMPTS reached without win', () => {
    const priorAttempts = Array.from({ length: MAX_ATTEMPTS - 1 }, () => nonWinningAttempt('crane'));
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily', attempts: priorAttempts };
    const next = reduce(playing, { type: 'submitSuccess', attempt: nonWinningAttempt('slate') });
    expect(next.status).toBe('lost');
    expect(next.attempts).toHaveLength(MAX_ATTEMPTS);
  });

  it('submitError stores message and enters error status', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitError', message: 'boom' });
    expect(next.status).toBe('error');
    expect(next.errorMessage).toBe('boom');
  });

  it('retry from error returns to playing without losing attempts', () => {
    const err: GameState = {
      ...initialState,
      mode: 'daily',
      status: 'error',
      attempts: [nonWinningAttempt('crane')],
      errorMessage: 'boom',
    };
    const next = reduce(err, { type: 'retry' });
    expect(next.status).toBe('playing');
    expect(next.attempts).toHaveLength(1);
    expect(next.errorMessage).toBeUndefined();
  });

  it('reset returns to initialState', () => {
    const dirty: GameState = { ...initialState, mode: 'word', target: 'apple', status: 'won' };
    const next = reduce(dirty, { type: 'reset' });
    expect(next).toEqual(initialState);
  });
});
