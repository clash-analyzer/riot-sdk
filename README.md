# riot-sdk

SDK TypeScript non ufficiale per le API di Riot Games, usato da [ClashAnalyzer](https://github.com/clash-analyzer).

| Pacchetto | Contenuto |
|---|---|
| `@clashanalyzer/riot-types` | Tipi dei DTO delle API Riot, generati dallo schema OpenAPI della community |
| `@clashanalyzer/riot-static` | Dati statici di League of Legends (Data Dragon, Community Dragon) |
| `@clashanalyzer/riot-api` | Client HTTP: routing platform/regional, rate limit, retry, cache opzionale |

Stato: scheletro. I tipi e la mappa degli endpoint ci sono, il client no. Note sulle API in [`docs/riot-api.md`](docs/riot-api.md).

## Rigenerare i tipi

```sh
curl -sLo openapi.json https://raw.githubusercontent.com/MingweiSamuel/riotapi-schema/gh-pages/openapi-3.0.0.json
python3 packages/riot-types/scripts/generate.py openapi.json
```

## Licenza

MIT.

riot-sdk isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
