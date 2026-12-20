import type {
  AccountV1,
  ChampionMasteryV4,
  ClashV1,
  LeagueV4,
  LolStatusV4,
  MatchV5,
  SummonerV4,
} from '@clashanalyzer/riot-types';
import { endpoints, type EndpointId } from './endpoints';
import { RiotApiError } from './errors';
import { RateLimiter } from './rate-limit';
import { resolveHost, type Region } from './regions';

export interface RiotClientConfig {
  /** `fetch` implementation. Defaults to the global `fetch`. */
  fetch?: typeof fetch;
  /** Default region (a platform such as `euw1`, or a regional host such as `europe`). */
  region?: Region;
  /** Retries after a 429, a 5xx or a network error. Default 3. */
  maxRetries?: number;
}

export interface RiotClientOptions {
  /** Riot API key, sent as `X-Riot-Token`. */
  apiKey: string;
  /** Optional settings. */
  config?: RiotClientConfig;
}

export interface CallOptions {
  /** Overrides the client's region for this call. */
  region?: Region;
  signal?: AbortSignal;
}

export interface MatchIdsQuery {
  startTime?: number;
  endTime?: number;
  queue?: number;
  type?: string;
  start?: number;
  count?: number;
}

type Query = Record<string, string | number | undefined>;

interface Core {
  apiKey: string;
  fetch: typeof fetch;
  maxRetries: number;
  limiter: RateLimiter;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request<T>(
  core: Core,
  id: EndpointId,
  defaultRegion: Region | undefined,
  opts: CallOptions | undefined,
  pathParams: Record<string, string | number>,
  query: Query = {},
): Promise<T> {
  const spec = endpoints[id];
  const region = opts?.region ?? defaultRegion;
  if (!region) {
    throw new RiotApiError(`${id}: no region. Pass { region } or use client.setRegion(region).`, {
      status: 0,
      endpoint: id,
    });
  }
  const host = resolveHost(spec.routing, spec.hosts, region);
  if (!host) {
    throw new RiotApiError(
      `${id}: region "${region}" is not valid here (${spec.routing} endpoint, hosts: ${spec.hosts.join(', ')}).`,
      { status: 0, endpoint: id },
    );
  }

  const path = spec.path.replace(/\{(\w+)\}/g, (_, name: string) =>
    encodeURIComponent(String(pathParams[name])),
  );
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) search.set(key, String(value));
  }
  const qs = search.size ? `?${search}` : '';
  const url = `https://${host}.api.riotgames.com${path}${qs}`;

  for (let attempt = 0; ; attempt++) {
    await core.limiter.acquire(host, id);
    let response: Response;
    try {
      response = await core.fetch(url, {
        headers: { 'X-Riot-Token': core.apiKey, Accept: 'application/json' },
        signal: opts?.signal,
      });
    } catch (cause) {
      if (opts?.signal?.aborted || attempt >= core.maxRetries) {
        throw new RiotApiError(`${id}: network error`, { status: 0, endpoint: id, url, cause });
      }
      await sleep(500 * 2 ** attempt);
      continue;
    }

    core.limiter.update(host, id, response.headers);
    if (response.ok) return (await response.json()) as T;

    const retryAfterHeader = response.headers.get('retry-after');
    const retryAfter = retryAfterHeader === null ? undefined : Number(retryAfterHeader);
    if (attempt < core.maxRetries) {
      if (response.status === 429) {
        const seconds = retryAfter !== undefined && Number.isFinite(retryAfter) ? retryAfter : 1;
        core.limiter.block(host, seconds);
        continue;
      }
      if (response.status >= 500) {
        await sleep(500 * 2 ** attempt);
        continue;
      }
    }

    const body: unknown = await response.json().catch(() => undefined);
    throw new RiotApiError(`${id}: HTTP ${response.status}`, {
      status: response.status,
      endpoint: id,
      url,
      retryAfter: retryAfter !== undefined && Number.isFinite(retryAfter) ? retryAfter : undefined,
      body,
    });
  }
}

