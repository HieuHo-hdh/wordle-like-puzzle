import type { ResultKind } from '../api/wordleApi';

type Props = {
  letter?: string;
  result?: ResultKind;
  flipDelayMs?: number;
  skipAnimation?: boolean;
};

const RESULT_CLASSES: Record<ResultKind, string> = {
  correct: 'bg-green-600 border-green-600 text-white',
  present: 'bg-yellow-500 border-yellow-500 text-white',
  absent:  'bg-neutral-500 border-neutral-500 text-white',
};

const RESULT_LABELS: Record<ResultKind, string> = {
  correct: 'correct',
  present: 'present',
  absent: 'absent',
};

export function Tile({ letter, result, flipDelayMs = 0, skipAnimation = false }: Props) {
  const base = 'w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-xl sm:text-2xl font-bold uppercase border-2 rounded-sm select-none';
  const empty = 'border-neutral-300 bg-white text-neutral-900';
  const filled = 'border-neutral-500 bg-white text-neutral-900';

  if (!letter) {
    return <div role="gridcell" className={`${base} ${empty}`} aria-label="empty" />;
  }

  if (!result) {
    return (
      <div role="gridcell" className={`${base} ${filled}`} aria-label={letter}>
        {letter}
      </div>
    );
  }

  const colored = RESULT_CLASSES[result];
  const label = `${letter.toUpperCase()}, ${RESULT_LABELS[result]}`;

  if (skipAnimation) {
    return (
      <div role="gridcell" className={`${base} ${colored}`} aria-label={label}>
        {letter}
      </div>
    );
  }

  return (
    <div
      role="gridcell"
      className={`${base} ${colored}`}
      aria-label={label}
      style={{
        animation: 'tile-flip 0.4s ease-in-out',
        animationDelay: `${flipDelayMs}ms`,
      }}
    >
      {letter}
    </div>
  );
}
