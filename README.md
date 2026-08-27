# Wordle Solver

## Summary

A single-page web app that automatically solves Wordle-like puzzles by calling the public API at `https://wordle.votee.dev:8000`. It supports three puzzle modes — the daily puzzle, a random word (optionally seeded), and a user-chosen word — and plays automatically with a Wordle-style animated board. Games in progress are saved to `localStorage` and resume on refresh.

The solver runs entirely in the browser. It maintains a candidate list against a bundled 5-letter dictionary, narrows it after every guess using the API's `absent` / `present` / `correct` feedback (with correct duplicate-letter handling), and picks the next guess with a frequency-weighted heuristic biased toward high-information words.

## Author
- **Email**: hdh13300@gmail.com
- **CV**: https://drive.google.com/file/d/1CRmhh3RDI_X1WrnBkdjXAWUoDWVsLtv6/view?usp=sharing

## Tech stack

- **React 18** + **TypeScript 5** — UI and typing
- **Vite 5** — dev server and build
- **Tailwind CSS v4** — styling (single-file `@import "tailwindcss"`, no config file)
- **Vitest** + **@testing-library/react** — unit and component tests
- **No backend** — direct browser calls to `wordle.votee.dev` (CORS verified)

## How to start

Requirements: **Node >= 20**.

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server (defaults to http://localhost:5173)
npm run dev

# 3. Run the test suite once
npm test

# 4. Run tests in watch mode
npm run test:watch

# 5. Build for production
npm run build

# 6. Preview the production build
npm run preview
```

Optional environment variable (defaults to the production host):

```
VITE_WORDLE_API=https://wordle.votee.dev:8000
```

Using the app:
1. Pick a mode — **Daily**, **Random** (with optional seed), or **Word** (enter a 5-letter target).
2. Press **Start**. The solver picks its first guess and calls the API.
3. Watch each row flip through its five tiles. Toggle **Skip animation** to jump to the result.
4. On win or loss, press **New game** to reset — or **Clear saved** any time to nuke `localStorage`.

## Test plan

Layered unit and component coverage. Run everything with `npm test`.

| Layer | Files | What is asserted |
|---|---|---|
| API client | `src/api/wordleApi.test.ts` | URL construction, seed handling, path encoding, 4xx/5xx errors, `AbortSignal` propagation |
| Solver — filter | `src/solver/solver.test.ts` | `correct` / `present` / `absent` handling; duplicate letters (the `EERIE` / `ABIDE` case); all-correct convergence |
| Solver — strategy | `src/solver/solver.test.ts` | `FrequencyStrategy` picks the highest-scoring word with unique-letter bonus and alphabetical tie-break |
| Solver — module | `src/solver/solver.test.ts` | `narrowCandidates` folds the filter over history; `pickNextGuess` memoizes the starter, uses the injected strategy |
| Solver — end-to-end | `src/solver/solver.test.ts` | Simulated 20-target run wins >= 80% with < 6 avg guesses |
| Game reducer | `src/game/gameState.test.ts` | Every transition — `start` / `submitSuccess` (playing / won / lost) / `submitError` / `retry` / `reset` |
| Persistence | `src/game/persistence.test.ts` | Round-trip, status coercion on load, per-mode identity validation, corruption-safe |
| UI — Board | `src/components/Board.test.tsx` | 30 cells rendered; ARIA labels reflect result colors |
| UI — ModeSelector | `src/components/ModeSelector.test.tsx` | Start gating on `word` mode, seed parsed as number, disabled propagation |
| UI — Controls | `src/components/Controls.test.tsx` | Visibility rules per status; callbacks fire |
| App integration | `src/App.test.tsx` | Full mocked game reaches `won`; API error reaches `error`; `Clear saved` empties storage |

Additional coverage report:

```bash
npm run test:coverage
```

## Design docs

- Spec: [`docs/superpowers/specs/2026-08-27-wordle-solver-design.md`](docs/superpowers/specs/2026-08-27-wordle-solver-design.md)
- Implementation plan: [`docs/superpowers/plans/2026-08-27-wordle-solver-plan.md`](docs/superpowers/plans/2026-08-27-wordle-solver-plan.md)