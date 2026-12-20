export interface DdragonChampion {
  /** Data Dragon id, used in image paths, e.g. "MonkeyKing". */
  id: string;
  /** Numeric champion id as a string, e.g. "62". */
  key: string;
  name: string;
  title: string;
  tags: string[];
  image: { full: string };
}

export interface DdragonItem {
  name: string;
  plaintext?: string;
  gold: { base: number; total: number; sell: number; purchasable: boolean };
  image: { full: string };
}

export interface DdragonSummonerSpell {
  id: string;
  key: string;
  name: string;
  description: string;
  image: { full: string };
}

export interface DdragonRune {
  id: number;
  key: string;
  name: string;
  icon: string;
}

export interface DdragonRuneStyle {
  id: number;
  key: string;
  name: string;
  icon: string;
  slots: { runes: DdragonRune[] }[];
}
