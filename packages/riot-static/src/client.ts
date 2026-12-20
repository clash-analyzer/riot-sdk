import {
  DEFAULT_LOCALE,
  championLoadingUrl,
  championSplashUrl,
  championSquareUrl,
  dataUrl,
  itemIconUrl,
  mapImageUrl,
  runeIconUrl,
  summonerSpellIconUrl,
  versionsUrl,
  type AssetUrlOptions,
} from './urls';
import type { DdragonChampion, DdragonItem, DdragonRuneStyle, DdragonSummonerSpell } from './types';

export interface StaticClientOptions extends AssetUrlOptions {
  fetch?: typeof fetch;
  locale?: string;
  /** How long the resolved latest version is reused, in ms. Default: one hour. */
  versionTtlMs?: number;
  now?: () => number;
}

/**
 * Typed access to Data Dragon. Data for a given patch never changes, so it is cached per
 * version without expiry; only the "latest version" lookup is refreshed on a TTL.
 */
export class StaticClient {
  private readonly fetchFn: typeof fetch;
  private readonly locale: string;
  private readonly ttl: number;
  private readonly now: () => number;
  private readonly urlOpts: AssetUrlOptions;
  private latest?: { version: string; at: number };
  private readonly cache = new Map<string, Promise<unknown>>();

  constructor(options: StaticClientOptions = {}) {
    this.fetchFn = options.fetch ?? globalThis.fetch.bind(globalThis);
    this.locale = options.locale ?? DEFAULT_LOCALE;
    this.ttl = options.versionTtlMs ?? 60 * 60 * 1000;
    this.now = options.now ?? Date.now;
    this.urlOpts = { baseUrl: options.baseUrl };
  }

  private async getJson<T>(url: string): Promise<T> {
    const res = await this.fetchFn(url);
    if (!res.ok) throw new Error(`Data Dragon request failed: ${res.status} ${url}`);
    return (await res.json()) as T;
  }

  private cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    let p = this.cache.get(key) as Promise<T> | undefined;
    if (!p) {
      p = load();
      this.cache.set(key, p);
      p.catch(() => this.cache.delete(key));
    }
    return p;
  }

  /** All published versions, newest first. */
  versions(): Promise<string[]> {
    return this.getJson<string[]>(versionsUrl(this.urlOpts));
  }

  /**
   * The newest patch version. Reused for `versionTtlMs`; if a refresh fails, the last known
   * version is returned instead of throwing.
   */
  async latestVersion(): Promise<string> {
    if (this.latest && this.now() - this.latest.at < this.ttl) return this.latest.version;
    try {
      const [version] = await this.versions();
      if (!version) throw new Error('Data Dragon returned no versions');
      this.latest = { version, at: this.now() };
    } catch (err) {
      if (!this.latest) throw err;
    }
    return this.latest.version;
  }

  private async resolve(version?: string) {
    return version ?? (await this.latestVersion());
  }

  private async table<T>(file: string, version?: string): Promise<T> {
    const v = await this.resolve(version);
    return this.cached(`${v}/${this.locale}/${file}`, () =>
      this.getJson<T>(dataUrl(v, file, this.locale, this.urlOpts)),
    );
  }

  /** Champions keyed by Data Dragon id. */
  async champions(version?: string): Promise<Record<string, DdragonChampion>> {
    return (await this.table<{ data: Record<string, DdragonChampion> }>('champion.json', version))
      .data;
  }

  /** Look up by numeric key (as in match data, e.g. 62 or "62") or by Data Dragon id ("MonkeyKing"). */
  async champion(keyOrId: number | string, version?: string): Promise<DdragonChampion | undefined> {
    const all = await this.champions(version);
    const s = String(keyOrId);
    return all[s] ?? Object.values(all).find((c) => c.key === s);
  }

  async items(version?: string): Promise<Record<string, DdragonItem>> {
    return (await this.table<{ data: Record<string, DdragonItem> }>('item.json', version)).data;
  }

  async summonerSpells(version?: string): Promise<Record<string, DdragonSummonerSpell>> {
    return (
      await this.table<{ data: Record<string, DdragonSummonerSpell> }>('summoner.json', version)
    ).data;
  }

  runes(version?: string): Promise<DdragonRuneStyle[]> {
    return this.table<DdragonRuneStyle[]>('runesReforged.json', version);
  }

  /** Asset URL helpers that fill in the latest version. */
  async championSquare(championId: string, version?: string) {
    return championSquareUrl(await this.resolve(version), championId, this.urlOpts);
  }
  championSplash(championId: string, skinNum = 0) {
    return championSplashUrl(championId, skinNum, this.urlOpts);
  }
  championLoading(championId: string, skinNum = 0) {
    return championLoadingUrl(championId, skinNum, this.urlOpts);
  }
  async itemIcon(itemId: number | string, version?: string) {
    return itemIconUrl(await this.resolve(version), itemId, this.urlOpts);
  }
  async summonerSpellIcon(spellKeyOrId: number | string, version?: string) {
    const v = await this.resolve(version);
    const s = String(spellKeyOrId);
    const all = await this.summonerSpells(v);
    const spell = all[s] ?? Object.values(all).find((x) => x.key === s);
    if (!spell) throw new Error(`Unknown summoner spell: ${s}`);
    return summonerSpellIconUrl(v, spell.image.full, this.urlOpts);
  }
  runeIcon(icon: string) {
    return runeIconUrl(icon, this.urlOpts);
  }
  async mapImage(mapId: number | string = 11, version?: string) {
    return mapImageUrl(await this.resolve(version), mapId, this.urlOpts);
  }
}
