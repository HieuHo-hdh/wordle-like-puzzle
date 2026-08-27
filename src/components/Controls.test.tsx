import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Controls } from './Controls';

const noop = () => {};
const baseProps = {
  skipAnimation: false,
  inputMode: 'auto' as const,
  onToggleSkip: noop,
  onChangeInputMode: noop,
  onNewGame: noop,
  onClear: noop,
  onRetry: noop,
};

describe('Controls', () => {
  it('shows Skip animation toggle in every status', () => {
    render(<Controls {...baseProps} status="playing" />);
    expect(screen.getByLabelText(/skip animation/i)).toBeInTheDocument();
  });

  it('shows New game only when won/lost', () => {
    const { rerender } = render(<Controls {...baseProps} status="playing" />);
    expect(screen.queryByRole('button', { name: /new game/i })).not.toBeInTheDocument();

    rerender(<Controls {...baseProps} status="won" />);
    expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument();

    rerender(<Controls {...baseProps} status="lost" />);
    expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument();
  });

  it('shows Retry only in error status', () => {
    const { rerender } = render(<Controls {...baseProps} status="playing" />);
    expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();

    rerender(<Controls {...baseProps} status="error" />);
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('fires callbacks', async () => {
    const onNewGame = vi.fn();
    const onClear = vi.fn();
    const onToggleSkip = vi.fn();
    const user = userEvent.setup();
    render(
      <Controls
        {...baseProps}
        status="won"
        onNewGame={onNewGame}
        onClear={onClear}
        onToggleSkip={onToggleSkip}
      />,
    );
    await user.click(screen.getByRole('button', { name: /new game/i }));
    await user.click(screen.getByRole('button', { name: /clear/i }));
    await user.click(screen.getByLabelText(/skip animation/i));
    expect(onNewGame).toHaveBeenCalledOnce();
    expect(onClear).toHaveBeenCalledOnce();
    expect(onToggleSkip).toHaveBeenCalledOnce();
  });
});
