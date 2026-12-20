# Riot API notes

Source: the community OpenAPI schema, [MingweiSamuel/riotapi-schema](https://github.com/MingweiSamuel/riotapi-schema)
(`openapi-3.0.0.json`, `gh-pages` branch, read on 2026-11-29), cross-checked against the Riot Developer Portal.

## Routing

Base URL: `https://{host}.api.riotgames.com`.

- **Platform** (game server): `br1`, `eun1`, `euw1`, `jp1`, `kr`, `la1`, `la2`, `me1`, `na1`, `oc1`, `ru`, `sg2`, `tr1`, `tw2`, `vn2`.
- **Regional**: `americas`, `asia`, `europe`, `sea`.

For each endpoint the schema states which kind of host it needs (`x-route-enum`: `platform` or `regional`) and which
hosts are valid (`x-platforms-available`). The client can use them to pick the host by itself.

## Endpoints used by ClashAnalyzer

| API                 | Endpoint                                                                        | Routing                                | Purpose                                                                       |
| ------------------- | ------------------------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------- |
| account-v1          | `GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}`                 | regional (americas, asia, europe)      | Riot ID → PUUID                                                               |
| account-v1          | `GET /riot/account/v1/accounts/by-puuid/{puuid}`                                | regional                               | PUUID → Riot ID                                                               |
| summoner-v4         | `GET /lol/summoner/v4/summoners/by-puuid/{encryptedPUUID}`                      | platform                               | level, profile icon                                                           |
| clash-v1            | `GET /lol/clash/v1/players/by-puuid/{puuid}`                                    | platform                               | a player's Clash team                                                         |
| clash-v1            | `GET /lol/clash/v1/teams/{teamId}`                                              | platform                               | team members and positions                                                    |
| clash-v1            | `GET /lol/clash/v1/tournaments`                                                 | platform                               | upcoming tournaments                                                          |
| clash-v1            | `GET /lol/clash/v1/tournaments/by-team/{teamId}`                                | platform                               | a team's tournament                                                           |
| league-v4           | `GET /lol/league/v4/entries/by-puuid/{encryptedPUUID}`                          | platform                               | rank                                                                          |
| champion-mastery-v4 | `GET /lol/champion-mastery/v4/champion-masteries/by-puuid/{encryptedPUUID}/top` | platform                               | top champions                                                                 |
| match-v5            | `GET /lol/match/v5/matches/by-puuid/{puuid}/ids`                                | regional (americas, asia, europe, sea) | match list; filters `queue`, `type`, `startTime`, `endTime`, `start`, `count` |
| match-v5            | `GET /lol/match/v5/matches/{matchId}`                                           | regional                               | match details                                                                 |
| match-v5            | `GET /lol/match/v5/matches/{matchId}/timeline`                                  | regional                               | timeline (early-game analysis)                                                |
| lol-status-v4       | `GET /lol/status/v4/platform-data`                                              | platform                               | server status                                                                 |

## Removed or replaced endpoints

| Old                                           | Now                                                 |
| --------------------------------------------- | --------------------------------------------------- |
| `summoner/v4/summoners/by-name/{name}`        | removed: use `account-v1` by-riot-id                |
| `summoner/v4/summoners/{encryptedSummonerId}` | `by-puuid` only                                     |
| `league/v4/entries/by-summoner/{id}`          | `league/v4/entries/by-puuid/{puuid}`                |
| `champion-mastery/v4/.../by-summoner/{id}`    | `.../by-puuid/{puuid}`                              |
| `clash/v1/players/by-summoner/{id}`           | `clash/v1/players/by-puuid/{puuid}`                 |
| hand-written platform → regional map          | derive it from the schema's `x-platforms-available` |

## From the Developer Portal (docs/lol page, read on 2026-11-29)

### The portal's Swagger

The Swagger mentioned on the portal belongs to the **Game Client API** (Live Client Data API), served locally by the
game client during a match: `https://127.0.0.1:2999/swagger/v3/openapi.json`. It does not describe the web APIs
(`*.api.riotgames.com`). Riot publishes no official schema for those, so the community schema above remains the source
for generating types.

### Riot ID

- Since November 20, 2023 the Riot ID (`gameName#tagLine`) is the authoritative player identifier; "Region + Name"
  search forms must be adapted.
- `summoner/v4/summoners/by-name` is deprecated and will be removed (it is no longer in the current schema).
- Prefer PUUID endpoints wherever they exist.

### Routing

The portal also lists `PH2` and `TH2` as platforms but not `ME1`; the schema has `me1` and no `ph2`/`th2`.
The portal looks less up to date: the client should follow the schema, but this needs checking.

### Data Dragon (for `riot-static`)

- Versions: `https://ddragon.leagueoflegends.com/api/versions.json` (always use the latest build of a patch).
- Version per region: `https://ddragon.leagueoflegends.com/realms/{region}.json`.
- Data: `https://ddragon.leagueoflegends.com/cdn/{version}/data/{lang}/champion.json` and so on; full archive at
  `dragontail-{version}.tgz`.
- Riot updates it by hand after each patch, so it can lag behind.
- Game constants from the portal: `seasons.json`, `queues.json`, `maps.json`, `gameModes.json`, `gameTypes.json`.

### Policies relevant to products built on this SDK

- Mandatory, clearly visible disclaimer: "[Product] is not endorsed by Riot Games and does not reflect the views or
  opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and
  all associated properties are trademarks or registered trademarks of Riot Games, Inc".
- Products must be **registered** on the portal; monetization requires Approved/Acknowledged status and a free tier
  (ads are allowed).
- API keys must not be included in code; one production key per product.
- Game integrity: highlighting decisions with several options is fine, **dictating** decisions is not. No MMR/ELO
  calculators. Do not identify or analyze players hidden by the game.
- Unapproved use cases: in-session information previously unknown to the player; apps that dictate player decisions;
  public custom-game history without opt-in.
- Production keys: Riot wants to see the user flow (working site, prototype, mockup or deck). Personal keys are meant
  for small projects and for the proof of concept to present.

### Still to verify

- Numeric rate limits per key type (development, personal, production): shown in the dashboard after login.
- That `clash-v1` response fields (e.g. members' `position`, `role`) have not changed.

## Contract (checked against the portal's APIs page, 2026-11-29)

The contract lives in code:

- `packages/riot-types/src/*.ts`: DTOs for account-v1, summoner-v4, clash-v1, league-v4, champion-mastery-v4,
  match-v5, lol-status-v4 and spectator-v5, with the portal's descriptions as JSDoc and optional fields wherever the
  schema does not mark them as required.
- `packages/riot-api/src/endpoints.ts`: 25 endpoints with path, routing (`platform`/`regional`), valid hosts, path
  and query parameters, and response type. RSO endpoints (user token) and esports endpoints are excluded.
- Both are generated by `packages/riot-types/scripts/generate.py` (Python standard library only):
  `python3 packages/riot-types/scripts/generate.py openapi-3.0.0.json`.

The generated DTOs match the ones shown on the portal. Differences and details worth remembering:

- `SummonerDTO` no longer has `id` (summonerId) on the portal: the schema still lists it, the generator drops it.
- `clash-v1 TeamDto.captain` is still described as "Summoner ID of the team captain", while `players` only carry
  `puuid`. What it contains today needs checking with a real call.
- `clash-v1 PlayerDto.position`: `UNSELECTED`, `FILL`, `TOP`, `JUNGLE`, `MIDDLE`, `BOTTOM`, `UTILITY`;
  `role`: `CAPTAIN`, `MEMBER`.
- `match-v5 .../ids`: `count` from 0 to 100 (default 20); `startTime`/`endTime` in epoch seconds; timestamps exist
  only since June 16, 2021; `queue` and `type` (`ranked`, `normal`, `tourney`, `tutorial`) are combined with AND.
- `InfoDto.gameDuration`: seconds when `gameEndTimestamp` is present, milliseconds otherwise (matches before 11.20).
- `ParticipantDto`: the portal recommends `teamPosition` over `individualPosition`. It also carries
  `riotIdGameName`/`riotIdTagline`; `summonerName` and `summonerId` remain but are legacy.
- `league-v4 entries/by-puuid` returns a set of `LeagueEntryDTO` (one entry per queue).
- `champion-mastery-v4 .../top`: `count` defaults to 3.
- Error codes shared by all endpoints: 400, 401, 403, 404, 405, 415, 429, 500, 502, 503, 504.
