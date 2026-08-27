import type { Attempt } from '../solver/solver';

export const MAX_ATTEMPTS = 6;

export type Mode = 'daily' | 'random' | 'word';
export type Status = 'idle' | 'playing' | 'won' | 'lost' | 'error';

export type GameState = {
  mode: Mode;
  target?: string;
  seed?: number;
  dailyDate?: string;
  size: 5;
  attempts: Attempt[];
  status: Status;
  errorMessage?: string;
};

export type Action =
  | { type: 'start'; mode: Mode; target?: string; seed?: number; dailyDate?: string }
  | { type: 'submitSuccess'; attempt: Attempt }
  | { type: 'submitError'; message: string }
  | { type: 'retry' }
  | { type: 'reset' };

export const initialState: GameState = {
  mode: 'daily',
  size: 5,
  attempts: [],
  status: 'idle',
};

function isWon(attempt: Attempt): boolean {
  return attempt.results.every((r) => r.result === 'correct');
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'start':
      return {
        mode: action.mode,
        target: action.target,
        seed: action.seed,
        dailyDate: action.dailyDate,
        size: 5,
        attempts: [],
        status: 'playing',
      };
    case 'submitSuccess': {
      const attempts = [...state.attempts, action.attempt];
      let status: Status = 'playing';
      if (isWon(action.attempt)) status = 'won';
      else if (attempts.length >= MAX_ATTEMPTS) status = 'lost';
      return { ...state, attempts, status };
    }
    case 'submitError':
      return { ...state, status: 'error', errorMessage: action.message };
    case 'retry':
      return { ...state, status: 'playing', errorMessage: undefined };
    case 'reset':
      return initialState;
  }
}
