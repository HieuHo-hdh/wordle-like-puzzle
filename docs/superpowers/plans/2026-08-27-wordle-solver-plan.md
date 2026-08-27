# Wordle Solver Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a frontend-only web app that automatically solves Wordle puzzles by calling `https://wordle.votee.dev:8000`, with animated Wordle-style UI and localStorage persistence.

**Architecture:** Single React + TypeScript + Vite SPA. Pure functions for the solver (dictionary + frequency-weighted strategy), a reducer for game state, three thin fetch wrappers for the upstream API, dumb Tailwind-styled components for the UI. No backend.

**Tech Stack:** React 18, TypeScript 5, Vite 5, Tailwind CSS v4, Vitest, @testing-library/react.

**Spec:** `docs/superpowers/specs/2026-08-27-wordle-solver-design.md`

## Global Constraints

- Node ≥ 20 (Vite 5 requirement).
- All source under `src/`. Tests co-located as `*.test.ts` / `*.test.tsx`.
- Fixed 5-letter word size — do not parametrize.
- Lowercase strings for guesses and dictionary. Convert user input to lowercase before use.
- No custom backend. Direct browser calls to `wordle.votee.dev`.
- All async orchestration must be cancellable via `AbortController`.
- **Do not run `git commit`** — the human user commits manually after reviewing each task. The plan lists suggested commit messages only as a handoff hint.

---

### Task 1: Project scaffold + Tailwind v4 + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/vite-env.d.ts`, `src/test-setup.ts`, `.gitignore`, `.env`
- Create: `src/App.test.tsx`

**Interfaces:**
- Consumes: nothing
- Produces: a booting Vite dev server rendering "Wordle Solver" and a passing Vitest suite. No public exports for later tasks.

- [ ] **Step 1: Initialize package.json**

Create `package.json`:

```json
{
  "name": "softee",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.5.2",
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "jsdom": "^25.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: installs cleanly, no errors.

- [ ] **Step 3: Create TypeScript configs**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create Vite config with Tailwind + Vitest**

Create `vite.config.ts`:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    css: false,
  },
});
```

- [ ] **Step 5: Create the entry files**

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wordle Solver</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `src/main.tsx`:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="min-h-screen bg-neutral-50 flex flex-col items-center py-8">
      <h1 className="text-3xl font-bold text-neutral-900">Wordle Solver</h1>
    </main>
  );
}
```

Create `src/index.css`:

```css
@import "tailwindcss";

@keyframes tile-flip {
  0% { transform: rotateX(0deg); }
  50% { transform: rotateX(90deg); }
  100% { transform: rotateX(0deg); }
}
```

Create `src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WORDLE_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

Create `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

Create `.gitignore`:

```
node_modules
dist
.DS_Store
*.log
coverage
.env
.env.local
.env.*.local
```

Create `.env` (NOT committed — listed in `.gitignore`):

```
VITE_WORDLE_API=https://wordle.votee.dev:8000
```

- [ ] **Step 6: Write the smoke test**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the page title', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /wordle solver/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 7: Run tests**

Run: `npm test`
Expected: 1 test passes.

- [ ] **Step 8: Verify dev server boots**

Run: `npm run dev` (kill with Ctrl+C after seeing "Local: http://localhost:5173/").
Expected: server starts without errors.

- [ ] **Step 9: Verify build succeeds**

Run: `npm run build`
Expected: TypeScript check passes, Vite emits `dist/`.

- [ ] **Step 10: Hand off to user for commit**

Do NOT run `git commit`. Tell the user Task 1 is complete and suggest:

> Suggested commit message: `chore: scaffold Vite + React + TS + Tailwind v4 + Vitest`
> Files to stage (NOT `.env` — it's gitignored):
> `package.json package-lock.json tsconfig.json tsconfig.node.json vite.config.ts index.html src/ .gitignore`

---

### Task 2: API client (`wordleApi.ts`)

**Files:**
- Create: `src/api/wordleApi.ts`
- Create: `src/api/wordleApi.test.ts`

**Interfaces:**
- Consumes: nothing (uses global `fetch`)
- Produces:
  ```ts
  export type ResultKind = 'absent' | 'present' | 'correct';
  export type GuessResult = { slot: number; guess: string; result: ResultKind };
  export class WordleApiError extends Error { constructor(public status: number, message: string); }
  export function guessDaily(guess: string, size?: number, signal?: AbortSignal): Promise<GuessResult[]>;
  export function guessRandom(guess: string, size?: number, seed?: number, signal?: AbortSignal): Promise<GuessResult[]>;
  export function guessWord(word: string, guess: string, signal?: AbortSignal): Promise<GuessResult[]>;
  ```

- [ ] **Step 1: Write failing tests**

Create `src/api/wordleApi.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { guessDaily, guessRandom, guessWord, WordleApiError } from './wordleApi';

const sampleResults = [
  { slot: 0, guess: 'c', result: 'absent' },
  { slot: 1, guess: 'r', result: 'correct' },
];

describe('wordleApi', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('guessDaily builds the correct URL and parses results', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => sampleResults,
    });
    const result = await guessDaily('crane', 5);
    expect(fetchMock).toHaveBeenCalledOnce();
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/daily');
    expect(url).toContain('guess=crane');
    expect(url).toContain('size=5');
    expect(result).toEqual(sampleResults);
  });

  it('guessRandom includes seed when provided', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => sampleResults });
    await guessRandom('crane', 5, 42);
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/random');
    expect(url).toContain('seed=42');
  });

  it('guessRandom omits seed when not provided', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => sampleResults });
    await guessRandom('crane', 5);
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).not.toContain('seed=');
  });

  it('guessWord path-encodes the target and query-encodes the guess', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => sampleResults });
    await guessWord('apple', 'crane');
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/word/apple');
    expect(url).toContain('guess=crane');
  });

  it('throws WordleApiError on non-ok response with status code', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({ detail: [{ msg: 'bad' }] }),
    });
    await expect(guessDaily('bad')).rejects.toMatchObject({
      name: 'WordleApiError',
      status: 422,
    });
  });

  it('propagates AbortError when signal aborts', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    );
    const promise = guessDaily('crane', 5, controller.signal);
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/api`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the module**

Create `src/api/wordleApi.ts`:

```ts
export type ResultKind = 'absent' | 'present' | 'correct';
export type GuessResult = { slot: number; guess: string; result: ResultKind };

