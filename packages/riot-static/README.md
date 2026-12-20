# @clashanalyzer/riot-static

League of Legends static data (versions, champions, items, runes, queues) from Data Dragon and Community Dragon. Unofficial, not endorsed by Riot Games.

## Usage

```ts
import { StaticClient, championSquareUrl } from '@clashanalyzer/riot-static';

const ddragon = new StaticClient({ locale: 'en_US' });
const version = await ddragon.latestVersion();
const wukong = await ddragon.champion(62);          // by numeric key or Data Dragon id
const icon = await ddragon.championSquare(wukong!.id);
const flash = await ddragon.summonerSpellIcon(4);
const map = await ddragon.mapImage();               // Summoner's Rift minimap (map 11)
```

Pure URL builders (`championSquareUrl`, `championSplashUrl`, `championLoadingUrl`, `itemIconUrl`, `summonerSpellIconUrl`, `runeIconUrl`, `mapImageUrl`, `profileIconUrl`) are exported too and accept a `baseUrl` to point at a mirror.

## Keeping assets up to date

- The latest patch is read from `versions.json` and reused for one hour (`versionTtlMs`). If a refresh fails, the last known version is kept.
- Tables (champions, items, summoner spells, runes) are cached per version and locale without expiry: a published patch never changes.
- Image URLs contain the version, so they can be cached aggressively. Splash, loading and rune images are not versioned by Data Dragon.

## Mirroring assets

`pnpm --filter @clashanalyzer/riot-static mirror <outDir> [version]` downloads champion squares, item icons and the Summoner's Rift minimap for a patch (Node 22.6+).

No runtime dependencies beyond `fetch`.
