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