const BASE_URL = import.meta.env.VITE_WORDLE_API ?? 'https://wordle.votee.dev:8000';

export class WordleApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'WordleApiError';
  }
}

async function request(path: string, params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<GuessResult[]> {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) search.set(k, String(v));
  }
  const qs = search.toString();
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ''}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    let msg = `Wordle API ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail?.[0]?.msg) msg = String(body.detail[0].msg);
    } catch {
      /* ignore JSON parse errors on error path */
    }
    throw new WordleApiError(res.status, msg);
  }
  return (await res.json()) as GuessResult[];
}

export function guessDaily(guess: string, size = 5, signal?: AbortSignal): Promise<GuessResult[]> {
  return request('/daily', { guess, size }, signal);
}

export function guessRandom(guess: string, size = 5, seed?: number, signal?: AbortSignal): Promise<GuessResult[]> {
  return request('/random', { guess, size, seed }, signal);
}

export function guessWord(word: string, guess: string, signal?: AbortSignal): Promise<GuessResult[]> {
  return request(`/word/${encodeURIComponent(word)}`, { guess }, signal);
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/api`
Expected: all pass.

- [ ] **Step 5: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(api): add wordleApi client with typed errors and abort support`. Files: `src/api/`.

---

### Task 3: Word list + `filterCandidates`

**Files:**
- Create: `src/solver/wordList.ts`
- Create: `src/solver/solver.ts` (partial — filter only)
- Create: `src/solver/solver.test.ts`

**Interfaces:**
- Consumes: `GuessResult` from `../api/wordleApi`
- Produces:
  ```ts
  // wordList.ts
  export const WORD_LIST: readonly string[];  // lowercase 5-letter words

  // solver.ts (partial)
  export type Attempt = { guess: string; results: GuessResult[] };
  export function filterCandidates(candidates: readonly string[], attempt: Attempt): string[];
  ```

- [ ] **Step 1: Build the word list**

Run this shell block to fetch and generate the list:

```bash
mkdir -p src/solver
curl -sSL https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt \
  | awk 'length == 5' \
  | tr '[:upper:]' '[:lower:]' \
  | grep -E '^[a-z]{5}$' \
  | sort -u > /tmp/five-letter-words.txt
WC=$(wc -l < /tmp/five-letter-words.txt)
echo "Fetched $WC five-letter words"
{
  echo "// Auto-generated 5-letter word list. Do not edit by hand."
  echo "// Source: dwyl/english-words words_alpha.txt, filtered to 5-letter lowercase, sorted, deduped."
  echo "export const WORD_LIST: readonly string[] = ["
  awk '{ printf "  \"%s\",\n", $0 }' /tmp/five-letter-words.txt
  echo "];"
} > src/solver/wordList.ts
```

Expected: `src/solver/wordList.ts` created with ~15,000 entries.

If the fetch fails, use this minimal fallback (replace the file's contents; the app will still function on `/word/{word}` for demo purposes):

```ts
// Fallback minimal list. Replace with a fuller list when possible.
export const WORD_LIST: readonly string[] = [
  "apple","brave","crane","dream","eagle","flame","grape","house","input","jolly",
  "knife","lemon","mango","noble","ocean","piano","quiet","roast","stone","tiger",
  "unity","vivid","water","xenon","young","zebra","adore","broke","cinema","daily",
  "early","fresh","glide","haste","ivory","jumbo","koala","light","music","north",
  "olive","peace","quake","raise","slate","train","urban","vague","wheat","yeast",
];
```

- [ ] **Step 2: Write failing tests for `filterCandidates`**

Create `src/solver/solver.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { filterCandidates, type Attempt } from './solver';

function attempt(guess: string, pattern: string): Attempt {
  // pattern: '.' absent, 'p' present, 'c' correct
  const map = { '.': 'absent', 'p': 'present', 'c': 'correct' } as const;
  return {
    guess,
    results: [...pattern].map((ch, slot) => ({
      slot,
      guess: guess[slot],
      result: map[ch as keyof typeof map],
    })),
  };
}

