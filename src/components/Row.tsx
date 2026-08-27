import type { Attempt } from '../solver/solver';
import { Tile } from './Tile';

type Props = {
  attempt?: Attempt;
  skipAnimation?: boolean;
};

export function Row({ attempt, skipAnimation = false }: Props) {
  const cells = Array.from({ length: 5 }, (_, i) => {
    if (!attempt) return <Tile key={i} />;
    const letter = attempt.guess[i];
    const result = attempt.results[i]?.result;
    return (
      <Tile
        key={i}
        letter={letter}
        result={result}
        flipDelayMs={i * 200}
        skipAnimation={skipAnimation}
      />
    );
  });
  return (
    <div role="row" className="flex gap-1.5">
      {cells}
    </div>
  );
}