export function createRiotClient(options: RiotClientOptions) {
  if (!options.apiKey) throw new Error('createRiotClient: apiKey is required');
  const core: Core = {
    apiKey: options.apiKey,
    fetch: options.config?.fetch ?? ((input, init) => globalThis.fetch(input, init)),
    maxRetries: options.config?.maxRetries ?? 3,
    limiter: new RateLimiter(),
  };
  return bind(core, options.config?.region);
}

function bind(core: Core, region: Region | undefined) {
  const get = <T>(
    id: EndpointId,
    opts: CallOptions | undefined,
    params: Record<string, string | number>,
    query?: Query,
  ) => request<T>(core, id, region, opts, params, query);

  return {
    /** The region this client is bound to, if any. */
    region,

    /**
     * Returns a client bound to `region`. It does not change this client, and shares its rate limiter,
     * so one API key is throttled as a whole.
     */
    setRegion(next: Region) {
      return bind(core, next);
    },

    account: {
      getByPuuid: (puuid: string, opts?: CallOptions) =>
        get<AccountV1.AccountDto>('account-v1.getByPuuid', opts, { puuid }),
      getByRiotId: (gameName: string, tagLine: string, opts?: CallOptions) =>
        get<AccountV1.AccountDto>('account-v1.getByRiotId', opts, { gameName, tagLine }),
    },

    summoner: {
      getByPuuid: (puuid: string, opts?: CallOptions) =>
        get<SummonerV4.SummonerDTO>('summoner-v4.getByPUUID', opts, { encryptedPUUID: puuid }),
    },

    clash: {
      /** The Clash registrations of a player (empty if none). */
      getPlayersByPuuid: (puuid: string, opts?: CallOptions) =>
        get<ClashV1.PlayerDto[]>('clash-v1.getPlayersByPUUID', opts, { puuid }),
      getTeam: (teamId: string, opts?: CallOptions) =>
        get<ClashV1.TeamDto>('clash-v1.getTeamById', opts, { teamId }),
      getTournaments: (opts?: CallOptions) =>
        get<ClashV1.TournamentDto[]>('clash-v1.getTournaments', opts, {}),
      getTournamentByTeam: (teamId: string, opts?: CallOptions) =>
        get<ClashV1.TournamentDto>('clash-v1.getTournamentByTeam', opts, { teamId }),
      getTournament: (tournamentId: number, opts?: CallOptions) =>
        get<ClashV1.TournamentDto>('clash-v1.getTournamentById', opts, { tournamentId }),
    },

    league: {
      getEntriesByPuuid: (puuid: string, opts?: CallOptions) =>
        get<LeagueV4.LeagueEntryDTO[]>('league-v4.getLeagueEntriesByPUUID', opts, {
          encryptedPUUID: puuid,
        }),
    },

    championMastery: {
      getAllByPuuid: (puuid: string, opts?: CallOptions) =>
        get<ChampionMasteryV4.ChampionMasteryDto[]>(
          'champion-mastery-v4.getAllChampionMasteriesByPUUID',
          opts,
          {
            encryptedPUUID: puuid,
          },
        ),
      getTopByPuuid: (puuid: string, query?: { count?: number }, opts?: CallOptions) =>
        get<ChampionMasteryV4.ChampionMasteryDto[]>(
          'champion-mastery-v4.getTopChampionMasteriesByPUUID',
          opts,
          { encryptedPUUID: puuid },
          query,
        ),
    },

    match: {
      getIdsByPuuid: (puuid: string, query?: MatchIdsQuery, opts?: CallOptions) =>
        get<string[]>('match-v5.getMatchIdsByPUUID', opts, { puuid }, query as Query | undefined),
      get: (matchId: string, opts?: CallOptions) =>
        get<MatchV5.MatchDto>('match-v5.getMatch', opts, { matchId }),
      getTimeline: (matchId: string, opts?: CallOptions) =>
        get<MatchV5.TimelineDto>('match-v5.getTimeline', opts, { matchId }),
    },

    status: {
      getPlatformData: (opts?: CallOptions) =>
        get<LolStatusV4.PlatformDataDto>('lol-status-v4.getPlatformData', opts, {}),
    },
  };
}

export type RiotClient = ReturnType<typeof createRiotClient>;
