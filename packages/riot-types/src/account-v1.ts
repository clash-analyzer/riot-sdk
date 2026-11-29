// File generato da packages/riot-types/scripts/generate.py. Non modificare a mano.
export interface AccountDto {
  /** Encrypted PUUID. Exact length of 78 characters. */
  puuid: string;
  /** This field may be excluded from the response if the account doesn't have a gameName. */
  gameName?: string;
  /** This field may be excluded from the response if the account doesn't have a tagLine. */
  tagLine?: string;
}

/** Account region */
export interface AccountRegionDTO {
  /** Player Universal Unique Identifier. Exact length of 78 characters. (Encrypted) */
  puuid: string;
  /** Game to lookup active region */
  game: string;
  /** Player active region */
  region: string;
}

export interface ActiveShardDto {
  puuid: string;
  game: string;
  activeShard: string;
}
