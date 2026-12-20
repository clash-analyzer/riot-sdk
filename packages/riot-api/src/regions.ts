/** Platform (game server) hosts. */
export const PLATFORMS = [
  'br1',
  'eun1',
  'euw1',
  'jp1',
  'kr',
  'la1',
  'la2',
  'me1',
  'na1',
  'oc1',
  'ru',
  'sg2',
  'tr1',
  'tw2',
  'vn2',
] as const;

/** Regional routing hosts. */
export const REGIONAL_HOSTS = ['americas', 'asia', 'europe', 'sea'] as const;

export type Platform = (typeof PLATFORMS)[number];
export type RegionalHost = (typeof REGIONAL_HOSTS)[number];
/** Anything the client accepts as a region: a platform (`euw1`) or a regional host (`europe`). */
export type Region = Platform | RegionalHost;

const PLATFORM_TO_REGIONAL: Record<Platform, RegionalHost> = {
  na1: 'americas',
  br1: 'americas',
  la1: 'americas',
  la2: 'americas',
  kr: 'asia',
  jp1: 'asia',
  euw1: 'europe',
  eun1: 'europe',
  tr1: 'europe',
  ru: 'europe',
  me1: 'europe',
  oc1: 'sea',
  sg2: 'sea',
  tw2: 'sea',
  vn2: 'sea',
};

export function isPlatform(region: string): region is Platform {
  return (PLATFORMS as readonly string[]).includes(region);
}

export function isRegionalHost(region: string): region is RegionalHost {
  return (REGIONAL_HOSTS as readonly string[]).includes(region);
}

/**
 * Picks the host an endpoint must be called on.
 *
 * - platform endpoints need a platform (`euw1`);
 * - regional endpoints accept a regional host or a platform, which is mapped to its regional host.
 *   Endpoints that do not serve `sea` (account-v1) get `asia` instead, as Riot documents.
 */
export function resolveHost(
  routing: 'platform' | 'regional',
  hosts: readonly string[],
  region: string,
): string | undefined {
  if (routing === 'platform') {
    return isPlatform(region) && hosts.includes(region) ? region : undefined;
  }
  const regional = isRegionalHost(region)
    ? region
    : isPlatform(region)
      ? PLATFORM_TO_REGIONAL[region]
      : undefined;
  if (!regional) return undefined;
  if (hosts.includes(regional)) return regional;
  if (regional === 'sea' && hosts.includes('asia')) return 'asia';
  return undefined;
}
