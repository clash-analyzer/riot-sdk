import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRiotClient, RiotApiError } from '../src';

type Call = { url: string; headers: Record<string, string> };

function json(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), { status: 200, ...init });
}

function fakeFetch(...responses: Array<Response | Error>) {
  const calls: Call[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), headers: init?.headers as Record<string, string> });
    const next = responses.shift() ?? json({});
    if (next instanceof Error) throw next;
    return next;
  });
  return { fetch: fn as unknown as typeof fetch, calls, fn };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('routing', () => {
  it('sends the API key and uses the platform host for platform endpoints', async () => {
    const { fetch, calls } = fakeFetch(json({ puuid: 'p' }));
    const riot = createRiotClient({ apiKey: 'KEY', config: { fetch } });
    await riot.summoner.getByPuuid('p', { region: 'euw1' });
    expect(calls[0]!.url).toBe(
      'https://euw1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/p',
    );
    expect(calls[0]!.headers['X-Riot-Token']).toBe('KEY');
  });

  it('maps a platform to its regional host for regional endpoints', async () => {
    const { fetch, calls } = fakeFetch(json({}), json({}), json({}));
    const riot = createRiotClient({ apiKey: 'k', config: { fetch } });
    await riot.match.get('EUW1_1', { region: 'euw1' });
    await riot.match.get('NA1_1', { region: 'na1' });
    await riot.match.get('OC1_1', { region: 'oc1' });
    expect(calls.map((c) => new URL(c.url).host)).toEqual([
      'europe.api.riotgames.com',
      'americas.api.riotgames.com',
      'sea.api.riotgames.com',
    ]);
  });

  it('uses asia for sea platforms on account-v1, which has no sea host', async () => {
    const { fetch, calls } = fakeFetch(json({}));
    await createRiotClient({ apiKey: 'k', config: { fetch } }).account.getByPuuid('p', {
      region: 'oc1',
    });
    expect(new URL(calls[0]!.url).host).toBe('asia.api.riotgames.com');
  });

  it('encodes path parameters and drops undefined query values', async () => {
    const { fetch, calls } = fakeFetch(json({}), json([]));
    const riot = createRiotClient({ apiKey: 'k', config: { fetch, region: 'europe' } });
    await riot.account.getByRiotId('Hide on bush', 'KR1');
    await riot.match.getIdsByPuuid('p', { queue: 700, count: 20, start: undefined });
    expect(calls[0]!.url).toContain('/by-riot-id/Hide%20on%20bush/KR1');
    expect(calls[1]!.url).toContain('/by-puuid/p/ids?queue=700&count=20');
  });

  it('rejects a regional host on a platform endpoint, and a missing region', async () => {
    const { fetch, fn } = fakeFetch();
    const riot = createRiotClient({ apiKey: 'k', config: { fetch } });
    await expect(riot.summoner.getByPuuid('p', { region: 'europe' })).rejects.toThrow(/not valid/);
    await expect(riot.summoner.getByPuuid('p')).rejects.toThrow(/no region/);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('setRegion', () => {
  it('returns a bound client and leaves the original untouched', async () => {
    const { fetch, calls } = fakeFetch(json({}), json({}));
    const riot = createRiotClient({ apiKey: 'k', config: { fetch } });
    const euw = riot.setRegion('euw1');
    expect(riot.region).toBeUndefined();
    expect(euw.region).toBe('euw1');
    await euw.summoner.getByPuuid('p');
    await euw.summoner.getByPuuid('p', { region: 'na1' });
    expect(calls.map((c) => new URL(c.url).host)).toEqual([
      'euw1.api.riotgames.com',
      'na1.api.riotgames.com',
    ]);
  });

  it('shares the rate limiter between derived clients', async () => {
    const headers = { 'x-app-rate-limit': '1:10' };
    const { fetch, fn } = fakeFetch(json({}, { headers }), json({}, { headers }));
    const riot = createRiotClient({ apiKey: 'k', config: { fetch } });
    await riot.setRegion('euw1').status.getPlatformData();
    const second = riot.setRegion('euw1').status.getPlatformData();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5_000);
    await second;
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('rate limiting', () => {
  it('waits for the app limit learned from response headers', async () => {
    const headers = { 'x-app-rate-limit': '2:10,100:120' };
    const { fetch, fn } = fakeFetch(
      json({}, { headers }),
      json({}, { headers }),
      json({}, { headers }),
    );
    const riot = createRiotClient({ apiKey: 'k', config: { fetch, region: 'euw1' } });
    await riot.status.getPlatformData();
    await riot.status.getPlatformData();
    const third = riot.status.getPlatformData();
    await vi.advanceTimersByTimeAsync(9_000);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1_000);
    await third;
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('keeps separate method limits per endpoint', async () => {
    const method = { 'x-method-rate-limit': '1:10' };
    const { fetch, fn } = fakeFetch(json({}, { headers: method }), json({}), json({}));
    const riot = createRiotClient({ apiKey: 'k', config: { fetch, region: 'euw1' } });
    await riot.status.getPlatformData();
    await riot.clash.getTournaments(); // another endpoint: not delayed
    expect(fn).toHaveBeenCalledTimes(2);
    const again = riot.status.getPlatformData();
    await vi.advanceTimersByTimeAsync(9_000);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1_000);
    await again;
    expect(fn).toHaveBeenCalledTimes(3);
  });
});

describe('retries and errors', () => {
  it('retries a 429 after Retry-After', async () => {
    const { fetch, fn } = fakeFetch(
      new Response('{}', { status: 429, headers: { 'retry-after': '3' } }),
      json({ ok: 1 }),
    );
    const result = createRiotClient({
      apiKey: 'k',
      config: { fetch, region: 'euw1' },
    }).status.getPlatformData();
    await vi.advanceTimersByTimeAsync(2_900);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    await expect(result).resolves.toEqual({ ok: 1 });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('retries 5xx and network errors with backoff, then succeeds', async () => {
    const { fetch, fn } = fakeFetch(
      new Response('', { status: 503 }),
      new TypeError('fetch failed'),
      json({ ok: 1 }),
    );
    const result = createRiotClient({
      apiKey: 'k',
      config: { fetch, region: 'euw1' },
    }).status.getPlatformData();
    await vi.advanceTimersByTimeAsync(5_000);
    await expect(result).resolves.toEqual({ ok: 1 });
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('gives up after maxRetries and throws a typed error', async () => {
    const { fetch, fn } = fakeFetch(
      ...Array.from({ length: 3 }, () => new Response('{}', { status: 500 })),
    );
    const result = createRiotClient({
      apiKey: 'k',
      config: { fetch, region: 'euw1', maxRetries: 2 },
    }).status.getPlatformData();
    const assertion = expect(result).rejects.toMatchObject({ name: 'RiotApiError', status: 500 });
    await vi.advanceTimersByTimeAsync(5_000);
    await assertion;
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('does not retry a 404 and exposes notFound', async () => {
    const { fetch, fn } = fakeFetch(
      json({ status: { message: 'Data not found', status_code: 404 } }, { status: 404 }),
    );
    const error = await createRiotClient({ apiKey: 'k', config: { fetch, region: 'europe' } })
      .account.getByRiotId('x', 'y')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RiotApiError);
    expect((error as RiotApiError).notFound).toBe(true);
    expect((error as RiotApiError).details.endpoint).toBe('account-v1.getByRiotId');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('never puts the API key in the error', async () => {
    const { fetch } = fakeFetch(new Response('{}', { status: 403 }));
    const error = (await createRiotClient({ apiKey: 'SECRET', config: { fetch, region: 'euw1' } })
      .status.getPlatformData()
      .catch((e: unknown) => e)) as RiotApiError;
    expect(JSON.stringify([error.message, error.details])).not.toContain('SECRET');
  });
});
