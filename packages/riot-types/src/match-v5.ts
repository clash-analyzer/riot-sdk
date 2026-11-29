// File generato da packages/riot-types/scripts/generate.py. Non modificare a mano.
export interface ReplayDTO {
  /** Total of replay files */
  total: number;
  matchFileURLs: string[];
}

export interface MatchDto {
  /** Match metadata. */
  metadata: MetadataDto;
  /** Match info. */
  info: InfoDto;
}

export interface MetadataDto {
  /** Match data version. */
  dataVersion: string;
  /** Match id. */
  matchId: string;
  /** A list of participant PUUIDs. */
  participants: string[];
}

export interface InfoDto {
  /** Refer to indicate if the game ended in termination. */
  endOfGameResult?: string;
  /** Unix timestamp for when the game is created on the game server (i.e., the loading screen). */
  gameCreation: number;
  /** Prior to patch 11.20, this field returns the game length in milliseconds calculated from gameEndTimestamp - gameStartTimestamp. Post patch 11.20, this field returns the max timePlayed of any participant in the game in seconds, which makes the behavior of this field consistent with that of match-v4. The best way to handling the change in this field is to treat the value as milliseconds if the gameEndTimestamp field isn't in the response and to treat the value as seconds if gameEndTimestamp is in the response. */
  gameDuration: number;
  /** Unix timestamp for when match ends on the game server. This timestamp can occasionally be significantly longer than when the match "ends". The most reliable way of determining the timestamp for the end of the match would be to add the max time played of any participant to the gameStartTimestamp. This field was added to match-v5 in patch 11.20 on Oct 5th, 2021. */
  gameEndTimestamp?: number;
  gameId: number;
  /** Refer to the Game Constants documentation. */
  gameMode: string;
  gameName: string;
  /** Unix timestamp for when match starts on the game server. */
  gameStartTimestamp: number;
  gameType: string;
  /** The first two parts can be used to determine the patch a game was played on. */
  gameVersion: string;
  /** Refer to the Game Constants documentation. */
  mapId: number;
  participants: ParticipantDto[];
  /** Platform where the match was played. */
  platformId: string;
  /** Refer to the Game Constants documentation. */
  queueId: number;
  teams: TeamDto[];
  /** Tournament code used to generate the match. This field was added to match-v5 in patch 11.13 on June 23rd, 2021. */
  tournamentCode?: string;
  gameModeMutators?: string[];
}

