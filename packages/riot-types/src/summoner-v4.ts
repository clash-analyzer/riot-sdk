// File generato da packages/riot-types/scripts/generate.py. Non modificare a mano.
/** represents a summoner */
export interface SummonerDTO {
  /** ID of the summoner icon associated with the summoner. */
  profileIconId: number;
  /** Date summoner was last modified specified as epoch milliseconds. The following events will update this timestamp: profile icon change, playing the tutorial or advanced tutorial, finishing a game, summoner name change. */
  revisionDate: number;
  /** Encrypted PUUID. Exact length of 78 characters. */
  puuid: string;
  /** Summoner level associated with the summoner. */
  summonerLevel: number;
}
