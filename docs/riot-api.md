# API Riot: endpoint che servono a ClashAnalyzer

Fonte: schema OpenAPI della community, [MingweiSamuel/riotapi-schema](https://github.com/MingweiSamuel/riotapi-schema)
(`openapi-3.0.0.json`, branch `gh-pages`, letto il 2026-11-29). Va confrontato con il Riot Developer Portal.

## Routing

Base URL: `https://{host}.api.riotgames.com`.

- **Platform** (server di gioco): `br1`, `eun1`, `euw1`, `jp1`, `kr`, `la1`, `la2`, `me1`, `na1`, `oc1`, `ru`, `sg2`, `tr1`, `tw2`, `vn2`.
- **Regional**: `americas`, `asia`, `europe`, `sea`.

Lo schema indica per ogni endpoint quale tipo serve (`x-route-enum`: `platform` o `regional`) e quali host sono validi (`x-platforms-available`). Il client può usarli per scegliere l'host da solo.

## Endpoint usati

| API | Endpoint | Routing | Uso |
|---|---|---|---|
| account-v1 | `GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}` | regional (americas, asia, europe) | Riot ID → PUUID |
| account-v1 | `GET /riot/account/v1/accounts/by-puuid/{puuid}` | regional | PUUID → Riot ID |
| summoner-v4 | `GET /lol/summoner/v4/summoners/by-puuid/{encryptedPUUID}` | platform | livello, icona |
| clash-v1 | `GET /lol/clash/v1/players/by-puuid/{puuid}` | platform | team Clash del giocatore |
| clash-v1 | `GET /lol/clash/v1/teams/{teamId}` | platform | membri e ruoli del team |
| clash-v1 | `GET /lol/clash/v1/tournaments` | platform | prossimi tornei |
| clash-v1 | `GET /lol/clash/v1/tournaments/by-team/{teamId}` | platform | torneo del team |
| league-v4 | `GET /lol/league/v4/entries/by-puuid/{encryptedPUUID}` | platform | rank |
| champion-mastery-v4 | `GET /lol/champion-mastery/v4/champion-masteries/by-puuid/{encryptedPUUID}/top` | platform | campioni principali |
| match-v5 | `GET /lol/match/v5/matches/by-puuid/{puuid}/ids` | regional (americas, asia, europe, sea) | lista match; filtri `queue`, `type`, `startTime`, `endTime`, `start`, `count` |
| match-v5 | `GET /lol/match/v5/matches/{matchId}` | regional | dettaglio match |
| match-v5 | `GET /lol/match/v5/matches/{matchId}/timeline` | regional | timeline (analisi early game) |
| lol-status-v4 | `GET /lol/status/v4/platform-data` | platform | stato server |

## Cosa cambia rispetto al vecchio codice (`backup/server`)

| Vecchio | Oggi |
|---|---|
| `summoner/v4/summoners/by-name/{name}` | non esiste più: `account-v1` by-riot-id |
| `summoner/v4/summoners/{encryptedSummonerId}` | solo `by-puuid` |
| `league/v4/entries/by-summoner/{id}` | `league/v4/entries/by-puuid/{puuid}` |
| `champion-mastery/v4/.../by-summoner/{id}` | `.../by-puuid/{puuid}` |
| `clash/v1/players/by-summoner/{id}` | `clash/v1/players/by-puuid/{puuid}` |
| mappa platform → regional scritta a mano (`getContinentByRegion`) | da `x-platforms-available` dello schema |

## Dal Developer Portal (letto il 2026-11-29, pagina docs/lol)

### Lo swagger del portale

Lo swagger citato nel portale è quello della **Game Client API** (Live Client Data API), servita in locale dal client di gioco
durante una partita: `https://127.0.0.1:2999/swagger/v3/openapi.json`. Non descrive le API web (`*.api.riotgames.com`).
Per le API web Riot non pubblica uno schema ufficiale: lo schema della community qui sopra resta la fonte per generare i tipi.

### Riot ID

- Dal 20 novembre 2023 il Riot ID (`gameName#tagLine`) è l'identificativo ufficiale; i form "Region + Name" vanno adattati.
- `summoner/v4/summoners/by-name` è deprecato e sarà rimosso (nello schema attuale non compare più).
- Raccomandato usare gli endpoint PUUID dove esistono.

### Routing

Il portale elenca anche `PH2` e `TH2` tra le platform e non `ME1`; lo schema ha `me1` e non ha `ph2`/`th2`.
Il portale sembra meno aggiornato: per il client usare lo schema, ma verificare.

### Data Dragon (per `riot-static`)

- Versioni: `https://ddragon.leagueoflegends.com/api/versions.json` (usare sempre la build più recente di una patch).
- Versione per regione: `https://ddragon.leagueoflegends.com/realms/{region}.json`.
- Dati: `https://ddragon.leagueoflegends.com/cdn/{version}/data/{lang}/champion.json` ecc.; archivio completo `dragontail-{version}.tgz`.
- Aggiornato a mano da Riot dopo ogni patch, quindi a volte in ritardo.
- Costanti di gioco dal portale: `seasons.json`, `queues.json`, `maps.json`, `gameModes.json`, `gameTypes.json`.

### Policy rilevanti per ClashAnalyzer

- Disclaimer obbligatorio, ben visibile: "[Product] is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc".
- Prodotto da **registrare** sul portale; per monetizzare serve stato Approved/Acknowledged e un livello gratuito (le pubblicità sono ammesse).
- La chiave non va inclusa nel codice; una production key per prodotto.
- Game integrity: evidenziare decisioni con più scelte va bene, **dettare** le decisioni no. Niente calcolatori MMR/ELO.
  Non identificare o analizzare giocatori nascosti dal gioco.
- Casi non approvati: info di sessione di gioco prima sconosciute al giocatore; app che dettano le scelte; storico delle custom
  pubblico senza opt-in.
- Production key: Riot vuole vedere il flusso utente (sito funzionante, prototipo, mockup o deck). Le personal key servono
  per progetti piccoli e per il proof of concept da presentare.

### Ancora da verificare

- Limiti numerici della chiave (development, personal, production): si vedono nella dashboard dopo il login.
- Che i campi di risposta di `clash-v1` (es. `position`, `role` dei membri) non siano cambiati.

## Contratto (verificato sul portale, pagina APIs, 2026-11-29)

Il contratto vive nel codice:

- `packages/riot-types/src/*.ts`: i DTO di account-v1, summoner-v4, clash-v1, league-v4, champion-mastery-v4,
  match-v5, lol-status-v4, spectator-v5, con le descrizioni del portale come JSDoc e i campi opzionali dove lo schema
  non li dà come obbligatori.
- `packages/riot-api/src/endpoints.ts`: 25 endpoint con path, routing (`platform`/`regional`), host validi, parametri
  di path e query, tipo di risposta. Esclusi gli endpoint RSO (token dell'utente) e quelli esports.
- Entrambi generati da `packages/riot-types/scripts/generate.py` (solo libreria standard di Python):
  `python3 packages/riot-types/scripts/generate.py openapi-3.0.0.json`.

Ho confrontato i DTO generati con quelli mostrati dal portale: combaciano. Differenze e dettagli da ricordare:

- `SummonerDTO` sul portale non ha più `id` (summonerId): lo schema lo riporta ancora, il generatore lo toglie.
- `clash-v1 TeamDto.captain` è ancora descritto come "Summoner ID of the team captain", mentre i `players` hanno solo
  `puuid`. Da verificare con una chiamata reale cosa contiene oggi.
- `clash-v1 PlayerDto.position`: `UNSELECTED`, `FILL`, `TOP`, `JUNGLE`, `MIDDLE`, `BOTTOM`, `UTILITY`;
  `role`: `CAPTAIN`, `MEMBER`.
- `match-v5 .../ids`: `count` da 0 a 100 (default 20); `startTime`/`endTime` in secondi epoch; i timestamp esistono
  solo dal 16 giugno 2021; `queue` e `type` (`ranked`, `normal`, `tourney`, `tutorial`) si combinano in AND.
- `InfoDto.gameDuration`: in secondi se c'è `gameEndTimestamp`, altrimenti in millisecondi (partite prima della 11.20).
- `ParticipantDto`: il portale consiglia `teamPosition` rispetto a `individualPosition`. Contiene anche
  `riotIdGameName`/`riotIdTagline`; `summonerName` e `summonerId` restano ma sono legacy.
- `league-v4 entries/by-puuid` restituisce un insieme di `LeagueEntryDTO` (una voce per coda).
- `champion-mastery-v4 .../top`: `count` di default 3.
- Codici di errore comuni a tutti: 400, 401, 403, 404, 405, 415, 429, 500, 502, 503, 504.
