import { useState } from 'react';
import type { Mode } from '../game/gameState';

export type StartOptions = { mode: Mode; seed?: number; target?: string };

type Props = {
  disabled?: boolean;
  onStart: (opts: StartOptions) => void;
};

export function ModeSelector({ disabled = false, onStart }: Props) {
  const [mode, setMode] = useState<Mode>('daily');
  const [target, setTarget] = useState('');
  const [seed, setSeed] = useState('');

  const targetLower = target.trim().toLowerCase();
  const targetValid = /^[a-z]{5}$/.test(targetLower);

  const canStart = mode !== 'word' || targetValid;

  function handleStart() {
    if (!canStart) return;
    if (mode === 'word') onStart({ mode, target: targetLower });
    else if (mode === 'random') {
      const s = seed.trim();
      onStart({ mode, seed: s === '' ? undefined : Number(s) });
    } else onStart({ mode: 'daily' });
  }

  return (
    <div className="flex flex-col gap-3 items-center">
      <div className="flex gap-4">
        {(['daily', 'random', 'word'] as Mode[]).map((m) => (
          <label key={m} className="flex items-center gap-2 text-neutral-800">
            <input
              type="radio"
              name="mode"
              value={m}
              checked={mode === m}
              onChange={() => setMode(m)}
              disabled={disabled}
            />
            <span className="capitalize">{m}</span>
          </label>
        ))}
      </div>

      {mode === 'random' && (
        <label className="flex items-center gap-2 text-neutral-800">
          Seed (optional)
          <input
            aria-label="seed"
            type="number"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className="border rounded px-2 py-1 w-24"
            disabled={disabled}
          />
        </label>
      )}

      {mode === 'word' && (
        <label className="flex items-center gap-2 text-neutral-800">
          Target word
          <input
            aria-label="target word"
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            maxLength={5}
            className="border rounded px-2 py-1 w-32 uppercase tracking-widest"
            disabled={disabled}
          />
        </label>
      )}

      <button
        type="button"
        onClick={handleStart}
        disabled={disabled || !canStart}
        className="px-4 py-2 rounded bg-neutral-900 text-white disabled:bg-neutral-400"
      >
        Start
      </button>
    </div>
  );
}
