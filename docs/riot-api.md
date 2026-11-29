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

## Da verificare sul Developer Portal

- Limiti della chiave (development e production) e limiti per metodo.
- Procedura e requisiti per la production key.
- Che i campi di risposta di `clash-v1` (es. `position`, `role` dei membri) non siano cambiati.
