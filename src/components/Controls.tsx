import type { Status } from '../game/gameState';

export type InputMode = 'auto' | 'manual';

type Props = {
  status: Status;
  skipAnimation: boolean;
  inputMode: InputMode;
  onToggleSkip: () => void;
  onChangeInputMode: (mode: InputMode) => void;
  onNewGame: () => void;
  onClear: () => void;
  onRetry: () => void;
};

export function Controls({
  status,
  skipAnimation,
  inputMode,
  onToggleSkip,
  onChangeInputMode,
  onNewGame,
  onClear,
  onRetry,
}: Props) {
  return (
    <div className="flex flex-col gap-2 items-center">
      <div className="flex gap-4 items-center text-neutral-800">
        <span>Input:</span>
        {(['auto', 'manual'] as InputMode[]).map((m) => (
          <label key={m} className="flex items-center gap-1">
            <input
              type="radio"
              name="inputMode"
              value={m}
              checked={inputMode === m}
              onChange={() => onChangeInputMode(m)}
            />
            <span className="capitalize">{m}</span>
          </label>
        ))}
      </div>

      <label className="flex items-center gap-2 text-neutral-800">
        <input
          type="checkbox"
          checked={skipAnimation}
          onChange={onToggleSkip}
          aria-label="skip animation"
        />
        Skip animation
      </label>

      <div className="flex gap-2">
        {(status === 'won' || status === 'lost') && (
          <button
            type="button"
            onClick={onNewGame}
            className="px-4 py-2 rounded bg-neutral-900 text-white"
          >
            New game
          </button>
        )}

        {status === 'error' && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded bg-yellow-600 text-white"
          >
            Retry
          </button>
        )}

        <button
          type="button"
          onClick={onClear}
          className="px-4 py-2 rounded border border-neutral-400 text-neutral-700"
        >
          Clear saved
        </button>
      </div>
    </div>
  );
}