export interface ParticipantDto {
  /** Yellow crossed swords */
  allInPings?: number;
  /** Green flag */
  assistMePings?: number;
  assists: number;
  baronKills: number;
  bountyLevel?: number;
  champExperience: number;
  champLevel: number;
  /** Prior to patch 11.4, on Feb 18th, 2021, this field returned invalid championIds. We recommend determining the champion based on the championName field for matches played prior to patch 11.4. */
  championId: number;
  championName: string;
  /** Blue generic ping (ALT+click) */
  commandPings?: number;
  /** This field is currently only utilized for Kayn's transformations. (Legal values: 0 - None, 1 - Slayer, 2 - Assassin) */
  championTransform: number;
  consumablesPurchased: number;
  challenges?: ChallengesDto;
  damageDealtToBuildings?: number;
  damageDealtToObjectives: number;
  damageDealtToTurrets: number;
  damageSelfMitigated: number;
  deaths: number;
  detectorWardsPlaced: number;
  doubleKills: number;
  dragonKills: number;
  eligibleForProgression?: boolean;
  /** Yellow questionmark */
  enemyMissingPings?: number;
  /** Red eyeball */
  enemyVisionPings?: number;
  firstBloodAssist: boolean;
  firstBloodKill: boolean;
  firstTowerAssist: boolean;
  firstTowerKill: boolean;
  /** This is an offshoot of the OneStone challenge. The code checks if a spell with the same instance ID does the final point of damage to at least 2 Champions. It doesn't matter if they're enemies, but you cannot hurt your friends. */
  gameEndedInEarlySurrender: boolean;
  gameEndedInSurrender: boolean;
  holdPings?: number;
  /** Yellow circle with horizontal line */
  getBackPings?: number;
  goldEarned: number;
  goldSpent: number;
  /** Both individualPosition and teamPosition are computed by the game server and are different versions of the most likely position played by a player. The individualPosition is the best guess for which position the player actually played in isolation of anything else. The teamPosition is the best guess for which position the player actually played if we add the constraint that each team must have one top player, one jungle, one middle, etc. Generally the recommendation is to use the teamPosition field over the individualPosition field. */
  individualPosition: string;
  inhibitorKills: number;
  inhibitorTakedowns?: number;
  inhibitorsLost?: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  itemsPurchased: number;
  killingSprees: number;
  kills: number;
  lane: string;
  largestCriticalStrike: number;
  largestKillingSpree: number;
  largestMultiKill: number;
  longestTimeSpentLiving: number;
  magicDamageDealt: number;
  magicDamageDealtToChampions: number;
  magicDamageTaken: number;
  missions?: MissionsDto;
  /** neutralMinionsKilled = mNeutralMinionsKilled, which is incremented on kills of kPet and kJungleMonster */
  neutralMinionsKilled: number;
  /** Green ward */
  needVisionPings?: number;
  nexusKills: number;
  nexusTakedowns?: number;
  nexusLost?: number;
  objectivesStolen: number;
  objectivesStolenAssists: number;
  /** Blue arrow pointing at ground */
  onMyWayPings?: number;
  participantId: number;
  playerScore0?: number;
  playerScore1?: number;
  playerScore2?: number;
  playerScore3?: number;
  playerScore4?: number;
  playerScore5?: number;
  playerScore6?: number;
  playerScore7?: number;
  playerScore8?: number;
  playerScore9?: number;
  playerScore10?: number;
  playerScore11?: number;
  pentaKills: number;
  perks: PerksDto;
  physicalDamageDealt: number;
  physicalDamageDealtToChampions: number;
  physicalDamageTaken: number;
  placement?: number;
  playerAugment1?: number;
  playerAugment2?: number;
  playerAugment3?: number;
  playerAugment4?: number;
  playerSubteamId?: number;
  /** Green minion */
  pushPings?: number;
  profileIcon: number;
  puuid: string;
  quadraKills: number;
  riotIdGameName?: string;
  riotIdTagline?: string;
  role: string;
  sightWardsBoughtInGame: number;
  spell1Casts: number;
  spell2Casts: number;
  spell3Casts: number;
  spell4Casts: number;
  subteamPlacement?: number;
  summoner1Casts: number;
  summoner1Id: number;
  summoner2Casts: number;
  summoner2Id: number;
  summonerId: string;
  summonerLevel: number;
  summonerName: string;
  teamEarlySurrendered: boolean;
  teamId: number;
  /** Both individualPosition and teamPosition are computed by the game server and are different versions of the most likely position played by a player. The individualPosition is the best guess for which position the player actually played in isolation of anything else. The teamPosition is the best guess for which position the player actually played if we add the constraint that each team must have one top player, one jungle, one middle, etc. Generally the recommendation is to use the teamPosition field over the individualPosition field. */
  teamPosition: string;
  timeCCingOthers: number;
  timePlayed: number;
  totalAllyJungleMinionsKilled?: number;
  totalDamageDealt: number;
  totalDamageDealtToChampions: number;
  totalDamageShieldedOnTeammates: number;
  totalDamageTaken: number;
  totalEnemyJungleMinionsKilled?: number;
  /** Whenever positive health is applied (which translates to all heals in the game but not things like regeneration), totalHeal is incremented by the amount of health received. This includes healing enemies, jungle monsters, yourself, etc */
  totalHeal: number;
  /** Whenever positive health is applied (which translates to all heals in the game but not things like regeneration), totalHealsOnTeammates is incremented by the amount of health received. This is post modified, so if you heal someone missing 5 health for 100 you will get +5 totalHealsOnTeammates */
  totalHealsOnTeammates: number;
  /** totalMillionsKilled = mMinionsKilled, which is only incremented on kills of kTeamMinion, kMeleeLaneMinion, kSuperLaneMinion, kRangedLaneMinion and kSiegeLaneMinion */
  totalMinionsKilled: number;
  totalTimeCCDealt: number;
  totalTimeSpentDead: number;
  totalUnitsHealed: number;
  tripleKills: number;
  trueDamageDealt: number;
  trueDamageDealtToChampions: number;
  trueDamageTaken: number;
  turretKills: number;
  turretTakedowns?: number;
  turretsLost?: number;
  unrealKills: number;
  visionScore: number;
  visionClearedPings?: number;
  visionWardsBoughtInGame: number;
  wardsKilled: number;
  wardsPlaced: number;
  win: boolean;
  baitPings?: number;
  /** https://github.com/RiotGames/developer-relations/issues/870 */
  dangerPings?: number;
  /** https://github.com/RiotGames/developer-relations/issues/814 */
  basicPings?: number;
  playerAugment5?: number;
  playerAugment6?: number;
  /** Deprecated, use `riotIdGameName`. This field name was briefly used instead of `riotIdGameName`, prior to patch 14.5. */
  riotIdName?: string;
  /** https://github.com/RiotGames/developer-relations/issues/814 */
  retreatPings?: number;
  championSkinId?: number;
  damageDealtToEpicMonsters?: number;
  roleBoundItem?: number;
  /** https://github.com/RiotGames/developer-relations/issues/754#issuecomment-3940157820 */
  PlayerBehavior?: ParticipantPlayerBehaviorDto;
  causedGameEndFromIGNBSurrender?: boolean;
  gameEndedInIGNBSurrender?: boolean;
  positionAssignedByMatchmaking?: string;
  selectedRolePreferences?: string;
  teamIGNBSurrendered?: boolean;
  wasPremadeWithIGNBGameEndCauser?: boolean;
  wasPremadeWithSevereTransgressor?: boolean;
  wasSevereTransgressor?: boolean;
}

