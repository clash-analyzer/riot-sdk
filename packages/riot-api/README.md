# @clashanalyzer/riot-api

Unofficial client for the Riot Games API. Not endorsed by Riot Games.

`fetch` only, typed with `@clashanalyzer/riot-types`, Riot ID and PUUID as keys.

```ts
import { createRiotClient } from '@clashanalyzer/riot-api';

const riot = createRiotClient({
  apiKey: process.env.RIOT_API_KEY!,
  // config: { region: 'euw1', fetch, maxRetries: 3 }, // optional
});

// region per call...
const account = await riot.account.getByRiotId('Faker', 'T1', { region: 'europe' });
// ...or bound to a client (returns a new client; the original is not modified)
const euw = riot.setRegion('euw1');
const summoner = await euw.summoner.getByPuuid(account.puuid);
const ids = await euw.match.getIdsByPuuid(account.puuid, { queue: 700, count: 20 });
```

- **Options**: `apiKey` (required) and an optional `config` object with `fetch`, `region` and `maxRetries` (default 3).
- **Routing**: pass a platform (`euw1`) or a regional host (`europe`); the client picks the right host for each endpoint. Platform endpoints need a platform.
- **Rate limits**: read from `X-App-Rate-Limit` / `X-Method-Rate-Limit`, one queue per host and per method. Clients derived with `setRegion` share the limiter, so create one client per API key.
- **Retries**: 429 (waits `Retry-After`), 5xx and network errors, up to `maxRetries`.
- **Errors**: `RiotApiError` with `status`, `notFound`, `rateLimited`, `retryAfter`, `details`.

Not yet: cache and logger (tracked in the repository issues).
