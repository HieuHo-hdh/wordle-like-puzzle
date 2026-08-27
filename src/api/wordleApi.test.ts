import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { guessDaily, guessRandom, guessWord } from './wordleApi';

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
