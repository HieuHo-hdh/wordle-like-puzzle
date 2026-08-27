import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ModeSelector } from './ModeSelector';

describe('ModeSelector', () => {
  it('defaults to daily mode and Start is enabled', () => {
    const onStart = vi.fn();
    render(<ModeSelector onStart={onStart} />);
    expect((screen.getByLabelText(/daily/i) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByRole('button', { name: /start/i })).toBeEnabled();
  });

  it('selecting word mode requires a valid 5-letter target', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<ModeSelector onStart={onStart} />);

    await user.click(screen.getByLabelText(/word/i));
    const start = screen.getByRole('button', { name: /start/i });
    expect(start).toBeDisabled();

    await user.type(screen.getByLabelText(/target word/i), 'appl');
    expect(start).toBeDisabled();

    await user.type(screen.getByLabelText(/target word/i), 'e');
    expect(start).toBeEnabled();

    await user.click(start);
    expect(onStart).toHaveBeenCalledWith({ mode: 'word', target: 'apple' });
  });

  it('random mode passes optional seed as a number', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<ModeSelector onStart={onStart} />);
    await user.click(screen.getByLabelText(/random/i));
    await user.type(screen.getByLabelText(/seed/i), '42');
    await user.click(screen.getByRole('button', { name: /start/i }));
    expect(onStart).toHaveBeenCalledWith({ mode: 'random', seed: 42 });
  });

  it('daily mode passes no extras', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<ModeSelector onStart={onStart} />);
    await user.click(screen.getByRole('button', { name: /start/i }));
    expect(onStart).toHaveBeenCalledWith({ mode: 'daily' });
  });

  it('disables everything when the disabled prop is set', () => {
    render(<ModeSelector onStart={vi.fn()} disabled />);
    expect(screen.getByRole('button', { name: /start/i })).toBeDisabled();
  });
});
