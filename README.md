# riot-sdk

Unofficial TypeScript SDK for the Riot Games API, used by [ClashAnalyzer](https://github.com/clash-analyzer).

| Package                      | Contents                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `@clashanalyzer/riot-types`  | Riot API DTO types, generated from the community OpenAPI schema                |
| `@clashanalyzer/riot-static` | League of Legends static data (Data Dragon, Community Dragon)                  |
| `@clashanalyzer/riot-api`    | HTTP client: platform/regional routing, rate limiting, retries, optional cache |

Status: skeleton. Types and the endpoint map are in place; the client is not yet. API notes are in [`docs/riot-api.md`](docs/riot-api.md).

## Regenerating the types

```sh
curl -sLo openapi.json https://raw.githubusercontent.com/MingweiSamuel/riotapi-schema/gh-pages/openapi-3.0.0.json
python3 packages/riot-types/scripts/generate.py openapi.json
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests go to `develop`; releases are described in [RELEASING.md](RELEASING.md).

## License

MIT.

riot-sdk isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
