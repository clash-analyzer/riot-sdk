import { describe, expect, it, vi } from 'vitest';
import { StaticClient, championSquareUrl, mapImageUrl, runeIconUrl } from '../src';

const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });

function setup(versions = ['14.2.1', '14.1.1']) {
  const fetchFn = vi.fn(async (url: string | URL | Request) => {
    const u = String(url);
    if (u.endsWith('versions.json')) return json(versions);
    if (u.endsWith('champion.json'))
      return json({ data: { MonkeyKing: { id: 'MonkeyKing', key: '62', name: 'Wukong' } } });
    if (u.endsWith('summoner.json'))
      return json({
        data: {
          SummonerFlash: { id: 'SummonerFlash', key: '4', image: { full: 'SummonerFlash.png' } },
        },
      });
    return new Response('nope', { status: 404 });
  });
  let t = 0;
  const client = new StaticClient({ fetch: fetchFn as unknown as typeof fetch, now: () => t });
  return { client, fetchFn, advance: (ms: number) => (t += ms) };
}

describe('urls', () => {
  it('builds versioned and unversioned URLs', () => {
    expect(championSquareUrl('14.2.1', 'Ahri')).toBe(
      'https://ddragon.leagueoflegends.com/cdn/14.2.1/img/champion/Ahri.png',
    );
    expect(runeIconUrl('perk-images/x.png')).toBe(
      'https://ddragon.leagueoflegends.com/cdn/img/perk-images/x.png',
    );
    expect(mapImageUrl('14.2.1')).toContain('/img/map/map11.png');
    expect(mapImageUrl('1', 11, { baseUrl: 'https://cdn.example/' })).toBe(
      'https://cdn.example/cdn/1/img/map/map11.png',
    );
  });
});

describe('StaticClient', () => {
  it('resolves latest version and caches it for the TTL', async () => {
    const { client, fetchFn, advance } = setup();
    expect(await client.latestVersion()).toBe('14.2.1');
    await client.latestVersion();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    advance(61 * 60 * 1000);
    await client.latestVersion();
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('keeps the last known version when a refresh fails', async () => {
    const { client, fetchFn, advance } = setup();
    await client.latestVersion();
    fetchFn.mockRejectedValueOnce(new Error('down'));
    advance(61 * 60 * 1000);
    expect(await client.latestVersion()).toBe('14.2.1');
  });

  it('looks up champions by key or id and caches per version', async () => {
    const { client, fetchFn } = setup();
    expect((await client.champion(62))?.name).toBe('Wukong');
    expect((await client.champion('MonkeyKing'))?.key).toBe('62');
    expect(await client.champion(999)).toBeUndefined();
    expect(fetchFn.mock.calls.filter(([u]) => String(u).endsWith('champion.json'))).toHaveLength(1);
  });

  it('builds icon URLs with the latest version', async () => {
    const { client } = setup();
    expect(await client.championSquare('Ahri')).toContain('/cdn/14.2.1/img/champion/Ahri.png');
    expect(await client.summonerSpellIcon(4)).toContain('/img/spell/SummonerFlash.png');
    expect(await client.mapImage()).toContain('/cdn/14.2.1/img/map/map11.png');
  });

  it('throws on HTTP errors', async () => {
    const { client } = setup();
    await expect(client.items('0.0.0')).rejects.toThrow(/404/);
  });
});
