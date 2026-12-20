export const DDRAGON_BASE = 'https://ddragon.leagueoflegends.com';
export const DEFAULT_LOCALE = 'en_US';

export interface AssetUrlOptions {
  /** Data Dragon host. Defaults to the official CDN; set it to point at a mirror. */
  baseUrl?: string;
}

const base = (o?: AssetUrlOptions) => (o?.baseUrl ?? DDRAGON_BASE).replace(/\/+$/, '');

/** Versioned image: changes with each patch. */
const versioned = (version: string, path: string, o?: AssetUrlOptions) =>
  `${base(o)}/cdn/${version}/img/${path}`;

/** Unversioned image: splash, loading screens and rune icons are not tied to a patch. */
const unversioned = (path: string, o?: AssetUrlOptions) => `${base(o)}/cdn/img/${path}`;

export const versionsUrl = (o?: AssetUrlOptions) => `${base(o)}/api/versions.json`;

export const dataUrl = (
  version: string,
  file: string,
  locale = DEFAULT_LOCALE,
  o?: AssetUrlOptions,
) => `${base(o)}/cdn/${version}/data/${locale}/${file}`;

/** Champion square icon. `championId` is the Data Dragon id, e.g. "MonkeyKing". */
export const championSquareUrl = (version: string, championId: string, o?: AssetUrlOptions) =>
  versioned(version, `champion/${championId}.png`, o);

export const championSplashUrl = (championId: string, skinNum = 0, o?: AssetUrlOptions) =>
  unversioned(`champion/splash/${championId}_${skinNum}.jpg`, o);

export const championLoadingUrl = (championId: string, skinNum = 0, o?: AssetUrlOptions) =>
  unversioned(`champion/loading/${championId}_${skinNum}.jpg`, o);

export const itemIconUrl = (version: string, itemId: number | string, o?: AssetUrlOptions) =>
  versioned(version, `item/${itemId}.png`, o);

/** `image` is the spell's image file name, e.g. "SummonerFlash.png" (see `summonerSpells`). */
export const summonerSpellIconUrl = (version: string, image: string, o?: AssetUrlOptions) =>
  versioned(version, `spell/${image}`, o);

/** `icon` is the path from runesReforged.json, e.g. "perk-images/Styles/Domination/Electrocute/Electrocute.png". */
export const runeIconUrl = (icon: string, o?: AssetUrlOptions) => unversioned(icon, o);

/** Minimap image. Map 11 is Summoner's Rift. */
export const mapImageUrl = (version: string, mapId: number | string = 11, o?: AssetUrlOptions) =>
  versioned(version, `map/map${mapId}.png`, o);

export const profileIconUrl = (version: string, iconId: number | string, o?: AssetUrlOptions) =>
  versioned(version, `profileicon/${iconId}.png`, o);
