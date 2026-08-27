import { describe, it, expect, beforeEach } from 'vitest';
import { saveState, loadState, clearState, STORAGE_KEY, todayIso } from './persistence';
import { initialState, type GameState } from './gameState';

describe('persistence', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips a playing state', () => {
    const state: GameState = { ...initialState, mode: 'random', seed: 1, status: 'playing' };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it('returns null when nothing is stored', () => {
    expect(loadState()).toBeNull();
  });

  it('coerces error -> playing on load, drops errorMessage', () => {
    saveState({ ...initialState, mode: 'daily', status: 'error', errorMessage: 'x', dailyDate: todayIso() });
    const loaded = loadState();
    expect(loaded?.status).toBe('playing');
    expect(loaded?.errorMessage).toBeUndefined();
  });

  it('discards a daily state from a previous date', () => {
    saveState({ ...initialState, mode: 'daily', status: 'playing', dailyDate: '2020-01-01' });
    expect(loadState()).toBeNull();
  });

  it('keeps a daily state matching today', () => {
    const today = todayIso();
    saveState({ ...initialState, mode: 'daily', status: 'playing', dailyDate: today });
    expect(loadState()?.dailyDate).toBe(today);
  });

  it('discards a random state without a seed', () => {
    saveState({ ...initialState, mode: 'random', status: 'playing' });
    expect(loadState()).toBeNull();
  });

  it('keeps a random state with a seed', () => {
    saveState({ ...initialState, mode: 'random', status: 'playing', seed: 7 });
    expect(loadState()?.seed).toBe(7);
  });

  it('keeps a word state as-is', () => {
    saveState({ ...initialState, mode: 'word', status: 'playing', target: 'apple' });
    expect(loadState()?.target).toBe('apple');
  });

  it('clearState removes storage', () => {
    saveState({ ...initialState, mode: 'daily', dailyDate: todayIso(), status: 'playing' });
    clearState();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('returns null on corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadState()).toBeNull();
  });
});