/** Challenges DTO */
export interface ChallengesDto {
  "12AssistStreakCount"?: number;
  baronBuffGoldAdvantageOverThreshold?: number;
  controlWardTimeCoverageInRiverOrEnemyHalf?: number;
  earliestBaron?: number;
  earliestDragonTakedown?: number;
  earliestElderDragon?: number;
  earlyLaningPhaseGoldExpAdvantage?: number;
  fasterSupportQuestCompletion?: number;
  fastestLegendary?: number;
  hadAfkTeammate?: number;
  highestChampionDamage?: number;
  highestCrowdControlScore?: number;
  highestWardKills?: number;
  junglerKillsEarlyJungle?: number;
  killsOnLanersEarlyJungleAsJungler?: number;
  laningPhaseGoldExpAdvantage?: number;
  legendaryCount?: number;
  maxCsAdvantageOnLaneOpponent?: number;
  maxLevelLeadLaneOpponent?: number;
  mostWardsDestroyedOneSweeper?: number;
  mythicItemUsed?: number;
  playedChampSelectPosition?: number;
  soloTurretsLategame?: number;
  takedownsFirst25Minutes?: number;
  teleportTakedowns?: number;
  thirdInhibitorDestroyedTime?: number;
  threeWardsOneSweeperCount?: number;
  visionScoreAdvantageLaneOpponent?: number;
  InfernalScalePickup?: number;
  fistBumpParticipation?: number;
  voidMonsterKill?: number;
  abilityUses?: number;
  acesBefore15Minutes?: number;
  alliedJungleMonsterKills?: number;
  baronTakedowns?: number;
  blastConeOppositeOpponentCount?: number;
  bountyGold?: number;
  buffsStolen?: number;
  completeSupportQuestInTime?: number;
  controlWardsPlaced?: number;
  damagePerMinute?: number;
  damageTakenOnTeamPercentage?: number;
  dancedWithRiftHerald?: number;
  deathsByEnemyChamps?: number;
  dodgeSkillShotsSmallWindow?: number;
  doubleAces?: number;
  dragonTakedowns?: number;
  legendaryItemUsed?: number[];
  effectiveHealAndShielding?: number;
  elderDragonKillsWithOpposingSoul?: number;
  elderDragonMultikills?: number;
  enemyChampionImmobilizations?: number;
  enemyJungleMonsterKills?: number;
  epicMonsterKillsNearEnemyJungler?: number;
  epicMonsterKillsWithin30SecondsOfSpawn?: number;
  epicMonsterSteals?: number;
  epicMonsterStolenWithoutSmite?: number;
  firstTurretKilled?: number;
  firstTurretKilledTime?: number;
  flawlessAces?: number;
  fullTeamTakedown?: number;
  gameLength?: number;
  getTakedownsInAllLanesEarlyJungleAsLaner?: number;
  goldPerMinute?: number;
  hadOpenNexus?: number;
  immobilizeAndKillWithAlly?: number;
  initialBuffCount?: number;
  initialCrabCount?: number;
  jungleCsBefore10Minutes?: number;
  junglerTakedownsNearDamagedEpicMonster?: number;
  kda?: number;
  killAfterHiddenWithAlly?: number;
  killedChampTookFullTeamDamageSurvived?: number;
  killingSprees?: number;
  killParticipation?: number;
  killsNearEnemyTurret?: number;
  killsOnOtherLanesEarlyJungleAsLaner?: number;
  killsOnRecentlyHealedByAramPack?: number;
  killsUnderOwnTurret?: number;
  killsWithHelpFromEpicMonster?: number;
  knockEnemyIntoTeamAndKill?: number;
  kTurretsDestroyedBeforePlatesFall?: number;
  landSkillShotsEarlyGame?: number;
  laneMinionsFirst10Minutes?: number;
  lostAnInhibitor?: number;
  maxKillDeficit?: number;
  mejaisFullStackInTime?: number;
  moreEnemyJungleThanOpponent?: number;
  /** This is an offshoot of the OneStone challenge. The code checks if a spell with the same instance ID does the final point of damage to at least 2 Champions. It doesn't matter if they're enemies, but you cannot hurt your friends. */
  multiKillOneSpell?: number;
  multikills?: number;
  multikillsAfterAggressiveFlash?: number;
  multiTurretRiftHeraldCount?: number;
  outerTurretExecutesBefore10Minutes?: number;
  outnumberedKills?: number;
  outnumberedNexusKill?: number;
  perfectDragonSoulsTaken?: number;
  perfectGame?: number;
  pickKillWithAlly?: number;
  poroExplosions?: number;
  quickCleanse?: number;
  quickFirstTurret?: number;
  quickSoloKills?: number;
  riftHeraldTakedowns?: number;
  saveAllyFromDeath?: number;
  scuttleCrabKills?: number;
  shortestTimeToAceFromFirstTakedown?: number;
  skillshotsDodged?: number;
  skillshotsHit?: number;
  snowballsHit?: number;
  soloBaronKills?: number;
  SWARM_DefeatAatrox?: number;
  SWARM_DefeatBriar?: number;
  SWARM_DefeatMiniBosses?: number;
  SWARM_EvolveWeapon?: number;
  SWARM_Have3Passives?: number;
  SWARM_KillEnemy?: number;
  SWARM_PickupGold?: number;
  SWARM_ReachLevel50?: number;
  SWARM_Survive15Min?: number;
  SWARM_WinWith5EvolvedWeapons?: number;
  soloKills?: number;
  stealthWardsPlaced?: number;
  survivedSingleDigitHpCount?: number;
  survivedThreeImmobilizesInFight?: number;
  takedownOnFirstTurret?: number;
  takedowns?: number;
  takedownsAfterGainingLevelAdvantage?: number;
  takedownsBeforeJungleMinionSpawn?: number;
  takedownsFirstXMinutes?: number;
  takedownsInAlcove?: number;
  takedownsInEnemyFountain?: number;
  teamBaronKills?: number;
  teamDamagePercentage?: number;
  teamElderDragonKills?: number;
  teamRiftHeraldKills?: number;
  tookLargeDamageSurvived?: number;
  turretPlatesTaken?: number;
  /** Any player who damages a tower that is destroyed within 30 seconds of a Rift Herald charge will receive credit. A player who does not damage the tower will not receive credit. */
  turretsTakenWithRiftHerald?: number;
  turretTakedowns?: number;
  twentyMinionsIn3SecondsCount?: number;
  twoWardsOneSweeperCount?: number;
  unseenRecalls?: number;
  visionScorePerMinute?: number;
  wardsGuarded?: number;
  wardTakedowns?: number;
  wardTakedownsBefore20M?: number;
  HealFromMapSources?: number;
}

