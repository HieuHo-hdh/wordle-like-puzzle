import type { ResultKind } from '../api/wordleApi';
import type { Attempt } from '../solver/solver';

type KeyState = ResultKind | 'unused';
export type KeyValue = string | 'Enter' | 'Backspace';

type Props = {
  attempts: readonly Attempt[];
  disabled?: boolean;
  onKey: (key: KeyValue) => void;
};

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

const RANK: Record<KeyState, number> = { unused: 0, absent: 1, present: 2, correct: 3 };

const STATE_CLASS: Record<KeyState, string> = {
  unused: 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300',
  absent: 'bg-neutral-500 text-white',
  present: 'bg-yellow-500 text-white',
  correct: 'bg-green-600 text-white',
};

function computeKeyStates(attempts: readonly Attempt[]): Record<string, KeyState> {
  const state: Record<string, KeyState> = {};
  for (const attempt of attempts) {
    for (const r of attempt.results) {
      const prev = state[r.guess] ?? 'unused';
      if (RANK[r.result] > RANK[prev]) state[r.guess] = r.result;
    }
  }
  return state;
}

export function Keyboard({ attempts, disabled = false, onKey }: Props) {
  const state = computeKeyStates(attempts);

  const keyBase = 'h-11 sm:h-12 min-w-7 sm:min-w-8 px-1.5 sm:px-2 rounded font-semibold text-xs sm:text-sm uppercase select-none transition-colors disabled:opacity-50';

  return (
    <div className="flex flex-col gap-1.5 items-center" aria-label="on-screen keyboard">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1">
          {ri === 2 && (
            <button
              type="button"
              onClick={() => onKey('Enter')}
              disabled={disabled}
              className={`${keyBase} bg-neutral-800 text-white hover:bg-neutral-900 px-2 sm:px-3`}
              aria-label="Enter"
            >
              Enter
            </button>
          )}
          {[...row].map((letter) => {
            const s = state[letter] ?? 'unused';
            return (
              <button
                key={letter}
                type="button"
                onClick={() => onKey(letter)}
                disabled={disabled}
                className={`${keyBase} ${STATE_CLASS[s]}`}
                aria-label={letter}
              >
                {letter}
              </button>
            );
          })}
          {ri === 2 && (
            <button
              type="button"
              onClick={() => onKey('Backspace')}
              disabled={disabled}
              className={`${keyBase} bg-neutral-800 text-white hover:bg-neutral-900 px-2 sm:px-3`}
              aria-label="Backspace"
            >
              ⌫
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
