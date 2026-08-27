import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './App';
import * as api from './api/wordleApi';
import { setStrategy, resetStrategy } from './solver/solver';

describe('App orchestration', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    resetStrategy();
  });

  it('renders the title and mode selector on first load', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /wordle solver/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });

  it('runs a full game against a mocked /word endpoint and reaches "won"', async () => {
    setStrategy({ pickGuess: () => 'apple' });

    vi.spyOn(api, 'guessWord').mockImplementation(async (_word, guess) => {
      return [...guess].map((ch, slot) => ({ slot, guess: ch, result: 'correct' as const }));
    });

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('radio', { name: /^word$/i }));
    await user.type(screen.getByLabelText(/target word/i), 'apple');
    await user.click(screen.getByLabelText(/skip animation/i));
    await user.click(screen.getByRole('button', { name: /start/i }));

    expect(await screen.findByText(/solved in/i)).toBeInTheDocument();
    expect(api.guessWord).toHaveBeenCalledWith('apple', 'apple', expect.any(AbortSignal));
  });

  it('transitions to error status and shows Retry on API failure', async () => {
    setStrategy({ pickGuess: () => 'crane' });
    vi.spyOn(api, 'guessDaily').mockRejectedValue(new api.WordleApiError(500, 'boom'));

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByLabelText(/skip animation/i));
    await user.click(screen.getByRole('button', { name: /start/i }));

    expect(await screen.findByText(/error: api 500/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('Clear saved returns to idle and empties storage', async () => {
    setStrategy({ pickGuess: () => 'apple' });
    vi.spyOn(api, 'guessWord').mockResolvedValue(
      [...'apple'].map((ch, slot) => ({ slot, guess: ch, result: 'correct' as const })),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('radio', { name: /^word$/i }));
    await user.type(screen.getByLabelText(/target word/i), 'apple');
    await user.click(screen.getByLabelText(/skip animation/i));
    await user.click(screen.getByRole('button', { name: /start/i }));
    await screen.findByText(/solved in/i);

    await user.click(screen.getByRole('button', { name: /clear/i }));
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
    expect(localStorage.getItem('softee/wordle/v1')).toBeNull();
  });
});
