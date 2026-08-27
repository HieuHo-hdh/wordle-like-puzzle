import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { guessDaily, guessRandom, guessWord, WordleApiError, type GuessResult } from './api/wordleApi';
import { pickNextGuess, type Attempt } from './solver/solver';
import { reduce, initialState, MAX_ATTEMPTS, type GameState } from './game/gameState';
import { loadState, saveState, clearState, todayIso } from './game/persistence';
import { Board } from './components/Board';
import { ModeSelector, type StartOptions } from './components/ModeSelector';
import { Controls, type InputMode } from './components/Controls';
import { Keyboard, type KeyValue } from './components/Keyboard';

const REVEAL_MS = 1400;

async function fetchAttempt(state: GameState, guess: string, signal: AbortSignal): Promise<Attempt> {
  let results: GuessResult[];
  switch (state.mode) {
    case 'daily':
      results = await guessDaily(guess, 5, signal);
      break;
    case 'random':
      results = await guessRandom(guess, 5, state.seed, signal);
      break;
    case 'word':
      results = await guessWord(state.target!, guess, signal);
      break;
  }
  return { guess, results };
}

function loadInputMode(): InputMode {
  return localStorage.getItem('softee/inputMode') === 'auto' ? 'auto' : 'manual';
}

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState, (init) => loadState() ?? init);
  const [skipAnimation, setSkipAnimation] = useState<boolean>(
    () => localStorage.getItem('softee/skipAnimation') === '1',
  );
  const [inputMode, setInputMode] = useState<InputMode>(loadInputMode);
  const [currentInput, setCurrentInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (state.status === 'idle') clearState();
    else saveState(state);
  }, [state]);

  useEffect(() => {
    localStorage.setItem('softee/skipAnimation', skipAnimation ? '1' : '0');
  }, [skipAnimation]);

  useEffect(() => {
    localStorage.setItem('softee/inputMode', inputMode);
  }, [inputMode]);

  useEffect(() => {
    setCurrentInput('');
  }, [state.attempts.length, state.status, state.mode]);

  useEffect(() => {
    if (inputMode !== 'auto') return;
    if (state.status !== 'playing') return;
    if (state.attempts.length >= MAX_ATTEMPTS) return;

    const controller = new AbortController();
    abortRef.current = controller;

    (async () => {
      try {
        const guess = pickNextGuess(state.attempts);
        const attempt = await fetchAttempt(state, guess, controller.signal);
        if (!skipAnimation) await new Promise((r) => setTimeout(r, REVEAL_MS));
        if (controller.signal.aborted) return;
        dispatch({ type: 'submitSuccess', attempt });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message =
          err instanceof WordleApiError ? `API ${err.status}: ${err.message}` : (err as Error).message;
        dispatch({ type: 'submitError', message });
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputMode, state.status, state.attempts.length, state.mode, state.seed, state.target, skipAnimation]);

  const submitManualGuess = useCallback(
    async (guess: string) => {
      if (state.status !== 'playing') return;
      if (guess.length !== 5) return;
      if (submitting) return;
      setSubmitting(true);
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const attempt = await fetchAttempt(state, guess, controller.signal);
        if (!skipAnimation) await new Promise((r) => setTimeout(r, REVEAL_MS));
        if (controller.signal.aborted) return;
        dispatch({ type: 'submitSuccess', attempt });
        setCurrentInput('');
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message =
          err instanceof WordleApiError ? `API ${err.status}: ${err.message}` : (err as Error).message;
        dispatch({ type: 'submitError', message });
      } finally {
        setSubmitting(false);
      }
    },
    [state, skipAnimation, submitting],
  );

  const handleKey = useCallback(
    (key: KeyValue) => {
      if (state.status !== 'playing' || inputMode !== 'manual' || submitting) return;
      if (key === 'Enter') {
        if (currentInput.length === 5) void submitManualGuess(currentInput.toLowerCase());
        return;
      }
      if (key === 'Backspace') {
        setCurrentInput((s) => s.slice(0, -1));
        return;
      }
      if (/^[a-z]$/i.test(key)) {
        setCurrentInput((s) => (s.length < 5 ? s + key.toLowerCase() : s));
      }
    },
    [state.status, inputMode, submitting, currentInput, submitManualGuess],
  );

  useEffect(() => {
    if (inputMode !== 'manual' || state.status !== 'playing') return;
    const listener = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('Enter');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('Backspace');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [inputMode, state.status, handleKey]);

  const handleStart = useCallback((opts: StartOptions) => {
    abortRef.current?.abort();
    dispatch({
      type: 'start',
      mode: opts.mode,
      seed: opts.seed,
      target: opts.target,
      dailyDate: opts.mode === 'daily' ? todayIso() : undefined,
    });
  }, []);

  const handleNewGame = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: 'reset' });
  }, []);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    clearState();
    dispatch({ type: 'reset' });
  }, []);

  const handleRetry = useCallback(() => {
    dispatch({ type: 'retry' });
  }, []);

  const statusText = describeStatus(state, inputMode);
  const showKeyboard = inputMode === 'manual' && state.status === 'playing';

  return (
    <main className="min-h-screen bg-neutral-50 flex flex-col items-center gap-4 sm:gap-6 py-6 sm:py-8 px-3 sm:px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 text-center">Wordle Solver</h1>

      {state.status === 'idle' ? (
        <ModeSelector onStart={handleStart} />
      ) : (
        <div className="text-neutral-700">
          Mode: <span className="font-semibold capitalize">{state.mode}</span>
          {state.mode === 'random' && state.seed !== undefined && ` (seed ${state.seed})`}
          {state.mode === 'word' && state.target && ` — target ${state.target.toUpperCase()}`}
        </div>
      )}

      <Board
        attempts={state.attempts}
        currentInput={inputMode === 'manual' ? currentInput : undefined}
        skipAnimation={skipAnimation}
      />

      <div role="status" aria-live="polite" className="text-neutral-800 min-h-6">
        {statusText}
      </div>

      {showKeyboard && (
        <Keyboard attempts={state.attempts} disabled={submitting} onKey={handleKey} />
      )}

      <Controls
        status={state.status}
        skipAnimation={skipAnimation}
        inputMode={inputMode}
        onToggleSkip={() => setSkipAnimation((s) => !s)}
        onChangeInputMode={setInputMode}
        onNewGame={handleNewGame}
        onClear={handleClear}
        onRetry={handleRetry}
      />
    </main>
  );
}

function describeStatus(state: GameState, inputMode: InputMode): string {
  switch (state.status) {
    case 'idle':
      return 'Pick a mode and press Start.';
    case 'playing':
      return inputMode === 'manual'
        ? `Type a 5-letter guess, then press Enter — guess ${state.attempts.length + 1}/${MAX_ATTEMPTS}`
        : `Solving… guess ${state.attempts.length + 1}/${MAX_ATTEMPTS}`;
    case 'won':
      return `Solved in ${state.attempts.length} guess${state.attempts.length === 1 ? '' : 'es'}.`;
    case 'lost':
      return `Out of guesses.`;
    case 'error':
      return `Error: ${state.errorMessage ?? 'unknown'}`;
  }
}