/** Missions DTO */
export interface MissionsDto {
  playerScore0?: number;
  playerScore1?: number;
  playerScore2?: number;
  playerScore3?: number;
  playerScore4?: number;
  playerScore5?: number;
  playerScore6?: number;
  playerScore7?: number;
  playerScore8?: number;
  playerScore9?: number;
  playerScore10?: number;
  playerScore11?: number;
}

export interface PerksDto {
  statPerks: PerkStatsDto;
  styles: PerkStyleDto[];
}

export interface PerkStatsDto {
  defense: number;
  flex: number;
  offense: number;
}

export interface PerkStyleDto {
  description: string;
  selections: PerkStyleSelectionDto[];
  style: number;
}

export interface PerkStyleSelectionDto {
  perk: number;
  var1: number;
  var2: number;
  var3: number;
}

export interface TeamDto {
  bans: BanDto[];
  objectives: ObjectivesDto;
  teamId: number;
  win: boolean;
  feats?: FeatsDto;
}

export interface BanDto {
  championId: number;
  pickTurn: number;
}

export interface ObjectivesDto {
  baron: ObjectiveDto;
  champion: ObjectiveDto;
  dragon: ObjectiveDto;
  horde?: ObjectiveDto;
  inhibitor: ObjectiveDto;
  riftHerald: ObjectiveDto;
  tower: ObjectiveDto;
  atakhan?: ObjectiveDto;
}

