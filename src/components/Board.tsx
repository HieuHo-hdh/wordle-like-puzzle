import type { Attempt } from '../solver/solver';
import { MAX_ATTEMPTS } from '../game/gameState';
import { Row } from './Row';

type Props = {
  attempts: Attempt[];
  currentInput?: string;
  skipAnimation?: boolean;
};

export function Board({ attempts, currentInput, skipAnimation = false }: Props) {
  const rows: Array<Attempt | undefined> = Array.from({ length: MAX_ATTEMPTS }, (_, i) => {
    if (i < attempts.length) return attempts[i];
    if (i === attempts.length && currentInput) {
      return { guess: currentInput, results: [] };
    }
    return undefined;
  });
  return (
    <div role="grid" aria-label="Wordle board" className="flex flex-col gap-1.5">
      {rows.map((attempt, i) => (
        <Row key={i} attempt={attempt} skipAnimation={skipAnimation} />
      ))}
    </div>
  );
}
