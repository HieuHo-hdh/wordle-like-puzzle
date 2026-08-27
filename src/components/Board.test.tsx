import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Board } from './Board';
import type { Attempt } from '../solver/solver';

function mkAttempt(guess: string, pattern: string): Attempt {
  const map = { '.': 'absent', 'p': 'present', 'c': 'correct' } as const;
  return {
    guess,
    results: [...guess].map((ch, slot) => ({
      slot,
      guess: ch,
      result: map[pattern[slot] as keyof typeof map],
    })),
  };
}

describe('Board', () => {
  it('renders 6 rows with 5 tiles each — 30 cells total', () => {
    render(<Board attempts={[]} skipAnimation />);
    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(30);
  });

  it('paints letters and colors for filled rows and leaves the rest empty', () => {
    const attempts = [mkAttempt('crane', 'cc...')];
    render(<Board attempts={attempts} skipAnimation />);
    expect(screen.getByLabelText('C, correct')).toBeInTheDocument();
    expect(screen.getByLabelText('R, correct')).toBeInTheDocument();
    expect(screen.getByLabelText('A, absent')).toBeInTheDocument();
    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(30);
  });
});