describe('filterCandidates', () => {
  it('keeps only words with the correct letter in the correct slot', () => {
    const list = ['apple', 'brave', 'grape', 'crane'];
    const a = attempt('crane', 'ccc..');
    const result = filterCandidates(list, a);
    expect(result).toEqual(['crane']);
  });

  it('removes words that contain absent letters', () => {
    const list = ['apple', 'brave', 'stone'];
    const a = attempt('crane', '.....');
    const result = filterCandidates(list, a);
    expect(result).toEqual([]);
  });

  it('handles a "present" letter — letter is elsewhere, not in that slot', () => {
    const list = ['apple', 'grape', 'plane', 'crane'];
    // guess "cabin": a is present (in word, wrong slot)
    const a = attempt('cabin', '.p...');
    const result = filterCandidates(list, a);
    // apple, grape, plane all contain 'a' but not at slot 1
    expect(result).toContain('apple');
    expect(result).toContain('grape');
    expect(result).toContain('plane');
    expect(result).not.toContain('crane'); // crane has 'a' at slot 2 — allowed;
    // but 'c' at slot 0 is absent → crane excluded
  });

  it('handles duplicate letters — SPEED against ERASE returns [present, absent] for the two Es', () => {
    // target: erase — guess: speed
    // guess: s(0) p(1) e(2) e(3) d(4)
    // target: e(0) r(1) a(2) s(3) e(4)
    // e at slot 2 -> present (there is an e in target, not at slot 2 — actually at slots 0 and 4)
    // e at slot 3 -> present too (still an unmatched e in target)
    // Actually with two es in target and two in guess, both non-correct es become present, none absent.
    // For a duplicate-absent case: target 'abide', guess 'eerie'
    //   e(0) present  e(1) absent (only one e in target, matched by first)
    //   r(2) absent   i(3) correct (target[3]='d'? no, target='abide' -> a b i d e; guess 'eerie' -> e e r i e
    //   Let's redo: target='abide' (a b i d e), guess='eerie' (e e r i e)
    //   slot 0: e vs a -> present (e is in target at slot 4)
    //   slot 1: e vs b -> absent  (only one e in target)
    //   slot 2: r vs i -> absent
    //   slot 3: i vs d -> present (i is in target at slot 2)
    //   slot 4: e vs e -> correct
    const a: Attempt = {
      guess: 'eerie',
      results: [
        { slot: 0, guess: 'e', result: 'present' },
        { slot: 1, guess: 'e', result: 'absent' },
        { slot: 2, guess: 'r', result: 'absent' },
        { slot: 3, guess: 'i', result: 'present' },
        { slot: 4, guess: 'e', result: 'correct' },
      ],
    };
    const list = ['abide', 'ester', 'reset', 'ivies'];
    const result = filterCandidates(list, a);
    expect(result).toEqual(['abide']);
  });

  it('all-correct filter narrows to exactly the target when present', () => {
    const list = ['apple', 'ample', 'ankle'];
    const a = attempt('apple', 'ccccc');
    expect(filterCandidates(list, a)).toEqual(['apple']);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- src/solver`
Expected: FAIL — `solver` module not found.

- [ ] **Step 4: Implement `filterCandidates`**

Create `src/solver/solver.ts`:

```ts
import type { GuessResult } from '../api/wordleApi';

export type Attempt = { guess: string; results: GuessResult[] };

/**
 * Per-letter feedback rules with correct duplicate handling.
 *
 * For each letter in the guess we compute:
 *   - minCount: count of `correct` + `present` for that letter → target has at least this many
 *   - hasAbsent: any `absent` result for that letter → target has at most `minCount` (an exact cap)
 */
export function filterCandidates(candidates: readonly string[], attempt: Attempt): string[] {
  const { guess, results } = attempt;

  const perLetter: Record<string, { min: number; capped: boolean }> = {};
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const r = results[i].result;
    if (!perLetter[letter]) perLetter[letter] = { min: 0, capped: false };
    if (r === 'correct' || r === 'present') perLetter[letter].min += 1;
    if (r === 'absent') perLetter[letter].capped = true;
  }

  return candidates.filter((word) => {
    if (word.length !== guess.length) return false;

    for (let i = 0; i < guess.length; i++) {
      const r = results[i].result;
      const gLetter = guess[i];
      if (r === 'correct' && word[i] !== gLetter) return false;
      if (r === 'present' && word[i] === gLetter) return false;
      if (r === 'absent' && word[i] === gLetter) return false;
    }

    const counts: Record<string, number> = {};
    for (const ch of word) counts[ch] = (counts[ch] ?? 0) + 1;

    for (const [letter, info] of Object.entries(perLetter)) {
      const inWord = counts[letter] ?? 0;
      if (inWord < info.min) return false;
      if (info.capped && inWord !== info.min) return false;
    }

    return true;
  });
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/solver`
Expected: all pass.

- [ ] **Step 6: Sanity-test the dictionary**

Add to the bottom of `src/solver/solver.test.ts`:

```ts
import { WORD_LIST } from './wordList';

describe('WORD_LIST', () => {
  it('is non-empty and every entry is exactly 5 lowercase letters', () => {
    expect(WORD_LIST.length).toBeGreaterThan(20);
    for (const w of WORD_LIST) {
      expect(w).toMatch(/^[a-z]{5}$/);
    }
  });

  it('contains no duplicates', () => {
    expect(new Set(WORD_LIST).size).toBe(WORD_LIST.length);
  });
});
```

Run: `npm test -- src/solver`
Expected: all pass.

- [ ] **Step 7: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(solver): add word list and filterCandidates with duplicate-letter handling`. Files: `src/solver/`.

---

### Task 4: `FrequencyStrategy` + solver module API

**Files:**
- Create: `src/solver/strategy.ts`
- Modify: `src/solver/solver.ts` (add `narrowCandidates` + `pickNextGuess` + strategy setter)
- Modify: `src/solver/solver.test.ts` (add strategy + module-API tests)

**Interfaces:**
- Consumes: `Attempt` from `./solver`, `WORD_LIST` from `./wordList`
- Produces:
  ```ts
  // strategy.ts
  export interface GuessStrategy {
    pickGuess(candidates: readonly string[], history: readonly Attempt[]): string;
  }
  export class FrequencyStrategy implements GuessStrategy { pickGuess(...): string; }

  // solver.ts additions
  export function narrowCandidates(history: readonly Attempt[]): string[];
  export function pickNextGuess(history: readonly Attempt[]): string;
  export function setStrategy(s: GuessStrategy): void;  // for tests
  export function resetStrategy(): void;
  ```

- [ ] **Step 1: Write failing tests for `FrequencyStrategy`**

Add to `src/solver/solver.test.ts`:

```ts
import { FrequencyStrategy } from './strategy';

describe('FrequencyStrategy', () => {
  const strategy = new FrequencyStrategy();

  it('picks a word that maximizes positional letter frequency', () => {
    // 'sates' contains the most common positional letters in this small list
    const candidates = ['sates', 'sated', 'satin', 'salty'];
    const pick = strategy.pickGuess(candidates, []);
    expect(candidates).toContain(pick);
    // The winner should have the highest score; because 's','a','t' repeat across slots
    // deterministic tie-break: alphabetical
    expect(pick).toBe('sated');
  });

  it('prefers words with unique letters when frequencies are close', () => {
    // 'aback' has repeated 'a' — should lose to 'about' with more distinct letters
    const candidates = ['aback', 'about'];
    const pick = strategy.pickGuess(candidates, []);
    expect(pick).toBe('about');
  });

  it('returns a word from the candidate list', () => {
    const candidates = ['apple', 'grape'];
    const pick = strategy.pickGuess(candidates, []);
    expect(candidates).toContain(pick);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/solver`
Expected: strategy tests FAIL (module not found).

- [ ] **Step 3: Implement `FrequencyStrategy`**

Create `src/solver/strategy.ts`:

```ts
import type { Attempt } from './solver';

export interface GuessStrategy {
  pickGuess(candidates: readonly string[], history: readonly Attempt[]): string;
}

/**
 * Positional letter frequency + unique-letter bonus.
 * Deterministic: ties broken alphabetically.
 */
export class FrequencyStrategy implements GuessStrategy {
  pickGuess(candidates: readonly string[], _history: readonly Attempt[]): string {
    if (candidates.length === 0) throw new Error('FrequencyStrategy: empty candidate list');
    if (candidates.length === 1) return candidates[0];

    const wordLength = candidates[0].length;

    // freq[slot][letter] = count
    const freq: Array<Record<string, number>> = Array.from({ length: wordLength }, () => ({}));
    for (const word of candidates) {
      for (let i = 0; i < wordLength; i++) {
        const ch = word[i];
        freq[i][ch] = (freq[i][ch] ?? 0) + 1;
      }
    }

    let bestWord = '';
    let bestScore = -Infinity;

    const sorted = [...candidates].sort(); // alphabetical tie-break
    for (const word of sorted) {
      let score = 0;
      for (let i = 0; i < wordLength; i++) {
        score += freq[i][word[i]] ?? 0;
      }
      const unique = new Set(word).size;
      score *= unique / wordLength;

      if (score > bestScore) {
        bestScore = score;
        bestWord = word;
      }
    }

    return bestWord;
  }
}
```

- [ ] **Step 4: Write failing tests for the solver module API**

Add to `src/solver/solver.test.ts`:

```ts
import { narrowCandidates, pickNextGuess, setStrategy, resetStrategy } from './solver';

describe('narrowCandidates', () => {
  it('returns the full word list when history is empty', () => {
    const result = narrowCandidates([]);
    expect(result.length).toBe(WORD_LIST.length);
  });

  it('narrows over multiple attempts by folding filterCandidates', () => {
    // Craft two attempts that together fully identify 'apple' from a small subset
    // using the real WORD_LIST — result should include 'apple' (assumed present)
    const attempts: Attempt[] = [
      {
        guess: 'crane',
        results: [
          { slot: 0, guess: 'c', result: 'absent' },
          { slot: 1, guess: 'r', result: 'absent' },
          { slot: 2, guess: 'a', result: 'present' },
          { slot: 3, guess: 'n', result: 'absent' },
          { slot: 4, guess: 'e', result: 'correct' },
        ],
      },
    ];
    const result = narrowCandidates(attempts);
    // Every survivor must have 'e' at slot 4 and contain 'a' but not at slot 2, and no c/r/n.
    for (const w of result) {
      expect(w[4]).toBe('e');
      expect(w).toContain('a');
      expect(w[2]).not.toBe('a');
      expect(w).not.toContain('c');
      expect(w).not.toContain('r');
      expect(w).not.toContain('n');
    }
  });
});

describe('pickNextGuess', () => {
  afterEach(() => resetStrategy());

  it('returns a valid 5-letter word on empty history', () => {
    const guess = pickNextGuess([]);
    expect(guess).toMatch(/^[a-z]{5}$/);
  });

  it('is deterministic for empty history (memoized starter)', () => {
    const a = pickNextGuess([]);
    const b = pickNextGuess([]);
    expect(a).toBe(b);
  });

  it('uses the injected strategy', () => {
    setStrategy({ pickGuess: () => 'xxxxx' });
    expect(pickNextGuess([])).toBe('xxxxx');
  });
});
```

- [ ] **Step 5: Run tests to verify they fail**

Run: `npm test -- src/solver`
Expected: narrowCandidates / pickNextGuess tests FAIL.

- [ ] **Step 6: Extend `solver.ts` with module API + memoized starter**

Add to `src/solver/solver.ts`:

```ts
import { WORD_LIST } from './wordList';
import { FrequencyStrategy, type GuessStrategy } from './strategy';

let currentStrategy: GuessStrategy = new FrequencyStrategy();
let cachedStarter: string | null = null;

export function setStrategy(s: GuessStrategy): void {
  currentStrategy = s;
  cachedStarter = null;
}

export function resetStrategy(): void {
  currentStrategy = new FrequencyStrategy();
  cachedStarter = null;
}

export function narrowCandidates(history: readonly Attempt[]): string[] {
  let list: string[] = [...WORD_LIST];
  for (const attempt of history) {
    list = filterCandidates(list, attempt);
  }
  return list;
}

export function pickNextGuess(history: readonly Attempt[]): string {
  if (history.length === 0) {
    if (cachedStarter === null) {
      cachedStarter = currentStrategy.pickGuess(WORD_LIST, []);
    }
    return cachedStarter;
  }
  const candidates = narrowCandidates(history);
  if (candidates.length === 0) {
    // Fallback: pick the top word from the whole dictionary.
    return currentStrategy.pickGuess(WORD_LIST, history);
  }
  return currentStrategy.pickGuess(candidates, history);
}
```

- [ ] **Step 7: Run tests to verify they pass**

Run: `npm test -- src/solver`
Expected: all solver tests pass.

- [ ] **Step 8: Integration test — solver wins in ≤6 across sample targets**

Add to `src/solver/solver.test.ts`:

```ts
import { WORD_LIST as DICT } from './wordList';

function scoreOne(actual: string, guess: string): Attempt {
  const results = [] as GuessResult[];
  const remaining: Record<string, number> = {};
  for (const ch of actual) remaining[ch] = (remaining[ch] ?? 0) + 1;
  // first pass — correct
  const marks: Array<'correct' | 'present' | 'absent' | null> = Array(actual.length).fill(null);
  for (let i = 0; i < actual.length; i++) {
    if (guess[i] === actual[i]) {
      marks[i] = 'correct';
      remaining[guess[i]]!--;
    }
  }
  // second pass — present / absent
  for (let i = 0; i < actual.length; i++) {
    if (marks[i]) continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      marks[i] = 'present';
      remaining[ch]!--;
    } else {
      marks[i] = 'absent';
    }
  }
  for (let i = 0; i < actual.length; i++) {
    results.push({ slot: i, guess: guess[i], result: marks[i]! });
  }
  return { guess, results };
}

describe('solver end-to-end (mocked feedback)', () => {
  it('wins in ≤6 for a sample of dictionary words', () => {
    // Pick 20 targets deterministically spread across the dictionary
    const step = Math.floor(DICT.length / 20);
    const targets = Array.from({ length: 20 }, (_, i) => DICT[i * step]);
    let wins = 0;
    let totalGuesses = 0;
    for (const target of targets) {
      const history: Attempt[] = [];
      let won = false;
      for (let turn = 0; turn < 6; turn++) {
        const guess = pickNextGuess(history);
        const attempt = scoreOne(target, guess);
        history.push(attempt);
        totalGuesses++;
        if (attempt.results.every((r) => r.result === 'correct')) {
          won = true;
          break;
        }
      }
      if (won) wins++;
    }
    const winRate = wins / targets.length;
    // Expect a robust win rate. Loose bound so the test isn't brittle across dict shifts.
    expect(winRate).toBeGreaterThanOrEqual(0.8);
    expect(totalGuesses / targets.length).toBeLessThan(6);
  });
});
```

Run: `npm test -- src/solver`
Expected: all pass.

- [ ] **Step 9: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(solver): add FrequencyStrategy + narrowCandidates + pickNextGuess`. Files: `src/solver/`.

---

### Task 5: Game reducer

**Files:**
- Create: `src/game/gameState.ts`
- Create: `src/game/gameState.test.ts`

**Interfaces:**
- Consumes: `Attempt` from `../solver/solver`, `GuessResult` from `../api/wordleApi`
- Produces:
  ```ts
  export type Mode = 'daily' | 'random' | 'word';
  export type Status = 'idle' | 'playing' | 'won' | 'lost' | 'error';
  export type GameState = {
    mode: Mode;
    target?: string;
    seed?: number;
    dailyDate?: string;
    size: 5;
    attempts: Attempt[];
    status: Status;
    errorMessage?: string;
  };
  export type Action =
    | { type: 'start'; mode: Mode; target?: string; seed?: number; dailyDate?: string }
    | { type: 'submitSuccess'; attempt: Attempt }
    | { type: 'submitError'; message: string }
    | { type: 'retry' }
    | { type: 'reset' };
  export const initialState: GameState;
  export function reduce(state: GameState, action: Action): GameState;
  export const MAX_ATTEMPTS = 6;
  ```

  **Deviation from spec:** the spec §7.1 listed a `submitting` status. It's dropped here to avoid a React 18 auto-play race (dispatching `beginSubmit` inside the effect aborts its own in-flight fetch via the cleanup function). "In-flight" state is tracked purely via `AbortController` in the App orchestrator — no reducer state needed. The spec has been updated to match.

- [ ] **Step 1: Write failing tests**

Create `src/game/gameState.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { reduce, initialState, MAX_ATTEMPTS, type GameState } from './gameState';
import type { Attempt } from '../solver/solver';

function winningAttempt(word: string): Attempt {
  return {
    guess: word,
    results: [...word].map((ch, slot) => ({ slot, guess: ch, result: 'correct' as const })),
  };
}

function nonWinningAttempt(word: string): Attempt {
  return {
    guess: word,
    results: [...word].map((ch, slot) => ({ slot, guess: ch, result: 'absent' as const })),
  };
}

describe('reduce', () => {
  it('initialState is idle', () => {
    expect(initialState.status).toBe('idle');
    expect(initialState.attempts).toEqual([]);
  });

  it('start sets mode and moves to playing', () => {
    const next = reduce(initialState, { type: 'start', mode: 'random', seed: 42 });
    expect(next.status).toBe('playing');
    expect(next.mode).toBe('random');
    expect(next.seed).toBe(42);
    expect(next.attempts).toEqual([]);
  });

  it('start with target sets word mode', () => {
    const next = reduce(initialState, { type: 'start', mode: 'word', target: 'apple' });
    expect(next.mode).toBe('word');
    expect(next.target).toBe('apple');
  });

  it('submitSuccess appends attempt and stays in playing when not solved', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitSuccess', attempt: nonWinningAttempt('crane') });
    expect(next.status).toBe('playing');
    expect(next.attempts).toHaveLength(1);
  });

  it('submitSuccess transitions to won when all results are correct', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitSuccess', attempt: winningAttempt('apple') });
    expect(next.status).toBe('won');
  });

  it('submitSuccess transitions to lost when MAX_ATTEMPTS reached without win', () => {
    const priorAttempts = Array.from({ length: MAX_ATTEMPTS - 1 }, () => nonWinningAttempt('crane'));
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily', attempts: priorAttempts };
    const next = reduce(playing, { type: 'submitSuccess', attempt: nonWinningAttempt('slate') });
    expect(next.status).toBe('lost');
    expect(next.attempts).toHaveLength(MAX_ATTEMPTS);
  });

  it('submitError stores message and enters error status', () => {
    const playing: GameState = { ...initialState, status: 'playing', mode: 'daily' };
    const next = reduce(playing, { type: 'submitError', message: 'boom' });
    expect(next.status).toBe('error');
    expect(next.errorMessage).toBe('boom');
  });

  it('retry from error returns to playing without losing attempts', () => {
    const err: GameState = {
      ...initialState,
      mode: 'daily',
      status: 'error',
      attempts: [nonWinningAttempt('crane')],
      errorMessage: 'boom',
    };
    const next = reduce(err, { type: 'retry' });
    expect(next.status).toBe('playing');
    expect(next.attempts).toHaveLength(1);
    expect(next.errorMessage).toBeUndefined();
  });

  it('reset returns to initialState', () => {
    const dirty: GameState = { ...initialState, mode: 'word', target: 'apple', status: 'won' };
    const next = reduce(dirty, { type: 'reset' });
    expect(next).toEqual(initialState);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/game`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the reducer**

Create `src/game/gameState.ts`:

```ts
import type { Attempt } from '../solver/solver';

export const MAX_ATTEMPTS = 6;

export type Mode = 'daily' | 'random' | 'word';
export type Status = 'idle' | 'playing' | 'won' | 'lost' | 'error';

export type GameState = {
  mode: Mode;
  target?: string;
  seed?: number;
  dailyDate?: string;
  size: 5;
  attempts: Attempt[];
  status: Status;
  errorMessage?: string;
};

export type Action =
  | { type: 'start'; mode: Mode; target?: string; seed?: number; dailyDate?: string }
  | { type: 'submitSuccess'; attempt: Attempt }
  | { type: 'submitError'; message: string }
  | { type: 'retry' }
  | { type: 'reset' };

export const initialState: GameState = {
  mode: 'daily',
  size: 5,
  attempts: [],
  status: 'idle',
};

function isWon(attempt: Attempt): boolean {
  return attempt.results.every((r) => r.result === 'correct');
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'start':
      return {
        mode: action.mode,
        target: action.target,
        seed: action.seed,
        dailyDate: action.dailyDate,
        size: 5,
        attempts: [],
        status: 'playing',
      };
    case 'submitSuccess': {
      const attempts = [...state.attempts, action.attempt];
      let status: Status = 'playing';
      if (isWon(action.attempt)) status = 'won';
      else if (attempts.length >= MAX_ATTEMPTS) status = 'lost';
      return { ...state, attempts, status };
    }
    case 'submitError':
      return { ...state, status: 'error', errorMessage: action.message };
    case 'retry':
      return { ...state, status: 'playing', errorMessage: undefined };
    case 'reset':
      return initialState;
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/game`
Expected: all pass.

- [ ] **Step 5: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(game): add reducer with start/submit/error/retry/reset transitions`. Files: `src/game/gameState.ts`, `src/game/gameState.test.ts`.

---

### Task 6: localStorage persistence

**Files:**
- Create: `src/game/persistence.ts`
- Create: `src/game/persistence.test.ts`

**Interfaces:**
- Consumes: `GameState` from `./gameState`
- Produces:
  ```ts
  export const STORAGE_KEY = 'softee/wordle/v1';
  export function saveState(state: GameState): void;
  export function loadState(now?: Date): GameState | null;  // returns null if nothing valid
  export function clearState(): void;
  export function todayIso(now?: Date): string;
  ```

- [ ] **Step 1: Write failing tests**

Create `src/game/persistence.test.ts`:

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { saveState, loadState, clearState, STORAGE_KEY, todayIso } from './persistence';
import { initialState, type GameState } from './gameState';

describe('persistence', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips a playing state', () => {
    const state: GameState = { ...initialState, mode: 'random', seed: 1, status: 'playing' };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it('returns null when nothing is stored', () => {
    expect(loadState()).toBeNull();
  });

  it('coerces error → playing on load, drops errorMessage', () => {
    saveState({ ...initialState, mode: 'daily', status: 'error', errorMessage: 'x', dailyDate: todayIso() });
    const loaded = loadState();
    expect(loaded?.status).toBe('playing');
    expect(loaded?.errorMessage).toBeUndefined();
  });

  it('discards a daily state from a previous date', () => {
    saveState({ ...initialState, mode: 'daily', status: 'playing', dailyDate: '2020-01-01' });
    expect(loadState()).toBeNull();
  });

  it('keeps a daily state matching today', () => {
    const today = todayIso();
    saveState({ ...initialState, mode: 'daily', status: 'playing', dailyDate: today });
    expect(loadState()?.dailyDate).toBe(today);
  });

  it('discards a random state without a seed', () => {
    saveState({ ...initialState, mode: 'random', status: 'playing' });
    expect(loadState()).toBeNull();
  });

  it('keeps a random state with a seed', () => {
    saveState({ ...initialState, mode: 'random', status: 'playing', seed: 7 });
    expect(loadState()?.seed).toBe(7);
  });

  it('keeps a word state as-is', () => {
    saveState({ ...initialState, mode: 'word', status: 'playing', target: 'apple' });
    expect(loadState()?.target).toBe('apple');
  });

  it('clearState removes storage', () => {
    saveState({ ...initialState, mode: 'daily', dailyDate: todayIso(), status: 'playing' });
    clearState();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('returns null on corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadState()).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/game/persistence`
Expected: FAIL.

- [ ] **Step 3: Implement persistence**

Create `src/game/persistence.ts`:

```ts
import type { GameState } from './gameState';

export const STORAGE_KEY = 'softee/wordle/v1';

export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota exceeded or storage unavailable — silent */
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function loadState(now: Date = new Date()): GameState | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  let parsed: GameState;
  try {
    parsed = JSON.parse(raw) as GameState;
  } catch {
    return null;
  }

  // Puzzle-identity validation
  if (parsed.mode === 'daily') {
    if (parsed.dailyDate !== todayIso(now)) return null;
  } else if (parsed.mode === 'random') {
    if (parsed.seed === undefined) return null;
  }

  // Status coercion — errors don't survive reload
  if (parsed.status === 'error') {
    parsed.status = 'playing';
    delete parsed.errorMessage;
  }

  return parsed;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/game/persistence`
Expected: all pass.

- [ ] **Step 5: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(game): add localStorage persistence with puzzle-identity validation`. Files: `src/game/persistence.ts`, `src/game/persistence.test.ts`.

---

### Task 7: `Tile`, `Row`, `Board` components

**Files:**
- Create: `src/components/Tile.tsx`
- Create: `src/components/Row.tsx`
- Create: `src/components/Board.tsx`
- Create: `src/components/Board.test.tsx`

**Interfaces:**
- Consumes: `ResultKind`, `GuessResult` from `../api/wordleApi`; `Attempt` from `../solver/solver`; `MAX_ATTEMPTS` from `../game/gameState`.
- Produces:
  ```tsx
  <Tile letter?={string} result?={ResultKind} flipDelayMs={number} skipAnimation={boolean} />
  <Row attempt?={Attempt} skipAnimation={boolean} />
  <Board attempts={Attempt[]} skipAnimation={boolean} />
  ```

- [ ] **Step 1: Write failing tests**

Create `src/components/Board.test.tsx`:

```tsx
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
    // filled row: letter labels have "C, correct" etc.
    expect(screen.getByLabelText('C, correct')).toBeInTheDocument();
    expect(screen.getByLabelText('R, correct')).toBeInTheDocument();
    expect(screen.getByLabelText('A, absent')).toBeInTheDocument();
    // empty rows still render
    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(30);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/components/Board`
Expected: FAIL.

- [ ] **Step 3: Implement `Tile`**

Create `src/components/Tile.tsx`:

```tsx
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
  const base = 'w-14 h-14 flex items-center justify-center text-2xl font-bold uppercase border-2 rounded-sm select-none';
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
```

- [ ] **Step 4: Implement `Row`**

Create `src/components/Row.tsx`:

```tsx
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
```

- [ ] **Step 5: Implement `Board`**

Create `src/components/Board.tsx`:

```tsx
import type { Attempt } from '../solver/solver';
import { MAX_ATTEMPTS } from '../game/gameState';
import { Row } from './Row';

type Props = {
  attempts: Attempt[];
  skipAnimation?: boolean;
};

export function Board({ attempts, skipAnimation = false }: Props) {
  const rows = Array.from({ length: MAX_ATTEMPTS }, (_, i) => attempts[i]);
  return (
    <div role="grid" aria-label="Wordle board" className="flex flex-col gap-1.5">
      {rows.map((attempt, i) => (
        <Row key={i} attempt={attempt} skipAnimation={skipAnimation} />
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test -- src/components/Board`
Expected: all pass.

- [ ] **Step 7: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(ui): add Tile, Row, and Board components with flip animation`. Files: `src/components/Tile.tsx`, `src/components/Row.tsx`, `src/components/Board.tsx`, `src/components/Board.test.tsx`.

---

### Task 8: `ModeSelector` component

**Files:**
- Create: `src/components/ModeSelector.tsx`
- Create: `src/components/ModeSelector.test.tsx`

**Interfaces:**
- Consumes: `Mode` from `../game/gameState`
- Produces:
  ```tsx
  type StartOptions = { mode: Mode; seed?: number; target?: string };
  <ModeSelector disabled={boolean} onStart={(opts: StartOptions) => void} />
  ```

- [ ] **Step 1: Write failing tests**

Create `src/components/ModeSelector.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/components/ModeSelector`
Expected: FAIL.

- [ ] **Step 3: Implement `ModeSelector`**

Create `src/components/ModeSelector.tsx`:

```tsx
import { useState } from 'react';
import type { Mode } from '../game/gameState';

export type StartOptions = { mode: Mode; seed?: number; target?: string };

type Props = {
  disabled?: boolean;
  onStart: (opts: StartOptions) => void;
};

export function ModeSelector({ disabled = false, onStart }: Props) {
  const [mode, setMode] = useState<Mode>('daily');
  const [target, setTarget] = useState('');
  const [seed, setSeed] = useState('');

  const targetLower = target.trim().toLowerCase();
  const targetValid = /^[a-z]{5}$/.test(targetLower);

  const canStart = mode !== 'word' || targetValid;

  function handleStart() {
    if (!canStart) return;
    if (mode === 'word') onStart({ mode, target: targetLower });
    else if (mode === 'random') {
      const s = seed.trim();
      onStart({ mode, seed: s === '' ? undefined : Number(s) });
    } else onStart({ mode: 'daily' });
  }

  return (
    <div className="flex flex-col gap-3 items-center">
      <div className="flex gap-4">
        {(['daily', 'random', 'word'] as Mode[]).map((m) => (
          <label key={m} className="flex items-center gap-2 text-neutral-800">
            <input
              type="radio"
              name="mode"
              value={m}
              checked={mode === m}
              onChange={() => setMode(m)}
              disabled={disabled}
            />
            <span className="capitalize">{m}</span>
          </label>
        ))}
      </div>

      {mode === 'random' && (
        <label className="flex items-center gap-2 text-neutral-800">
          Seed (optional)
          <input
            aria-label="seed"
            type="number"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className="border rounded px-2 py-1 w-24"
            disabled={disabled}
          />
        </label>
      )}

      {mode === 'word' && (
        <label className="flex items-center gap-2 text-neutral-800">
          Target word
          <input
            aria-label="target word"
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            maxLength={5}
            className="border rounded px-2 py-1 w-32 uppercase tracking-widest"
            disabled={disabled}
          />
        </label>
      )}

      <button
        type="button"
        onClick={handleStart}
        disabled={disabled || !canStart}
        className="px-4 py-2 rounded bg-neutral-900 text-white disabled:bg-neutral-400"
      >
        Start
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/components/ModeSelector`
Expected: all pass.

- [ ] **Step 5: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(ui): add ModeSelector with input validation`. Files: `src/components/ModeSelector.tsx`, `src/components/ModeSelector.test.tsx`.

---

### Task 9: `Controls` component

**Files:**
- Create: `src/components/Controls.tsx`
- Create: `src/components/Controls.test.tsx`

**Interfaces:**
- Consumes: `Status` from `../game/gameState`
- Produces:
  ```tsx
  type Props = {
    status: Status;
    skipAnimation: boolean;
    onToggleSkip: () => void;
    onNewGame: () => void;
    onClear: () => void;
    onRetry: () => void;
  };
  <Controls ... />
  ```

- [ ] **Step 1: Write failing tests**

Create `src/components/Controls.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Controls } from './Controls';

const noop = () => {};
const baseProps = {
  skipAnimation: false,
  onToggleSkip: noop,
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/components/Controls`
Expected: FAIL.

- [ ] **Step 3: Implement `Controls`**

Create `src/components/Controls.tsx`:

```tsx
import type { Status } from '../game/gameState';

type Props = {
  status: Status;
  skipAnimation: boolean;
  onToggleSkip: () => void;
  onNewGame: () => void;
  onClear: () => void;
  onRetry: () => void;
};

export function Controls({ status, skipAnimation, onToggleSkip, onNewGame, onClear, onRetry }: Props) {
  return (
    <div className="flex flex-col gap-2 items-center">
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/components/Controls`
Expected: all pass.

- [ ] **Step 5: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(ui): add Controls with mode-aware buttons`. Files: `src/components/Controls.tsx`, `src/components/Controls.test.tsx`.

---

### Task 10: App wiring (orchestrator + integration test)

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Consumes: everything from earlier tasks
- Produces: full-app behavior — user picks mode, solver plays automatically, board fills, status updates, "New game" resets

- [ ] **Step 1: Replace App with full orchestration**

Replace `src/App.tsx`:

```tsx
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { guessDaily, guessRandom, guessWord, WordleApiError, type GuessResult } from './api/wordleApi';
import { pickNextGuess, type Attempt } from './solver/solver';
import { reduce, initialState, MAX_ATTEMPTS, type GameState } from './game/gameState';
import { loadState, saveState, clearState, todayIso } from './game/persistence';
import { Board } from './components/Board';
import { ModeSelector, type StartOptions } from './components/ModeSelector';
import { Controls } from './components/Controls';

const REVEAL_MS = 1400; // 5 tiles × 200ms delay + 400ms flip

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

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState, (init) => loadState() ?? init);
  const [skipAnimation, setSkipAnimation] = useState<boolean>(() => localStorage.getItem('softee/skipAnimation') === '1');
  const abortRef = useRef<AbortController | null>(null);

  // Persist state on every change
  useEffect(() => {
    if (state.status === 'idle') clearState();
    else saveState(state);
  }, [state]);

  // Persist the skip preference
  useEffect(() => {
    localStorage.setItem('softee/skipAnimation', skipAnimation ? '1' : '0');
  }, [skipAnimation]);

  // Auto-play loop: whenever we're in "playing", pick a guess and submit.
  // Deps are narrowed to the fields that actually gate the loop so re-renders
  // that don't change the game state don't kick off a duplicate fetch.
  useEffect(() => {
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
        const message = err instanceof WordleApiError ? `API ${err.status}: ${err.message}` : (err as Error).message;
        dispatch({ type: 'submitError', message });
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- state.attempts is
    // read via closure; we intentionally trigger only on its length change to
    // avoid double-firing on unrelated state churn.
  }, [state.status, state.attempts.length, state.mode, state.seed, state.target, skipAnimation]);

  const handleStart = useCallback(
    (opts: StartOptions) => {
      abortRef.current?.abort();
      dispatch({
        type: 'start',
        mode: opts.mode,
        seed: opts.seed,
        target: opts.target,
        dailyDate: opts.mode === 'daily' ? todayIso() : undefined,
      });
    },
    [],
  );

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

  const statusText = describeStatus(state);

  return (
    <main className="min-h-screen bg-neutral-50 flex flex-col items-center gap-6 py-8 px-4">
      <h1 className="text-3xl font-bold text-neutral-900">Wordle Solver</h1>

      {state.status === 'idle' ? (
        <ModeSelector onStart={handleStart} />
      ) : (
        <div className="text-neutral-700">
          Mode: <span className="font-semibold capitalize">{state.mode}</span>
          {state.mode === 'random' && state.seed !== undefined && ` (seed ${state.seed})`}
          {state.mode === 'word' && state.target && ` — target ${state.target.toUpperCase()}`}
        </div>
      )}

      <Board attempts={state.attempts} skipAnimation={skipAnimation} />

      <div role="status" aria-live="polite" className="text-neutral-800 min-h-6">
        {statusText}
      </div>

      <Controls
        status={state.status}
        skipAnimation={skipAnimation}
        onToggleSkip={() => setSkipAnimation((s) => !s)}
        onNewGame={handleNewGame}
        onClear={handleClear}
        onRetry={handleRetry}
      />
    </main>
  );
}

function describeStatus(state: GameState): string {
  switch (state.status) {
    case 'idle':
      return 'Pick a mode and press Start.';
    case 'playing':
      return `Solving… guess ${state.attempts.length + 1}/${MAX_ATTEMPTS}`;
    case 'won':
      return `Solved in ${state.attempts.length} guess${state.attempts.length === 1 ? '' : 'es'}.`;
    case 'lost':
      return `Out of guesses.`;
    case 'error':
      return `Error: ${state.errorMessage ?? 'unknown'}`;
  }
}
```

- [ ] **Step 2: Replace App smoke test with orchestration integration test**

Replace `src/App.test.tsx`:

```tsx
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
    // Force the solver to always guess "apple" so we control the loop.
    setStrategy({ pickGuess: () => 'apple' });

    // Mock guessWord to return all-correct for "apple" against target "apple".
    vi.spyOn(api, 'guessWord').mockImplementation(async (_word, guess) => {
      return [...guess].map((ch, slot) => ({ slot, guess: ch, result: 'correct' as const }));
    });

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByLabelText(/word/i));
    await user.type(screen.getByLabelText(/target word/i), 'apple');
    // Enable skip animation so the test doesn't wait 1.4s per guess.
    await user.click(screen.getByLabelText(/skip animation/i));
    await user.click(screen.getByRole('button', { name: /start/i }));

    // Wait for the "Solved" status.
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
    await user.click(screen.getByLabelText(/word/i));
    await user.type(screen.getByLabelText(/target word/i), 'apple');
    await user.click(screen.getByLabelText(/skip animation/i));
    await user.click(screen.getByRole('button', { name: /start/i }));
    await screen.findByText(/solved in/i);

    await user.click(screen.getByRole('button', { name: /clear/i }));
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
    expect(localStorage.getItem('softee/wordle/v1')).toBeNull();
  });
});
```

- [ ] **Step 3: Run all tests**

Run: `npm test`
Expected: all suites pass.

- [ ] **Step 4: Manual smoke test in the browser**

Run: `npm run dev`
Visit: http://localhost:5173/
Verify: default view shows the mode selector. Try `/word` mode with target `apple` — watch the board fill and end at "Solved". Try `/random` with seed `42` — should also solve (or run out with an error banner if seed is unlucky). Kill the server (Ctrl+C).

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: passes with no TS errors.

- [ ] **Step 6: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `feat(app): wire reducer + solver + API + persistence into orchestrator`. Files: `src/App.tsx`, `src/App.test.tsx`.

---

### Task 11: README

**Files:**
- Create: `README.md`

**Interfaces:** none (documentation only).

- [ ] **Step 1: Write the README**

Create `README.md`:

```markdown
# Wordle Solver

## Summary

A single-page web app that automatically solves Wordle-like puzzles by calling the public API at `https://wordle.votee.dev:8000`. It supports three puzzle modes — the daily puzzle, a random word (optionally seeded), and a user-chosen word — and plays automatically with a Wordle-style animated board. Games in progress are saved to `localStorage` and resume on refresh.

The solver runs entirely in the browser. It maintains a candidate list against a bundled 5-letter dictionary, narrows it after every guess using the API's `absent` / `present` / `correct` feedback (with correct duplicate-letter handling), and picks the next guess with a frequency-weighted heuristic biased toward high-information words.

## Author

hdh13300@gmail.com

## Tech stack

- **React 18** + **TypeScript 5** — UI and typing
- **Vite 5** — dev server and build
- **Tailwind CSS v4** — styling (single-file `@import "tailwindcss"`, no config file)
- **Vitest** + **@testing-library/react** — unit and component tests
- **No backend** — direct browser calls to `wordle.votee.dev` (CORS verified)

## How to start

Requirements: **Node ≥ 20**.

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
| Solver — end-to-end | `src/solver/solver.test.ts` | Simulated 20-target run wins ≥ 80% with < 6 avg guesses |
| Word list | `src/solver/solver.test.ts` | Every entry is 5 lowercase letters, no duplicates |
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
- Upstream API contract: [`openapi.json`](openapi.json)
```

- [ ] **Step 2: Hand off to user for commit**

Do NOT run `git commit`. Suggested message: `docs: add README with summary, tech stack, run instructions, and test plan`. File: `README.md`.

---

## Post-implementation checklist

- [ ] `npm test` — all suites green
- [ ] `npm run build` — no TS errors
- [ ] Manual smoke test: `/daily`, `/random` (with seed), and `/word` (with target) each reach `won` or `lost` end state
- [ ] Refresh mid-game — state resumes
- [ ] "Skip animation" toggle persists across refresh
- [ ] "Clear saved" removes `softee/wordle/v1` from localStorage