export interface ObjectiveDto {
  first: boolean;
  kills: number;
}

export interface TimelineDto {
  /** Match metadata. */
  metadata: MetadataTimeLineDto;
  /** Match info. */
  info: InfoTimeLineDto;
}

export interface MetadataTimeLineDto {
  /** Match data version. */
  dataVersion: string;
  /** Match id. */
  matchId: string;
  /** A list of participant PUUIDs. */
  participants: string[];
}

export interface InfoTimeLineDto {
  /** Refer to indicate if the game ended in termination. */
  endOfGameResult?: string;
  frameInterval: number;
  gameId?: number;
  participants?: ParticipantTimeLineDto[];
  frames: FramesTimeLineDto[];
}

export interface ParticipantTimeLineDto {
  participantId: number;
  puuid: string;
}

export interface FramesTimeLineDto {
  events: EventsTimeLineDto[];
  participantFrames?: Record<string, ParticipantFrameDto>;
  timestamp: number;
}

export interface EventsTimeLineDto {
  timestamp: number;
  realTimestamp?: number;
  type: string;
  itemId?: number;
  participantId?: number;
  levelUpType?: string;
  skillSlot?: number;
  creatorId?: number;
  wardType?: string;
  level?: number;
  assistingParticipantIds?: number[];
  bounty?: number;
  killStreakLength?: number;
  killerId?: number;
  position?: PositionDto;
  victimDamageDealt?: MatchTimelineVictimDamage[];
  victimDamageReceived?: MatchTimelineVictimDamage[];
  victimId?: number;
  killType?: string;
  laneType?: string;
  teamId?: number;
  multiKillLength?: number;
  killerTeamId?: number;
  monsterType?: string;
  monsterSubType?: string;
  buildingType?: string;
  towerType?: string;
  afterId?: number;
  beforeId?: number;
  goldGain?: number;
  gameId?: number;
  winningTeam?: number;
  transformType?: string;
  name?: string;
  shutdownBounty?: number;
  actualStartTime?: number;
  featType?: number;
  featValue?: number;
  victimTeamfightDamageDealt?: MatchTimelineVictimDamage[];
  victimTeamfightDamageReceived?: MatchTimelineVictimDamage[];
}

export interface ParticipantFramesDto {
  /** Key value mapping for each participant */
  "1-9": ParticipantFrameDto;
}

export interface ParticipantFrameDto {
  championStats: ChampionStatsDto;
  currentGold: number;
  damageStats: DamageStatsDto;
  goldPerSecond: number;
  jungleMinionsKilled: number;
  level: number;
  minionsKilled: number;
  participantId: number;
  position: PositionDto;
  timeEnemySpentControlled: number;
  totalGold: number;
  xp: number;
}

export interface ChampionStatsDto {
  abilityHaste?: number;
  abilityPower: number;
  armor: number;
  armorPen: number;
  armorPenPercent: number;
  attackDamage: number;
  attackSpeed: number;
  bonusArmorPenPercent: number;
  bonusMagicPenPercent: number;
  ccReduction: number;
  cooldownReduction: number;
  health: number;
  healthMax: number;
  healthRegen: number;
  lifesteal: number;
  magicPen: number;
  magicPenPercent: number;
  magicResist: number;
  movementSpeed: number;
  omnivamp?: number;
  physicalVamp?: number;
  power: number;
  powerMax: number;
  powerRegen: number;
  spellVamp: number;
}

export interface DamageStatsDto {
  magicDamageDone: number;
  magicDamageDoneToChampions: number;
  magicDamageTaken: number;
  physicalDamageDone: number;
  physicalDamageDoneToChampions: number;
  physicalDamageTaken: number;
  totalDamageDone: number;
  totalDamageDoneToChampions: number;
  totalDamageTaken: number;
  trueDamageDone: number;
  trueDamageDoneToChampions: number;
  trueDamageTaken: number;
}

export interface PositionDto {
  x: number;
  y: number;
}

export interface ParticipantPlayerBehaviorDto {
  PlayerBehavior_IsHeroInCombat?: number;
}

export interface FeatsDto {
  EPIC_MONSTER_KILL?: FeatDto;
  FIRST_BLOOD?: FeatDto;
  FIRST_TURRET?: FeatDto;
}

export interface MatchTimelineVictimDamage {
  basic: boolean;
  magicDamage: number;
  name: string;
  participantId: number;
  physicalDamage: number;
  spellName: string;
  spellSlot: number;
  trueDamage: number;
  type: string;
}

export interface FeatDto {
  featState?: number;
}
