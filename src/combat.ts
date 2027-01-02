import { loadedManuals, manualCapacity } from './manualLoadout.ts'
import { hasPost, packedLetter, WindLetter } from './aeriePost.ts'
import { lift, readyToFly, SKY_TICKS, SKY_WAIT } from './aerie.ts'
import { tightVolley } from './volleyImpact.ts'
import { WaveDirector } from './waveDirector.ts'
import { afterWarden } from './afterWardens.ts'
import { rankAngle, rankBearing, rankTrail, voyageBody, voyageRank, voyageWatch } from './voyageRanks.ts'
import { Sounding } from './voyageWork.ts'
import { taught } from './crewLessons.ts'
import { carried, voyageIndex } from './voyage.ts'
import type { Station } from './farStations.ts'
import { echoes, fusionReady, isManual, schools, type Disciplines, type Echo } from './discipline.ts'
import { WeaponStudy, targetBonus, type Abilities } from './disciplineBattle.ts'
import { countHeadHit, countHunt, emptyHunt, creditedToWeapon } from './huntLedger.ts'
import { EXPEDITION_PERKS, heartRate, magnetReach, magnetTicks, magnetWave, perkMetric, perkRate } from './expeditionPerks.ts'
import { tepeMove, tepeSpace } from './tepePlan.ts'
import { chamberPercent, hardDamage, hardPace, eclipseDamage, eclipsePace, pulseDamage, type Campaign, type CampaignHero } from './campaign.ts'
import { DUEL_STOCK, HearthWard, HitBack, WARD_REDUCTION } from './hearthWard.ts'
import { Shafts } from './shafts.ts'
import { Burrow, denizens, type Denizen } from './burrow.ts'
import {
  OMENS, OmenState, type Omen, isOmen, markTicks, shellNeed, sparkNeed, sparkGain, sparkHaste,
  gustWait, omenMetric, omenDetails,
} from './omenCards.ts'
import {
  hawkBonus, isCharm, isFieldRite, drum, leaves, moonTargets, night, riteFacts, charmMetric, charmFacts,
  windRating, windBurst, windTicks, windCharge, coinLuck, coinTicks, coinCrit, ironHP, ironThreshold, ironResist,
  type FieldRite,
} from './fieldTalismans.ts'
import { aimArcana, arcaneFacts, arcaneStats, isArcanum, learnedCards, type Arcanum } from './arcana.ts'
import {
  trialArm, trialSpecs, trialManuals, trialPowers, trialElements, trialSpecials, trialSpecial, trialVolley,
  saltFlight, coalFlight, trialTicks, isTrialManual, isTrialPower, isTrialTerrain, type TrialManual, type TrialPower,
} from './trialArms.ts'
import { armElements, armTicks, fieldArms, isFieldArm, isFieldTerrain, openArms, type FieldArm } from './fieldArms.ts'
import { FieldStrikes } from './fieldStrikes.ts'
import { castTrial } from './trialPowers.ts'
import { isTerrainPower, TerrainPowers } from './terrainPowers.ts'
import { fieldWeaponCards, fieldSpecs, fieldSpecials, fieldVolley, fieldSpecial, isFieldWeapon, isArchery, arrowName, type FieldWeapon } from './fieldWeapons.ts'
import { JUMP_CARRY, JUMP_METRES, canJump, roundJumps } from './electric.ts'
import { MAX_PASSES, isBullet, pierceBonus, remainingEnergy } from './penetration.ts'
import { spellPicks, perfectCast, spellTargets, spellCooldown, type SpellId } from './spells.ts'
import { deliveryEdge, edgeSite, kneeDepth, kneeWidth, lowReach, type Edge } from './edgeContact.ts'
import { Responses, Tissue, horned, sectionOf, localPoint, meteorContact, affinityOf, type Affinity, type Section, type Bleeding } from './anatomy.ts'
import { bleed, drainBleed, drench, brand, thread, heart, rime, pearl, curse, frostTime, isRelicArt } from './relicArts.ts'
import { WoundTrack, armRemaining, followUp } from './woundTrack.ts'
import { GoldFlight } from './goldFlight.ts'
import { RETURN_RELAY_KILLS, SEAL_KILLS, SEAL_SECONDS } from './seals.ts'
import { FireWatch } from './fireWatch.ts'
import { value, metres, seconds, powerMetric, meteorRadius, vitalGain } from './cardMetrics.ts'
import { fieldEffect, fieldOptions, trainedGrade, type SlotTraining } from './fieldPaths.ts'
import { rewardPaths, pathAllowed } from './pathPreferences.ts'
import { isWeaver, legSpeed, legStrike } from './weaverDamage.ts'
import { rearThreat, sniff, fetchDrop, jointTarget, fellDamage, leadRange, laneForce, wingDelay, wingRecovery } from './packTactics.ts'
import { LiveSlots } from './liveSlots.ts'
import {
  stationStats,
  settleTicks,
  recoveryRate,
  lensTime,
  swordCadence,
  callRate,
  plateDamage,
  stoneHit,
  scatterAngle,
  type StationRanks,
} from './stationRanks.ts'
import {
  describeAttack,
  lastAttack,
  meleeWarning,
  rushWarning,
  swipeWarning,
  type LessonAttack,
} from './lessonAttack.ts'
import { attackSide, guardDamageScale, GUARD_TIME, MIRROR_GUARD_TIME, type GuardTrace } from './guardTrace.ts'
import {
  actionCards,
  actionMetric,
  openCards as fieldStarters,
  earnedCards as fieldRewards,
  fieldActions,
  isAction,
  cooldown,
  Footprints,
  flash,
  flashRadius,
  traceGuard,
  forkRadius,
  forkHit,
  type FieldAction,
} from './fieldActions.ts'
import {
  Weaver,
  reflect,
  pinTogether,
  bankDamage,
  recallDamage,
  wireDamage,
  wireTime,
  beamRange,
  spearTime,
  type Point,
} from './solar.ts'
import type { Patterns } from './patterns.ts'
import { fan, type Die } from './choke.ts'
import { Prestige, vaultSites, type PrestigeEvent } from './vaults.ts'
import { Passage, seals, trailGuardTicks } from './paths.ts'
import {
  bodyKey,
  sharedLimit,
  lineDistance,
  formFor,
  validAllocation,
  type Allocation,
  tuneRank,
} from './forms.ts'
import { WardenFinale, wardenRite } from './wardenFinale.ts'
import { ETCH, etchEffect, openingRank, discoveryRank } from './etching.ts'
import { RingDuel } from './ringbreaker.ts'
import type { Attuned } from './coffer.ts'
import { STAGES, THREAT_MAX, threatCouplings, threatDamage, threatGrade, threatHealth, threatPay } from './threat.ts'
import { CALLING, CALLING_LEVEL, callingCards, callingOf, offerCallings, type CallingId } from './callings.ts'
import { Companion, type Pack } from './companion.ts'
import { CHEST_WEAR, fieldWear, HORN, HUSK, REFUSAL, SET_IDS, WEAR, type SetId } from './sets.ts'
import { chestEgg, eggExchange, petMight, PETS, type PetBuild } from './pets.ts'
import { FEATS, playFeat, quietFeat, aimCall, STONE_RING, type FeatId, type FeatRun, type FeatTools } from './feats.ts'
import {
  gradeOdds,
  GRADE_BENEFITS,
  POWER_QUALITY,
  GRADES,
  rollGrade,
  SLOT_CAPS,
  SLOT_CARDS,
  STRENGTH,
  worth,
  type Grade,
  type SlotKind,
} from './deal.ts'
import {
  BREEDS,
  FLIGHT,
  LOCK,
  HOST_STAGE,
  SPECIES,
  STANDOFF,
  guiseOf,
  guises,
  nextBreed,
  LANDING_RING,
  strikes,
  type Breed,
  type Strike,
} from './bestiary.ts'
import { skyDamage, skyWait, orbitRadius, grains, beeTime, beeRange, grainReach, Sky, type SkyId } from './eclipse.ts'
import { fused, unisons, combinedAuto } from './mastery.ts'
import { claw, inClaw } from './hunt.ts'
import { beginCut, CUT_REST, holdsCut, insideCut, packTurn } from './sentryCuts.ts'
import { AutoRelics, isAutoRelic } from './autoRelics.ts'
import {
  Arsenal,
  DEEDS,
  SEALED,
  SEALED_MANUALS,
  SEALED_PASSIVES,
  SEALED_POWERS,
  WILD_POWERS,
  emptyTally,
  isSealed,
  reached,
  type Deed,
  type Ground,
  type SealedPower,
  type Tally,
  type TallyId,
} from './arsenal.ts'
import { BUGS, Flies, type Bug, type Hive } from './flies.ts'
import { ahead, Host, type Cue, type Gesture, type Hall } from './host.ts'
import { cacheStock, chestCoins, FieldYield } from './fieldYield.ts'
import { carries, isGood, pieces, type Good } from './goods.ts'
import { chargeShrine, type Shrine } from './shrines.ts'
import { vessels, blessings, timed, SHATTER, type Vessel } from './urns.ts'
import {
  CACHE_REACH,
  CACHE_TICKS,
  FIELD_PARTS,
  fieldPart,
  PART_NAMES,
  type Egg,
  FIND_GRADES,
  IMPALE_SPEED,
  SCARAB,
  ROCKFALL,
  TRAP,
  bloomElement,
  furnish,
  stream,
  cacheGrade as cacheGradeOf,
  type Cache,
  type Find,
  type Spoils,
  type Trap,
} from './spoils.ts'
import {
  MAX_RANK,
  powerWeight,
  passiveWeight,
  manualGrowth,
  pathsFor,
  sideLimit,
  sidePercent,
  type PathId,
  type PathOption,
} from './refinement.ts'
import {
  RAIDERS, RAIDER_FIRST, RAIDER_GAP, THORN_HEIGHT, THORN_SPEED, fieldSpec, needleLanes, raiderAt,
  type Raider, type NeedleLane,
} from './raiders.ts'
import { CAPTAIN, captainCast, captainHit, isCaptain, pickCaptain, type Captain, type CaptainCast } from './captains.ts'
import {
  ALTAR,
  CHAMPION,
  CHEST_GIFTS,
  minimumGifts,
  CHEST_REACH,
  CHEST_TICKS,
  chestGrade,
  HUNTER_CHEST,
  layLights,
  MOST_CHESTS,
  pickTemper,
  temperOfFoe,
  TRIAL_IDS,
  trialFloor,
  kindleTwin, outsideFlame, riteKill, trialSite,
  TRIALS,
  type Altar,
  type ChestSource,
  type Gift,
  type Haul,
  type TemperId,
  type Trial,
  type WarChest,
} from './champions.ts'
import { lockStart, lockEnd, bonusDamage, shotImpulse } from './chamber.ts'
import { altitude, batHeight, dive, diveSpeed } from './shrike.ts'
import { cyberStats, type CircuitRanks } from './clinic.ts'
import { handling, runSpeed, temper, type Handling } from './handling.ts'
import { convergenceRadius, maceForce, Warden, wardenBoltRadius, wardenHints, wardenNames, wardenReach, type Volley } from './wardens.ts'
import { SwordInput, type Cut } from './techniques.ts'
import { MIN_SWORD_TICKS, SWORD_GRACE, SWORD_POWER, SWORD_TICKS, swordBeats, swordChainLength, swordPeriod, swordSide, swordTicks, swordTransfer } from './swordChain.ts'
import {
  BLADE_STEP,
  REAP_REST,
  REAP_TICKS,
  bladeCount,
  bladePassed,
  reapPassed,
  reapProgress,
  type Blades,
  type Scythe,
} from './steel.ts'
export const CAMPAIGN_RADIUS = 39
export const isSolar = (id: string): id is 'sunspike' | 'foldbow' | 'glassgun' =>
  id === 'sunspike' || id === 'foldbow' || id === 'glassgun'
export type WeaponId =
  | TrialManual
  | FieldWeapon
  | 'flame'
  | 'nailer'
  | 'mortar'
  | 'lantern'
  | 'censer'
  | 'sunspike'
  | 'foldbow'
  | 'glassgun'
  | 'harpoon'
  | 'viper'
  | 'shard'
  | 'sun'
  | 'storm'
  | 'katana'
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'machineGun'
  | 'rifle'
  | 'rocket'
  | 'prism'
  | 'frost'
export type ElementId = 'physical' | 'fire' | 'ice' | 'poison' | 'electric'
export type AmmoId = 'standard' | 'hollow' | 'dumdum' | 'armor' | ElementId
/** Fixed weapon elements cannot be overridden by a rune, ammunition or Electric Rounds. */
export function intrinsicFor(id: WeaponId): ElementId | undefined {
  if (isTrialManual(id)) return trialElements[id]
  if (id === 'viper' || id === 'mortar' || id === 'needler') return 'poison'
  if (id === 'arcfork') return 'electric'
  if (id === 'flaregun' || id === 'sunjaw') return 'fire'
  if (id === 'slugger') return 'ice'
  if (id === 'flame' || id === 'censer' || id === 'sun' || id === 'sunspike') return 'fire'
  if (id === 'shard' || id === 'frost') return 'ice'
  if (id === 'glassgun' || id === 'prism' || id === 'storm') return 'electric'
}

export type SurvivorPowerId =
  | FieldArm
  | TrialPower
  | 'sunwheel' | 'bonefan' | 'frostchain' | 'scarab' | 'prismray'
  | 'bramble' | 'geyser' | 'sundial' | 'mire' | 'avalanche'
  | 'ravens'
  | 'hands'
  | 'totem'
  | 'hexes'
  | 'bell'
  | 'aura'
  | 'meteor'
  | 'waterfall'
  | 'lightning'
  | 'rift'
  | 'nova'
  | 'quake'
  | 'pyre'
  | 'orbit'
  | 'blades'
  | 'lodestar'
  | 'sunbee'
  | 'sandclock'
  | 'scythe'
export type PowerEffectId = SurvivorPowerId | 'shock'
type CardRarity = Grade
export type RunStatus = 'active' | 'surge' | 'cards' | 'chest' | 'dead' | 'victory'
export const volleyOffset = (index: number, count: number) => (index - (count - 1) / 2) * 0.19
export type EnemyKind = 'ram' | 'seer' | 'grunt' | 'shooter' | 'brute' | 'boss' | 'wing'
export type HitZone = 'head' | 'core' | 'arm' | 'leg'
export type EventType =
  /** Something the host of Blåkulla does. `source` says what. */
  | 'embers'
  | 'host'
  | 'attack'
  | 'drawBow'
  | 'pet'
  /** What a full set of clothing does: the horn, the husk, the refusal. */
  | 'garb'
  | 'hit'
  | 'kill'
  | 'hurt'
  | 'parry'
  | 'dash'
  | 'evade'
  | 'explosion'
  | 'reload'
  | 'loaded'
  | 'pickup'
  | 'objective'
  | 'telegraph'
  | 'checkpoint'
  | 'phase'
  | 'special'
  | 'power'
  | 'action-miss'
  | 'charge'
  | 'surge'
  | 'rupture'
  | 'warning'
  | 'depth'
  | 'rune'
  | 'sever'
  | 'sidestep'
  | 'feat'
  | 'spirit'
  | 'unsealed'
  | 'magnet'
  | 'nails'
  | 'splinter'

export interface InputFrame {
  finish?: boolean
  /** One fresh down event from a displayed prompt. Held controls use finish. */
  finishTap?: boolean
  working?: boolean
  moveX: number
  moveY: number
  aimX: number
  aimY: number
  attack: boolean
  dash?: boolean
  dashX?: number
  dashY?: number
  dashPower?: number
  block?: boolean
  special?: boolean
  specialX?: number
  specialY?: number
  releaseAim?: boolean
  reload?: boolean
  swap?: boolean
  interact?: boolean
  /** Let the rite of the calling loose, and the power of the relic. */
  rite?: boolean
  relic?: boolean
  /** Call on the companion. */
  call?: boolean
}

export interface CombatOptions {
  campaign?: Campaign
  /** Optional last crossing of a completed book, at the same scale as route four. */
  station?: Station
  disciplines?: Disciplines
  stations?: StationRanks
  spell?: { id: SpellId; rank: number }
  trailTier?: number
  passage?: 'trail' | 'archive'
  chalkFracture?: boolean
  afterice?: boolean
  countercall?: boolean
  prestige?: number
  locks?: number
  splitAim?: boolean
  reverse?: boolean
  earn?: (event: PrestigeEvent) => boolean
  mirrorStitch?: boolean
  preparationBlocked?: boolean
  temperHealth?: boolean
  ringbreaker?: boolean
  wardenFinales?: boolean
  ownedKinds?: readonly string[]
  /** Includes eggs already waiting in camp. */
  petCount?: number
  fieldGuns?: { kind: import('./progression.ts').ItemKind; label: string }[]
  /** The power an artifact lends, and how strong and how quick it is. */
  relic?: { feat: FeatId; might: number; area: number; haste: number; ready?: boolean }
  programs?: readonly (keyof CircuitRanks)[]
  implants?: CircuitRanks
  outfit?: ReturnType<typeof import('./outfit.ts').outfitStats>
  profileLevel?: number
  veteranControls?: boolean
  oneHand?: boolean
  seed?: number
  stage?: number
  threat?: number
  endless?: boolean
  duration?: number
  trainingOpening?: boolean
  expedition?: boolean
  pursuit?: boolean
  perimeter?: boolean
  route?: boolean
  starter?: WeaponId
  reserveWeapon?: WeaponId
  stones?: Partial<Record<WeaponId, Record<number, number>>>
  bodyGems?: number[]
  patterns?: Partial<Record<WeaponId, Patterns>>
  shotChoke?: Die
  mirrorWeapon?: WeaponId
  weaponElements?: Partial<Record<WeaponId, 'fire' | 'ice'>>
  tuning?: Partial<Record<SurvivorPowerId, number>>
  unlockedManuals?: readonly WeaponId[]
  favorite?: WeaponId
  /** Cards decoded in the Signal Archive or won in the Card Vault, with the grade they were found at. */
  trackedPair?: string
  discoveries?: readonly { id: string; rarity: string; level?: number; mod?: 'prime' | 'mend' }[]
  /** What earlier runs have counted towards the deeds of the forbidden shelf. */
  deeds?: Readonly<Partial<Tally>>
  bonuses?: Partial<Record<WeaponId, { damage: number; speed: number; magazine: number; precision: number; specialist?: boolean }>>
  skills?: readonly string[]
  reach?: number
  resonance?: number
  /** Attribute points: automatic powers recover 1.5% faster per point, up to 20. */
  haste?: number
  /** Attribute points: 1.2% less damage taken per point, up to 20. */
  grit?: number
  /** Attribute points: +0.4% chance per point that a rune drops a grade higher, up to 20. */
  luck?: number
  /** Attribute points: 0.8% chance per point that a blow misses, up to 15. */
  evasion?: number
  /** Attribute points: +1% area for blasts, sweeps and powers per point, up to 15. */
  area?: number
  /** Attribute points: +3% burn, poison and bleeding per point, up to 20. */
  affliction?: number
  maxHealth?: number
  damageMultiplier?: number
  movement?: Partial<Handling>
  moveSpeed?: number
  primary?: WeaponId
  secondary?: WeaponId
  loadout?: readonly WeaponId[]
  bladeElement?: ElementId
  ammo?: AmmoId
  weaponAmmo?: Partial<Record<WeaponId, AmmoId>>
  attackSpeed?: number
  dashMultiplier?: number
  element?: ElementId
  /** The companion that comes along. */
  pet?: PetBuild
  autoPowers?: Partial<Record<SurvivorPowerId, number>>
  /** Extra redraws of the cards, packed for the trip. */
  rerolls?: number
  blastBlocked?: (x: number, y: number, u: number, v: number) => boolean
  breakDeposit?: (x: number, y: number, range: number) => Point | undefined
  traceScenery?: (x0: number, y0: number, x1: number, y1: number, power: number, normal?: Point) => number | undefined
  /** A cut or a blast goes through whatever grows and lies there too. */
  sweepScenery?: (
    x: number,
    y: number,
    reach: number,
    aimX: number,
    aimY: number,
    minDot: number,
    power: number,
  ) => void
  /** The power of three matching artifacts. */
  plummet?: boolean
  band?: boolean
  needle?: boolean
  attuned?: Attuned
  /** Says whether a breed can be drawn yet. One that cannot waits outside the ring. */
  denizenReady?: (id: Denizen) => boolean
  /** Keep a scheduled Skinwalker outside the map until its own quadruped is ready. */
  hunterReady?: () => boolean
  /** The escaping scarab and the two sweep insects own their own meshes. */
  flightReady?: (kind: 'sweep' | 'scarab') => boolean
  /** Optional variants require their own loaded body and never request an early download. */
  creatureReady?: (breed: Breed, exact?: boolean) => boolean
}

export interface Player {
  x: number
  y: number
  z: number
  health: number
  maxHealth: number
  aimX: number
  aimY: number
  radius: number
  guard: number
  maxGuard: number
  dashCooldown: number
  specialCooldown: number
  invulnerable: number
  magazine: number
  maxMagazine: number
  reserve: number
  reloadTimer: number
  weapon: WeaponId
  blocking: boolean
}
export interface Enemy {
  /** What the body of the host does right now, and how far the blow has come (host.ts). */
  gesture?: Gesture
  beat?: number
  volley?: Volley
  warden?: Warden
  volleyIndex?: number
  secondPhase?: boolean
  hunter?: boolean
  returnPounce?: boolean
  swiping?: boolean
  rakeStyle?: number
  followThrough?: number
  torn?: number
  limping?: boolean
  shrike?: boolean
  swarm?: boolean
  grazed?: boolean
  /** One of the hunted creatures. It keeps the weapon response of its kind. */
  breed?: Breed
  /** The body a plain foe wears. Its grip sets the sweep of a committed cut. */
  guise?: Breed
  /** Half-angle of a sentry’s committed melee swing. */
  cutAngle?: number
  /** The strike it has committed to, seconds into it, and its locked direction. */
  strike?: number
  strikeTime?: number
  strikeX?: number
  strikeY?: number
  strikeReach?: number
  /** Seconds left staggering after a heavy blow or a parry. */
  stagger?: number
  /** Side of a limb lost while still fighting: 1 right, -1 left. */
  legCut?: number
  legSide?: number
  crownCut?: number
  armCut?: number
  armSide?: number
  lostArm?: number
  lostLeg?: number
  missingLegs?: number
  practiceDummy?: boolean
  id: number
  bridgeUntil?: number
  generation: number
  active: boolean
  x: number
  y: number
  z: number
  radius: number
  health: number
  maxHealth: number
  kind: EnemyKind
  flash: number
  chargeX?: number
  chargeY?: number
  chargeTime?: number
  telegraph: number
  /** Original duration of this wind-up, including the hunter’s faster return pass. */
  warningDuration?: number
  attackTimer: number
  liftSpeed: number
  knockX: number
  knockY: number
  statusTime: number
  statusWeapon?: WeaponId | 'enemy'
  statusPower?: PowerEffectId
  /** The hit that applied the current status, even if it borrowed the equipped weapon. */
  statusSource?: string
  statusElement: ElementId
  /** Cold from Icebound. It slows without replacing a burn or a shock. */
  chill: number
  /** Seconds a foe stands frozen solid. */
  held: number
  /** Blood still to lose. It drains fast at first and slows as the wound closes. */
  wound?: number
  tracks?: WoundTrack
  tissue?: Tissue
  bleeding?: Bleeding
  bleedWeapon?: WeaponId | 'enemy'
  bleedPower?: PowerEffectId
  wetUntil?: number
  hexUntil?: number
  curseUntil?: number
  curseBonus?: number
  woundWeapon?: WeaponId | 'enemy'
  woundPower?: PowerEffectId
  woundShares?: { weapon: WeaponId | 'enemy'; power?: PowerEffectId; share: number }[]
  /** The power of a champion, and the tick it uses it next. */
  temper?: TemperId
  temperAt?: number
  captainCast?: CaptainCast
  raider?: Raider
  needles?: NeedleLane[]
  /** How much larger than its kind it stands. */
  bulk?: number
  /** The golden scarab: it never attacks, it only wants to get away. Holds the tick at which it leaves. */
  gilded?: number
  /** One of the two flies of the sweep. They have a flight of their own. */
  denizen?: Denizen
  bug?: Bug
  /** Tick until which the black sand runs for it. */
  slowed?: number
  /** Absolute expiries for Gale Heart and Crossbrand, cleared when a body is reused. */
  gustUntil?: number
  crossUntil?: number
  /** Nails that stand in it. */
  nails?: number
  /** Tick until which the bell still rings in it: every blow counts for more. */
  rung?: number
  /** Quarters of its life it has already paid for. */
  shed?: number
  /** Tick until which the teeth leave a heavy foe alone. */
  gored?: number
  /** The scythe stroke that last cut it: thrown along with the edge, it must not be cut twice. */
  reaped?: number
  /** A flyer that lost a wing: -1 or 1 is the side it lost, in its own frame. 0 while whole. */
  wardUntil: number
  wardLoad: number
  crippled: number
}
export interface Projectile {
  /** Visual source at launch. A shot can outlive the foe and its pooled slot. */
  emitter?: Breed
  lockedUntil?: number
  pin?: number
  secondPin?: number
  bounces?: number
  splitGlass?: boolean
  bossVolley?: boolean
  mainForm?: boolean
  charged?: boolean
  branchCap?: ReturnType<typeof sharedLimit>
  crossX?: number
  crossY?: number
  visited?: Set<number>
  /** Kept on the pooled round. Clear on first penetration, not on every shot. */
  bulletContacts?: Set<number>
  loop?: number
  loopAngle?: number
  vigil?: boolean
  bounce?: boolean
  piercedCount?: number
  /** Muzzle projected onto a straight pellet's line, in world metres. */
  boreOrigin?: number
  sideStrength?: number
  primed?: boolean
  bornTick: number
  launchRank?: number
  // Payload travels with the shell, including across swaps or a mid-flight level up.
  payloadBonus?: number
  flareRange?: number
  reachGate?: number
  launchRound?: AmmoId
  paired?: boolean
  arc?: number
  /** One charge per projectile, even through multiple bodies. */
  jumps?: number
  offHand: boolean
  id: number
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  radius: number
  friendly: boolean
  weapon: WeaponId | 'enemy'
  element: ElementId
  damage: number
  life: number
  guide?: number
  hitsRemaining: number
  previousTarget: number
  returning?: boolean
  critical?: boolean
  /** Seconds a lobbed shell spends in the air. */
  flight?: number
}
export interface Pickup {
  id: number
  active: boolean
  x: number
  y: number
  kind: 'xp' | 'health' | 'coin' | 'coupling' | 'find' | Good
  value: number
  /** Where the drop left its foe. */
  ox: number
  oy: number
  /** Height above the ground while the drop is still flying or bouncing. */
  z: number
  vx: number
  vy: number
  vz: number
  /** Orientation in radians and spin in radians per second, about all three axes. */
  rx: number
  ry: number
  rz: number
  spinX: number
  spinY: number
  spinZ: number
  /** Rune grade for experience: 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary, 5 mythical. */
  rarity: number
  /** Resting on the ground. */
  landed: boolean
  /** Ground contacts so far. Magnetism takes a drop once it has touched down. */
  bounces: number
  /** The hero stood within reach when it fell, so it flies home after its first bounce. */
  claimed: boolean
  /** A field chest has already rolled this parcel. Don't roll again on collection. */
  parcel?: 'gold' | Find
  /** Tick the drop was spawned, so a renderer can tell reused slots apart. */
  born: number
}

/** Experience runes, from common to mythical. Each grade is worth more. */
export const RUNE_XP = [8, 12, 16, 20, 140, 210] as const
/** The rune grade each foe drops. */
export const RUNE_GRADE: Record<EnemyKind, number> = {
  grunt: 0,
  shooter: 1,
  wing: 1,
  seer: 2,
  ram: 2,
  brute: 3,
  boss: 4,
}
/** Chance that a drop comes out one grade higher than the foe usually gives (up to epic). */
const LUCKY_RUNE = 0.03
/** How hard each weapon and power throws what a foe drops, from 0 to 1. */
const THROW: Record<WeaponId | PowerEffectId, number> = {
  stormheron:.44, saltspire:.71,
  knifeflight:.31, stormlash:.5, fusepot:.82, skyaxe:.79, ghostbow:.4,
  ramshead:.95, glassharp:.38, stonehail:.76, dustdevil:.65, waspnest:.19,
  cinderlock:.39, keelbolt:.88, hornetgun:.18, saltshot:.72, glacerifle:.44,
  sawthorn:.53, veindrinker:.37, tidecoil:.39, wraithbell:.61, cindermaw:.82,
  emberkite:.47, hailwheel:.64, thornshot:.32, voltlance:.66, gravechoir:.26,
  firefault:.81, glacialrift:.51, briarwell:.19, thunderhead:.52, twinfall:.95,
  razorwing:.54, soulfang:.22, tidefork:.46, voidloom:.31, cindercoil:.59,
  bloodmill:.74, redtithe:.25, floodgate:.88, nightveil:.43, blightpool:.18,
  longbow:.42, crossbow:.67, revolver:.53, blunderbuss:.8, chakram:.51, railgun:.92, repeater:.45,
  arcfork:.48, sunjaw:.72, thornjack:.77,
  flaregun:.61, needler:.33, slugger:.85,
  sun: 0.5,
  sunspike: 0.87,
  foldbow: 0.42,
  glassgun: 0.63,
  harpoon: 0.72,
  viper: 0.36,
  shard: 0.5,
  quake: 0.75,
  pyre: 0.5,
  orbit: 0.4,
  blades: 0.6,
  lodestar: 0.96,
  sunbee: 0.23,
  sandclock: 0.41,
  scythe: 0.85,
  flame: 0.3,
  nailer: 0.62,
  mortar: 0.95,
  lantern: 0.4,
  censer: 0.92,
  ravens: 0.42,
  sunwheel: .61, bonefan: .46, frostchain: .37, scarab: .22, prismray: .55,
  bramble: .24, geyser: .79, sundial: .51, mire: .19, avalanche: .89,
  hands: 0.2,
  totem: 0.34,
  hexes: 0.8,
  bell: 0.75,
  storm: 0.45,
  katana: 0.78,
  pistol: 0.34,
  smg: 0.3,
  shotgun: 0.86,
  machineGun: 0.4,
  rifle: 0.6,
  rocket: 1,
  prism: 0.45,
  frost: 0.36,
  aura: 0.3,
  meteor: 1,
  waterfall: 0.62,
  lightning: 0.55,
  rift: 0.7,
  nova: 0.9,
  shock: 0.5,
}
// Drop physics, in metres and seconds: a firm, slightly heavier than real gravity
// reads better from the high camera, with a low bounce and grass friction.
/** From this many drops on the ground, new runes join the ones lying there. */
const PILE_AT = 110
const DROP_GRAVITY = 15.5
const DROP_BOUNCE = 0.36
const DROP_FRICTION = 0.58
const DROP_START = 0.8
export interface CombatEvent {
  /** Forged hits borrow a card's damage type but carry their own motion. */
  imprint?: Echo
  bearing?: number
  /** Direct cutting contact, independent of the held weapon or a borrowed effect ID. */
  edge?: Edge
  responseVariant?: number
  strikeCount?: number
  affinity?: Affinity
  section?: Section
  limbPoint?: number
  tissue?: number
  blastRadiusFraction?: number
  /** A manual riposte on a chapter boss, once per opening. */
  opening?: string
  /** Return vector from the conductive hit to the preceding body. */
  roundSpan?: number
  roundRise?: number
  roundHop?: number
  volleySize?: number
  shotForce?: number
  /** XP after collecting this rune, before opening the level-up hand. */
  xpFill?: number
  /** Signed yaw in rig space. Undefined means the second barrel stayed quiet. */
  leftYaw?: number
  bladeStep?: number
  bladeCut?: Cut
  bladePeriod?: number
  defeatedRadius?: number
  diveX?: number
  diveY?: number
  primed?: boolean
  hunter?: boolean
  breed?: Breed
  /** The body of a plain foe, for its picture and its voice. */
  guise?: Breed
  gilded?: boolean
  denizen?: Denizen
  bug?: Bug
  /** Shape and reach of a creature's blow, for its effects. */
  strike?: Strike['shape']
  strikeReach?: number
  source?: string
  /** A delayed burn, poison or bleed finished the foe without a new contact. */
  lingering?: boolean
  eccentricity?: number
  spiderLeg?: number
  missingLegs?: number
  practiceDummy?: boolean
  type: EventType
  x: number
  y: number
  z: number
  dx: number
  dy: number
  power: number
  weapon: WeaponId | 'enemy'
  element: ElementId
  zone: HitZone
  enemyKind?: EnemyKind
  message?: string
  targetId?: number
  targetGeneration?: number
  lostWing?: number
  /** Snapshot of the actual contact, carried into the death even after the pool slot is reused. */
  round?: AmmoId
  scatter?: number
  /** Surface identity and residual impulse, independent of the pooled projectile. */
  woundId?: number
  pelletTravel?: number
  /** Snapshotted at the struck surface, including upgrades to the range gate. */
  openedPayload?: boolean
  priorPasses?: number
  perforated?: boolean
  grouping?: number
  trauma?: number
  rank?: number
  exitX?: number
  exitY?: number
  exitZ?: number
  powerId?: PowerEffectId
  halfWidth?: number
  drains?: Point[]
  powerPhase?: 'cast' | 'impact'
  descentTicks?: number
  feat?: FeatId
}
/** A hunting spirit: an arrow or a wisp that turns towards the living by itself. */
export interface Spirit {
  active: boolean
  kind: 'arrow' | 'wisp'
  x: number
  y: number
  z: number
  vx: number
  vy: number
  life: number
  damage: number
  /** Seconds it drifts free before it hunts. */
  rest: number
  /** Counts up with every use, so the picture knows a new one from an old one. */
  born: number
}
export interface CombatObjective {
  id: string
  label: string
  x: number
  y: number
  kind: 'rune' | 'ore' | 'relay' | 'passage'
  progress: number
  target: number
  complete: boolean
}
export interface CardChoice {
  lesson?: SpellId
  fusion?: string
  id: string
  title: string
  description: string
  level: number
  nextLevel: number
  rarity: CardRarity
  kind: 'power' | 'weapon' | 'stat' | 'manual' | 'slot' | 'calling'
  /** What the grade adds to the card's quality when it is picked. */
  worth?: number
}

interface WeaponSpec {
  damage: number
  cadence: number
  magazine: number
  reserve: number
  reload: number
  velocity: number
  pellets: number
  spread: number
}

const FULL_BORE = 1.16
const PARTING_SHOT = 1.22

/** All sources of haste must go through the same recovery curve. */
export function bladeSpeed(raw: number, school = 0) {
  return SWORD_TICKS / swordTicks(raw, school)
}

export function cadenceTicks(interval: number, speed: number, quicker = 0) {
  return swordCadence(Math.ceil(interval * 60 - 1e-8) / speed, quicker)
}

export const WEAPON_SPECS: Readonly<Record<WeaponId, WeaponSpec>> = {
  ...fieldSpecs,
  ...trialSpecs,
  sun: { damage: 32, cadence: 0.48, magazine: 6, reserve: 60, reload: 0.81, velocity: 22, pellets: 1, spread: 0 },
  sunspike: { damage: 46, cadence: 0.78, magazine: 4, reserve: 52, reload: 1.04, velocity: 28, pellets: 1, spread: 0 },
  foldbow: { damage: 24, cadence: 0.35, magazine: 9, reserve: 99, reload: 0.94, velocity: 32, pellets: 1, spread: 0 },
  glassgun: { damage: 38, cadence: 0.44, magazine: 5, reserve: 75, reload: 1.5, velocity: 54, pellets: 1, spread: 0 },
  harpoon: {
    damage: 46,
    cadence: 0.56,
    magazine: 5,
    reserve: 55,
    reload: 1.28,
    velocity: 39,
    pellets: 1,
    spread: 0.009,
  },
  viper: {
    damage: 12,
    cadence: 0.17,
    magazine: 20,
    reserve: 180,
    reload: 1.05,
    velocity: 27,
    pellets: 1,
    spread: 0.068,
  },
  // One breath. The cone hits everything in it, so the figure is small and the count is what tells.
  flame: { damage: 5.4, cadence: 0.075, magazine: 60, reserve: 420, reload: 1.35, velocity: 13, pellets: 1, spread: 0 },
  nailer: {
    damage: 13,
    cadence: 0.13,
    magazine: 20,
    reserve: 180,
    reload: 0.95,
    velocity: 40,
    pellets: 1,
    spread: 0.045,
  },
  mortar: { damage: 42, cadence: 0.78, magazine: 4, reserve: 44, reload: 1.4, velocity: 11, pellets: 1, spread: 0 },
  lantern: { damage: 19, cadence: 0.5, magazine: 8, reserve: 80, reload: 1.1, velocity: 11, pellets: 2, spread: 0.5 },
  censer: { damage: 31, cadence: 0.5, magazine: 12, reserve: 120, reload: 0.9, velocity: 0, pellets: 0, spread: 0 },
  shard: { damage: 12, cadence: 0.54, magazine: 7, reserve: 70, reload: 1.12, velocity: 22, pellets: 4, spread: 0.31 },
  storm: {
    damage: 24,
    cadence: 0.37,
    magazine: 10,
    reserve: 90,
    reload: 0.97,
    velocity: 32,
    pellets: 1,
    spread: 0.014,
  },
  prism: { damage: 42, cadence: 0.44, magazine: 8, reserve: 80, reload: 0.86, velocity: 47, pellets: 1, spread: 0 },
  frost: { damage: 17, cadence: 0.38, magazine: 9, reserve: 90, reload: 0.94, velocity: 24, pellets: 3, spread: 0.18 },
  katana: { damage: 26 * SWORD_POWER, cadence: SWORD_TICKS / 60, magazine: 0, reserve: 0, reload: 0, velocity: 0, pellets: 0, spread: 0 },
  pistol: {
    damage: 27,
    cadence: 0.2,
    magazine: 12,
    reserve: 108,
    reload: 0.72,
    velocity: 36,
    pellets: 1,
    spread: 0.025,
  },
  smg: {
    damage: 15,
    cadence: 0.095,
    magazine: 24,
    reserve: 192,
    reload: 0.68,
    velocity: 37,
    pellets: 1,
    spread: 0.1,
  },
  shotgun: {
    damage: 11,
    cadence: 0.52,
    magazine: 5,
    reserve: 48,
    reload: 1.15,
    velocity: 31,
    pellets: 7,
    spread: 0.24,
  },
  machineGun: {
    damage: 16,
    cadence: 0.075,
    magazine: 36,
    reserve: 252,
    reload: 1.24,
    velocity: 40,
    pellets: 1,
    spread: 0.13,
  },
  rifle: {
    damage: 29,
    cadence: 0.15,
    magazine: 20,
    reserve: 160,
    reload: 0.88,
    velocity: 48,
    pellets: 1,
    spread: 0.035,
  },
  rocket: {
    damage: 105,
    cadence: 0.76,
    magazine: 2,
    reserve: 18,
    reload: 1.3,
    velocity: 19,
    pellets: 1,
    spread: 0.015,
  },
}

export const BALLISTICS: CardDefinition[] = [
  {
    id: 'pierce',
    kind: 'weapon',
    rarity: 'Uncommon',
    title: 'Piercing rounds',
    description: 'Piercing rounds. Shots pass through another enemy.',
  },
  {
    id: 'split',
    kind: 'weapon',
    rarity: 'Rare',
    title: 'Extra Projectile',
    description: '+1 projectile for every gun, up to the limit of each, and +1 spinning blade. Later ranks hit harder.',
  },
  {
    id: 'dodge',
    kind: 'stat',
    rarity: 'Uncommon',
    title: 'Ghost Step',
    description: '+4.5% chance to dodge a blow and slip aside unharmed.',
  },
  {
    id: 'span',
    kind: 'stat',
    rarity: 'Uncommon',
    title: 'Wide Reach',
    description: '+7% area for blasts, automatic powers and katana sweeps.',
  },
  {
    id: 'linger',
    kind: 'weapon',
    rarity: 'Rare',
    title: 'Deep Wounds',
    description: 'Weapon hits also bleed for 10% of their damage. Fire, poison and bleeding deal 12% more.',
  },
]
/** The steel powers. Every profile meets them from its first expedition. */
export const ARMS: CardDefinition[] = [
  {
    id: 'blades',
    title: 'Spinning Blades',
    description: 'Two blades circle you and cut everything they pass. More blades join at ranks 3, 6 and 8.',
    rarity: 'Uncommon',
    kind: 'power',
  },
  {
    id: 'scythe',
    title: 'Reaper’s Scythe',
    description: 'A great scythe sweeps around you and fells any lesser foe it leaves below 12% health.',
    rarity: 'Rare',
    kind: 'power',
  },
]
export type CardDefinition = Pick<CardChoice, 'id' | 'title' | 'description' | 'rarity' | 'kind'>
const SURVIVOR_POWERS: readonly SurvivorPowerId[] = [
  'aura',
  'meteor',
  'waterfall',
  'lightning',
  'rift',
  'nova',
  'quake',
  'pyre',
  'orbit',
  'blades',
  'lodestar',
  'sunbee',
  'sandclock',
  'scythe',
  'ravens',
  'hands',
  'totem',
  'hexes',
  'bell',
  'sunwheel', 'bonefan', 'frostchain', 'scarab', 'prismray',
  ...trialPowers.map(c => c.id),
  ...fieldArms.map(c => c.id),
  'bramble', 'geyser', 'sundial', 'mire', 'avalanche',
]
export const SPECIALS: Record<WeaponId, [string, string, string]> = {
  ...fieldSpecials,
  ...trialSpecials,
  flame: ['Backdraft', 'Fire Fan', 'Dragon Circle'],
  nailer: ['Three Nails', 'Iron Fan', 'Crown of Nails'],
  mortar: ['Twin Shells', 'Plague Line', 'Drowned Field'],
  lantern: ['Four Spirits', 'Wake', 'Wild Hunt'],
  censer: ['Heavy Slam', 'Double Slam', 'Judgement'],
  sun: ['Twin Suns', 'Equinox', 'Solar Corona'],
  sunspike: ['Dawn', 'Meridian', 'Crown of Spears'],
  foldbow: ['Drawstring', 'Spindle', 'Woven Wind'],
  glassgun: ['Mirror', 'Sun Dog', 'Crystal Halo'],
  harpoon: ['Stake', 'Lodestone', 'Iron Rain'],
  viper: ['Fang', 'Serpent', 'Venom Storm'],
  shard: ['Splinter', 'Hail', 'Whiteout'],
  storm: ['Thunder Spark', 'Cloudbreak', 'Sky Storm'],
  katana: ['Crescent', 'Skyward Lift', 'Falling Star'],
  pistol: ['Deadeye', 'Double Take', "Death's Eye"],
  smg: ['Sparkswarm', 'Lightning Fan', 'Thunderfront'],
  shotgun: ['Storm Cone', 'Landslide', 'Shrapnel Storm'],
  machineGun: ['Crossfire', 'Rain of Fire', 'Ember Spiral'],
  rifle: ['Dawnbeam', 'Light Line', 'Solar Storm'],
  rocket: ['Twin Comet', 'Firewall', 'Doomsday'],
  prism: ['Light Spear', 'Prism', 'Sunwheel'],
  frost: ['Ice Fan', 'Polar Night', 'Blizzard'],
}
// The first unowned weapon in this list stays on offer until the player takes it.
export const MANUALS: (CardDefinition & { id: WeaponId })[] = [
  {
    id: 'sunspike',
    title: 'Sun Spear',
    kind: 'manual',
    rarity: 'Epic',
    description: 'Charge for 0.2 s. The spear lodges for 0.3 s, then strikes again for 60% on its way back to you.',
  },
  {
    id: 'foldbow',
    title: 'Foldbow',
    kind: 'manual',
    rarity: 'Rare',
    description:
      'Two arrows stretch a cutting wire for 2.4 s. Each crossing foe takes 80% once. The first heavy body breaks it.',
  },
  {
    id: 'glassgun',
    title: 'Glass Rifle',
    kind: 'manual',
    rarity: 'Rare',
    description: 'Bank a beam off cover for 50% damage. Five shots heat the lens. Reload to cool it.',
  },
  {
    id: 'harpoon',
    title: 'Coil Harpoon',
    description: 'A heavy bolt pierces two extra targets in a straight line.',
    rarity: 'Uncommon',
    kind: 'manual',
  },
  {
    id: 'viper',
    title: 'Viper',
    description: 'Fast poison darts wear down a single target.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'shard',
    title: 'Shardcaster',
    description: 'Fire a fan of four short-range ice shards.',
    rarity: 'Epic',
    kind: 'manual',
  },
  {
    id: 'pistol',
    title: 'Warden Pistol',
    description: 'Rapid single shots. The special aims at head height.',
    rarity: 'Common',
    kind: 'manual',
  },
  {
    id: 'smg',
    title: 'Submachine Gun',
    description: 'Rapid bursts. The special releases a fan of sparks that deal lightning damage.',
    rarity: 'Uncommon',
    kind: 'manual',
  },
  {
    id: 'shotgun',
    title: 'Shotgun',
    description: 'A wide spread at close range. The special knocks back a whole line of enemies.',
    rarity: 'Uncommon',
    kind: 'manual',
  },
  {
    id: 'machineGun',
    title: 'Machine Gun',
    description: 'High rate of fire. Charge the special to unleash a spiral of flame.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'rifle',
    title: 'Assault Rifle',
    description: 'Accurate, high-damage shots. The special pierces a line of enemies.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'rocket',
    title: 'Rocket Launcher',
    description: 'Deals splash damage. The special splits the comet.',
    rarity: 'Epic',
    kind: 'manual',
  },
  {
    id: 'prism',
    title: 'Prism Lance',
    description: 'A beam that pierces four enemies and deals lightning damage.',
    rarity: 'Epic',
    kind: 'manual',
  },
  {
    id: 'frost',
    title: 'Rime',
    description: 'Fires three ice shards in a fan. Frozen enemies can shatter.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'sun',
    title: 'Solar Disc',
    description: 'A glowing disc bounces on and returns through the swarm.',
    rarity: 'Epic',
    kind: 'manual',
  },
  {
    id: 'storm',
    title: 'Stormspire',
    description: 'Lightning arcs from the impact to two more targets.',
    rarity: 'Epic',
    kind: 'manual',
  },
  ...SEALED_MANUALS,
  ...fieldWeaponCards,
  ...trialManuals,
]
export const EXTRAS: CardDefinition[] = [
  {
    id: 'lodestar',
    title: 'Lodestar',
    kind: 'power',
    rarity: 'Epic',
    description:
      'Drops a bronze weight on the densest group within 12 m. The outer ring shows where it will hit in 0.4 s.',
  },
  {
    id: 'sandclock',
    title: 'Sand Clock',
    kind: 'power',
    rarity: 'Rare',
    description:
      'Grains fan out, then return to the point of release. Move away to lead a pack across the return path.',
  },
  {
    id: 'sunbee',
    title: 'Sun Bee',
    kind: 'power',
    rarity: 'Rare',
    description: 'Seeks armour first. A sting marks a joint for 2 s. The marked plate takes 10% more damage.',
  },
  {
    id: 'pyre',
    title: 'Cinder Trail',
    description: 'Three bursts of flame burn a lane toward the nearest threat.',
    rarity: 'Rare',
    kind: 'power',
  },
  {
    id: 'orbit',
    title: 'Twin Moons',
    description: 'Two ice moons strike opposite sides of a rotating ring.',
    rarity: 'Epic',
    kind: 'power',
  },
  {
    id: 'rift',
    title: 'Gravity Well',
    description: 'Pulls enemies toward a point. Combine it with a meteor.',
    rarity: 'Epic',
    kind: 'power',
  },
  {
    id: 'nova',
    title: 'North Star',
    description: 'A ring of ice freezes nearby enemies. Ice amplifies lightning damage.',
    rarity: 'Epic',
    kind: 'power',
  },
  {
    id: 'vamp',
    title: 'Lifeline',
    description: 'Every sixth enemy defeated restores 3 HP per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'focus',
    title: 'Nerve Impulse',
    description: 'Fill the special meter 20% faster per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'thorns',
    title: 'Mirror Shield',
    description: 'A well-timed block sends out a damaging shockwave.',
    rarity: 'Epic',
    kind: 'stat',
  },
]
/**
 * Cards won in the Card Vault. Once drawn they join the level-up pool for
 * every expedition, starting at a higher rank the rarer the draw.
 */
export const FIELD_CARDS = [
  {
    id: 'conductor',
    title: 'Storm Rod',
    description: 'Waterfall conducts a single arc through up to three wet targets. Each can be struck once.',
  },
  {
    id: 'windfall',
    title: 'Directed Fall',
    description: 'Fell trees faster. Your last hit aims the trunk. Increase its impact damage.',
  },
  {
    id: 'glass-path',
    title: 'Glass Path',
    description: 'A dash leaves three shards. They shatter together after 0.3 s. Each foe can be cut once.',
  },
  {
    id: 'cinder-step',
    title: 'Cinder Step',
    description: 'Dashing ignites the ground you leave. +6 damage per rank. At rank 8, ignite your landing too.',
  },
  {
    id: 'cold-front',
    title: 'Cold Front',
    description: 'Finish a reload to release a freezing ring. +0.3 m per rank. At rank 8 the ring doubles its damage.',
  },
  {
    id: 'lode',
    title: 'Magnetic Seam',
    description: 'Hitting cover pulls foes into the impact every 0.8 s. +5 damage per rank. Evolve for a wider pull.',
  },
  {
    id: 'undertow',
    title: 'Undertow',
    description: 'Each level wave draws a gravity well. +7 damage per rank. Evolve to freeze the centre.',
  },
  {
    id: 'fault',
    title: 'Fault Line',
    description:
      'Every eighth kill fractures the ground under you. +6 damage per rank. Evolve for a fracture every fifth kill.',
  },
] as const
export const BONDS = [
  { a: 'nova', b: 'cinder-step', name: 'Steam Veil', effect: 'Dash also freezes the landing.' },
  { a: 'rift', b: 'lode', name: 'Event Horizon', effect: 'Cover pulls erupt in fire.' },
  { a: 'suture', b: 'cold-front', name: 'Blue Stitch', effect: 'Reloading also restores 8 guard.' },
] as const
const commands = ['fetch-find', 'fell-joint', 'lead-home']
const reactions = ['watch-eye', 'trail-nose', 'wing-guard']
export const petSlot = (id: string) =>
  commands.includes(id) ? 'Pet command' : reactions.includes(id) ? 'Pet reaction' : undefined
export const VAULT: readonly CardDefinition[] = [
  ...actionCards,
  {
    id: 'fetch-find',
    title: 'Fetch',
    description: 'Command · Call to bring home one landed drop in your aim cone. Equipment comes first.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'fell-joint',
    title: 'Fell',
    description: 'Command · Call to strike the leg of the nearest foe on your line of aim and slow it for 2 s.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'lead-home',
    title: 'Lead Home',
    description: 'Command · Call to push lesser foes aside along your aim. Clears a 3 m wide escape lane.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'watch-eye',
    title: 'Watch Eye',
    description: 'Reaction · Red rings warn of the nearest attack winding up behind your aim.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'trail-nose',
    title: 'Trail Nose',
    description:
      'Reaction · A gold trail points to the nearest loose crafting material. It stays on the ground until collected.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'wing-guard',
    title: 'Wing Guard',
    description: 'Reaction · Interrupt the first Shrike lining up a dive. The next one can slip past during recovery.',
    kind: 'stat',
    rarity: 'Rare',
  },

  {
    id: 'executioner',
    title: 'Executioner',
    description: 'Hits cut down any foe but a Warden left below 8% health, +2% per rank.',
    rarity: 'Epic',
    kind: 'weapon',
  },
  {
    id: 'frenzy',
    title: 'Frenzy',
    description: 'Each kill speeds up your attacks 4% for three seconds, stacking three times per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'scavenger',
    title: 'Scavenger',
    description: 'Each rune grants 1 more XP per rank, and loot answers from 0.4 m farther.',
    rarity: 'Uncommon',
    kind: 'stat',
  },
  {
    id: 'second-wind',
    title: 'Second Wind',
    description: 'Survive one fatal blow. Recovery scales with rank.',
    rarity: 'Legendary',
    kind: 'stat',
  },
  {
    id: 'still-hand',
    title: 'Steady Hand',
    description: 'Hold still to tighten gun spread. Moving or dashing resets aim.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'two-breaths',
    title: 'Two Breaths',
    description: 'Perfect reloads grant a short window of 35% damage resistance.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'last-rivet',
    title: 'Last Rivet',
    description: 'Push brutes and bosses harder as they approach a plate break between 65% and 50% health.',
    kind: 'stat',
    rarity: 'Rare',
  },
  {
    id: 'suture',
    title: 'Suture',
    description: 'Recover health on a successful reload. Scales with rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'reserve-core',
    title: 'Flux Core',
    description: 'Automatic powers recover 1.5% faster per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'horizon',
    title: 'Longshot',
    description: 'Ranged shots travel 4% faster and farther per rank.',
    rarity: 'Epic',
    kind: 'stat',
  },
  ...MANUALS.filter((c) => isSolar(c.id)),
  ...MANUALS.filter((c) => c.id === 'viper' || c.id === 'shard' || c.id === 'sun' || c.id === 'storm'),
  ...EXTRAS.filter((c) => c.kind === 'power'),
  ...FIELD_CARDS.map((c) => ({ ...c, rarity: 'Rare' as const, kind: 'stat' as const })),
]

/** Synergy cards: the skill tree unlocks them; they appear once both halves are in play. */
export const SYNERGIES: readonly (CardDefinition & { skill: string })[] = [
  {
    id: 'storm-tide',
    skill: 'storm-tide',
    title: 'Synergy · Storm Tide',
    description: 'Chain Lightning and Waterfall fuse now: lightning strikes far more often while both flow.',
    rarity: 'Legendary',
    kind: 'stat',
  },
  {
    id: 'firestorm',
    skill: 'firestorm',
    title: 'Synergy · Firestorm',
    description: 'Rune Guard pulses set foes ablaze in the heat of your meteors.',
    rarity: 'Legendary',
    kind: 'stat',
  },
  {
    id: 'shatterpoint',
    skill: 'shatterpoint',
    title: 'Synergy · Shatterpoint',
    description: 'Electric hits on frozen foes deal 70% more damage instead of 35%.',
    rarity: 'Legendary',
    kind: 'stat',
  },
  {
    id: 'convergence',
    skill: 'convergence',
    title: 'Synergy · Convergence',
    description: 'Automatic powers deal 5% more damage for every automatic power you carry.',
    rarity: 'Mythical',
    kind: 'stat',
  },
]

export const CARDS: readonly CardDefinition[] = [
  {
    id: 'quake',
    title: 'Fault Hammer',
    description: 'Smash the nearest threat and strike again behind it.',
    rarity: 'Uncommon',
    kind: 'power',
  },
  {
    id: 'opener',
    title: 'First Light',
    description: 'First volley of a full magazine deals +9% damage per rank.',
    rarity: 'Uncommon',
    kind: 'stat',
  },

  {
    id: 'aura',
    title: 'Rune Guard',
    description:
      'Pulses damage nearby enemies. Radius and damage increase each level. At level 3, the pulses become electric.',
    rarity: 'Uncommon',
    kind: 'power',
  },
  {
    id: 'meteor',
    title: 'Meteor Shower',
    description: 'A meteor strikes near an enemy, damaging the ground and igniting nearby enemies.',
    rarity: 'Epic',
    kind: 'power',
  },
  {
    id: 'waterfall',
    title: 'Waterfall',
    description: 'A wave surges toward the nearest threat, knocking enemies back and chilling them.',
    rarity: 'Rare',
    kind: 'power',
  },
  {
    id: 'lightning',
    title: 'Chain Lightning',
    description: 'Lightning jumps between enemies. It hits more targets and deals more damage at higher levels.',
    rarity: 'Rare',
    kind: 'power',
  },
  {
    id: 'shock',
    title: 'Shock',
    description: 'Electric weapon hits arc to other enemies. Every third manual hit also triggers an arc.',
    rarity: 'Epic',
    kind: 'weapon',
  },
  {
    id: 'electric-shot',
    title: 'Electric Rounds',
    description: 'Charge physical shots and boost electric ones. Standard guns and bows arc to 1–4 foes, losing 10% per jump.',
    rarity: 'Rare',
    kind: 'weapon',
  },
  {
    id: 'edge',
    title: 'Keen Edge',
    description: '+18% weapon damage. Level 3 grants piercing fire and a wider katana sweep.',
    rarity: 'Uncommon',
    kind: 'weapon',
  },
  {
    id: 'tempo',
    title: 'Battle Rhythm',
    description: '+13% attack speed. Level 3 also speeds up reloading.',
    rarity: 'Uncommon',
    kind: 'stat',
  },
  {
    id: 'stride',
    title: 'Phase Step',
    description: '+9% speed rating and a shorter dash cooldown. High speeds give smaller gains.',
    rarity: 'Common',
    kind: 'stat',
  },
  {
    id: 'vital',
    title: 'Vital Core',
    description: 'Raise maximum health and restore HP.',
    rarity: 'Common',
    kind: 'stat',
  },
  {
    id: 'field',
    title: 'Resonance Field',
    description: 'Pick up loot from farther away. At level 3, shots gain lightning damage.',
    rarity: 'Uncommon',
    kind: 'stat',
  },
  {
    id: 'stock',
    title: 'Field Supplies',
    description: 'Restock ammo and boost special attack damage.',
    rarity: 'Rare',
    kind: 'weapon',
  },
  ...openArms,
  ...fieldStarters,
]

/** Cards drawn from collections. The school is separate from vault loot. */
const collectionCards = [...VAULT, ...learnedCards]

/** How many cards of the ground may work at once. They take no place from powers or passives. */
export const GROUND_SLOTS = 2
export const isField = (id: string) => FIELD_CARDS.some((c) => c.id === id)
/** Everything that takes one of the passive slots. Synergies come on top. */
const PASSIVES = [...CARDS, ...BALLISTICS, ...EXTRAS, ...VAULT, ...SEALED_PASSIVES, ...fieldRewards, ...OMENS, ...EXPEDITION_PERKS].filter(
  (c) => c.kind === 'stat' || c.kind === 'weapon',
)

/** How a carried card stands right now. `wait` recovers, `active` runs out, `count` fills up. */
export interface CardClock {
  phase: 'ready' | 'wait' | 'active' | 'count' | 'spent' | 'steady'
  left: number
  total: number
}

/** Those who were buried once already. */
const THE_DEAD: readonly Breed[] = ['skeleton', 'bones', 'king', 'wendigo']
interface HitContact {
  contactBaseZ?: number
  ground?: 'lode' | 'undertow' | 'cinder-step' | 'cold-front' | 'fault'
  plane?: number
  launched?: AmmoId
  point?: number
  side?: number
  born?: number
  rank?: number
  radial?: number
  roundSpan?: number
  roundRise?: number
  roundHop?: number
  spiderLeg?: number
  railExit?: boolean
  breaker?: boolean
  primed?: boolean
  x?: number
  y?: number
  exitDistance?: number
  pelletTravel?: number
  /** Snapshotted at the struck surface, including upgrades to the range gate. */
  openedPayload?: boolean
  priorPasses?: number
  powerId?: PowerEffectId
  schoolHit?: 1 | 2
}

const ENEMIES: Record<EnemyKind, { radius: number; health: number; move: number; damage: number; xp: number }> = {
  ram: { radius: 0.63, health: 84, move: 2.5, damage: 19, xp: 17 },
  seer: { radius: 0.45, health: 56, move: 1.75, damage: 9, xp: 15 },
  wing: { radius: 0.41, health: 36, move: 3.3, damage: 8, xp: 13 },
  grunt: { radius: 0.45, health: 44, move: 2.15, damage: 13, xp: 8 },
  shooter: { radius: 0.45, health: 39, move: 1.45, damage: 11, xp: 11 },
  brute: { radius: 0.72, health: 135, move: 1.34, damage: 25, xp: 17 },
  boss: { radius: 1.28, health: 860, move: 1.75, damage: 28, xp: 140 },
}
export { BOSS_FAN } from './wardens.ts'
export { GUARD_TIME } from './guardTrace.ts'
const STEP = 1 / 60
const TWO_PI = 2 * Math.PI
const CHECKPOINTS = new Set([1, 2, 4, 5, 7, 10])
export const CAMP_RADIUS = 11.5
// Open ground around the hideout: no warden spawns or walks inside this ring,
// so stepping out of the gate never drops Liv straight into a fight. The
// supply field beyond it, out to FIELD_RADIUS, is where the fighting happens.
export const CLEAR_RADIUS = CAMP_RADIUS + 6
export const FIELD_RADIUS = 27
// Campaign pacing. Each passage stays sealed until enough wardens fall, so a
// sector lasts a few minutes of fighting instead of a sprint between markers.
// A player who survives but kills slowly is never stuck: the seal also breaks
// after SEAL_SECONDS in the sector.
export { SEAL_KILLS, SEAL_SECONDS }
export const BOSS_KILLS = 760
// The first stretch of every run eases in so the opening teaches instead of swarms.
const OPENING_SECONDS = 90
// Endless is a dive for a high score. Every DEPTH_SECONDS the run descends one
// depth: a short lull, a Warden, and a larger score multiplier. Threat keeps
// rising without a wall, so skill and build decide how deep a run reaches.
export const DEPTH_SECONDS = 300
const DEPTH_LULL = 7
// Threat grows steadily at first and accelerates the deeper a dive goes, so
// every run ends eventually and a record means something.
const ENDLESS_TOUGHENS = 420
const ENDLESS_SHARPENS = 1500
const ENDLESS_ACCELERATES = 1500
export function endlessThreat(seconds: number, steady: number) {
  return 1 + seconds / steady + (seconds / ENDLESS_ACCELERATES) ** 2
}
// A depth Warden is this much tougher than a campaign foe at the same moment.
const DEPTH_WARDEN = 2.4

export const RESUPPLY: CardDefinition[] = [
  {
    id: 'supply-rounds',
    title: 'Munitions',
    description: 'Replenish half your reserves and gain 3 charge.',
    rarity: 'Epic',
    kind: 'stat',
  },
  { id: 'supply-health', title: 'Field medic', description: 'Recover up to 45 HP.', rarity: 'Epic', kind: 'stat' },
]
const refinedText: Readonly<Record<string, string>> = {
  edge: 'Increase attack damage. Retain the wider sweep and piercing rounds.',
  tempo: 'Strike faster. Keep the reload bonus.',
  stride: 'Move faster and shorten the dash cooldown.',
  focus: 'Earn more special charge on each kill.',
  vamp: 'Recover more health every sixth kill.',
  'electric-shot': 'Stronger electric hits. Jumping shots gain a target at ranks 3, 5 and 7.',
  stock: 'Replenish reserve ammunition and strengthen specials.',
  executioner: 'Execute weakened enemies sooner. Wardens resist execution.',
  frenzy: 'Raise the kill streak attack speed cap.',
  pierce: 'Improve penetration and gain 2.5% projectile damage per late rank.',
}

/** Offered once most upgrades are spent: a boost that stacks without limit. */
export const OVERDRIVE: CardDefinition = {
  id: 'overdrive',
  title: 'Overdrive',
  description: '+8% damage and +10 maximum health. Stacks without limit.',
  rarity: 'Legendary',
  kind: 'stat',
}

/** Seconds a Warden is meant to last against the strongest builds of its map. */
const SWARM_HEALTH = 0.42
const STONE_VOLLEY_GAP = 12 // 200 ms at 60 simulation ticks per second
const ROUTE_DAMAGE = [1, 0.97, 1, 1.16]
const WARDEN_SHOTS = [1, 0.92, 0.86, 1]
const WARDEN_PACE = [34, 46, 57, 50]

/**
 * Global difficulty, in one place. Tuned with scripts/pacing.mjs against the
 * level curve below so a run's power and its threat grow together.
 */
export const BALANCE = {
  /** Multiplies every foe's health. */
  foeHealth: 0.65,
  /** A fresh campaign grunt takes two clean opening cuts. */
  fieldHealth: 1.2,
  /** Multiplies all damage Liv takes from foes, shots and rifts. */
  incoming: 0.6,
  /** Scales shots from ordinary foes. Ranged chip damage dominates long runs. */
  shots: 0.7,
  /** Multiplies the time between spawns; above 1 means fewer foes. */
  spawnInterval: 1.1,
  /** Extra health for a campaign Warden on top of foeHealth: a duel of about half a minute. */
  bossHealth: 10.5,
  /** Each map brings a stronger Liv, so each Warden stands longer. The host of the fourth holds court for over a minute. */
  wardens: [1.15, 1.65, 2, 1.8],
  /** The blows of the host of the fourth map: slow, painted on the floor long before, and heavy. */
  host: 1.55,
  /** Scales the Warden's blows and volleys, so the longer duel stays fair. */
  bossDamage: 0.55,
  /** Scales the blows of the bestiary. */
  beasts: 0.8,
}

/**
 * Sparks needed for the next level after `earned` level-ups. Tuned against the
 * measured spark income of a campaign map (about 1,300 a minute once the opening
 * has eased in): the first card at about 0:20, level 5 near 1:45, level 10 near
 * 4:45. Past level 10 each rank grows faster, so a long Endless run keeps a
 * card roughly every minute instead of every few seconds.
 */
export function expeditionXp(earned: number): number {
  return 80 + 110 * Math.min(earned, 9) + 90 * Math.max(0, earned - 9)
}

function limit(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function finite(value: number, fallback: number) {
  return Number.isFinite(value) ? value : fallback
}

function collisionTime(x: number, y: number, dx: number, dy: number, tx: number, ty: number, radius: number) {
  const mx = x - tx
  const my = y - ty
  const distance = mx * mx + my * my - radius * radius
  if (distance <= 0) return 0
  const velocity = dx * dx + dy * dy
  const toward = mx * dx + my * dy
  if (velocity === 0 || toward > 0) return Infinity
  const discriminant = toward * toward - velocity * distance
  if (discriminant < 0) return Infinity
  const time = (-toward - Math.sqrt(discriminant)) / velocity
  return time <= 1 ? time : Infinity
}

function createEnemy(id: number): Enemy {
  return {
    id,
    generation: 0,
    active: false,
    x: 0,
    y: 0,
    z: 0,
    radius: 0,
    health: 0,
    maxHealth: 0,
    kind: 'grunt',
    flash: 0,
    telegraph: 0,
    attackTimer: 0,
    liftSpeed: 0,
    knockX: 0,
    knockY: 0,
    statusTime: 0,
    statusElement: 'physical',
    chill: 0,
    held: 0,
    wardUntil: 0,
    wardLoad: 0,
    crippled: 0,
    // Keep every slot in the same shape. Adding these fields on demand used
    // to invalidate the movement and draw loops mid-wave. Large wound and
    // attack buffers are still created only when the foe actually needs them.
    gesture: undefined, beat: undefined, volley: undefined, warden: undefined,
    volleyIndex: undefined, secondPhase: undefined, hunter: undefined, returnPounce: undefined,
    swiping: undefined, rakeStyle: undefined, followThrough: undefined, torn: undefined,
    limping: undefined, shrike: undefined, swarm: undefined, grazed: undefined, breed: undefined,
    guise: undefined, cutAngle: undefined, strike: undefined, strikeTime: undefined,
    strikeX: undefined, strikeY: undefined, strikeReach: undefined, stagger: undefined,
    legCut: undefined, legSide: undefined, crownCut: undefined, armCut: undefined,
    armSide: undefined, lostArm: undefined, lostLeg: undefined, missingLegs: undefined,
    practiceDummy: undefined, bridgeUntil: undefined, chargeX: undefined, chargeY: undefined,
    chargeTime: undefined, warningDuration: undefined, statusWeapon: undefined,
    statusPower: undefined, statusSource: undefined, wound: undefined, tracks: undefined,
    tissue: undefined, bleeding: undefined, bleedWeapon: undefined, bleedPower: undefined,
    wetUntil: undefined, hexUntil: undefined, curseUntil: undefined, curseBonus: undefined,
    woundWeapon: undefined, woundPower: undefined, woundShares: undefined, temper: undefined,
    temperAt: undefined, captainCast: undefined, raider: undefined, needles: undefined,
    bulk: undefined, gilded: undefined, denizen: undefined, bug: undefined, slowed: undefined,
    gustUntil: undefined, crossUntil: undefined, nails: undefined, rung: undefined, shed: undefined,
    gored: undefined, reaped: undefined,
  }
}

function createProjectile(id: number): Projectile {
  return {
    bornTick: -1,
    offHand: false,
    id,
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    radius: 0,
    friendly: false,
    weapon: 'enemy',
    element: 'physical',
    damage: 0,
    life: 0,
    hitsRemaining: 0,
    previousTarget: -1,
  }
}

function createPickup(id: number): Pickup {
  return {
    id,
    active: false,
    x: 0,
    y: 0,
    kind: 'xp',
    value: 0,
    ox: 0,
    oy: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    spinX: 0,
    spinY: 0,
    spinZ: 0,
    rarity: 0,
    landed: true,
    bounces: 0,
    claimed: false,
    born: 0,
  }
}

const cultist = (e: Enemy) =>
  !e.temper && (e.breed === 'veil' || e.breed === 'acolyte' || e.guise === 'acolyte')

const frosted = (enemy: Enemy) => enemy.chill > 0 || (enemy.statusTime > 0 && enemy.statusElement === 'ice')

/** Ticks between two waves of a full Tide family. */
const ATTUNED_TIDE = 14 * 60

// Only the self-contained Forge drill can opt into small, short-lived pools.
const forgeTrial = Symbol()
export class CombatSim {
  readonly player: Player
  readonly pet: Companion | null
  readonly enemies: Enemy[]
  readonly projectiles: Projectile[]
  private readonly flying: LiveSlots
  readonly pickups: Pickup[]
  readonly events: CombatEvent[] = []
  readonly guardian?: RingDuel
  // Only a live renderer can defer the encounter while media streams.
  ringBodyReady = true
  readonly hearthWard?: HearthWard
  readonly hitBack?: HitBack
  finale?: WardenFinale
  private finaleAvailable: boolean
  // The level pulse can cross 5%. Pick the earned card first, then start
  // the camera and the full input window without another combat tick.
  private afterCards?: WardenFinale | RingDuel
  // Hold a cancelled wind-up while the card is dealt. Keep the camera and
  // the input window on finale, which starts only after the choice.
  get queuedKeeper() {
    const pending = this.afterCards
    return pending instanceof WardenFinale && pending.afterIndex !== undefined ? pending : undefined
  }
  private readonly ownedKinds: readonly string[]
  private readonly fieldGuns: NonNullable<CombatOptions['fieldGuns']>
  readonly route: boolean
  private readonly unlockedManuals?: readonly WeaponId[]
  readonly objectives: CombatObjective[]
  private static readonly order = [0, 3, 1, 4, 2]
  get activeObjective() {
    if (!this.route) return this.objectives.find((o) => !o.complete)
    for (const i of CombatSim.order) if (!this.objectives[i].complete) return this.objectives[i]
    return undefined
  }
  get gatesCleared() {
    return this.route && this.phase === 3 && this.objectives[2].complete
  }
  get bossGoal() {
    return Math.round(BOSS_KILLS * (1 + 0.12 * (this.stage - 1)))
  }
  /** Kills that break the seal on a passage, cumulative across the map. */
  passageGoal(objective: CombatObjective) {
    if (this.stage === 1 && this.preparationBlocked && objective.id === 'door1') return RETURN_RELAY_KILLS
    const index = objective.id === 'door2' ? 1 : 0
    return Math.round(SEAL_KILLS[index] * (1 + 0.12 * (this.stage - 1)))
  }
  /** Seconds until a sealed passage opens on its own, or 0 once it can be charged. */
  sealRemaining(objective: CombatObjective | undefined) {
    if (!this.route || !objective || objective.kind !== 'passage' || objective.complete) return 0
    if (objective.id === 'door2' && this.hearths?.complete) return 0
    if (this.kills >= this.passageGoal(objective)) return 0
    return Math.max(0, SEAL_SECONDS - (this.elapsed - this.sectorStarted))
  }
  private sectorStarted = 0
  private hearths?: FireWatch
  /** A trial temporarily owns the HUD. Keep earned progress frozen until it ends. */
  get fireWatch() {
    if (!this.hearths || this.phase !== 2 || !this.objectives[1].complete || this.trial) return
    if (this.sealRemaining(this.objectives[4]) > 0) return this.hearths
  }
  get securedFires() {
    if (this.phase === 2 && this.hearths?.complete) return this.hearths
  }
  /** Endless depth, starting at 1; 0 outside Endless. */
  get depth() {
    return this.endless ? 1 + Math.floor(this.elapsed / DEPTH_SECONDS) : 0
  }
  /** Score multiplier for the current Endless depth. */
  get depthBonus() {
    return this.endless ? 1 + 0.25 * (this.depth - 1) : 1
  }
  private reachedDepth = 1
  private lullUntil = 0
  private wardenDepth = 1
  /** Stacks of Overdrive taken this run. */
  overdrive = 0
  /** What she carries of wood, stone and the rest. */
  readonly securedLoot: Record<Good, number> = { wood: 0, stone: 0, ore: 0, scrap: 0, essence: 0, goldOre: 0 }
  readonly cardLevels: Record<string, number> = {}
  readonly loadout: WeaponId[]
  private readonly expedition: boolean
  private readonly discoveries: { id: string; rarity: string; level?: number; mod?: 'prime' | 'mend' }[]
  private readonly counted: Readonly<Partial<Tally>>
  /** Deeds still to be done. */
  private sealed: readonly Deed[]
  /** What this run has counted, and the cards its deeds have opened. */
  readonly hunt = emptyHunt()
  readonly study?: WeaponStudy
  readonly tally: Tally = emptyTally()
  readonly unsealed: string[] = []
  /** The card a deed has just opened. It is shown in the next hand. */
  private freshCard?: string
  private readonly bonuses: NonNullable<CombatOptions['bonuses']>
  private readonly cyber: ReturnType<typeof cyberStats>
  private readonly watch: number
  private readonly shore: number
  sunWard = 0
  lureUntil = 0
  private lureX = 0
  private lureY = 0
  private tideImage(mirror: boolean) {
    if (this.inCamp || this.pursuit || this.shore < (mirror ? 6 : 4)) return
    const frames = mirror ? 75 : 36
    if (this.lureUntil >= this.tick + frames) return
    this.lureX = this.player.x
    this.lureY = this.player.y
    this.lureUntil = this.tick + frames
    this.garbAct(mirror ? 'reflection' : 'tide', this.lureX, this.lureY, frames * STEP, 'ice')
  }
  private readonly kestrel: boolean
  /** The family she wears all six pieces of. */
  readonly garb?: SetId
  private readonly wicker: boolean
  private readonly herla: boolean
  private readonly barrow: boolean
  /** Herla's horn: kills since it last sounded, and the tick its call dies away. */
  hornCount = 0
  hornUntil = 0
  /** Wicker husks about to burst. A fixed ring, so a chain through a crowd allocates nothing. */
  private readonly husks = Array.from({ length: 24 }, () => ({ x: 0, y: 0, at: -1, element: 'fire' as ElementId }))
  private nextHusk = 0
  private readonly bastion: boolean
  private readonly baseReach: number
  private readonly resonance: number
  private readonly haste: number
  private readonly grit: number
  private readonly luck: number
  private coinState: number
  private ironCue = 0
  private goldUntil = 0
  private windUntil = 0
  private stepsToGust = 0
  private get fieldLuck() {
    return this.cardLevels.luckycoin
      ? this.luck + coinLuck(this.weight('luckycoin'), this.pathRanks.luckycoin) : this.luck
  }
  /** Redraws left on the level-up screen (Second Look). */
  rerolls = 0
  /** Cards the player may send away for the rest of the run. */
  banishes = 0
  private readonly banished = new Set<string>()
  /** Hands dealt since a full row was last offered another place. */
  private slotWait = 0
  private callingDue = false
  private readonly deal: () => number
  private frenzyStacks = 0
  private frenzyTime = 0
  /** Artifacts: one family of three gives one power, counted and timed here. */
  readonly attuned: Attuned | undefined
  private attunedCount = 0
  /** The road taken this run. */
  calling?: CallingId
  readonly rite: FeatRun = quietFeat()
  readonly relic: FeatRun = quietFeat()
  readonly call: FeatRun = quietFeat()
  /** How full each power is, 0 to 1. */
  riteCharge = 0
  relicCharge = 0
  callCharge = 0
  readonly relicPower: CombatOptions['relic']
  private heldRite = false
  private heldRelic = false
  readonly spirits: Spirit[] = Array.from({ length: 56 }, () => ({
    active: false,
    kind: 'wisp',
    x: 0,
    y: 0,
    z: 1,
    vx: 0,
    vy: 0,
    life: 0,
    damage: 0,
    rest: 0,
    born: 0,
  }))
  private nextSpirit = 0
  private giftCount = 0
  private giftReady = 0
  private giftHealed = 0
  /** Where gifts are due. They land on the next tick, never inside the blow that earned them. */
  private readonly giftX = new Float32Array(8)
  private readonly giftY = new Float32Array(8)
  private giftsDue = 0
  private attunedReady = 0
  private attunedRush = 0
  private attunedX = 0
  private attunedY = 0
  private attunedDue = false
  get attractRadius() {
    const scent = this.petSignal.kind === 'scent' && this.petSignal.until > this.tick
    return (this.keepsake === 6 ? .65 : 0) + (scent ? 0.25 * this.pathRank('trail-nose', 'p4') : 0) +
      this.baseReach + this.strength('field') * 0.65 + this.strength('scavenger') * 0.4 +
      0.18 * this.pathRank('field', 'p1') + 0.22 * this.pathRank('scavenger', 'p1') +
      (this.player.health < this.player.maxHealth / 2 ? 0.4 * this.pathRank('field', 'p5') : 0)
  }
  /**
   * What Liv is worth before any card, blessing or rune of this run, in the
   * units the fight itself uses. The profile page reads it; tests hold it to
   * what really happens in combat.
   */
  get standing() {
    // The handling fractions close that share of the gap to the wanted speed every tick.
    const settle = (share: number) => Math.log(0.1) / Math.log(1 - share) / 60
    return {
      health: this.player.maxHealth,
      guard: this.player.maxGuard,
      guardRecovery: recoveryRate(this.skills.includes('brace'), this.training.footing),
      taken: 1 - 0.012 * this.grit,
      damage: this.damageScale,
      rate: this.baseAttackSpeed,
      attacksPerSecond: (weapon: WeaponId) => this.manualRate(weapon),
      hit: (weapon: WeaponId) => WEAPON_SPECS[weapon].damage * this.damageScale * this.weaponScale(weapon),
      charge: 1 + this.resonance + (this.skills.includes('surge') ? 0.35 : 0),
      speed: runSpeed(this.baseMoveSpeed),
      takeoff: settle(this.handling.acceleration),
      stopping: settle(this.handling.braking),
      turning: settle(this.handling.steering),
      strafe: this.handling.strafe,
      retreat: this.handling.retreat,
      dash: this.baseDashMultiplier,
      reach: this.attractRadius,
      cooldown: this.relayRecovery * (this.skills.includes('pulse') ? 0.9 : 1) * (1 - 0.015 * this.haste),
      luck: LUCKY_RUNE + 0.004 * this.fieldLuck,
      manualSlots: this.manualSlots,
      automaticSlots: this.automaticSlots,
      passiveSlots: this.passiveSlots,
      dodge: this.dodgeChance,
      area: this.area,
      affliction: this.affliction,
      rerolls: this.rerolls,
    }
  }
  private readonly tuning: NonNullable<CombatOptions['tuning']>
  private tuned(id: SurvivorPowerId, slot: number) {
    return ((this.tuning[id] ?? 0) & (1 << slot)) !== 0
  }
  private readonly skills: readonly string[]
  private readonly favorite?: WeaponId
  private readonly katanaStart: boolean
  rift: { x: number; y: number; ticks: number; radius: number } | null = null
  private nextRift = 1800
  private surgeTicks = 0
  private stabElement: ElementId = 'physical'
  private stabTick = 0
  private stabX = 0
  private stabY = 0
  kills = 0
  dodges = 0
  wingKills = 0
  perfectReloads = 0
  timberHits = 0
  charge = 0
  get dualSMG() {
    return this.currentWeapon === 'smg' && this.prestige.rank >= 1
  }
  private volleys = 0
  private steady = false
  private steadyUntil = 0
  get dualPistols() {
    return this.currentWeapon === 'pistol' && this.skills.includes('dual-wield')
  }
  get specialTier() {
    return this.canSpecial ? Math.min(3, Math.floor(this.charge / 4)) : 0
  }
  private spellReadyAt = 0
  get reloadSpell() {
    return this.currentWeapon !== 'katana' && !this.perimeter && !this.trainingOpening ? this.origin.spell?.id : undefined
  }
  get spellReady() {
    return this.tick >= this.spellReadyAt
  }
  get spellTicksLeft() {
    return Math.max(0, this.spellReadyAt - this.tick)
  }
  private reloadDuration = 1
  private reloadAttempt: 'open' | 'miss' | 'lock' = 'open'
  primed = false
  get lockLimit() {
    return Math.min(0.95, lockEnd(this.reloadDuration) + 0.03 * this.pathRank('tempo', 'p4') / this.reloadDuration)
  }
  get reloadPhase() {
    if (!this.player.reloadTimer) return this.primed ? 'primed' : 'idle'
    if (this.reloadAttempt !== 'open') return this.reloadAttempt
    return this.reloadProgress < lockStart ? 'draw' : this.reloadProgress <= this.lockLimit ? 'gold' : 'late'
  }
  get canTimeReload() {
    return this.player.reloadTimer > 0 && this.reloadAttempt === 'open'
  }
  private attackDuration = 1
  get canReload() {
    const p = this.player
    return (
      this.currentWeapon !== 'katana' &&
      !p.reloadTimer &&
      ((this.currentWeapon === 'glassgun' && this.glassHeat === 100 && p.magazine > 0) ||
        (p.reserve > 0 && p.magazine < p.maxMagazine))
    )
  }
  get reloadProgress() {
    return this.player.reloadTimer > 0 ? limit(1 - this.player.reloadTimer / this.reloadDuration, 0, 1) : 0
  }
  get readiness() {
    return this.player.reloadTimer > 0 ? this.reloadProgress : limit(1 - this.attackTimer / this.attackDuration, 0, 1)
  }
  readonly powerLevels: Readonly<Record<SurvivorPowerId, number>>
  readonly stage: number
  /** How far above its first meeting this map is fought, 0 to 12. */
  readonly threat: number
  readonly fieldHero: CampaignHero
  readonly hard: boolean
  readonly eclipse: boolean
  readonly afterIndex?: number
  readonly dragon: boolean = false
  readonly letter?: WindLetter
  get windLine() {
    return this.letter && this.phase === 1 && this.objectives[0].complete &&
      !this.objectives[3].complete && !this.bossSpawned ? this.letter : undefined
  }
  private takeoff = -SKY_WAIT
  get flightAge() {
    const age = this.tick - this.takeoff
    return this.dragon && age >= 0 && age < SKY_TICKS && !this.finale &&
      !this.guardian?.cinematic && !this.burrow.grip.active && this.player.health > 0 ? age : -1
  }
  get flightLift() { return lift(this.flightAge) }
  get wingReady() { return this.dragon && this.tick >= this.takeoff + SKY_WAIT }
  get wingSeconds() { return Math.max(0, Math.ceil((this.takeoff + SKY_WAIT - this.tick) / 60)) }
  // Heading is committed when the breath starts. Renderers can read the
  // same vector during the short tail, independent of the next aim input.
  wingX = 0
  wingY = 1
  wingReach = 6.5
  wingFire = -100
  private breathAt = -100
  get flameAge() { return this.flightAge - this.breathAt }
  private dragonBreath() {
    const age = this.flightAge
    if (age !== 48 && age !== 112 && age !== 176) return
    const p = this.player, a = this.wingX = p.aimX, b = this.wingY = p.aimY
    this.wingFire = this.tick
    this.breathAt = age
    // Probe the centre of the visible jet without striking a harvest node.
    const cover = this.traceScenery?.(p.x,p.y,p.x+6.5*a,p.y+6.5*b,0)
    this.wingReach = 6.5 * (cover !== undefined && Number.isFinite(cover) ? limit(cover,0,1) : 1)
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe?.active) continue
      const x = foe.x - p.x, y = foe.y - p.y
      const d = a*x + b*y
      if (d < 0 || d > 6.2 + foe.radius || Math.abs(x*b - y*a) > .28 + d*.31 + foe.radius) continue
      // A foe at the open edge of the cone can still be hit past cover
      // on its centre line. Check individual targets only on the three pulses.
      if (this.origin.blastBlocked?.(p.x,p.y,foe.x,foe.y)) continue
      const power = (21 - Math.min(6, d)) * this.damageScale
      this.hit(foe, power, 'censer', 'fire', a, b, 'core', 'pet')
      if (this.finale || this.status !== 'active') return
    }
  }
  readonly sounding?: Sounding
  /** The souvenir is packed once. Only one of its two effects may be active. */
  readonly souvenir?: number
  readonly keepsake?: number
  readonly crewLesson?: number
  private nuraUntil = 0
  private lightPulse = false
  private nextFlask = 0
  get keeper() { return afterWarden(this.afterIndex, this.stage) }
  get wardenName() { return this.keeper?.name ?? wardenNames[this.stage - 1] }
  get arrivalHeal() { return this.keepsake === 1 ? 24 : 16 }
  get onBoard() { return !!this.sounding?.boarding }
  private readonly heroMarks: number
  readonly endless: boolean
  readonly duration: number
  readonly pursuit: boolean
  readonly perimeter: boolean
  readonly arenaRadius: number

  status: RunStatus = 'active'
  endReason: 'defeat' | 'timeout' | null = null
  /** What landed the last blow, for the recall report. */
  fallenTo = ''
  defeatMove?: LessonAttack
  defeatGuard?: GuardTrace
  phase = 1
  tick = 0
  private readonly responses = new Responses()
  score = 0
  combo = 0
  bestChain = 0
  get chainRemaining() {
    return this.combo > 0 ? this.chainTimer / 3.25 : 0
  }
  multiplier = 1
  level = 1
  xp = 0
  xpRequired = 24
  cardChoices: CardChoice[] = []

  private randomState: number
  /** A separate stream for how drops scatter, so loot never shifts the rest of a seeded run. */
  private scatterState: number
  /** The bestiary's stream, its clock, and a bit mask of the breeds met so far. */
  private wildState: number
  private nextBeast = 0
  private nextKing = SPECIES.king.from
  private met = 0
  private readonly bladeElement?: ElementId
  private gem(kind: number, weapon: WeaponId | 'enemy' = this.currentWeapon) {
    return (this.origin.bodyGems?.[kind] ?? 0) + (weapon === 'enemy' ? 0 : (this.origin.stones?.[weapon]?.[kind] ?? 0))
  }
  ammoFor(id: WeaponId | 'enemy') {
    if (id === 'enemy') return 'standard'
    return this.origin.weaponAmmo?.[id] ?? this.origin.ammo ?? 'standard'
  }
  get ammo() {
    return this.ammoFor(this.currentWeapon)
  }
  private readonly trainingOpening: boolean
  private readonly traceScenery: CombatOptions['traceScenery']
  private readonly sweepScenery: CombatOptions['sweepScenery']
  private readonly hunterReady: CombatOptions['hunterReady']
  private readonly creatureReady: CombatOptions['creatureReady']
  private readonly activePowerLevels: Record<SurvivorPowerId, number>
  private readonly nextPowerTick: Record<SurvivorPowerId, number> = {
    ...armTicks(id => isFieldTerrain(id) ? 26 : 15),
    ...trialTicks(id => isTrialTerrain(id) ? 24 : 12),
    aura: 46,
    meteor: 12,
    waterfall: 30,
    quake: 28,
    pyre: 25,
    orbit: 22,
    lightning: 19,
    rift: 33,
    nova: 25,
    blades: 20,
    lodestar: 24,
    sunbee: 12,
    sandclock: 16,
    scythe: 26,
    ravens: 24,
    sunwheel: 20, bonefan: 12, frostchain: 30, scarab: 25, prismray: 18,
    bramble: 23, geyser: 26, sundial: 29, mire: 32, avalanche: 34,
    hands: 40,
    totem: 30,
    hexes: 10,
    bell: 36,
  }
  /** The blades around Liv and the scythe in her wake, for the fight and the picture alike. */
  readonly arsenal = new Arsenal()
  readonly terrainPowers = new TerrainPowers()
  readonly fieldStrikes = new FieldStrikes()
  readonly autoRelics = new AutoRelics()
  readonly flies: Flies
  /** The last map's host: his acts, and everything of his that burns. */
  readonly host: Host
  private readonly hall: Hall
  private hostBody?: Enemy
  private readonly hive: Hive = this.openHive()
  private readonly ground: Ground = this.lendGround()
  /** How hard Liv is running, 0 to 1. */
  stride = 0
  private near = 0
  readonly blades: Blades = { count: 0, radius: 0, angle: 0, until: 0 }
  readonly scythe: Scythe = { began: -1000, from: 0, span: 1, radius: 0, back: false }
  private lungeX = 0
  private lungeY = 0
  private lungeTicks = 0
  /** Ticks each power waits after its latest cast, so the HUD can draw a true dial. */
  private readonly powerWait: Record<SurvivorPowerId, number> = {
    ...armTicks(() => 1),
    ...trialTicks(() => 1),
    aura: 1,
    meteor: 1,
    waterfall: 1,
    quake: 1,
    pyre: 1,
    orbit: 1,
    lightning: 1,
    rift: 1,
    nova: 1,
    blades: 1,
    lodestar: 1,
    sunbee: 1,
    sandclock: 1,
    scythe: 1,
    ravens: 1,
    sunwheel: 1, bonefan: 1, frostchain: 1, scarab: 1, prismray: 1,
    bramble: 1, geyser: 1, sundial: 1, mire: 1, avalanche: 1,
    hands: 1,
    totem: 1,
    hexes: 1,
    bell: 1,
  }
  private dashWait = 1
  private readonly arcTargets = new Set<number>()
  private meteorImpact: {
    cluster?: { x: number; y: number; radius: number }[]
    echo?: boolean
    x: number
    y: number
    tick: number
  } | null = null
  private shockSource: { x: number; y: number; key: number } | null = null
  private nextLode = 0
  private nextFault = 0
  private get faultThreshold() {
    return (this.cardLevel('fault') === MAX_RANK ? 5 : 8) - this.pathRank('fault', 'p1')
  }
  private get seamDelay() {
    return 48 - 3 * this.pathRank('lode', 'p3')
  }
  private nextShockTick = 0
  private shockCharge = 0
  private readonly baseElement: ElementId
  private readonly handling: Handling
  private readonly baseMoveSpeed: number
  private readonly baseDamage: number
  private readonly baseAttackSpeed: number
  private readonly baseDashMultiplier: number
  private readonly magazines: Record<WeaponId, number>
  private readonly reserves: Record<WeaponId, number>
  private readonly eventPool: CombatEvent[] = []
  private readonly enemyFree: number[]
  private readonly projectileFree: number[]
  private readonly pickupFree: number[]
  private readonly activeEnemies: Enemy[] = []
  private readonly activeProjectiles: Projectile[] = []
  private readonly activePickups: Pickup[] = []
  private spawnTimer = 0
  private awayFromHearth = false
  private nextTrainingWindup = 0
  private nextVolley = 0
  private volleyRecovery = 0
  private readonly stoneCrossfire: boolean

  glassVolley(kind: EnemyKind) {
    return this.passage?.stage === 2 && !this.passage.archive && (kind === 'shooter' || kind === 'seer')
  }

  /** Only ordinary shooters. Named creatures and bosses own their attack choreography. */
  lockedVolley(e: Enemy) {
    return !e.breed && (e.kind === 'shooter' || e.kind === 'seer') && (this.stoneCrossfire || this.glassVolley(e.kind))
  }
  private trainingRecoveryDropped = false
  private readonly cadenceDebt: Partial<Record<WeaponId, number>> = {}
  // Level-up surges advance the scene clock while held triggers are paused.
  // Holstered weapons must use the same time base as the one in hand.
  private weaponTick = 0
  private readonly holstered: Partial<Record<WeaponId, { until: number; duration: number }>> = {}
  private attackTimer = 0
  private dryFallback?: WeaponId
  private drawingSince = -1
  get spearCharge() {
    return this.drawingSince < 0 ? 0 : Math.min(1, (this.tick - this.drawingSince) / 12)
  }
  glassHeat = 0
  private readonly impactNormal = { x: 0, y: 0 }
  private readonly reflection = { x: 0, y: 0 }
  readonly weaver = new Weaver()
  private readonly wireCut = (e: Enemy, amount: number, element: ElementId, dx: number, dy: number) => {
    if (this.status === 'active' && !this.finale) this.hit(e, amount, 'foldbow', element, dx, dy, 'leg', 'wire')
  }
  readonly bankSight = { active: false, x: 0, y: 0, dx: 0, dy: 0 }
  private updateBankSight() {
    const sight = this.bankSight
    sight.active = false
    if (this.currentWeapon !== 'glassgun' || !this.traceScenery || this.player.reloadTimer > 0) return
    const { x, y, aimX, aimY } = this.player
    const distance = beamRange(!!this.pathRank('glassgun', 'technique'))
    const normal = this.impactNormal
    normal.x = normal.y = 0
    const t = this.traceScenery(x + 0.42 * aimX, y + 0.42 * aimY, x + distance * aimX, y + distance * aimY, 0, normal)
    if (t === undefined || !(t >= 0 && t <= 1)) return
    sight.active = true
    sight.x = x + (0.42 + t * (distance - 0.42)) * aimX
    sight.y = y + (0.42 + t * (distance - 0.42)) * aimY
    const r = reflect({ x: aimX, y: aimY }, normal, this.reflection)
    sight.dx = r.x
    sight.dy = r.y
  }
  private chainTimer = 0
  private lastSource = ''
  private parryTimer = 0
  private guardRaised?: number
  private parrySpent = false
  private counterTimer = 0
  private dashTimer = 0
  private dodgeWindow = 0
  private focusTicks = 0
  get timeScale() {
    return this.status === 'active' && !this.inCamp && this.focusTicks > 0 ? 0.46 : 1
  }
  get riposteReady() {
    return this.counterTimer > 0
  }
  perfectDodges = 0
  /** One step closer to a deed. The card it opens is hers in the same moment. */
  private count(id: TallyId, amount = 1) {
    this.tally[id] = id === 'chain' || id === 'level' ? Math.max(this.tally[id], amount) : this.tally[id] + amount
    if (!this.sealed.length) return
    for (const deed of this.sealed) {
      if (deed.count !== id || reached(id, this.counted[id] ?? 0, this.tally[id]) < deed.goal) continue
      const card = SEALED.find((c) => c.id === deed.card)!
      this.sealed = this.sealed.filter((d) => d !== deed)
      this.discoveries.push({ id: card.id, rarity: card.rarity })
      this.unsealed.push(card.id)
      this.freshCard = card.id
      const event = this.emit('unsealed', this.player.x, this.player.y, 1.2)
      if (event) event.message = card.id
      // A single coin pile or chain can pass multiple discovery thresholds.
    }
  }

  /** What is left of a foe's pace in the cold, or while the black sand runs. */
  private drag(foe: Enemy) {
    let frost = 1
    for (let i = 0; i < this.frostFields.length; i++) {
      const field = this.frostFields[i]
      if (Math.hypot(field.x - foe.x, field.y - foe.y) < 2.4) {
        frost = .78
        break
      }
    }
    return (
      frost *
      (foe.bridgeUntil && this.tick < foe.bridgeUntil ? 0.85 : 1) *
      (frosted(foe) ? 0.52 - 0.03 * this.pathRank('winter-gift','p3') : 1) *
      (this.tick < (foe.gustUntil ?? 0) ? .6 : 1) *
      (this.tick < (foe.slowed ?? 0) ? (foe.kind === 'boss' ? 0.7 : 0.34 - 0.05 * this.pathRank('hourglass', 'p3')) : 1)
    )
  }

  private readonly omens = new OmenState()
  private omenCue(id: Omen, radius: number, x = this.player.x, y = this.player.y) {
    const event = this.emit('power', x, y, .14, radius)
    if (event) event.source = id
  }

  // Count whole seconds of the same clock that drives the run, including
  // a level burst. Card choices, finishing prompts and boarding pay no time.
  private advanceClock() {
    this.tick++
    if (this.profileRun && this.tick % 60 === 0 && !this.onBoard) this.count('seconds')
  }

  // A purse can settle on the very last frame, even after the clock stops.
  private bankCoins(amount: number) {
    this.spoils.coins += amount
    if (this.profileRun && amount > 0) this.count('coins', amount)
  }

  /** What the passives of the shelf keep an eye on. */
  private sense() {
    if (this.cardLevels.momentum) {
      const pace = Math.hypot(this.moveVX, this.moveVY) / (runSpeed(this.baseMoveSpeed) || 1)
      if (pace > 0.6 - 0.1 * this.pathRank('momentum', 'p4')) {
        const gain = (1 + 0.2 * this.pathRank('momentum', 'p1')) / (fused(this.cardLevels, 'momentum') ? 0.8 : 1.6)
        this.stride = Math.min(1, this.stride + STEP * gain)
      } else this.stride = Math.max(0, this.stride - STEP * 2.2 * (1 - 0.25 * this.pathRank('momentum', 'p2')))
    }
    if (this.cardLevels.cornered && this.tick % 6 === 0) {
      this.near = 0
      const rangeSq = (3.5 + 0.45 * this.pathRank('cornered', 'p2')) ** 2
      const limit = this.corneredLimit
      for (const foe of this.activeEnemies)
        if ((foe.x - this.player.x) ** 2 + (foe.y - this.player.y) ** 2 < rangeSq && ++this.near === limit) break
    }
  }

  private evade(power = 0) {
    if (!this.dodgeWindow || this.inCamp || this.status !== 'active' || this.pursuit) return
    this.dodgeWindow = 0
    this.answer(power)
    this.perfectDodges++
    // Queue the pulse until contacts have resolved, sharing one wave with
    // Countercall. A long dash can evade several hits but only answers once.
    if (this.fieldHero === 'sera') this.answerPower += pulseDamage(this.heroMarks) * this.damageScale
    if (this.shore === 6) this.tideImage(true)
    this.count('slips')
    if (this.kestrel) this.player.dashCooldown *= 0.5
    if (this.crewLesson === 4) this.player.dashCooldown = 0
    if (this.attuned === 'time') {
      this.player.dashCooldown = 0
      this.attunedRush = this.tick + 180
    }
    this.focusTicks = 14
    this.counterTimer = this.fieldHero === 'sera' ? 1.4 : 0.8
    const gained = Math.min(12 - this.charge, this.cyber.relay ? 3 : 2)
    this.charge += gained
    this.addScore(125, 'parry')
    this.emit('evade', this.player.x, this.player.y, 0.34, gained, this.player.aimX, this.player.aimY)
  }
  private dashVX = 0
  private dashVY = 0
  private moveVX = 0
  private moveVY = 0
  private readonly nest: () => number
  /** What the dead carry, apart from every other roll. */
  private readonly pockets: () => number
  private readonly fieldYield = new FieldYield()
  private heldCall = false
  bossSpawned = false
  private bossSince = 0
  private bossExposed = 0
  private heldDash = false
  private heldSpecial = false
  private heldBlock = false
  private heldReload = false
  private heldSwap = false
  private readonly profileRun: boolean
  readonly oneHand: boolean
  readonly canDash: boolean
  readonly canSpecial: boolean
  manualSlots: number
  automaticSlots: number
  passiveSlots: number
  private readonly evasion: number
  private readonly spread: number
  private readonly venom: number
  private hunterPaid=false
  private nextHunt = 35 * 60
  private huntDue() {
    return this.profileRun && (this.route || this.endless) && this.tick >= this.nextHunt &&
      !this.hunter?.active && (this.hunterReady?.() ?? true)
  }
  readonly burrow = new Burrow()
  readonly shafts = new Shafts()
  private readonly waves = new WaveDirector()
  private nextPack = 18 * 60
  private nextDive = 36 * 60
  private hunter?: Enemy
  // Visual anticipation only. Never queue another attack after the aim stick is released.
  nextBladeStep = 0
  readonly swordLength: number
  private lastForm: Cut = ''
  get bladeIndex() {
    return this.currentWeapon === 'katana' && this.weaponTick <= this.followUntil
      ? this.katanaChain || this.swordLength : 0
  }
  get bladeLabel() {
    const index = this.bladeIndex
    if (!index) return this.swordLength + ' CUTS'
    switch (this.lastForm) {
      case 'draw': return 'DRAW'
      case 'crosscut': return 'REVERSAL'
      case 'plunge': return 'PLUNGE'
      case 'spin': return 'ORBIT'
      case 'rising': return 'RISE'
      case 'stab': return 'THRUST'
      default: return swordBeats[index - 1].short
    }
  }
  private katanaChain = 0
  private followUntil = -1
  private frostCuts = 0
  private readonly sword = new SwordInput()
  private lastCut = -100
  private tailwind = 0
  private fragmentTick = 0
  private salvageTick = 0
  private cauteryTick = 0
  private cleanHits = 0
  private criticals = 0
  private haloPulse = 0
  private aftershockAt = 0
  private aftershockX = 0
  private aftershockY = 0
  private reserveBoost = 0
  private salvageBoost = 0
  private readonly slotTraining: Record<SlotKind, SlotTraining[]> = { manual: [], automatic: [], passive: [] }
  private redline = 0
  private fieldRunes = 0
  private forageRunes = 0
  private salvageCoins = 0
  private afterwind = 0
  private readonly pathRanks: Record<string, Partial<Record<PathId, number>>> = {}
  private readonly pathSeed: number
  private readonly allocations: Record<string, Allocation> = {}
  allocation(id: string): Allocation {
    return { ...(this.allocations[id] ?? { form: false, force: 0, tempo: 0 }) }
  }
  hasForm(id: string) {
    return this.allocations[id]?.form === true
  }
  optionsFor(card: CardChoice, all = false) {
    return pathsFor(
      card,
      this.pathSeed ^ Math.imul(this.level, 1729),
      this.pathRanks[card.id] ?? {},
      all,
    )
  }
  pathRank(id: string, path: PathId) {
    return this.pathRanks[id]?.[path] ?? 0
  }
  private readonly relayRecovery: number
  private vulnerable?: Enemy
  get canExecute() {
    return !!this.vulnerable?.active && this.currentWeapon === 'katana' && this.player.specialCooldown <= 0
  }
  private markElite() {
    this.vulnerable = undefined
    if (this.currentWeapon !== 'katana' || !this.skills.includes('execution')) return
    let reach = 3.1
    for (const e of this.activeEnemies) {
      if (
        !e.active ||
        (e.breed ? fieldSpec(e.breed, e.raider).grade : RUNE_GRADE[e.kind]) < 2 ||
        e.health / e.maxHealth > (e.kind === 'boss' ? 0.08 : 0.25)
      )
        continue
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y)
      if (d < reach) {
        this.vulnerable = e
        reach = d
      }
    }
  }
  private execute(enemy: Enemy) {
    const p = this.player
    const d = Math.hypot(enemy.x - p.x, enemy.y - p.y) || 1
    p.aimX = (enemy.x - p.x) / d
    p.aimY = (enemy.y - p.y) / d
    p.invulnerable = Math.max(p.invulnerable, 0.42)
    p.specialCooldown = .38
    // Executing an elite is a separate action. Never shorten the recovery
    // of the ordinary cut that left the target vulnerable.
    if (this.attackTimer < .38) this.attackTimer = this.attackDuration = .38
    this.emit('attack', p.x, p.y, 1, 2.1, p.aimX, p.aimY, 'katana', 'electric', 'head', enemy.kind, 'execution')
    this.hit(enemy, enemy.health * 2 + 1, 'katana', 'physical', p.aimX, p.aimY, 'head', 'execution')
    this.vulnerable = undefined
  }

  private lastObjectiveTick = -1
  readonly urns: Vessel[]
  /** Ground that kills, and the sealed caches of every sector. */
  readonly traps: Trap[] = []
  readonly caches: Cache[] = []
  /** What Liv has picked up for her weapons. It is hers whether or not she makes it home. */
  readonly spoils: Spoils & { eggs: Egg[] } = { couplings: 0, coins: 0, finds: [], eggs: [] }
  trapKills = 0
  scarabsCaught = 0
  private readonly fortune: () => number
  private readonly teeth: Trap[] = []
  private teethPhase = 0
  readonly goldFlight: GoldFlight
  private nextScarab = 0
  private scarabs = 0
  scarab?: Enemy

  /** Trial stones, one to a sector, and the war chests that wait to be opened. */
  readonly altars: Altar[] = []
  readonly shrines: (Shrine | undefined)[] = []
  private attackBlessing = 1
  private autoRecovery = 1
  private skillRecovery = 1
  get activeShrine() {
    if (!this.route || this.bossSpawned || this.guardian?.foe || this.finale || this.trial) return
    const shrine = this.shrines[this.phase - 1]
    return shrine?.lit === undefined ? shrine : undefined
  }
  readonly chests: WarChest[] = []
  readonly champions: Enemy[] = []
  trial?: Trial
  /** What the chest that is open right now gave her. The run waits until it has been seen. */
  haul?: Haul
  chestsOpened = 0
  trialsWon = 0
  championsSlain = 0
  private nextChampion: number = CHAMPION.first
  private lastTemper?: TemperId
  private nextCaptain: number = CAPTAIN.first
  private lastCaptain?: Captain
  private openGround?: (x: number, y: number, radius: number) => boolean

  /** Set out the caches and traps of a sector. The game calls it again once the scenery stands, so nothing grows inside a rock. */
  furnish(phase: number, clear?: (x: number, y: number, radius: number) => boolean) {
    if (this.passage || !this.expedition || this.perimeter || this.pursuit || !this.profileRun || this.trainingOpening)
      return
    const keep = [
      ...this.objectives.map((o) => ({ x: o.x, y: o.y, clear: this.sounding ? 4.4 : 3.6 })),
      ...(this.afterIndex === 7 && phase === 3 ? [{x: 8, y: -26.5, clear: 3.6}] : []),
      ...this.urns.filter((u) => u.phase === phase).map((u) => ({ x: u.x, y: u.y, clear: 1.6 })),
    ]
    if (clear && !this.sounding && this.route && phase === (this.stage % 2 ? 1 : 2)) {
      const preferred = vaultSites[this.stage - 1]
      // Try the same site first when returning to the surface. If a tree,
      // landmark or resource occupies it, search nearby ground in a spiral.
      for (let i = 0; i < 96; i++) {
        const d = Math.sqrt(i) * 1.25
        const x = preferred.x + d * Math.cos(i * 2.4),
          y = preferred.y + d * Math.sin(i * 2.4)
        const r = Math.hypot(x, y)
        if (
          r < 6 ||
          r > this.arenaRadius - 3 ||
          keep.some((o) => Math.hypot(o.x - x, o.y - y) < o.clear + 1.4) ||
          !clear(x, y, 1.6)
        )
          continue
        this.inscription = { x, y }
        break
      }
      keep.push({ ...this.vaultSite, clear: 2.5 })
    }
    const goal = this.route && this.objectives[phase - 1]
    const approach = goal ? { x: goal.x * 0.58, y: goal.y * 0.58 } : undefined
    // A replay, a simulation or a new run may furnish before the scene is loaded.
    // Keep shrines and light trails off the wall even without a World callback.
    if (!clear && this.route && !this.sounding && this.stage === 2 && phase === 1)
      clear = (x, y, room) => !this.inEnclosures || tepeSpace(x, y, room)
    const laid = furnish(this.pathSeed, this.stage, phase, this.arenaRadius, keep, clear, approach)
    if (this.route && !this.sounding && this.stage === 3 && phase === 2 && !this.objectives[1].complete) {
      const fires = new FireWatch()
      keep.push({ ...laid.altar, clear: fires.radius }, { ...laid.cache, clear: 1.5 })
      if (laid.shrine) keep.push({ ...laid.shrine, clear: 2 })
      for (const trap of laid.traps) keep.push({ ...trap, clear: 1.5 })
      this.hearths = fires.place(keep, clear) ? fires : undefined
      // The main route owns its four watch fires. Never displace one for a side trial.
      const beacon = laid.altar.beacon
      if (beacon && this.hearths?.sites.some(p =>
          (p.x - beacon.x) ** 2 + (p.y - beacon.y) ** 2 < (fires.core + ALTAR.flame) ** 2)) {
        laid.altar.beacon = undefined
        laid.altar.trial = 'watch'
      }
    }
    const others = this.traps.filter((t) => t.phase !== phase),
      sealed = this.caches.filter((c) => c.phase !== phase)
    this.traps.splice(0, Infinity, ...others, ...laid.traps)
    const spent = this.caches.find(c => c.phase === phase && c.openedAt >= 0)
    this.caches.splice(0, Infinity, ...sealed, spent ?? laid.cache)
    // A redraw after a vault trip must not recreate a used or resting
    // stone, or detach a running trial from its live objective.
    const previous = this.altars.find(a => a.phase === phase)
    if (!previous || (previous.state === 'waiting' && !previous.readyAt))
      this.altars.splice(0, Infinity, ...this.altars.filter((a) => a.phase !== phase), laid.altar)
    // A rebuild can move an unreachable site, never reopen a spent one.
    if (this.shrines[phase - 1]?.lit === undefined) this.shrines[phase - 1] = laid.shrine
    this.openGround = clear ?? this.openGround
    this.teethPhase = 0
  }

  /** Everything within `reach` of a blow that a trap answers to. */
  private strikeTraps(x: number, y: number, reach: number, aimX = 0, aimY = 0, minDot = -1) {
    for (const trap of this.traps) {
      if (trap.phase !== this.phase || trap.kind === 'teeth') continue
      const dx = trap.x - x,
        dy = trap.y - y,
        d = Math.hypot(dx, dy)
      if (d <= reach + TRAP[trap.kind].radius && (minDot <= -1 || dx * aimX + dy * aimY >= d * minDot))
        this.spring(trap)
    }
    for (const cache of this.caches) {
      if (cache.phase !== this.phase || cache.openedAt >= 0) continue
      const dx = cache.x - x,
        dy = cache.y - y,
        d = Math.hypot(dx, dy)
      if (d <= reach + 0.6 && (minDot <= -1 || dx * aimX + dy * aimY >= d * minDot)) this.openCache(cache)
    }
  }

  private spring(trap: Trap) {
    if (this.tick < trap.readyAt || trap.litAt) return
    if (trap.rockfall) {
      // The fastening breaks immediately. Further shots pass beneath the falling load.
      trap.readyAt = Infinity
      trap.litAt = this.tick + ROCKFALL.fuse
      const cue = this.emit('warning', trap.x, trap.y, 1.4, ROCKFALL.reach, 0, 0, 'enemy')
      if (cue) cue.source = 'rockfall'
      return
    }
    if (trap.kind === 'bloom') {
      // It swells before it bursts: time enough to step back, or to lead one more foe to it.
      trap.litAt = this.tick + TRAP.bloom.fuse
      const event = this.emit('warning', trap.x, trap.y, 0.4, TRAP.bloom.reach, 0, 0, 'enemy', bloomElement(this.stage))
      if (event) event.source = 'bloom'
      return
    }
    trap.usedAt = this.tick
    trap.readyAt = this.tick + TRAP.stone.rest
    this.arcTargets.clear()
    let x = trap.x,
      y = trap.y
    for (let i = 0; i < TRAP.stone.links; i++) {
      const foe = this.nearestEnemy(x, y, i ? TRAP.stone.jump : TRAP.stone.reach, this.arcTargets)
      if (!foe) break
      this.arcTargets.add(foe.id)
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.max(0.01, Math.hypot(dx, dy))
      x = foe.x
      y = foe.y
      this.emitPower('lightning', x, y, foe.z + 0.7, Math.max(0.9, d), dx / d, dy / d, 'electric')
      this.trapHit(foe, 'stone', dx / d, dy / d, 1 - i * 0.07, 'electric')
    }
    const event = this.emit('rune', trap.x, trap.y, 1.4, 1, 0, 0, 'enemy', 'electric')
    if (event) event.source = 'stone'
  }

  /** The land strikes as hard as Liv does, and never less than a fair share of what it hits. */
  private trapHit(foe: Enemy, kind: Trap['kind'] | 'urn' | 'rockfall', dx: number, dy: number, weight: number, element: ElementId) {
    const spec = kind === 'urn' ? SHATTER : kind === 'rockfall' ? ROCKFALL : TRAP[kind]
    const big = foe.kind === 'boss' ? 0.05 : foe.kind === 'brute' || foe.hunter || foe.breed === 'king' ? 0.4 : 1
    const damage = Math.max(spec.damage * this.damageScale * Math.min(1, big + 0.4), foe.maxHealth * spec.share * big)
    this.hit(foe, damage * weight, 'enemy', element, dx, dy, 'core', kind)
  }

  private nextShatter = Infinity
  private scatterShards() {
    this.nextShatter = Infinity
    for (const urn of this.urns) {
      if (!urn.burstAt || urn.phase !== this.phase) continue
      if (this.tick < urn.burstAt) {
        this.nextShatter = Math.min(this.nextShatter, urn.burstAt)
        continue
      }
      urn.burstAt = undefined
      const { x, y } = urn
      for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
        const foe = this.activeEnemies[i]
        if (!foe?.active || foe.z > 1.1 || foe.gilded || foe === this.guardian?.foe) continue
        const dx = foe.x - x, dy = foe.y - y, d = Math.hypot(dx, dy)
        if (d > SHATTER.reach + foe.radius || this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
        const nx = d > 0.01 ? dx / d : this.player.aimX, ny = d > 0.01 ? dy / d : this.player.aimY
        const weight = limit(1.16 - d * 0.16, 0.6, 1)
        if (foe.kind !== 'boss') {
          foe.knockX += nx * 8 * weight
          foe.knockY += ny * 8 * weight
        }
        this.trapHit(foe, 'urn', nx, ny, weight, 'physical')
        if (this.finale || this.status !== 'active') return
      }
      // Fragments can set off a bloom or a stone, but never open a cache or grant another blessing.
      for (const trap of this.traps)
        if (trap.phase === this.phase && trap.kind !== 'teeth' &&
            (x - trap.x) ** 2 + (y - trap.y) ** 2 <= SHATTER.reach ** 2 &&
            !this.origin.blastBlocked?.(x, y, trap.x, trap.y)) this.spring(trap)
    }
  }

  private updateTraps() {
    for (const trap of this.traps) {
      if (trap.phase !== this.phase || !trap.litAt || this.tick < trap.litAt) continue
      trap.litAt = 0
      trap.usedAt = this.tick
      if (trap.rockfall) {
        const { x, y } = trap
        const cue = this.emit('explosion', x, y, 0.25, ROCKFALL.reach, 0, 0, 'enemy')
        if (cue) cue.source = 'rockfall'
        for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
          const foe = this.activeEnemies[i]
          if (!foe?.active || foe.z > 2.6) continue
          const dx = foe.x - x, dy = foe.y - y, distance = Math.hypot(dx, dy)
          if (distance > ROCKFALL.reach + foe.radius || this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
          const scale = 1 / Math.max(0.1, distance)
          this.trapHit(foe, 'rockfall', dx * scale, dy * scale, limit(1.3 - 0.24 * distance, 0.5, 1), 'physical')
        }
        continue
      }
      trap.readyAt = this.tick + TRAP.bloom.rest
      const element = bloomElement(this.stage)
      const event = this.emit('explosion', trap.x, trap.y, 0.3, TRAP.bloom.reach, 0, 0, 'rocket', element)
      if (event) event.source = 'bloom'
      for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
        const foe = this.activeEnemies[i]
        if (!foe?.active) continue
        const dx = foe.x - trap.x,
          dy = foe.y - trap.y,
          d = Math.max(0.1, Math.hypot(dx, dy))
        if (d > TRAP.bloom.reach + foe.radius) continue
        const push = foe.kind === 'boss' ? 1 : 8.5 * (1 - 0.18 * d)
        foe.knockX += (dx / d) * push
        foe.knockY += (dy / d) * push
        this.trapHit(foe, 'bloom', dx / d, dy / d, limit(1.15 - d * 0.16, 0.5, 1), element)
      }
      // The next bloom over catches it.
      this.strikeTraps(trap.x, trap.y, TRAP.bloom.reach)
    }
    if (this.teethPhase !== this.phase) {
      this.teethPhase = this.phase
      this.teeth.length = 0
      for (const trap of this.traps) if (trap.kind === 'teeth' && trap.phase === this.phase) this.teeth.push(trap)
    }
    const p = this.player
    for (const cache of this.caches) {
      if (cache.phase !== this.phase || cache.openedAt >= 0) continue
      const near = (cache.x - p.x) ** 2 + (cache.y - p.y) ** 2 < (CACHE_REACH + 0.5) ** 2
      if (!near) cache.taken = false
      cache.worked = cache.taken ? cache.worked + 1 : Math.max(0, cache.worked - 2)
      if (cache.worked >= CACHE_TICKS) this.openCache(cache)
    }
  }

  /** A foe thrown across a bed of teeth stays on it. */
  private impale(foe: Enemy) {
    if (!this.teeth.length || foe.gilded || foe.z > 1.1 || (foe.gored ?? 0) > this.tick) return false
    const speed = Math.hypot(foe.knockX, foe.knockY)
    if (speed < IMPALE_SPEED) return false
    for (const bed of this.teeth) {
      if ((foe.x - bed.x) ** 2 + (foe.y - bed.y) ** 2 > TRAP.teeth.radius ** 2) continue
      bed.usedAt = this.tick
      foe.gored = this.tick + TRAP.teeth.rest
      const dx = foe.knockX / speed,
        dy = foe.knockY / speed
      foe.knockX *= 0.2
      foe.knockY *= 0.2
      this.trapHit(foe, 'teeth', dx, dy, 1, 'physical')
      return !foe.active
    }
    return false
  }

  private openCache(cache: Cache) {
    if (cache.openedAt >= 0) return
    cache.openedAt = this.tick
    const { x, y, grade } = cache
    const from = this.activePickups.length
    const event = this.emit('objective', x, y, 0.6, 1, 0, 0, this.currentWeapon, 'physical', 'core', undefined)
    if (event) {
      event.source = 'cache'
      event.message = FIND_GRADES[grade] + ' cache'
      event.power = grade
    }
    for (let i = 0; i < (grade > 2 ? 2 : 1); i++) this.spawnPickup(x, y, 'coupling', 1, 0, 0, 0.35)
    if (this.fortune() < 0.34 + 0.14 * grade) this.spawnPickup(x, y, 'find', 1, 0, 0, 0.4, Math.min(5, grade))
    for (let i = 0; i < 3; i++) this.spawnPickup(x, y, 'coin', 1 + grade, 0, 0, 0.4)
    for (let i = 0; i < 2 + grade; i++)
      this.spawnPickup(x, y, 'xp', RUNE_XP[Math.min(3, grade)], 0, 0, 0.5, Math.min(3, grade))
    this.spawnPickup(x, y, 'scrap', 4 + 2 * grade, 0, 0, 0.3)
    const stock = cacheStock(this.pockets(), grade, this.securedLoot, this.route)
    this.spill(stock.kind, stock.amount, x, y)
    // Opening a cache by hand guarantees its contents even with a fresh magnet.
    if (Math.hypot(this.player.x-x,this.player.y-y)<=CACHE_REACH)
      for(let i=from;i<this.activePickups.length;i++) this.activePickups[i]!.claimed=true
  }

  /** A foe rises above its kind: larger, tougher, with a power of its own and a small court. */
  private crown(enemy: Enemy, temper: TemperId) {
    const plain =
      ENEMIES.grunt.health * (enemy.maxHealth / (enemy.breed ? SPECIES[enemy.breed] : ENEMIES[enemy.kind]).health)
    enemy.temper = temper
    enemy.bulk = CHAMPION.bulk
    enemy.radius *= CHAMPION.bulk
    enemy.maxHealth = Math.round(Math.max(enemy.maxHealth * CHAMPION.health, plain * CHAMPION.least))
    enemy.health = enemy.maxHealth
    enemy.temperAt = this.tick + (isCaptain(temper) ? CAPTAIN.opening : 150)
    this.champions.push(enemy)
    const { name } = temperOfFoe(temper)!
    const event = this.emit('warning', enemy.x, enemy.y, 1, 1, 0, 0, 'enemy', 'physical', 'core', enemy.kind)
    if (event) {
      event.source = 'champion'
      event.message = name
      event.breed = enemy.breed
      event.guise = enemy.guise
    }
  }

  /** Bring a champion in from the edge of sight. */
  private callChampion(scheduled = false) {
    const crest = this.fortune()
    const bearing = this.fortune() * TWO_PI
    // From the second minute on it can be one of the hunted creatures.
    const breeds = BREEDS.filter((b) => b !== 'king' && b !== 'cantor' && (this.met >> BREEDS.indexOf(b)) & 1)
    const roll = this.fortune()
    const captain = scheduled && !this.trainingOpening && this.traps.length && !this.trial &&
      !this.champions.length && this.elapsed >= this.nextCaptain
      ? pickCaptain((crest + roll) % 1, this.lastCaptain) : undefined
    // Reuse a body already in the chapter's cast. If it is still streaming,
    // a regular champion takes this slot and the captain remains eligible.
    const breed = captain === 'orsa' ? 'acolyte' : captain === 'veyr' ? (this.realm === 2 ? 'quiet' : 'hexer')
      : this.elapsed > 100 && roll < 0.6 ? breeds[Math.floor((roll / 0.6) * breeds.length)] : undefined
    const kind: EnemyKind = breed ? SPECIES[breed].kind : roll > 0.8 ? 'brute' : 'grunt'
    const ready = !breed || !this.creatureReady || this.creatureReady(breed)
    const temper = ready && captain ? captain : pickTemper(crest, this.lastTemper)
    // The marked altar needs a real target even if the whole cast is offline.
    // A Gravebinder ships in the game and can carry the same champion rules.
    if (!this.spawnEnemy(ready ? kind : 'grunt', 8.2, bearing, ready ? breed : undefined, 'single') &&
        (scheduled || !this.spawnEnemy('brute', 8.2, bearing))) return false
    const enemy = this.activeEnemies[this.activeEnemies.length - 1]!
    if (enemy.swarm) {
      // It is no runner of a pack: give it back the size and the health of its kind.
      enemy.swarm = false
      enemy.radius = ENEMIES.grunt.radius
      enemy.maxHealth = Math.ceil(enemy.maxHealth / SWARM_HEALTH)
    }
    this.lastTemper = temper
    if (isCaptain(temper)) {
      this.lastCaptain = temper
      this.nextCaptain = this.elapsed + CAPTAIN.gap
    }
    this.crown(enemy, temper)
    for (let i = 0; i < 4; i++) this.spawnEnemy('grunt', 8.4 + (i % 2) * 0.7, bearing + (i - 1.5) * 0.15)
    return true
  }

  /** A captain commits its weapon to a two-beat attack. The ordinary
   * strike clock is driven to contact on the first beat and cannot also
   * spend a melee hit or shoot a volley over the painted ground. */
  private stepCaptain(foe: Enemy, id: Captain) {
    const p = this.player
    const cast = foe.captainCast
    const interrupted = foe.held > 0 || (foe.stagger ?? 0) > 0 || foe.z > .1
    const element = id === 'orsa' ? 'fire' : 'ice'
    if (!cast) {
      if (interrupted || foe.strike !== undefined || this.tick < foe.temperAt! ||
        Math.hypot(p.x - foe.x, p.y - foe.y) > CAPTAIN.range ||
        this.origin.blastBlocked?.(foe.x, foe.y, p.x, p.y)) return
      const plan = foe.captainCast = captainCast(id, foe, p)
      const first = plan.marks[0]!
      foe.strike = 0
      foe.strikeX = first.dx
      foe.strikeY = first.dy
      foe.strikeTime = 0
      foe.telegraph = first.at * STEP
      foe.temperAt = this.tick + CAPTAIN.cooldown
      const warn = this.emit('warning', foe.x, foe.y, 1, 1, first.dx, first.dy, 'enemy', element)
      if (warn) warn.source = id
      return
    }
    if (!interrupted && foe.strike !== undefined) {
      const t = ++cast.age, impact = cast.marks[0]!.at
      const wind = SPECIES[foe.breed!].strikes[0]!.windup
      foe.strikeTime = t <= impact ? wind * t / impact : wind + (t - impact) * STEP
      foe.telegraph = Math.max(0, impact - t) * STEP
      for (const mark of cast.marks) {
        if (t !== mark.at) continue
        const hit = this.emit('rupture', mark.x, mark.y, .16, mark.radius, mark.dx, mark.dy, 'enemy', element)
        if (hit) {
          hit.source = id
          hit.strikeReach = mark.reach
        }
        if (captainHit(mark, p) && !this.origin.blastBlocked?.(foe.x, foe.y, p.x, p.y)) {
          this.hurt(12 + this.phase * 2, false, 'champion', p.x - foe.x, p.y - foe.y, foe)
          if (!foe.active) return
        }
      }
      if (t < cast.marks.at(-1)!.at) return
    }
    foe.captainCast = undefined
    foe.strike = undefined
    foe.telegraph = 0
    foe.attackTimer = Math.max(foe.attackTimer, .72)
  }

  private updateChampions() {
    if (
      this.elapsed >= this.nextChampion &&
      this.champions.length < CHAMPION.most &&
      !this.bossSpawned &&
      this.elapsed >= this.lullUntil &&
      this.activeEnemies.length < 170
    ) {
      if (this.callChampion(true)) this.nextChampion = this.elapsed + CHAMPION.gap + this.fortune() * CHAMPION.spread
      else this.nextChampion = this.elapsed + 3
    }
    const p = this.player
    for (const foe of this.champions) {
      if (!foe.active) continue
      const { temper } = foe
      if (isCaptain(temper)) {
        this.stepCaptain(foe, temper)
        continue
      }
      if (temper === 'blood') {
        if (this.tick >= foe.temperAt! && foe.health < foe.maxHealth) {
          foe.health = Math.min(foe.maxHealth, foe.health + foe.maxHealth * CHAMPION.mend * STEP)
          if (this.tick % 40 === 0) this.emit('surge', foe.x, foe.y, 0.1, 1.2, 0, 0, 'enemy', 'poison')
        }
        continue
      }
      if (temper === 'stone' || foe.held > 0 || (foe.stagger ?? 0) > 0) continue
      const dx = p.x - foe.x,
        dy = p.y - foe.y,
        d = Math.max(0.01, Math.hypot(dx, dy))
      if (temper === 'gale') {
        // It leans into every step that is not part of a blow.
        if (d > 1.7 && !foe.telegraph && !foe.chargeTime && foe.strike === undefined) {
          foe.x += (dx / d) * STEP * 1.5
          foe.y += (dy / d) * STEP * 1.5
        }
        continue
      }
      if (this.tick < foe.temperAt! || d > 11) continue
      foe.temperAt = this.tick + CHAMPION.pulse
      if (temper === 'storm') {
        const turn = this.fortune() * TWO_PI
        for (let i = 0; i < 9; i++) {
          const a = turn + (i / 9) * TWO_PI
          this.spawnProjectile(
            foe.x,
            foe.y,
            0.7,
            Math.cos(a),
            Math.sin(a),
            4.6,
            8 + this.phase,
            false,
            'enemy',
            'electric',
            0.15,
            2.3,
            1,
          )
        }
        this.emit('surge', foe.x, foe.y, 0.1, 1.8, 0, 0, 'enemy', 'electric')
      } else if (temper === 'cinder') this.mark(foe.x, foe.y, 2.35, CHAMPION.warning, 'fire')
      else
        for (let i = 1; i <= 4; i++)
          this.mark(foe.x + (dx / d) * i * 1.9, foe.y + (dy / d) * i * 1.9, 1.05, 24 + i * 11, 'ice')
    }
    for (const b of this.blasts) {
      if (!b.at || this.tick < b.at) continue
      b.at = 0
      this.emit('rupture', b.x, b.y, 0.16, b.radius, 0, 0, 'enemy', b.element)
      if (Math.hypot(p.x - b.x, p.y - b.y) < b.radius + p.radius * 0.5) {
        this.hurt(13 + this.phase * 3, false, 'champion', p.x - b.x, p.y - b.y)
      }
    }
  }
  /** Marks on the ground that burst when their time is up. A fixed handful, used over and over. */
  readonly blasts = Array.from({ length: 12 }, () => ({
    x: 0,
    y: 0,
    radius: 0,
    from: 0,
    at: 0,
    element: 'fire' as ElementId,
  }))
  private mark(x: number, y: number, radius: number, ticks: number, element: ElementId) {
    const spare = this.blasts.find((b) => !b.at)
    if (spare) Object.assign(spare, { x, y, radius, element, from: this.tick, at: this.tick + ticks })
  }

  /** A chest falls out of the air. When too many lie about, the poorest gives way. */
  dropChest(x: number, y: number, source: ChestSource, floor = 0, release: 'sealed' | 'burst' = 'sealed') {
    if (!this.traps.length) return
    const grade = chestGrade(this.fortune(), this.endless ? this.depth : this.stage + this.phase - 2, this.fieldLuck, floor)
    // Never against a stone: she has to get round it, and the camera has to see it.
    if (this.openGround && !this.openGround(x, y, 1.5))
      search: for (let r = 1.4; r < 4; r += 1.4)
        for (let i = 0; i < 8; i++) {
          const nx = x + Math.cos((i * Math.PI) / 4) * r,
            ny = y + Math.sin((i * Math.PI) / 4) * r
          if (Math.hypot(nx, ny) > this.arenaRadius - 1.6 || !this.openGround(nx, ny, 1.5)) continue
          x = nx
          y = ny
          break search
        }
    const edge = Math.min(1, (this.arenaRadius - 1.6) / Math.max(0.01, Math.hypot(x, y)))
    const waiting = this.chests.filter((c) => !c.burst && c.openedAt < 0)
    if (release === 'sealed' && waiting.length >= MOST_CHESTS) {
      const poorest = waiting.reduce((a, b) => (b.grade < a.grade ? b : a))
      this.chests.splice(this.chests.indexOf(poorest), 1)
    }
    this.chests.push({
      x: x * edge,
      y: y * edge,
      phase: this.phase,
      grade,
      source,
      burst: release === 'burst' && (source === 'champion' || source === 'king' || source === 'hunter'),
      droppedAt: this.tick,
      worked: 0,
      openedAt: -1,
    })
    // The landing particles and sound both read this value. Keep the seal neutral.
    const event = this.emit('objective', x * edge, y * edge, 0.6, 0)
    if (event) event.source = 'chest'
  }

  /** The lid within reach of her hand: a war chest first, then the nearest cache. */
  atHand?: WarChest | Cache
  /** One press is enough. The hand goes to the lid and the rest happens by itself. */
  private reachForLids(hand: boolean) {
    const p = this.player
    let far = CHEST_REACH ** 2
    this.atHand = undefined
    for (const chest of this.chests) {
      const d = (chest.x - p.x) ** 2 + (chest.y - p.y) ** 2
      if (chest.burst || chest.openedAt >= 0 || chest.phase !== this.phase || d >= far || this.tick - chest.droppedAt < 40) continue
      far = d
      this.atHand = chest
    }
    if (!this.atHand) {
      far = CACHE_REACH ** 2
      for (const cache of this.caches) {
        const d = (cache.x - p.x) ** 2 + (cache.y - p.y) ** 2
        if (cache.openedAt >= 0 || cache.phase !== this.phase || d >= far) continue
        far = d
        this.atHand = cache
      }
    }
    if (hand && this.atHand) this.atHand.taken = true
  }

  private updateChests() {
    const p = this.player
    for (let i = this.chests.length - 1; i >= 0; i--) {
      const chest = this.chests[i]!
      if (chest.openedAt >= 0) {
        if (this.tick - chest.openedAt > 9 * 60) this.chests.splice(i, 1)
        continue
      }
      if (chest.phase !== this.phase) {
        // What she left behind waits where the next sector begins.
        chest.phase = this.phase
        chest.x = p.x + Math.cos(i * 2.1) * 2.4
        chest.y = p.y + Math.sin(i * 2.1) * 2.4
        chest.droppedAt = this.tick
        continue
      }
      if (this.tick - chest.droppedAt < 40) continue
      if (chest.burst) {
        if (this.status === 'active') this.openChest(chest)
        continue
      }
      const near = (chest.x - p.x) ** 2 + (chest.y - p.y) ** 2 < (CHEST_REACH + 0.5) ** 2
      if (!near) chest.taken = false
      chest.worked = chest.taken ? chest.worked + 1 : Math.max(0, chest.worked - 2)
      // Its light throws back whoever crowds round it, so nobody stands before the lens when it opens.
      if (chest.worked === 5 && !chest.woken) {
        chest.woken = true
        this.shockwave(5, 0, chest)
      }
      if (chest.worked < CHEST_TICKS || this.status !== 'active') continue
      this.openChest(chest)
      return
    }
  }

  /** The same table and upgrade path for sealed and impact-opened chests. */
  private openChest(chest: WarChest) {
    if (chest.openedAt >= 0) return
    const firstFind = this.spoils.finds.length
    chest.openedAt = this.tick
    this.chestsOpened++
    this.count('chests')
    const { grade } = chest
    const gifts: Gift[] = []
    // Leave room on the seven-seat mobile reveal for the egg, token, weapon, part and outfit.
    const rolls = chest.source === 'ringbreaker' ? 2 : CHEST_GIFTS[grade]!
    for (let i = 0; i < rolls; i++) {
      const { manuals, powers, passive, own } = this.deck()
      const all = [...own, ...powers, ...passive.filter((c) => !isAction(c.id) || c.id === this.action), ...manuals]
      const held = all.filter((c) => this.cardLevel(c.id) || this.loadout.includes(c.id as WeaponId))
      // What she carries comes first, then something new she has room for. Twice the same is the last resort.
      const other = (c: CardDefinition) => !gifts.some((g) => g.id === c.id)
      const fresh = held.filter(other)
      const strange = fresh.length ? fresh : all.filter(other)
      const pool = strange.length ? strange : held
      let def = pool[Math.floor(this.deal() * pool.length)] ?? OVERDRIVE
      // Automatic chest gifts cannot be declined. Keep the row, grade and
      // eligibility of the roll. A lesson takes priority only before level 2.
      const lesson = this.level === 1 ? this.favorite : undefined
      const plan = this.trackedSchool
      if ((lesson || plan) && !this.cardLevel(def.id)) {
        if (def.kind === 'manual') {
          const free = this.manualSlots - this.loadout.length
          const opening = lesson && !this.loadout.includes(lesson) ? pool.find(c => c.id === lesson) : undefined
          const focus = plan && !this.loadout.includes(plan) ? pool.find(c => c.id === plan) : undefined
          if (free === 1) def = opening ?? focus ?? def
          // Two distinct unheld choices need both places. If this roll
          // already fits either one, let it stand.
          else if (free === 2 && opening && focus && opening !== focus && def !== focus) def = opening
        } else if (plan && def.kind === 'power' && this.automaticCount + 1 === this.automaticSlots) {
          const partner = schools[plan].partner
          if (!this.cardLevel(partner)) def = pool.find(c => c.id === partner) ?? def
        }
      }
      const card = this.offer(def)
      if (def !== OVERDRIVE && card.nextLevel < MAX_RANK) {
        card.rarity = GRADES[grade]!
        card.worth = worth(card)
      }
      const paths = card.level && def !== OVERDRIVE ? rewardPaths(this, card) : []
      const quality = this.quality[card.id] ?? 0
      // It follows the path she has already taken furthest.
      const path = paths.length
        ? paths.reduce((a, b) => (this.pathRank(card.id, b.id) > this.pathRank(card.id, a.id) ? b : a))
        : undefined
      this.take(card, path?.id, true)
      gifts.push({
        id: card.id,
        title: card.title.replace('Fusion · ', '').replace('Evolution · ', ''),
        grade: card.rarity as Grade,
        from: card.level,
        to: card.nextLevel,
        path: path?.title,
        card,
        quality,
        pathId: path?.id,
      })
    }
    const coins = chestCoins(grade, this.fortune(), this.route)
    if (!chest.burst) this.bankCoins(coins)
    const egg = this.profileRun ? chestEgg(grade, this.nest) : undefined
    if (egg) {
      const exchange = eggExchange(egg.grade, (this.origin.petCount ?? 0) + this.spoils.eggs.length)
      this.spoils.eggs.push(egg)
      gifts.push({
        id: 'egg-' + egg.species,
        title: PETS[egg.species].name + ' egg',
        grade: GRADES[egg.grade]!,
        from: 0,
        to: 0,
        egg: true,
        ...(exchange ? { eggEssence: exchange } : {}),
      })
    }
    const ring = chest.source === 'ringbreaker'
    const stock = [...this.ownedKinds, ...this.spoils.finds.map((f) => f.kind)]
    const countKind = (kind: string) => stock.filter((k) => k === kind).length
    if (ring && this.profileRun) {
      this.spoils.tokens = 1
      gifts.push({ id: 'reliquary', title: 'Reliquary token', grade: 'Epic', from: 0, to: 0, token: true })
      const kind = [...FIELD_PARTS].sort((a, b) => countKind(a) - countKind(b))[0]
      const rarity = FIND_GRADES[grade]!
      this.spoils.finds.unshift({ kind, rarity })
      gifts.push({ id: kind, title: PART_NAMES[kind], grade: rarity as Grade, from: 0, to: 0, part: true })
      const gun = [...this.fieldGuns].sort((a, b) => countKind(a.kind) - countKind(b.kind))[0]
      if (gun && (!countKind(gun.kind) || this.nest() < 0.35)) {
        this.spoils.finds.unshift({ kind: gun.kind, rarity })
        gifts.push({ id: gun.kind, title: gun.label, grade: rarity as Grade, from: 0, to: 0, gun: true })
      }
    }
    if (this.profileRun && (ring || this.nest() < CHEST_WEAR[grade]!)) {
      let kind = fieldWear(this.stage, this.depth, this.nest(), this.nest())
      if (ring)
        for (let i = 0; i < 10 && countKind(kind); i++) {
          const alt = fieldWear(this.stage, this.depth, this.nest(), this.nest())
          if (countKind(alt) < countKind(kind)) kind = alt
        }
      // As good as the chest, or one step below.
      const rarity = FIND_GRADES[Math.max(0, grade - Number(this.nest() < 0.45))]!
      if (ring) this.spoils.finds.unshift({ kind, rarity })
      else this.spoils.finds.push({ kind, rarity })
      gifts.push({ id: kind, title: WEAR[kind].label, grade: rarity as Grade, from: 0, to: 0, gear: WEAR[kind].set })
    }
    // Top up the haul with distinct parts after rolling clothing and eggs. Prefer the least
    // owned parts, never duplicate the Ringbreaker's guaranteed part or fill another card slot.
    const minimum = minimumGifts(grade, ring)
    while (this.profileRun && gifts.length < minimum) {
      const candidates = FIELD_PARTS.filter((id) => !gifts.some((gift) => gift.id === id))
      const least = Math.min(...candidates.map(countKind))
      const pool = candidates.filter((id) => countKind(id) === least)
      const kind = pool[Math.floor(this.nest() * pool.length)]!
      const rarity = FIND_GRADES[Math.max(0, grade - 1)]!
      this.spoils.finds.push({ kind, rarity })
      gifts.push({ id: kind, title: PART_NAMES[kind], grade: rarity as Grade, from: 0, to: 0, part: true })
    }
    if (chest.burst) {
      this.burstChest(chest, coins, this.spoils.finds.splice(firstFind), gifts)
      return
    }
    // Nobody stays so near that they would stand between it and the eye.
    for (const e of this.activeEnemies) {
      const dx = e.x - chest.x,
        dy = e.y - chest.y,
        d = Math.max(0.01, Math.hypot(dx, dy))
      if (d > 2.6 || e.kind === 'boss') continue
      e.x += (dx / d) * (2.6 - d)
      e.y += (dy / d) * (2.6 - d)
    }
    this.haul = { grade, source: chest.source, gifts, coins, chest }
    this.mirrorBack = undefined
    this.cardChoices = []
    this.status = 'chest'
  }

  /** Scatter the actual purse in a fan. Collect after first contact with the
   * ground, even when the killing blow came from across the field. */
  private burstChest(chest: WarChest, coins: number, finds: Find[], gifts: Gift[]) {
    const { x, y, grade } = chest
    const count = 3 + grade
    const heading = Math.atan2(this.player.y - y, this.player.x - x)
    const previous = this.scatterState
    this.scatterState = (this.pathSeed ^ this.tick ^ 0x7d267d3b) || 1
    for (let i = 0; i < count + finds.length; i++) {
      const item = finds[i - count]
      const value = item ? 1 : Math.floor((coins + i) / count)
      const angle = heading + i * 2.4
      const drop = this.spawnPickup(x, y, item ? 'find' : 'coin', value, Math.cos(angle), Math.sin(angle),
        0.71 + (i % 3) * 0.13, item ? FIND_GRADES.indexOf(item.rarity) : grade)
      if (drop) {
        drop.claimed = true
        drop.parcel = item ?? 'gold'
      } else if (item) this.spoils.finds.push(item)
      else this.bankCoins(value)
    }
    this.scatterState = previous
    const event = this.emit('objective', x, y, 0.65, grade)
    if (event) {
      event.source = 'cache'
      const first = gifts[0]
      const exchange = gifts.find(g => g.eggEssence)?.eggEssence
      const lead = exchange ? 'Pen full · +' + exchange + ' essence'
        : first ? first.title + (first.to ? ' R' + first.to : '') : ''
      event.message = GRADES[grade] + ' · ' + coins + ' gold' +
        (lead ? ' · ' + lead : '') + (gifts.length > 1 ? ' +' + (gifts.length - 1) : '')
    }
  }

  private bankParcel(pickup: Pickup) {
    const parcel = pickup.parcel
    pickup.parcel = undefined
    if (parcel === 'gold') this.bankCoins(pickup.value)
    else if (parcel) {
      this.spoils.finds.push(parcel)
      return parcel
    }
  }

  /** A transition must not delete an earned parcel still in flight. */
  collectParcels() {
    for (let i = this.activePickups.length - 1; i >= 0; i--) {
      const p = this.activePickups[i]!
      if (!p.parcel) continue
      this.bankParcel(p)
      p.active = false
      this.pickupFree.push(p.id)
      this.activePickups.splice(i, 1)
    }
  }

  /** She has seen it. The fight goes on, with a moment to find her feet. */
  closeHaul() {
    if (this.status !== 'chest') return false
    this.haul = undefined
    this.status = 'active'
    this.player.invulnerable = Math.max(this.player.invulnerable, 1.1)
    this.shockwave(3.4, 0)
    return true
  }

  private updateTrials() {
    const shrine = this.activeShrine
    if (shrine && chargeShrine(shrine, this.player, this.tick)) {
      if (shrine.phase === 1) this.attackBlessing = 1 + shrine.percent / 100
      else if (shrine.phase === 2) this.autoRecovery = 1 - shrine.percent / 100
      else this.skillRecovery = 1 - shrine.percent / 100
      const event = this.emit('objective', shrine.x, shrine.y, 1, shrine.grade, 0, 0, 'enemy', 'electric')
      if (event) {
        event.source = 'shrine'
        event.message = GRADES[shrine.grade] + ' shrine · ' + shrine.benefit + ' this run'
      }
    }
    const p = this.player
    const { trial } = this
    if (!trial) {
      if (this.inDuel || this.finale || this.sounding?.choiceTitle) return
      for (const altar of this.altars) {
        if (altar.phase !== this.phase || altar.state !== 'waiting' || this.tick < altar.readyAt) continue
        const near = (altar.x - p.x) ** 2 + (altar.y - p.y) ** 2 < ALTAR.reach ** 2
        altar.worked = near ? altar.worked + 1 : Math.max(0, altar.worked - 2)
        if (altar.worked >= ALTAR.accept) this.beginTrial(altar)
      }
      return
    }
    const { altar, id } = trial
    trial.left--
    if (altar.phase !== this.phase) return this.endTrial(false)
    if (id === 'unscathed') trial.progress += STEP
    else if (id === 'twin') {
      if (kindleTwin(trial, p)) this.ritePulse(trial)
    } else if (id === 'circle') {
      if (Math.hypot(altar.x - p.x, altar.y - p.y) < ALTAR.circle) trial.progress += STEP
    } else if (id === 'ferry' && trial.carrying) {
      if ((altar.x - p.x) ** 2 + (altar.y - p.y) ** 2 <= ALTAR.reach ** 2) {
        trial.carrying = false
        trial.progress++
        const event = this.emit('rune', altar.x, altar.y, 1.2, 1, 0, 0, 'enemy', 'electric')
        if (event) event.source = 'light'
      }
    } else if (id === 'lights' || id === 'ferry')
      for (const light of trial.lights) {
        if (light.taken || (light.x - p.x) ** 2 + (light.y - p.y) ** 2 > 0.95) continue
        light.taken = true
        if (id === 'ferry') trial.carrying = true
        else trial.progress++
        const event = this.emit('rune', light.x, light.y, 0.8, 1, 0, 0, 'enemy', 'electric')
        if (event) event.source = 'light'
        if (trial.carrying) break
      }
    if (trial.progress >= trial.goal - 1e-6) this.endTrial(true)
    else if (trial.left <= 0) this.endTrial(false)
  }

  private beginTrial(altar: Altar) {
    if (this.inDuel || this.finale || this.trial || altar.state !== 'waiting' ||
        this.sounding?.choiceTitle || altar.readyAt > this.tick) return
    let id = altar.trial
    if (id === 'twin' && !altar.beacon) id = altar.trial = 'watch'
    if (id === 'marked') {
      if (!this.callChampion()) {
        // A full pool must neither start an unwinnable countdown nor assign
        // credit for a previous champion. Retry when the stone is approached.
        altar.worked = 0
        altar.readyAt = this.tick + 60
        return
      }
      this.nextChampion = Math.max(this.nextChampion, this.elapsed + 40)
      this.markedFoe = this.champions.at(-1)
    }
    const lights = id === 'lights' || id === 'ferry'
      ? layLights(altar.x, altar.y, this.arenaRadius, this.fortune, TRIALS[id].goal, this.openGround)
      : []
    // On exceptionally crowded ground give her a playable trial at the stone instead.
    if ((id === 'lights' || id === 'ferry') && lights.length !== TRIALS[id].goal) {
      lights.length = 0
      id = altar.trial = 'circle'
    }
    const rule = TRIALS[id]
    altar.state = 'running'
    altar.worked = 0
    this.trial = {
      altar,
      id,
      left: rule.seconds * 60,
      progress: 0,
      goal: rule.goal,
      lights,
    }
    this.spawnTimer = Math.min(this.spawnTimer, 0.2)
    const event = this.emit('objective', altar.x, altar.y, 0.6, 1)
    if (event) event.source = 'trial'
  }
  private ritePulse(t: Trial) {
    const target = trialSite(t)
    const event = this.emit('rune', target.x, target.y, 1.15, 1, 0, 0, 'enemy',
      t.id === 'twin' || outsideFlame(t) ? 'fire' : 'electric')
    if (event) event.source = 'light'
  }
  private markedFoe?: Enemy
  private countTrial(enemy: Enemy, byBlade: boolean) {
    const { trial } = this
    if (!trial) return
    if (trial.id === 'toll' || (trial.id === 'steel' && byBlade)) trial.progress++
    else if (trial.id === 'marked' && enemy === this.markedFoe) trial.progress = 1
    else if ((trial.id === 'watch' || trial.id === 'backdraft') &&
        !enemy.practiceDummy && !enemy.gilded && enemy.kind !== 'boss' && riteKill(trial, enemy, this.player)) {
      trial.progress++
      if (trial.progress % 2 === 0 && trial.progress < trial.goal) this.ritePulse(trial)
    }
  }
  private endTrial(won: boolean) {
    const { altar, id, left } = this.trial!
    this.trial = undefined
    this.markedFoe = undefined
    altar.state = 'waiting'
    altar.readyAt = this.tick + ALTAR.again
    if (won) {
      this.trialsWon++
      this.count('trials')
      this.addScore(900, 'objective')
      this.dropChest(altar.x, altar.y, 'trial', trialFloor(left, id))
      if (this.endless) {
        // Another stone rises somewhere else, with another question.
        altar.readyAt = this.tick + ALTAR.renew
        altar.trial = TRIAL_IDS[(TRIAL_IDS.indexOf(id) + 1 + Math.floor(this.fortune() * 4)) % TRIAL_IDS.length]!
        // A relocated Endless stone has no reserved second clearing.
        altar.beacon = undefined
        if (altar.trial === 'twin') altar.trial = id === 'watch' ? 'backdraft' : 'watch'
        for (let i = 0; i < 24; i++) {
          const a = this.fortune() * TWO_PI,
            r = 7 + this.fortune() * Math.max(1, Math.min(15, this.arenaRadius - 12))
          const x = Math.cos(a) * r,
            y = Math.sin(a) * r
          if (this.openGround && !this.openGround(x, y, 2.4)) continue
          altar.x = x
          altar.y = y
          break
        }
      } else altar.state = 'won'
    }
    const event = this.emit('objective', altar.x, altar.y, 0.6, won ? 2 : 0)
    if (event) event.source = won ? 'trial-won' : 'trial-lost'
  }

  /** The scarab crosses the field a few times a run. It is worth dropping everything for. */
  private callScarab() {
    if (this.scarabs >= SCARAB.most || this.tick < this.nextScarab || (this.scarab?.active && this.scarab.gilded))
      return
    if (this.bossSpawned || !(this.origin.flightReady?.('scarab') ?? true) ||
      !this.spawnEnemy('wing', 8.6, this.fortune() * TWO_PI, undefined, 'scarab')) return
    this.scarabs++
    this.nextScarab = this.tick + 60 * (SCARAB.stay + SCARAB.gap + this.fortune() * SCARAB.spread)
    const foe = this.activeEnemies[this.activeEnemies.length - 1]!
    this.scarab = foe
    foe.gilded = this.tick + SCARAB.stay * 60
    foe.shed = 0
    foe.shrike = false
    foe.radius = 0.62
    foe.z = 2.4
    foe.health = foe.maxHealth = Math.round(foe.maxHealth * SCARAB.health)
    const event = this.emit('warning', foe.x, foe.y, 1.4, 1, 0, 0, 'enemy', 'physical', 'core', 'wing', 'Golden Scarab')
    if (event) event.gilded = true
  }

  private flit(foe: Enemy) {
    const p = this.player
    const dx = foe.x - p.x,
      dy = foe.y - p.y,
      d = Math.max(0.01, Math.hypot(dx, dy)),
      left = foe.gilded! - this.tick,
      t = this.elapsed
    if (left <= 0) {
      // Out of patience: up and away.
      foe.z += STEP * 4.6
      foe.x += (dx / d) * STEP * 9
      foe.y += (dy / d) * STEP * 9
      if (foe.z > 9) {
        const event = this.emit(
          'warning',
          foe.x,
          foe.y,
          foe.z,
          0,
          0,
          0,
          'enemy',
          'physical',
          'core',
          'wing',
          'The scarab got away',
        )
        if (event) event.gilded = true
        this.releaseEnemy(foe)
      }
      return
    }
    // It circles Liv in a wavering ring, darting in close enough to be cut every few seconds.
    const want = 4.4 + 2.1 * Math.sin(t * 0.9 + foe.id) - (Math.sin(t * 0.47 + foe.id) > 0.72 ? 2.2 : 0)
    const turn = foe.id % 2 ? 1 : -1
    const pull = limit((want - d) * 0.9, -1, 1)
    const weave = 0.75 + 0.45 * Math.sin(t * 2.3)
    const vx = (dx / d) * pull - (dy / d) * turn * weave,
      vy = (dy / d) * pull + (dx / d) * turn * weave
    const speed = SCARAB.speed * (frosted(foe) ? 0.5 : 1) * STEP
    foe.x += vx * speed
    foe.y += vy * speed
    foe.chargeX = vx
    foe.chargeY = vy
    foe.z += (0.95 + 0.28 * Math.sin(t * 3.1) - foe.z) * 0.07
    const lost = Math.floor((1 - foe.health / foe.maxHealth) * 4)
    while (foe.shed! < Math.min(3, lost)) {
      foe.shed!++
      this.spawnPickup(foe.x, foe.y, 'xp', RUNE_XP[2], 0, 0, 0.4, 2)
      this.spawnPickup(foe.x, foe.y, 'coin', 2, 0, 0, 0.4)
    }
  }

  private crackScarab(x: number, y: number, dx: number, dy: number) {
    this.scarabsCaught++
    for (let i = 0; i < 5; i++) this.spawnPickup(x, y, 'xp', RUNE_XP[3], dx, dy, 0.35 + 0.08 * i, 3)
    for (let i = 0; i < 4; i++) this.spawnPickup(x, y, 'coin', 3, dx, dy, 0.3 + 0.1 * i)
    this.spawnPickup(x, y, 'coupling', 1, dx, dy, 0.3)
    this.spawnPickup(x, y, 'goldOre', 1, dx, dy, 0.4)
    if (this.fortune() < 0.55)
      this.spawnPickup(x, y, 'find', 1, dx, dy, 0.35, cacheGradeOf(this.fortune(), this.stage + this.phase))
  }

  private bagFind(grade: number) {
    const part = fieldPart(this.fortune())
    const find: Find = {
      // Half of what lies out here is something to wear, cut for whoever is buried under the map.
      kind: this.profileRun && this.nest() < 0.5 ? fieldWear(this.stage, this.depth, this.nest(), this.nest()) : part,
      rarity: FIND_GRADES[limit(grade, 0, 5)]!,
    }
    this.spoils.finds.push(find)
    return find
  }
  readonly blessingEnds = { wind: 0, ember: 0, tempo: 0 }
  private breakUrn(urn: Vessel) {
    if (urn.brokenAt >= 0) return
    urn.brokenAt = this.tick
    if (this.traps.length) {
      urn.burstAt = this.tick + SHATTER.ticks
      this.nextShatter = Math.min(this.nextShatter, urn.burstAt)
    }
    const id = urn.kind,
      boon = blessings[id]
    let text: string = boon.title
    if (id === 'heart') {
      if (this.player.health >= this.player.maxHealth) {
        this.xp += Math.ceil(this.xpRequired * 0.1)
        text = 'Full health · +10% of a rank'
      } else this.player.health = Math.min(this.player.maxHealth, this.player.health + 14)
    } else if (id === 'spark') this.xp += Math.ceil(this.xpRequired * 0.2)
    else if (id === 'crown') this.xp += this.xpRequired
    else {
      this.blessingEnds[id] = this.tick + boon.seconds * 60
      text += ' · ' + boon.seconds + ' s'
    }
    this.emit(
      'objective',
      urn.x,
      urn.y,
      0.65,
      1,
      this.player.aimX,
      this.player.aimY,
      this.currentWeapon,
      'physical',
      'core',
      undefined,
      text,
    )
  }
  private runeDamage = 0
  private runeMove = 0

  readonly passage?: Passage
  private readonly origin: CombatOptions
  private visitedArchive = false
  private child?: CombatSim
  /** One set of rescues per expedition, shared with the Archive while the surface is paused. */
  private spentRescues = { lastBreath: false, secondWind: false, barrow: false, buoy: false }
  chalkFracture = false
  afterice = false
  countercall = false
  prestige: Prestige
  private frostCount = 0
  frostFields: { x: number; y: number; until: number }[] = []
  private answerAt = 0
  private answerPower = 0
  private answer(power: number) {
    if (this.countercall && this.tick >= this.answerAt) {
      this.answerPower = power * 0.4
      this.answerAt = this.tick + 90
    }
  }
  witness?: Enemy
  mirrorStitch = false
  private breathUntil = 0
  readonly training: ReturnType<typeof stationStats>
  private readonly baseSteadyTicks: number
  get steadyTicks() {
    return Math.max(1, this.baseSteadyTicks - 3 * this.pathRank('still-hand', 'p1'))
  }
  private stillTicks = 0
  private stepWeight = 0
  private wasMoving = false
  storedHealth = 0
  // Keep the one-hit grade shield separate so it never blocks the Wristband's overheal.
  private gradeShield = 0
  private hitWards = 0
  private nextMagnet = 0
  private nextSeed = 0
  private guardsAwake = false
  get needleActive() {
    return !!this.origin.needle && this.canFindArchive
  }
  private wakeSurveyors() {
    if (this.guardsAwake || !this.needleActive) return
    const site = this.vaultSite
    const d = Math.hypot(this.player.x - site.x, this.player.y - site.y)
    if (d > 7) return
    this.guardsAwake = true
    const bearing = Math.atan2(site.y - this.player.y, site.x - this.player.x)
    this.spawnEnemy('ram', Math.max(4, d), bearing - 0.33)
    this.spawnEnemy('shooter', Math.max(4, d), bearing + 0.33)
    this.emit(
      'phase',
      site.x,
      site.y,
      0.2,
      1,
      0,
      0,
      'enemy',
      'physical',
      'core',
      undefined,
      'The needle wakes two guards',
    )
  }
  private takeHealth(amount: number) {
    const p = this.player
    const extra = p.health + amount - p.maxHealth
    p.health = Math.min(p.maxHealth, p.health + amount)
    if (this.origin.band && extra > 0 && !this.storedHealth) {
      this.storedHealth = Math.min(18, extra)
      this.emit(
        'phase',
        p.x,
        p.y,
        0.2,
        1,
        0,
        0,
        this.currentWeapon,
        'ice',
        'core',
        undefined,
        'Wristband · ' + Math.floor(this.storedHealth) + ' HP stored',
      )
    }
  }
  private mirrorReady = 0
  private inscription?: { x: number; y: number }
  get vaultSite() {
    return this.inscription ?? vaultSites[this.stage - 1] ?? vaultSites[0]
  }
  private chalkHits = 0
  private chalkReady = 0
  get canFindArchive() {
    return (
      this.route && !this.sounding &&
      this.stage <= 4 &&
      this.phase === (this.stage % 2 ? 1 : 2) &&
      !this.visitedArchive &&
      !this.guardian?.foe &&
      this.status === 'active' &&
      !this.trial
    )
  }
  get atArchive() {
    return this.canFindArchive && Math.hypot(this.player.x - this.vaultSite.x, this.player.y - this.vaultSite.y) < 1.9
  }
  private transferStock(other: CombatSim) {
    if (other.study) this.study?.transfer(other.study, this.tick, other.tick)
    Object.assign(other.magazines, this.magazines)
    Object.assign(other.reserves, this.reserves)
    other.player.weapon = this.currentWeapon
    other.dryFallback = this.dryFallback
    other.player.health = this.player.health
    other.player.maxGuard = this.player.maxGuard
    other.player.guard = this.player.guard
    other.storedHealth = this.storedHealth
    other.gradeShield = this.gradeShield
    other.hitWards = this.hitWards
    other.coinState = this.coinState
    other.goldUntil = other.tick + Math.max(0, this.goldUntil - this.tick)
    other.stepsToGust = this.stepsToGust
    other.windUntil = other.tick + Math.max(0, this.windUntil - this.tick)
    const leaves = this.leafWard
    other.leafWard = leaves && leaves.until > this.tick
      ? { ...leaves, until: other.tick + leaves.until - this.tick } : undefined
    other.nextMagnet = other.tick + Math.max(0, this.nextMagnet - this.tick)
    other.nextSeed = other.tick + Math.max(0, this.nextSeed - this.tick)
    other.fieldRunes = this.fieldRunes
    other.forageRunes = this.forageRunes
    other.salvageCoins = this.salvageCoins
    // Ammo moves with its charge, perfect-reload shot and lens. A held
    // wind-up, unlike a loaded round, does not cross the doorway.
    // Solving the entrance and leaving the vault each grant a fresh draw.
    // The frozen surface must not reinstate a recovery from before the puzzle.
    other.attackTimer = 0
    other.attackDuration = 1
    other.katanaChain = 0
    other.followUntil = -1
    other.lastCut = -100
    other.sword.reset()
    Object.assign(other.cadenceDebt, this.cadenceDebt)
    for (const weapon of other.loadout) delete other.holstered[weapon]
    other.charge = this.charge
    other.primed = this.primed
    other.glassHeat = this.glassHeat
    other.indexShots = this.indexShots
    other.drawingSince = -1
    other.player.specialCooldown = this.player.specialCooldown
    other.player.reloadTimer = this.player.reloadTimer
    other.spellReadyAt = other.tick + Math.max(0, this.spellReadyAt - this.tick)
    other.reloadRack = this.reloadRack
    other.reloadAttempt = this.reloadAttempt
    other.reloadDuration = this.reloadDuration
    other.volleys = this.volleys
    if (this.action) {
      other.action = this.action
      other.relicCharge = this.relicCharge
      other.footprints.reset()
    }
    other.steady = this.steady
    other.steadyUntil = other.tick + Math.max(0, this.steadyUntil - this.tick)
    other.frostCount = this.frostCount
    other.answerAt = other.tick + Math.max(0, this.answerAt - this.tick)
    other.syncWeapon()
  }
  // The surface is frozen while the vault is occupied. No new hand may interrupt its puzzle.
  private bankedBase = 0
  // Vault simulations have no route of their own. Read difficulty from the
  // surface options they carry across the entrance, not the vault's zero tier.
  get chalkWard() {
    return !!this.passage?.archive && this.passage.stage === 1 &&
      !this.origin.campaign?.hard && !(Number(this.origin.threat) > 0)
  }
  get vaultBar() {
    return Math.min(this.xpRequired, this.bankedBase + this.xp)
  }
  enterArchive(solved: boolean) {
    if (!this.atArchive || !solved) return
    const inside = new CombatSim({
      ...this.origin,
      seed: this.pathSeed ^ 0xd69ee8,
      passage: 'archive',
      route: false,
      breakDeposit: undefined,
      traceScenery: undefined,
      blastBlocked: undefined,
      sweepScenery: undefined,
    })
    inside.loadout.splice(0, Infinity, ...this.loadout)
    inside.level = this.level
    inside.xpRequired = this.xpRequired
    inside.bankedBase = this.xp
    inside.overdrive = this.overdrive
    inside.redline = this.redline
    inside.reserveBoost = this.reserveBoost
    inside.salvageBoost = this.salvageBoost
    inside.player.maxHealth = this.player.maxHealth
    Object.assign(inside.pathRanks, this.pathRanks)
    Object.assign(inside.cardLevels, this.cardLevels)
    Object.assign(inside.activePowerLevels, this.activePowerLevels)
    Object.assign(inside.allocations, this.allocations)
    Object.assign(inside.quality, this.quality)
    this.transferStock(inside)
    inside.prestige = this.prestige
    inside.spentRescues = this.spentRescues
    this.visitedArchive = true
    this.child = inside
    return inside
  }
  leaveArchive(inside: CombatSim) {
    if (!this.child || inside !== this.child) return false
    const a = inside.passage!
    if (!a.crossed && !a.failed && inside.status !== 'dead') return false
    inside.transferStock(this)
    // Only the surface settles this expedition. Its clock and contact stay
    // frozen below ground, but paid practice has also used the vault clock.
    if (this.study && inside.contactTick >= 0) this.vaultStudyTicks = inside.tick
    this.child = undefined
    this.player.invulnerable = 0.85
    if (inside.status === 'dead') {
      this.status = 'dead'
      this.endReason = inside.endReason
      this.fallenTo = inside.fallenTo
      this.defeatMove = inside.defeatMove
      this.defeatGuard = inside.defeatGuard
    } else if (a.crossed && !a.failed) {
      this.xp += inside.xp
      if (a.ice) this.afterice = true
      else if (a.house) this.countercall = true
      else if (!a.glass) this.chalkFracture = true
      else if (!this.mirrorStitch) {
        this.mirrorStitch = true
        this.manualSlots = Math.min(11, this.manualSlots + 1)
      }
    }
    return true
  }
  private runPassage(path: Passage) {
    if (this.witness && !this.witness.active) {
      this.witness = undefined
      for (const copy of [...this.activeEnemies]) {
        this.emit('evade', copy.x, copy.y, 0.4, 1)
        this.releaseEnemy(copy)
      }
    }
    const due = path.gust && path.storm === 269
    const wasClear = path.clear
    let heavy = 0
    for (const e of this.activeEnemies) if (e.kind === 'ram' || e.kind === 'brute' || e.kind === 'seer') heavy++
    path.step(this.player, this.activeEnemies.length, heavy, ({ kind, hp }) => {
      const bearing = Math.atan2(-this.player.y, -this.player.x)
      const angle =
        Math.hypot(this.player.x, this.player.y) > this.arenaRadius - 9
          ? bearing + (this.random() - 0.5) * 2.1
          : this.random() * TWO_PI
      // A room cannot advance past a missing spawn. Use another real opponent
      // with the room's authored HP, down to the Weaver shipped with the game.
      const distance = 7 + this.random() * 1.5
      if (!this.spawnEnemy(kind, distance, angle, undefined, 'single') &&
          (kind === 'grunt' || !this.spawnEnemy('grunt', distance, angle, undefined, 'single')) &&
          (heavy >= 2 || !this.spawnEnemy('ram', distance, angle))) return false
      const e = this.activeEnemies.at(-1)!
      if (path.house && path.sent + 1 === path.boundary) {
        this.witness = e
        hp *= 1.5
      }
      e.maxHealth = e.health = hp
      e.swarm = false
      e.radius = ENEMIES[e.kind].radius
      return true
    })
    if (due && path.gust) this.hurt(14, false, 'whiteout')
    if (!wasClear && path.clear) {
      for (let i = this.activeProjectiles.length - 1; i >= 0; i--)
        this.releaseProjectile(i, this.activeProjectiles[i], true)
    }
  }
  private clearFlights() {
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--)
      this.releaseProjectile(i, this.activeProjectiles[i], true)
    for (const p of this.activePickups) {
      if (p.parcel) this.bankParcel(p)
      p.active = false
      this.pickupFree.push(p.id)
    }
    this.activePickups.length = 0
  }
  advanceRoom() {
    if (!this.passage?.advance()) return false
    this.phase++
    this.arsenal.clear()
    this.terrainPowers.clear()
    this.clearForms()
    this.clearFlights()
    this.player.x = 0
    this.player.y = 4
    this.player.invulnerable = 1
    this.player.health = Math.min(this.player.maxHealth, this.player.health + Math.ceil(this.player.maxHealth * 0.18))
    this.refillAmmo(0.2)
    return true
  }
  constructor(options: CombatOptions = {}, trial?: typeof forgeTrial) {
    // Measured peak of 21 simultaneous shots across 468 station / distance /
    // trigger combinations. Leave room for secondary projectiles and echoes.
    const compact = trial === forgeTrial
    this.enemies = Array.from({ length: compact ? 8 : 256 }, (_, id) => createEnemy(id))
    this.projectiles = Array.from({ length: compact ? 96 : 2048 }, (_, id) => createProjectile(id))
    this.flying = new LiveSlots(this.projectiles.length)
    this.pickups = Array.from({ length: compact ? 8 : 256 }, (_, id) => createPickup(id))
    this.enemyFree = this.enemies.map(enemy => enemy.id).reverse()
    this.projectileFree = this.projectiles.map(projectile => projectile.id).reverse()
    this.pickupFree = this.pickups.map(pickup => pickup.id).reverse()
    this.origin = options
    this.training = stationStats(options.stations)
    this.baseSteadyTicks = settleTicks(this.training.steady)
    this.chalkFracture = !!options.chalkFracture
    this.afterice = !!options.afterice
    this.countercall = !!options.countercall
    this.prestige = new Prestige(options.prestige, options.locks, options.splitAim, options.reverse, options.earn)
    this.mirrorStitch = !!options.mirrorStitch

    this.randomState = (options.seed ?? 732123) >>> 0 || 732123
    this.pathSeed = this.randomState
    // Additional critical rolls cannot displace a drop, card or shot spread.
    this.coinState = (this.randomState ^ 0x9ca5c017) >>> 0 || 0x64c0
    this.scatterState = (this.randomState ^ 0x9e3779b9) >>> 0 || 0x51ed27
    this.wildState = (this.randomState ^ 0x6d2b79f5) >>> 0 || 0x2f6e2b1
    this.stage = limit(Math.floor(finite(options.stage ?? 1, 1)), 1, STAGES)
    this.threat = options.route ? limit(Math.floor(finite(options.threat ?? 0, 0)), 0, THREAT_MAX) : 0
    const campaign = options.route && options.campaign?.cleared.liv === 4 ? options.campaign : undefined
    this.fieldHero = campaign?.hero ?? 'liv'
    this.hard = !!campaign?.hard
    this.heroMarks = campaign?.cleared[this.fieldHero] ?? 0
    this.perimeter = options.perimeter === true
    this.pursuit = !this.perimeter && options.pursuit === true
    if (options.passage && !this.pursuit && !this.perimeter && !options.endless)
      this.passage = new Passage(this.stage, options.passage === 'archive', options.trailTier)
    this.route = !this.passage && !!options.route && !this.perimeter && !this.pursuit && !options.endless
    this.finaleAvailable = this.route && !options.trainingOpening && !!options.wardenFinales
    if (this.route && campaign && !options.trainingOpening) {
      this.afterIndex = voyageIndex(campaign, this.stage, options.station)
      if (campaign.voyage === 'aerie' && this.afterIndex === undefined) throw Error('Dragon chapter unavailable')
      this.dragon = !this.perimeter && !this.passage && !!campaign.log?.mounted && readyToFly(campaign)
      if (options.station !== undefined && this.afterIndex === undefined) throw Error('Station unavailable')
      this.souvenir = carried(campaign)
      if (this.souvenir !== undefined && taught(campaign, this.souvenir)) this.crewLesson = this.souvenir
      else this.keepsake = this.souvenir
    }
    this.eclipse = this.afterIndex !== undefined && campaign?.voyage === 'eclipse'
    if (this.route && this.afterIndex === undefined && this.stage === 1 && options.ringbreaker)
      this.guardian = new RingDuel()
    this.ownedKinds = options.ownedKinds ?? []
    this.fieldGuns = options.fieldGuns ?? []
    this.arenaRadius = this.passage
      ? 16
      : this.perimeter
        ? FIELD_RADIUS
        : this.pursuit
          ? 55
          : this.route
            ? CAMPAIGN_RADIUS
            : 28
    this.unlockedManuals = options.unlockedManuals ?? (this.route ? [] : undefined)
    this.endless = !this.perimeter && options.endless === true
    this.duration =
      this.passage || this.perimeter || this.pursuit ? Infinity : Math.max(3, finite(options.duration ?? 900, 900))
    this.expedition = this.perimeter || this.pursuit || options.expedition === true
    this.urns =
      this.expedition && !this.passage && !this.perimeter && !this.pursuit
        ? vessels(this.pathSeed, this.stage, this.route)
        : []
    this.fortune = stream(this.pathSeed ^ 0x2545f491)
    this.nest = stream(this.pathSeed ^ 0x7f4a7c15)
    this.pockets = stream(this.pathSeed ^ 0x3c6ef372)
    this.flies = new Flies(this.pathSeed)
    this.host = new Host(this.pathSeed)
    this.hall = this.openHall()
    this.deal = stream(this.pathSeed ^ 0x51ed270b)
    this.goldFlight = new GoldFlight(stream(this.pathSeed ^ 0x747c65dd))
    this.nextScarab = 60 * (SCARAB.first + this.fortune() * SCARAB.spread)
    this.discoveries = [...(options.discoveries ?? [])]
    if (this.expedition && !this.perimeter && !this.pursuit && !options.trainingOpening) {
      this.trackedPair = options.trackedPair
      if (options.disciplines) {
        this.study = new WeaponStudy(options.disciplines)
        const focus = options.disciplines.focus
        if (focus && this.study.skills[focus]?.link) this.trackedPair = 'study-' + focus
      }
    }
    this.counted = options.deeds ?? {}
    this.sealed =
      options.profileLevel !== undefined && !this.pursuit
        ? DEEDS.filter((deed) => !this.discoveries.some((d) => d.id === deed.card)).sort((a,b) => a.goal-b.goal)
        : []
    this.favorite = options.favorite ?? (this.route && this.study ? options.disciplines?.opener : undefined)
    this.bonuses = options.bonuses ?? {}
    this.skills = options.skills ?? []
    this.swordLength = swordChainLength(this.skills)
    this.relayRecovery =
      1 - 0.02 * ['relay', 'duplex', 'trinity', 'array'].filter((id) => this.skills.includes(id)).length
    const profile = options.profileLevel !== undefined
    this.profileRun = profile
    if (profile) this.tally.level = this.level
    this.stoneCrossfire = profile && this.route && this.stage === 1 && !this.hard
    const veteran = !!options.veteranControls || !profile
    this.oneHand = !!options.oneHand
    this.canDash = veteran || (options.profileLevel ?? 1) >= 2 || this.skills.includes('dash')
    this.canSpecial = veteran || (options.profileLevel ?? 1) >= 3 || this.skills.includes('finisher')
    this.manualSlots = veteran ? 11 : manualCapacity(this.skills.includes('harness'), this.mirrorStitch)
    this.automaticSlots = veteran
      ? 6
      : 2 + Number(this.skills.includes('relay')) + Number(this.skills.includes('duplex'))
    this.passiveSlots = veteran
      ? Infinity
      : 2 + Number(this.skills.includes('sling')) + Number(this.skills.includes('trinity'))
    this.evasion = Math.min(15, Math.max(0, finite(options.evasion ?? 0, 0))) * 0.008
    this.spread = Math.min(15, Math.max(0, finite(options.area ?? 0, 0))) * 0.01
    this.venom = Math.min(20, Math.max(0, finite(options.affliction ?? 0, 0))) * 0.03
    if (this.perimeter) this.automaticSlots = 0
    this.rerolls = Number(this.skills.includes('second-look')) + (options.rerolls ?? 0) + Number(this.keepsake === 2)
    this.banishes = profile && this.expedition && !this.perimeter ? (this.crewLesson === 2 ? 4 : 2) : 0
    this.tuning = options.tuning ?? {}
    const cyber = cyberStats(options.implants ?? {}, options.programs)
    this.cyber = cyber
    const gear = options.outfit
    this.watch = gear?.sets.Sunwatch ?? 0
    this.shore = gear?.sets.Shoreline ?? 0
    this.kestrel = gear?.kestrel === 6
    this.bastion = gear?.bastion === 6
    this.garb = SET_IDS.find((id) => gear?.sets[id] === 6)
    this.wicker = gear?.sets.Wicker === 6
    this.herla = gear?.sets.Herla === 6
    this.barrow = gear?.sets.Barrow === 6
    this.evasion += (gear?.evasion ?? 0) / 100
    this.spread += (gear?.area ?? 0) / 100
    this.venom += (gear?.affliction ?? 0) / 100
    this.baseReach =
      (profile ? 0.58 : 2.75) +
      (this.skills.includes('lodestone') ? 0.9 : 0) +
      (gear?.reach ?? 0) +
      (this.skills.includes('gather') ? 1.25 : 0) +
      Math.min(16, Math.max(0, finite(options.reach ?? 0, 0))) * 0.25
    this.resonance = Math.min(25, Math.max(0, finite(options.resonance ?? 0, 0))) * 0.04
    // One point of haste is 1.5 % of a cooldown.
    this.haste = Math.min(32, Math.min(20, Math.max(0, finite(options.haste ?? 0, 0))) + (gear?.haste ?? 0) / 1.5)
    this.grit = Math.min(20, Math.max(0, finite(options.grit ?? 0, 0)))
    this.luck = Math.min(32, Math.min(20, Math.max(0, finite(options.luck ?? 0, 0))) + (gear?.luck ?? 0))
    this.trainingOpening = options.trainingOpening === true && !this.endless && !this.perimeter
    // Only the first story crossing. Standalone duels and legacy
    // sessions with no preparation record never opt into first-clear aid.
    if (this.guardian && this.profileRun && this.expedition && !this.trainingOpening &&
        !this.hard && !this.threat && !options.campaign?.cleared.liv && typeof options.preparationBlocked === 'boolean') {
      if (!options.preparationBlocked) this.hearthWard = new HearthWard()
      this.hitBack = this.hearthWard ?? new HitBack()
    }
    if (this.trainingOpening) this.xpRequired = 12
    else if (this.expedition) this.xpRequired = this.levelCost(0)
    if (profile && this.expedition && this.skills.includes('keen')) this.cardLevels.katana = 1
    const primary = this.expedition ? 'katana' : (options.primary ?? options.loadout?.[0] ?? 'katana')
    const secondary = options.secondary ?? (primary === 'pistol' ? 'katana' : 'pistol')
    const weapons: readonly WeaponId[] = options.loadout
      ? [primary, ...options.loadout, secondary]
      : [primary, secondary, 'shotgun']
    this.loadout = this.expedition
      ? loadedManuals(this.pursuit ? undefined : this.unlockedManuals, this.manualSlots, options.starter,
          this.skills.includes('harness') ? options.reserveWeapon : undefined,
          this.mirrorStitch ? options.mirrorWeapon : undefined)
      : [...new Set(weapons)]
    this.katanaStart = this.route && this.loadout.length === 1
    if (this.expedition) for (const id of this.loadout) {
      if (id === 'katana') continue
      // An equipped discovery opens at its studied rank just like a fresh draw.
      // No pick took place, so there is no grade roll, path or etching proc.
      const card = profile && !this.trainingOpening && !this.perimeter && !this.pursuit
        ? this.discoveries.find(c => c.id === id) : undefined
      this.cardLevels[id] = card ? openingRank(id, discoveryRank(card.rarity), card.level ?? 1, this.skills) : 1
    }
    this.bladeElement = options.bladeElement
    this.traceScenery = options.traceScenery
    this.sweepScenery = options.sweepScenery
    this.hunterReady = options.hunterReady
    this.creatureReady = options.creatureReady
    this.attuned = options.attuned
    this.relicPower = this.expedition && !this.perimeter && !this.pursuit ? options.relic : undefined
    this.relicCharge = this.relicPower ? (this.relicPower.ready ? 1 : 0.5) : 0
    // The woodland is a manual hunting ground even with a veteran kit.
    const powers = this.perimeter ? undefined : options.autoPowers
    this.activePowerLevels = {
      ...armTicks(id => this.normalizePowerLevel(powers?.[id] ?? 0)),
      ...trialTicks(id => this.normalizePowerLevel(powers?.[id] ?? 0)),
      // Expedition powers are earned in this run. The standalone combat
      // sandbox can still request explicit powers for training and tests.
      aura: this.normalizePowerLevel(powers?.aura ?? (this.expedition || profile ? 0 : 1)),
      meteor: this.normalizePowerLevel(powers?.meteor ?? 0),
      waterfall: this.normalizePowerLevel(powers?.waterfall ?? 0),
      rift: this.normalizePowerLevel(powers?.rift ?? 0),
      nova: this.normalizePowerLevel(powers?.nova ?? 0),
      quake: this.normalizePowerLevel(powers?.quake ?? 0),
      pyre: this.normalizePowerLevel(powers?.pyre ?? 0),
      orbit: this.normalizePowerLevel(powers?.orbit ?? 0),
      blades: this.normalizePowerLevel(powers?.blades ?? 0),
      lodestar: this.normalizePowerLevel(powers?.lodestar ?? 0),
      sunbee: this.normalizePowerLevel(powers?.sunbee ?? 0),
      sandclock: this.normalizePowerLevel(powers?.sandclock ?? 0),
      scythe: this.normalizePowerLevel(powers?.scythe ?? 0),
      ravens: this.normalizePowerLevel(powers?.ravens ?? 0),
      sunwheel: this.normalizePowerLevel(powers?.sunwheel ?? 0),
      bonefan: this.normalizePowerLevel(powers?.bonefan ?? 0),
      frostchain: this.normalizePowerLevel(powers?.frostchain ?? 0),
      scarab: this.normalizePowerLevel(powers?.scarab ?? 0),
      prismray: this.normalizePowerLevel(powers?.prismray ?? 0),
      bramble: this.normalizePowerLevel(powers?.bramble ?? 0),
      geyser: this.normalizePowerLevel(powers?.geyser ?? 0),
      sundial: this.normalizePowerLevel(powers?.sundial ?? 0),
      mire: this.normalizePowerLevel(powers?.mire ?? 0),
      avalanche: this.normalizePowerLevel(powers?.avalanche ?? 0),
      hands: this.normalizePowerLevel(powers?.hands ?? 0),
      totem: this.normalizePowerLevel(powers?.totem ?? 0),
      hexes: this.normalizePowerLevel(powers?.hexes ?? 0),
      bell: this.normalizePowerLevel(powers?.bell ?? 0),
      lightning: this.normalizePowerLevel(powers?.lightning ?? 0),
    }
    this.powerLevels = this.activePowerLevels
    for (const id of SURVIVOR_POWERS) {
      if (this.powerLevels[id] > 0) this.cardLevels[id] = this.powerLevels[id]
    }
    this.baseElement = options.element ?? 'physical'
    this.handling = profile
      ? handling(options.movement)
      : { acceleration: 0.43, steering: 0.43, braking: 0.6, strafe: 1, retreat: 1 }
    this.baseMoveSpeed = Math.max(0, finite(options.moveSpeed ?? 5.2, 5.2) + (gear?.speed ?? 0) + cyber.speed)
    this.baseDamage = Math.max(0, finite(options.damageMultiplier ?? 1, 1) + ((gear?.damage ?? 0) + cyber.power) / 100)
    this.baseAttackSpeed = Math.max(0.1, finite(options.attackSpeed ?? 1, 1) + ((gear?.rate ?? 0) + cyber.rate) / 100)
    this.baseDashMultiplier = limit(finite(options.dashMultiplier ?? 1, 1) + cyber.dash / 100, 0.4, 2.2)
    this.pet = options.pet && !this.pursuit ? new Companion(options.pet) : null
    this.callCharge = this.pet ? 0.35 : 0
    const stock = (what: 'magazine' | 'reserve') =>
      Object.fromEntries(Object.entries(WEAPON_SPECS).map(([id, spec]) => [id, spec[what]])) as Record<WeaponId, number>
    this.magazines = stock('magazine')
    this.reserves = stock('reserve')
    if (this.study || this.skills.includes('sling'))
      for (const id of Object.keys(this.reserves) as WeaponId[]) this.reserves[id] = this.reserveCapacity(id)
    for (const id of Object.keys(this.bonuses) as WeaponId[]) this.magazines[id] += this.bonuses[id]?.magazine ?? 0
    const rawHealth = Math.max(1, finite(options.maxHealth ?? 100, 100) + (gear?.health ?? 0) + cyber.health)
    const health = options.temperHealth ? Math.round(temper(rawHealth, 142, 0.007)) : rawHealth
    this.player = {
      x: 0,
      y: 0,
      z: 0,
      health,
      maxHealth: health,
      aimX: 1,
      aimY: 0,
      radius: 0.38,
      guard: 70 + (gear?.guard ?? 0),
      maxGuard: 70 + (gear?.guard ?? 0),
      dashCooldown: 0,
      specialCooldown: 0,
      invulnerable: 0,
      magazine: this.magazines[primary],
      maxMagazine: this.magazines[primary],
      reserve: this.reserves[primary],
      reloadTimer: 0,
      weapon: primary,
      blocking: false,
    }
    if (this.passage || this.perimeter || this.pursuit) {
      this.objectives = []
      return
    }
    const objectiveLabels = [
      ['Runestone', 'Chalk Vein', 'Time Relay'],
      ['Prism Stone', 'Glass Ore', 'Mirror Relay'],
      ['Echo Stone', 'Isotope Vein', 'Anchor Relay'],
      ['Witch Stone', 'Bell Bronze', 'Ferry Beacon'],
    ][this.stage - 1] ?? ['Runestone', 'Chalk Vein', 'Time Relay']
    this.objectives = [
      {
        id: 'rune',
        label: objectiveLabels[0] ?? 'Runestone',
        kind: 'rune',
        x: -7,
        y: -4,
        progress: 0,
        target: 126,
        complete: false,
      },
      {
        id: 'ore',
        label: objectiveLabels[1] ?? 'Ore',
        kind: 'ore',
        x: 8,
        y: 4,
        progress: 0,
        target: 72,
        complete: false,
      },
      {
        id: 'relay',
        label: objectiveLabels[2] ?? 'Relay',
        kind: 'relay',
        x: 4,
        y: -11,
        progress: 0,
        target: 162,
        complete: false,
      },
    ]
    if (this.route) {
      const x = this.stage === 2 || this.stage === 4 ? -1 : 1,
        y = this.stage >= 3 ? -1 : 1
      Object.assign(this.objectives[0], { x: -13 * x, y: -9 * y })
      Object.assign(this.objectives[1], { x: 24 * x, y: 9 * y })
      Object.assign(this.objectives[2], { x: -9 * x, y: -25 * y })
      const gates = [
        ['Descend into the chalk tunnels', 'Open the vault'],
        ['Cross the glass ridge', 'Enter the pyramid'],
        ['Open the ice shaft', 'Down to the Inner Sun'],
        ['Go down under the waves', 'Open the last door'],
      ][this.stage - 1]
      this.objectives.push(
        {
          kind: 'passage',
          id: 'door1',
          label: gates[0],
          x: 16 * x,
          y: -23 * y,
          progress: 0,
          target: 66,
          complete: false,
        },
        {
          kind: 'passage',
          id: 'door2',
          label: gates[1],
          x: -20 * x,
          y: 19 * y,
          progress: 0,
          target: 66,
          complete: false,
        },
      )
    }
    if (this.afterIndex !== undefined) {
      this.sounding = new Sounding(this.afterIndex, this.objectives, this.keepsake === 0)
      if (this.dragon && campaign?.voyage === 'aerie' && hasPost(campaign)) {
        const site = packedLetter(campaign)
        if (site === this.afterIndex) this.letter = new WindLetter(site, this.sounding.route)
      }
    }
    this.guardian?.placeStones(this.objectives[3])
    for (let phase = this.route ? 3 : 1; phase > 0; phase--) this.furnish(phase)
  }

  /** How much of the last step the picture being made has not come to yet. Only ever set while drawing. */
  behind = 0
  get elapsed() {
    return (this.tick - this.behind) / 60
  }
  get synergy() {
    return (
      (this.powerLevels.lightning >= 3 && this.powerLevels.waterfall >= 3) ||
      (this.cardLevel('storm-tide') > 0 && this.powerLevels.lightning > 0 && this.powerLevels.waterfall > 0)
    )
  }
  get currentWeapon() {
    return this.player.weapon
  }
  get enemyCount() {
    return this.activeEnemies.length
  }
  /** beginDuel clears the arena and no newcomer may enter during it. */
  get duelOpponent() {
    if (this.guardian?.foe?.active) return this.guardian.foe
    const sole = this.activeEnemies[0]
    return this.bossSpawned && sole?.active && sole.kind === 'boss' ? sole : undefined
  }
  get projectileCount() {
    return this.activeProjectiles.length
  }

  nextProjectile(start: number) {
    return this.flying.next(start)
  }
  get inCamp() {
    return this.perimeter && Math.hypot(this.player.x, this.player.y) <= CAMP_RADIUS
  }
  private get inTrainingOpening() {
    return this.trainingOpening && this.elapsed < 12
  }

  private activeTicks = 0
  private contactTick = -Infinity
  private vaultStudyTicks = 0

  get activity() {
    const field = { seconds: this.activeTicks / 60, contact: this.contactTick >= 0 }
    // One bound for the whole practice record, never a second award. Combine
    // ticks before rounding so two partial seconds are not both thrown away.
    return this.vaultStudyTicks
      ? { ...field, studySeconds: Math.floor((this.tick + this.vaultStudyTicks) / 60) }
      : field
  }

  get preparationBlocked() {
    return !!(this.guardian && this.origin.preparationBlocked && this.phase === 1)
  }

  get atReturnRelay() {
    if (!this.preparationBlocked || this.status !== 'active') return false
    const o = this.activeObjective
    return o?.id === 'door1' && !this.sealRemaining(o) && Math.hypot(o.x - this.player.x, o.y - this.player.y) <= 5
  }

  get inEnclosures() {
    return !this.sounding && this.stage === 2 && this.phase === 1 && this.route && !this.perimeter && !this.passage
  }

  private get inDuel() {
    return this.bossSpawned || !!this.guardian?.foe
  }

  /** Give a campaign boss the floor. Despawn is deliberately separate from
   * kill: no chains, XP, altar credit, sweep rewards or on-death attacks.
   * Keep earned pickups, chests and Liv's shots in play. */
  private beginDuel(kind: 'brute' | 'boss', distance: number, bearing?: number) {
    // A completely full pool must never lock a necessary fight out.
    if (!this.enemyFree.length) {
      if (kind === 'boss' && this.creatureReady && !this.creatureReady(wardenRite(this.realm, this.afterIndex).body)) return
      this.releaseEnemy(this.activeEnemies.at(-1)!)
    }
    if (!this.spawnEnemy(kind, distance, bearing, undefined, kind === 'brute' ? 'ring' : undefined)) return
    const boss = this.activeEnemies.at(-1)!
    for (let i = this.activeEnemies.length - 2; i >= 0; i--) this.releaseEnemy(this.activeEnemies[i])
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const shot = this.activeProjectiles[i]
      if (!shot.friendly) this.releaseProjectile(i, shot, true)
    }
    this.vulnerable = this.markedFoe = undefined
    if (this.trial) {
      this.trial.altar.state = 'waiting'
      this.trial = undefined
    }
    for (const altar of this.altars) altar.worked = 0
    for (const blast of this.blasts) blast.at = 0
    this.burrow.clear()
    this.shafts.clear()
    this.flies.withdraw()
    this.goldFlight.active = false
    this.rift = null
    this.nextRift = Math.max(this.nextRift, this.tick + 330)
    if (this.hearthWard) {
      this.hearthWard.landmark(this.player, this.tick)
      // First prepared crossing only. One reserve floor per duel. Never
      // switch a deliberately drawn sword or load rounds into the chamber.
      const gun = this.dryFallback ?? (this.currentWeapon !== 'katana'
        ? this.currentWeapon : this.loadout.find(id => id !== 'katana'))
      if (gun) {
        this.reserves[gun] = Math.max(this.reserves[gun], Math.ceil(DUEL_STOCK * this.reserveCapacity(gun)))
        this.syncWeapon()
      }
    }
    return boss
  }

  private guardPassage() {
    const duel = this.guardian
    if (!duel) return
    if (duel.mode === 'dead') {
      if (this.phase === 1) duel.advance(this.player, () => {})
      return
    }
    if (!duel.foe) {
      const o = this.activeObjective
      if (o?.id !== 'door1' || this.sealRemaining(o) > 0 || Math.hypot(o.x - this.player.x, o.y - this.player.y) > 8)
        return
      if (this.preparationBlocked || !this.ringBodyReady) return
      const e = this.beginDuel('brute', 6, 0)
      if (!e) return
      e.maxHealth = e.health = 2200 * (1 + 0.18 * this.threat)
      e.radius = 1.12
      e.guise = undefined
      duel.wake(e, o, this.player, this.arenaRadius)
      this.player.aimX = -Math.sin(duel.face)
      this.player.aimY = -Math.cos(duel.face)
      // Do not leave her inside a foot if she crossed the trigger during a dash.
      if (Math.hypot(this.player.x-e.x,this.player.y-e.y)<3) {
        this.player.x = e.x + Math.sin(duel.face)*3
        this.player.y = e.y + Math.cos(duel.face)*3
      }
    }
    duel.check(this.player)
    duel.advance(this.player, (amount, x, y) => this.hurt(amount, this.player.blocking, 'Ringbreaker', x, y))
  }

  private openFinale(
    e: Enemy,
    weapon: WeaponId | 'enemy',
    element: ElementId,
    zone: HitZone,
    dx: number,
    dy: number,
    power?: PowerEffectId,
    source?: string,
  ) {
    if (!this.finaleAvailable || e.kind !== 'boss' || e.health > e.maxHealth * 0.05) return
    if (this.status !== 'active' && this.status !== 'surge') return
    this.finaleAvailable = false
    this.rift = null
    const finale = new WardenFinale(
      this.stage,
      e,
      this.player,
      { weapon, element, zone, dx, dy, power, source, lethal: e.health <= 0 },
      this.oneHand, this.afterIndex,
    )
    if (this.status === 'surge') this.afterCards = finale
    else this.finale = finale
    e.health = Math.max(1, e.health)
    e.flash = e.telegraph = e.knockX = e.knockY = 0
    e.volley = undefined
    e.attackTimer = 1
    this.vulnerable = undefined
  }
  private closeFight(f: WardenFinale, input: InputFrame) {
    const action = f.tick(!!input.finish, input.finishTap)
    if (action === 'hit') {
      const { yaw } = f.pose(),
        x = Math.sin(yaw),
        y = Math.cos(yaw)
      const { weapon, element, zone } = f.finisher
      const contact = f.contact
      this.emit(
        'attack',
        contact.x,
        contact.y,
        contact.z,
        2,
        x,
        y,
        weapon,
        element,
        zone,
        'boss',
        'execution',
      )
      this.kill(f.foe, weapon, element, x, y, zone, undefined, f.rite.source, f.rite.side, f.foe.maxHealth)
      if (!f.misses) this.spoils.couplings++
    } else if (action === 'done') {
      this.finale = undefined
      this.followKeeper()
      if (this.onBoard) this.clearFlights()
    }
  }

  /** Isolate the struggle from timers, held fire, and nearby projectiles.
   * A scripted sidearm discharge does not mutate the equipped magazine or
   * launch a second projectile through the player. The normal kill pays once. */
  private breakGrip(press: boolean) {
    const b = this.burrow, grip = b.grip, foe = b.foe, p = this.player
    if ((!foe?.active || foe.denizen !== 'worm') && grip.phase !== 'shot') {
      grip.clear()
      return
    }
    const result = grip.advance(press)
    const x = Math.sin(grip.yaw), y = Math.cos(grip.yaw)
    if (result === 'fire' && foe?.active) {
      // The weapon crosses the body towards the outstretched left hand.
      const dx = .732*x - .681*y, dy = .732*y + .681*x
      foe.x = p.x + .738*x - .237*y
      foe.y = p.y + .738*y + .237*x
      foe.z = .616 + p.z
      this.emit('attack', p.x, p.y, 1.21 + p.z, 1, dx, dy, 'pistol', 'physical', 'head', 'grunt', 'maw-shot')
      this.kill(foe, 'pistol', 'physical', dx, dy, 'head', undefined, 'counter', 0, foe.maxHealth)
    } else if (grip.phase === 'escape' && foe) {
      const t = Math.min(1,grip.age / 26)
      if (!grip.age) {
        for (const d of [1.84, 1.35, .9, .52]) {
          const u = p.x + d*x, v = p.y + d*y
          if (Math.hypot(u,v) > this.arenaRadius - foe.radius ||
              this.origin.blastBlocked?.(p.x,p.y,u,v) || this.openGround && !this.openGround(u,v,foe.radius)) continue
          grip.retreat = d
          break
        }
      }
      foe.x = p.x + grip.retreat*x*t*(2-t)
      foe.y = p.y + grip.retreat*y*t*(2-t)
      foe.z = .38*Math.sin(Math.PI*t)
    }
    if (!grip.active) {
      if (foe?.active) {
        foe.attackTimer = 2.45
        foe.z = b.strike = b.jump = b.travel = 0
        if (result === 'bite')
          this.hurt(ENEMIES.grunt.damage * (1 + .15 * (this.stage - 1)), false, denizens.worm.name, -x, -y, foe)
      }
      p.invulnerable = Math.max(.45, p.invulnerable)
    }
  }

  step(input: InputFrame): void {
    this.events.length = 0
    if (this.child || this.passage?.crossed || this.passage?.failed) return
    if (this.finale && this.status === 'active') return this.closeFight(this.finale, input)
    if (this.burrow.grip.active && this.status === 'active') return this.breakGrip(!!input.finish)
    if (this.status === 'surge') {
      // The level-up reel advances the simulation clock, but cannot spend
      // any of the three active breath frames while the player is locked.
      if (this.dragon && this.wingSeconds > 0) this.takeoff++
      this.advanceClock()
      this.surgeTicks++
      if (this.surgeTicks === 13) {
        const wave = this.shockwave(5.4, 22 + this.level * 2)
        if (wave) wave.source = 'level'
        const n = this.cardLevel('undertow')
        if (n) {
          this.player.invulnerable += 0.25 * this.pathRank('undertow', 'p5')
          this.areaPower(
            'rift',
            this.player.x,
            this.player.y,
            5.6 + 0.35 * this.pathRank('undertow', 'p1'),
            7 * this.strength('undertow') + 5 * this.pathRank('undertow', 'p3'),
            n === MAX_RANK ? 'ice' : 'physical',
            undefined, 'undertow',
          )
        }
      }
      if (this.surgeTicks > 13) {
        for (const e of this.activeEnemies) {
          if (e === this.guardian?.foe || e === this.afterCards?.foe || e.warden?.planted(e)) continue
          e.x += e.knockX * STEP
          e.y += e.knockY * STEP
          e.knockX *= 0.9
          e.knockY *= 0.9
        }
        if (this.perimeter) this.boundFieldEnemies()
      }
      if (this.surgeTicks >= 54) this.openCards()
      return
    }
    if (this.status !== 'active') return
    const duel = this.guardian
    if (duel?.mode === 'rise') {
      duel.advance(this.player, () => {})
      if (!duel.cinematic) this.player.invulnerable = Math.max(1,this.player.invulnerable)
      return
    }
    if (duel?.finishing && duel.foe) {
      if (duel.execute(!!input.finish, input.finishTap)) {
        const foe = duel.foe
        const end = duel.landing()
        const clamp = Math.min(1, (this.arenaRadius - this.player.radius) / Math.max(1,Math.hypot(end.x,end.y)))
        this.player.x = end.x * clamp
        this.player.y = end.y * clamp
        this.player.z = this.lungeTicks = 0
        this.player.aimX = Math.sin(duel.face)
        this.player.aimY = Math.cos(duel.face)
        this.dropChest(foe.x, foe.y, 'ringbreaker', 3)
        this.releaseEnemy(foe)
        duel.foe = undefined
        this.kills++
        this.addScore(650, 'ringbreaker')
        this.player.invulnerable = 2.5
      }
      return
    }
    this.advanceClock()
    if (this.sounding?.boarding) {
      // Without a scripted finale, the last hit can be inside the shot
      // loop. Return objects to the pools only once that pass has ended.
      if (this.projectileCount || this.activePickups.length) this.clearFlights()
      this.updateAim(input)
      this.updateMovement(input, false)
      this.interact()
      return
    }
    if (this.route && (this.tick - this.contactTick <= 60 || Math.abs(input.moveX) + Math.abs(input.moveY) > 0.1))
      this.activeTicks++
    if (this.origin.needle && !this.guardsAwake) this.wakeSurveyors()
    // Evaluate the position that was on screen when the button was pressed,
    // before advancing the reload. Holding R cannot auto-hit the timing band.
    if ((input.releaseAim || (input.reload && !this.heldReload)) && this.canTimeReload && !input.swap) {
      this.reloadAttempt = this.reloadPhase === 'gold' ? 'lock' : 'miss'
      // Spread the extra nine ticks over the remaining motion so the marker never jumps backwards.
      if (this.reloadAttempt === 'miss') {
        const remaining = this.player.reloadTimer
        this.reloadDuration *= (remaining + 9 * STEP) / remaining
        this.player.reloadTimer += 9 * STEP
      }
    }
    this.advanceTimers()
    if (input.swap && !this.heldSwap) this.swap()
    if (!this.updateGuard(Boolean(input.block))) this.updateAim(input)
    if (this.canDash) this.askDash(input)
    const auto = this.oneHand && !this.player.blocking && !input.interact && !input.working && this.autoAim()
    this.updateMovement(input, auto)
    if (this.inEnclosures) tepeMove(this.player)
    const combatActive = !this.perimeter || this.updatePerimeter()
    if (this.letter && !this.letter.complete && this.windLine)
      this.letter.step(this.tick, this.flightAge, this.player)
    if (combatActive && this.dragon && this.flightAge >= 0) {
      this.dragonBreath()
      if (this.finale || this.status !== 'active') return
    }
    if (combatActive && this.action) {
      this.stepAction(input)
      if (this.finale || this.status !== 'active') return
    }
    if (combatActive && this.origin.patterns?.[this.currentWeapon]?.sight) this.guideSight()
    if (this.embers.length) this.heatEdge()
    if (this.stabTick > 0 && this.stabTick <= this.tick) {
      this.stabTick = this.tick
      this.emit(
        'attack',
        this.player.x,
        this.player.y,
        1,
        2,
        this.stabX,
        this.stabY,
        'katana',
        this.stabElement,
        'head',
        undefined,
        'stab',
      )
      this.swing(82 * SWORD_POWER * this.damageScale * this.weaponScale('katana'), false, true, this.stabX, this.stabY)
      this.stabTick = 0
    }
    // Finish cycling the final shot even if the player lifts the aim thumb.
    if (
      this.currentWeapon === 'glassgun' &&
      this.glassHeat === 100 &&
      this.player.magazine &&
      !this.attackTimer &&
      this.canReload
    )
      this.startReload()
    else if (this.canReload && input.reload && !this.heldReload) this.startReload()
    else if (
      !this.player.magazine &&
      !this.attackTimer &&
      !this.player.reloadTimer &&
      !this.cycleGuns() &&
      this.canReload
    )
      this.startReload()
    // Resolve fractures outside the kill loop. A secondary kill cannot
    // recursively trigger a fracture or invalidate the current target list.
    const fault = this.cardLevel('fault')
    if (combatActive && fault && this.kills - this.nextFault >= this.faultThreshold) {
      this.nextFault = this.kills
      this.areaPower(
        this.perimeter ? 'nova' : 'meteor',
        this.player.x,
        this.player.y,
        2.7 + fault * 0.12 + 0.25 * this.pathRank('fault', 'p2'),
        12 + 6 * this.strength('fault') + 5 * this.pathRank('fault', 'p3'),
        'physical',
        undefined, 'fault',
      )
    }
    this.nextBladeStep = 0
    if (combatActive && !this.player.blocking) {
      this.markElite()
      if (input.special && !this.heldSpecial) {
        if (this.canExecute) this.execute(this.vulnerable!)
        else if (this.canSpecial) this.special(input)
      }
      if (input.attack && !this.oneHand && this.currentWeapon === 'katana')
        this.sword.sample(this.tick, this.player.aimX, this.player.aimY, this.skills, Math.ceil(this.attackTimer * 60 - 1e-8))
      const firing = this.oneHand ? auto : input.attack
      if ((this.currentWeapon !== 'sunspike' && this.currentWeapon !== 'longbow') || this.player.reloadTimer > 0) this.drawingSince = -1
      if (firing || this.drawingSince >= 0) {
        this.attack()
        if (this.currentWeapon === 'katana') this.nextBladeStep = this.katanaChain + 1
      }
    }
    if (!combatActive || this.player.blocking) this.drawingSince = -1
    this.heldDash = Boolean(input.dash)
    this.heldSpecial = Boolean(input.special)
    this.heldBlock = Boolean(input.block)
    this.heldReload = Boolean(input.reload)
    this.heldSwap = Boolean(input.swap)
    if (this.finale) return
    if (this.guardian) this.guardPassage()
    if (this.status !== 'active' || this.guardian?.cinematic) return
    if (this.objectives.length) this.interact()
    this.fireWatch?.step(this.player, this.activeEnemies)
    if (this.answerPower) {
      this.shockwave(3, this.answerPower)
      this.answerPower = 0
    }
    while (this.frostFields.length && this.frostFields[0].until <= this.tick) this.frostFields.shift()
    if (this.profileRun) this.sense()
    if (this.cardLevels.heartseed && this.tick >= this.nextSeed && this.player.health > 0) {
      this.nextSeed = this.tick + 60
      const { health, maxHealth } = this.player
      this.player.health = Math.min(maxHealth, health + heartRate(this.weight('heartseed'), this.pathRanks.heartseed, health < maxHealth / 2))
    }
    if (this.pursuit) {
      // Three sentries emerge at the seal. Interception pairs meet Liv farther down the trail.
      if (this.tick === 1) {
        this.spawnEnemy('grunt', 3.3)
        this.spawnEnemy('grunt', 4)
        this.spawnEnemy('grunt', 4.4)
      }
      if (this.phase < 3 && this.player.y >= 12 + 16 * (this.phase - 1)) {
        this.phase++
        this.spawnEnemy('grunt', 5)
        this.spawnEnemy('grunt', 6)
      }
    } else if (this.passage) {
      this.runPassage(this.passage)
    } else if (!this.perimeter) {
      if (!this.guardian?.foe) this.updatePacing()
      if (this.expedition && !this.guardian?.foe) this.updateRift()
      if (this.traps.length) this.reachForLids(!!input.interact)
      if (this.tick >= this.nextShatter) this.scatterShards()
      if (this.finale || this.status !== 'active') return
      if (this.traps.length) this.updateTraps()
      if (this.profileRun && (this.route || this.endless)) {
        const flight = this.goldFlight
        if (!this.trainingOpening && (flight.active || this.tick === flight.at)) {
          const gift = flight.step(this.tick, this.player.x, this.player.y, this.arenaRadius, this.inDuel)
          if (gift) {
            const xp = gift === 'xp'
            this.spawnPickup(flight.x, flight.y, gift, xp ? RUNE_XP[1] : 2,
              Math.sin(flight.heading), Math.cos(flight.heading), 0.22, xp ? 1 : 0, flight.z - 0.22)
          }
        }
        if (!this.inDuel) {
          this.callScarab()
          this.updateChampions()
          this.updateTrials()
          this.flies.step(this.hive)
        }
        this.updateChests()
      }
    }
    if (this.finale || this.status !== 'active') return
    this.updateEnemies()
    if (this.burrow.grip.active || this.guardian?.finishing) return
    if (this.inEnclosures) {
      for (const e of this.activeEnemies) {
        if (e.active && !e.bug && !e.gilded && !e.held && e.kind !== 'wing' && e.kind !== 'boss' && e.z < .25)
          tepeMove(e, this.player)
      }
    }
    if (this.choir && !this.choir.leader.telegraph) this.choir = undefined
    if (this.perimeter) this.boundFieldEnemies()
    // A charge or knockback must never leave a necessary kill beyond the room.
    if (this.passage)
      for (const e of this.activeEnemies) {
        const d = Math.hypot(e.x, e.y)
        if (d > this.arenaRadius - e.radius) {
          const scale = (this.arenaRadius - e.radius) / d
          e.x *= scale
          e.y *= scale
        }
      }
    if (this.finale || this.status !== 'active') return
    if (this.bankSight.active || this.currentWeapon === 'glassgun') this.updateBankSight()
    if (this.weaver.count || this.tick <= this.weaver.activeUntil)
      this.weaver.step(this.tick, this.activeEnemies, this.wireCut)
    if (this.status !== 'active' || this.finale) return
    this.updateProjectiles()
    if (this.shafts.pins.length) this.shafts.step(this.tick, this.traceScenery)
    if (this.finale || this.guardian?.finishing || this.status !== 'active') return
    if (combatActive) this.updatePowers()
    if (this.finale || this.guardian?.finishing || this.status !== 'active') return
    if (combatActive && (this.calling || this.relicPower)) this.updateCalling(input)
    if (this.finale || this.guardian?.finishing || this.status !== 'active') return
    this.updatePickups()
    if (this.pet) this.updatePet(this.pet, input)
    if (this.wicker) this.burstHusks()
    if (this.finale || this.guardian?.finishing || this.status !== 'active') return
    if (!this.endless && !this.onBoard && this.status === 'active' && this.elapsed >= this.duration) {
      this.endReason = 'timeout'
      this.status = 'dead'
    }
    if (!this.passage?.archive && this.status === 'active' && this.xp >= this.xpRequired) {
      if (!this.expedition) this.openCards()
      else {
        this.status = 'surge'
        this.surgeTicks = 0
        this.player.invulnerable = 1
        this.emit('charge', this.player.x, this.player.y, 0.2, this.level + 1)
      }
    }
  }

  chooseCard(id: string, branch?: PathId, build?: Allocation): boolean {
    if (this.status !== 'cards') return false
    const choice = this.cardChoices.find((card) => card.id === id)
    if (!choice) return false
    if (branch !== undefined && !pathAllowed(this, choice, branch)) return false
    if (build) {
      if (!branch || !formFor(id) || !validAllocation(build, choice.nextLevel)) return false
      this.allocations[id] = { ...build }
    }
    this.take(choice, branch)
    this.hearthWard?.hand(this.player, this.level, this.tick)
    // Chests also use take(), but only a confirmed hand grants the short-lived grade bonuses.
    if (choice.worth !== undefined) {
      const perks = GRADE_BENEFITS[choice.rarity]
      this.gradeShield = Math.max(this.gradeShield, perks.shield)
      this.player.invulnerable = Math.max(this.player.invulnerable, perks.immunity)
      for (const id of timed) {
        if (perks[id]) this.blessingEnds[id] = Math.max(this.blessingEnds[id], this.tick + 60 * perks[id])
      }
    }
    this.mirrorBack = undefined
    this.cardChoices = []
    this.status = 'active'
    const pending = this.afterCards
    if (pending) {
      this.afterCards = undefined
      if (pending instanceof RingDuel) pending.check(this.player)
      else this.finale = pending
    }
    return true
  }

  private healOrShield(amount: number) {
    const p = this.player
    const heal = Math.min(amount, p.maxHealth - p.health)
    p.health += heal
    this.storedHealth += amount - heal
  }

  private chargeOrReserves() {
    if (this.canSpecial && this.charge < 12) this.charge = Math.min(12, this.charge + 1)
    else this.addReserves(0.04)
  }

  private addReserves(boost: number, refill = boost) {
    this.reserveBoost += boost
    this.refillAmmo(refill)
  }

  private applySupply(effect: ReturnType<typeof fieldEffect>, slot?: SlotKind) {
    switch (effect) {
      case 'health':
        this.player.maxHealth += 3
        this.player.health += 3
        break
      case 'heal': this.healOrShield(6); break
      case 'cover': this.storedHealth += 6; break
      case 'triage':
        this.healOrShield(3)
        this.storedHealth += 3
        break
      case 'step': this.player.invulnerable += 0.25; break
      case 'damage': this.redline += 1; break
      case 'balanced':
        this.redline += 0.5
        this.player.maxHealth++
        this.player.health++
        break
      case 'burst': this.blessingEnds.ember = Math.max(this.tick, this.blessingEnds.ember) + 240; break
      case 'reserve': this.addReserves(slot === 'manual' ? 0.08 : 0.06); break
      case 'refit': this.addReserves(0.02, 0.75); break
      case 'charge': this.chargeOrReserves(); break
      case 'salvage': this.salvageBoost += 0.03; break
      case 'magazines':
        for (const weapon of this.loadout) {
          const capacity = WEAPON_SPECS[weapon].magazine + (this.bonuses[weapon]?.magazine ?? 0)
          this.magazines[weapon] = Math.min(capacity, this.magazines[weapon] + Math.ceil(capacity / 2))
        }
        this.addReserves(0.02)
        break
      case 'common': case 'new': case 'early': case 'middle': case 'late':
        if (slot) this.slotTraining[slot].push(effect)
        break
      case 'advance':
        for (const power of SURVIVOR_POWERS)
          if (this.activePowerLevels[power]) this.nextPowerTick[power] = Math.max(this.tick, this.nextPowerTick[power] - 60)
        break
    }
  }

  /** What a card does to her, whether she picked it or a chest held it. */
  private take(choice: CardChoice, branch?: PathId, given = false) {
    const { id } = choice
    const bonus = branch && fieldEffect(choice, branch)
    const priorIron = id === 'ironheart' ? ironHP(this.weight(id), this.pathRanks[id]) : 0
    if (id === 'supply-rounds' || id === 'supply-health') {
      if (id === 'supply-rounds') {
        if (bonus !== 'refit') this.refillAmmo(0.5)
        this.charge = Math.min(12, this.charge + 3)
      } else this.player.health = Math.min(this.player.maxHealth, this.player.health + 45)
      this.applySupply(bonus)
      return
    }
    if (isAction(id) && this.action !== id) {
      if (!this.action && !this.relicPower) this.relicCharge = 1
      this.action = id
      this.footprints.reset()
    }
    if (choice.kind === 'calling') {
      this.calling = id as CallingId
      if (branch) this.pathRanks[id] = { [branch]: 1 }
      this.riteCharge = 1
      this.giftCount = 0
      if (branch === 'p1') {
        const {x,y} = this.player
        if (id === 'huntress' || id === 'singer') {
          const arrows = id === 'huntress', count = arrows ? 4 : 3
          for (let i=0;i<count;i++) this.spirit(arrows?'arrow':'wisp',x,y,i*TWO_PI/count,arrows?17:30)
        } else if (id === 'herald') this.giftCount = 7
        else if (id === 'ember') this.giftCount = 2
        else if (id === 'reaver') this.healOrShield(26)
        else if (id === 'keeper') this.storedHealth += 14
        else if (id === 'winter') {
          this.featTools.hold(x,y,7,2)
          this.emitFeat('longnight',x,y,7,0)
        }
      } else if (id === 'reaver' && branch === 'p2') {
        this.player.maxHealth += 9
        this.player.health += 9
      }
      this.mirrorBack = undefined
      this.cardChoices = []
      this.status = 'active'
      this.player.invulnerable = Math.max(this.player.invulnerable, 1.2)
      this.emitFeat(callingOf(id)!.rite, this.player.x, this.player.y, 3.4, 9)
      return true
    }
    if (id === 'reaver-oath') {
      const more = Math.round(CALLING.oath.reaver * (1 + (choice.worth ?? 0))) + (branch === 'p1' ? 5 : 0)
      this.player.maxHealth += more
      this.player.health += more
    }
    const slot = SLOT_CARDS.find((c) => c.id === id)?.slot
    if (slot) {
      if (slot === 'manual') this.manualSlots++
      else if (slot === 'automatic') this.automaticSlots++
      else this.passiveSlots++
      this.slotWait = 0
      this.applySupply(bonus, slot)
      return
    }
    if (id === OVERDRIVE.id) {
      this.overdrive += 1
      this.player.maxHealth += 10
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 10)
      this.applySupply(bonus)
      return
    }
    if (given && (choice.kind === 'manual' || choice.kind === 'power') && formFor(id)) {
      const current = this.allocation(id)
      this.allocations[id] = tuneRank(current, choice.nextLevel)
    }
    if (branch) {
      const ranks = (this.pathRanks[id] ??= {})
      ranks[branch] = (ranks[branch] ?? 0) + 1
      if (id === 'huntress-oath' && branch === 'p3') this.refillAmmo(0.12)
      if (id === 'reaver-oath' && branch === 'p2') this.healOrShield(10)
      if (id === 'reaver-oath' && branch === 'p5') this.storedHealth += 7
      if (id === 'keeper-oath' && branch === 'p2') {
        this.player.maxGuard += 5
        this.player.guard += 5
      }
      if (id === 'keeper-oath' && branch === 'p4') {
        this.player.maxHealth += 4
        this.player.health += 4
      }
    }
    const mod = this.discoveries.find((d) => d.id === id)?.mod
    if (mod === 'prime') this.charge = Math.min(12, this.charge + ETCH.prime)
    if (mod === 'mend') this.player.health = Math.min(this.player.maxHealth, this.player.health + ETCH.mend)
    this.cardLevels[id] = choice.nextLevel
    if (choice.worth) this.quality[id] = (this.quality[id] ?? 0) + choice.worth
    if (id === 'fault' && this.nextFault === 0) this.nextFault = this.kills
    for (const powerId of SURVIVOR_POWERS) {
      if (powerId === id) this.activePowerLevels[powerId] = choice.nextLevel
    }
    if ((id === 'lodestar' || id === 'sunbee') && this.solarEclipse) {
      this.sky.merge()
      this.nextPowerTick.lodestar = this.nextPowerTick.sunbee = this.tick
    }
    if (choice.kind === 'manual') {
      const weapon = id as WeaponId
      if (!this.loadout.includes(weapon)) this.loadout.push(weapon)
      else this.refillAmmo(0.28)
      if (!given) this.equip(weapon)
    }
    // Claim a tracked link after *both* the rank and the loadout are final.
    // The automatic can be picked before its manual partner.
    if (this.trackedPair) {
      const plan = this.trackedSchool
      if (plan ? this.study?.skills[plan]?.fuse ? fusionReady(plan, this.cardLevels) :
        this.loadout.includes(plan) && this.cardLevel(schools[plan].partner) > 0 : fused(this.cardLevels, this.trackedPair))
        this.trackedPair = undefined
    }
    if (id === 'vital') {
      const strength = choice.worth === undefined ? 1 : STRENGTH[choice.rarity]
      const gain = vitalGain(choice.nextLevel, strength, branch)
      this.player.maxHealth += gain.capacity
      const excess = this.player.health + gain.healing - this.player.maxHealth
      this.player.health = Math.min(this.player.maxHealth, this.player.health + gain.healing)
      if (branch === 'p2') this.storedHealth += Math.min(10, Math.max(0, excess))
      if (branch === 'p4') this.storedHealth += 6
    }
    if (id === 'ironheart') {
      const gain = ironHP(this.weight(id), this.pathRanks[id]) - priorIron
      this.player.maxHealth += gain
      this.player.health = Math.min(this.player.maxHealth, this.player.health + gain + (branch === 'p2' ? 8 : 0))
      if (branch === 'p5') {
        this.player.maxGuard += 4
        this.player.guard += 4
      }
    }
    if (id === 'heartseed') {
      if (!choice.level) this.nextSeed = this.tick + 60
      if (branch === 'p2') this.hitWards++
      if (branch === 'p3') {
        this.player.maxHealth += 6
        this.player.health += 6
      }
    }
    if (id === 'magnet-pill') this.nextMagnet = this.tick
    if (id === 'rapid-fire' && branch === 'p4') this.addReserves(0.04, 0.2)
    if (id === 'still-hand') this.stillTicks = Math.min(this.stillTicks, this.steadyTicks)
    if (id === 'stock') {
      this.refillAmmo(0.32 + 0.05 * this.pathRank('stock', 'p1'))
      if (branch === 'p4') this.chargeOrReserves()
    }
  }

  interact(): boolean {
    if (this.status !== 'active' || this.lastObjectiveTick === this.tick) return false
    const objective = this.route ? this.activeObjective : this.objectives.find(
      item => !item.complete && (item.x - this.player.x) ** 2 + (item.y - this.player.y) ** 2 <= 1.75 ** 2)
    if (!objective) return false
    const here = (objective.x - this.player.x) ** 2 + (objective.y - this.player.y) ** 2 <= 1.75 ** 2
    if (this.sounding?.boarding) {
      if (!here) return false
      this.lastObjectiveTick = this.tick
      if (++objective.progress >= objective.target) {
        objective.complete = true
        this.followKeeper()
      }
      return true
    }
    if (!here && (!this.sounding || objective.kind === 'passage')) return false
    if (objective.id === 'door1' && this.guardian && this.guardian.mode !== 'dead') return false
    if (this.sealRemaining(objective) > 0) return false
    this.lastObjectiveTick = this.tick
    if (this.sounding && objective.kind !== 'passage') {
      const before = objective.progress
      const previous = this.sounding.course
      const postX = objective.x, postY = objective.y
      const working = this.sounding.tick(objective, this.player, this.tick, this.kills)
      const route = this.sounding.course
      // An outbound radio call is chosen as the player steps out. It
      // confirms immediately, without crediting a hold outside the valve.
      if (route && !previous && route !== 'hush' && this.sounding.kind !== 'knock') {
        const low = route === 'moon' || route === 'forecast' || route === 'lips' ||
          route === 'whistle' || route === 'sea' || route === 'ford' || route === 'button'
        const cue = this.emit('telegraph', this.player.x, this.player.y, 1, low ? 1 : 3)
        if (cue) cue.message = this.afterIndex === 0 || this.afterIndex === 6 ? route
          : route === 'whistle' || route === 'sea' ? 'triangulate' : 'prism'
      }
      if (!working) return false
      const kind = this.sounding.kind
      if (kind === 'prism' || kind === 'triangulate') {
        const parts = kind === 'prism' ? 4 : 5
        const cue = Math.floor(parts * objective.progress / objective.target)
        if (cue > Math.floor(parts * before / objective.target)) {
          const note = this.emit('telegraph', this.player.x, this.player.y, 1, cue)
          if (note) note.message = kind
        }
      } else if (kind === 'pulse' && (route === 'sea' || route === 'rift')) {
        const cue = Math.floor(3 * objective.progress / objective.target)
        if (cue > Math.floor(3 * before / objective.target)) {
          this.sounding.release(this.activeEnemies,postX,postY)
          const stroke = this.emit('telegraph',postX,postY,1,cue)
          if (stroke) stroke.message = 'triangulate'
        }
      } else if (kind === 'listen' && route === 'whistle' && previous && this.sounding.pipeBeat(before)) {
        const note = this.emit('telegraph', objective.x, objective.y, 1, 1)
        if (note) note.message = 'triangulate'
      } else if (kind === 'tune' && route === 'apology') {
        // Bo has actually answered at the end of each quiet stop.
        const end = before < objective.target / 4 ? objective.target / 4 : 2 * objective.target / 3
        if (before < end && objective.progress >= end) {
          const note = this.emit('telegraph', objective.x, objective.y, 1, end < objective.target / 2 ? 2 : 4)
          if (note) note.message = 'reply'
        }
      } else if (kind === 'knock') {
        // Trigger at the middle of the stroke. Pauses can hold the key
        // down but must never repeat a call or its reply.
        const cue = Math.floor(5 * objective.progress / objective.target + .5)
        if (cue > Math.floor(5 * before / objective.target + .5)) this.emit('telegraph', objective.x, objective.y, 1, cue)
      }
    } else {
      objective.progress = Math.min(objective.target, objective.progress + (this.keepsake === 0 ? 1.2 : 1))
    }
    if (objective.progress < objective.target) return true
    objective.complete = true
    if (objective.kind === 'passage') {
      this.phase++
      this.arsenal.clear()
      this.terrainPowers.clear()
      this.clearForms()
      this.sectorStarted = this.elapsed
      this.player.invulnerable = 2.4
      this.player.health = Math.min(this.player.maxHealth, this.player.health + this.arrivalHeal)
      if (this.crewLesson === 0 && this.canSpecial) this.charge = 12
      this.hearthWard?.landmark(this.player, this.tick)
      this.securedLoot.essence += 1
      this.refillAmmo(0.2)
      this.emit(
        'phase',
        objective.x,
        objective.y,
        0,
        this.phase,
        0,
        0,
        this.currentWeapon,
        'physical',
        'core',
        undefined,
        'New sector',
      )
    } else if (objective.kind === 'rune') {
      this.runeDamage = 0.2
      this.runeMove = 0.35
      this.securedLoot.essence += 2
    } else if (objective.kind === 'ore') {
      this.securedLoot.ore += 8
    } else {
      this.bossExposed = 1
      this.securedLoot.scrap += 16
      this.refillAmmo(0.5)
    }
    this.addScore(140, 'objective')
    this.emit(
      'objective',
      objective.x,
      objective.y,
      0,
      140,
      0,
      0,
      this.currentWeapon,
      'electric',
      'core',
      undefined,
      objective.label,
    )
    return true
  }

  private random() {
    this.randomState ^= this.randomState << 13
    this.randomState ^= this.randomState >>> 17
    this.randomState ^= this.randomState << 5
    return (this.randomState >>> 0) / 4294967296
  }

  private wild() {
    this.wildState ^= this.wildState << 13
    this.wildState ^= this.wildState >>> 17
    this.wildState ^= this.wildState << 5
    return (this.wildState >>> 0) / 4294967296
  }

  private scatter() {
    this.scatterState ^= this.scatterState << 13
    this.scatterState ^= this.scatterState >>> 17
    this.scatterState ^= this.scatterState << 5
    return (this.scatterState >>> 0) / 4294967296
  }

  private cardLevel(id: string) {
    return this.cardLevels[id] ?? 0
  }
  /** What the grades of the picks have added to a card on top of its ranks. */
  readonly quality: Record<string, number> = {}
  private strength(id: string) {
    return (this.cardLevels[id] ?? 0) + (this.quality[id] ?? 0)
  }
  private weight(id: string) {
    return passiveWeight(this.cardLevels[id] ?? 0) + (this.quality[id] ?? 0)
  }

  private normalizePowerLevel(level: number) {
    return limit(Math.floor(finite(level, 0)), 0, MAX_RANK)
  }

  private emit(
    type: EventType,
    x: number,
    y: number,
    z: number,
    power = 1,
    dx = 0,
    dy = 0,
    weapon: WeaponId | 'enemy' = this.currentWeapon,
    element: ElementId = 'physical',
    zone: HitZone = 'core',
    enemyKind?: EnemyKind,
    message?: string,
  ) {
    const index = this.events.length
    // A hit also drives the simulation's local damage ledger. Keep a
    // scratch slot when the render queue is full, without extending it.
    if (index >= 512 && type !== 'hit') return
    const event = this.eventPool[index] ?? { type, x, y, z, dx, dy, power, weapon, element, zone }
    event.type = type
    event.imprint = event.bearing = undefined
    event.x = x
    event.y = y
    event.z = z
    event.power = power
    event.dx = dx
    event.dy = dy
    event.weapon = weapon
    event.element = element
    event.zone = zone
    event.opening = undefined
    event.leftYaw = undefined
    event.volleySize = event.shotForce = undefined
    event.primed = false
    event.hunter = event.gilded = false
    event.denizen = event.breed = event.guise = event.strike = event.bug = undefined
    event.strikeReach = 0
    event.enemyKind = enemyKind
    event.message = message
    event.targetId = undefined
    event.targetGeneration = undefined
    event.lostWing = undefined
    event.round = event.scatter = event.grouping = event.trauma = event.rank = undefined
    event.edge = undefined
    event.affinity = event.section = undefined
    event.responseVariant = event.strikeCount = event.limbPoint = event.tissue = event.blastRadiusFraction = undefined
    event.woundId = event.pelletTravel = event.priorPasses = undefined
    event.openedPayload = undefined
    event.perforated = undefined
    event.exitX = undefined
    event.exitY = undefined
    event.exitZ = undefined
    event.xpFill = undefined
    event.source = undefined
    event.lingering = undefined
    event.roundSpan = event.roundRise = event.roundHop = undefined
    event.bladeStep = event.bladePeriod = undefined
    event.bladeCut = undefined
    event.defeatedRadius = event.diveX = event.diveY = undefined
    event.eccentricity = undefined
    event.spiderLeg = event.missingLegs = undefined
    event.practiceDummy = false
    event.powerId = undefined
    event.drains = undefined
    event.halfWidth = undefined
    event.powerPhase = undefined
    event.descentTicks = undefined
    this.eventPool[index] = event
    if (index < 512) this.events.push(event)
    return event
  }

  private advanceTimers() {
    this.weaponTick++
    if (this.dodgeWindow > 0) this.dodgeWindow--
    if (this.focusTicks > 0) this.focusTicks--
    const player = this.player
    player.invulnerable = Math.max(0, player.invulnerable - STEP)
    player.dashCooldown = Math.max(0, player.dashCooldown - STEP)
    player.specialCooldown = Math.max(0, player.specialCooldown - STEP)
    // Floating point residues at exact multiples of STEP must not add another frame.
    this.attackTimer = this.attackTimer <= STEP + 1e-9 ? 0 : this.attackTimer - STEP
    this.parryTimer = Math.max(0, this.parryTimer - STEP)
    this.counterTimer = Math.max(0, this.counterTimer - STEP)
    this.chainTimer = Math.max(0, this.chainTimer - STEP)
    if (this.frenzyTime > 0 && (this.frenzyTime -= STEP) <= 0) this.frenzyStacks = 0
    if (this.chainTimer === 0 && (this.combo !== 0 || this.multiplier > 1)) {
      this.combo = 0
      this.multiplier = 1
    }
    if (player.reloadTimer <= 0) return
    const delta = this.reloadAttempt === 'lock' ? STEP * 2.5 : STEP
    player.reloadTimer = player.reloadTimer <= delta + 1e-9 ? 0 : player.reloadTimer - delta
    if (player.reloadTimer > 0) return
    const weapon = this.currentWeapon
    const amount = Math.min(player.maxMagazine - player.magazine, this.reserves[weapon])
    if (weapon === 'glassgun' || this.reloadRack) this.glassHeat = 0
    this.magazines[weapon] += amount
    this.reserves[weapon] -= amount
    const rack = this.reloadRack
    if (this.reloadRack) {
      this.reloadRack = false
      for (const id of this.loadout) {
        if (id === weapon || id === 'katana') continue
        const space = WEAPON_SPECS[id].magazine + (this.bonuses[id]?.magazine ?? 0) - this.magazines[id]
        const fill = Math.max(0, Math.min(space, this.reserves[id]))
        this.magazines[id] += fill
        this.reserves[id] -= fill
      }
    }
    this.syncWeapon()
    if (amount > 0) {
      this.primed = this.reloadAttempt === 'lock'
      if (this.primed && rack) {
        this.prestige.perfect()
        this.steady = this.prestige.rank >= 4
      }
      if (this.primed) {
        this.perfectReloads++
        if (this.crewLesson === 5) this.nuraUntil = this.tick + 240
        if (this.keepsake === 5 && this.tick >= this.nextFlask && player.health < player.maxHealth) {
          this.nextFlask = this.tick + 480
          player.health = Math.min(player.maxHealth, player.health + 3)
          this.emit('surge', player.x, player.y, .16, 1, 0, 0, this.currentWeapon, 'ice', 'core', undefined, 'Painted flask')
        }
        if (this.fieldHero === 'inez') player.guard = Math.min(player.maxGuard, player.guard + 12)
        if (this.cardLevel('two-breaths')) {
          this.breathUntil = this.tick + Math.round(60 * (0.35 + 0.14 * this.weight('two-breaths'))) +
            12 * this.pathRank('two-breaths', 'p1')
          player.guard = Math.min(player.maxGuard, player.guard + 8 * this.pathRank('two-breaths', 'p3'))
          player.dashCooldown = Math.max(0, player.dashCooldown - 0.25 * this.pathRank('two-breaths', 'p4'))
          this.emit('surge', player.x, player.y, 0.15, 1.08)
        }
      }
      const loaded = this.emit('loaded', player.x, player.y, player.z, amount)
      if (loaded) loaded.primed = this.primed
      // Only a committed refill qualifies. One cast per rack, even when it fills three guns.
      if (this.origin.spell && this.reloadSpell && this.spellReady) this.castSpell(this.origin.spell)
      const heal = this.cardLevel('suture'),
        cold = this.cardLevel('cold-front')
      if (heal) {
        const stitch = this.weight('suture') + this.pathRank('suture', 'p1') +
          (player.health < 0.35 * player.maxHealth ? 2 * this.pathRank('suture', 'p2') : 0) +
          (this.primed ? 2 * this.pathRank('suture', 'p3') : 0)
        player.health = Math.min(player.maxHealth, player.health + stitch)
        player.guard = Math.min(player.maxGuard, player.guard + 4 * this.pathRank('suture', 'p4'))
      }
      if (cold) {
        this.areaPower(
          'nova',
          player.x,
          player.y,
          2 + 0.3 * cold + 0.2 * this.pathRank('cold-front', 'p1'),
          (cold === MAX_RANK ? 2 : 1) * (9 + 4 * this.strength('cold-front') + 4 * this.pathRank('cold-front', 'p3')) *
            (this.primed ? 1 + 0.3 * this.pathRank('cold-front', 'p5') : 1),
          'ice',
          undefined, 'cold-front',
        )
        if (heal) player.guard = Math.min(player.maxGuard, player.guard + 8)
      }
    }
  }

  private castSpell({ id, rank }: NonNullable<CombatOptions['spell']>) {
    const targets = spellTargets(id, rank, this.player, this.activeEnemies, this.origin.blastBlocked)
    if (!targets.length) return
    this.spellReadyAt = this.tick + spellCooldown * 60
    const scale = this.damageScale * (this.primed ? perfectCast : 1)
    const powerId = id === 'fire' ? 'meteor' : id === 'ice' ? 'nova' : 'shock'
    for (const { enemy, generation, damage, dx, dy, distance } of targets) {
      if (this.status !== 'active' || this.finale) break
      if (!enemy.active || enemy.generation !== generation) continue
      const radius = id === 'electric' ? distance : id === 'fire' ? 1.15 : 0.79
      this.emitPower(powerId, enemy.x, enemy.y, enemy.z + (id === 'electric' ? 0.7 : 0.2), radius, dx, dy, id)
      const before = enemy.health
      this.hit(enemy, damage * scale, this.currentWeapon, id, dx, dy, 'core', 'spell', { powerId })
      if (id === 'ice' && enemy.kind !== 'boss' && enemy.breed !== 'king' && enemy !== this.guardian?.foe &&
          enemy.active && enemy.generation === generation && enemy.health < before) {
        if (this.primed) {
          enemy.held = Math.max(enemy.held, 1 + .2 * (rank - 1))
          enemy.telegraph = enemy.chargeTime = 0
          enemy.strike = undefined
        } else {
          enemy.knockX += dx * 3.2
          enemy.knockY += dy * 3.2
        }
      }
    }
  }

  private restoredWeapon() {
    const id = this.dryFallback
    if (id && this.currentWeapon === 'katana' && this.loadout.includes(id) &&
        this.reserves[id] >= WEAPON_SPECS[id].magazine + (this.bonuses[id]?.magazine ?? 0)) return id
  }

  private ordinaryForm(step: number, linked: boolean): Cut {
    if (step === 3) return 'rising'
    if (step === 5) return 'stab'
    return !linked && this.weaponTick - this.lastCut >= 60 && this.skills.includes('iaido') ? 'draw' : ''
  }

  private autoAim() {
    const p = this.player
    // A refilled gun can be drawn while the target is still at range. Work,
    // manual switches and an unfinished swing continue to take precedence.
    const weapon = (!this.attackTimer && this.restoredWeapon()) || this.currentWeapon
    const blade = weapon === 'katana'
    const linked = this.weaponTick <= this.followUntil
    const range = blade ? this.bladeReach(this.ordinaryForm(linked ? this.katanaChain + 1 : 1, linked)) :
      weapon === 'shotgun' ? 10 :
      weapon === 'saltshot' ? .42 + trialSpecs.saltshot.velocity * saltFlight(this.pathRank('saltshot','technique')) :
      weapon === 'cindermaw' ? .42 + trialSpecs.cindermaw.velocity * coalFlight(this.pathRank('cindermaw','technique')) : 14
    const target = this.nearestEnemy(p.x, p.y, range, undefined, blade)
    if (!target || !target.active) return false
    const dx = target.x - p.x,
      dy = target.y - p.y
    const length = Math.hypot(dx, dy)
    if (length > 0.001) {
      p.aimX = dx / length
      p.aimY = dy / length
    }
    return true
  }

  private updateAim(input: InputFrame) {
    const x = finite(input.aimX, 0)
    const y = finite(input.aimY, 0)
    const magnitude = Math.hypot(x, y)
    if (magnitude < 0.05) return
    this.player.aimX = x / magnitude
    this.player.aimY = y / magnitude
  }

  /** Blocking is learned in the Defence branch (Raise Guard). */
  get canBlock() {
    return this.skills.includes('block')
  }

  private updateGuard(block: boolean) {
    const player = this.player
    player.blocking = block && this.canBlock && player.guard > 0 && this.dashTimer <= 0
    // A held stick must not reset a partial shield turn every tick.
    const tracking = player.blocking && this.guardAim(!this.heldBlock)
    if (!player.blocking) this.guardRaised = undefined
    if (player.blocking && !this.heldBlock) {
      this.guardRaised = this.tick
      this.parrySpent = false
      this.parryTimer = this.skills.includes('mirror') ? MIRROR_GUARD_TIME : GUARD_TIME
    }
    if (!player.blocking)
      player.guard = Math.min(
        player.maxGuard,
        player.guard + STEP * (recoveryRate(this.skills.includes('brace'), this.training.footing) +
          2 * this.pathRank('heartseed', 'p5') + (this.currentWeapon === 'katana' ? 2 * this.pathRank('blade-rush', 'p5') : 0) +
          (this.petSignal.kind === 'danger' && this.petSignal.until > this.tick ? 6 * this.pathRank('watch-eye', 'p5') : 0)),
      )
    return tracking
  }

  /** How much of the wait for the next dash is over. */
  get dashReady() {
    return this.canDash ? limit(1 - this.player.dashCooldown / this.dashWait, 0, 1) : 0
  }
  private dashWish: Pick<InputFrame, 'dashX' | 'dashY' | 'dashPower'> | undefined
  /** Asked for a breath too early, a dash comes the moment it can. A thumb should not have to know the clock. */
  private askDash(input: InputFrame) {
    const wait = this.player.dashCooldown
    if (input.dash && !this.heldDash) {
      this.dashWish = undefined
      if (wait <= 0) this.startDash(input)
      else if (wait <= 0.17)
        this.dashWish = {
          dashX: input.dashX ?? input.moveX,
          dashY: input.dashY ?? input.moveY,
          dashPower: input.dashPower,
        }
    } else if (this.dashWish && wait <= 0) {
      this.startDash({ ...input, ...this.dashWish })
      this.dashWish = undefined
    }
  }

  private windGust(dx: number, dy: number) {
    const p = this.player
    this.windUntil = this.tick + windTicks(this.pathRanks.windboot)
    this.stepsToGust = 0
    p.guard = Math.min(p.maxGuard, p.guard + 3 * this.pathRank('windboot', 'p4'))
    const gust = this.emit('power', p.x, p.y, .16, 1, dx, dy)
    if (gust) gust.source = 'windboot'
  }

  private startDash(input: InputFrame) {
    const player = this.player
    let x = finite(input.dashX ?? input.moveX, 0)
    let y = finite(input.dashY ?? input.moveY, 0)
    let magnitude = Math.hypot(x, y)
    if (magnitude < 0.1) {
      x = player.aimX
      y = player.aimY
      magnitude = 1
    }
    const dashDuration = this.skills.includes('slide') ? 0.22 : 0.17
    const velocity = limit(finite(input.dashPower ?? 1, 1), 0.72, 1.35) * this.baseDashMultiplier * 17 +
      0.2 * this.pathRank('stride', 'p2') / (STEP * Math.ceil(dashDuration / STEP))
    this.dashVX = (x / magnitude) * velocity
    this.dashVY = (y / magnitude) * velocity
    this.moveVX = 0
    this.moveVY = 0
    if (this.stage === 4 && this.phase === 2 && this.route && !this.sounding) this.tideImage(false)
    this.dodgeWindow = player.invulnerable <= 0 && !this.pursuit ? 7 : 0
    this.dashTimer = dashDuration
    if (this.wingReady && !this.burrow.grip.active && !this.guardian?.cinematic) {
      this.takeoff = this.tick
      this.breathAt = -100
    }
    if (this.skills.includes('rush')) this.tailwind = this.tick + 60
    player.invulnerable = Math.max(player.invulnerable, (this.skills.includes('slip') ? 0.31 : 0.18) + 0.03 * this.pathRank('stride', 'p4'))
    player.dashCooldown = Math.max(
      0.37,
      (0.92 - (this.skills.includes('afterimage') ? 0.14 : 0) - 0.065 * this.weight('stride')) * (1 - 0.04 * this.pathRank('stride', 'p3')) - 0.04 * this.pathRank('herald-oath','p3'),
    )
    if (this.keepsake === 4) player.dashCooldown /= 1.1
    this.dashWait = player.dashCooldown
    player.blocking = false
    // A dodge can trigger the learned draw cut, but cannot bypass normal recovery.
    if (this.currentWeapon !== 'katana') this.attackTimer = Math.min(this.attackTimer, 0.075)
    const sand = this.cardLevel('hourglass')
    if (sand) {
      const reach = (5.5 + 0.65 * this.pathRank('hourglass', 'p2')) * this.area
      const cue = this.emit('power',player.x,player.y,.1,reach,0,0,this.currentWeapon,'electric')
      if (cue) cue.source = 'hourglass'
      const duration = 1 + 0.25 * this.weight('hourglass') + 0.5 * Number(fused(this.cardLevels, 'hourglass'))
      const until = this.tick + Math.round(60 * (duration + 0.2 * this.pathRank('hourglass', 'p1')))
      let caught = false
      for (const foe of this.activeEnemies) {
        if (Math.hypot(foe.x - player.x, foe.y - player.y) > reach + foe.radius) continue
        foe.slowed = until
        caught = true
      }
      if (caught) {
        player.dashCooldown = Math.max(0.37, player.dashCooldown - 0.06 * this.pathRank('hourglass', 'p5'))
        this.dashWait = player.dashCooldown
      }
    }
    const cinder = this.cardLevel('cinder-step')
    if (cinder)
      this.areaPower(
        this.perimeter ? 'nova' : 'meteor',
        player.x,
        player.y,
        1.8 + cinder * 0.16 + 0.2 * this.pathRank('cinder-step', 'p1'),
        8 + 6 * cinder + 4 * this.pathRank('cinder-step', 'p2'),
        'fire',
        undefined, 'cinder-step',
      )
    if (this.cardLevels['glass-path']) {
      const x0 = player.x,
        y0 = player.y
      const u = this.dashVX / 60,
        v = this.dashVY / 60
      const count = 3 + this.pathRank('glass-path', 'p1')
      for (let i = 0; i < count * 4; i += 4)
        this.emit('splinter', x0 + u * i, y0 + v * i, 0.14, 1, u, v, 'shard', 'ice')
      this.defer(18 - 3 * this.pathRank('glass-path', 'p3'), () => this.breakGlass(x0, y0, u, v, count))
    }
    if (this.skills.includes('wake')) this.shockwave(2.8, 12 * this.damageScale)
    this.emit('dash', player.x, player.y, 0, 1, x / magnitude, y / magnitude)
  }

  private breakGlass(x: number, y: number, u: number, v: number, count = 3) {
    const hits = new Set<number>()
    const radius = 0.9 + 0.15 * this.pathRank('glass-path', 'p2')
    for (let i = 0; i < count * 4; i += 4) {
      const px = x + u * i,
        py = y + v * i
      this.emit('surge', px, py, 0.08, radius)
      for (let j = this.activeEnemies.length - 1; j >= 0; j--) {
        const e = this.activeEnemies[j]
        if (!e?.active || hits.has(e.id)) continue
        const dx = e.x - px,
          dy = e.y - py,
          d = Math.hypot(dx, dy)
        if (d > e.radius + radius || this.origin.blastBlocked?.(px, py, e.x, e.y)) continue
        hits.add(e.id)
        this.hit(
          e,
          (9 + 5 * this.weight('glass-path') + 4 * this.pathRank('glass-path', 'p4')) * this.damageScale,
          'shard',
          'ice',
          dx / (d || 1),
          dy / (d || 1),
          'leg',
          'glass-path',
        )
      }
    }
  }
  private updateMovement(input: InputFrame, auto: boolean) {
    if (this.cardLevels['still-hand'])
      this.stillTicks =
        this.dashTimer > 0 || Math.abs(input.moveX) + Math.abs(input.moveY) > 0.01
          ? 0
          : Math.min(this.steadyTicks, this.stillTicks + 1)
    const player = this.player
    if (this.dashTimer > 0) {
      player.x += this.dashVX * STEP
      player.y += this.dashVY * STEP
      this.dashTimer = Math.max(0, this.dashTimer - STEP)
      if (!this.dashTimer) {
        this.afterwind = this.tick + 60
        if (this.cardLevels.windboot) this.windGust(this.dashVX, this.dashVY)
        const cinder = this.cardLevel('cinder-step')
        if (cinder === MAX_RANK)
          this.areaPower(this.perimeter ? 'nova' : 'meteor', player.x, player.y,
            2.4 + 0.2 * this.pathRank('cinder-step', 'p1'), 38 + 4 * this.pathRank('cinder-step', 'p2'),
            'fire', undefined, 'cinder-step')
        if (cinder && this.cardLevel('nova')) this.areaPower('nova', player.x, player.y, 2.7, 18, 'ice')
        if (this.skills.includes('drawcut') && this.currentWeapon === 'katana') {
          const speed = Math.hypot(this.dashVX, this.dashVY) || 1
          const x = this.dashVX / speed,
            y = this.dashVY / speed
          this.emit('attack', player.x, player.y, 1, 1.3, x, y, 'katana', this.attackElement, 'core', undefined, 'draw')
          this.swing(24 * SWORD_POWER * this.damageScale * this.weaponScale('katana'), false, false, x, y, 'draw')
        }
        if (this.skills.includes('backdraft')) this.shockwave(2.4, 11 * this.damageScale)
      }
    } else {
      const x = finite(input.moveX, 0)
      const y = finite(input.moveY, 0)
      const length = Math.max(1, Math.hypot(x, y))
      // Unarmed travel stays free. Only combat footwork depends on aim.
      const moving = Math.hypot(x, y)
      // The first expedition has no dash yet. Walking still earns a burst.
      if (this.cardLevels.windboot && moving > .1 && !this.pursuit &&
          ++this.stepsToGust >= windCharge(this.pathRanks.windboot)) this.windGust(x, y)
      if (this.origin.plummet && !this.pursuit) {
        if (!this.wasMoving && moving > 0.001) this.stepWeight = this.tick + 9
        this.wasMoving = moving > 0.001
      }
      const facing =
        moving > 0.001 && ((this.oneHand ? auto : input.attack) || player.blocking)
          ? limit((x * player.aimX + y * player.aimY) / moving, -1, 1)
          : 1
      const stride =
        facing >= 0
          ? this.handling.strafe + (1 - this.handling.strafe) * facing
          : this.handling.strafe + (this.handling.strafe - this.handling.retreat) * facing
      const rating =
        (this.baseMoveSpeed * (1 + 0.09 * this.weight('stride') + 0.03 * this.pathRank('stride', 'p1')) + this.runeMove) *
        (this.tick < this.afterwind ? 1 + 0.06 * this.pathRank('stride', 'p5') : 1) *
        (this.petSignal.kind === 'scent' && this.petSignal.until > this.tick ? 1 + 0.04 * this.pathRank('trail-nose', 'p5') : 1) *
        (this.cardLevels.windboot ? 1 + windRating(this.weight('windboot'), this.pathRanks.windboot) +
          (this.tick < this.windUntil ? windBurst(this.pathRanks.windboot) : 0) : 1) *
        (this.tick < this.tailwind ? 1.18 : 1) *
        (this.tick < this.blessingEnds.wind ? 1.16 : 1) *
        (this.tick < this.hornUntil ? HORN.speed : 1)
      // The scripted escape uses a fixed sprint and no profile upgrades.
      const speed =
        stride *
        (this.tick < this.stepWeight ? 0.75 : 1) *
        (this.shore >= 2 && !this.pursuit ? 1 + 0.12 * (1 - Math.abs(facing)) : 1) *
        (this.pursuit ? this.baseMoveSpeed : runSpeed(rating) * (1 - 0.05 * this.pathRank('heartseed', 'p1'))) *
        (this.dragon ? 1 + .32 * this.flightLift : 1) *
        (player.blocking ? 0.57 : 1) *
        this.flies.slow
      // Brake faster on release or reversal than when building speed from rest.
      const braking = (x === 0 && y === 0) || x * this.moveVX + y * this.moveVY < -0.01
      // Split correction into the requested heading and remaining lateral
      // momentum. Steering can improve without making the first step faster.
      const lateral = moving > 0.001 ? (this.moveVY * x - this.moveVX * y) / (moving * moving) : 0
      const response = braking ? this.handling.braking : this.handling.acceleration
      const correction = braking ? 0 : (this.handling.steering - response) * lateral
      this.moveVX += ((x / length) * speed - this.moveVX) * response + correction * y
      this.moveVY += ((y / length) * speed - this.moveVY) * response - correction * x
      player.x += this.moveVX * STEP
      player.y += this.moveVY * STEP
    }
    if (this.lungeTicks > 0) {
      this.lungeTicks--
      player.x += this.lungeX
      player.y += this.lungeY
    }
    const length = Math.hypot(player.x, player.y)
    const limitRadius = this.perimeter ? FIELD_RADIUS : this.arenaRadius - player.radius
    if (length <= limitRadius) return
    player.x *= limitRadius / length
    player.y *= limitRadius / length
  }

  private syncWeapon() {
    const weapon = this.currentWeapon
    this.player.magazine = this.magazines[weapon]
    this.player.maxMagazine = WEAPON_SPECS[weapon].magazine + (this.bonuses[weapon]?.magazine ?? 0)
    this.player.reserve = this.reserves[weapon]
  }

  private swap() {
    const index = this.loadout.indexOf(this.currentWeapon)
    const next = this.loadout[(index + 1) % this.loadout.length]
    this.equip(next)
  }

  private equip(weapon: WeaponId, emptyRack = false) {
    // An intentional switch, including the player explicitly picking the
    // sword again, cancels the automatic return to a dry weapon.
    this.dryFallback = emptyRack && weapon === 'katana' && this.currentWeapon !== 'katana'
      ? this.currentWeapon : undefined
    if (weapon === this.currentWeapon) return
    // A fresh weapon can fire quickly. A put-away barrel still has to cycle.
    const stored = this.holstered[this.currentWeapon] ??= { until: 0, duration: 0 }
    stored.until = this.weaponTick + Math.ceil((this.attackTimer - 1e-9) / STEP)
    stored.duration = this.attackDuration
    if (weapon !== 'katana' && this.steady) {
      this.steady = false
      this.steadyUntil = this.tick + 24
    }
    this.indexShots = 0
    this.sight.ticks = 0
    this.sight.key = -1
    // A buffered bow or spear tap belongs to the weapon that started drawing.
    this.drawingSince = -1
    this.player.weapon = weapon
    this.player.reloadTimer = 0
    this.reloadRack = false
    this.primed = false
    this.attackTimer = Math.min(this.attackTimer, 0.09 - 0.02 * this.pathRank('tempo', 'p3') - (weapon === 'katana' ? 0 : 0.01 * this.pathRank('rapid-fire', 'p5')))
    const previous = this.holstered[weapon]
    if (previous && previous.until > this.weaponTick) {
      this.attackTimer = Math.max(this.attackTimer, (previous.until - this.weaponTick) * STEP)
      this.attackDuration = Math.max(this.attackTimer, previous.duration)
    }
    this.katanaChain = 0
    this.followUntil = -1
    this.sword.reset()
    this.syncWeapon()
  }

  private indexShots = 0
  private breakerUntil = -1
  private sight = { x: 0, y: 0, ticks: 0, key: -1, until: -1 }
  private embers: { x: number; y: number; u: number; v: number; end: number; damage: number; skip: number }[] = []
  private guideSight() {
    const sight = this.sight,
      p = this.player
    if (
      this.dashTimer > 0 ||
      p.blocking ||
      sight.x * p.aimX + sight.y * p.aimY < 0.991 ||
      (this.tick > sight.until && sight.key >= 0)
    ) {
      sight.x = p.aimX
      sight.y = p.aimY
      sight.ticks = 0
      sight.key = -1
      return
    }
    if (++sight.ticks < 24) return
    let best = sight.key === -1 ? 0.994 : 0.942
    let target: Enemy | undefined
    for (const enemy of this.activeEnemies) {
      const x = enemy.x - p.x,
        y = enemy.y - p.y,
        d = Math.hypot(x, y)
      if (!enemy.active || d < 0.1 || d > 15) continue
      const dot = (x * p.aimX + y * p.aimY) / d
      if (dot <= best || this.origin.blastBlocked?.(p.x, p.y, enemy.x, enemy.y)) continue
      best = dot
      target = enemy
    }
    if (!target || (sight.key >= 0 && bodyKey(target) !== sight.key)) {
      sight.key = -1
      sight.ticks = 0
      return
    }
    if (sight.key < 0) {
      sight.key = bodyKey(target)
      sight.until = this.tick + 59
    }
    const x = target.x - p.x,
      y = target.y - p.y,
      d = Math.hypot(x, y)
    p.aimX = x / d
    p.aimY = y / d
  }
  private heatEdge() {
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const line = this.embers[i]
      if (this.tick >= line.end) {
        this.embers.splice(i, 1)
        continue
      }
      if ((line.end - this.tick) % 12) continue
      for (let j = this.activeEnemies.length - 1; j >= 0; j--) {
        const e = this.activeEnemies[j]
        if (
          !e?.active ||
          bodyKey(e) === line.skip ||
          lineDistance(e.x, e.y, line.x, line.y, line.u, line.v) > e.radius + 0.18
        )
          continue
        this.hit(e, line.damage, 'katana', 'fire', (line.u - line.x) / 1.4, (line.v - line.y) / 1.4, 'leg', 'embers')
      }
    }
  }
  private reloadRack = false
  private cycleGuns() {
    if ((!this.skills.includes('carousel') && this.prestige.rank < 2) || this.currentWeapon === 'katana') return false
    const guns = this.loadout.filter((id) => id !== 'katana')
    if (this.prestige.reverse) guns.reverse()
    if (guns.length < 2) {
      if (this.prestige.rank >= 2 && !this.player.reserve) {
        this.equip('katana', true)
        return true
      }
      return false
    }
    const start = guns.indexOf(this.currentWeapon) + 1
    const loaded = [...guns.slice(start), ...guns.slice(0, start)].find((id) => this.magazines[id] > 0)
    if (loaded) {
      const dry = this.player.magazine === 0
      this.equip(loaded)
      if (dry && this.origin.patterns?.[loaded]?.magazine) this.indexShots = 2
      return true
    }
    const first = guns.find((id) => this.reserves[id] > 0)
    if (!first) {
      this.equip('katana', true)
      return true
    }
    this.equip(first)
    this.startReload(guns)
    this.reloadRack = this.player.reloadTimer > 0
    return this.reloadRack
  }

  private magazineTime(weapon: WeaponId) {
    const player = this.player
    return (
      lensTime(WEAPON_SPECS[weapon].reload, weapon === 'glassgun' ? this.training.cooling : 0) *
      (this.study?.skills[weapon]?.reload ? .92 : 1) *
      (this.skills.includes('quick') ? 0.85 : 1) *
      (1 - 0.12 * this.pathRank(weapon, 'reserve')) *
      (1 - 0.03 * this.pathRank('tempo', 'p2')) *
      (weapon === 'katana' ? 1 : 1 - 0.04 * this.pathRank('rapid-fire', 'p2')) *
      (this.frenzyStacks ? 1 - 0.05 * this.pathRank('frenzy', 'p4') : 1) *
      (player.health < player.maxHealth / 2 ? 1 - 0.05 * this.pathRank('suture', 'p5') : 1) *
      ((weapon === 'smg' || weapon === 'machineGun') && fused(this.cardLevels, weapon) ? 0.88 : 1) *
      (this.cardLevel('tempo') >= 3 ? 0.75 : 1)
    )
  }

  private startReload(rack?: readonly WeaponId[]) {
    const player = this.player
    if (!this.canReload) return
    this.reloadDuration = this.magazineTime(this.currentWeapon)
    if (rack && this.passage && !this.passage.archive) {
      // Only a dry rack gets here. Overlap the reloads, independent of gun order.
      // Keep the entire duration in the same clock as the timed reload window.
      let sum = this.reloadDuration
      let longest = sum
      for (const id of rack) {
        if (id === this.currentWeapon || !this.reserves[id]) continue
        const time = this.magazineTime(id)
        sum += time
        longest = Math.max(longest, time)
      }
      this.reloadDuration = (sum + longest) * 0.5
    }
    this.reloadAttempt = 'open'
    player.reloadTimer = this.reloadDuration
    this.emit('reload', player.x, player.y, player.z, player.reloadTimer)
  }

  private reserveCapacity(id: WeaponId) {
    const n = WEAPON_SPECS[id].reserve
    const base = this.study?.skills[id]?.carry ? Math.ceil(n * 1.15 - 1e-8) : n
    return (this.skills.includes('sling') ? Math.ceil(base * 1.12) : base) +
      Math.ceil(n * (this.reserveBoost + .06 * this.pathRank('stock', 'p2')) - 1e-8)
  }
  private refillAmmo(fraction: number) {
    for (const id of this.loadout) {
      const spec = WEAPON_SPECS[id]
      this.reserves[id] = Math.min(
        this.reserveCapacity(id),
        this.reserves[id] + Math.ceil(spec.reserve * fraction),
      )
    }
    this.syncWeapon()
  }

  /** Chance that a blow misses Liv altogether. */
  get dodgeChance() {
    const winter = this.calling === 'winter' ? this.oath('winter') + 0.01 * this.pathRank('winter-oath', 'p1') +
      (this.player.health < this.player.maxHealth / 2 ? 0.02 * this.pathRank('winter-oath', 'p2') : 0) : 0
    return Math.min(0.45, this.evasion + 0.045 * this.weight('dodge') + 0.01 * this.pathRank('dodge', 'p1') + winter)
  }
  /** Scale for the reach of blasts, sweeps and powers. */
  get area() {
    return 1 + this.spread + 0.07 * this.weight('span') + 0.03 * this.pathRank('span', 'p1') + 0.5 * this.oath('ember') + 0.02 * this.pathRank('ember-oath', 'p2')
  }
  /** Scale for damage that keeps working after the blow: burns, poison and open wounds. */
  get affliction() {
    return 1 + this.venom + 0.12 * this.weight('linger') + this.oath('ember') + 0.03 * this.pathRank('ember-oath','p1')
  }
  private passive(card: Pick<CardDefinition, 'id' | 'kind'>) {
    return (
      !petSlot(card.id) &&
      !isAction(card.id) &&
      !isField(card.id) &&
      (card.kind === 'stat' || card.kind === 'weapon') &&
      !SYNERGIES.some((c) => c.id === card.id) &&
      !(this.calling && card.id.startsWith(this.calling + '-'))
    )
  }
  /** How many passive cards this run carries. */
  get passives() {
    let count = 0
    for (const card of PASSIVES)
      if (this.cardLevel(card.id) && !isField(card.id) && !petSlot(card.id) && !isAction(card.id)) count++
    return count
  }
  /** Ground cards work by themselves, on their own two places. */
  get grounds() {
    let count = 0
    for (const card of FIELD_CARDS) if (this.cardLevel(card.id)) count++
    return count
  }
  get groundSlots() {
    return this.passiveSlots === Infinity ? Infinity : GROUND_SLOTS
  }
  private giftStrength() {
    return 1 + CALLING.gift * this.strength(this.calling + '-gift') + 0.08 * this.pathRank(this.calling!, 'p3')
  }
  private riteRate(id: CallingId) {
    return 1 + CALLING.haste * this.strength(id + '-rite') + 0.06 * this.pathRank(id, 'p5') + 0.04 * this.pathRank(id+'-rite','p2')
  }
  private oath(id: CallingId) {
    return this.calling === id ? CALLING.oath[id] * this.strength(id + '-oath') : 0
  }
  /** Red Reaver: the life she misses, and the moon while it stands. */
  private get callingDamage() {
    if (this.calling !== 'reaver') return 1
    const missing = 1 - this.player.health / this.player.maxHealth
    return (1 + (0.5 + 0.06 * this.pathRank('reaver-gift','p3')) * missing * this.giftStrength()) * (this.rite.id === 'bloodmoon' ? 1.35 : 1)
  }
  private get corneredLimit() {
    return 8 + 2 * this.pathRank('cornered', 'p3')
  }
  /** Cornered Beast, Golden Tooth and Long Road: what the moment adds to every blow. */
  get instinct() {
    let more = 1
    if (this.cardLevels.cornered) {
      const wounded = this.player.health < this.player.maxHealth / 2 ? 0.005 * this.pathRank('cornered', 'p5') : 0
      more += (0.012 * this.weight('cornered') + 0.003 * this.pathRank('cornered', 'p1') + wounded) * this.near
    }
    if (this.cardLevels.tooth) more += this.toothBite
    if (this.cardLevels.momentum)
      more += (0.045 * this.weight('momentum') + 0.025 * this.pathRank('momentum', 'p3')) * this.stride
    return more
  }
  private get toothBite() {
    const steps = Math.floor(this.spoils.coins / (25 - 4 * this.pathRank('tooth', 'p2')))
    const cap = 0.04 * (this.weight('tooth') + this.pathRank('tooth', 'p1'))
    const bonus = this.spoils.coins >= 50 ? 0.02 * this.pathRank('tooth', 'p5') : 0
    return Math.min(cap, (fused(this.cardLevels, 'tooth') ? 0.02 : 0.01) * steps) + bonus
  }

  private get damageScale() {
    const value =
      this.callingDamage *
      this.baseDamage *
      (this.tick < this.blessingEnds.ember ? 1.2 : 1) *
      (this.tick < this.hornUntil ? HORN.damage : 1) *
      (1 + 0.18 * this.weight('edge') + 0.04 * this.pathRank('edge', 'p1') + this.runeDamage) *
      (1 + 0.08 * this.overdrive + 0.02 * this.redline) *
      (this.tick < this.attunedRush ? 1.25 : 1) *
      this.instinct
    return this.profileRun ? temper(value, 1.45, 1.3) : value
  }

  get intrinsicElement(): ElementId | undefined {
    return intrinsicFor(this.currentWeapon)
  }

  /** Resolve equipped and holstered shots by the same rules as the next live attack. */
  private elementFor(id: WeaponId, electrify = false): ElementId {
    if (id === 'katana' && this.bladeElement) return this.bladeElement
    const fixed = intrinsicFor(id)
    if (fixed) return fixed
    if (id !== 'katana') {
      const ammo = this.ammoFor(id)
      const rune = this.origin.weaponElements?.[id]
      if (ammo === 'standard' && rune) return rune
      if (ammo === 'fire' || ammo === 'ice' || ammo === 'poison' || ammo === 'electric') return ammo
      if (electrify || this.cardLevel('electric-shot') > 0) return 'electric'
    }
    if (this.baseElement === 'physical' && this.cardLevel('field') >= 3) return 'electric'
    return this.baseElement
  }

  get attackElement(): ElementId {
    return this.elementFor(this.currentWeapon)
  }

  get roundArcs() {
    return this.loadout.some(w => canJump(w) && this.elementFor(w, true) === 'electric')
  }

  private sixth = 0
  private saw = 0
  private sawTick = -100
  private ricochet = false
  private rifleMark = -1
  private marks = 0
  private previousCut = 0
  private iceNeedles = new Map<number, number>()
  private anchor?: { x: number; y: number; until: number }
  private pole?: { x: number; y: number; until: number }
  private pullAnchor() {
    const a = this.anchor
    this.anchor = undefined
    if (!a || a.until < this.tick) return
    this.emit('nails', a.x, a.y, 0.3, 3, 0, 0, 'harpoon', 'physical')
    for (const e of this.activeEnemies) {
      const dx = a.x - e.x,
        dy = a.y - e.y,
        d = Math.hypot(dx, dy)
      if (!d || d > 3 || e.kind === 'boss') continue
      if (e.kind === 'brute') {
        e.stagger = Math.max(e.stagger ?? 0, 0.35)
        continue
      }
      const step = Math.min(1, 1.4 / d)
      if (this.openGround && !this.openGround(e.x + dx * step, e.y + dy * step, e.radius)) continue
      e.x += dx * step
      e.y += dy * step
    }
  }
  private baseInterval(weapon: WeaponId) {
    const twin = weapon === 'smg' && this.prestige.rank >= 1
    return twin ? 0.15 : WEAPON_SPECS[weapon].cadence
  }

  // Shared by real attacks and tablet previews. Keep fractional tick debt
  // per weapon so a small rate increase also benefits high-RPM firearms.
  private manualSpeed(weapon: WeaponId) {
    const sword = weapon === 'katana'
    const id = sword ? 'blade-rush' : 'rapid-fire'
    const extra = this.cardLevels[id] ? perkRate(this.weight(id), this.pathRanks[id]) : 0
    const herald = this.calling === 'herald' ? this.oath('herald') + 0.02 * this.pathRank('herald-oath','p1') +
      0.03 * this.pathRank('herald-oath', sword ? 'p3' : 'p2') +
      (this.player.health < this.player.maxHealth / 2 ? 0.04 * this.pathRank('herald-oath','p4') : 0) +
      (this.combo >= 10 ? 0.04 * this.pathRank('herald-oath','p5') : 0) : 0
    const raw = this.baseAttackSpeed *
      (this.tick < this.blessingEnds.tempo ? 1.15 : 1) *
      (this.tick < this.hornUntil ? HORN.rate : 1) *
      (1 + 0.13 * this.weight('tempo')) *
      (1 + herald) *
      (this.rite.id === 'bloodmoon' ? 1.45 + 0.06 * this.pathRank('reaver-rite','p3') : 1) *
      (1 + 0.04 * this.frenzyStacks) *
      (this.bonuses[weapon]?.speed ?? 1) * this.attackBlessing * (this.study?.skills[weapon]?.tempo ? 1.05 : 1) *
      (1 + 0.08 * this.pathRank(weapon, 'rapid') + 0.03 * (this.allocations[weapon]?.tempo ?? 0) +
      0.04 * this.pathRank('tempo', 'p1') + (sword ? 0.05 * this.pathRank('tempo', 'p5') : 0) + extra)
    return sword ? bladeSpeed(raw, this.training.return) : raw
  }

  private openingVolley(projectile: boolean) {
    return 1 + .09 * this.strength('opener') + .05 * this.pathRank('opener', 'p1') +
      (this.primed ? .12 * this.pathRank('opener', 'p5') : 0) +
      .2 * Number(fused(this.cardLevels, 'opener')) + (projectile ? .09 * this.pathRank('horizon', 'p5') : 0)
  }

  private attack() {
    const player = this.player
    if (this.attackTimer > 0 || player.reloadTimer > 0) return
    // Finish the cut before drawing the gun. Reload normally and wait for
    // enough rounds for a fitted magazine to avoid repeated tiny reloads.
    const back = this.restoredWeapon()
    if (back) {
      this.equip(back)
      if (this.attackTimer > 0) return
    }
    let weapon = this.currentWeapon
    if (weapon !== 'katana' && player.magazine <= 0) {
      if (this.cycleGuns()) return
      if (player.reserve > 0) {
        this.startReload()
        return
      }
      const backup =
        this.loadout.find(
          (candidate) => candidate !== 'katana' && (this.magazines[candidate] > 0 || this.reserves[candidate] > 0),
        ) ?? this.loadout.find((candidate) => candidate === 'katana')
      if (!backup) return
      this.equip(backup, true)
      if (this.attackTimer > 0) return
      weapon = backup
      if (weapon !== 'katana' && player.magazine <= 0) {
        this.startReload()
        return
      }
    }
    // Buffer a tap through the wind-up. While held, wind up the next shot
    // inside the existing recovery period so rate bonuses still count.
    if (weapon === 'glassgun' && this.glassHeat === 100) return
    if (weapon === 'sunspike' || weapon === 'longbow') {
      if (this.drawingSince < 0) {
        this.drawingSince = this.tick
        if (weapon==='longbow') this.emit('drawBow', this.player.x, this.player.y, .9)
      }
      if (this.spearCharge < 1) return
      this.drawingSince = -1
    }
    const spec = WEAPON_SPECS[weapon]
    const speed = this.manualSpeed(weapon)
    const interval = this.baseInterval(weapon)
    this.attackTimer = interval
    const sword = weapon === 'katana'
    const linked = sword && this.weaponTick <= this.followUntil
    const step = linked ? this.katanaChain + 1 : 1
    if (speed !== 1 || sword) {
      // Only a shot moves this fraction. Idling or reloading never accrues more.
      const mean = cadenceTicks(interval, speed)
      const period = sword ? swordPeriod(step, this.swordLength, mean) : mean
      const exact = period - (this.cadenceDebt[weapon] ?? 0)
      const ticks = Math.max(1, Math.ceil(exact - 1e-8))
      this.cadenceDebt[weapon] = period <= 1 ? 0 : Math.max(0, ticks - exact)
      this.attackTimer = Math.max(1, exact) * STEP
    }
    if (weapon === 'sunspike' || weapon === 'longbow') this.attackTimer = Math.max(STEP, this.attackTimer - 12 * STEP)
    this.attackDuration = this.attackTimer
    const counter = this.counterTimer > 0
    this.counterTimer = 0
    const strikeEvent = this.emit(
      'attack',
      player.x,
      player.y,
      0.95,
      counter ? 1.7 : 1,
      player.aimX,
      player.aimY,
      weapon,
      this.attackElement,
    )
    const lesson = this.study?.skills[weapon]
    const damage =
      spec.damage *
      (lesson?.chamber && player.magazine === player.maxMagazine ? FULL_BORE : 1) *
      (lesson?.last && player.magazine === 1 ? PARTING_SHOT : 1) *
      (this.fieldHero === 'inez' && this.primed && weapon !== 'katana' ? 1 + chamberPercent(this.heroMarks) / 100 : 1) *
      (this.frenzyStacks >= 3 ? 1 + 0.05 * this.pathRank('frenzy', 'p5') : 1) *
      (this.tick < this.breathUntil ? 1 + 0.08 * this.pathRank('two-breaths', 'p5') : 1) *
      (weapon !== 'katana' && this.stillTicks === this.steadyTicks ? 1 + 0.06 * this.pathRank('still-hand', 'p3') : 1) *
      (weapon !== 'katana' && player.maxMagazine - player.magazine < Math.ceil(player.maxMagazine / 3)
        ? 1 + this.gem(0, weapon) / 100
        : 1) *
      (this.dualSMG ? 0.9 : 1) *
      this.damageScale *
      this.weaponScale(weapon) *
      (counter ? (this.skills.includes('counter') ? 2.45 : 1.65) : 1)
    if (weapon === 'katana') {
      const gesture = this.sword.take(this.tick)
      const cut = gesture || this.ordinaryForm(step, linked)
      this.lastForm = cut
      this.lastCut = this.weaponTick
      const recovery = Math.ceil(this.attackTimer * 60 - 1e-8)
      // Keep the 19-tick grace *after* recovery. A flat 42-tick timeout
      // would break the swing chain every time Liv starts a heavier stroke.
      this.followUntil = this.weaponTick + recovery + SWORD_GRACE
      this.katanaChain = step % this.swordLength
      const weight = gesture === 'crosscut' ? 1.55 : gesture === 'plunge' ? 1.4 :
        gesture === 'rising' ? 1.36 : gesture === 'spin' ? 1 : swordBeats[step - 1].weight
      if (strikeEvent) {
        strikeEvent.bladeStep = step
        strikeEvent.bladePeriod = recovery / 60
        strikeEvent.message = cut || undefined
        strikeEvent.power = counter ? Math.max(1.7, weight) : weight
      }
      this.stepIn(cut)
      const bearing = Math.atan2(player.aimY, player.aimX)
      const mirror =
        this.hasForm('katana') && linked && Math.cos(bearing - this.previousCut) < 0.45
          ? new Set<number>()
          : undefined
      this.previousCut = bearing
      this.swing(damage * weight, counter || cut === 'rising', false, player.aimX, player.aimY, cut, step, mirror)
      if (mirror) {
        const ax = -player.aimX,
          ay = -player.aimY
        this.defer(7, () => {
          if (this.dashTimer > 0 || this.currentWeapon !== 'katana') return
          this.emit('attack', player.x, player.y, 0.7, 0.6, ax, ay, 'katana', 'physical', 'core', undefined, 'mirror')
          for (const e of [...this.activeEnemies]) {
            const u = e.x - player.x,
              v = e.y - player.y,
              d = Math.hypot(u, v)
            if (!mirror.has(bodyKey(e)) && d <= 2.1 + e.radius && u * ax + v * ay >= 0.707 * d)
              this.hit(e, damage * weight * 0.4, 'katana', 'physical', ax, ay, 'core', 'katana',
                {point:.48 + .32*(u*ay-v*ax)/Math.max(.01,d)})
          }
        })
      }
      // A longer chain should never reduce the frequency of Crescendo.
      if (this.skills.includes('crescendo') && ++this.frostCuts === 3) {
        this.frostCuts = 0
        this.areaPower('nova', player.x, player.y, 2.7, 14, 'ice')
      }
      return
    }
    if (strikeEvent) strikeEvent.primed = this.primed
    const double = this.dualSMG && this.magazines[weapon] >= 2
    if (weapon === 'glassgun') this.glassHeat = Math.min(100, this.glassHeat + 20)
    const indexed = this.indexShots > 0
    if (indexed) this.indexShots--
    if (player.magazine === player.maxMagazine && this.pathRanks.opener)
      this.charge = Math.min(12, this.charge + 0.5 * this.pathRank('opener', 'p4'))
    this.magazines[weapon] -= double ? 2 : 1
    if (!this.magazines[weapon]) this.prestige.empty(weapon)
    this.syncWeapon()
    const angle = Math.atan2(player.aimY, player.aimX)
    if (weapon === 'flame' || weapon === 'censer') {
      const primed = this.primed ? bonusDamage : 1
      const first = player.magazine === player.maxMagazine - 1 ? this.openingVolley(false) : 1
      if (weapon === 'flame') this.breathe(angle, damage * primed * first, 1)
      else {
        this.flailStep = (this.flailStep + 1) % (this.pathRank(weapon, 'technique') ? 2 : 3)
        if (strikeEvent) {
          strikeEvent.bladeStep = this.flailStep ? this.flailStep : 3
          strikeEvent.bladePeriod = Math.ceil(this.attackTimer * 60 - 1e-8) / 60
        }
        if (this.flailStep) this.flail(damage * primed * first, player.aimX, player.aimY)
        else this.slam(damage * primed * first * 1.7, player.aimX, player.aimY, 2.3)
      }
      this.primed = false
      return
    }
    // A lobbed shell comes down where the crowd is, not where the barrel points.
    if (weapon === 'mortar') this.layShell(player.aimX, player.aimY)
    let paired = false
    let arc = 0
    if (this.dualPistols || double) {
      let left = angle + (this.tick < this.steadyUntil ? 0 : double ? 0.045 : 0.085)
      if (this.prestige.split) {
        let best = Infinity
        for (const e of this.activeEnemies) {
          const dx = e.x - player.x,
            dy = e.y - player.y
          const d = Math.hypot(dx, dy)
          const cosine = (dx * player.aimX + dy * player.aimY) / (d || 1)
          if (d < best && cosine > 0.72 && cosine < 0.992) {
            best = d
            left = Math.atan2(dy, dx)
          }
        }
      }
      const second = this.fireFriendly(left, damage * (double ? 1 : 0.75), weapon, this.attackElement)
      if (second) {
        second.offHand = second.paired = paired = true
        if (strikeEvent) strikeEvent.leftYaw = Math.atan2(Math.sin(angle - left), Math.cos(angle - left))
        if (this.prestige.rank && ++this.volleys % 6 === 0) arc = damage * (double ? 2 : 1.75) * 0.35
      }
    }
    const volley = isFieldWeapon(weapon)
      ? fieldVolley(weapon, this.pathRank(weapon, 'signature'), this.hasForm(weapon), !this.magazines[weapon])
      : isTrialManual(weapon)
        ? trialVolley(weapon, this.pathRank(weapon, 'signature'), this.hasForm(weapon), !this.magazines[weapon])
        : undefined
    const pellets =
      (volley?.count ?? spec.pellets) +
      (weapon === 'shard' ? this.pathRank(weapon, 'signature') : 0) +
      Number(weapon === 'shotgun' && fused(this.cardLevels, weapon)) +
      (weapon === 'lantern' ? this.pathRank(weapon, 'signature') + Number(fused(this.cardLevels, weapon)) : 0) +
      (weapon === 'shotgun' && this.skills.includes('fragment') ? 2 : 0)
    const split = this.cardLevel('split')
    const fork = this.pathRank(weapon, 'fork')
    // A personal fork has its own slot. Split Shot adds at most 1–3 further
    // side shots. Its later ranks add damage, not more simulations.
    const extras = Math.min(split, sideLimit(weapon)) + fork
    if (strikeEvent && volley) {
      strikeEvent.volleySize = pellets + extras
      strikeEvent.shotForce = damage * volley.hit
    }
    for (let i = 0; i < extras; i++) {
      const side = i % 2 === 0 ? 1 : -1
      const strength = (sidePercent(weapon) + (i < fork ? 0 : 4 * this.weight('split') + 5 * this.pathRank('split', 'p1'))) / 100
      const shot = this.fireFriendly(
        angle + side * (0.095 + Math.floor(i / 2) * 0.08 + this.pathRank('split', 'p2') * Math.PI / 60),
        damage * strength,
        weapon,
        this.attackElement,
      )
      if (shot) {
        shot.sideStrength = strength
        const splitPaths = this.pathRanks.split
        if (splitPaths) {
          if (weapon !== 'mortar' && !isSolar(weapon)) {
            const speed = 1 + 0.08 * (splitPaths.p3 ?? 0)
            shot.vx *= speed
            shot.vy *= speed
          }
          if (weapon !== 'rocket' && weapon !== 'mortar') {
            shot.hitsRemaining += splitPaths.p4 ?? 0
            if (isBullet(weapon)) shot.hitsRemaining = Math.min(MAX_PASSES + 1, shot.hitsRemaining)
          }
          shot.radius += 0.025 * (splitPaths.p5 ?? 0)
        }
      }
    }
    const form = this.hasForm(weapon)
    if (form && weapon === 'harpoon') this.pullAnchor()
    if (form && weapon === 'smg' && ++this.sixth % 6 === 0) {
      const offset = this.sixth % 12 ? 0.13 : 0.34
      for (const side of [-1, 1]) this.fireFriendly(angle + side * offset, damage * 0.35, weapon, this.attackElement)
    }
    if (form && weapon === 'machineGun') {
      this.saw = this.tick - this.sawTick >= 24 ? 1 : this.saw + 1
      this.sawTick = this.tick
    }
    const wedge = form && weapon === 'shotgun'
    if (wedge) {
      const slug = this.fireFriendly(angle, damage * 3, weapon, this.attackElement)
      if (slug) {
        slug.charged = true
        slug.hitsRemaining = Math.min(MAX_PASSES + 1, slug.hitsRemaining + 1)
        slug.radius *= 1.6
      }
    }
    const remaining = pellets - (wedge ? 3 : 0)
    const cut = weapon === 'shotgun' && this.origin.shotChoke ? fan(remaining, this.origin.shotChoke) : undefined
    const count = cut?.count ?? remaining
    for (let i = 0; i < count; i += 1) {
      const spread =
        (isArchery(weapon) && count > 1
          ? (2*i/(count-1)-1)*spec.spread
          : scatterAngle(i, count, spec.pellets, spec.spread, this.random())) *
        (volley?.spread ?? 1) *
        (indexed ? 0.65 : 1) *
        (this.tick < this.steadyUntil ? 0.15 : 1) *
        (weapon === 'shard' ? 1 - 0.32 * this.pathRank(weapon, 'technique') : 1) *
        (weapon === 'smg'
          ? 1 - 0.35 * this.pathRank(weapon, 'signature')
          : weapon === 'shotgun'
            ? 1 - 0.28 * this.pathRank(weapon, 'signature')
            : 1) *
        (this.origin.plummet && this.moveVX ** 2 + this.moveVY ** 2 <= 0.01 && this.dashTimer <= 0 ? 0.7 : 1) *
        (1 - this.training.steady) *
        (1 - 0.06 * this.pathRank('horizon', 'p3')) *
        (this.stillTicks === this.steadyTicks
          ? (1 - 0.05 * this.weight('still-hand')) * (1 - 0.08 * this.pathRank('still-hand', 'p2'))
          : 1) *
        (this.primed ? 0.65 : 1) *
        (this.moveVX * this.moveVX + this.moveVY * this.moveVY > 0.01 ? 1 - this.gem(6, weapon) / 100 : 1) *
        (this.bonuses[weapon]?.precision ?? 1)
      const shot = this.fireFriendly(
        angle +
          (wedge
            ? (i % 2 ? 1 : -1) *
              (0.08 +
                0.05 *
                  Math.floor(i / 2) *
                  (cut ? Math.floor((remaining - 1) / 2) / Math.max(1, Math.floor((count - 1) / 2)) : 1)) *
              (1 - 0.28 * this.pathRank(weapon, 'signature'))
            : spread) *
            (cut?.width ?? 1),
        damage * (cut?.hit ?? volley?.hit ?? 1),
        weapon,
        this.attackElement,
      )
      if (shot && weapon === 'glassgun' && form && this.glassHeat >= 60) shot.splitGlass = true
      if (shot && paired && i === 0) {
        shot.paired = true
        shot.arc = arc
      }
      if (!shot || !form) continue
      shot.mainForm = true
      if (weapon === 'pistol') {
        shot.charged = this.ricochet
        this.ricochet = false
      }
      if (weapon === 'machineGun' && this.saw >= 8 && this.saw % 4 === 0) {
        shot.charged = true
        shot.hitsRemaining = Math.min(MAX_PASSES + 1, shot.hitsRemaining + 1)
      }
      if (weapon === 'lantern' && !i) shot.vigil = true
      if (weapon === 'sun') shot.visited = new Set()
      if (weapon === 'shard') {
        shot.crossX = player.x + player.aimX * 3
        shot.crossY = player.y + player.aimY * 3
        shot.x = player.x + 0.42 * player.aimX + 0.86 * spread * player.aimY
        shot.y = player.y + 0.42 * player.aimY - 0.86 * spread * player.aimX
        const a = Math.atan2(shot.crossY - shot.y, shot.crossX - shot.x),
          v = Math.hypot(shot.vx, shot.vy)
        shot.vx = v * Math.cos(a)
        shot.vy = v * Math.sin(a)
      }
    }
    this.primed = false
  }

  /** A cut carries Liv the last stride to a foe just out of reach, unless she is backing away from it. */
  private stepIn(cut: Cut) {
    const player = this.player
    this.lungeTicks = 0
    if (cut === 'spin' || this.dashTimer > 0 || this.moveVX * player.aimX + this.moveVY * player.aimY < -0.6) return
    const most = 0.42 + 0.85 * this.pathRank('katana', 'lunge')
    let gap = Infinity
    for (const enemy of this.activeEnemies) {
      const dx = enemy.x - player.x,
        dy = enemy.y - player.y,
        distance = Math.hypot(dx, dy)
      if (distance > 2.1 + most + enemy.radius || dx * player.aimX + dy * player.aimY < distance * 0.82) continue
      gap = Math.min(gap, distance - enemy.radius)
    }
    const stride = Math.min(most, gap - 0.95)
    if (!(stride > 0.05) || gap === Infinity) return
    this.lungeTicks = 5
    this.lungeX = (player.aimX * stride) / 5
    this.lungeY = (player.aimY * stride) / 5
  }

  private weaponScale(weapon: WeaponId) {
    const value =
      (1 + 0.12 * this.pathRank(weapon, 'focus') + 0.03 * (this.allocations[weapon]?.force ?? 0)) *
      (weapon === 'katana' && this.skills.includes('keen') ? 1.14 : 1) *
      (weapon === 'katana' ? 1 + .05 * this.pathRank('blade-rush', 'p4') : 1 + .04 * this.pathRank('rapid-fire', 'p3')) *
      (weapon === 'katana' ? 1 : 1 + this.oath('huntress') + 0.03 * this.pathRank('huntress-oath','p1')) *
      (this.bonuses[weapon]?.damage ?? 1) *
      (1 + manualGrowth(weapon, this.cardLevel(weapon), this.quality[weapon]))
    return this.profileRun ? temper(value, 1.35, 1.65) : value
  }
  private special(input: InputFrame) {
    const player = this.player
    const tier = this.expedition ? this.specialTier : 1
    if (!tier || player.specialCooldown > 0) return
    const lesson = this.study?.skills[this.currentWeapon]
    this.charge = 0.5 * this.pathRank('focus', 'p3')
    player.specialCooldown = this.skillRecovery * (lesson?.special ? .9 : 1) * (this.expedition ? 0.68 : Math.max(2.8, 6.35 - this.cardLevel('stock') * 0.24)) *
      (1 - 0.05 * this.pathRank('focus', 'p4'))
    this.attackTimer = Math.max(this.attackTimer, 0.2)
    this.attackDuration = this.attackTimer
    const weapon = this.currentWeapon
    const element = weapon === 'machineGun' ? 'fire' : weapon === 'smg' ? 'electric' : this.attackElement
    const swipeX = finite(input.specialX ?? 0, 0)
    const swipeY = finite(input.specialY ?? 0, 0)
    const swipeLength = Math.hypot(swipeX, swipeY)
    const aimX = swipeLength > 0.05 ? swipeX / swipeLength : player.aimX
    const aimY = swipeLength > 0.05 ? swipeY / swipeLength : player.aimY
    const specialEvent = this.emit(
      'special',
      player.x,
      player.y,
      0.9,
      tier,
      aimX,
      aimY,
      weapon,
      element,
      'core',
      undefined,
      SPECIALS[weapon][tier - 1],
    )
    const damage =
      (lesson?.power ? 1.12 : 1) * WEAPON_SPECS[weapon].damage * this.damageScale * this.weaponScale(weapon) * (1 + this.weight('stock') * 0.08 + 0.05 * this.pathRank('stock', 'p3') + 0.04 * this.pathRank('focus', 'p5'))
    if (weapon === 'katana') {
      this.swing(damage * (tier === 1 ? 1.85 : 1.22), tier >= 2, true, aimX, aimY)
      if (tier === 3 || (tier === 2 && this.skills.includes('finisher'))) {
        this.stabElement = element
        this.stabTick = this.tick + 27
        this.stabX = aimX
        this.stabY = aimY
        player.invulnerable = 0.56
      }
      return
    }
    const angle = Math.atan2(aimY, aimX)
    if (weapon === 'flame') {
      // The breath widens with the tier until it goes all the way round.
      this.breathe(angle, damage * (5 + 3 * tier), tier === 3 ? Infinity : 1 + tier)
      return
    }
    if (weapon === 'censer') {
      for (let i = 0; i < tier; i++) this.slam(damage * (1.7 + 0.35 * tier), aimX, aimY, 2.5 + 0.3 * tier, 2 + 2.1 * i)
      return
    }
    if (weapon === 'mortar' || weapon === 'lantern') {
      const n = weapon === 'mortar' ? tier + 1 : tier * 3 + 1
      for (let i = 0; i < n; i++) {
        const offset = i - (n - 1) / 2
        if (weapon === 'mortar') this.layShell(aimX, aimY, tier === 3 ? offset * 2.2 : 0, tier < 3 ? offset * 2.2 : 0)
        this.fireFriendly(angle + offset * (weapon === 'mortar' ? 0 : 0.42), damage * 1.15, weapon, element, true)
      }
      return
    }
    if (isFieldWeapon(weapon) || isTrialManual(weapon)) {
      const fan = isTrialManual(weapon) ? trialSpecial(weapon, tier) : fieldSpecial(weapon, tier)
      if (specialEvent) {
        specialEvent.volleySize = fan.count
        specialEvent.shotForce = damage * fan.hit
      }
      for (let i=0; i<fan.count; i++) {
        const direction = angle + (i - (fan.count - 1) / 2) * fan.step
        this.fireFriendly(direction, damage * fan.hit, weapon, element, true)
      }
      return
    }
    if (isSolar(weapon)) {
      const n = weapon === 'foldbow' ? tier * 2 : 2 * tier + 1
      for (let i = 0; i < n; i++) {
        const spread = weapon === 'glassgun' ? 0.14 : weapon === 'foldbow' ? 0.37 : 0.25
        const shot = this.fireFriendly(
          angle + (i - (n - 1) / 2) * spread,
          damage * (weapon === 'foldbow' ? 1.25 : 1.04),
          weapon,
          element,
          true,
        )
        if (shot && weapon === 'glassgun') shot.bounces = 2
      }
      return
    }
    if (weapon === 'sun' || weapon === 'storm') {
      const n = tier * 2 + 1
      for (let i = 0; i < n; i++)
        this.fireFriendly(
          angle + (tier === 3 ? (TWO_PI * i) / n : (i - tier) * 0.34),
          damage * 1.22,
          weapon,
          element,
          true,
        )
      return
    }
    if (weapon === 'rifle') {
      for (let i = -tier; i <= tier; i++) {
        this.fireFriendly(angle + i * 0.075, damage * (1 + tier * 0.2), weapon, element, true)
      }
      return
    }
    const spiral = tier === 3 && (weapon === 'machineGun' || weapon === 'prism' || weapon === 'frost')
    const spread = spiral
      ? TWO_PI
      : weapon === 'rocket'
        ? 0.21 * tier
        : weapon === 'pistol'
          ? 0.13 * tier
          : 0.4 + tier * 0.22
    const count =
      weapon === 'rocket'
        ? tier + 1
        : weapon === 'pistol'
          ? tier * 2 + 1
          : weapon === 'shotgun'
            ? tier * 8
            : 5 + tier * 5
    for (let i = 0; i < count; i++) {
      const offset = (i / (spiral ? count : count - 1) - 0.5) * spread
      const shot = this.fireFriendly(angle + offset, damage * (0.96 + tier * 0.18), weapon, element, true)
      if (shot && (this.dualPistols || this.dualSMG) && offset > 0) {
        shot.offHand = true
        if (specialEvent) specialEvent.leftYaw = -spread * 0.25
      }
    }
  }

  private flailStep = 0
  private shellX = 0
  private shellY = 0

  /** Where the next shell comes down: on the nearest foe the barrel looks at, or a little ahead. */
  private layShell(aimX: number, aimY: number, side = 0, ahead = 0) {
    const { x, y } = this.player
    const reach = 11 * (1 + 0.04 * this.strength('horizon') + 0.05 * this.pathRank('horizon', 'p1'))
    let best = reach * reach
    let distance = 6
    for (const foe of this.activeEnemies) {
      const dx = foe.x - x,
        dy = foe.y - y,
        along = dx * aimX + dy * aimY
      if (along < 1 || Math.abs(dx * aimY - dy * aimX) > 0.45 * along) continue
      const d = dx * dx + dy * dy
      if (d < best) {
        best = d
        // It walks on while the shell is in the air.
        distance = Math.max(2, Math.sqrt(d) - 0.7)
      }
    }
    this.shellX = x + aimX * (distance + ahead) - aimY * side
    this.shellY = y + aimY * (distance + ahead) + aimX * side
  }

  /** One breath of fire: everything in the cone burns, the near ones hardest. `wide` opens the cone. */
  private breathe(angle: number, damage: number, wide: number) {
    const { x, y } = this.player
    const open =
      wide === Infinity
        ? Math.PI
        : (0.36 + 0.12 * this.pathRank('flame', 'signature') + 0.05 * Math.min(3, this.cardLevel('split'))) * wide
    const reach =
      (4.7 + 1.4 * this.pathRank('flame', 'technique') + Number(fused(this.cardLevels, 'flame'))) *
      (1 + 0.04 * this.strength('horizon') + 0.05 * this.pathRank('horizon', 'p1')) *
      (1 + 0.5 * (this.area - 1)) *
      (wide > 1 ? 1.15 : 1)
    this.breath.angle = angle
    let split = Infinity
    if (wide === 1 && this.hasForm('flame'))
      for (const e of this.activeEnemies) {
        const u = e.x - x,
          v = e.y - y,
          d = Math.hypot(u, v)
        if (
          d < reach &&
          Math.abs(Math.atan2(v * Math.cos(angle) - u * Math.sin(angle), u * Math.cos(angle) + v * Math.sin(angle))) <=
            open
        )
          split = Math.min(split, d)
      }
    this.breath.open = open * (Number.isFinite(split) ? 1.5 : 1)
    this.breath.reach = reach
    this.breath.tick = this.tick
    const ax = Math.cos(angle),
      ay = Math.sin(angle)
    this.scorch(x, y, ax, ay, reach, Math.cos(Math.min(Math.PI, open)))
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe) continue
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.hypot(dx, dy)
      if (d > reach + foe.radius) continue
      // Its width counts too: the edge of the flame licks a broad foe before its middle.
      const off = Math.abs(Math.atan2(dy * ax - dx * ay, dx * ax + dy * ay)) - Math.atan2(foe.radius, d)
      const fork = d > split + 0.05
      if (off > open * (fork ? 1.5 : 1)) continue
      const nx = d > 0.01 ? dx / d : ax,
        ny = d > 0.01 ? dy / d : ay
      if (foe.kind !== 'boss') {
        foe.knockX += nx * 0.35 * Math.min(4, wide)
        foe.knockY += ny * 0.35 * Math.min(4, wide)
      }
      this.hit(
        foe,
        damage * (fork && off > 0.12 * open ? 0.65 : 1) * (1 - 0.35 * (d / reach)),
        'flame',
        'fire',
        nx,
        ny,
        'core',
        'flame',
      )
      if (this.status !== 'active') return
    }
  }
  /** Somebody in this run has had a nail in them. */
  nailed = false
  /** The last breath, for the picture. */
  readonly breath = { angle: 0, open: 0.36, reach: 4.7, tick: -99 }

  /** Urns, field devices and caches within a sweep or a breath. */
  private scorch(x: number, y: number, ax: number, ay: number, reach: number, minDot: number) {
    for (const urn of this.urns) {
      if (urn.phase !== this.phase || urn.brokenAt >= 0) continue
      const dx = urn.x - x,
        dy = urn.y - y,
        d = Math.hypot(dx, dy)
      if (d <= reach + 0.38 && dx * ax + dy * ay >= d * minDot) this.breakUrn(urn)
    }
    if (this.traps.length) this.strikeTraps(x, y, reach, ax, ay, minDot)
    this.sweepScenery?.(x, y, reach, ax, ay, minDot, 1)
  }

  /** The censer goes round on its chain, from one side to the other. */
  private flail(damage: number, aimX: number, aimY: number) {
    const { x, y } = this.player
    const radius = (3.05 + 0.2 * this.pathRank('span', 'p3') + 0.4 * this.pathRank('censer', 'signature')) * (1 + 0.6 * (this.area - 1))
    this.censer.radius = radius
    this.scorch(x, y, aimX, aimY, radius, -0.18)
    const side = this.flailStep === 1 ? 1 : -1
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe || foe.z > 2.2) continue
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.hypot(dx, dy)
      if (d > radius + foe.radius || (d > 0.6 && dx * aimX + dy * aimY < -0.18 * d)) continue
      const nx = d > 0.01 ? dx / d : aimX,
        ny = d > 0.01 ? dy / d : aimY
      const push = foe.kind === 'boss' ? 0.4 : foe.kind === 'brute' ? 2.4 : 4.6
      // The weight comes from the side, so that is where they are thrown.
      const tx = nx * 0.55 - ny * side * 0.85,
        ty = ny * 0.55 + nx * side * 0.85
      foe.knockX = tx * push
      foe.knockY = ty * push
      this.hit(
        foe,
        damage,
        'censer',
        'fire',
        tx,
        ty,
        d > radius * 0.7 ? 'head' : 'core',
        'censer',
        undefined,
        side * 0.7,
      )
      if (this.status !== 'active') return
    }
  }
  /** The chain as it is now, for the picture. */
  readonly censer = { radius: 3.05, slamX: 0, slamY: 0, slamTick: -99, slamRadius: 0 }

  /** Straight down in front of her. The ground answers. */
  private slam(damage: number, aimX: number, aimY: number, size: number, ahead = 2) {
    const radius = (size + 0.3 * this.pathRank('censer', 'signature')) * this.area
    if (fused(this.cardLevels, 'censer')) damage *= 1.2
    const x = this.player.x + aimX * ahead,
      y = this.player.y + aimY * ahead
    this.censer.slamX = x
    this.censer.slamY = y
    this.censer.slamTick = this.tick
    this.censer.slamRadius = radius
    this.emit('explosion', x, y, 0.1, radius, aimX, aimY, 'censer', 'fire')
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe || foe.z > 1.6) continue
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.hypot(dx, dy)
      if (d <= radius + 1.35 + foe.radius && this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
      if (d > radius + foe.radius) {
        if (size === 2.3 && this.hasForm('censer') && d < radius + 1.35 + foe.radius && dx * aimX + dy * aimY >= 0) {
          if (foe.kind !== 'boss' && foe.kind !== 'brute') {
            foe.knockX = -dx * 2
            foe.knockY = -dy * 2
          }
          this.hit(foe, damage * 0.45, 'censer', 'fire', dx / d, dy / d, 'leg', 'launch')
        }
        continue
      }
      const nx = d > 0.01 ? dx / d : aimX,
        ny = d > 0.01 ? dy / d : aimY
      if (foe.kind !== 'boss') {
        foe.knockX = nx * 4.4
        foe.knockY = ny * 4.4
        foe.liftSpeed = foe.kind === 'brute' ? 1.6 : 4.2
      }
      this.hit(foe, damage * (1 - 0.25 * Math.min(1, d / radius)), 'censer', 'fire', nx, ny, 'leg', 'launch')
      if (this.status !== 'active') return
    }
    this.scorch(x, y, aimX, aimY, radius, -1)
  }

  /** The shell comes down: a burst, and a pool that goes on working. */
  private crack(shell: Projectile) {
    const radius = (2.05 + 0.2 * this.pathRank('span', 'p4') + 0.5 * this.pathRank('mortar', 'signature')) * this.area
    const { x, y } = shell
    this.emit('explosion', x, y, 0.1, radius, 0, 0, 'mortar', shell.element)
    const contact = { rank: shell.launchRank, primed: shell.primed }
    this.arsenal.pour(
      x,
      y,
      radius * 0.92,
      shell.damage * (fused(this.cardLevels, 'mortar') ? 0.2 : 0.16),
      Math.round(144 + 84 * this.pathRank('mortar', 'technique')),
      this.tick,
    )
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe || foe.z > 1.8) continue
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.hypot(dx, dy)
      if (d <= radius + foe.radius && this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
      if (d > radius + foe.radius) continue
      const nx = d > 0.01 ? dx / d : 0,
        ny = d > 0.01 ? dy / d : 1
      const push = foe.kind === 'boss' ? 0.3 : 3.6
      foe.knockX = nx * push
      foe.knockY = ny * push
      this.hit(
        foe,
        shell.damage * (1 - 0.35 * Math.min(1, d / radius)),
        'mortar',
        shell.element,
        nx,
        ny,
        d < 0.7 ? 'core' : 'leg',
        'explosion',
        contact,
      )
      if (this.status !== 'active') return
    }
    this.scorch(x, y, 1, 0, radius, -1)
  }

  /** The last nail drives out all the others. */
  private ripNails(foe: Enemy, damage: number, element: ElementId) {
    const { x, y, z } = foe
    foe.nails = 0
    if (this.hasForm('nailer')) {
      const other = this.activeEnemies.find((o) => o !== foe && o.nails && Math.hypot(o.x - x, o.y - y) <= 3)
      if (other) {
        const dx = other.x - x,
          dy = other.y - y,
          d = Math.hypot(dx, dy) || 1
        this.emitPower('shock', other.x, other.y, 0.7, d, dx / d, dy / d, 'physical')
        const cut = this.activeEnemies.find(
          (o) => o !== foe && o !== other && lineDistance(o.x, o.y, x, y, other.x, other.y) < o.radius + 0.08,
        )
        if (cut) this.hit(cut, 1.15 * damage, 'nailer', 'physical', dx / d, dy / d, 'core', 'nails')
      }
    }
    const radius =
      (1.45 + 0.6 * this.pathRank('nailer', 'technique') + 0.5 * Number(fused(this.cardLevels, 'nailer'))) * this.area
    this.emit('nails', x, y, z + 0.8, radius, 0, 0, 'nailer', 'physical')
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const other = this.activeEnemies[i]
      if (!other) continue
      const dx = other.x - x,
        dy = other.y - y,
        d = Math.hypot(dx, dy)
      if (other !== foe && d > radius + other.radius) continue
      const nx = d > 0.01 ? dx / d : 0,
        ny = d > 0.01 ? dy / d : 1
      if (other.kind !== 'boss') {
        other.knockX += nx * 3
        other.knockY += ny * 3
      }
      this.hit(other, damage * (other === foe ? 2.3 : 1.5), 'nailer', element, nx, ny, 'core', 'nails')
      if (this.status !== 'active') return
    }
  }

  /** Contact, single-stick acquisition and the weapon sheet use the same
   * arc. Step-in remains positional assistance, never a guaranteed range. */
  private bladeReach(cut: Cut, special = false) {
    const reach = 1 + 0.4 * (this.area - 1)
    return (
      (this.skills.includes('reachblade') ? 0.48 : 0) +
      this.pathRank('katana', 'signature') * 0.3 +
      (!special && !cut && fused(this.cardLevels, 'katana') ? 0.25 : 0) +
      (special ? 4.1 : cut === 'stab' ? 3.45 : cut === 'draw' ? 2.68 : cut === 'spin' ? 2.6 : 2.08) * reach +
      (this.cardLevel('edge') >= 3 ? 0.46 : 0) + 0.1 * this.pathRank('edge', 'p5') + 0.12 * (this.pathRank('span', 'p2') + this.pathRank('blade-rush', 'p2'))
    )
  }

  private risingGuard = 0
  private swing(
    damage: number,
    launch: boolean,
    special: boolean,
    aimX = this.player.aimX,
    aimY = this.player.aimY,
    cut: Cut = '',
    step = 0,
    marked?: Set<number>,
  ) {
    const player = this.player
    // Delayed thrusts keep the blade rune even if a different firearm is out.
    const element = this.stabTick > 0 && this.stabTick === this.tick ? this.stabElement : this.attackElement
    const breaker = this.tick <= this.breakerUntil
    this.breakerUntil = -1
    let ash = !!this.origin.patterns?.katana?.edge
    // The blade lands at the end of the step in.
    const px = player.x + this.lungeX * this.lungeTicks,
      py = player.y + this.lungeY * this.lungeTicks
    const radius = this.bladeReach(cut, special)
    const baseDot =
      cut === 'spin'
        ? -1
        : special
          ? -0.5
          : cut === 'stab'
            ? 0.68
            : cut === 'crosscut'
              ? -0.28
              : 0.16 - 0.24 * this.pathRank('katana', 'technique') - (fused(this.cardLevels, 'katana') ? 0.13 : 0)
    const wider = !special && !cut && (this.pathRank('edge', 'p2') + this.pathRank('blade-rush', 'p3'))
    const minDot = wider ? Math.cos(Math.acos(baseDot) + wider * Math.PI / 72) : baseDot
    const trailBlade = this.passage && !this.passage.archive && this.currentWeapon === 'katana'
    const guardUntil = trailBlade && step === 3 ? this.tick + trailGuardTicks(this.stage) : 0
    // On the side trails a matching blade arc can cut an incoming dart out of the air.
    if (trailBlade) {
      for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
        const q = this.activeProjectiles[i]
        if (q.friendly || q.weapon !== 'enemy') continue
        const u = q.x - player.x,
          v = q.y - player.y
        if (
          u * q.vx + v * q.vy >= 0 ||
          u * u + v * v > radius * radius ||
          u * aimX + v * aimY < Math.max(0, minDot) * Math.hypot(u, v)
        )
          continue
        this.emit('splinter', q.x, q.y, 0.8, 1, aimX, aimY, 'katana', 'electric')
        if (this.stage === 2) {
          q.friendly = true
          q.vx *= -1.42
          q.vy *= -1.42
          q.element = 'ice'
          q.damage *= 3
          q.life = 1
          q.hitsRemaining = 1
        } else this.releaseProjectile(i, q)
      }
    }
    for (const urn of this.urns) {
      if (urn.phase !== this.phase || urn.brokenAt >= 0) continue
      const x = urn.x - player.x,
        y = urn.y - player.y,
        d = Math.hypot(x, y)
      if (d <= radius + 0.38 && x * aimX + y * aimY >= d * minDot) this.breakUrn(urn)
    }
    if (this.traps.length) this.strikeTraps(player.x, player.y, radius, aimX, aimY, minDot)
    this.sweepScenery?.(player.x, player.y, radius, aimX, aimY, minDot, 2 * this.woodcraft)
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      const dx = enemy.x - px
      const dy = enemy.y - py
      const distance = Math.hypot(dx, dy)
      if (distance > radius + enemy.radius) continue
      const facing = distance < 0.01 ? 1 : (dx * aimX + dy * aimY) / distance
      if (facing < minDot) continue
      if (guardUntil > this.risingGuard) {
        this.risingGuard = guardUntil
        this.emit('surge', player.x, player.y, 0.15, 0.88)
      }
      marked?.add(bodyKey(enemy))
      const directionX = distance > 0.01 ? dx / distance : aimX
      const directionY = distance > 0.01 ? dy / distance : aimY
      const descending = enemy.z > 0.12 && (enemy.liftSpeed < 0 || cut === 'plunge' || this.skills.includes('fourth'))
      if (cut === 'plunge' && descending) enemy.liftSpeed = -11
      const finisher =
        special &&
        (this.stabTick === this.tick || (enemy.kind !== 'boss' && enemy.health <= enemy.maxHealth * 0.31)) &&
        enemy.kind !== 'boss'
      // Contact height follows the blade path and the foe's position in the arc.
      // Use the step before wrapping so learning a longer chain never changes strikes 1–3.
      const offset = directionX * aimY - directionY * aimX
      const edge = swordSide(step) * offset
      const low = !cut && step === 6
      const cleave = !cut && step === 7
      const zone =
        finisher || descending ? 'head'
          : launch || low || (step === 1 && edge < -0.54) ? 'leg'
          : cut === 'stab' ? 'core'
          : cleave ? (edge > .24 ? 'head' : 'core')
          : edge > .62 || step === 4 ? 'head'
          : step === 1 || edge < -.46 ? 'arm' : 'core'
      const fragile = enemy.swarm || (enemy.shrike && !enemy.crippled)
      // A sentry braces against ordinary swings. Preserve criticals, counters,
      // aerial follow-ups and specials, and let sufficiently good steel break through.
      const braced =
        this.profileRun &&
        !fragile &&
        !special &&
        !descending &&
        !launch &&
        (enemy.kind === 'grunt' || enemy.kind === 'shooter' || enemy.kind === 'wing')
      const transfer = swordTransfer(step, edge, facing, cut)
      const delivered = damage * transfer
      const threshold = WEAPON_SPECS.katana.damage
      const force = braced ? .91 * Math.min(threshold, delivered) + .46 * Math.max(0, delivered - threshold) : delivered
      if (launch && enemy.kind !== 'boss') enemy.liftSpeed = enemy.kind === 'brute' ? 3.25 : 6.5
      const push =
        (special ? 8.2 : launch ? 4.4 : low ? 2.7 : cleave ? 5.3 :
          cut === 'stab' ? 4.8 : step === 4 ? 4.1 : step === 2 ? 2.9 : 3.1) * transfer *
        (1 + 0.45 * this.pathRank('katana', 'lunge')) *
        (enemy.kind === 'boss' ? 0.3 : enemy.kind === 'brute' ? 0.62 : 1)
      // Transfer the transverse component of a cut without rotating the
      // target's contact point, which still belongs to the blade arc.
      const rake = !step || cut === 'stab' || cut === 'plunge' || launch ? 0 :
        -swordSide(step) * (low ? .36 : cleave ? .15 : .23)
      const impulse = push * (breaker ? 1.25 : 1)
      enemy.knockX = (directionX + directionY * rake) * impulse
      enemy.knockY = (directionY - directionX * rake) * impulse
      if (ash && enemy.statusElement === 'fire' && enemy.statusTime >= 0.4) {
        enemy.statusTime -= 0.4
        ash = false
        const u = enemy.x + directionX * 1.4,
          v = enemy.y + directionY * 1.4
        if (this.embers.length >= 6) this.embers.shift()
        this.embers.push({
          x: enemy.x,
          y: enemy.y,
          u,
          v,
          damage: delivered * .075,
          skip: bodyKey(enemy),
          end: this.tick + 60,
        })
        this.emit('embers', enemy.x, enemy.y, 0.09, 1.4, directionX, directionY, 'katana', 'fire')
      }
      this.hit(
        enemy,
        finisher || (!this.profileRun && fragile && damage > 0)
          ? Math.max(enemy.health + 1, damage)
          : force * (descending ? (cut === 'plunge' ? 3 : this.skills.includes('fourth') ? 2 : 1.5) : 1),
        'katana',
        element,
        directionX,
        directionY,
        zone,
        descending ? 'air' : launch ? 'launch' : 'katana',
        // The attacking edge moves from high to low on the return.
        // Record its point before the cosmetic strike cycle advances.
        { breaker, point:zone === 'head' ? (descending ? .78 : .18 + .62*Math.max(0,edge)) :
          zone === 'leg' ? (launch ? .38 : low ? .68 + .14*edge : .85 + .31*edge) :
          zone === 'arm' ? .58 - .36*edge : cleave ? .77 + .26*edge : cut === 'stab' ? .68 : .48 + .42*edge },
        (step % 2 ? -1 : 1) * (0.44 + 0.39 * Math.abs(offset)),
        cut || undefined,
        step || undefined,
      )
    }
  }

  private fireFriendly(angle: number, damage: number, weapon: WeaponId, element: ElementId, special = false) {
    const player = this.player
    const spec = WEAPON_SPECS[weapon]
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    const rocket = weapon === 'rocket'
    const electricLevel = element === 'electric' ? this.cardLevel('electric-shot') : 0
    const projectile = this.spawnProjectile(
      player.x + dx * 0.42,
      player.y + dy * 0.42,
      rocket ? 0.7 : 0.93,
      dx,
      dy,
      spec.velocity,
      damage * (1 + 0.13 * (electricLevel && this.weight('electric-shot')) + (element === 'electric' ? 0.05 * this.pathRank('field', 'p3') : 0)),
      true,
      weapon,
      element,
      rocket ? 0.22 : 0.075,
      weapon === 'shard' ? 0.48 : weapon === 'shotgun' ? 0.37 : rocket ? 1.15 : 0.83,
      weapon === 'prism'
        ? 4
        : !rocket && (this.ammoFor(weapon) === 'armor' || this.cardLevel('edge') >= 3 || electricLevel >= 3)
          ? 2
          : 1,
    )
    if (projectile && element === 'electric' && canJump(weapon)) projectile.jumps = roundJumps(electricLevel)
    if (projectile && !special && this.primed) {
      projectile.primed = true
      projectile.damage *= bonusDamage + (weapon === 'pistol' ? 0.25 * this.pathRank('pistol', 'signature') : 0)
    }
    if (projectile && weapon === 'mortar') {
      // The arc is made of time alone: far shells hang longer in the air.
      // A side shell swings out from the same distance.
      const swing = special ? 0 : angle - Math.atan2(player.aimY, player.aimX)
      const sx = this.shellX - player.x,
        sy = this.shellY - player.y
      const tx = player.x + sx * Math.cos(swing * 2) - sy * Math.sin(swing * 2) - projectile.x,
        ty = player.y + sx * Math.sin(swing * 2) + sy * Math.cos(swing * 2) - projectile.y
      const flight = 0.42 + 0.036 * Math.hypot(tx, ty)
      projectile.vx = tx / flight
      projectile.vy = ty / flight
      projectile.life = projectile.flight = flight
      projectile.radius = 0.16
      if (!special && player.magazine === player.maxMagazine - 1)
        projectile.damage *= this.openingVolley(true)
      return projectile
    }
    if (projectile && weapon === 'lantern') {
      projectile.life = 1.95
      projectile.radius = 0.2
    }
    if (projectile && weapon === 'sun') {
      projectile.hitsRemaining = special ? 6 : 4
      projectile.life = 1.6
      projectile.radius = 0.26
    }
    if (projectile && special) {
      projectile.critical = weapon === 'pistol'
      if (weapon === 'rifle') projectile.hitsRemaining = 3
    }
    if (projectile) {
      const art = this.pathRank(weapon, 'technique')
      const fusion = fused(this.cardLevels, weapon)
      if (!special && player.magazine === player.maxMagazine - (this.dualSMG ? 2 : 1))
        projectile.damage *= this.openingVolley(true)
      const learned = this.study?.skills[weapon]
      if (!special && learned?.puncture) projectile.hitsRemaining++
      const reach = (learned?.swift ? 1.12 : 1) * (1 + 0.04 * this.strength('horizon') + 0.05 * this.pathRank('horizon', 'p1')) * (weapon === 'viper' ? 1 + 0.25 * art : 1)
      projectile.vx *= reach
      projectile.vy *= reach
      if (isTrialManual(weapon)) {
        if (weapon === 'keelbolt') {
          projectile.radius = .145 + .065 * this.pathRank(weapon, 'signature')
          projectile.hitsRemaining += 2
        }
        if (weapon === 'saltshot') projectile.life = saltFlight(art)
        if (weapon === 'glacerifle') projectile.hitsRemaining += 1 + art
        if (weapon === 'sawthorn') {
          projectile.radius = .155 + .06 * art
          if (this.hasForm(weapon)) projectile.hitsRemaining++
        }
        if (weapon === 'tidecoil') {
          projectile.radius = .098
          if (this.hasForm(weapon)) projectile.hitsRemaining++
        }
        if (weapon === 'wraithbell') {
          projectile.radius = .17 + .08 * art
          projectile.hitsRemaining += this.pathRank(weapon, 'signature')
        }
        if (weapon === 'cindermaw') projectile.life = coalFlight(art)
        if (weapon === 'cinderlock') projectile.radius += .055 * art
        if (weapon === 'keelbolt' || weapon === 'hornetgun' || weapon === 'veindrinker' ||
            weapon === 'tidecoil' || weapon === 'wraithbell') {
          const velocity = weapon === 'wraithbell' ? (this.hasForm(weapon) ? 1.2 : 1)
            : 1 + (weapon === 'hornetgun' ? .25 : weapon === 'tidecoil' ? .30 : .4) * art
          projectile.vx *= velocity
          projectile.vy *= velocity
        }
      }
      if (isFieldWeapon(weapon)) {
        const signature = this.pathRank(weapon, 'signature')
        if (weapon === 'arcfork') {
          projectile.radius = .08 + .05 * art
          const last = !special && player.magazine === 0
          projectile.jumps = Math.min(4, roundJumps(electricLevel) + signature + (last ? 2 : 0))
        } else if (weapon === 'sunjaw') {
          projectile.life = .39
          projectile.radius = .062
          projectile.reachGate = 2.4 + 1.2 * art
          projectile.payloadBonus = .35
        } else if (weapon === 'thornjack') {
          projectile.hitsRemaining += 1 + signature
          projectile.radius = .097
          projectile.reachGate = 5 - 1.5 * art
          projectile.payloadBonus = this.hasForm(weapon) ? .7 : .4
        } else if (weapon === 'flaregun') {
          projectile.radius = .11
          projectile.flareRange = 1.65 + signature * .55
          projectile.payloadBonus = .4 + art * .15
        } else if (weapon === 'needler') {
          projectile.radius = .049
          projectile.payloadBonus = .25 + .20 * signature
          projectile.vx *= 1 + .35 * art
          projectile.vy *= 1 + .35 * art
        } else if (weapon === 'slugger') {
          projectile.payloadBonus = .2 + .25 * signature
          projectile.radius = .12 + .06 * art
          if (this.hasForm(weapon)) projectile.hitsRemaining++
        }
        if (weapon === 'longbow') projectile.hitsRemaining += art
        if (weapon === 'crossbow') {
          projectile.hitsRemaining += 2 + signature
          projectile.radius += .04 * art
        }
        if (weapon === 'blunderbuss') projectile.life = .28 + .10 * art
        if (weapon === 'chakram') {
          projectile.radius = .21 + .07 * signature
          projectile.hitsRemaining += 2 + art
        }
        if (weapon === 'railgun') {
          projectile.hitsRemaining += 3 + signature
          projectile.radius += .05 * art
        }
        if (weapon === 'revolver' || weapon === 'repeater') {
          const multiplier = 1 + .3 * art
          projectile.vx *= multiplier
          projectile.vy *= multiplier
        }
      }
      if (weapon === 'harpoon') {
        projectile.radius = 0.12 * (1 + 0.35 * art)
        projectile.hitsRemaining += 2 + 2 * this.pathRank(weapon, 'signature') + Number(fusion)
      }
      if (weapon === 'viper') {
        projectile.radius *= 1 + 0.55 * this.pathRank(weapon, 'signature')
        projectile.hitsRemaining += Number(fusion)
      }
      if (weapon === 'shard' && fusion) projectile.radius *= 1.3
      if (weapon === 'smg' || weapon === 'machineGun') {
        const speed = (weapon === 'smg' ? 1 + 0.25 * art : 1) * (fusion ? 1.15 : 1)
        projectile.vx *= speed
        projectile.vy *= speed
      }
      if (weapon === 'prism' || weapon === 'frost')
        projectile.radius *= 1 + Number(fusion) * 0.25 + (weapon === 'prism' ? 0.45 * art : 0)
      if (weapon === 'machineGun') projectile.radius *= 1 + 0.4 * art
      if (weapon === 'sun') projectile.hitsRemaining += art + Number(fusion)
      if (weapon === 'pistol' || weapon === 'rifle')
        projectile.hitsRemaining +=
          Number(fusion) +
          (weapon === 'rifle' ? art : !special && player.magazine === player.maxMagazine - 1 ? 2 * art : 0)
    }
    if (projectile && !rocket) projectile.damage *= 1 + pierceBonus(this.cardLevel('pierce'), this.quality.pierce ?? 0)
    if (projectile && !rocket)
      projectile.hitsRemaining +=
        Math.min(MAX_PASSES, this.cardLevel('pierce')) + this.pathRank('edge', 'p3') +
        Number(this.skills.includes('piercer')) +
        Number(weapon === 'machineGun') +
        this.pathRank(weapon, 'through') +
        this.pathRank(weapon, 'signature') *
          (weapon === 'prism' ? 2 : weapon === 'machineGun' || weapon === 'frost' ? 1 : 0)
    if (projectile && isSolar(weapon)) {
      const reach =
        weapon === 'glassgun' ? beamRange(!!this.pathRank(weapon, 'technique')) : weapon === 'foldbow' ? 9 : 10
      const ticks = Math.max(1, Math.ceil(((reach - 0.42) / spec.velocity) * 60))
      const scale = ((reach - 0.42) * 60) / (ticks * spec.velocity)
      projectile.life = ticks * STEP - 1e-8
      projectile.vx *= scale
      projectile.vy *= scale
      if (weapon === 'glassgun') {
        projectile.bounces = 1 + this.pathRank(weapon, 'technique')
        projectile.radius = 0.098
      }
      if (weapon === 'sunspike') {
        projectile.radius = 0.15
        projectile.visited = new Set()
        if (this.hasForm(weapon)) projectile.hitsRemaining = Math.max(2, projectile.hitsRemaining)
      }
    }
    // Mortars already returned with a timed landing. Leave solar turnaround points unchanged.
    if (projectile) {
      const piercing = this.pathRanks.pierce
      const electric = element === 'electric' ? this.pathRanks['electric-shot'] : undefined
      const opening = !special && player.magazine === player.maxMagazine - (this.dualSMG ? 2 : 1)
        ? this.pathRanks.opener : undefined
      if (electric) {
        projectile.damage *= 1 + 0.06 * (electric.p1 ?? 0)
        projectile.radius += 0.02 * (electric.p4 ?? 0)
      }
      if (!rocket) {
        projectile.hitsRemaining += (piercing?.p1 ?? 0) + (electric?.p3 ?? 0) + (opening?.p3 ?? 0)
        if (piercing) projectile.damage *= 1 + 0.03 * (piercing.p4 ?? 0)
      }
      if (!isSolar(weapon)) {
        if (opening?.p2) projectile.life *= 1 + 0.10 * opening.p2
        if (electric?.p5) projectile.life += 0.07 * electric.p5
        if (!rocket && piercing) {
          const speed = 1 + 0.05 * (piercing.p3 ?? 0)
          projectile.vx *= speed
          projectile.vy *= speed
          projectile.life += 0.06 * (piercing.p5 ?? 0)
        }
      }
    }
    if (projectile && this.cardLevels.horizon) {
      projectile.radius *= 1 + 0.08 * this.pathRank('horizon', 'p2')
      if (!isSolar(weapon)) projectile.life *= 1 + 0.04 * this.pathRank('horizon', 'p4')
    }
    if (projectile && this.stillTicks === this.steadyTicks) {
      const focus = 1 + 0.08 * this.pathRank('still-hand', 'p5')
      projectile.vx *= focus
      projectile.vy *= focus
    }
    if (projectile && !special && this.origin.patterns?.[weapon]?.barrel &&
        (!isBullet(weapon) || projectile.hitsRemaining <= MAX_PASSES)) {
      // This attachment specifies its own final hit at 55% of the original round.
      projectile.guide = projectile.damage * 0.55
      projectile.hitsRemaining++
    }
    if (projectile && isBullet(weapon)) projectile.hitsRemaining = Math.min(MAX_PASSES + 1, projectile.hitsRemaining)
    return projectile
  }

  private spawnProjectile(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    velocity: number,
    damage: number,
    friendly: boolean,
    weapon: WeaponId | 'enemy',
    element: ElementId,
    radius: number,
    life: number,
    hitsRemaining: number,
    bossVolley = false,
    emitter?: Breed,
  ) {
    if (this.perimeter && Math.hypot(x, y) <= CAMP_RADIUS + radius) return
    const id = this.projectileFree.pop()
    if (id === undefined) return
    const projectile = this.projectiles[id]
    if (!projectile) return
    projectile.payloadBonus = projectile.flareRange = projectile.reachGate = undefined
    projectile.mainForm = projectile.charged = projectile.vigil = projectile.bounce = false
    projectile.crossX = projectile.crossY = projectile.loop = projectile.loopAngle = undefined
    projectile.branchCap = projectile.visited = undefined
    projectile.pin = projectile.secondPin = projectile.lockedUntil = projectile.bounces = undefined
    projectile.splitGlass = false
    projectile.bossVolley = bossVolley
    projectile.emitter = emitter
    projectile.active = true
    this.flying.add(id)
    projectile.bornTick = this.tick
    projectile.launchRank = weapon === 'enemy' ? 0 : this.cardLevel(weapon)
    projectile.launchRound = weapon === 'enemy' ? undefined : this.ammoFor(weapon)
    projectile.boreOrigin = weapon === 'sunjaw' || weapon === 'thornjack' || weapon === 'shotgun' || weapon === 'blunderbuss' || weapon === 'saltshot' || weapon === 'cindermaw'
      ? x * dx + y * dy : undefined
    projectile.paired = false
    projectile.arc = 0
    projectile.jumps = 0
    projectile.offHand = false
    projectile.primed = false
    projectile.x = x
    projectile.y = y
    projectile.z = z
    projectile.vx = dx * velocity
    projectile.vy = dy * velocity
    projectile.radius = radius
    projectile.friendly = friendly
    projectile.weapon = weapon
    projectile.element = element
    projectile.damage = damage
    projectile.life = life
    projectile.guide = undefined
    projectile.hitsRemaining = hitsRemaining
    projectile.returning = false
    projectile.piercedCount = 0
    projectile.sideStrength = 1
    projectile.previousTarget = -1
    projectile.critical = false
    this.activeProjectiles.push(projectile)
    return projectile
  }

  /** A spirit bends towards the nearest foe it has not just been through. */
  private haunt(spirit: Projectile) {
    let best = 64
    let goal: Enemy | undefined
    for (const foe of this.activeEnemies) {
      if (foe.id === spirit.previousTarget) continue
      const d = (foe.x - spirit.x) ** 2 + (foe.y - spirit.y) ** 2
      if (d < best) {
        best = d
        goal = foe
      }
    }
    if (!goal) return
    const speed = Math.hypot(spirit.vx, spirit.vy) || 1
    const now = Math.atan2(spirit.vy, spirit.vx)
    let turn = Math.atan2(goal.y - spirit.y, goal.x - spirit.x) - now
    turn = Math.atan2(Math.sin(turn), Math.cos(turn))
    // It wanders a moment first, then bites down. Up close it no longer misses.
    const age = 1.95 - spirit.life
    const most =
      (0.05 + 0.12 * Math.min(1, age * 2.4)) * (1 + 0.6 * this.pathRank('lantern', 'technique')) * (best < 4 ? 2 : 1)
    const next = now + limit(turn, -most, most)
    spirit.vx = Math.cos(next) * speed
    spirit.vy = Math.sin(next) * speed
  }

  // Secondary rounds use the same collision and armour logic but cannot start another form.
  private fragment(parent: Projectile, foe: Enemy, a: number, scale: number, hits = 1, element = parent.element) {
    const child = this.spawnProjectile(
      foe.x,
      foe.y,
      0.93,
      Math.cos(a),
      Math.sin(a),
      Math.hypot(parent.vx, parent.vy),
      scale * parent.damage,
      true,
      parent.weapon,
      element,
      parent.radius,
      Math.max(0.15, parent.life),
      hits,
    )
    if (child) {
      // A split keeps the cartridge and rank that were paid for. Flight,
      // remaining hits and contact history still belong to the new round.
      child.launchRound = parent.launchRound
      child.launchRank = parent.launchRank
      child.previousTarget = foe.id
    }
    return child
  }
  private formContact(p: Projectile, e: Enemy, zone: HitZone, wasPoisoned: boolean, wasChilled: boolean) {
    const a = Math.atan2(p.vy, p.vx)
    switch (p.weapon) {
      case 'pistol': {
        if (zone === 'head') this.ricochet = true
        if (p.charged) {
          const next = this.nearestEnemy(e.x, e.y, 4, new Set([e.id]))
          if (next) this.fragment(p, e, Math.atan2(next.y - e.y, next.x - e.x), 0.45)
        }
        break
      }
      case 'machineGun':
        if (p.charged) for (const side of [-1, 1]) this.fragment(p, e, a + side * 0.8, 0.25)
        break
      case 'viper':
        if (wasPoisoned && !e.active) {
          const used = new Set([e.id])
          for (const other of this.activeEnemies)
            if (other.statusTime > 0 && other.statusElement === 'poison') used.add(other.id)
          for (let j = 0; j < 2; j++) {
            const t = this.nearestEnemy(e.x, e.y, 3, used)
            if (!t) break
            used.add(t.id)
            this.fragment(p, e, Math.atan2(t.y - e.y, t.x - e.x), 0.3, 1, 'poison')
          }
        }
        break
      case 'frost': {
        const n = (wasChilled ? (this.iceNeedles.get(e.id) ?? 0) : 0) + 1
        this.iceNeedles.set(e.id, n)
        if (n === 3) this.fragment(p, e, a, 0.6, 1, 'physical')
        break
      }
      case 'prism': {
        const remain = p.hitsRemaining - 1
        if (remain < 2) break
        const share = sharedLimit(p.damage)
        for (const side of [-1, 1]) {
          const child = this.fragment(
            p,
            e,
            a + (side * Math.PI) / 30,
            0.55,
            side < 0 ? Math.ceil(remain / 2) : Math.floor(remain / 2),
          )
          if (child) child.branchCap = share
        }
        p.hitsRemaining = 1
        break
      }
      case 'storm': {
        const from = this.pole
        this.pole = { x: e.x, y: e.y, until: this.tick + 120 }
        if (!from || from.until < this.tick) break
        const dx = e.x - from.x,
          dy = e.y - from.y,
          d = Math.hypot(dx, dy)
        if (d < 0.6) break
        this.emitPower('shock', e.x, e.y, 0.7, d, dx / d, dy / d, 'electric')
        let count = 0
        for (const target of [...this.activeEnemies]) {
          if (
            target === e ||
            Math.hypot(target.x - from.x, target.y - from.y) < 0.5 ||
            lineDistance(target.x, target.y, from.x, from.y, e.x, e.y) > target.radius + 0.08
          )
            continue
          this.hit(target, p.damage * 0.3, 'storm', 'electric', dx / d, dy / d, 'core', 'storm')
          if (++count === 2) break
        }
        break
      }
    }
    p.mainForm = false
  }

  private lodge(p: Projectile, x: number, y: number) {
    p.x = x
    p.y = y
    p.lockedUntil = this.tick + spearTime(!!this.pathRank('sunspike', 'signature'))
    p.life = 2
    p.visited?.clear()
  }
  private pinned(key: number | undefined) {
    if (key === undefined) return
    const e = this.enemies[key % 65536]
    return e?.active && bodyKey(e) === key ? e : undefined
  }
  private recall(p: Projectile) {
    if (p.lockedUntil !== undefined) {
      const a = this.pinned(p.pin)
      const b = this.pinned(p.secondPin)
      const held = b ?? a
      if (held) {
        p.x = held.x
        p.y = held.y
      }
      if (this.tick < p.lockedUntil) return true
      if (a && b && p.mainForm) pinTogether(a, b)
      p.returning = true
      p.lockedUntil = undefined
      p.damage *= recallDamage(!!this.pathRank('sunspike', 'technique'))
      p.hitsRemaining = 255
      p.previousTarget = -1
    }
    const x = this.player.x - p.x,
      y = this.player.y - p.y,
      d = Math.hypot(x, y)
    if (d <= 0.52) {
      p.life = 0
      return true
    }
    p.vx = (x * 31) / d
    p.vy = (y * 31) / d
    return false
  }
  private bank(p: Projectile, x: number, y: number) {
    if (!p.bounces) return false
    const ray = reflect({ x: p.vx, y: p.vy }, this.impactNormal, this.reflection)
    const speed = Math.hypot(ray.x, ray.y)
    p.x = x + (0.025 * ray.x) / speed
    p.y = y + (0.025 * ray.y) / speed
    p.vx = ray.x
    p.vy = ray.y
    p.bounces--
    p.life = (beamRange(!!this.pathRank('glassgun', 'technique')) - 0.42) / speed - 1e-8
    p.damage *= bankDamage(!!this.pathRank('glassgun', 'signature'))
    p.previousTarget = -1
    if (p.splitGlass) {
      p.splitGlass = false
      p.bounces = 0
      p.damage *= 0.4
      this.glassHeat = Math.min(100, this.glassHeat + 10)
      const angle = Math.atan2(ray.y, ray.x)
      for (const side of [-0.24, 0.24]) {
        const a = angle + side
        const child = this.spawnProjectile(
          p.x,
          p.y,
          p.z,
          Math.cos(a),
          Math.sin(a),
          speed,
          p.damage,
          true,
          'glassgun',
          p.element,
          p.radius,
          p.life,
          p.hitsRemaining,
        )
        if (child) child.bounces = 0
      }
    }
    return true
  }
  private updateProjectiles() {
    const player = this.player
    for (let i = this.activeProjectiles.length - 1; i >= 0; i -= 1) {
      const projectile = this.activeProjectiles[i]
      if (!projectile) continue
      if (
        projectile.weapon === 'sunspike' &&
        (projectile.lockedUntil !== undefined || projectile.returning) &&
        this.recall(projectile)
      ) {
        if (projectile.life <= 0) this.releaseProjectile(i, projectile)
        continue
      }
      if (projectile.weapon === 'mortar') {
        // Nothing stops a shell on its way over.
        projectile.life -= STEP
        const flight = projectile.flight ?? 1
        const share = Math.min(1, 1 - projectile.life / flight)
        projectile.x += projectile.vx * STEP
        projectile.y += projectile.vy * STEP
        projectile.z = 0.93 * (1 - share) + 0.08 + (1.5 + flight * 2.2) * 4 * share * (1 - share)
        if (projectile.life > 0) continue
        if (projectile.mainForm && !projectile.bounce) {
          const speed = Math.hypot(projectile.vx, projectile.vy) || 1
          const force = projectile.damage
          projectile.damage = force * 0.7
          this.crack(projectile)
          projectile.bounce = true
          projectile.flight = projectile.life = 0.3
          projectile.damage = force * 0.45
          projectile.vx *= 8 / speed
          projectile.vy *= 8 / speed
        } else {
          this.crack(projectile)
          this.releaseProjectile(i, projectile)
        }
        if (this.status !== 'active') return
        continue
      }
      if (projectile.vigil) {
        const foe = this.nearestEnemy(player.x, player.y, 3)
        if (!foe && this.tick - projectile.bornTick < 120) {
          projectile.x = player.x - player.aimX * 0.8
          projectile.y = player.y - player.aimY * 0.8
          projectile.z = 1.2 + 0.15 * Math.sin(this.tick * 0.1)
          continue
        }
        projectile.vigil = false
        if (foe) {
          const a = Math.atan2(foe.y - projectile.y, foe.x - projectile.x)
          projectile.vx = 11 * Math.cos(a)
          projectile.vy = 11 * Math.sin(a)
          if (foe.kind !== 'boss') foe.stagger = Math.max(foe.stagger ?? 0, 0.32)
        }
      }
      if (projectile.weapon === 'lantern') this.haunt(projectile)
      if (projectile.weapon === 'sun' && (projectile.life <= 1.12 || projectile.returning)) {
        if (!projectile.returning) projectile.previousTarget = -1
        projectile.returning = true
        const rx = player.x - projectile.x,
          ry = player.y - projectile.y,
          distance = Math.hypot(rx, ry)
        if (projectile.mainForm && distance <= 2.5 && projectile.loop === undefined) {
          projectile.loop = this.tick
          projectile.loopAngle = Math.atan2(-ry, -rx)
          projectile.damage *= 0.4
          projectile.hitsRemaining = 256
          projectile.life = 1
        }
        if (projectile.loop !== undefined) {
          const ticks = this.tick - projectile.loop
          if (ticks >= 24) {
            this.releaseProjectile(i, projectile)
            continue
          }
          const a = projectile.loopAngle! + (Math.PI * (ticks + 1)) / 24
          projectile.vx = (rx + 2.35 * Math.cos(a)) * 60
          projectile.vy = (ry + 2.35 * Math.sin(a)) * 60
        } else if (distance < 0.52) {
          this.releaseProjectile(i, projectile)
          continue
        }
        if (projectile.loop === undefined) {
          projectile.vx = (rx / distance) * 26
          projectile.vy = (ry / distance) * 26
        }
      }
      // Stop an enemy bolt's last swept segment exactly at the end of
      // its painted lane. A parry gives it a new, friendly trajectory.
      const flight = projectile.bossVolley && !projectile.friendly ? Math.min(STEP, projectile.life) : STEP
      const dx = projectile.vx * flight
      const dy = projectile.vy * flight
      if (
        this.perimeter &&
        collisionTime(projectile.x, projectile.y, dx, dy, 0, 0, CAMP_RADIUS + projectile.radius) !== Infinity
      ) {
        this.releaseProjectile(i, projectile)
        continue
      }
      projectile.life -= STEP
      if (projectile.friendly) {
        let target: Enemy | undefined
        let struckLeg: number | undefined
        let outerZone: HitZone | undefined
        let outerSide = 0, outerPoint = 0
        let jointX = 0, jointY = 0, jointRadius = 0
        let first = Infinity
        // How far the shot reaches in this step. Whoever stands outside that box cannot be met: nearly everyone.
        const spanX = Math.abs(dx) + projectile.radius + 1e-6,
          spanY = Math.abs(dy) + projectile.radius + 1e-6
        for (let j = 0; j < this.activeEnemies.length; j++) {
          const enemy = this.activeEnemies[j]
          const offX = projectile.x - enemy.x, offY = projectile.y - enemy.y
          // Only refine near misses. Keep centre shots, headshots, piercing
          // chords and cover on their usual path through the combat system.
          if (Math.abs(offX) > spanX + enemy.radius * 2.4 || Math.abs(offY) > spanY + enemy.radius * 2.4) continue
          if (!enemy.active || projectile.previousTarget === enemy.id || projectile.visited?.has(bodyKey(enemy)))
            continue
          const radius = enemy.radius + projectile.radius
          const time = collisionTime(projectile.x, projectile.y, dx, dy, enemy.x, enemy.y, radius)
          if (time < first) {
            first = time
            target = enemy
            struckLeg = outerZone = undefined
          }
          if (time !== Infinity || projectile.weapon === 'rocket') continue
          const chord = offX * dy - offY * dx
          if (chord * chord <= radius * radius * (dx * dx + dy * dy)) continue
          if (!isWeaver(enemy)) {
            // Centre-line rounds use the main chord, even if they first
            // approach a wrist. Only oblique misses can hit the silhouette.
            const shape = enemy.breed ?? enemy.guise
            if (!shape || enemy.kind === 'boss' || enemy.hunter || enemy.bug || enemy.gilded || enemy.denizen) continue
            const wing = shape === 'mothman'
            const horns = horned.has(shape)
            const radius = enemy.radius
            // Once the strike locks, dodging to its flank exposes the
            // forward foot. Do not swivel that foot to follow the shooter.
            const locked = holdsCut(enemy) || (enemy.strike !== undefined && (enemy.strikeX || enemy.strikeY))
            const ax = locked ? enemy.strikeX ?? 0 : player.x - enemy.x
            const ay = locked ? enemy.strikeY ?? 0 : player.y - enemy.y
            const len = Math.sqrt(ax * ax + ay * ay) || 1
            const fx = ax / len, fy = ay / len
            const reaching = enemy.telegraph > 0
            // Small swept circles in the creature's local facing frame.
            // Their pose is simulation-owned, independent of graphics LOD.
            for (let side = -1; side <= 1; side += 2) {
              for (let k = 0; k < (wing ? 3 : horns ? 4 : 3); k++) {
                if (wing ? (enemy.crippled && k > 0) :
                    k < 2 ? enemy.lostArm === side || (enemy.armSide === side && (enemy.armCut ?? 1) < (k ? .61 : .39))
                    : k === 2 ? enemy.lostLeg === side || (enemy.legSide === side && (enemy.legCut ?? 1) < .7)
                    : (enemy.crownCut ?? 1) <= .84) continue
                const wide = wing ? 1 + .5*k : k === 0 ? .98 : k === 1 ? (reaching ? .94 : 1.12) : k === 2 ? .72 : 1.06
                const depth = wing ? -.12*k : k === 0 ? .1 : k === 1 ? (reaching ? 1.02 : .37) : k === 2 ? .87 : -.56
                const size = wing ? .29 : k === 0 ? .18 : k === 3 ? .105 : .16
                const cx = enemy.x + (fx * depth - fy * wide * side) * radius
                const cy = enemy.y + (fy * depth + fx * wide * side) * radius
                const at = collisionTime(projectile.x, projectile.y, dx, dy, cx, cy, size * radius + projectile.radius)
                if (at >= first) continue
                jointX = cx
                jointY = cy
                jointRadius = size * radius
                first = at
                target = enemy
                struckLeg = undefined
                outerSide = side
                outerZone = wing || k < 2 ? 'arm' : k === 2 ? 'leg' : 'head'
                outerPoint = wing ? .34 + .28*k : k === 0 ? .49 : k === 1 ? .86 : k === 2 ? .94 : .92
              }
            }
            continue
          }
          const locked = enemy.kind === 'ram' && (enemy.telegraph > 0 || enemy.chargeTime)
          const yaw = locked ? Math.atan2(enemy.chargeX ?? 0, enemy.chargeY ?? 0)
            : Math.atan2(player.x - enemy.x, player.y - enemy.y)
          const scale = 1.91 * enemy.radius
          const sin = scale * Math.sin(yaw), cos = scale * Math.cos(yaw)
          for (let leg = 0; leg < 8; leg++) {
            if ((enemy.missingLegs ?? 0) & (1 << leg)) continue
            const row = leg & 3
            const wide = kneeWidth[row] * (leg < 4 ? -1 : 1)
            const depth = kneeDepth[row]
            const cx = enemy.x + cos * wide + sin * depth
            const cy = enemy.y + cos * depth - sin * wide
            const at = collisionTime(projectile.x, projectile.y, dx, dy, cx, cy, 0.15 * scale + projectile.radius)
            if (at < first) {
              jointX = cx
              jointY = cy
              jointRadius = 0.15 * scale
              first = at
              target = enemy
              struckLeg = leg
              outerZone = undefined
            }
          }
        }
        let pot: Vessel | undefined
        for (const urn of this.urns) {
          if (urn.phase !== this.phase || urn.brokenAt >= 0) continue
          const at = collisionTime(projectile.x, projectile.y, dx, dy, urn.x, urn.y, 0.36 + projectile.radius)
          if (at < first) {
            pot = urn
            first = at
          }
        }
        let trap: Trap | undefined
        for (const other of this.traps) {
          if (other.phase !== this.phase || other.kind === 'teeth' || this.tick < other.readyAt) continue
          const room = TRAP[other.kind].radius + projectile.radius
          const at = collisionTime(projectile.x, projectile.y, dx, dy, other.x, other.y, room)
          if (at < first) {
            trap = other
            pot = undefined
            first = at
          }
        }
        let chest: Cache | undefined
        for (const cache of this.caches) {
          if (cache.phase !== this.phase || cache.openedAt >= 0) continue
          const at = collisionTime(projectile.x, projectile.y, dx, dy, cache.x, cache.y, 0.6 + projectile.radius)
          if (at < first) {
            chest = cache
            trap = pot = undefined
            first = at
          }
        }
        const segment = Math.min(1, first)
        const sceneryPower = projectile.weapon === 'rocket' ? 3 : projectile.weapon === 'shotgun' ||
          projectile.weapon === 'saltshot' || projectile.weapon === 'cindermaw' ? 0.55 : 1
        // Spirits pass through what is dead already.
        if (projectile.weapon === 'glassgun') this.impactNormal.x = this.impactNormal.y = 0
        const sceneryHit =
          projectile.weapon === 'lantern' || (projectile.weapon === 'sunspike' && projectile.returning)
            ? undefined
            : this.traceScenery?.(
                projectile.x,
                projectile.y,
                projectile.x + dx * segment,
                projectile.y + dy * segment,
                sceneryPower * this.woodcraft,
                projectile.weapon === 'glassgun' ? this.impactNormal : undefined,
              )
        if (sceneryHit !== undefined && Number.isFinite(sceneryHit) && sceneryHit >= 0 && sceneryHit <= 1) {
          if (projectile.mainForm && projectile.weapon === 'harpoon')
            this.anchor = {
              x: projectile.x + dx * segment * sceneryHit,
              y: projectile.y + dy * segment * sceneryHit,
              until: this.tick + 120,
            }
          const ore = this.cardLevel('lode')
          if (ore && this.tick >= this.nextLode) {
            this.nextLode = this.tick + this.seamDelay
            const px = projectile.x + dx * segment * sceneryHit,
              py = projectile.y + dy * segment * sceneryHit
            this.areaPower('rift', px, py,
              (ore === MAX_RANK ? 4.6 : 3) + 0.25 * this.pathRank('lode', 'p1'),
              8 + 5 * this.strength('lode') + 4 * this.pathRank('lode', 'p4'),
              'physical', undefined, 'lode')
            if (this.cardLevel('rift')) this.areaPower('meteor', px, py, 2.2, 22, 'fire')
          }
          if (this.skills.includes('salvage') && this.tick >= this.salvageTick) {
            this.salvageTick = this.tick + 60
            this.player.guard = Math.min(this.player.maxGuard, this.player.guard + 4)
          }
          if (this.skills.includes('splinter') && this.tick >= this.fragmentTick) {
            this.fragmentTick = this.tick + 30
            const x = projectile.x + dx * segment * sceneryHit,
              y = projectile.y + dy * segment * sceneryHit
            const strong = this.skills.includes('quarry')
            this.emit('explosion', x, y, 0.45, strong ? 2 : 1, 0, 0, projectile.weapon, 'physical')
            for (let j = this.activeEnemies.length - 1; j >= 0; j--) {
              const e = this.activeEnemies[j],
                d = Math.hypot(e.x - x, e.y - y) || 0.01
              if (d > (strong ? 3 : 2)) continue
              const ax = (e.x - x) / d,
                ay = (e.y - y) / d
              if (strong) {
                e.knockX += ax * 5
                e.knockY += ay * 5
              }
              this.hit(
                e,
                (strong ? 24 : 12) * this.damageScale,
                projectile.weapon,
                'physical',
                ax,
                ay,
                'core',
                'splinter',
              )
            }
          }
          const hitX = projectile.x + dx * segment * sceneryHit,
            hitY = projectile.y + dy * segment * sceneryHit
          if (isArchery(projectile.weapon))
            this.shafts.land(projectile, projectile.launchRound ?? this.ammoFor(projectile.weapon), this.tick, hitX, hitY)
          if (projectile.weapon === 'glassgun' && this.bank(projectile, hitX, hitY)) continue
          if (projectile.weapon === 'sunspike') {
            this.lodge(projectile, hitX, hitY)
            continue
          }
          if (projectile.weapon === 'foldbow') {
            projectile.x = hitX
            projectile.y = hitY
          }
          if (projectile.weapon === 'rocket') {
            this.explode(projectile, projectile.x + dx * segment * sceneryHit, projectile.y + dy * segment * sceneryHit)
          }
          this.releaseProjectile(i, projectile)
          continue
        }
        const struck = pot ?? trap ?? chest
        if (struck) {
          if (pot) this.breakUrn(pot)
          else if (trap) this.spring(trap)
          else this.openCache(chest!)
          if (projectile.weapon === 'rocket') this.explode(projectile, struck.x, struck.y)
          if (--projectile.hitsRemaining <= 0 || projectile.weapon === 'rocket') {
            if (projectile.weapon === 'sunspike' && !projectile.returning) {
              this.lodge(projectile, struck.x, struck.y)
              continue
            }
            if (projectile.weapon === 'foldbow') {
              projectile.x = struck.x
              projectile.y = struck.y
            }
            this.releaseProjectile(i, projectile)
            continue
          }
          target = undefined
        }
        if (target) {
          if (projectile.paired) {
            projectile.paired = false
            this.prestige.contact(projectile.offHand, bodyKey(target), this.elapsed)
            if (projectile.arc) {
              const near = this.nearestEnemy(target.x, target.y, 4, new Set([target.id]))
              if (near) {
                const x = near.x - target.x,
                  y = near.y - target.y,
                  d = Math.hypot(x, y) || 1
                this.emitPower('shock', near.x, near.y, near.z + 0.7, d, x / d, y / d, 'electric')
                this.hit(near, projectile.arc, projectile.weapon, 'electric', x / d, y / d, 'core', 'twin')
              }
            }
          }
          if (projectile.weapon === 'sunspike' && !projectile.returning) {
            if (projectile.pin === undefined) projectile.pin = bodyKey(target)
            else if (projectile.mainForm && projectile.secondPin === undefined) projectile.secondPin = bodyKey(target)
          }
          const bullet = isBullet(projectile.weapon)
          if ((bullet || projectile.jumps) && !projectile.visited && (projectile.hitsRemaining > 1 || projectile.mainForm)) {
            projectile.visited = projectile.bulletContacts ??= new Set<number>()
            projectile.visited.clear()
          }
          projectile.visited?.add(bodyKey(target))
          const velocity = Math.hypot(projectile.vx, projectile.vy) || 1
          const directionX = projectile.vx / velocity
          const directionY = projectile.vy / velocity
          if (projectile.weapon === 'rocket') {
            this.explode(projectile, projectile.x + dx * first, projectile.y + dy * first)
          } else {
            const roll = this.random()
            const unarmored = target.kind !== 'brute' && target.kind !== 'boss'
            const rounds = projectile.launchRound ?? this.ammoFor(projectile.weapon)
            const ammunitionBonus =
              rounds === 'hollow' && unarmored ? 1.22 : rounds === 'dumdum' ? (unarmored ? 1.13 : 0.85) : 1
            if (projectile.weapon === 'shotgun' && this.pathRank('shotgun', 'technique')) {
              target.knockX += directionX * 0.65
              target.knockY += directionY * 0.65
            }
            if (rounds === 'dumdum' && unarmored) {
              target.knockX += directionX * 1.7
              target.knockY += directionY * 1.7
            }
            // Resolve entry on the circle that actually won the sweep. A
            // hand, horn or knee may sit well outside the torso radius.
            const joint = outerZone !== undefined || struckLeg !== undefined
            const cx = joint ? jointX : target.x, cy = joint ? jointY : target.y
            const radius = joint ? jointRadius : target.radius
            const offsetX = projectile.x + dx * first - cx
            const offsetY = projectile.y + dy * first - cy
            const offsetLength = Math.hypot(offsetX, offsetY)
            let surfaceX = cx + (offsetLength > .001 ? offsetX / offsetLength : -directionX) * radius
            let surfaceY = cy + (offsetLength > .001 ? offsetY / offsetLength : -directionY) * radius
            // Keep the aim-assist thresholds on the original swept radius.
            const lever = ((surfaceX-target.x)*directionY - (surfaceY-target.y)*directionX) / target.radius
            const graze = Math.abs(lever)
            if (projectile.mainForm && projectile.weapon === 'rifle') {
              if (this.rifleMark !== bodyKey(target)) {
                this.rifleMark = bodyKey(target)
                this.marks = 0
              }
              if (++this.marks === 4) {
                this.marks = 0
                if (projectile.hitsRemaining + (projectile.piercedCount ?? 0) <= MAX_PASSES) projectile.hitsRemaining++
                projectile.charged = true
              }
            }
            // A wide round can brush the silhouette without its centreline
            // entering. Only a real chord can leave a second wound.
            let chord = 0
            if (!joint && projectile.hitsRemaining > 1 && projectile.weapon !== 'sawthorn') {
              const offset = offsetX*directionY - offsetY*directionX
              const halfSquared = radius*radius - offset*offset
              if (halfSquared > 0 && offsetX*directionX + offsetY*directionY <= 0) {
                const half = Math.sqrt(halfSquared)
                surfaceX = cx + directionY*offset - directionX*half
                surfaceY = cy - directionX*offset - directionY*half
                chord = 2*half
              }
            }
            // Use the weapon that fired, even if Liv swapped while the shot
            // was in flight. Preserve the same roll and the existing crit clock.
            const headhunter = this.skills.includes('headhunter')
            const specialist = projectile.weapon !== 'enemy' && graze <= 0.66 && this.bonuses[projectile.weapon]?.specialist &&
              this.skills.includes('critical') && headhunter &&
              this.cleanHits + 1 >= this.criticalInterval()
            // Sawthorn follows its leading tooth. The spread roll above is
            // still consumed so later attacks keep their seeded sequence.
            const hook = projectile.weapon === 'sawthorn' && !outerZone && struckLeg === undefined && !specialist
              ? edgeSite(target, 'hook', directionX, directionY, player.x-target.x, player.y-target.y,
                projectile.z + projectile.radius * (1 - 2*graze)) : undefined
            const headChance = headhunter ? .23 : .13
            let zone: HitZone = outerZone ?? (struckLeg !== undefined ? 'leg' : projectile.critical || specialist
              ? 'head'
              : hook ? (graze > .66 && hook.zone === 'core' ? 'arm' : hook.zone)
              : graze > 0.66
                ? 'arm'
                : roll < headChance ? 'head' : roll < (headhunter ? .31 : .21) ? 'leg' : 'core')
            // A missing limb cannot absorb the torso hit behind it. The
            // swept outer tests already excluded the missing extremities.
            const side = lever < 0 ? -1 : 1
            if (!joint && ((zone === 'arm' && target.lostArm === side) ||
                (zone === 'leg' && target.lostLeg === side))) zone = 'core'
            let point = outerZone ? outerPoint : hook?.zone === zone ? hook.point : undefined
            if (struckLeg !== undefined) point = .5
            // A horn is a separate swept target. Reuse the head roll for
            // neck through crown without creating horns on the centre line.
            if (!joint && zone === 'head' && horned.has(target.breed ?? target.guise ?? ''))
              point = .79 * (projectile.critical || specialist || hook ? roll : roll / headChance)
            // Partial losses use the same local .77 scale as the damage
            // ledger. Sample only what remains, never the vanished tip.
            if (!joint && zone === 'arm' && target.armSide === side && (target.armCut ?? 1) < .77)
              point = (point ?? roll) * target.armCut! / .77
            if (!joint && zone === 'leg' && target.legSide === side && (target.legCut ?? 1) < .77)
              point = (point ?? (roll - headChance) / .08) * target.legCut! / .77
            // A shell into the chest at arm's length sends its man sliding.
            const near =
              projectile.weapon === 'shotgun' &&
              Math.hypot(target.x - player.x, target.y - player.y) < 2.7 + 0.5 * this.pathRank('shotgun', 'slide')
            const slide = near ? this.pathRank('shotgun', 'slide') : 0
            const impulse =
              shotImpulse(projectile.weapon, target.kind, zone, graze, !!projectile.primed) *
              (near ? 1.35 + 0.55 * slide : 1)
            target.knockX += directionX * impulse
            target.knockY += directionY * impulse
            const poisoned = target.statusTime > 0 && target.statusElement === 'poison',
              chilled = frosted(target)
            const crossed =
              projectile.crossX !== undefined &&
              Math.hypot(target.x - projectile.crossX, target.y - projectile.crossY!) <= 0.25 + target.radius
            const railExit = projectile.guide !== undefined && projectile.hitsRemaining === 1
            const direct = railExit ? projectile.guide! : projectile.damage
            const primedByStatus = (projectile.weapon === 'needler' && poisoned) ||
              (projectile.weapon === 'slugger' && chilled)
            if (primedByStatus && projectile.weapon === 'slugger' && target.kind !== 'boss') {
              target.knockX += directionX * 1.75
              target.knockY += directionY * 1.75
            }
            // Compare the struck surface against the muzzle at release. A
            // dash or a weapon change in flight must not move this threshold.
            const flight = projectile.boreOrigin === undefined ? undefined
              : Math.max(0, surfaceX * directionX + surfaceY * directionY - projectile.boreOrigin)
            const opened = projectile.reachGate !== undefined && flight !== undefined &&
              (projectile.weapon === 'sunjaw' ? flight <= projectile.reachGate : flight >= projectile.reachGate)
            const base = (projectile.branchCap?.(target, direct) ?? direct) *
              (primedByStatus || opened ? 1 + (projectile.payloadBonus ?? 0) : 1)
            const energy = this.hit(
              target,
              base *
                (crossed ? 1.15 : 1) *
                ammunitionBonus *
                (1 + 0.2 * slide) *
                (zone === 'head'
                  ? 1.22 + (projectile.weapon === 'rifle' ? 0.25 * this.pathRank('rifle', 'signature') : 0)
                  : 1),
              projectile.weapon,
              projectile.element,
              directionX,
              directionY,
              zone,
              projectile.weapon,
              {
                primed: projectile.primed,
                spiderLeg: struckLeg,
                born: projectile.bornTick,
                rank: projectile.launchRank,
                launched: projectile.launchRound,
                point,
                side: outerZone ? outerSide : struckLeg !== undefined ? (struckLeg < 4 ? -1 : 1) : undefined,
                railExit,
                x: surfaceX,
                y: surfaceY,
                // Measure to the struck surface even if Liv moved after firing.
                pelletTravel: projectile.weapon === 'thornjack' ? undefined : flight,
                openedPayload: projectile.reachGate === undefined ? undefined : opened,
                priorPasses: bullet ? projectile.piercedCount : undefined,
                exitDistance: chord > .02 ? chord : undefined,
              },
            )
            if (projectile.flareRange && !projectile.piercedCount && energy && this.status === 'active') {
              this.signalBurst(projectile, target)
            }
            if (projectile.jumps) {
              if (energy) this.jumpRound(projectile, target, energy, zone)
              projectile.jumps = 0
            }
            if (isArchery(projectile.weapon) && struckLeg === undefined)
              this.shafts.land(projectile, rounds, this.tick, surfaceX, surfaceY, target, zone)
            if (!railExit && projectile.mainForm && projectile.weapon !== 'sun')
              this.formContact(projectile, target, zone, poisoned, chilled)
          }
          if (projectile.weapon === 'nailer' && target.active) {
            target.nails = (target.nails ?? 0) + 1
            this.nailed = true
            if (target.nails >= 5 - this.pathRank('nailer', 'signature')) {
              this.ripNails(target, projectile.damage, projectile.element)
              if (this.status !== 'active') return
            }
          }
          if (projectile.weapon === 'storm') {
            this.chainPower(
              'shock',
              target.x,
              target.y,
              4.4 + 1.3 * this.pathRank('storm', 'technique'),
              14 * this.weaponScale('storm') * (projectile.sideStrength ?? 1),
              2 + this.pathRank('storm', 'signature') + Number(fused(this.cardLevels, 'storm')),
              4.4 + 1.3 * this.pathRank('storm', 'technique'),
              target.id,
            )
          } else if (projectile.weapon === 'sun' && !projectile.returning) {
            this.arcTargets.clear()
            this.arcTargets.add(target.id)
            const other = this.nearestEnemy(
              target.x,
              target.y,
              6 + 2 * this.pathRank('sun', 'signature'),
              this.arcTargets,
            )
            if (other) {
              const bearing = Math.atan2(other.y - projectile.y, other.x - projectile.x)
              projectile.vx = Math.cos(bearing) * 22
              projectile.vy = Math.sin(bearing) * 22
            } else projectile.life = Math.min(projectile.life, 1.1)
          }
          projectile.previousTarget = target.id
          if (projectile.hitsRemaining > 1) {
            const pass = (projectile.piercedCount ?? 0) + 1
            const marked = projectile.charged && projectile.weapon === 'rifle'
            // Wedge specifies the first pass itself, before pass bonuses.
            // Subsequent bodies use the ordinary curve at the real pass index.
            const wedge = projectile.charged && projectile.weapon === 'shotgun'
            let carry = wedge ? 0.5 : bullet && !marked ? remainingEnergy(pass) : 1
            if (!marked) carry *= 1 + 0.15 * this.pathRank(projectile.weapon, 'through')
            if (pass <= 3) carry *= 1 + 0.05 * (this.pathRanks.pierce?.p2 ?? 0)
            projectile.damage *= carry
            projectile.piercedCount = pass
          }
          projectile.charged = false
          projectile.hitsRemaining -= 1
          if (
            projectile.weapon === 'sun' &&
            projectile.mainForm &&
            !projectile.returning &&
            projectile.hitsRemaining === 0
          ) {
            projectile.hitsRemaining = 1
            projectile.life = Math.min(1.1, projectile.life)
          }
          if (projectile.hitsRemaining <= 0) {
            if (projectile.weapon === 'sunspike' && !projectile.returning) {
              this.lodge(projectile, target.x, target.y)
              continue
            }
            if (projectile.weapon === 'foldbow') {
              projectile.x = target.x
              projectile.y = target.y
            }
            this.releaseProjectile(i, projectile)
            continue
          }
        }
      } else {
        // Ice leaves the bat's jaws and descends into the player's lane.
        if (projectile.emitter === 'mothman') projectile.z = Math.max(.72, projectile.z - 2.5 * STEP)
        const time = collisionTime(
          projectile.x,
          projectile.y,
          dx,
          dy,
          player.x,
          player.y,
          player.radius + projectile.radius,
        )
        // Consume a protected contact now. Otherwise a slow shot that is
        // already leaving can hit again on the first unprotected frame.
        if (time !== Infinity && player.invulnerable > 0) {
          if (this.dodgeWindow) this.evade(projectile.damage)
          this.releaseProjectile(i, projectile)
          continue
        }
        if (time !== Infinity && player.invulnerable <= 0) {
          if (this.parryTimer > 0 && this.facing(-dx, -dy)) {
            this.parry(projectile.damage)
            projectile.friendly = true
            projectile.vx *= -1.42
            projectile.vy *= -1.42
            projectile.element = 'electric'
            projectile.damage *= 4
            projectile.life = 1
            projectile.hitsRemaining = 1
            continue
          }
          this.hurt(projectile.damage * (this.route && this.bossSpawned ? WARDEN_SHOTS[this.stage - 1] : 1), this.facing(-dx, -dy), undefined, dx, dy, projectile)
          this.releaseProjectile(i, projectile)
          continue
        }
      }
      projectile.x += dx
      projectile.y += dy
      // The outer end of an ice spoke or Prism flank can lie beyond the rim.
      // Keep inbound shots on their drawn lanes, discarding outgoing ones as usual.
      if (projectile.life > 0 && (
        Math.hypot(projectile.x, projectile.y) <= this.arenaRadius + 1 ||
        (projectile.bossVolley && !projectile.friendly && dx * projectile.x + dy * projectile.y < 0)
      )) continue
      if (projectile.weapon === 'sunspike' && !projectile.returning) {
        this.lodge(projectile, projectile.x, projectile.y)
        continue
      }
      if (projectile.weapon === 'rocket' && projectile.friendly) this.explode(projectile, projectile.x, projectile.y)
      this.releaseProjectile(i, projectile)
    }
  }

  private releaseProjectile(index: number, projectile: Projectile, discard = false) {
    if (!discard && projectile.weapon === 'foldbow')
      this.weaver.anchor(
        projectile,
        this.tick,
        !!this.pathRank('foldbow', 'signature'),
        !!this.pathRank('foldbow', 'technique'),
      )
    projectile.active = false
    this.flying.remove(projectile.id)
    this.activeProjectiles.splice(index, 1)
    this.projectileFree.push(projectile.id)
  }

  private signalBurst(shell: Projectile, first: Enemy) {
    const radius = shell.flareRange!
    const x = first.x, y = first.y
    const event = this.emitPower('pyre', x, y, .23, radius, 0, 0, 'fire')
    if (event) event.weapon = 'flaregun'
    // One surface flash per flare. The direct victim already took the round.
    // Nearby victims receive thermal damage, never a second bullet or a chain.
    const damage = shell.damage * shell.payloadBonus!
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const other = this.activeEnemies[i]
      if (!other?.active || other === first) continue
      const dx = other.x - x, dy = other.y - y, d2 = dx*dx + dy*dy
      if (d2 > radius * radius) continue
      const d = Math.sqrt(d2) || 1
      this.hit(other, damage, 'flaregun', 'fire', dx/d, dy/d, 'core', 'flare-burst', { rank: shell.launchRank })
      if (this.status !== 'active') break
    }
  }

  private explode(projectile: Projectile, x: number, y: number) {
    const extra =
      0.45 * this.pathRank('rocket', 'signature') +
      (fused(this.cardLevels, 'rocket') ? 0.4 : 0) +
      2.75 * (this.area - 1)
    const element =
      projectile.element === 'physical' && this.pathRank('rocket', 'technique') ? 'fire' : projectile.element
    const r = 2.75 + extra
    if (!projectile.mainForm) {
      this.rocketBurst(projectile, x, y, element, r, projectile.damage)
      return
    }
    const a = Math.atan2(projectile.vy, projectile.vx)
    const accept = sharedLimit(projectile.damage * 1.05)
    for (const offset of [-0.35, 0.35, -1.05, 1.05]) {
      this.rocketBurst(
        projectile,
        x - Math.sin(a) * r * offset,
        y + Math.cos(a) * r * offset,
        element,
        r * 0.6,
        projectile.damage * 0.38,
        accept,
      )
      if (this.status !== 'active' || this.finale) return
    }
  }

  private rocketBurst(
    projectile: Projectile,
    x: number,
    y: number,
    element: ElementId,
    radius: number,
    force: number,
    accept?: ReturnType<typeof sharedLimit>,
  ) {
    for (const urn of this.urns)
      if (urn.phase === this.phase && urn.brokenAt < 0 && Math.hypot(urn.x - x, urn.y - y) <= radius) this.breakUrn(urn)
    if (this.traps.length) this.strikeTraps(x, y, radius)
    this.emit('explosion', x, y, 0.25, radius, 0, 0, 'rocket', element)
    const contact = { rank: projectile.launchRank, primed: projectile.primed }
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      const dx = enemy.x - x
      const dy = enemy.y - y
      const distance = Math.hypot(dx, dy)
      if (distance > radius + enemy.radius || this.origin.blastBlocked?.(x, y, enemy.x, enemy.y)) continue
      const directionX = dx / Math.max(0.1, distance)
      const directionY = dy / Math.max(0.1, distance)
      const raw = force * limit(1 - distance * 0.2, 0.32, 1)
      const dealt = accept ? accept(enemy, raw) : raw
      if (dealt <= 0) continue
      enemy.knockX = directionX * 5.1
      enemy.knockY = directionY * 5.1
      this.hit(
        enemy,
        dealt,
        'rocket',
        element,
        directionX,
        directionY,
        distance < 1 ? 'core' : 'leg',
        'explosion',
        contact,
      )
    }
    this.sweepScenery?.(x, y, radius, 0, 0, -1, 3 * this.woodcraft)
  }

  /** Retreat cancels the encounter without granting kills or removing uncollected loot. */
  private updatePerimeter(): boolean {
    if (this.inCamp) {
      this.dodgeWindow = this.counterTimer = this.focusTicks = 0
      if (!this.awayFromHearth) return false
      this.awayFromHearth = false
      this.spawnTimer = 0
      this.stabTick = 0
      this.clearForms()
      this.shockSource = null
      this.burrow.clear()
      this.shafts.clear()
      for (let i = this.activeEnemies.length - 1; i >= 0; i--) this.releaseEnemy(this.activeEnemies[i])
      for (let i = this.activeProjectiles.length - 1; i >= 0; i--)
        this.releaseProjectile(i, this.activeProjectiles[i], true)
      return false
    }

    // The woodland is for gathering. Keep manual tools and the homecoming
    // cleanup, but never start a wave or feed expedition rewards here.
    this.awayFromHearth = true
    return true
  }

  private boundFieldEnemies() {
    for (const enemy of this.activeEnemies) {
      const radius = Math.hypot(enemy.x, enemy.y)
      const clamped = limit(radius, CLEAR_RADIUS + enemy.radius, FIELD_RADIUS - enemy.radius)
      if (radius === clamped) continue
      enemy.x = radius ? (enemy.x / radius) * clamped : clamped
      enemy.y = radius ? (enemy.y / radius) * clamped : 0
    }
  }

  private get fieldWaves() {
    if (!this.profileRun || !this.route || this.trainingOpening || this.trial) return
    const intro = !this.sounding && this.stage === 1 && !this.threat
    if (this.elapsed >= (intro ? OPENING_SECONDS : 30)) return this.waves
  }

  private updatePacing() {
    const timedPhase = this.endless
      ? Math.min(3, this.depth)
      : Math.min(3, Math.floor(this.elapsed / (this.duration / 3)) + 1)
    const runeCharged = this.objectives[0].complete
    const relayCharged = this.objectives[2].complete
    const objectivePhase = this.endless ? 1 : relayCharged && this.phase >= 2 ? 3 : runeCharged ? 2 : 1
    const phase = Math.max(this.phase, timedPhase, objectivePhase)
    if (!this.route && phase > this.phase) {
      this.phase = phase
      if (!this.endless)
        this.emit('phase', 0, 0, 0, phase, 0, 0, this.currentWeapon, 'physical', 'core', undefined, 'New sector')
    }
    if (this.endless && this.depth > this.reachedDepth) {
      // A new depth: a breath, a little health back, then a Warden rises.
      this.reachedDepth = this.depth
      this.lullUntil = this.elapsed + DEPTH_LULL
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 15)
      const p = this.player
      this.emit(
        'depth',
        p.x,
        p.y,
        0,
        this.depth,
        0,
        0,
        this.currentWeapon,
        'physical',
        'core',
        undefined,
        'Depth ' + this.depth,
      )
    }
    if (this.endless && this.wardenDepth < this.reachedDepth && this.elapsed >= this.lullUntil) {
      if (this.spawnEnemy('boss', 7)) this.wardenDepth = this.reachedDepth
    }
    const minute = this.tick / 3600
    if (this.endless && Number.isInteger(minute) && (CHECKPOINTS.has(minute) || minute > 10)) {
      this.securedLoot.essence += minute < 10 ? 2 : 3
      this.emit('checkpoint', this.player.x, this.player.y, 0, minute)
    }
    if (
      !this.bossSpawned &&
      !this.endless &&
      (this.route
        ? this.gatesCleared && (this.kills >= this.bossGoal || this.elapsed >= this.duration * 0.8)
        : this.elapsed >= this.duration * 0.8)
    ) {
      const warden = this.beginDuel('boss', 6.2)
      if (warden) {
        this.bossSpawned = true
        this.bossSince = this.elapsed
        if (!this.sounding && this.stage === HOST_STAGE && this.route) this.receive(warden)
      }
    }
    if (this.bossSpawned) return
    const nest = this.burrow
    if (nest.waiting && this.tick >= nest.due) {
      // The warning was a reservation for a regular solitary spawn. It
      // expires even if the pool is full or the terrain has changed.
      nest.due = 0
      if ((!this.openGround || this.openGround(nest.x, nest.y, .54)) && (this.origin.denizenReady?.('worm') ?? true) &&
          this.spawnEnemy('grunt', 4, undefined, undefined, 'burrow'))
        nest.wake(this.activeEnemies.at(-1)!, 'worm', this.tick)
    }
    this.spawnTimer -= STEP / (this.trial ? ALTAR.haste : 1)
    if (this.endless && this.elapsed < this.lullUntil) return
    if (this.spawnTimer > 0 || this.activeEnemies.length >= 180) return
    if (this.inTrainingOpening) {
      if (this.activeEnemies.length < 3) {
        this.spawnEnemy('grunt', this.tick === 1 ? 3.35 : 4.1)
        this.spawnTimer = 1.75
      }
      return
    }
    // No director in lessons, altar trials, side modes or the first 90 s
    // of an unranked Stonehenge run. Scripted entrances have priority.
    const waves = this.fieldWaves
    if (waves && (this.flies.lanes.length || !waves.read(this.activeEnemies, this.phase, this.threat))) {
      this.spawnTimer = .35
      return
    }
    const pressure = this.endless ? minute * 0.42 : (this.elapsed / this.duration) * 3.2
    const roll = this.random()
    let kind: EnemyKind = 'grunt'
    const hunting = this.huntDue()
    if (hunting) kind = 'ram'
    else if ((this.route || this.endless) && this.tick > 1000 && roll > 0.54 && roll < 0.64) kind = 'ram'
    else if ((this.route || this.endless) && this.tick > 1750 && roll > 0.32 && roll < 0.39) kind = 'seer'
    else if (this.expedition && this.tick > 540 && roll > 0.39 && roll < 0.54 &&
      (this.creatureReady?.('mothman', true) ?? true)) kind = 'wing'
    else if (this.tick > 240 && roll < Math.min(0.38, 0.18 + pressure * 0.045)) kind = 'shooter'
    else if (this.phase > 1 && roll > Math.max(0.66, 0.86 - pressure * 0.025)) kind = 'brute'
    if (this.profileRun && (this.route || this.endless) && this.elapsed >= this.nextBeast && this.unleash(waves)) {
      this.spawnTimer = 0.5 * BALANCE.spawnInterval
      return
    }
    waves?.advance()
    // Give the service pistol room to work. A busy unranked Stonehenge
    // approach admits a melee recruit instead of another crossfire.
    if (this.stoneCrossfire && !this.threat && !this.trainingOpening && !this.trial && !hunting &&
        (kind === 'ram' || kind === 'shooter' || kind === 'seer') && this.activeEnemies.length >= 3) kind = 'grunt'
    if (waves && !waves.available(kind)) kind = 'grunt'
    let leader: Enemy | undefined
    // Ease the opening in: about one foe a second at the start, full pressure after OPENING_SECONDS.
    const warm = Math.min(1, this.elapsed / Math.min(OPENING_SECONDS, this.duration * 0.3))
    const opening = warm * warm * (3 - 2 * warm)
    if (
      kind === 'grunt' &&
      this.profileRun &&
      (this.route || this.endless) &&
      this.tick >= this.nextPack &&
      this.activeEnemies.length <= 177
    ) {
      // Three small runners on one bearing replace a normal spawn.
      let bearing = this.random() * TWO_PI
      const rank = this.afterIndex === undefined ? undefined : voyageRank(this.afterIndex, this.phase, this.sounding?.course)
      if (rank) bearing = rankBearing(bearing, this.player.x, this.player.y, this.arenaRadius - 1.2)
      for (let i = 0; i < 3; i++) {
        const distance = i === 1 ? 6.7 : 7.3
        this.spawnEnemy('grunt', rank ? 6.7 + rankTrail(rank, i, 3) : distance,
          bearing + (rank ? rankAngle(rank, i, 3) : (i - 1) * .135))
      }
      this.nextPack = this.tick + 60 * 23
    } else {
      const type = nest.species(this.stage)
      const replace = kind === 'grunt' && this.route && !this.trainingOpening && type &&
        (this.stage !== 1 || this.phase > 1) &&
        nest.eligible(this.stage, this.tick) && (this.origin.denizenReady?.(type) ?? true)
      const distance = this.tick === 1 ? (this.route && this.stage > 2 ? 5.8 : 3.7) : 5 + this.random() * 4.5
      if (!(replace && type === 'worm' && nest.dive(this.player, this.tick, this.arenaRadius, this.openGround))) {
        if (this.spawnEnemy(kind, distance, undefined, undefined, replace && type !== 'worm' ? 'burrow' : undefined)) {
          const foe = this.activeEnemies.at(-1)!
          if (replace && type !== 'worm') nest.wake(foe, type, this.tick)
          else if (!replace && this.tick >= this.nextRaider) this.dressRaider(foe)
          if (!replace && !hunting) leader = foe
        }
      }
    }
    const reinforce = this.phase > 1 && pressure > 1 && roll > 0.6
    if (reinforce || (this.expedition && this.tick > 150 && roll < 0.48 * (0.3 + 0.7 * opening))
      || (leader && waves?.reinforce)) {
      const distance = reinforce ? 6.6 + this.random() * 3 : 7 + this.random() * 4
      if (leader && waves?.pairable) {
        const support = waves.escort(leader.kind)
        const reach = support === 'ram' ? 6.4 : support === 'brute' ? 5.3 : distance
        const bearing = waves.bearing(leader, this.player, reach, this.arenaRadius - 1.2, this.openGround)
        if (bearing !== undefined) this.spawnEnemy(support, reach, undefined, undefined, undefined, bearing)
      } else this.spawnEnemy('grunt', distance)
    }
    this.spawnTimer =
      (this.expedition
        ? Math.max(0.26, 0.81 - pressure * 0.124 - this.stage * 0.04)
        : Math.max(0.24, 1.12 - 0.15 * pressure - (this.stage - 1) * 0.09)) *
      // The later maps are thick with foes from the start, so their first minute gathers more slowly.
      (1 + (1.1 + (this.route ? 0.4 * Math.max(0, this.stage - 2) : 0)) * (1 - opening)) *
      (!this.sounding && this.route && this.stage === 1 ? (this.phase === 1 ? 1.39 : 1.28) : BALANCE.spawnInterval)
    if (waves) this.spawnTimer = Math.max(.26, this.spawnTimer * waves.interval)
  }

  /** A reward for playing into the boss’s actual recovery, never a timer
   * running separately from its attack. Leave authored finish thresholds intact. */
  private riposte(foe: Enemy) {
    const p = this.player
    if (foe === this.hostBody) {
      if (!this.host.answer()) return
      p.specialCooldown = Math.max(0, p.specialCooldown - 2)
      return p.specialCooldown ? 'Special · −2 s' : this.expedition && !this.specialTier ? 'Special cooldown clear' : 'Special ready'
    }
    if (!foe.warden?.answer(foe)) return
    if (this.stage === 1) {
      p.guard = Math.min(p.maxGuard, p.guard + 16)
      return p.guard === p.maxGuard ? 'Guard full' : 'Guard +16'
    }
    if (this.stage === 2) {
      this.charge = Math.min(12, this.charge + 2)
      return this.charge === 12 ? 'Fully charged' : 'Charge +2'
    }
    p.dashCooldown = 0
    return 'Dash ready'
  }

  /** What reaches a Warden. Far ahead of the pace of the duel each blow counts for less, so that nobody misses it. */
  private brace(warden: Enemy, blow: number) {
    if (warden === this.hostBody) return this.host.brace(warden, blow)
    if (!this.route) return blow
    const paced = 1 - (this.elapsed - this.bossSince) / WARDEN_PACE[this.stage - 1]!
    return ahead(blow, warden.health - warden.maxHealth * paced, 0.3)
  }

  private nextRaider = RAIDER_FIRST
  private raidersSeen = 0

  /** Only a successful solitary wave spawn is eligible. Keep its health, XP and hitbox. */
  private dressRaider(foe: Enemy) {
    if (!this.profileRun || !(this.route || this.endless) || this.trainingOpening || this.trial ||
        this.tick < this.nextRaider || foe.swarm || foe.breed || foe.temper || foe.denizen) return
    const role = raiderAt(foe.kind, this.tick, this.pathSeed, this.realm)
    if (!role) return
    const variant = RAIDERS[role]
    if (this.creatureReady && !this.creatureReady(variant.body, true)) return
    this.nextRaider = this.tick + RAIDER_GAP
    foe.raider = role
    foe.breed = variant.body
    foe.guise = undefined
    foe.bulk = variant.size

    const bit = role === 'fencer' ? 1 : 2
    if (this.raidersSeen & bit) return
    const cue = this.emit('warning', foe.x, foe.y, 1, 1, 0, 0, 'enemy', 'physical', 'core', foe.kind, variant.name)
    if (cue) {
      cue.breed = variant.body
      cue.source = role
      this.raidersSeen |= bit
    }
  }

  /** The bestiary keeps its own clock and its own random stream, so it never reorders the rest of a run. */
  private unleash(waves?: WaveDirector) {
    const stage = this.realm
    const time = this.elapsed
    const late = Math.min(1, time / 360)
    let heavy = 0,
      living = 0,
      crowned = false
    for (const e of this.activeEnemies) {
      if (!e.breed || e.raider) continue
      living++
      if (SPECIES[e.breed].health > 90) heavy++
      if (e.breed === 'king') crowned = true
    }
    if (living >= 10 + 26 * late) return false
    const roll = this.wild()
    let breed = nextBreed(time, stage, this.met, roll)
    const royal = time >= this.nextKing && !crowned && !this.bossSpawned
    if (royal) breed = 'king'
    else if (breed && heavy >= 3 + 6 * late && SPECIES[breed].health > 90) breed = 'bones'
    if (!breed) return false
    if (this.creatureReady && !this.creatureReady(breed)) {
      // One stalled debut must not block every other species. Keep the same
      // roll and the overdue debut, and only consider already-loaded breeds.
      const ready = this.creatureReady
      breed = nextBreed(time, stage, this.met, roll, b =>
        (heavy < 3 + 6 * late || SPECIES[b].health <= 90) && ready(b, true))
      if (!breed) {
        this.nextBeast = time + 0.75
        return false
      }
    }
    const species = SPECIES[breed]
    const pack = Math.min(waves?.available(species.kind) ?? Infinity,
      species.pack + (species.pack > 1 ? Math.floor(late * 2.4) : 0))
    if (!pack) return false
    let bearing = this.wild() * TWO_PI
    // Bring the Cantor in beside an existing congregation, never an extra wave.
    if (breed === 'cantor' && this.route) {
      const escort = this.activeEnemies.find((e) => {
        if (!cultist(e)) return false
        const distance = Math.hypot(e.x - this.player.x, e.y - this.player.y)
        return distance >= 3 && distance <= 12
      })
      if (escort) bearing = Math.atan2(escort.y - this.player.y, escort.x - this.player.x) + 0.26
    }
    const first = !((this.met >> BREEDS.indexOf(breed)) & 1)
    let arrived: Enemy | undefined
    const rank = this.afterIndex === undefined || pack < 2 ? undefined : voyageRank(this.afterIndex, this.phase, this.sounding?.course)
    if (rank) bearing = rankBearing(bearing, this.player.x, this.player.y, this.arenaRadius - 1.2)
    for (let i = 0; i < pack; i++) {
      const spread = rank ? rankAngle(rank, i, pack) : (i - (pack - 1) / 2) * 0.17
      const distance = 7.4 + (rank ? rankTrail(rank, i, pack) : (i % 2) * 0.9) + this.wild() * 0.8
      if (this.spawnEnemy(species.kind, distance, bearing + spread, breed))
        arrived = this.activeEnemies[this.activeEnemies.length - 1]
    }
    if (!arrived) return false
    if (breed === 'king') this.nextKing = time + 120
    this.met |= 1 << BREEDS.indexOf(breed)
    if (first || breed === 'king') {
      const event = this.emit(
        'warning',
        arrived.x,
        arrived.y,
        1,
        1,
        0,
        0,
        'enemy',
        'physical',
        'core',
        species.kind,
        species.name,
      )
      if (event) event.breed = breed
    }
    // Heavier arrivals buy a longer pause.
    const cost = Math.min(2.6, (species.health * pack) / 110)
    this.nextBeast = time + (4.1 - 1.5 * late - 0.2 * stage) * (0.55 + 0.45 * cost) * (this.bossSpawned ? 1.5 : 1)
    return true
  }

  private updateRift() {
    const p = this.player
    // The host does not share his floor.
    if (!this.rift && this.tick >= this.nextRift && !this.host.here) {
      const lookahead = 0.81
      const x = p.x + this.moveVX * lookahead,
        y = p.y + this.moveVY * lookahead
      const scale = Math.min(1, (this.arenaRadius - 0.9) / Math.max(0.1, Math.hypot(x, y)))
      this.rift = { x: x * scale, y: y * scale, ticks: 52, radius: this.bossSpawned ? 2.75 : 2.24 }
      const event = this.emit('warning', this.rift.x, this.rift.y, 0, this.rift.radius)
      if (event) event.source = 'rift'
    }
    const r = this.rift
    if (!r || --r.ticks > 0) return
    this.rift = null
    this.nextRift = this.tick + (this.bossSpawned ? 330 : 605 - this.phase * 61)
    this.emit('rupture', r.x, r.y, 0.16, r.radius, 0, 0, 'enemy', 'fire')
    if (Math.hypot(p.x - r.x, p.y - r.y) < r.radius) {
      this.hurt(14 + this.phase * 3, false, 'rift', p.x - r.x, p.y - r.y)
    }
    if (this.phase > 1) {
      const rays = this.bossSpawned ? 12 : 8
      for (let i = 0; i < rays; i++) {
        const a = (i * TWO_PI) / rays + this.elapsed
        this.spawnProjectile(r.x, r.y, 0.38, Math.cos(a), Math.sin(a), 5.5, 8, false, 'enemy', 'fire', 0.14, 1.9, 1)
      }
    }
  }

  /** A closed practice field. It has no route, drops or save callbacks. The three
   * targets use regular damage rules so an echo can really land on the others.
   * Their wooden bodies and motion are drawn by the workshop, never as enemies. */
  static masteryLane(id: WeaponId, book: Disciplines | undefined, rank: number, paired: boolean, metres: number, kit?: CombatOptions, seed = 927) {
    // Whitelist equipment and standing bonuses. Never borrow saves, prestige
    // callbacks, active companions, map triggers, extra weapons or spells.
    const stats = kit && Object.fromEntries(([
      'stations','skills','bodyGems','stones','patterns','shotChoke','bonuses','weaponElements','bladeElement',
      'weaponAmmo','ammo','prestige','locks','splitAim','reverse','tuning','plummet','band','needle','afterice',
      'programs','outfit','implants','area','affliction','haste','attackSpeed','damageMultiplier','movement',
      'maxHealth','temperHealth','resonance','profileLevel','veteranControls',
    ] as const satisfies readonly (keyof CombatOptions)[]).filter(k => kit[k] !== undefined).map(k => [k,kit[k]]))
    const sim = new CombatSim({
      profileLevel: 5, skills: ['keen'], ...stats, expedition: true, seed, disciplines: book,
      starter: id, unlockedManuals: [id],
    }, forgeTrial)
    sim.spawnTimer = sim.nextRift = Infinity
    sim.chests.length = sim.caches.length = sim.urns.length = 0
    sim.equip(id)
    sim.cardLevels[id] = rank
    // A linked weapon should read the partner rank. Its own automatic attacks
    // stay idle so damage from them is never credited to the manual.
    if (paired) sim.cardLevels[schools[id].partner] = rank === 8 ? 8 : 1
    Object.assign(sim.player, { x: -metres/2, y: 0, aimX: 1, aimY: 0 })
    sim.charge = 8
    const targets = [0, -1, 1].map(side => {
      const x = metres/2 + Math.abs(side) * .91, y = side * (id === 'foldbow' ? .82 : 1.41)
      sim.spawnEnemy('grunt', x, y)
      const target = sim.activeEnemies.at(-1)!
      Object.assign(target, { x, y, z: 0, health: 1e6, maxHealth: 1e6, stun: 60, held: 60, attackTimer: 60,
        breed: undefined, guise: undefined })
      return target
    })
    return {
      sim, targets,
      // Calibration is only exposed by this isolated lane. Respect the same
      // weapon timers and chamber contents that the live controller reads.
      rate: () => sim.manualRate(id),
      reload: () => sim.magazineTime(id),
      lastRound() {
        sim.magazines[id] = 1
        sim.syncWeapon()
      },
    }
  }

  /** Isolated firing lane. Enter through the same empty-magazine handoff as a live run. */
  static firingLane(
    weapon: WeaponId,
    seed: number,
    dry: boolean,
    gear: Pick<CombatOptions, 'patterns' | 'bonuses' | 'shotChoke' | 'stations' | 'stones'>,
  ) {
    const source = weapon === 'pistol' ? 'smg' : 'pistol'
    const sim = new CombatSim({
      ...gear,
      seed,
      profileLevel: 1,
      primary: dry ? source : weapon,
      loadout: [source, weapon],
      skills: ['carousel'],
    })
    sim.spawnTimer = sim.nextRift = Infinity
    sim.chests.length = sim.caches.length = 0
    for (const goal of sim.objectives) goal.x = 100
    Object.assign(sim.player, { x: 0, y: 0, aimX: 1, aimY: 0 })
    if (dry) {
      sim.magazines[source] = 0
      sim.syncWeapon()
      sim.cycleGuns()
    }
    const targets = [3, 5.5, 8].map((x) => {
      sim.spawnEnemy('grunt', x, 0)
      const target = sim.activeEnemies.at(-1)!
      Object.assign(target, { x, y: 0, z: 0, health: 10000, maxHealth: 10000, held: 20, attackTimer: 20 })
      return target
    })
    const input = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: false }
    const step = (shot: number) => {
      // Additional impacts consume random numbers. Pair each trigger pull independently
      // so an exit wound cannot change the scatter of the next volley.
      input.attack = shot < 3
      if (input.attack && sim.attackTimer <= STEP + 1e-9)
        sim.randomState = (seed + Math.imul(shot, 0x9e3779b9)) >>> 0 || 1
      for (const dummy of targets) dummy.knockX = dummy.knockY = 0
      sim.step(input)
    }
    return { sim, targets, step }
  }

  /** One isolated attack on a fixed line, with no route, camp or progression attached. */
  static guardLesson(move: LessonAttack, mirror = false) {
    const sim = new CombatSim({
      // A parry drill measures the attack alone. A sandbox aura at tick 46
      // could take a leg during the charge and change the parry window.
      autoPowers: { aura: 0 },
      seed: 104, primary: 'katana', maxHealth: 500, skills: mirror ? ['block', 'mirror'] : ['block'],
    })
    sim.spawnTimer = Infinity
    sim.nextRift = Infinity
    sim.chests.length = sim.caches.length = 0
    for (const goal of sim.objectives) goal.x = 100
    const p = sim.player
    p.aimX = 1
    p.aimY = p.y = p.invulnerable = 0
    if (move.type === 'projectile') {
      const distance = Math.min(5.5, move.speed * 0.72 + p.radius + move.radius)
      p.x = -distance * 0.5
      sim.spawnProjectile(
        -p.x,
        0,
        move.z,
        -1,
        0,
        move.speed,
        move.damage,
        false,
        'enemy',
        move.element,
        move.radius,
        4,
        1,
      )
      return sim
    }
    const breed = move.type === 'strike' ? move.breed : undefined
    const strike = move.type === 'strike' && SPECIES[move.breed].strikes[move.strike]
    const kind = breed ? SPECIES[breed].kind : move.type === 'melee' ? move.kind : move.type === 'dive' ? 'wing' : 'ram'
    const distance = strike
      ? strike.shape === 'disc'
        ? strike.reach
        : strike.shape === 'leap'
          ? Math.min(5, strike.range, strike.reach)
          : Math.min(strike.reach * 0.85, 2.1)
      : move.type === 'dive'
        ? 5.2
        : move.type === 'charge'
          ? 4.8
          : move.type === 'swipe'
            ? 1.65
            : kind === 'brute'
              ? 1.38
              : 0.93
    p.x = -distance * 0.5
    sim.spawnEnemy(kind, distance, 0, breed)
    const e = sim.activeEnemies[0]!
    e.hunter = move.type === 'swipe' || (move.type === 'charge' && move.hunter)
    if (e.hunter) sim.hunter = e
    e.swarm = move.type === 'melee' && !!move.swarm
    e.radius = breed ? SPECIES[breed].radius : e.swarm ? 0.32 : ENEMIES[kind].radius
    e.guise = move.type === 'dive' ? 'mothman'
      : move.type === 'melee' && move.kind === 'grunt' ? move.guise ?? guiseOf('grunt', !!e.swarm, sim.realm, 0)
      : 'guise' in move ? move.guise : undefined
    e.shrike = move.type === 'dive'
    e.swiping = move.type === 'swipe'
    if (move.type === 'swipe') e.rakeStyle = move.style
    e.chargeX = e.strikeX = -1
    if (move.type === 'melee' && move.kind === 'grunt' && !move.opening) beginCut(e, -1, 0, 1)
    e.warningDuration = e.telegraph = describeAttack(move).warning
    e.attackTimer = 4
    if (move.type === 'strike' && strike) {
      e.strike = move.strike
      e.strikeReach = strike.reach
    }
    return sim
  }

  private spawnEnemy(kind: EnemyKind, distance: number, packAngle?: number, breed?: Breed,
    form?: 'single' | 'sweep' | 'scarab' | 'burrow' | 'ring', escortBearing?: number) {
    if (this.inDuel) return false
    const id = this.enemyFree.at(-1)
    if (id === undefined) return false
    const enemy = this.enemies[id]
    if (!enemy) return false
    // Reserve only after resolving a drawable body. A postponed spawn consumes
    // neither a generation nor a random roll and cannot enter combat invisibly.
    const runner = !breed && kind === 'grunt' && packAngle !== undefined && form !== 'single'
    let guise: Breed | undefined
    if (breed) {
      if (this.creatureReady && !this.creatureReady(breed)) return false
    } else if (kind === 'boss') {
      guise = wardenRite(this.realm, this.afterIndex).body
      if (this.creatureReady && !this.creatureReady(guise)) return false
    } else if (!form || form === 'single') {
      const turn = id * 131 + (enemy.generation + 1) * 7
      guise = this.dressUp(kind, runner, turn)
      // Preserve the original request queue. Only a fully loaded local can
      // exchange places with an ordinary recruit. Never unblock a stalled slot.
      if (guise && this.afterIndex !== undefined && !form && packAngle === undefined) {
        const local = voyageBody(voyageWatch(this.afterIndex, this.phase), kind, turn ^ this.tick)
        if (local && local !== guise && (!this.creatureReady || this.creatureReady(local, true))) guise = local
      }
      // These two roles have their own always-resident eight-legged bodies.
      if (!guise && kind !== 'ram' && kind !== 'brute') return false
    }
    this.enemyFree.pop()
    // A full-size escort keeps the local cast, sentry rules and health.
    // packAngle is reserved for the small, fast runners.
    let angle = packAngle ?? this.random() * TWO_PI
    if (escortBearing !== undefined && !(this.sounding?.course && kind === 'grunt')) angle = escortBearing
    if (this.sounding && kind === 'grunt' && !form && !breed && !runner)
      angle = this.sounding.sentry(angle)
    let x = this.player.x + Math.cos(angle) * distance
    let y = this.player.y + Math.sin(angle) * distance
    if (this.pursuit) {
      x = this.player.x + (this.activeEnemies.length % 2 ? -1 : 1) * 1.5
      y = this.player.y + (this.tick === 1 && this.activeEnemies.length === 2 ? -distance : distance)
    }
    let radius = Math.hypot(x, y)
    const rim = this.arenaRadius - 1.2
    if (radius > rim && this.route && kind !== 'boss' && (!form || form === 'single')) {
      // Projecting an outward wave onto the rim can put a runner on top
      // of Liv. Reflect its bearing into the playable arc at the original
      // distance. Preserve pack order and don't consume another random roll.
      const { x: px, y: py } = this.player
      const r = Math.hypot(px, py)
      if (distance > 0 && r > 0 && Math.abs(r - distance) <= rim) {
        const half = Math.acos(limit((r*r + distance*distance - rim*rim) / (2*r*distance), -1, 1))
        const along = Math.atan2(py, px)
        const offset = Math.atan2(Math.sin(angle - along), Math.cos(angle - along))
        const inward = along + Math.PI - offset * Math.min(1, half / (Math.PI - half))
        x = px + Math.cos(inward) * distance
        y = py + Math.sin(inward) * distance
        radius = Math.hypot(x, y)
      }
    }
    if (this.perimeter && (radius < CLEAR_RADIUS + 1.2 || radius > FIELD_RADIUS - 1.2)) {
      // Move around the ring instead of clipping the spawn onto a player near either boundary.
      const ring = limit(Math.hypot(this.player.x, this.player.y), CLEAR_RADIUS + 1.2, FIELD_RADIUS - 1.2)
      const bearing = Math.atan2(this.player.y, this.player.x) + (angle < Math.PI ? 1 : -1) * (distance / ring)
      x = Math.cos(bearing) * ring
      y = Math.sin(bearing) * ring
    }
    const scale = this.perimeter ? 1 : Math.min(1, rim / Math.max(0.01, radius))
    const species = breed && SPECIES[breed]
    const spec = species ?? ENEMIES[kind]
    const pressure = this.endless ? endlessThreat(this.elapsed, ENDLESS_TOUGHENS) : 1 + (this.phase - 1) * 0.22
    enemy.active = true
    enemy.generation += 1
    this.iceNeedles.delete(enemy.id)
    enemy.bridgeUntil = 0
    enemy.x = x * scale
    enemy.y = y * scale
    enemy.z = kind === 'wing' && !breed ? 1 : 0
    enemy.breed = breed
    enemy.raider = enemy.needles = undefined
    enemy.strike = undefined
    enemy.strikeTime = enemy.strikeX = enemy.strikeY = enemy.strikeReach = 0
    enemy.cutAngle = 0
    enemy.practiceDummy = false
    enemy.missingLegs = 0
    enemy.stagger = enemy.lostArm = enemy.lostLeg = 0
    enemy.wardUntil = enemy.wardLoad = 0
    enemy.crippled = 0
    enemy.swarm = !breed && packAngle !== undefined && kind === 'grunt'
    enemy.radius = enemy.swarm ? 0.32 : spec.radius
    enemy.maxHealth = Math.round(
      (!this.sounding && this.route && this.stage === 1 && this.profileRun && !breed && kind === 'grunt' ? 47 : spec.health) *
        pressure *
        (1 + 0.55 * (this.stage - 1)) *
        threatHealth(this.threat) *
        ((this.profileRun || this.pursuit) && kind !== 'boss' ? BALANCE.fieldHealth : BALANCE.foeHealth) *
        (kind === 'boss' && this.route
          ? BALANCE.bossHealth * BALANCE.wardens[this.stage - 1]!
          : kind === 'boss' && this.endless
            ? DEPTH_WARDEN
            : 1),
    )
    if (enemy.swarm) enemy.maxHealth = Math.ceil(enemy.maxHealth * SWARM_HEALTH)
    enemy.shrike =
      guise === 'mothman' && this.profileRun && (this.route || this.endless) && this.tick >= this.nextDive
    enemy.grazed = false
    if (enemy.shrike) {
      this.nextDive = this.tick + 60 * (20 - 2 * this.stage)
      enemy.maxHealth = Math.round(enemy.maxHealth * 1.55)
    }
    enemy.hunter = !breed && kind === 'ram' && this.huntDue()
    enemy.swiping = false
    enemy.rakeStyle = -1
    enemy.followThrough = enemy.torn = 0
    enemy.limping = false
    enemy.returnPounce = false
    if (enemy.hunter) {
      this.hunter = enemy
      this.nextHunt = this.tick + 60 * 75
      enemy.maxHealth = Math.round(enemy.maxHealth * 2.35)
      this.emit('warning', enemy.x, enemy.y, 1, 1, 0, 0, 'enemy', 'physical', 'core', 'ram', 'Skinwalker')
    }
    // One-hand mode changes targeting only. Shared health keeps upgrade milestones consistent.
    enemy.health = enemy.maxHealth
    enemy.kind = kind
    enemy.flash = 0
    enemy.volley = undefined
    enemy.volleyIndex = 0
    enemy.warden = kind === 'boss' && this.route && (this.stage < HOST_STAGE || this.sounding) ? new Warden(this.stage, this.afterIndex) : undefined
    enemy.warden?.enter(enemy, this.player, this.arenaRadius, distance, angle, this.openGround)
    enemy.secondPhase = false
    enemy.chargeTime = enemy.chargeX = enemy.chargeY = 0
    enemy.warningDuration = enemy.telegraph = 0
    // Ranked escorts arrive prepared, never at the expense of wind-up
    // time or the shared volley lock. The 250 ms minimum also stays intact.
    const ready = escortBearing === undefined ? 1 : 1 - .5 * this.threat / THREAT_MAX
    enemy.attackTimer = 0.25 + this.random() * 0.72 * ready
    enemy.liftSpeed = 0
    enemy.knockX = 0
    enemy.knockY = 0
    enemy.statusTime = 0
    enemy.statusWeapon = enemy.statusPower = enemy.statusSource = undefined
    enemy.statusElement = 'physical'
    enemy.chill = 0
    enemy.held = 0
    enemy.nails = enemy.rung = enemy.slowed = enemy.gustUntil = enemy.crossUntil = 0
    enemy.wound = 0
    enemy.woundWeapon = enemy.woundPower = enemy.woundShares = undefined
    enemy.tracks?.clear()
    enemy.tissue?.reset()
    enemy.wetUntil = enemy.hexUntil = enemy.curseUntil = enemy.curseBonus = 0
    enemy.bleeding = enemy.bleedWeapon = enemy.bleedPower = undefined
    enemy.armCut = enemy.legCut = enemy.crownCut = 1
    enemy.legSide = 0
    enemy.armSide = 0
    enemy.denizen = undefined
    enemy.reaped = enemy.gilded = enemy.bug = enemy.gesture = undefined
    enemy.gored = 0
    enemy.temper = undefined
    enemy.bulk = 1
    enemy.guise = guise
    if (kind === 'boss') {
      const rite = wardenRite(this.realm, this.afterIndex)
      enemy.bulk = rite.height / SPECIES[rite.body].height
    }
    this.activeEnemies.push(enemy)
    return true
  }

  /** Pick once, before the first frame. Branches, death events and rendering
   * all see the same member of this chapter's cast for the entire encounter. */
  private dressUp(kind: EnemyKind, runner: boolean, turn: number) {
    const preferred = guiseOf(kind, runner, this.realm, turn)
    if (!preferred || !this.creatureReady || this.creatureReady(preferred)) return preferred
    for (const other of guises(kind, runner, this.realm))
      if (other !== preferred && this.creatureReady(other)) return other
    if (kind === 'grunt')
      for (const other of guises(kind, !runner, this.realm)) if (this.creatureReady(other)) return other
  }

  /** The map whose creatures walk here. Endless goes through them all as it sinks. */
  get realm() {
    return this.endless ? Math.min(STAGES, this.depth) : this.stage
  }

  // One shell for the full second, including lingering effects. A burn or
  // wound cannot bypass the shell by splitting its damage into small ticks.
  private ringDamage(enemy: Enemy, amount: number) {
    if (this.tick >= enemy.wardUntil) {
      enemy.wardLoad = 0
      enemy.wardUntil = this.tick + 60
    }
    const prior = enemy.wardLoad
    // A clean return opens a 1.2 s counter. Apply it inside the same shell
    // budget so scatter, burns and bleeds still share the damage ceiling.
    enemy.wardLoad += amount * (this.guardian?.guardBroken ? 1.4 : 1) / enemy.maxHealth
    return (temper(enemy.wardLoad, 0.039, 65) - temper(prior, 0.039, 65)) * enemy.maxHealth
  }

  // The slow wound decays as one pool. Relative shares stay constant between
  // hits. Only a second source needs storage and no work is added per tick.
  private addWound(enemy: Enemy, amount: number, weapon: WeaponId | 'enemy', power?: PowerEffectId) {
    if (!(amount > 0)) return
    const prior = enemy.wound ?? 0
    const total = enemy.wound = prior + amount
    if (!prior || !enemy.woundWeapon) {
      enemy.woundWeapon = weapon
      enemy.woundPower = power
      enemy.woundShares = undefined
      return
    }
    const matches = (w: WeaponId | 'enemy', p?: PowerEffectId) => power ? p === power : !p && w === weapon
    if (!enemy.woundShares && matches(enemy.woundWeapon, enemy.woundPower)) return
    const owners = enemy.woundShares ??= [{weapon:enemy.woundWeapon, power:enemy.woundPower, share:1}]
    let best = owners[0], found = false
    for (const owner of owners) {
      owner.share *= prior / total
      if (matches(owner.weapon, owner.power)) {
        owner.share += amount / total
        found = true
      }
      if (owner.share > best.share) best = owner
    }
    if (!found) {
      const owner = { weapon, power, share:amount / total }
      owners.push(owner)
      if (owner.share > best.share) best = owner
    }
    enemy.woundWeapon = best.weapon
    enemy.woundPower = best.power
  }

  private lingeringDamage(enemy: Enemy, amount: number, duel?: RingDuel) {
    if (!duel) {
      enemy.health -= enemy.kind === 'boss' ? this.brace(enemy, amount) : amount
      return false
    }
    enemy.health -= this.ringDamage(enemy, amount)
    duel.check(this.player)
    return duel.finishing
  }

  private updateEnemies() {
    const player = this.player
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      // RingDuel owns movement, attack timing and the flash clock. It
      // still needs the same status clocks and damage as the other foes.
      const duel = this.guardian?.foe === enemy ? this.guardian : undefined
      if (duel?.cinematic) continue
      enemy.statusTime = Math.max(0, enemy.statusTime - STEP)
      enemy.chill = Math.max(0, enemy.chill - STEP)
      if (enemy.statusTime > 0 && (enemy.statusElement === 'fire' || enemy.statusElement === 'poison')) {
        const rate = enemy.statusElement === 'fire'
          ? 12 * (1 + 0.06 * this.pathRank('linger', 'p4'))
          : 8 * (1 + 0.07 * this.pathRank('linger', 'p5'))
        const burnt = STEP * rate * this.damageScale * this.affliction
        if (this.lingeringDamage(enemy, burnt, duel)) return
        if (enemy.kind === 'boss')
          this.openFinale(
            enemy,
            enemy.statusWeapon ?? this.currentWeapon,
            enemy.statusElement,
            'core',
            0,
            0,
            enemy.statusPower,
            enemy.statusSource,
          )
        if (this.finale) return
        if (enemy.health <= 0) {
          this.kill(
            enemy,
            enemy.statusWeapon ?? this.currentWeapon,
            enemy.statusElement,
            0,
            0,
            'core',
            enemy.statusPower,
            { lingering: enemy.statusSource },
          )
          continue
        }
      }
      if (enemy.bleeding?.remaining) {
        const lost = drainBleed(enemy)
        if (this.lingeringDamage(enemy, lost, duel)) return
        const weapon = enemy.bleedWeapon ?? this.currentWeapon
        if (enemy.kind === 'boss') this.openFinale(enemy, weapon, 'physical', 'core', 0, 0, enemy.bleedPower, 'bleed')
        if (this.finale) return
        if (enemy.health <= 0) {
          this.kill(enemy, weapon, 'physical', 0, 0, 'core', enemy.bleedPower, 'bleed')
          continue
        }
      }
      if (enemy.wound) {
        const lost = Math.min(enemy.wound, STEP * (2 + 0.9 * enemy.wound))
        enemy.wound -= lost
        if (this.lingeringDamage(enemy, lost, duel)) return
        if (enemy.kind === 'boss')
          this.openFinale(enemy, enemy.woundWeapon ?? this.currentWeapon, 'physical', 'core', 0, 0, enemy.woundPower, 'bleed')
        if (this.finale) return
        if (enemy.health <= 0) {
          this.kill(enemy, enemy.woundWeapon ?? this.currentWeapon, 'physical', 0, 0, 'core', enemy.woundPower, 'bleed')
          continue
        }
      }
      if (duel) continue
      const spec = ENEMIES[enemy.kind]
      enemy.flash = Math.max(0, enemy.flash - STEP)
      enemy.attackTimer = Math.max(0, enemy.attackTimer - STEP)
      if (enemy.warden?.planted(enemy)) enemy.knockX = enemy.knockY = 0
      enemy.x += enemy.knockX * STEP
      enemy.y += enemy.knockY * STEP
      if (this.impale(enemy)) continue
      enemy.knockX *= 0.9
      enemy.knockY *= 0.9
      if (enemy.held > 0) {
        if (enemy.denizen && this.burrow.strike) {
          this.burrow.strike = 0
          if (enemy.denizen === 'worm') enemy.z = this.burrow.jump = 0
        }
        enemy.held = Math.max(0, enemy.held - STEP)
        continue
      }
      if (enemy.gilded) {
        this.flit(enemy)
        continue
      }
      if (enemy.warden) {
        const acted = enemy.warden.step(enemy, player, this.tick, this.drag(enemy), this.rift, this.objectives[2])
        enemy.warden.separate(enemy, player, this.arenaRadius, this.dashTimer > 0)
        if (acted) continue
      }
      if (enemy === this.hostBody && this.host.here) {
        this.host.step(enemy, this.hall)
        continue
      }
      if (enemy.denizen) {
        const hunt = this.burrow
        if (hunt.step(enemy, player, this.drag(enemy), this.arenaRadius, this.openGround) &&
            !this.origin.blastBlocked?.(enemy.x, enemy.y, player.x, player.y)) {
          const vx = Math.sin(hunt.bearing), vy = Math.cos(hunt.bearing)
          const guard = this.facing(-vx, -vy)
          if (guard && this.parryTimer > 0 && player.invulnerable <= 0) {
            this.parry(spec.damage)
            this.hit(enemy, 15 * this.damageScale, this.currentWeapon, 'physical', -vx, -vy, 'core', 'counter')
          } else if (enemy.denizen === 'worm' && !guard && player.invulnerable <= 0 &&
              !this.inDuel && !this.inCamp && this.status === 'active') {
            enemy.knockX = enemy.knockY = enemy.z = 0
            hunt.grip.begin(hunt.bearing + Math.PI, hunt.high)
            return
          } else this.hurt(spec.damage * (1 + .15 * (this.stage - 1)), guard, denizens[enemy.denizen].name, vx, vy, enemy)
        }
        continue
      }
      if (enemy.bug) {
        this.flies.fly(enemy, this.hive)
        continue
      }
      if (
        this.tick < this.lureUntil &&
        (enemy.kind === 'grunt' || enemy.kind === 'shooter' || enemy.kind === 'ram') &&
        !enemy.temper &&
        !enemy.telegraph &&
        !enemy.strike
      ) {
        const dx = this.lureX - enemy.x,
          dy = this.lureY - enemy.y
        const d2 = dx * dx + dy * dy
        if (d2 < 36) {
          const d = Math.sqrt(d2)
          const u = Math.min(Math.max(0, d - 0.6), STEP * 2.35) / (d || 1)
          enemy.x += dx * u
          enemy.y += dy * u
          continue
        }
      }
      if (enemy.breed) {
        this.stalk(enemy, fieldSpec(enemy.breed, enemy.raider))
        continue
      }
      if (enemy.kind === 'seer') {
        enemy.z = 0.6 + Math.sin(this.elapsed * 3 + enemy.id) * 0.2
        if (!this.stoneCrossfire || !enemy.telegraph) {
          const a = Math.atan2(enemy.y - player.y, enemy.x - player.x)
          enemy.x -= Math.sin(a) * STEP * 1.1
          enemy.y += Math.cos(a) * STEP * 1.1
        }
      } else if (enemy.kind === 'wing' && enemy.crippled) {
        // One wing gone: it spirals down, then runs at the hero on foot.
        if (enemy.z > 0 || enemy.liftSpeed > 0) {
          enemy.z = Math.max(0, enemy.z + enemy.liftSpeed * STEP)
          enemy.liftSpeed -= 11 * STEP
          if (enemy.z === 0) enemy.liftSpeed = 0
          if (enemy.z > 0.05) continue
        }
      } else if (enemy.shrike) {
        this.flyShrike(enemy)
        continue
      } else if (enemy.kind === 'wing') {
        enemy.z = 1.05 + Math.sin(this.elapsed * 4 + enemy.id) * 0.28
        const heading = Math.atan2(enemy.y - player.y, enemy.x - player.x)
        const drift = enemy.id % 2 === 0 ? 1.7 : -1.7
        enemy.x -= Math.sin(heading) * drift * STEP
        enemy.y += Math.cos(heading) * drift * STEP
      } else if (enemy.z > 0 || enemy.liftSpeed > 0) {
        enemy.z = Math.max(0, enemy.z + enemy.liftSpeed * STEP)
        enemy.liftSpeed -= 17 * STEP
        if (enemy.z === 0) enemy.liftSpeed = 0
        if (enemy.z > 0.1) continue
      }
      const dx = player.x - enemy.x
      const dy = player.y - enemy.y
      const distance = Math.hypot(dx, dy)
      const directionX = dx / Math.max(distance, 0.001)
      const directionY = dy / Math.max(distance, 0.001)
      if (enemy.hunter && enemy.followThrough) {
        enemy.followThrough = Math.max(0, enemy.followThrough - STEP)
        continue
      }
      if (enemy.kind === 'ram' && enemy.chargeTime) {
        const dt = Math.min(enemy.chargeTime, STEP)
        enemy.chargeTime -= dt
        const vx = enemy.chargeX ?? 0,
          vy = enemy.chargeY ?? 0
        const travel = dt * 16 * legSpeed(enemy.missingLegs)
        enemy.x += vx * travel
        enemy.y += vy * travel
        if (this.passage?.archive && this.stage === 1) {
          const index = seals.findIndex(
            (s, i) => this.passage!.wax[i] && Math.hypot(enemy.x - s.x, enemy.y - s.y) < 1.1,
          )
          if (index >= 0) {
            this.passage.wax[index] = false
            enemy.chargeTime = 0
            this.emit('explosion', enemy.x, enemy.y, 0.4, 1)
          }
        }
        if (distance < enemy.radius + player.radius + 0.18) {
          if (this.parryTimer > 0 && this.facing(-vx, -vy)) {
            this.parry(spec.damage)
            if (enemy.hunter) enemy.returnPounce = false
            enemy.knockX = -vx * 13
            enemy.knockY = -vy * 13
          } else {
            this.hurt(spec.damage, this.facing(-vx, -vy), undefined, vx, vy, enemy)
          }
          enemy.chargeTime = 0
        }
        // A missed pounce leaves a second, clearly telegraphed return lane.
        if (enemy.hunter && !enemy.chargeTime && enemy.returnPounce && distance > 1) {
          enemy.chargeX = directionX
          enemy.chargeY = directionY
          enemy.warningDuration = enemy.telegraph = 0.48
          enemy.returnPounce = false
        }
        continue
      }
      const ranged =
        enemy.kind === 'seer' ||
        (enemy.kind === 'wing' && !enemy.crippled) ||
        enemy.kind === 'shooter' ||
        enemy.kind === 'boss'
      const trainingGrunt = this.inTrainingOpening && enemy.kind === 'grunt'
      const reach = enemy.radius + player.radius + (enemy.kind === 'brute' ? 0.55 : 0.32)
      if (enemy.telegraph > 0) {
        enemy.telegraph = Math.max(0, enemy.telegraph - STEP)
        if (enemy.telegraph > 0) continue
        if (enemy.hunter && enemy.swiping) {
          const x = enemy.chargeX ?? 0,
            y = enemy.chargeY ?? 1
          enemy.swiping = false
          enemy.followThrough = claw.recovery
          const heavy = enemy.rakeStyle === 2
          enemy.attackTimer = heavy ? 1.85 : enemy.rakeStyle === 1 ? 1.15 : 1.38
          this.emit('attack', enemy.x, enemy.y, 1, 1, x, y, 'enemy', 'physical', 'core', 'ram',
            heavy ? 'Maul' : enemy.rakeStyle === 1 ? 'Backhand' : 'Rake')
          if (inClaw(dx, dy, x, y)) {
            const defended = this.facing(-x, -y)
            if (defended && this.parryTimer > 0) {
              this.parry(spec.damage)
              enemy.knockX = -x * 11
              enemy.knockY = -y * 11
              enemy.followThrough = 0.76
            } else {
              this.hurt(
                enemy.torn ? 12 : heavy ? Math.round(spec.damage * 1.35) : spec.damage,
                defended,
                undefined,
                x,
                y,
                enemy,
              )
            }
          }
          continue
        }
        if (enemy.kind === 'ram') {
          if (enemy.hunter)
            this.emit(
              'attack',
              enemy.x,
              enemy.y,
              1,
              1,
              enemy.chargeX,
              enemy.chargeY,
              'enemy',
              'physical',
              'core',
              'ram',
              'Claw',
            )
          enemy.chargeTime = 0.46
          enemy.attackTimer = 2.3
          continue
        }
        if (ranged) {
          const locked = enemy.volley
          if (this.lockedVolley(enemy)) {
            // A freeze can move an earlier shot into a later reservation.
            // Keep its warning in place until the previous shot has cleared.
            if (this.stoneCrossfire) {
              if (this.tick < this.volleyRecovery) {
                enemy.telegraph = STEP
                continue
              }
              this.volleyRecovery = this.tick + STONE_VOLLEY_GAP
            }
            this.enemyFire(enemy, enemy.chargeX!, enemy.chargeY!)
          } else this.enemyFire(enemy, directionX, directionY)
          if (locked) {
            enemy.attackTimer = locked.delay
            enemy.volley = undefined
            enemy.volleyIndex = (enemy.volleyIndex ?? 0) + 1
            continue
          }
        } else if (distance <= reach + 0.18 && insideCut(enemy, dx, dy, distance)) {
          if (this.parryTimer > 0 && this.facing(-directionX, -directionY) && player.invulnerable <= 0) {
            this.parry(spec.damage)
            this.hit(
              enemy,
              15 * this.damageScale,
              this.currentWeapon,
              'physical',
              -directionX,
              -directionY,
              'core',
              'counter',
            )
            enemy.knockX = -directionX * 6
            enemy.knockY = -directionY * 6
          } else {
            const openingDamage = enemy.swarm ? 0.38 : trainingGrunt ? 0.5 : 1
            this.hurt(
              spec.damage *
                (1 + 0.15 * (this.stage - 1)) *
                openingDamage *
                (enemy.kind === 'boss' ? BALANCE.bossDamage : 1),
              this.facing(-directionX, -directionY),
              undefined,
              directionX,
              directionY,
              enemy,
            )
          }
        }
        enemy.attackTimer =
          this.route && enemy.kind === 'boss' && enemy.health <= enemy.maxHealth * 0.5
            ? 0.85
            : ranged
              ? enemy.kind === 'boss'
                ? 1.65
                : 2.15
              : CUT_REST
        continue
      }
      const attackDistance = enemy.kind === 'ram' ? 7.3 * legSpeed(enemy.missingLegs) : ranged ? (enemy.kind === 'boss' ? 13 : 10.5) : reach
      if (enemy.attackTimer === 0 && distance < attackDistance) {
        // The two kinds share an attack window. Reserve the actual firing time
        // so the seer's longer warning cannot collapse the gap between volleys.
        if (this.lockedVolley(enemy)) {
          const warning = enemy.kind === 'seer' ? 0.72 : 0.46
          const fireAt = this.tick + Math.ceil(warning / STEP)
          if (fireAt < this.nextVolley) continue
          this.nextVolley = fireAt + (this.stoneCrossfire ? STONE_VOLLEY_GAP : 18)
          enemy.chargeX = distance < 0.001 ? 1 : directionX
          enemy.chargeY = directionY
          enemy.warningDuration = enemy.telegraph = warning
          continue
        }
        if (trainingGrunt) {
          if (this.tick < this.nextTrainingWindup) continue
          this.nextTrainingWindup = this.tick + 69
        }
        if (enemy.kind === 'ram') {
          enemy.chargeX = directionX
          enemy.chargeY = directionY
          enemy.swiping = !!enemy.hunter && distance <= claw.reach
          if (distance < 0.001) enemy.chargeY = 1
          enemy.returnPounce = !!enemy.hunter && !enemy.swiping && !enemy.torn && !enemy.limping
          if (enemy.swiping) enemy.rakeStyle = ((enemy.rakeStyle ?? -1) + 1) % (enemy.torn ? 2 : 3)
          enemy.warningDuration = enemy.telegraph = enemy.swiping ? swipeWarning(enemy.rakeStyle ?? 0) : rushWarning(!!enemy.hunter)
          continue
        }
        if (enemy.kind === 'grunt' && !trainingGrunt) beginCut(enemy, dx, dy, distance)
        enemy.warningDuration = enemy.telegraph =
          enemy.kind === 'seer' ? 0.72 : ranged ? 0.46 : meleeWarning(enemy.kind === 'brute' || trainingGrunt)
        continue
      }
      const stopDistance = ranged ? (enemy.kind === 'boss' ? 4.0 : 6.2) : reach * 0.77
      if (distance <= stopDistance) continue
      const slow = this.drag(enemy)
      const limp = enemy.crippled || enemy.limping ? 0.78 : 1
      const speed =
        spec.move * (this.eclipse ? eclipsePace : this.hard ? hardPace : 1) * (enemy.swarm ? 1.32 : 1) * slow * limp * legSpeed(enemy.missingLegs) * (1 + (this.phase - 1) * 0.1 + (this.stage - 1) * 0.07)
      // Cut across the approach only between attacks. A committed pounce never steers.
      const flank = enemy.hunter && !enemy.limping && distance > claw.reach && distance < 8 &&
        enemy.health < enemy.maxHealth * 0.74 && enemy.health > enemy.maxHealth * 0.29
      const angle = flank ? (enemy.id % 2 ? -0.75 : 0.75)
        : enemy.swarm && !enemy.lostLeg && (this.stage > 1 || this.phase > 1) ? packTurn(enemy, distance) : 0
      const forward = angle ? Math.cos(angle) : 1
      const lateral = angle ? Math.sin(angle) : 0
      enemy.x += (directionX * forward - directionY * lateral) * speed * STEP
      enemy.y += (directionY * forward + directionX * lateral) * speed * STEP
    }
  }

  /** The bestiary: close in, commit to one readable blow with a locked aim, then recover. */
  private stalk(e: Enemy, species: (typeof SPECIES)[Breed]) {
    if (e.captainCast) return
    if (e.needles && e.strike === undefined) e.needles = undefined
    const p = this.player
    const leaping = e.strike !== undefined && species.strikes[e.strike]?.shape === 'leap'
    if (!leaping && (e.z > 0 || e.liftSpeed > 0)) {
      e.z = Math.max(0, e.z + e.liftSpeed * STEP)
      e.liftSpeed = e.z === 0 ? 0 : e.liftSpeed - 17 * STEP
      if (e.z > 0.1) {
        e.strike = undefined
        e.telegraph = 0
        return
      }
    }
    if (e.stagger) {
      e.stagger = Math.max(0, e.stagger - STEP)
      return
    }
    const dx = p.x - e.x,
      dy = p.y - e.y,
      distance = Math.max(0.001, Math.hypot(dx, dy)),
      ux = dx / distance,
      uy = dy / distance
    if (e.strike !== undefined) {
      this.strikeStep(e, species, species.strikes[e.strike] ?? species.strikes[0], ux, uy, distance)
      return
    }
    const chilled = this.drag(e)
    if (e.attackTimer === 0) {
      let pick = -1
      for (let i = 0; i < species.strikes.length; i++) {
        const s = species.strikes[i]
        if (e.lostLeg && s.shape === 'leap') continue
        if (e.lostArm && s.shape === 'disc') continue
        // Leaps are for closing a gap, never for point-blank range.
        if (distance > s.range + p.radius || (s.shape === 'leap' && distance < s.range * 0.45)) continue
        if (pick < 0 || (!e.raider && this.wild() < 0.5)) pick = i
      }
      if (pick >= 0) {
        const s = species.strikes[pick]
        e.strike = pick
        e.strikeTime = 0
        e.strikeX = ux
        e.strikeY = uy
        e.strikeReach = e.raider === 'fencer' && s.shape === 'leap' ? Math.min(distance + .65, s.reach) : s.reach
        if (e.raider === 'thornbinder') {
          // A wall between either hand and its dart cancels just that lane.
          const lanes = needleLanes(e, p)
          e.needles = this.origin.blastBlocked ? lanes.filter(lane =>
            !this.origin.blastBlocked!(e.x, e.y, lane.x, lane.y)) : lanes
          if (!e.needles.length) {
            e.strike = undefined
            e.attackTimer = .35
            return
          }
        }
        e.telegraph = s.windup
        if (e.breed === 'cantor' && this.route) this.gatherChoir(e, s.windup)
        e.grazed = false
        return
      }
    }
    // Hunters come in on a curve and circle while they wait for an opening.
    const stop = Math.max(e.radius + p.radius + 0.1, STANDOFF[e.breed!] * 0.72)
    const nimble = species.run && !e.lostLeg ? 1 : 0
    const side = e.id % 2 ? 1 : -1
    let curve =
      nimble * side * 0.42 * Math.sin(this.elapsed * 0.9 + e.id) * Math.min(1, Math.max(0, distance - 2.4) / 3)
    let pace = 1
    if (distance <= stop) {
      if (!nimble || e.attackTimer < 0.2) return
      curve = side * 1.7
      pace = 0.34
    } else if (species.kind === 'seer' && distance < 6 && distance > 4) {
      curve = side * 1.5
      pace = 0.7
    }
    const speed =
      species.move * (this.eclipse ? eclipsePace : this.hard ? hardPace : 1) * chilled * pace * (e.lostLeg ? 0.4 : 1) * (1 + (this.phase - 1) * 0.08 + (this.stage - 1) * 0.06)
    const c = Math.cos(curve),
      n = Math.sin(curve)
    let vx = ux * c - uy * n,
      vy = ux * n + uy * c
    // Large bodies keep an arm's length from each other instead of melting together.
    for (const other of this.activeEnemies) {
      if (other === e || !other.breed) continue
      const ox = e.x - other.x,
        oy = e.y - other.y,
        room = (e.radius + other.radius) * 1.15,
        d2 = ox * ox + oy * oy
      if (d2 > room * room || d2 < 0.0001) continue
      const d = Math.sqrt(d2),
        push = 1.4 * (1 - d / room)
      vx += (ox / d) * push
      vy += (oy / d) * push
    }
    e.x += vx * speed * STEP
    e.y += vy * speed * STEP
  }

  private strikeStep(e: Enemy, species: (typeof SPECIES)[Breed], s: Strike, ux: number, uy: number, distance: number) {
    const p = this.player
    const before = e.strikeTime ?? 0,
      time = before + STEP
    e.strikeTime = time
    const leap = s.shape === 'leap'
    const lock = s.windup - (leap ? FLIGHT + 0.14 : Math.min(LOCK, s.windup * 0.5))
    if (!e.raider && time < lock) {
      e.strikeX = ux
      e.strikeY = uy
      if (leap) e.strikeReach = Math.min(s.reach, distance + 0.9)
    }
    const ax = e.strikeX ?? 1,
      ay = e.strikeY ?? 0
    e.telegraph = Math.max(0, s.windup - time)
    if (leap && time > s.windup - FLIGHT && before < s.windup) {
      // Only count the part of the launch and landing ticks spent in flight.
      // The centre of the painted landing ring stays fixed even for a short dart.
      const start = s.windup - FLIGHT
      const u = Math.min(1, (time - start) / FLIGHT)
      const step = (e.strikeReach ?? s.reach) * (u - Math.max(0, (before - start) / FLIGHT))
      e.x += ax * step
      e.y += ay * step
      // The scout drives the knife low across the lane, barely leaving the ground.
      e.z = Math.sin(u * Math.PI) * (e.raider === 'fencer' ? .14 : e.breed === 'mothman' ? 1.25 : e.breed === 'lizard' ? .24 : .62)
      // The painted lane is the body's path; the ring at its end is the landing.
      const landing = u >= 1 ? LANDING_RING : 1
      if (!e.grazed && Math.hypot(p.x - e.x, p.y - e.y) <= s.width * landing + p.radius) {
        e.grazed = true
        this.maul(e, species, s, ax, ay)
        if (e.strike === undefined) return
      }
    }
    if (before < s.windup && time >= s.windup) {
      e.telegraph = 0
      if (leap) e.z = e.liftSpeed = 0
      const event = this.emit(
        'attack',
        e.x,
        e.y,
        1,
        s.shape === 'disc' ? s.width : 1,
        ax,
        ay,
        'enemy',
        e.raider === 'thornbinder' ? 'poison' : 'physical',
        'core',
        e.kind,
        s.clip,
      )
      if (event) {
        event.breed = e.breed
        event.source = e.raider
        event.strike = s.shape
        event.strikeReach = s.reach
      }
      if (e.raider === 'thornbinder') {
        // Each dart travels exactly the length of its own warning.
        if (e.needles) for (const lane of e.needles)
          this.spawnProjectile(lane.x, lane.y, THORN_HEIGHT, lane.dx, lane.dy, THORN_SPEED,
            s.damage * BALANCE.shots, false, 'enemy', 'poison', s.width,
            (s.reach - s.width) / THORN_SPEED, 1, false, e.breed)
        e.needles = undefined
      } else if (s.shape === 'volley') this.castVolley(e, s, ax, ay)
      else if (!leap && strikes(s, p.x - e.x, p.y - e.y, ax, ay, p.radius)) this.maul(e, species, s, ux, uy)
      if (e.strike === undefined) return
    }
    if (time >= s.windup + s.recovery) {
      e.strike = undefined
      e.attackTimer = e.raider ? s.rest : s.rest * (0.8 + 0.4 * this.wild())
    }
  }

  /** The blow lands: parry, block or pain. */
  private maul(e: Enemy, species: (typeof SPECIES)[Breed], s: Strike, x: number, y: number) {
    const defended = this.facing(-x, -y)
    if (defended && this.parryTimer > 0 && this.player.invulnerable <= 0) {
      this.parry(s.damage)
      e.strike = undefined
      e.telegraph = 0
      if (e.z > 0) e.z = 0.05
      e.stagger = e.breed === 'king' || e.breed === 'wendigo' ? 0.6 : 0.95
      e.attackTimer = 0.9
      e.knockX = -x * 9
      e.knockY = -y * 9
      this.hit(e, 15 * this.damageScale, this.currentWeapon, 'physical', -x, -y, 'core', 'counter')
      return
    }
    this.hurt(
      s.damage * (1 + 0.15 * (this.stage - 1)) * (e.lostArm ? 0.7 : 1) * BALANCE.beasts,
      defended,
      species.name,
      x,
      y,
      e,
    )
  }

  /** The Cantor commits to three visible targets on wind-up. No late retargeting. */
  choir?: { leader: Enemy; members: Enemy[]; windup: number }
  private inChorus(leader: Enemy, ally: Enemy) {
    return (leader.x - ally.x) ** 2 + (leader.y - ally.y) ** 2 <= 6.5 ** 2 &&
      !this.origin.blastBlocked?.(leader.x, leader.y, ally.x, ally.y)
  }
  private gatherChoir(leader: Enemy, windup: number) {
    const members: Enemy[] = []
    for (const foe of this.activeEnemies) {
      if (!cultist(foe) || !this.inChorus(leader, foe)) continue
      members.push(foe)
      if (members.length === 3) break
    }
    this.choir = members.length ? { leader, members, windup } : undefined
  }

  private castVolley(e: Enemy, s: Strike, x: number, y: number) {
    if (this.choir?.leader === e) {
      // Splitting the group, taking cover or interrupting the cast all break the link.
      for (const ally of this.choir.members) {
        if (this.inChorus(e, ally)) ally.health = Math.min(ally.maxHealth, ally.health + 0.15 * ally.maxHealth)
      }
      this.choir = undefined
    }
    const ice = e.breed === 'frostseer'
    const breath = e.breed === 'draconian'
    const fire = e.breed === 'cantor' || breath
    const leadSpeed = breath ? 6.1 : ice ? 6.35 : fire && s.clip === 'howl' ? 4.85 : 5.6
    const shots = 5
    const size = 0.16
    const bearing = Math.atan2(y, x)
    for (let i = 0; i < shots; i++) {
      const lane = i - (shots - 1) / 2
      const px = Math.cos(bearing + lane * s.width),
        py = Math.sin(bearing + lane * s.width)
      const speed = leadSpeed - Math.abs(lane) * 0.4
      this.spawnProjectile(
        e.x + px * e.radius,
        e.y + py * e.radius,
        1.1,
        px,
        py,
        speed,
        s.damage * BALANCE.shots,
        false,
        'enemy',
        ice ? 'ice' : fire ? 'fire' : 'electric',
        size,
        // Every lane ends where its warning does.
        (s.reach - e.radius - size) / speed,
        1,
        false,
        e.breed ?? e.guise,
      )
    }
  }

  /**
   * A heavy blow on a worn-down creature takes the limb it lands on, and the creature
   * fights on without it. Light, automatic and area damage never does.
   */
  private maim(e: Enemy, weapon: WeaponId | 'enemy', source: string, zone: HitZone, lever: number, impact: number, strike?: CombatEvent) {
    if (zone !== 'arm' && zone !== 'leg') return
    if (weapon === 'enemy' || source === 'level' || source === 'pet' || source === 'garb' || source === 'counter')
      return
    if (zone === 'arm' ? e.lostArm : e.lostLeg) return
    // Light rounds leave local wounds. Falling through a wing is handled separately.
    if (weapon === 'pistol' || weapon === 'smg' || weapon === 'nailer' || weapon === 'viper' || weapon === 'hornetgun') return
    const heavy =
      weapon === 'katana' || weapon === 'shotgun' || weapon === 'saltshot' || weapon === 'keelbolt' || weapon === 'rifle' || weapon === 'rocket' || weapon === 'sun'
    if (e.health > e.maxHealth * 0.55 || impact < e.maxHealth * (heavy ? 0.09 : 0.2)) return
    this.disableLimb(e,weapon,zone,lever < 0 ? -1 : 1,strike)
  }

  private disableLimb(e: Enemy, weapon: WeaponId | 'enemy', zone: 'leg'|'arm', side: number, strike?: CombatEvent) {
    if (zone === 'arm') e.lostArm = side
    else e.lostLeg = side
    e.strike = undefined
    e.telegraph = 0
    e.stagger = zone === 'leg' ? 0.8 : 0.55
    const event = this.emit('sever', e.x, e.y, e.z + (zone === 'arm' ? 1.2 : 0.5), side, 0, 0, weapon)
    if (event) {
      event.message = event.zone = zone
      if (strike?.edge) {
        event.edge = strike.edge
        event.source = strike.source
        event.powerId = strike.powerId
        event.element = strike.element
        event.section = strike.section
        event.limbPoint = strike.limbPoint
        event.eccentricity = strike.eccentricity
        event.dx = strike.dx
        event.dy = strike.dy
        event.z = strike.z
      }
      event.enemyKind = e.kind
      event.breed = e.breed
      event.targetId = e.id
      event.targetGeneration = e.generation
    }
  }

  private flyShrike(e: Enemy) {
    const p = this.player
    const dx = p.x - e.x,
      dy = p.y - e.y
    const distance = Math.max(0.001, Math.hypot(dx, dy))
    const vx = e.chargeX ?? 0,
      vy = e.chargeY ?? 0
    if (e.chargeTime) {
      const dt = Math.min(STEP, e.chargeTime)
      e.chargeTime -= dt
      e.x += vx * dt * diveSpeed
      e.y += vy * dt * diveSpeed
      e.z = altitude(e.chargeTime)
      if (!e.grazed && e.z < 1.2 && Math.hypot(p.x - e.x, p.y - e.y) <= p.radius + e.radius + 0.14) {
        e.grazed = true
        const damage = 15 + this.stage * 2
        if (this.parryTimer > 0 && this.facing(-vx, -vy) && p.invulnerable <= 0) {
          this.parry(damage)
          if (e.active) {
            this.cripple(e, undefined, -vx, -vy)
            e.knockX = -vx * 10
            e.knockY = -vy * 10
          }
        } else {
          this.hurt(damage, this.facing(-vx, -vy), 'Shrike', vx, vy, e)
        }
      }
      if (!e.chargeTime) e.attackTimer = dive.cooldown
      return
    }
    if (e.telegraph > 0) {
      e.telegraph = Math.max(0, e.telegraph - STEP)
      e.z = 1.08 + 0.75 * Math.sin(((1 - e.telegraph / dive.warning) * Math.PI) / 2)
      if (!e.telegraph) {
        e.chargeTime = dive.duration
        this.emit('attack', e.x, e.y, e.z, 1, vx, vy, 'enemy', 'physical', 'core', 'wing', 'Stooping')
      }
      return
    }
    const recovery = e.attackTimer - (dive.cooldown - dive.recovery)
    if (recovery > 0) {
      e.z = 1.08 - 0.84 * Math.sin((Math.min(dive.recovery, recovery) * Math.PI) / dive.recovery)
      return
    }
    e.z = 1.08 + Math.sin(this.elapsed * 5 + e.id) * 0.19
    if (distance <= dive.approach && !e.attackTimer) {
      e.chargeX = distance <= 0.001 ? 1 : dx / distance
      e.chargeY = distance <= 0.001 ? 0 : dy / distance
      if (this.pet && this.cardLevels['wing-guard'] && this.tick >= this.nextWingGuard) {
        const id = 'wing-guard'
        this.nextWingGuard = wingRecovery(this.tick, this.weight(id), this.pathRank(id, 'p5'))
        e.attackTimer = dive.cooldown + 0.3 * this.pathRank(id, 'p2')
        e.held = Math.max(e.held, 0.55 + 0.15 * this.pathRank(id, 'p1'))
        const kick = 3 * this.pathRank(id, 'p3')
        e.knockX -= e.chargeX * kick
        e.knockY -= e.chargeY * kick
        p.guard = Math.min(p.maxGuard, p.guard + 6 * this.pathRank(id, 'p4'))
        this.petPoint(e.x, e.y, 'intercept', 32)
        this.pack.tell('guard', -e.chargeX, -e.chargeY)
        return
      }
      e.telegraph = dive.warning
      e.grazed = false
      this.emit('warning', e.x, e.y, e.z, 1, e.chargeX, e.chargeY, 'enemy', 'physical', 'core', 'wing', 'Shrike')
      return
    }
    // Bank into another pass. A chilled flyer takes longer to line up.
    const forward = distance > 6.4 ? 3.8 : distance < 4.8 ? -2.9 : 0
    const side = e.id % 2 ? 2 : -2
    const step = (STEP * this.drag(e)) / distance
    e.x += (dx * forward - dy * side) * step
    e.y += (dy * forward + dx * side) * step
  }

  private enemyFire(enemy: Enemy, dx: number, dy: number) {
    if (this.expedition && enemy.kind === 'wing') {
      dx += this.moveVX * 0.118
      dy += this.moveVY * 0.118
    }
    if (enemy.kind === 'boss' && this.route && enemy.volley) {
      const plan = enemy.volley
      const x = enemy.chargeX ?? 0, y = enemy.chargeY ?? 0
      if (plan.slam && enemy.warden) {
        const { impactX, impactY } = enemy.warden
        const base = ENEMIES.boss.damage * BALANCE.bossDamage
        this.emit('attack', impactX, impactY, 0.08, base * (plan.macePeak ?? 1), x, y, 'enemy', 'electric', 'core', 'boss', 'Mace')
        const power = base * maceForce(plan, Math.hypot(this.player.x - impactX, this.player.y - impactY))
        if (power > 0) {
          const guarded = this.facing(-x, -y)
          if (guarded && this.parryTimer > 0 && this.player.invulnerable <= 0) this.parry(power)
          else this.hurt(power, guarded, this.wardenName, x, y, enemy)
        }
        enemy.chargeX = enemy.chargeY = 0
        return
      }
      const source = enemy.warden?.channel ?? enemy
      const originX = source.x - y * (plan.flank ?? 0)
      const originY = source.y + x * (plan.flank ?? 0)
      const start = plan.inward ? convergenceRadius : enemy.radius
      const direction = plan.inward ? -1 : 1
      const bearing = Math.atan2(enemy.chargeY ?? 0, enemy.chargeX ?? 0)
      for (const offset of plan.offsets) {
        const vx = Math.cos(bearing + offset),
          vy = Math.sin(bearing + offset)
        this.spawnProjectile(
          originX + vx * start,
          originY + vy * start,
          0.63,
          vx * direction,
          vy * direction,
          plan.speed,
          ENEMIES.boss.damage * BALANCE.bossDamage,
          false,
          'enemy',
          plan.element,
          wardenBoltRadius,
          ((plan.inward ? convergenceRadius : wardenReach) - enemy.radius) / plan.speed,
          1,
          true,
          enemy.breed ?? enemy.guise,
        )
      }
      enemy.chargeX = enemy.chargeY = 0
      return
    }
    const angle = Math.atan2(dy, dx)
    const radial = enemy.kind === 'boss'
    const options = enemy.kind === 'seer' ? 7 : enemy.kind === 'wing' ? 3 : radial ? 12 + this.stage * 3 : this.stage
    for (let i = 0; i < options; i += 1) {
      const offset = radial ? (i / options) * TWO_PI + this.elapsed * 0.4 : volleyOffset(i, options)
      const px = Math.cos(angle + offset)
      const py = Math.sin(angle + offset)
      this.spawnProjectile(
        enemy.x + px * enemy.radius,
        enemy.y + py * enemy.radius,
        enemy.guise === 'mothman' ? batHeight(enemy) - .08 : 0.72,
        px,
        py,
        enemy.kind === 'seer' ? 4.2 + Math.abs(i - 3) * 0.65 : radial ? 6.1 : 8.2,
        ENEMIES[enemy.kind].damage * (enemy.kind === 'boss' ? BALANCE.bossDamage : BALANCE.shots),
        false,
        'enemy',
        enemy.kind === 'seer'
          ? 'electric'
          : enemy.kind === 'wing'
            ? 'ice'
            : this.stage === 3
              ? 'electric'
              : this.stage === 2
                ? 'fire'
                : 'physical',
        0.15,
        3.8,
        1,
        radial,
        enemy.breed ?? enemy.guise,
      )
    }
  }

  /** Foresters fell and break things in half the blows. */
  private get woodcraft() {
    return (this.skills.includes('forester') ? 2 : 1) * (1 + 0.1 * this.weight('windfall') + 0.15 * this.pathRank('windfall', 'p1'))
  }
  /** An armful of something lands on the ground: broken out of the field, or let go by the dead. */
  spill(kind: Good, amount: number, x: number, y: number, dx = 0, dy = 0, force = 0.42) {
    const count = pieces(amount)
    for (let i = 0; i < count; i++)
      this.spawnPickup(x, y, kind, Math.floor((amount + i) / count), dx, dy, force * (0.8 + 0.25 * i))
  }

  /** Only the downed trunk and crown hit. High fliers clear the canopy. */
  timberImpact(x: number, y: number, dx: number, dy: number, length: number) {
    if (this.status !== 'active' || !(length > 0)) return 0
    let contacts = 0
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const e = this.activeEnemies[i]
      if (!e.active || e.z > 1) continue
      const rx = e.x - x,
        ry = e.y - y
      const along = Math.max(0, Math.min(length, rx * dx + ry * dy))
      const weight = along / length
      const width = e.radius + 0.24 + (0.58 + 0.22 * this.pathRank('windfall', 'p3')) * weight
      if ((rx - dx * along) ** 2 + (ry - dy * along) ** 2 > width * width) continue
      const impulse = (4 + 6 * weight) * (e.kind === 'boss' ? 0.18 : 1) * (1 + 0.2 * this.pathRank('windfall', 'p4'))
      const snag = this.pathRank('windfall', 'p5')
      if (snag) e.slowed = Math.max(e.slowed ?? 0, this.tick + 36 * snag)
      e.knockX += dx * impulse
      e.knockY += dy * impulse
      this.hit(
        e,
        (36 + 38 * weight) * (1 + 0.1 * this.weight('windfall') + 0.12 * this.pathRank('windfall', 'p2')) * this.damageScale,
        'enemy',
        'physical',
        dx,
        dy,
        'core',
        'timber',
      )
      contacts++
    }
    this.timberHits += contacts
    return contacts
  }

  private criticalInterval() {
    return this.combo >= 12 && this.skills.includes('redline') ? 6 : 8
  }

  private readonly jumped = new Int32Array(5)
  private readonly jumpContact: HitContact = {}

  // Follow the nearest clear path from each body. A pellet has exactly one
  // chain. Piercing can carry on past the recipients, never hit them again.
  private jumpRound(shot: Projectile, first: Enemy, energy: number, zone: HitZone) {
    let x = first.x, y = first.y, height = first.z + (zone === 'head' ? 1.5 : zone === 'leg' ? .35 : .9)
    const seen = this.jumped
    seen[0] = first.id
    const contact = this.jumpContact
    contact.rank = shot.launchRank
    for (let hop = 1; hop <= shot.jumps! && this.status === 'active' && !this.finale; hop++) {
      let best = JUMP_METRES * JUMP_METRES
      let target: Enemy | undefined
      search: for (const foe of this.activeEnemies) {
        const dx = foe.x - x, dy = foe.y - y, squared = dx * dx + dy * dy
        if (!foe.active || squared > best || (squared === best && target && target.id < foe.id)) continue
        for (let i = 0; i < hop; i++) if (seen[i] === foe.id) continue search
        if (this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
        best = squared
        target = foe
      }
      if (!target) break
      const d = Math.sqrt(best)
      const dx = (target.x - x) / (d || 1), dy = (target.y - y) / (d || 1)
      seen[hop] = target.id
      shot.visited?.add(bodyKey(target))
      contact.x = x = target.x
      contact.y = y = target.y
      contact.roundHop = hop
      contact.roundSpan = d
      contact.roundRise = height - (target.z + .9)
      height = target.z + .9
      energy *= JUMP_CARRY
      this.hit(target, energy, shot.weapon, 'electric', dx, dy, 'core', 'round-arc', contact)
    }
  }

  /** React only to direct contact that removed health. Rapid fire and a
   * cloud of pellets cannot multiply practice, sustain or mastery effects. */
  private applyStudy(id: WeaponId, skill: Abilities, enemy: Enemy, dx: number, dy: number) {
    const run = this.study!
    const p = this.player
    if (skill.mend && enemy.health <= 0 && p.health < p.maxHealth && run.canMend(id, this.tick))
      p.health = Math.min(p.maxHealth, p.health + 1)
    if (skill.guard && p.guard < p.maxGuard && run.ready('guard', id, this.tick, 180))
      p.guard = Math.min(p.maxGuard, p.guard + 2)
    if (skill.spark && this.charge < 12 && run.ready('spark', id, this.tick, 180))
      this.charge = Math.min(12, this.charge + .6)
    if (skill.dodge && p.dashCooldown > 0 && run.ready('dodge', id, this.tick, 120))
      p.dashCooldown = Math.max(0, p.dashCooldown - .25)
    if (skill.push && enemy.kind !== 'boss' && !enemy.temper && enemy.health > 0 && run.ready('push', id, this.tick, 36)) {
      enemy.knockX += dx * 4
      enemy.knockY += dy * 4
    }
    if (!skill.evolve || this.cardLevel(id) < 3 || (run.echoAt[id] ?? 0) > this.tick || this.finale) return
    const { effect, union } = schools[id]
    run.echoAt[id] = this.tick + Math.round(60 * echoes[effect].delay)
    // Keep the initiating weapon and point. Never close over a pooled enemy,
    // a mutable attack, or the player's weapon on the later impact frame.
    const { x, y } = enemy
    const scale = this.damageScale * this.weaponScale(id)
    const bearing = Math.atan2(dy, dx)
    // A borrowed visual has no authority over an echo's rank. The hand can
    // change between this hit and either delayed impact.
    const rank = this.cardLevel(id)
    this.defer(1, () => this.studyEcho(id, effect, x, y, scale, bearing, rank))
    if (skill.fuse && fusionReady(id, this.cardLevels))
      this.defer(13, () => this.studyEcho(id, union, x, y, scale, bearing, rank))
  }

  private studyEcho(id: WeaponId, kind: Echo, x: number, y: number, scale: number, bearing = 0, rank = this.cardLevel(id)) {
    if (this.status !== 'active' || this.finale || this.guardian?.finishing) return
    const damage = echoes[kind].force * scale
    const schoolHit = kind === schools[id].union ? 2 : 1
    if (kind === 'shock') {
      const used = this.arcTargets
      used.clear()
      for (let n = 0; n < 3; n++) {
        const foe = this.nearestEnemy(x, y, 4, used)
        if (!foe) break
        used.add(foe.id)
        const d = Math.hypot(foe.x - x, foe.y - y)
        const dx = (foe.x - x) / (d || 1), dy = (foe.y - y) / (d || 1)
        x = foe.x
        y = foe.y
        const flash = this.emitPower('shock', x, y, foe.z + .7, Math.max(.8, d), dx, dy, 'electric')
        if (flash) {
          flash.weapon = id
          flash.imprint = kind
          flash.bearing = bearing
          flash.roundSpan = d
        }
        this.hit(foe, damage, id, 'electric', dx, dy, 'core', 'school', { powerId: 'shock', schoolHit, rank })
        if (this.status !== 'active' || this.finale || this.guardian?.finishing) return
      }
      return
    }
    const { radius, visual, element } = echoes[kind]
    const effect = this.emitPower(visual, x, y, .15, radius, 0, 0, element)
    if (effect) {
      effect.weapon = id
      effect.imprint = kind
      effect.bearing = bearing
    }
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe?.active || foe.practiceDummy || foe.gilded) continue
      const d = Math.hypot(foe.x - x, foe.y - y)
      if (d > radius + foe.radius || this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
      const dx = (foe.x - x) / (d || 1), dy = (foe.y - y) / (d || 1)
      if (foe.kind !== 'boss') {
        if (kind === 'tide') foe.wetUntil = Math.max(foe.wetUntil ?? 0, this.tick + 180)
        if (kind === 'well' || kind === 'crush') {
          const force = kind === 'well' ? -d * 4 : 5
          foe.knockX += dx * force
          foe.knockY += dy * force
        }
      }
      this.hit(foe, damage, id, element, dx, dy, kind === 'steel' ? 'leg' : 'core', 'school', { powerId: visual, schoolHit, rank })
      if (this.status !== 'active' || this.finale || this.guardian?.finishing) break
    }
  }

  private hit(
    enemy: Enemy,
    damage: number,
    weapon: WeaponId | 'enemy',
    element: ElementId,
    dx: number,
    dy: number,
    zone: HitZone,
    source: string,
    contact?: HitContact,
    bladeTorque = 0,
    bladeCut?: Cut,
    bladeStep?: number,
  ) {
    if (!enemy.active || this.finale || this.afterCards?.foe === enemy) return
    const echo = source === 'school'
    const edge = echo && contact?.powerId === 'aura' ? 'ring' : deliveryEdge(source, contact?.powerId)
    if ((edge === 'ring' || edge === 'saw') && (!lowReach(enemy) || (enemy.bug && this.flies.airborne(enemy)))) return
    // A hook has a swept projectile chord and sometimes an explicit outer
    // joint. Keep those, rather than snapping it onto a power's radial site.
    const site = edge && edge !== 'hook' ? edgeSite(enemy, edge, dx, dy,
      this.player.x - enemy.x, this.player.y - enemy.y, contact?.plane) : undefined
    if (site) zone = site.zone
    const roundArc = source === 'round-arc'
    if (this.guardian?.foe === enemy && (this.guardian.finishing || this.guardian.mode === 'rise')) return
    if (
      this.attuned === 'sky' &&
      !roundArc && !contact?.powerId &&
      weapon !== 'enemy' &&
      source !== 'level' &&
      ++this.attunedCount >= 16
    )
      this.attune(enemy)
    if (
      this.calling &&
      !roundArc && !contact?.powerId &&
      weapon !== 'enemy' &&
      source !== 'level' &&
      source !== 'pet' &&
      source !== 'garb'
    )
      this.giftOnHit(enemy)
    let impact = damage * (contact?.powerId && this.skills.includes('fuse') ? 1.15 : 1)
    if (this.cardLevels.hawkeye && !roundArc && !contact?.powerId && weapon !== 'enemy' &&
        (source === weapon || source === 'explosion' || source === 'air' || source === 'launch'))
      impact *= 1 + hawkBonus(this.weight('hawkeye'), this.pathRanks.hawkeye, enemy, this.player.x, this.player.y, zone === 'head')
    if (this.calling) impact *= this.callingElementBonus(element)
    switch (this.calling) {
      case 'winter':
        if (frosted(enemy)) impact *= 1 + (0.16 + 0.02 * this.pathRank('winter-gift','p4')) * this.giftStrength()
        break
      case 'huntress':
        if (weapon !== 'katana' && weapon !== 'enemy' && !contact?.powerId &&
            (source === weapon || source === 'explosion' || roundArc)) {
          if (zone === 'head') impact *= 1 + 0.05 * this.pathRank('huntress-oath','p4')
          if (enemy.kind === 'wing') impact *= 1 + 0.07 * this.pathRank('huntress-oath','p2')
          if (enemy.health >= enemy.maxHealth) impact *= 1 + 0.04 * this.pathRank('huntress-oath','p5')
        }
        break
      case 'ember':
        if (enemy.statusElement === 'fire' && enemy.statusTime > 0) impact *= 1 + 0.06 * this.pathRank('ember-oath','p5')
        break
    }
    // Keep the initiating headshot/crit, but do not pass a victim's armour,
    // status, weakness or the Warden's damage limit on to the next body.
    let carried = damage
    if (element === 'electric' && (roundArc || (contact?.x !== undefined && source === weapon)) &&
      (enemy.kind === 'brute' || enemy.kind === 'boss')) impact *= 1 + .08 * this.pathRank('electric-shot', 'p2')
    let crit = ''
    if (
      !roundArc && this.skills.includes('critical') &&
      !contact?.powerId &&
      weapon !== 'enemy' &&
      source !== 'pet' &&
      source !== 'garb' &&
      source !== 'level' &&
      source !== 'execution'
    ) {
      if (++this.cleanHits >= this.criticalInterval()) {
        this.cleanHits = 0
        this.criticals++
        const mega = this.criticals % 4 === 0 && this.skills.includes('megacrit')
        const superHit = this.criticals % 2 === 0 && this.skills.includes('supercrit')
        crit = mega ? 'Mega critical' : superHit ? 'Super critical' : 'Critical'
        const multiplier = mega ? 3 : superHit ? 2 : 1.5
        impact *= multiplier
        carried *= multiplier
        if (mega) this.player.guard = Math.min(this.player.guard + 2, this.player.maxGuard)
      }
    }
    // A coin can rescue a non-critical manual contact. It never advances
    // or erases the cadence of Critical, Super Critical or Mega Critical.
    if (this.cardLevels.luckycoin && !roundArc && !contact?.powerId && weapon !== 'enemy' &&
        (source === weapon || source === 'explosion')) {
      const gold = this.tick < this.goldUntil
      if (!crit) {
        this.coinState ^= this.coinState << 13
        this.coinState ^= this.coinState >>> 17
        this.coinState ^= this.coinState << 5
        if ((this.coinState >>> 0) / 4294967296 < coinCrit(this.weight('luckycoin'), this.pathRanks.luckycoin, gold)) {
          crit = 'Lucky critical'
          impact *= 1.5
          carried *= 1.5
        }
      }
      if (gold && crit)
        this.player.guard = Math.min(this.player.maxGuard, this.player.guard + 2 * this.pathRank('luckycoin', 'p5'))
    }
    if (enemy.statusTime > 0) {
      if (element === 'electric' && this.skills.includes('conduct')) impact *= 1.2
      if (
        this.skills.includes('thermal') &&
        ((element === 'fire' && enemy.statusElement === 'ice') || (element === 'ice' && enemy.statusElement === 'fire'))
      )
        impact *= 2
      if (
        !contact?.powerId && weapon === 'katana' &&
        enemy.statusElement === 'fire' &&
        this.skills.includes('cautery') &&
        this.tick >= this.cauteryTick
      ) {
        this.cauteryTick = this.tick + 60
        this.player.health = Math.min(this.player.health + 1, this.player.maxHealth)
      }
    }
    if (contact?.powerId) {
      // Terrain and spells reuse a visual, not the upgrades of its host card.
      impact *= contact.ground || source === 'spell' || echo
        ? this.powerBoost(contact.powerId, 0, 0, true)
        : this.powerBoost(contact.powerId)
      const chord = this.pathRanks.convergence
      if (chord) {
        const x = enemy.x - this.player.x, y = enemy.y - this.player.y
        if (chord.p3 && x * x + y * y <= 9) impact *= 1 + 0.05 * chord.p3
        if (chord.p4 && enemy.health < enemy.maxHealth * 0.5) impact *= 1 + 0.06 * chord.p4
        if (chord.p5 && (enemy.kind === 'brute' || enemy.kind === 'boss')) impact *= 1 + 0.05 * chord.p5
      }
      if (this.cardLevels['reserve-core'])
        impact *= 1 + 0.04 * this.pathRank('reserve-core', 'p2') +
          (this.cardLevel(contact.powerId) >= 5 ? 0.06 * this.pathRank('reserve-core', 'p4') : 0)
    }
    // Check prior conditions before arming this contact. Damage still goes
    // through armour and the full boss budget, including every extra pellet.
    const manual = weapon !== 'enemy' && !contact?.powerId && (source === weapon || source === 'launch' || source === 'air')
    const eligible = !enemy.practiceDummy && !enemy.gilded && (manual || !!contact?.powerId)
    // A shell burst or a tether can be the weapon's only damaging contact.
    // Use the same delivery test for the first-clear recovery and weapon practice.
    // Capture the initial blast before ice can relabel it as a shatter.
    // The lasting poison pool and borrowed power visuals never count as a shell.
    const shell = !contact?.powerId && source === 'explosion' && (weapon === 'rocket' || weapon === 'mortar')
    const directWeapon = (this.study || this.hitBack) && !enemy.practiceDummy && !enemy.gilded &&
      weapon !== 'enemy' && (manual || shell || (!contact?.powerId && source === 'wire' && weapon === 'foldbow')) ? weapon : undefined
    const trainingWeapon = this.study ? directWeapon : undefined
    if (this.keepsake === 3 && manual && zone === 'head') impact *= 1.1
    if (manual && this.crewLesson !== undefined) {
      if (this.crewLesson === 5 && this.tick < this.nuraUntil) impact *= 1.12
      if (this.crewLesson === 7 && enemy.kind === 'boss') impact *= 1.08
    }
    const technique = trainingWeapon && this.study?.skills[trainingWeapon]
    if (technique && trainingWeapon) {
      const linked = !!technique.link && this.cardLevel(schools[trainingWeapon].partner) > 0
      impact *= targetBonus(technique, enemy, this.player.x, this.player.y,
        this.moveVX ** 2 + this.moveVY ** 2 > .04, zone === 'head', linked)
    }
    const affinity = eligible ? affinityOf(contact?.powerId ?? weapon) : undefined
    // Conductivity belongs to the target. An ammo jump can use it once,
    // without arming a new wet mark, granting siphon or charging Shock.
    if (impact > 0 && (eligible || (roundArc && !enemy.practiceDummy && !enemy.gilded)) &&
        (enemy.wetUntil ?? 0) > this.tick && (element === 'ice' || element === 'electric'))
      impact *= 1.25 + .04 * this.pathRank('drowned-pearl', element === 'ice' ? 'p3' : 'p2')
    if (eligible && impact > 0) {
      const native = (enemy.hexUntil ?? 0) > this.tick ? .12 : 0
      const mark = (enemy.curseUntil ?? 0) > this.tick ? (enemy.curseBonus ?? 0) : 0
      if (mark || native) impact *= 1 + Math.max(native,mark) +
        (element === 'fire' ? .04 * this.pathRank('witch-oath','p5') : 0) +
        (enemy.health < .5*enemy.maxHealth ? .03 * this.pathRank('witch-oath','p4') : 0)
      if (this.cardLevels.rimeheart && frosted(enemy)) {
        const mods = this.pathRanks.rimeheart
        impact *= 1 + rime(this.weight('rimeheart'),mods) +
          (element === 'electric' ? .04*(mods?.p3 ?? 0) : 0) + (enemy.held > 0 ? .04*(mods?.p4 ?? 0) : 0)
      }
    }
    // A volley may spend only one brand and claim only one opening hit.
    // Apply both before the shared Warden damage cap. Poison ticks and
    // environmental strikes cannot claim a direct weapon bonus.
    if (impact > 0 && !enemy.practiceDummy && !enemy.gilded && (this.cardLevels.crossbrand || this.cardLevels.edgewatch)) {
      if (contact?.powerId) {
        if (this.cardLevels.crossbrand && contact.powerId !== 'shock' && this.powerLevels[contact.powerId] > 0)
          enemy.crossUntil = this.tick + markTicks(this.pathRanks.crossbrand)
      } else if (weapon !== 'enemy' && (source === weapon || source === 'air' || source === 'launch')) {
        if (this.tick < (enemy.crossUntil ?? 0)) {
          impact *= 1 + this.omens.spend(enemy,this.weight('crossbrand'),this.pathRanks.crossbrand) / 100
          this.charge = Math.min(12,this.charge + .2 * this.pathRank('crossbrand','p5'))
          if (this.tick >= this.omens.markCue) {
            this.omens.markCue = this.tick + 12
            this.omenCue('crossbrand',enemy.radius,enemy.x,enemy.y)
          }
        }
        if (this.cardLevels.edgewatch && enemy.health >= enemy.maxHealth) {
          const bonus = this.omens.ambush(enemy,this.player.x,this.player.y,zone === 'head',
            this.weight('edgewatch'),this.pathRanks.edgewatch)
          if (bonus) {
            impact *= 1 + bonus / 100
            if (this.tick >= this.omens.hawkCue) {
              this.omens.hawkCue = this.tick + 12
              this.omenCue('edgewatch',enemy.radius,enemy.x,enemy.y)
            }
          }
        }
      }
    }
    if (this.sky.mark.left) impact *= 1 + this.sky.armorBonus(enemy)
    if (this.tick < (enemy.slowed ?? 0)) impact *= 1 + 0.05 * this.pathRank('hourglass', 'p4')
    if (enemy.rung && this.tick < enemy.rung) impact *= 1.12
    if (
      (enemy.kind === 'boss' || enemy.kind === 'brute') &&
      (contact?.powerId || source === weapon || source === 'explosion' || source === 'launch')
    ) {
      if (contact?.powerId === 'lodestar' && this.sky.merged) {
        const weight = this.powerBoost('lodestar') * 68 * (this.tuned('lodestar', 1) ? 1.16 : 1)
        const bee = this.powerBoost('sunbee') * 32 * (this.tuned('sunbee', 1) ? 1.16 : 1)
        impact *=
          1 +
          (0.18 * (weight * this.pathRank('lodestar', 'hunt') + bee * this.pathRank('sunbee', 'hunt'))) / (weight + bee)
      } else impact *= 1 + 0.18 * this.pathRank(contact?.powerId ?? weapon, 'hunt')
    }
    if (element === 'electric' && enemy.statusElement === 'ice' && enemy.statusTime > 0) {
      const frost = this.pathRanks.shatterpoint
      impact *= this.cardLevel('shatterpoint') > 0 ? 1.7 + 0.05 * (this.strength('shatterpoint') - 1) + 0.06 * (frost?.p1 ?? 0) : 1.35
      if (frost?.p3) {
        enemy.knockX += 2 * frost.p3 * dx
        enemy.knockY += 2 * frost.p3 * dy
      }
      if (frost?.p4) enemy.chill = Math.max(enemy.chill, 0.6 * frost.p4)
    }
    if (element === 'ice') impact *= 1 + 0.06 * this.pathRank('shatterpoint', 'p5')
    if (this.watch >= 2 && (enemy.kind === 'brute' || enemy.kind === 'boss') && weapon !== 'enemy') impact *= 1.12
    if (enemy.kind === 'boss' && !this.bossExposed) impact *= 0.84
    if (enemy.kind === 'brute' && weapon === 'katana' && !contact?.powerId && (source === weapon || source === 'air' || source === 'launch'))
      impact *= 1 + 0.08 * this.pathRank('edge', 'p4')
    if (enemy.kind === 'brute' && !edge && weapon !== 'katana' && (contact?.launched ?? this.ammoFor(weapon)) !== 'armor') impact *= 0.78
    // A ranged shot that grazes a flyer tears through a wing instead of the body.
    const wingShot =
      !enemy.breed &&
      !enemy.bug &&
      enemy.kind === 'wing' &&
      !enemy.crippled &&
      zone === 'arm' &&
      !contact?.powerId &&
      weapon !== 'katana' &&
      weapon !== 'enemy' &&
      source !== 'level' &&
      source !== 'counter' &&
      source !== 'pet' &&
      source !== 'garb'
    const clipWing = enemy.bug === 'gorefly' && this.flies.airborne(enemy) &&
      weapon === 'pistol' && !contact?.powerId && source === 'pistol' && zone !== 'head' &&
      (zone === 'arm' || (enemy.id + enemy.generation) % 4 === 1)
    if (clipWing) impact *= 0.24
    if (enemy.bug && !this.flies.airborne(enemy) && this.skills.includes('backlash')) impact *= 1.5
    if (wingShot) impact *= 0.55
    if (enemy.shrike && !enemy.crippled && enemy.attackTimer > dive.cooldown - dive.recovery) impact *= 1.5
    if (enemy.statusTime > 0 && enemy.statusElement === 'ice' && (source === 'explosion' || source === 'launch')) {
      impact *= 1.42
      enemy.statusTime = 0
      enemy.statusWeapon = enemy.statusPower = enemy.statusSource = undefined
      source = 'shatter'
    }
    const rounds = !edge && !contact?.powerId && source === weapon && isBullet(weapon) ? contact?.launched ?? this.ammoFor(weapon) : undefined
    let grouping = 0
    if (rounds && impact > 0 && !enemy.gilded && !enemy.practiceDummy) {
      const px = ((contact?.x ?? enemy.x - dx * enemy.radius) - enemy.x) / Math.max(.01, enemy.radius)
      const py = ((contact?.y ?? enemy.y - dy * enemy.radius) - enemy.y) / Math.max(.01, enemy.radius)
      grouping = (enemy.tracks ??= new WoundTrack()).strike(zone, px, py, px * dy - py * dx,
        contact?.x === undefined ? undefined : enemy.id * 31 + enemy.generation, contact?.point)
      // No pellet multiplying its own volley, and no bypass of a boss damage budget.
      if (enemy.kind !== 'boss' && weapon !== 'shotgun' && weapon !== 'saltshot' && element === 'physical')
        impact *= followUp(rounds, grouping)
    }
    // Warden shell: apply the curve to the whole volley, so 8 pellets and
    // one slug with equal raw damage pierce the same amount of armour.
    if (this.profileRun && this.route && enemy.kind === 'boss') {
      if (this.tick >= enemy.wardUntil) {
        enemy.wardLoad = 0
        enemy.wardUntil = this.tick + 60
      }
      const prior = enemy.wardLoad
      enemy.wardLoad += impact / enemy.maxHealth
      impact = (temper(enemy.wardLoad, 0.045, 100) - temper(prior, 0.045, 100)) * enemy.maxHealth
    }
    if (enemy.kind === 'brute' || (enemy.temper === 'stone' && enemy.health > enemy.maxHealth * 0.5))
      impact = plateDamage(impact, this.gem(4, weapon), this.training.breaker)
    if (enemy.temper === 'stone') {
      // The hide takes half of every blow until half its life is gone. Then it bursts, and what is under it is soft.
      const whole = enemy.health > enemy.maxHealth * 0.5
      impact = stoneHit(impact, whole)
      if (whole && enemy.health - impact <= enemy.maxHealth * 0.5) {
        enemy.stagger = 1.1
        this.emit('rupture', enemy.x, enemy.y, 0.16, 2.2, 0, 0, 'enemy', 'physical')
      }
    } else if (enemy.temper === 'blood') enemy.temperAt = this.tick + 85
    if (element !== 'physical') {
      enemy.statusWeapon = weapon
      enemy.statusPower = contact?.powerId
      enemy.statusSource = source
      enemy.statusElement = element
      enemy.statusTime =
        element === 'ice' ? (this.skills.includes('permafrost') ? 2.25 : 1.75) : element === 'fire' ? 1.2 : 2.2
      if (element === 'fire') enemy.statusTime += 0.2 * this.pathRank('linger', 'p2')
      if (element === 'poison') enemy.statusTime += 0.25 * this.pathRank('linger', 'p3')
      const origin = contact?.ground ?? (source === 'spell' || echo ? source : contact?.powerId ?? weapon)
      if (element === 'ice') {
        enemy.statusTime += 0.15 * this.pathRank('shatterpoint', 'p2')
        if (source === 'glass-path') enemy.statusTime += 0.3 * this.pathRank(source, 'p5')
      }
      if (element === 'fire' && origin === 'aura') enemy.statusTime += 0.25 * this.pathRank('firestorm', 'p2')
      if (element === 'ice' && (origin === 'frost' || origin === 'nova'))
        enemy.statusTime += 0.5 * this.pathRank(origin, 'technique')
      if (element === 'fire' && this.calling === 'ember') enemy.statusTime += 0.2 * this.pathRank('ember-gift','p4')
      if (element === 'fire' && origin === 'meteor') enemy.statusTime += 0.6 * this.pathRank(origin, 'technique')
    }
    const rivet = this.cardLevels['last-rivet'] && weapon !== 'enemy' &&
      (enemy.kind === 'brute' || enemy.kind === 'boss') && enemy.health > enemy.maxHealth * 0.5 &&
      enemy.health <= enemy.maxHealth * (0.65 + 0.05 * this.pathRank('last-rivet', 'p1'))
    if (rivet) impact *= 1 + 0.1 * this.pathRank('last-rivet', 'p3')
    if (this.cardLevels.executioner && weapon !== 'enemy' && enemy.health < enemy.maxHealth * 0.3)
      impact *= 1 + 0.08 * this.pathRank('executioner', 'p4')
    const opening = enemy.kind === 'boss' && this.route && enemy !== this.guardian?.foe &&
      impact > 0 && !contact?.powerId && weapon !== 'enemy' &&
      (source === weapon || source === 'air' || source === 'launch') ? this.riposte(enemy) : undefined
    // The Host already exposes his own weak point when he kneels.
    if (opening && enemy.warden) impact += Math.min(impact * 0.4, enemy.maxHealth * 0.0125)
    if (this.guardian?.foe === enemy) impact = this.ringDamage(enemy, impact)
    if (enemy.kind === 'boss') impact = this.brace(enemy, impact)
    if (
      this.route &&
      enemy.kind === 'boss' &&
      !this.host.here &&
      enemy.health > enemy.maxHealth * 0.5 &&
      enemy.health - impact <= enemy.maxHealth * 0.5 &&
      enemy.health > impact
    ) {
      this.nextRift = Math.min(this.nextRift, this.tick + 36)
      this.emit(
        'phase',
        enemy.x,
        enemy.y,
        0.15,
        2,
        0,
        0,
        'enemy',
        'electric',
        'core',
        'boss',
        this.keeper?.hints[1] ?? wardenHints[this.stage - 1][1],
      )
    }
    if (rivet) {
      const impulse = Math.min(9, impact * 0.16) * 0.12 * this.weight('last-rivet') *
        (1 + 0.2 * this.pathRank('last-rivet', 'p2')) * (enemy.kind === 'boss' ? 0.18 : 1)
      enemy.knockX += impulse * dx
      enemy.knockY += impulse * dy
    }
    if (impact > 0) {
      this.contactTick = this.tick
      if (contact?.powerId === 'ravens' && this.pathRank('ravens', 'echo')) {
        this.addWound(enemy, impact * .45, weapon, 'ravens')
      }
      // Check the remaining fraction after all modifiers. Reaping never executes minibosses.
      if (contact?.powerId === 'scythe' && enemy.kind !== 'boss' && enemy.kind !== 'brute' &&
        enemy !== this.guardian?.foe && !enemy.hunter && enemy.breed !== 'king' &&
        enemy.health - impact < enemy.maxHealth * (0.12 + 0.1 * this.pathRank('scythe', 'echo')))
        impact = Math.max(impact, enemy.health)
    }
    const beforeHit = enemy.health
    const paid = Math.max(0, Math.min(impact, beforeHit))
    enemy.health -= impact
    if (directWeapon && paid > 0 && beforeHit > enemy.health) this.hitBack?.answer(this.player, this.tick)
    if (eligible && paid > 0) {
      const levels = this.cardLevels, paths = this.pathRanks
      const half = enemy.health + impact < .5 * enemy.maxHealth
      let drain = affinity === 'siphon' ? .03 : 0
      if (levels['hollow-heart']) {
        const m = paths['hollow-heart']
        const rate = heart(this.weight('hollow-heart'),m) +
          (this.player.health < .35*this.player.maxHealth ? .0035*(m?.p2 ?? 0) : 0) +
          (manual && weapon === 'katana' ? .003*(m?.p3 ?? 0) : 0) +
          (enemy.kind === 'brute' || enemy.kind === 'boss' ? .0035*(m?.p5 ?? 0) : 0)
        drain += rate * (manual ? 1 : m?.p4 ? .5 : 0)
      }
      if (drain && this.player.health > 0)
        this.player.health = Math.min(this.player.maxHealth, this.player.health + paid * drain)
      if (enemy.health > 0) {
        let cut = affinity === 'bleed' ? .22 : 0
        if (levels['scarlet-thread']) {
          const m = paths['scarlet-thread']
          const rate = thread(this.weight('scarlet-thread'),m) +
            (manual && weapon === 'katana' ? .05*(m?.p2 ?? 0) : 0) +
            (contact?.exitDistance ? .04*(m?.p3 ?? 0) : 0) + (half ? .04*(m?.p4 ?? 0) : 0)
          cut += rate * (manual ? 1 : m?.p5 ? .5 : 0)
        }
        if (cut) bleed(enemy, paid*cut*this.affliction, weapon, contact?.powerId)
        if (affinity === 'hex') enemy.hexUntil = this.tick + 180
        if (levels['witch-oath'] && (manual || paths['witch-oath']?.p3)) {
          const m = paths['witch-oath']
          brand(enemy,this.tick,120 + 30*(m?.p2 ?? 0),curse(this.weight('witch-oath'),m))
        }
        if (levels.rimeheart && (manual || paths.rimeheart?.p5))
          enemy.chill = Math.max(enemy.chill, frostTime(this.weight('rimeheart'),paths.rimeheart))
        const wet = levels['drowned-pearl'] && (manual || paths['drowned-pearl']?.p4)
        if (wet || affinity === 'water')
          drench(enemy,this.tick,Math.max(affinity === 'water' ? 180 : 0,
            wet ? pearl(this.weight('drowned-pearl'),paths['drowned-pearl']) : 0),paths['drowned-pearl']?.p5 ?? 0)
      }
    }
    if (this.cardLevels['last-rivet'] && (enemy.kind === 'brute' || enemy.kind === 'boss') && weapon !== 'enemy' &&
      enemy.health <= enemy.maxHealth * 0.5 && enemy.health + impact > enemy.maxHealth * 0.5) {
      const p = this.player
      p.guard = Math.min(p.maxGuard, p.guard + 10 * this.pathRank('last-rivet', 'p4'))
      p.dashCooldown = Math.max(0, p.dashCooldown - 0.5 * this.pathRank('last-rivet', 'p5'))
    }
    if (
      this.watch >= 4 &&
      (enemy.kind === 'brute' || enemy.kind === 'boss') &&
      weapon !== 'enemy' &&
      enemy.health <= enemy.maxHealth * 0.5 &&
      enemy.health + impact > enemy.maxHealth * 0.5
    ) {
      this.sunWard = this.tick + 120
      this.garbAct('ward', this.player.x, this.player.y, 1.3, 'fire')
    }
    if (enemy.kind === 'boss') this.openFinale(enemy, weapon, element, zone, dx, dy, contact?.powerId, source)
    if (this.guardian?.foe === enemy) {
      if (this.status === 'surge' && enemy.health <= enemy.maxHealth * 0.05) {
        this.afterCards = this.guardian
        enemy.health = Math.max(1, enemy.health)
      } else this.guardian.check(this.player)
    }
    // Executioner: a foe left barely standing is cut down.
    const execute = this.cardLevel('executioner')
    if (
      execute &&
      enemy !== this.guardian?.foe &&
      enemy.health > 0 &&
      enemy.kind !== 'boss' &&
      weapon !== 'enemy' &&
      enemy.health < enemy.maxHealth * (0.06 + 0.02 * this.weight('executioner') +
        0.01 * this.pathRank('executioner', 'p1') + (!contact?.powerId && weapon === 'katana' ? 0.02 * this.pathRank('executioner', 'p5') : 0))
    ) {
      enemy.health = 0
      this.player.health = Math.min(this.player.maxHealth, this.player.health + this.pathRank('executioner', 'p2'))
      this.charge = Math.min(12, this.charge + 0.4 * this.pathRank('executioner', 'p3'))
    }
    const cut =
      contact?.powerId === 'blades'
        ? 0.4 * this.pathRank('blades', 'echo') + (fused(this.cardLevels, 'blades') ? 0.35 : 0)
        // A normal strike that only shatters the ice already pays its
        // shatter bonus. Shrapnel still makes a separate physical wound.
        : weapon !== 'enemy' && (shell || (manual && source !== 'shatter'))
          ? 0.3 * this.pathRank(weapon, 'bleed') + 0.1 * this.weight('linger') + 0.05 * this.pathRank('linger', 'p1')
          : 0
    if (cut && enemy.health > 0) {
      this.addWound(enemy, impact * cut * this.affliction, weapon, contact?.powerId)
    }
    enemy.flash = this.finale ? 0 : 0.105
    // Resolve before presentation. A variant roll must never turn a central
    // impact into a horn or award a headshot to a borrowed weapon effect.
    const body = enemy.denizen ?? enemy.breed ?? enemy.guise
    let point = contact?.point ?? site?.point
    if (zone === 'head') {
      if (grouping) point = (enemy.tracks!.anchor + 1) * .5
      else if (contact?.powerId === 'meteor') point = .74
      else if (point === undefined && horned.has(body ?? '')) point = .52
    }
    if (echo && contact?.schoolHit && eligible && paid > 0 && beforeHit > enemy.health &&
        weapon !== 'enemy' && this.study && (this.study.seals[weapon] ?? 0) < contact.schoolHit)
      this.study.seals[weapon] = contact.schoolHit
    if (trainingWeapon && paid > 0 && beforeHit > enemy.health && this.study) {
      this.study.contact(trainingWeapon, this.tick)
      if (technique) this.applyStudy(trainingWeapon, technique, enemy, dx, dy)
    }
    const directHead = zone === 'head' && !enemy.practiceDummy &&
      (manual || source === 'execution' || source === contact?.powerId) &&
      sectionOf(zone, point ?? .52, body) !== 'horn' &&
      countHeadHit(this.hunt, zone, Math.min(paid, beforeHit - enemy.health))
    if (this.crewLesson === 3 && manual && directHead && enemy.health > 0 &&
        enemy.kind !== 'boss' && !enemy.gilded)
      enemy.slowed = Math.max(enemy.slowed ?? 0, this.tick + 75)
    const baseZ = contact?.contactBaseZ ?? enemy.z
    const height = body === 'mothman'
      ? batHeight(enemy, baseZ) + (zone === 'head' ? .06 : zone === 'leg' ? -.08 : 0)
      : baseZ + (zone === 'head' ? 1.5 : zone === 'leg' ? 0.35 : 0.9)
    const eccentricity = contact?.side ?? site?.side ?? (
      contact?.x !== undefined && contact.y !== undefined
        ? limit(((contact.x - enemy.x) * dy - (contact.y - enemy.y) * dx) / Math.max(0.01, enemy.radius), -1, 1)
        : bladeTorque)
    const event = this.emit(
      'hit',
      contact?.x ?? site?.x ?? enemy.x - dx * enemy.radius,
      contact?.y ?? site?.y ?? enemy.y - dy * enemy.radius,
      body === 'mothman' ? height : site?.height ?? height,
      impact,
      dx,
      dy,
      weapon,
      element,
      zone,
      enemy.kind,
    )
    if (event) {
      event.source = source
      event.round = rounds
      event.roundHop = contact?.roundHop
      event.roundSpan = contact?.roundSpan
      event.roundRise = contact?.roundRise
      event.scatter = grouping ? enemy.tracks?.anchor : undefined
      event.woundId = grouping ? enemy.tracks?.channel : undefined
      event.pelletTravel = contact?.pelletTravel
      event.openedPayload = contact?.openedPayload
      event.priorPasses = contact?.priorPasses
      event.grouping = grouping
      event.rank = contact?.rank ?? (contact?.powerId ? this.cardLevel(contact.powerId) : weapon === 'enemy' ? 0 : this.cardLevel(weapon))
      event.trauma = impact / Math.max(1, enemy.maxHealth)
      event.primed = contact?.primed ?? false
      event.opening = opening
      if (crit) event.message = crit
      event.eccentricity = eccentricity
      event.edge = edge
      event.bladeCut = bladeCut
      event.bladeStep = bladeStep
      event.practiceDummy = enemy.practiceDummy
      event.hunter = enemy.hunter
      event.breed = enemy.breed
      event.guise = enemy.guise
      event.gilded = !!enemy.gilded
      event.denizen = enemy.denizen
      event.bug = enemy.bug
      event.targetId = enemy.id
      event.targetGeneration = enemy.generation
      event.powerId = contact?.powerId
      if (contact?.exitDistance) {
        event.perforated = true
        event.exitX = event.x + dx * contact.exitDistance
        event.exitY = event.y + dy * contact.exitDistance
        event.exitZ = height
      }
      event.blastRadiusFraction = contact?.radial
      this.responses.stamp(event, enemy.health <= 0)
      ;(enemy.tissue ??= new Tissue()).record(event, contact?.born ?? (contact?.powerId ? this.tick : undefined),
        body, point ??
        (edge === 'hook' ? .5 + .43*eccentricity : localPoint(event)))
      const shape = enemy.breed ?? enemy.guise
      if (!site && shape && !enemy.hunter && !enemy.bug && !enemy.denizen && enemy.kind !== 'boss' && shape !== 'mothman') {
        const p = event.limbPoint!
        event.z = baseZ + SPECIES[shape].height * (zone === 'head' ? .79 + .2*p :
          zone === 'core' ? .42 + .36*p : zone === 'arm' ? .76 - .28*p : .47 - .44*p)
        if (event.perforated) event.exitZ = event.z
      }
    }
    const lowEdge = edge === 'ring' || edge === 'saw'
    if (impact > 0 && !enemy.denizen && isWeaver(enemy) &&
        (manual || (edge && (!lowEdge || site?.leg !== undefined)))) {
      const blade = !!edge || weapon === 'katana' || weapon === 'sun'
      const leg = contact?.spiderLeg ?? site?.leg ?? legStrike(enemy, this.player.x - enemy.x, this.player.y - enemy.y,
        dx, dy, zone, eccentricity, blade, impact)
      if (leg >= 0) {
        enemy.missingLegs = (enemy.missingLegs ?? 0) | (1 << leg)
        if (event) event.spiderLeg = leg
        const part = this.emit('sever', enemy.x, enemy.y, enemy.z + 0.65, impact, dx, dy, weapon, element, 'leg', enemy.kind)
        if (part) {
          if (site) {
            part.x = site.x ?? part.x
            part.y = site.y ?? part.y
            part.z = site.height
          }
          part.edge = edge
          part.powerId = contact?.powerId
          part.section = event?.section
          part.limbPoint = event?.limbPoint
          part.eccentricity = eccentricity
          // A detached leg inherits the same impulse as its socket. Copy
          // only the delivery fields used by the loose limb, never a wound.
          part.rank = event?.rank
          part.strikeCount = event?.strikeCount
          part.tissue = event?.tissue
          part.blastRadiusFraction = event?.blastRadiusFraction
          part.priorPasses = event?.priorPasses
          part.responseVariant = event?.responseVariant
          part.bladeCut = bladeCut
          part.bladeStep = bladeStep
          part.pelletTravel = event?.pelletTravel
          part.grouping = event?.grouping
          part.openedPayload = event?.openedPayload
          part.round = rounds
          part.spiderLeg = leg
          part.targetId = enemy.id
          part.targetGeneration = enemy.generation
          part.source = source
        }
      }
    }
    this.addScore(7 + Math.round(impact * 0.14), source)
    if (eligible && manual && paid > 0) this.chargeShock(enemy, element)
    if (
      enemy.hunter &&
      enemy.health > 0 &&
      enemy.health <= enemy.maxHealth * 0.55 &&
      impact > 0 && element !== 'electric' && element !== 'ice' &&
      // A detached paw changes the hunt. Use the same pellet distance and
      // payload as the rig, even if the visual queue has filled this tick.
      (edge || (manual && source !== 'shatter' && (weapon === 'katana' || weapon === 'keelbolt' ||
        weapon === 'machineGun' || weapon === 'rifle' ||
        tightVolley(event ?? { weapon, source, grouping, pelletTravel: contact?.pelletTravel,
          openedPayload: contact?.openedPayload }))))
    ) {
      if (zone === 'leg') enemy.limping = true
      if (zone === 'arm' && !enemy.torn) enemy.torn = eccentricity < 0 ? -1 : 1
      if (enemy.torn || enemy.limping) enemy.returnPounce = false
    }
    if (wingShot && enemy.health > 0) this.cripple(enemy, contact, dx, dy, weapon)
    if (enemy.bug && enemy.health > 0 && this.flies.airborne(enemy)) {
      const breakWing = clipWing || (weapon === 'pistol' && source === 'pistol' && this.skills.includes('backlash'))
      this.flies.struck(enemy, breakWing, dx, dy, eccentricity)
      if (event) event.lostWing = this.flies.lostWing[enemy.id]
    }
    const solid = grouping > 0 && element === 'physical'
    const armRound = zone === 'arm' && solid &&
      (weapon === 'shotgun' || weapon === 'saltshot' || weapon === 'keelbolt' || weapon === 'rifle' || weapon === 'machineGun')
    if (event && enemy.health > 0 && enemy.kind !== 'boss' && enemy.kind !== 'wing' &&
        (enemy.breed || enemy.guise) && !enemy.hunter && !enemy.bug && !enemy.denizen && !enemy.practiceDummy) {
      // A section stores the accumulated load even when the four cosmetic
      // wound channels have moved on. Never re-grow a severed section.
      const share = event.tissue ?? 0
      const side = eccentricity < 0 ? -1 : 1
      const blade = !!edge || (manual && (weapon === 'katana' || weapon === 'sun'))
      const heavy = weapon === 'shotgun' || weapon === 'saltshot' || weapon === 'cindermaw' ||
        weapon === 'machineGun' || weapon === 'keelbolt' || weapon === 'rifle' || weapon === 'railgun'
      const broken = (blade && share >= .12) || (solid && heavy && share >= .16) ||
        ((event.powerId === 'meteor' || event.powerId === 'twinfall') && share >= .22)
      if (broken && event.section === 'horn')
        enemy.crownCut = Math.min(enemy.crownCut ?? 1, .84)
      if (broken && zone === 'leg' && !enemy.lostLeg && (!enemy.legSide || enemy.legSide === side)) {
        const site = (event.limbPoint ?? .6)*.77
        enemy.legCut = Math.min(enemy.legCut ?? 1, Math.max(.19, site - Math.min(.25,share*.41)))
        enemy.legSide = side
        if (enemy.legCut < .34 && enemy.breed) this.disableLimb(enemy,weapon,'leg',side,event)
      }
      if (broken && zone === 'arm' && !armRound && !enemy.lostArm && (!enemy.armSide || enemy.armSide === side)) {
        enemy.armSide = side
        enemy.armCut = Math.min(enemy.armCut ?? 1, Math.max(.15,(event.limbPoint ?? .6)*.77 - share*.16))
      }
    }
    if (armRound && enemy.health > 0 && (enemy.breed || enemy.guise) && !enemy.lostArm &&
        enemy.kind !== 'boss' && enemy.kind !== 'wing' && !enemy.hunter) {
      const side = eccentricity < 0 ? -1 : 1
      const cut = armRemaining(weapon, grouping, impact / Math.max(1, enemy.maxHealth))
      if (cut < (enemy.armCut ?? 1) && (!enemy.armSide || enemy.armSide === side)) {
        enemy.armSide = side
        enemy.armCut = cut
        if (cut < .3 && enemy.breed) this.disableLimb(enemy,weapon,'arm',side)
      }
    }
    if (enemy.breed && enemy.health > 0) {
      if (!roundArc && !contact?.powerId && !armRound) this.maim(enemy, weapon, source, zone, eccentricity, impact, event)
      // A blow worth a third of its life breaks the attack it was winding up.
      if (
        enemy.strike !== undefined &&
        enemy.telegraph > 0 &&
        impact * (contact?.breaker ? 1.25 : 1) > enemy.maxHealth * 0.34
      ) {
        enemy.strike = undefined
        enemy.telegraph = 0
        enemy.stagger = 0.42
        enemy.attackTimer = Math.max(enemy.attackTimer, 0.5)
      }
      if (enemy.breed === 'king' && !enemy.secondPhase && enemy.health < enemy.maxHealth * 0.5) this.callTheDead(enemy)
    }
    if (this.afterice) {
      if (
        !contact?.powerId &&
        weapon !== 'enemy' &&
        (source === weapon || source === 'air' || source === 'launch') &&
        ++this.frostCount % 6 === 0
      )
        enemy.chill = Math.max(1.2, enemy.chill)
      if (enemy.health <= 0 && (frosted(enemy) || element === 'ice')) {
        if (this.frostFields.length === 2) this.frostFields.shift()
        this.frostFields.push({ x: enemy.x, y: enemy.y, until: this.tick + 120 })
        this.emitPower('nova', enemy.x, enemy.y, 0.1, 2.4, 0, 1, 'ice')
      }
    }
    if (enemy.health <= 0) {
      // Classify only the death, so the shot still owns its hit, entry and exit.
      const shattered = enemy.held > 0 && enemy.statusElement === 'ice' && enemy.statusTime > 0 &&
        element === 'physical' && weapon !== 'enemy' && !contact?.powerId && source === weapon
      this.kill(enemy, weapon, shattered ? 'ice' : element, dx, dy, zone, contact?.powerId,
        shattered ? 'shatter' : source, eccentricity, impact, bladeCut, bladeStep, event, directHead)
    }
    if (
      this.mirrorStitch &&
      !contact?.railExit &&
      this.tick >= this.mirrorReady &&
      weapon !== 'katana' &&
      weapon !== 'enemy' &&
      source === weapon &&
      !contact?.powerId
    ) {
      const other = this.nearestEnemy(enemy.x, enemy.y, 4, new Set([enemy.id]))
      if (other) {
        this.mirrorReady = this.tick + 54
        const d = Math.hypot(other.x - enemy.x, other.y - enemy.y) || 1
        const vx = (other.x - enemy.x) / d,
          vy = (other.y - enemy.y) / d
        this.emitPower('shock', other.x, other.y, other.z + 0.7, d, vx, vy, 'electric')
        this.hit(other, impact * 0.4, weapon, element, vx, vy, 'core', 'mirror')
      }
    }
    if (
      this.chalkFracture &&
      !contact?.powerId &&
      weapon !== 'enemy' &&
      (source === weapon || source === 'air' || source === 'launch')
    ) {
      const armored = enemy.kind === 'brute' || enemy.kind === 'boss'
      const fracture = armored
        ? enemy.health <= enemy.maxHealth / 2 && enemy.health + impact > enemy.maxHealth / 2
        : ++this.chalkHits % 6 === 0
      if (fracture && this.tick >= this.chalkReady) {
        this.chalkReady = this.tick + 180
        const dist = (e: Enemy) => Math.hypot(e.x - enemy.x, e.y - enemy.y)
        const targets = this.activeEnemies
          .filter((e) => e !== enemy && dist(e) <= 2.8)
          .sort((a, b) => dist(a) - dist(b))
          .slice(0, 2)
        for (const target of targets) {
          const d = dist(target) || 1
          this.hit(
            target,
            impact * 0.3,
            weapon,
            'physical',
            (target.x - enemy.x) / d,
            (target.y - enemy.y) / d,
            'core',
            'chalk',
          )
        }
      }
    }
    return impact > 0 ? carried : 0
  }

  /**
   * Tear a wing off a flyer. It spirals to the ground and keeps coming on foot.
   * The side is in the flyer's own frame, which faces the hero.
   */
  private cripple(enemy: Enemy, contact: HitContact | undefined, dx: number, dy: number, weapon: CombatEvent['weapon'] = this.currentWeapon) {
    const fx = this.player.x - enemy.x,
      fy = this.player.y - enemy.y
    const length = Math.hypot(fx, fy) || 1
    const ox = (contact?.x ?? enemy.x - dx * enemy.radius) - enemy.x
    const oy = (contact?.y ?? enemy.y - dy * enemy.radius) - enemy.y
    // Local +X faces (fy, -fx) on the ground when the model looks along (fx, fy).
    const height = batHeight(enemy)
    enemy.crippled = (ox * fy - oy * fx) / length >= 0 ? 1 : -1
    enemy.liftSpeed = 1.6
    enemy.chargeTime = 0
    enemy.telegraph = 0
    enemy.attackTimer = Math.max(enemy.attackTimer, 1.1)
    const event = this.emit('sever', enemy.x, enemy.y, height, enemy.crippled, dx, dy, weapon)
    if (event) {
      event.message = 'wing'
      event.enemyKind = enemy.kind
      event.hunter = enemy.hunter
      event.targetId = enemy.id
      event.targetGeneration = enemy.generation
    }
  }

  /** At half health the king tears its court out of the ground. */
  private callTheDead(king: Enemy) {
    king.secondPhase = true
    this.emit('rupture', king.x, king.y, 0.16, 2.6, 0, 0, 'enemy', 'fire')
    const bearing = Math.atan2(king.y - this.player.y, king.x - this.player.x)
    const distance = Math.max(3.4, Math.hypot(king.x - this.player.x, king.y - this.player.y))
    for (let i = 0; i < 5; i++) this.spawnEnemy('grunt', distance + (i % 2) * 0.8, bearing + (i - 2) * 0.34, 'bones')
  }

  private releaseEnemy(enemy: Enemy) {
    if (this.burrow.foe === enemy) {
      // Release the pooled enemy on impact, keep Liv's follow-through clock.
      if (this.burrow.grip.phase === 'shot') this.burrow.foe = undefined
      else this.burrow.clear()
    }
    // A recycled enemy slot must never inherit a pending pulse.
    if (this.choir) {
      const { leader, members } = this.choir
      const slot = members.indexOf(enemy)
      if (slot >= 0) members.splice(slot, 1)
      if (leader === enemy || !members.length) this.choir = undefined
    }
    if (this.hunter === enemy) this.hunter = undefined
    if (this.scarab === enemy) this.scarab = undefined
    if (enemy.temper) this.champions.splice(this.champions.indexOf(enemy), 1)
    enemy.captainCast = undefined
    enemy.active = false
    enemy.health = 0
    enemy.telegraph = 0
    const index = this.activeEnemies.indexOf(enemy)
    if (index !== -1) this.activeEnemies.splice(index, 1)
    this.enemyFree.push(enemy.id)
  }

  private kill(
    enemy: Enemy,
    weapon: WeaponId | 'enemy',
    element: ElementId,
    dx: number,
    dy: number,
    zone: HitZone,
    powerId?: PowerEffectId,
    cause?: string | { lingering: string | undefined },
    eccentricity = 0,
    impact = 0,
    bladeCut?: Cut,
    bladeStep?: number,
    strike?: CombatEvent,
    directHead = false,
  ) {
    if (this.guardian?.foe === enemy) {
      this.guardian.check(this.player)
      return
    }
    const source = typeof cause === 'object' ? cause.lingering : cause
    const fires = this.fireWatch
    if (fires?.defend(this.player, enemy)) {
      const post = fires.sites[fires.index - 1]
      const cue = this.emit('checkpoint', post.x, post.y, 0.6)
      if (cue) cue.message = fires.complete ? 'Four fires secured · Passage open' : 'Fire secured · ' + fires.index + ' / ' + fires.sites.length
    }
    this.kills++
    const slainBreed = countHunt(this.hunt, enemy, strike?.section === 'horn' ? 'horn' : zone, element, weapon, powerId, source, directHead)
    if (!this.sounding && this.route && this.stage === 1 && this.profileRun && this.level === 1 && this.kills <= 30) this.xp++
    if (enemy.kind === 'wing') {
      if (enemy.bug !== 'gorefly') this.wingKills++
      this.count('flyers')
    }
    if (enemy.kind === 'boss') this.count('wardens')
    if (enemy.temper) this.count('champions')
    if (element === 'fire') this.count('burned')
    if (slainBreed && THE_DEAD.includes(slainBreed)) this.count('dead')
    if (powerId) this.count('powers')
    else if (weapon === 'enemy') this.count('field')
    else if (source !== 'level' && source !== 'garb' && source !== 'pet' && source !== 'conductor') {
      if (weapon === 'katana') this.count('cuts')
      else if (weapon !== 'censer') this.count('bullets')
    }
    if (this.cardLevels.splinters && !powerId && source !== 'level' && weapon !== 'enemy')
      this.arsenal.splinter(
        enemy.x,
        enemy.y,
        enemy.id,
        (9 + 5 * (this.weight('splinters') + this.pathRank('splinters', 'p1'))) * (fused(this.cardLevels, 'splinters') ? 1.4 : 1),
        this.ground,
      )
    if (this.attuned === 'ember' && ++this.attunedCount >= 10) this.attune(enemy)
    this.fillFeats(
      enemy.kind === 'boss' || enemy.breed === 'king' ? 12 : enemy.temper ? 8 : enemy.kind === 'brute' ? 3 : 1,
    )
    // Credit the lethal hit directly. A secondary power kill in the same tick
    // must not count as another victim of a bloom or a storm stone.
    const trap = source === 'stone' || source === 'rockfall' || source === 'bloom' || source === 'teeth' || source === 'urn'
    if (trap) this.trapKills++
    if (this.trial?.id === 'snare' && (trap || source === 'timber')) this.trial.progress++
    // A power can carry the drawn katana for rendering. Steel Only uses
    // the same actual blade credit as the hunt ledger.
    this.countTrial(enemy, weapon === 'katana' && !enemy.practiceDummy && creditedToWeapon(weapon, powerId, source))
    if (this.calling) this.giftOnKill(enemy)
    if (this.herla && this.tick >= this.hornUntil && ++this.hornCount >= HORN.kills) this.soundHorn()
    if (this.wicker && (enemy.statusTime > 0 || enemy.chill > 0 || element === 'fire' || element === 'poison')) {
      const husk = this.husks[this.nextHusk]!
      this.nextHusk = (this.nextHusk + 1) % this.husks.length
      husk.x = enemy.x
      husk.y = enemy.y
      husk.at = this.tick + 7
      husk.element =
        enemy.statusTime > 0 && enemy.statusElement !== 'physical'
          ? enemy.statusElement
          : element === 'physical'
            ? 'ice'
            : element
    }
    const frenzy = this.cardLevel('frenzy')
    if (frenzy) {
      this.frenzyStacks = Math.min(
        Math.round(3 * this.weight('frenzy')) + this.pathRank('frenzy', 'p2'),
        this.frenzyStacks + 1 + (this.frenzyStacks ? 0 : this.pathRank('frenzy', 'p3')),
      )
      this.frenzyTime = 3 + 0.5 * this.pathRank('frenzy', 'p1')
    }
    this.charge = Math.min(
      12,
      this.charge +
        (1 + this.resonance + (this.skills.includes('surge') ? 0.35 : 0) + 0.2 * this.weight('focus') + 0.06 * this.pathRank('focus', 'p1')) *
          (1 + this.gem(3, weapon) / 100),
    )
    if (enemy.kind === 'brute' || enemy.kind === 'boss')
      this.charge = Math.min(12, this.charge + 0.75 * this.pathRank('focus', 'p2'))
    // Siphon has its own six-kill cadence even when Quick pulse is equipped.
    if (this.kills % 6 === 0 && this.skills.includes('siphon'))
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 3)
    if (this.canSpecial && this.cardLevels.wildspark && this.omens.defeat(enemy,this.pathRanks.wildspark)) {
      const weight = this.weight('wildspark'), mods = this.pathRanks.wildspark
      this.charge = Math.min(12, this.charge + sparkGain(weight,mods))
      this.player.specialCooldown = Math.max(0, this.player.specialCooldown - sparkHaste(weight,mods))
      this.player.guard = Math.min(this.player.maxGuard, this.player.guard + 3 * (mods?.p5 ?? 0))
      // A single area hit may complete many streaks. Keep each reward
      // but let overlapping sparks share one short visual and sound.
      if (this.tick >= this.omens.sparkCue) {
        this.omens.sparkCue = this.tick + 12
        this.omenCue('wildspark', .88)
      }
    }
    if (this.cardLevels.vamp && this.kills % (6 - this.pathRank('vamp', 'p2')) === 0) {
      const p = this.player
      const rescue = p.health < p.maxHealth * 0.3 ? 4 * this.pathRank('vamp', 'p4') : 0
      p.health = Math.min(p.maxHealth, p.health + 3 * this.weight('vamp') + 2 * this.pathRank('vamp', 'p1') + rescue)
      p.guard = Math.min(p.maxGuard, p.guard + 4 * this.pathRank('vamp', 'p3'))
      this.charge = Math.min(12, this.charge + 0.5 * this.pathRank('vamp', 'p5'))
    }
    this.releaseEnemy(enemy)
    const spec = ENEMIES[enemy.kind]
    this.addScore(
      enemy.breed === 'king' ? 600 : enemy.kind === 'boss' ? 1250 : enemy.kind === 'brute' ? 115 : 52,
      'kill',
    )
    const event = this.emit(
      'kill',
      enemy.x,
      enemy.y,
      (enemy.breed ?? enemy.guise) === 'mothman' ? batHeight(enemy) : enemy.z + 0.7,
      spec.health,
      dx,
      dy,
      weapon,
      element,
      zone,
      enemy.kind,
    )
    if (event) {
      // A replacement may take the same pool slot before the renderer sees this kill.
      event.round = strike?.round
      event.scatter = strike?.scatter
      event.woundId = strike?.woundId
      event.primed = !!strike?.primed
      event.tissue = strike?.tissue
      event.strikeCount = strike?.strikeCount
      event.edge = strike?.edge
      event.responseVariant = strike?.responseVariant
      event.affinity = strike?.affinity
      event.section = strike?.section
      event.limbPoint = strike?.limbPoint
      event.blastRadiusFraction = strike?.blastRadiusFraction
      event.pelletTravel = strike?.pelletTravel
      event.openedPayload = strike?.openedPayload
      event.priorPasses = strike?.priorPasses
      // Only the hit owns the exit coordinates, to avoid casting the same spray twice.
      event.perforated = strike?.perforated
      event.grouping = strike?.grouping
      event.trauma = strike?.trauma
      event.rank = strike?.rank
      event.defeatedRadius = enemy.radius
      event.missingLegs = enemy.missingLegs
      event.spiderLeg = strike?.spiderLeg
      if (enemy.shrike && enemy.chargeTime) {
        event.diveX = enemy.chargeX
        event.diveY = enemy.chargeY
      }
      event.source = source
      if (typeof cause === 'object' || source === 'bleed') event.lingering = true
      event.eccentricity = eccentricity
      event.bladeCut = bladeCut
      event.bladeStep = bladeStep
      event.practiceDummy = enemy.practiceDummy
      event.hunter = enemy.hunter
      event.breed = enemy.breed
      event.guise = enemy.guise
      event.gilded = !!enemy.gilded
      event.denizen = enemy.denizen
      event.bug = enemy.bug
      event.targetId = enemy.id
      event.targetGeneration = enemy.generation
      if (enemy.bug) event.lostWing = this.flies.lostWing[enemy.id]
      else if ((enemy.breed ?? enemy.guise) === 'mothman') event.lostWing = enemy.crippled || enemy.lostArm
      event.powerId = powerId
      if (!strike) this.responses.stamp(event,true)
    }
    if (this.pursuit) return
    if (enemy.gilded) return this.crackScarab(enemy.x, enemy.y, dx, dy)
    if (enemy.bug && this.flies.fallen(enemy)) this.breakSweep(enemy.x, enemy.y)
    // The killing blow throws the drops: heavier weapons and harder hits send them
    // farther and spin them faster. Burning or poison leaves them close.
    const push = dx || dy ? (weapon === 'enemy' ? 0.5 : THROW[powerId ?? weapon]) : 0.12
    const force = limit(
      push * (0.55 + 0.45 * Math.min(1, impact / enemy.maxHealth)) + (zone === 'head' ? 0.08 : 0),
      0,
      1,
    )
    const grade =
      enemy.kind === 'boss'
        ? this.stage === 3 || (this.endless && this.depth >= 2)
          ? 5
          : 4
        : enemy.hunter || enemy.breed === 'king'
          ? 4
          : Math.min(
              3,
              (enemy.breed ? fieldSpec(enemy.breed, enemy.raider).grade : enemy.bug ? BUGS[enemy.bug].grade : RUNE_GRADE[enemy.kind]) +
                (this.scatter() < LUCKY_RUNE + 0.004 * this.fieldLuck ? 1 : 0),
            )
    this.spawnPickup(
      enemy.x,
      enemy.y,
      'xp',
      enemy.swarm ? Math.ceil(RUNE_XP[grade] / 3) : RUNE_XP[grade],
      dx,
      dy,
      force,
      // Champions keep the XP roll of their species but announce the tougher
      // fight with at least an epic shell. Their bonus loot is in the chest.
      enemy.temper ? Math.max(3, grade) : grade,
    )
    const drop = this.fieldYield.pocket(enemy, this.random(), this.pockets,
      this.route && this.activePickups.length < PILE_AT - 1)
    if (drop) {
      // A dry streak's extra drop has its own flight, never a new roll
      // for a later rune, dodge or card. It still has to be picked up.
      const saved = this.scatterState
      if (drop.extra) this.scatterState = (saved ^ this.kills ^ 0x7d267d3b) || 1
      this.spawnPickup(enemy.x, enemy.y, drop.kind, drop.amount, dx, dy, force * 0.6)
      if (drop.extra) this.scatterState = saved
    }
    const supply = this.random()
    if (
      this.inTrainingOpening &&
      !this.trainingRecoveryDropped &&
      enemy.kind === 'grunt' &&
      this.player.maxHealth - this.player.health >= 7
    ) {
      this.trainingRecoveryDropped = true
      this.spawnPickup(enemy.x, enemy.y, 'health', 16, dx, dy, force * 0.5)
    } else if (supply < (this.route && this.phase === 3 ? 0.022 : this.expedition ? 0.034 : 0.11)) {
      this.spawnPickup(enemy.x, enemy.y, 'health', 12, dx, dy, force * 0.5)
    }
    if (supply > 0.84) this.refillAmmo(0.08 + 0.07 * this.pathRank('stock', 'p5') + this.salvageBoost)
    const chest: ChestSource | undefined = enemy.temper || enemy.breed === 'cantor'
      ? 'champion'
      : enemy.breed === 'king'
        ? 'king'
        : enemy.hunter
          ? 'hunter'
          : enemy.kind === 'boss' && this.endless
            ? 'warden'
            : undefined
    if (chest && (chest !== 'hunter' || !this.hunterPaid || this.fortune() < HUNTER_CHEST)) {
      if(chest==='hunter') this.hunterPaid=true
      if (enemy.temper) {
        this.championsSlain++
        this.spill(carries(enemy.breed ?? enemy.guise, enemy.kind, enemy.hunter), 5 + this.stage, enemy.x, enemy.y, dx, dy)
      }
      const floor = chest === 'warden' ? 3 : isCaptain(enemy.temper) ? 2
        : chest === 'champion' ? Math.min(2, Math.floor(this.stage / 2)) : 2
      this.dropChest(enemy.x, enemy.y, chest, floor, chest === 'warden' ? 'sealed' : 'burst')
    }
    // The great hunters carry what holds a weapon together.
    if ((enemy.hunter || enemy.breed === 'king') && this.traps.length && this.fortune() < 0.35)
      this.spawnPickup(enemy.x, enemy.y, 'coupling', 1, dx, dy, force * 0.6)
    if (enemy.kind === 'boss' && this.endless) {
      // A depth Warden pays out but never ends the dive.
      this.securedLoot.essence += 2 + this.depth
      this.spawnPickup(enemy.x, enemy.y, 'coupling', 1, dx, dy, 0.4)
      this.spawnPickup(enemy.x, enemy.y, 'find', 1, dx, dy, 0.5, Math.min(5, 1 + this.depth))
      this.addScore(400 * this.depth, 'warden')
      this.emit(
        'checkpoint',
        enemy.x,
        enemy.y,
        0,
        this.depth,
        0,
        0,
        this.currentWeapon,
        'physical',
        'core',
        undefined,
        'Warden down',
      )
      return
    }
    if (enemy.kind !== 'boss') return
    this.host.leave(this.hostBody)
    // The Warden falls and the run is over: what it carried goes straight into the bag.
    if (this.traps.length) {
      this.spoils.couplings += 1 + threatCouplings(this.threat)
      this.bagFind(this.stage + threatGrade(this.threat) + Number(this.fortune() < 0.3))
    }
    this.securedLoot.essence += Math.round((10 + this.stage * 3) * threatPay(this.threat))
    this.securedLoot.ore += 6 + this.stage
    if (!this.finale) this.followKeeper()
  }

  private followKeeper() {
    // At the last anchorage the clock and the fight are over. The final
    // crossing is earned by walking to the boat, never through a menu.
    if (this.sounding && this.afterIndex === 7 && !this.sounding.boarding) {
      this.objectives[2] = this.sounding.beginBoarding()
      this.player.invulnerable = 2
      this.player.blocking = false
      this.dodgeWindow = this.counterTimer = this.focusTicks = 0
      this.dashTimer = this.lungeTicks = this.player.z = this.player.reloadTimer = 0
      this.atHand = undefined
      this.rift = null
      this.frostFields.length = 0
      this.traps.length = this.altars.length = 0
      this.shafts.clear()
      this.clearForms()
      this.burrow.clear()
      this.terrainPowers.clear()
      this.arsenal.clear()
      return
    }
    if (this.sounding) this.sounding.rescued = true
    this.status = 'victory'
  }

  private parry(power: number) {
    this.answer(power)
    if (this.origin.patterns?.katana?.guard && this.currentWeapon === 'katana') this.breakerUntil = this.tick + 72
    const remaining = this.currentWeapon === 'katana' ? (this.lastCut + MIN_SWORD_TICKS - this.weaponTick) * STEP : 0
    this.attackTimer = Math.max(0, remaining, this.attackTimer - this.gem(5))
    const player = this.player
    this.parryTimer = 0
    this.parrySpent = true
    this.counterTimer = Math.max(this.cyber.rebound ? 1.15 : .8, this.currentWeapon === 'katana' ? this.attackTimer + .1 : 0)
    player.guard = Math.min(player.maxGuard, player.guard + (this.cyber.rebound ? 18 : 10) + 4 * this.pathRank('keeper-oath','p3'))
    if (this.watch === 6) {
      this.garbAct('daybreak', player.x, player.y, 3, 'fire')
      this.shockwave(3, 16 * this.damageScale)
    }
    if (this.bastion) this.shockwave(3.6, 22 * this.damageScale)
    if (this.cardLevel('thorns')) {
      player.guard = Math.min(player.maxGuard, player.guard + 3 * this.pathRank('thorns', 'p4'))
      this.charge = Math.min(12, this.charge + 0.5 * this.pathRank('thorns', 'p5'))
      this.shockwave(3.2 + 0.25 * this.pathRank('thorns', 'p1'),
        12 * this.strength('thorns') + 5 * this.pathRank('thorns', 'p2'),
        player, 15 * (1 + 0.12 * this.pathRank('thorns', 'p3')))
    }
    if (this.skills.includes('mirror')) this.charge = Math.min(12, this.charge + 2)
    this.addScore(85, 'parry')
    this.emit('parry', player.x, player.y, 0.9, power, player.aimX, player.aimY, this.currentWeapon, 'electric')
  }

  // The guard turns toward whatever will land first: a hostile shot on its way in, an
  // attacker winding up, or simply the closest enemy. Raising it snaps; holding it tracks.
  private guardAim(raise: boolean) {
    const p = this.player
    let best = Infinity,
      tx = 0,
      ty = 0
    for (const shot of this.activeProjectiles) {
      if (shot.friendly) continue
      const dx = shot.x - p.x,
        dy = shot.y - p.y
      if (dx * dx + dy * dy > 81 || shot.life <= 0) continue
      // Predict with current footwork, refreshed each tick. The last partial life tick
      // still travels a whole step. Face the actual impact velocity, as facing() does.
      const horizon = Math.ceil(shot.life / STEP) * STEP
      const time = collisionTime(
        dx, dy, (shot.vx - this.moveVX) * horizon, (shot.vy - this.moveVY) * horizon,
        0, 0, p.radius + shot.radius,
      )
      const eta = time * horizon
      if (eta < best && shot.vx * shot.vx + shot.vy * shot.vy > 0) {
        best = eta
        tx = -shot.vx
        ty = -shot.vy
      }
    }
    for (const e of this.activeEnemies) {
      const dx = e.x - p.x,
        dy = e.y - p.y,
        distance2 = dx * dx + dy * dy
      if (distance2 > 4.5 * 4.5 || distance2 < 1e-6) continue
      const d = Math.sqrt(distance2)
      const eta = e.shrike && e.chargeTime ? d / diveSpeed : (d * (e.telegraph > 0 ? 0.35 : 1)) / 3
      if (eta < best) {
        best = eta
        tx = dx
        ty = dy
      }
    }
    if (!Number.isFinite(best)) return false
    const want = Math.atan2(ty, tx),
      now = Math.atan2(p.aimY, p.aimX)
    const turn = Math.atan2(Math.sin(want - now), Math.cos(want - now))
    const step = raise ? Math.abs(turn) : 20 * STEP
    const next = now + Math.sign(turn) * Math.min(Math.abs(turn), step)
    p.aimX = Math.cos(next)
    p.aimY = Math.sin(next)
    return true
  }

  private facing(x: number, y: number) {
    return this.player.blocking && x * this.player.aimX + y * this.player.aimY >= 0.26 * Math.hypot(x, y)
  }

  private shockwave(radius: number, damage: number, p: { x: number; y: number } = this.player, impulse = 15) {
    const wave = this.emit('surge', p.x, p.y, 0.1, radius)
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const e = this.activeEnemies[i]
      const dx = e.x - p.x,
        dy = e.y - p.y,
        d = Math.max(0.001, Math.hypot(dx, dy))
      if (d > radius) continue
      e.telegraph = 0
      if (e.breed) e.strike = undefined
      e.captainCast = undefined
      e.knockX = (dx / d) * impulse
      e.knockY = (dy / d) * impulse
      this.hit(e, damage, this.currentWeapon, 'physical', dx / d, dy / d, 'core', 'level')
    }
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const shot = this.activeProjectiles[i]
      if (!shot.friendly && Math.hypot(shot.x - p.x, shot.y - p.y) < radius) this.releaseProjectile(i, shot)
    }
    return wave
  }

  // Only the lethal contact knows the real attacker. A ground slam or a
  // lingering field has no projectile and must never inherit an earlier hit.
  private killingBlow(source?: string, origin?: Enemy | Projectile) {
    if (source === 'slime') return BUGS.spitter.name
    if (source === 'host') return SPECIES.bockfot.name
    if (source === 'Shrike') return 'wing'
    if (source) return source
    if (!origin) return ''
    if ('friendly' in origin && origin.emitter === 'grey' && origin.element === 'poison') return RAIDERS.thornbinder.name
    if ('friendly' in origin)
      return origin.bossVolley && this.route ? this.wardenName : 'shot'
    if (origin.hunter) return 'hunter'
    if (origin.kind === 'boss' && this.route) return this.wardenName
    return origin.guise ? SPECIES[origin.guise].name : origin.kind
  }

  private hurt(damage: number, defended: boolean, source?: string, dx = 0, dy = 0, origin?: Enemy | Projectile) {
    if (this.dodgeWindow) this.evade(damage)
    const player = this.player
    if (this.finale || this.guardian?.finishing || player.invulnerable > 0 || this.status !== 'active' || this.inCamp)
      return
    if (!this.pursuit && this.dodgeChance > 0 && this.scatter() < this.dodgeChance) return this.sidestep(dx, dy)
    if (this.attuned === 'tide' && this.tick >= this.attunedReady && !this.pursuit) {
      // The wave takes the whole blow.
      this.attunedReady = this.tick + ATTUNED_TIDE
      player.invulnerable = 0.5
      this.areaPower('nova', player.x, player.y, 3, 14, 'ice')
      return
    }
    if (this.calling === 'keeper' && this.tick >= this.giftReady && !this.pursuit) {
      this.giftReady = this.tick + 540 - 30 * this.pathRank('keeper-gift','p1')
      player.invulnerable = 0.6 + 0.1 * this.pathRank('keeper-gift','p2')
      player.health = Math.min(player.maxHealth, player.health + 3 * this.pathRank('keeper-gift','p5'))
      const radius = 3.2 + 0.6 * this.pathRank('keeper','p2') + 0.4 * this.pathRank('keeper-gift','p3')
      this.emitFeat('whitewall', player.x, player.y, radius, 1)
      this.shockwave(radius, (24 + 4 * this.pathRank('keeper-gift','p4')) * this.giftStrength() * this.damageScale)
      return
    }
    if (this.pet?.guard(this.pack, this.elapsed, dx / (Math.hypot(dx, dy) || 1), dy / (Math.hypot(dx, dy) || 1))) {
      player.invulnerable = 0.5
      return
    }
    if (this.trial?.id === 'unscathed') this.endTrial(false)
    // Only the prepared first crossing has a ward. Scale incoming force
    // before block and armour, keeping the wound/charge rules separate.
    if (this.hearthWard) damage *= 1 - WARD_REDUCTION
    // In Endless the wardens hit harder with every minute, so survival has an end.
    damage *=
      BALANCE.incoming * (this.eclipse ? eclipseDamage : this.hard ? hardDamage : 1) * (this.endless ? endlessThreat(this.elapsed, ENDLESS_SHARPENS) : threatDamage(this.threat))
    if (!this.sounding && this.route && this.stage === 1) damage *= 0.74 + 0.26 * Math.min(1, this.elapsed / 150)
    // Give the first two cards room to land before crossfire reaches full strength.
    // Blend back into the existing map curve without a step at the 90-second mark.
    if (!this.sounding && this.route && this.profileRun && !this.trainingOpening && this.stage === 1 && this.elapsed < OPENING_SECONDS) {
      const t = Math.max(0, (this.elapsed - 50) / (OPENING_SECONDS - 50))
      damage *= 0.35 + 0.65 * t * t * (3 - 2 * t)
    }
    if (this.route) damage *= ROUTE_DAMAGE[this.stage - 1]
    // The first archive is accessible with just the starting blade. Its
    // three seals grant protection as long as Liv keeps them intact.
    const chalkWard = this.chalkWard
    if (this.passage) damage *= chalkWard ? (this.passage.intact === 3 ? .26 : .4)
      : this.passage.archive ? .7 : .55
    if (this.tick < this.risingGuard && this.currentWeapon === 'katana') damage *= 0.55
    if (this.tick < this.breathUntil) damage *= 0.65 - 0.05 * this.pathRank('two-breaths', 'p2')
    if (this.stillTicks === this.steadyTicks) damage *= 1 - 0.04 * this.pathRank('still-hand', 'p4')
    if (this.tick < this.sunWard) damage *= 0.7
    if (this.cardLevels.ironheart && player.health < player.maxHealth * ironThreshold(this.pathRanks.ironheart)) {
      damage *= 1 - ironResist(this.weight('ironheart'), this.pathRanks.ironheart)
      if (this.tick >= this.ironCue && damage > 0) {
        const pulse = this.emit('power', player.x, player.y, .74, 1)
        if (pulse) pulse.source = 'ironheart'
        this.ironCue = this.tick + 180
      }
    }
    damage *= 1 - 0.012 * this.grit
    if (this.calling === 'keeper')
      damage *= 1 - Math.min(0.5, this.oath('keeper') + 0.015 * this.pathRank('keeper-oath','p1') +
        (player.guard >= player.maxGuard ? 0.025 * this.pathRank('keeper-oath','p5') : 0))
    if (player.health < player.maxHealth * 0.5)
      damage *= 1 - 0.04 * this.pathRank('reaver-gift','p4') - 0.03 * this.pathRank('reaver-oath','p4')
    if (this.relic.id === 'whitewall') damage *= 0.45
    if (
      this.rite.id === 'standingstones' &&
      Math.hypot(player.x - this.rite.x, player.y - this.rite.y) < STONE_RING + 0.5
    )
      damage *= 0.4 - 0.04 * this.pathRank('keeper-rite','p4')
    if (this.attuned === 'chalk' && player.health < player.maxHealth * 0.4) damage *= 0.7
    if (player.health < player.maxHealth * 0.25) damage *= 1 - 0.03 * this.pathRank('vital', 'p5')
    if (this.petSignal.kind === 'danger' && this.petSignal.until > this.tick)
      damage *= 1 - 0.05 * this.pathRank('watch-eye', 'p4')
    if (this.near >= 4) damage *= 1 - 0.04 * this.pathRank('cornered', 'p4')
    if (this.stride >= 1) damage *= 1 - 0.04 * this.pathRank('momentum', 'p5')
    const blocked = defended && player.guard > 0
    if (blocked) {
      player.guard = Math.max(
        0,
        player.guard -
          damage * 1.25 * (this.currentWeapon === 'katana' && this.origin.patterns?.katana?.guard ? 1.08 : 1),
      )
      damage *= guardDamageScale
    }
    if (this.hitWards && damage > 0) {
      this.hitWards--
      this.emit('surge', player.x, player.y, 0.18, 1.2)
      player.invulnerable = 0.44
      return
    }
    if ((this.storedHealth > 0 || this.gradeShield > 0) && damage > 0) {
      damage = Math.max(0, damage - this.storedHealth - this.gradeShield)
      this.storedHealth = 0
      this.gradeShield = 0
      this.emit('surge', player.x, player.y, 0.18, 1.2)
      if (!damage) {
        player.invulnerable = 0.44
        return
      }
    }
    const ward = this.leafWard
    if (damage > 0 && ward && this.tick < ward.until && ward.left > 0) {
      const absorbed = Math.min(ward.left, damage)
      ward.left -= absorbed
      damage -= absorbed
      player.guard = Math.min(player.maxGuard, player.guard + ward.guard)
      if (!ward.left) player.health = Math.min(player.maxHealth, player.health + ward.mend)
      const block = this.emit('power', player.x, player.y, .6, ward.left ? .75 : 1.4, dx, dy)
      if (block) {
        block.source = 'greenward'
        block.powerPhase = 'impact'
      }
      if (!damage) {
        player.invulnerable = .44
        return
      }
    }
    if (damage > 0 && this.omens.shell) {
      const block = this.omens.block(this.weight('runeshell'),player.health < player.maxHealth*.4,this.pathRanks.runeshell)
      damage = Math.max(0,damage-block)
      this.emit('surge', player.x, player.y, .18, 1.2)
      if (!damage) {
        player.invulnerable = .44
        return
      }
    }
    const health = player.health
    const floor = this.pursuit || this.rite.id === 'bloodmoon' ? 1 : 0
    if (this.hearthWard && health > floor) damage = this.hearthWard.wound(damage, this.tick, this.inDuel)
    if (damage > 0) this.contactTick = this.tick
    player.health = Math.max(floor, health - damage)
    if (player.health < health) {
      this.hitBack?.record(player, health, this.tick)
      this.omens.streak = 0
      if (this.cardLevels.galeheart && player.health > 0) {
        const radius = this.omens.gust(this.tick,player.x,player.y,this.activeEnemies,
          this.weight('galeheart'),this.pathRanks.galeheart)
        if (radius) {
          this.omenCue('galeheart',radius)
          player.dashCooldown = Math.max(0, player.dashCooldown - .2 * this.pathRank('galeheart','p5'))
        }
      }
    }
    // Give Liv room to escape a second overlapping hit in the first expedition.
    // Keep trial, tutorial, Threat and the Warden's own attack windows intact.
    const recovery = this.stoneCrossfire && !this.threat && !this.trainingOpening && !this.trial && !this.bossSpawned
    player.invulnerable = recovery || chalkWard ? .77 : .44
    this.combo = Math.floor(this.combo / 2)
    this.multiplier = Math.max(1, this.multiplier - 2)
    const dir = Math.hypot(dx, dy) || 1
    this.emit(
      'hurt',
      player.x,
      player.y,
      0.75,
      damage,
      dx / dir,
      dy / dir,
      'enemy',
      'physical',
      'core',
      undefined,
      source,
    )
    if (player.health === 0 && !this.spentRescues.lastBreath && this.skills.includes('shelter')) {
      this.spentRescues.lastBreath = true
      player.health = Math.ceil(player.maxHealth * 0.25)
      player.invulnerable = 2
      this.emit('surge', player.x, player.y, 0.1, 3, 0, 0, this.currentWeapon, 'ice', 'core', undefined, 'Last Breath')
    }
    const wind = this.cardLevel('second-wind')
    if (player.health === 0 && wind && !this.spentRescues.secondWind) {
      this.spentRescues.secondWind = true
      const share = 0.2 + 0.1 * this.weight('second-wind') + 0.05 * this.pathRank('second-wind', 'p1')
      player.health = Math.min(player.maxHealth, Math.ceil(player.maxHealth * share))
      player.invulnerable = 2.5 + 0.5 * this.pathRank('second-wind', 'p2')
      player.dashCooldown = Math.max(0, player.dashCooldown - this.pathRank('second-wind', 'p3'))
      this.charge = Math.min(12, this.charge + 3 * this.pathRank('second-wind', 'p4'))
      this.storedHealth += 10 * this.pathRank('second-wind', 'p5')
      this.emit('surge', player.x, player.y, 0.1, 3, 0, 0, this.currentWeapon, 'fire', 'core', undefined, 'Second Wind')
    }
    if (player.health === 0 && this.barrow && !this.spentRescues.barrow) this.refuseDeath()
    if (!player.health && this.keepsake === 7 && !this.spentRescues.buoy) {
      this.spentRescues.buoy = true
      player.health = Math.min(12, player.maxHealth)
      player.invulnerable = 2
      this.emit('surge', player.x, player.y, .1, 3, 0, 0, this.currentWeapon, 'ice', 'core', undefined, 'Rescue Nine')
    }
    if (player.health === 0) {
      this.fallenTo = this.killingBlow(source, origin)
      this.defeatMove = origin && lastAttack(origin, this.inTrainingOpening)
      if (this.defeatMove) {
        this.defeatGuard = {
          side: attackSide(dx, dy, player.aimX, player.aimY),
          damage,
          health,
          state: !this.canBlock ? 'locked' : blocked ? 'blocked' : player.blocking ? 'outside' : 'down',
          heldTicks: this.guardRaised === undefined ? undefined : this.tick - this.guardRaised,
          spent: this.guardRaised !== undefined && this.parrySpent,
          window: this.skills.includes('mirror') ? MIRROR_GUARD_TIME : GUARD_TIME,
        }
      }
      this.endReason = 'defeat'
      this.status = 'dead'
    }
  }

  private garbAct(
    what: 'horn' | 'refusal' | 'husk' | 'reflection' | 'tide' | 'ward' | 'daybreak',
    x: number,
    y: number,
    power: number,
    element: ElementId,
  ) {
    const event = this.emit('garb', x, y, 0.1, power, 0, 0, this.currentWeapon, element)
    if (event) event.source = what
  }
  /** Six pieces of Herla: the hunt is on. */
  private soundHorn() {
    const { x, y } = this.player
    this.hornCount = 0
    this.hornUntil = this.tick + HORN.seconds * 60
    this.garbAct('horn', x, y, HORN.seconds, 'physical')
  }
  /** Six pieces of Barrow: the king does not lie down. */
  private refuseDeath() {
    const player = this.player
    this.spentRescues.barrow = true
    player.health = Math.ceil(player.maxHealth * REFUSAL.life)
    player.invulnerable = 2.6
    this.garbAct('refusal', player.x, player.y, REFUSAL.reach, 'ice')
    this.shockwave(3.2, 10 * this.damageScale)
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]!
      const dx = foe.x - player.x,
        dy = foe.y - player.y,
        d = Math.hypot(dx, dy) || 1
      if (d > REFUSAL.reach) continue
      foe.chill = Math.max(foe.chill, foe.kind === 'boss' ? 1.4 : REFUSAL.chill)
      this.hit(foe, REFUSAL.damage * this.damageScale, this.currentWeapon, 'ice', dx / d, dy / d, 'core', 'garb')
    }
  }
  /** Six pieces of Wicker: what killed the foe leaps from its husk to those beside it. */
  private burstHusks() {
    for (const husk of this.husks) {
      if (husk.at !== this.tick) continue
      husk.at = -1
      this.garbAct('husk', husk.x, husk.y, HUSK.reach * this.area, husk.element)
      let left = HUSK.most as number
      for (let i = this.activeEnemies.length - 1; i >= 0 && left; i--) {
        const foe = this.activeEnemies[i]!
        const dx = foe.x - husk.x,
          dy = foe.y - husk.y,
          d = Math.hypot(dx, dy) || 1
        if (d > HUSK.reach * this.area || foe.gilded) continue
        left--
        this.hit(foe, HUSK.damage * this.damageScale, this.currentWeapon, husk.element, dx / d, dy / d, 'core', 'garb')
        if (foe.active) foe.statusTime = Math.max(foe.statusTime, HUSK.seconds)
      }
    }
  }

  /** Ghost Step: the blow finds air. Liv slips across its line and stays untouchable for a breath. */
  private sidestep(dx: number, dy: number) {
    const player = this.player
    const length = Math.hypot(dx, dy)
    const x = length > 0.01 ? dx / length : -player.aimX,
      y = length > 0.01 ? dy / length : -player.aimY
    // Slip to the side she already leans towards.
    const side = this.moveVY * x - this.moveVX * y >= 0 ? 1 : -1
    this.lungeTicks = 9
    const stride = 0.1 + (this.pathRank('dodge', 'p3') + this.pathRank('winter-oath', 'p3')) / 60
    this.lungeX = -y * side * stride
    this.lungeY = x * side * stride
    player.invulnerable = 0.36 + 0.06 * (this.pathRank('dodge', 'p2') + this.pathRank('winter-oath', 'p4'))
    player.guard = Math.min(player.maxGuard, player.guard + 4 * (this.pathRank('dodge', 'p4') + this.pathRank('winter-oath', 'p5')))
    player.dashCooldown = Math.max(0, player.dashCooldown - 0.18 * this.pathRank('dodge', 'p5'))
    this.dodges++
    this.count('slips')
    this.addScore(20, 'dodge')
    this.emit('sidestep', player.x, player.y, 0.3, side, -y * side, x * side)
    if (fused(this.cardLevels, 'dodge')) {
      player.dashCooldown = 0
      this.shockwave(2.6, 16 * this.damageScale)
    }
  }

  /** Extra damage for automatic powers from Convergence and, once evolved, Apex. */
  private powerBoost(powerId: PowerEffectId, rank = this.cardLevel(powerId), quality = this.quality[powerId] ?? 0, borrowed = false) {
    let boost = 1 + 0.03 * this.pathRank('singer-oath','p2')
    if (!borrowed) boost += 0.12 * this.pathRank(powerId, 'focus') + 0.03 * (this.allocations[powerId]?.force ?? 0)
    boost *= (1 + 0.04 * Math.max(0, rank - 5)) * (1 + POWER_QUALITY * quality)
    if (powerId === 'lightning' || powerId === 'waterfall')
      boost *= 1 + 0.026 * Math.max(0, this.strength('storm-tide') - 1)
    if (!borrowed && (powerId === 'aura' || powerId === 'meteor')) boost *= 1 + 0.03 * Math.max(0, this.strength('firestorm') - 1)
    if (powerId === 'aura') boost *= 1 + 0.07 * this.pathRank('firestorm', 'p3')
    if (this.cardLevel('convergence') > 0) {
      let count = 0
      for (const id of SURVIVOR_POWERS) if (this.powerLevels[id] > 0) count++
      boost *= 1 + (0.05 + 0.004 * (this.strength('convergence') - 1) + 0.003 * this.pathRank('convergence', 'p1')) * (count - Number(this.solarEclipse))
    }
    if (this.skills.includes('array')) boost *= 1.08
    if (this.skills.includes('apex') && powerId !== 'shock' && rank >= MAX_RANK) boost *= 1.25
    const arm = !borrowed && powerId !== 'shock' && this.study?.partners[powerId]
    if (arm && this.loadout.includes(arm) && this.cardLevel(powerId)) boost *= 1.06
    return !this.profileRun || powerId === 'shock' ? boost : boost * 0.78
  }

  private addScore(points: number, source: string) {
    if (this.chainTimer === 0) this.combo = 0
    const variety = source === this.lastSource ? 1 : 1.28
    this.lastSource = source
    this.combo += source === 'parry' || source === 'objective' ? 3 : 1
    if (this.combo > this.bestChain) this.count('chain', (this.bestChain = this.combo))
    this.chainTimer = 3.25
    this.multiplier = Math.min(12, Math.max(this.multiplier, 1 + Math.floor(this.combo / 5)))
    this.score += Math.round(points * variety * this.multiplier * this.depthBonus)
  }

  /**
   * Throw a drop out of a falling foe. It leaves along the killing blow,
   * spread a little to either side, and travels 0.1 to 2.5 m depending on the
   * blow's force before gravity, a low bounce and grass friction settle it.
   */
  private spawnPickup(
    x: number,
    y: number,
    kind: Pickup['kind'],
    value: number,
    dx = 0,
    dy = 0,
    force = 0.3,
    rarity = 0,
    height = DROP_START,
  ) {
    // A neighbouring scrap pile can push the field over PILE_AT.
    // Always draw the same trajectory, even for an instant merge, or
    // this visual optimisation rerolls the next rune grade and dodge.
    const length = Math.hypot(dx, dy)
    const heading =
      (length > 0.01 ? Math.atan2(dy, dx) : this.scatter() * TWO_PI) + (this.scatter() - 0.5) * (1.6 - force * 0.9)
    // Vary the arc without consuming a second random draw from the loot stream.
    const roll = this.scatter()
    const rune = this.profileRun && kind === 'xp'
    if (rune) force = roll < .14 ? .04 : Math.min(1, force * (.72 + .62 * roll))
    const reach = 0.1 + (rune ? 2.64 : 2.4) * force ** 1.5 * (0.8 + 0.2 * roll) * 0.76
    const lift = height > DROP_START ? 0 : 2.6 + 2.4 * force + this.scatter() * 0.6
    const spin = 7 + 19 * force
    const rx = this.scatter() * TWO_PI
    const ry = this.scatter() * TWO_PI
    const rz = this.scatter() * TWO_PI
    const spinX = spin * (0.55 + this.scatter() * 0.9) * (this.scatter() < 0.5 ? -1 : 1)
    const spinY = spin * (0.45 + this.scatter() * 0.9) * (this.scatter() < 0.5 ? -1 : 1)
    const spinZ = spin * (0.35 + this.scatter() * 0.8) * (this.scatter() < 0.5 ? -1 : 1)
    if ((kind === 'xp' || isGood(kind)) && this.activePickups.length >= PILE_AT && this.pile(x, y, kind, value, rarity))
      return
    const id = this.pickupFree.pop()
    if (id === undefined) return
    const pickup = this.pickups[id]
    if (!pickup) return
    pickup.active = true
    pickup.x = x
    pickup.y = y
    pickup.kind = kind
    pickup.value = value
    pickup.rarity = rarity
    pickup.born = this.tick
    pickup.ox = x
    pickup.oy = y
    const flight = (lift + Math.sqrt(lift * lift + 2 * DROP_GRAVITY * height)) / DROP_GRAVITY
    const speed = reach / flight
    pickup.z = height
    pickup.vx = Math.cos(heading) * speed
    pickup.vy = Math.sin(heading) * speed
    pickup.vz = lift
    // Flip and spin on every axis at once; harder blows spin faster.
    pickup.rx = rx
    pickup.ry = ry
    pickup.rz = rz
    pickup.spinX = spinX
    pickup.spinY = spinY
    pickup.spinZ = spinZ
    pickup.landed = false
    pickup.bounces = 0
    pickup.claimed = Math.hypot(this.player.x - x, this.player.y - y) <= this.attractRadius
    pickup.parcel = undefined
    this.activePickups.push(pickup)
    return pickup
  }

  /**
   * A field strewn with runes: the new one joins the nearest that already lies still, which
   * then holds the worth of both. Nothing is lost, and the ground stays readable.
   */
  private pile(x: number, y: number, kind: Pickup['kind'], value: number, rarity: number) {
    // Near by at first. When the ground is nearly full, any distance will do: worth is never thrown away.
    let best: Pickup | undefined,
      least = this.activePickups.length > 170 ? Infinity : 81
    for (const other of this.activePickups) {
      if (other.kind !== kind || !other.landed || other.claimed) continue
      const d = (other.x - x) ** 2 + (other.y - y) ** 2
      if (d < least) {
        least = d
        best = other
      }
    }
    if (!best) return false
    best.value += value
    best.rarity = Math.max(best.rarity, rarity)
    return true
  }

  /** Integrate one step of a drop's flight: gravity, bounce, friction and spin. */
  private flyPickup(pickup: Pickup) {
    pickup.vz -= DROP_GRAVITY * STEP
    pickup.z += pickup.vz * STEP
    pickup.x += pickup.vx * STEP
    pickup.y += pickup.vy * STEP
    pickup.rx += pickup.spinX * STEP
    pickup.ry += pickup.spinY * STEP
    pickup.rz += pickup.spinZ * STEP
    // Stay inside the playable ground.
    const limitRadius = this.perimeter ? FIELD_RADIUS - 0.4 : this.arenaRadius - 0.4
    const radius = Math.hypot(pickup.x, pickup.y)
    if (radius > limitRadius) {
      pickup.x *= limitRadius / radius
      pickup.y *= limitRadius / radius
      pickup.vx = pickup.vy = 0
    }
    if (pickup.z > 0 || pickup.vz > 0) return
    pickup.z = 0
    pickup.bounces++
    // First touchdown: a stone clink, brighter for rarer runes. dx carries the grade.
    if (pickup.bounces === 1 && pickup.kind === 'xp')
      this.emit('rune', pickup.x, pickup.y, 0, -pickup.vz, pickup.rarity, 0, this.currentWeapon, 'physical', 'core')
    // Give the first rebound more height without changing when a rune becomes
    // collectible. Only a hard second contact earns a smaller final hop.
    const rune = pickup.kind === 'xp'
    const canHop = !rune || pickup.bounces === 1 || (pickup.bounces === 2 && pickup.vz < -3.08)
    if (pickup.vz < -1.1 && canHop) {
      pickup.vz = rune ? Math.min(3.9, -pickup.vz * (pickup.bounces === 1 ? 0.5 : 0.46)) : -pickup.vz * DROP_BOUNCE
      // Trade horizontal speed for the extra air time. Runes still fall in reach.
      const friction = rune ? 0.41 : DROP_FRICTION
      pickup.vx *= friction
      pickup.vy *= friction
      pickup.spinX *= 0.55
      pickup.spinY *= 0.55
      pickup.spinZ *= 0.55
      return
    }
    pickup.vx = pickup.vy = pickup.vz = 0
    pickup.spinX = pickup.spinY = pickup.spinZ = 0
    pickup.landed = true
  }

  /** A landed drop tips over onto one of its flat faces, keeping its heading. */
  private settlePickup(pickup: Pickup) {
    // Once flat, leave the pose exactly still so the instance buffer can sleep.
    const x = Math.round(pickup.rx / Math.PI) * Math.PI
    const z = Math.round(pickup.rz / Math.PI) * Math.PI
    pickup.rx = Math.abs(x - pickup.rx) < 0.003 ? x : pickup.rx + (x - pickup.rx) * 0.22
    pickup.rz = Math.abs(z - pickup.rz) < 0.003 ? z : pickup.rz + (z - pickup.rz) * 0.22
    if (pickup.z > 0) pickup.z = Math.max(0, pickup.z - STEP * 1.6)
  }

  private updatePickups() {
    const player = this.player
    const radius = this.attractRadius
    const magnet = this.cardLevels['magnet-pill']
    const mods = this.pathRanks['magnet-pill']
    const scheduled = magnet && this.tick >= this.nextMagnet
    if (scheduled) this.nextMagnet = this.tick + magnetTicks(mods)
    // A lantern pulse cannot postpone the next Magnet Pill pulse.
    const pulse = scheduled || this.lightPulse
    const coinRadius = radius + this.pathRank('tooth', 'p3') + .75 * (mods?.p5 ?? 0)
    const runeRadius = radius + (magnet ? magnetReach(this.weight('magnet-pill'), mods) : 0)
    const wave = Math.max(this.lightPulse ? 7 : 0, scheduled ? runeRadius + magnetWave(mods) : runeRadius)
    this.lightPulse = false
    let rang = false
    for (let index = this.activePickups.length - 1; index >= 0; index -= 1) {
      const pickup = this.activePickups[index]
      if (!pickup) continue
      if (!pickup.landed) {
        this.flyPickup(pickup)
        if (!pickup.bounces) continue
      } else this.settlePickup(pickup)
      const dx = player.x - pickup.x
      const dy = player.y - pickup.y
      const attractRadius = pickup.kind === 'coin' ? coinRadius : pickup.kind === 'xp' ? wave : radius
      // An upper bound on the throw distance cheaply rejects distant resting loot.
      // Keep the exact circular test at the boundary, and always honour a claim.
      if (pickup.landed && !pickup.claimed) {
        const far = attractRadius + Math.abs(pickup.x - pickup.ox) + Math.abs(pickup.y - pickup.oy) + 1e-6
        if (Math.abs(dx) > far || Math.abs(dy) > far) continue
      }
      const distance = Math.hypot(dx, dy)
      // A thrown drop still answers a hero who stands within reach of the foe it fell
      // from, so a hard blow never costs loot; it only flies home from farther away.
      const reach = this.profileRun ? attractRadius : attractRadius + Math.hypot(pickup.x - pickup.ox, pickup.y - pickup.oy)
      if (distance > reach && !pickup.claimed) continue
      // A pulse latches only the loose XP it actually touches. Never move
      // a chest or collect XP twice, and still let fresh drops hit the ground.
      if (pulse && pickup.kind === 'xp' && !pickup.claimed && distance <= wave) {
        pickup.claimed = true
        if (!rang) {
          this.emit('magnet', player.x, player.y, .16, wave)
          rang = true
        }
      }
      if (distance > 0.43) {
        const speed = Math.max(pickup.claimed ? 9 : 0, 7.5 + 2.8 * (reach - distance)) *
          (1 + 0.1 * this.pathRank('field', 'p2')) *
          (pickup.kind === 'xp' ? 1 + 0.15 * this.pathRank('scavenger', 'p4') + .2 * (mods?.p2 ?? 0) : 1)
        const fraction = Math.min(1, (STEP * speed) / distance)
        pickup.x += dx * fraction
        pickup.y += dy * fraction
        // Called home, a resting drop rises and turns as it flies to the hero.
        if (pickup.landed) {
          pickup.z = Math.min(0.55, pickup.z + STEP * 3.2)
          pickup.ry += STEP * 9
        }
        continue
      }
      let found: Spoils['finds'][number] | undefined
      // A chest purse can refresh Lucky Coin, never stack its bonus.
      if (pickup.kind === 'coin' && this.cardLevels.luckycoin) {
        if (this.tick >= this.goldUntil) {
          const luck = this.emit('power', player.x, player.y, .6, 1)
          if (luck) luck.source = 'luckycoin'
        }
        this.goldUntil = this.tick + coinTicks(this.pathRanks.luckycoin)
      }
      // A split purse is one reward, never several free healing or salvage procs.
      if (pickup.parcel) found = this.bankParcel(pickup)
      else if (pickup.kind === 'xp') {
        if (this.cardLevels.runeshell && this.omens.gather(pickup.value,this.pathRanks.runeshell)) {
          this.player.guard = Math.min(this.player.maxGuard, this.player.guard + 3 * this.pathRank('runeshell','p5'))
          this.omenCue('runeshell',.83)
        }
        if (this.pathRank('field', 'p4') && ++this.fieldRunes % 10 === 0) this.xp += this.pathRank('field', 'p4')
        if (pickup.value >= 12) this.xp += this.pathRank('scavenger', 'p2')
        if (this.pathRank('scavenger', 'p5') && ++this.forageRunes % 12 === 0)
          player.health = Math.min(player.maxHealth, player.health + this.pathRank('scavenger', 'p5'))
        this.xp += pickup.value + (this.skills.includes('harvest') ? 1 : 0) + Math.round(this.strength('scavenger'))
      } else if (isGood(pickup.kind)) this.securedLoot[pickup.kind] += pickup.value
      else if (pickup.kind === 'coin') {
        player.health = Math.min(player.maxHealth, player.health + this.pathRank('tooth', 'p4'))
        const salvage = this.pathRank('scavenger', 'p3')
        this.bankCoins(pickup.value + (salvage && ++this.salvageCoins % 5 === 0 ? salvage : 0))
      } else if (pickup.kind === 'coupling') this.spoils.couplings += pickup.value
      else if (pickup.kind === 'find') found = this.bagFind(pickup.rarity)
      else this.takeHealth((pickup.value + (this.skills.includes('remedy') ? 8 : 0)) * (1 + 0.1 * (this.pathRank('vital', 'p3') + this.pathRank('reaver-oath', 'p3'))))
      const event = this.emit(
        'pickup',
        pickup.x,
        pickup.y,
        0.2,
        pickup.value,
        pickup.kind === 'xp' || pickup.kind === 'find' ? pickup.rarity : 0,
        0,
        this.currentWeapon,
        'physical',
        'core',
        undefined,
        pickup.kind,
      )
      if (event) {
        event.source = found?.kind
        if (pickup.kind === 'xp') event.xpFill = Math.min(1, (this.xp + this.bankedBase) / this.xpRequired)
      }
      pickup.active = false
      this.activePickups.splice(index, 1)
      this.pickupFree.push(pickup.id)
    }
  }

  /** What the companion may see and do. Made once, so nothing is allocated while it hunts. */
  private readonly pack: Pack = this.lendPack()
  private lendPack(): Pack {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const sim = this
    return {
      get x() {
        return sim.player.x
      },
      get y() {
        return sim.player.y
      },
      get aimX() {
        return sim.player.aimX
      },
      get aimY() {
        return sim.player.aimY
      },
      get vx() {
        return sim.moveVX
      },
      get vy() {
        return sim.moveVY
      },
      get calm() {
        return sim.inCamp || sim.status !== 'active'
      },
      foes: () => sim.activeEnemies,
      hit(foe, damage, element, dx, dy) {
        const before = sim.kills
        const species = sim.pet?.species
        sim.hit(foe as Enemy, damage * sim.damageScale, 'pistol', element, dx, dy,
          species === 'corbie' ? 'head' : species === 'knucker' ? 'core' : 'leg', 'pet')
        if (sim.kills > before) sim.pet?.confirmKill()
      },
      arc(x, y, damage, jumps) {
        const before = sim.kills
        sim.chainPower('shock', x, y, 0.8, damage, jumps, 3.2)
        if (sim.kills > before) sim.pet?.confirmKill()
      },
      chill(foe) {
        foe.chill = Math.max(foe.chill, 1.3)
      },
      tell(what, dx, dy) {
        const pet = sim.pet!
        const event = sim.emit('pet', pet.x, pet.y, pet.z + 0.4, pet.size, dx, dy, 'pistol', PETS[pet.species].element)
        if (event) event.source = what
      },
    }
  }
  private nextWingGuard = 0
  readonly petSignal = { x: 0, y: 0, kind: '', until: 0 }
  private petPoint(x: number, y: number, kind: string, ticks: number) {
    const signal = this.petSignal
    signal.x = x
    signal.y = y
    signal.kind = kind
    signal.until = this.tick + ticks
  }
  // One scan at 10–15 Hz. The renderer reuses the existing ring batch.
  private petSense() {
    if (this.cardLevels['watch-eye']) {
      const id = 'watch-eye'
      const target = rearThreat(this.player, this.activeEnemies, this.weight(id), this.pathRank(id, 'p1'), this.pathRank(id, 'p2'))
      if (target) this.petPoint(target.x, target.y, 'danger', 7 + 12 * this.pathRank(id, 'p3'))
    } else if (this.cardLevels['trail-nose']) {
      const id = 'trail-nose'
      const target = sniff(this.player, this.activePickups, this.weight(id), 1.5 * this.pathRank(id, 'p1'))
      if (target) this.petPoint(target.x, target.y, 'scent', 7 + 18 * this.pathRank(id, 'p2'))
    }
  }
  private commandPet(pet: Companion) {
    const { aimX, aimY } = this.player
    if (this.cardLevels['fetch-find']) {
      const id = 'fetch-find'
      const count = 1 + this.pathRank(id, 'p3')
      let carried = 0
      while (carried < count) {
        const target = fetchDrop(this.player, this.activePickups, this.weight(id), this.pathRank(id, 'p1'), this.pathRank(id, 'p2'))
        if (!target) break
        target.claimed = true
        carried++
      }
      if (carried) {
        const p = this.player
        p.health = Math.min(p.maxHealth, p.health + 3 * this.pathRank(id, 'p4'))
        this.callCharge = Math.min(1, this.callCharge + 0.05 * this.pathRank(id, 'p5'))
        this.pack.tell('blink', 0, 0)
      }
    } else if (this.cardLevels['fell-joint']) {
      const id = 'fell-joint'
      const target = jointTarget(this.player, this.activeEnemies, 0.6 * this.pathRank(id, 'p1'), 0.15 * this.pathRank(id, 'p4'))
      if (target) {
        this.hit(
          target,
          (fellDamage(this.weight(id)) + 9 * this.pathRank(id, 'p2')) * this.damageScale,
          'pistol',
          PETS[pet.species].element,
          aimX,
          aimY,
          'leg',
          'pet',
        )
        if (target.active) {
          target.chill = Math.max(2 + 0.4 * this.pathRank(id, 'p3'), target.chill)
          const kick = target.kind === 'boss' ? 0 : 3 * this.pathRank(id, 'p5')
          target.knockX += kick * aimX
          target.knockY += kick * aimY
        }
      }
    } else if (this.cardLevels['lead-home']) {
      const id = 'lead-home'
      const reach = leadRange(this.weight(id)) + 0.5 * this.pathRank(id, 'p2')
      const extension = 0.2 * this.pathRank(id, 'p1')
      const thrust = 1 + 0.15 * this.pathRank(id, 'p3')
      const slow = 0.6 * this.pathRank(id, 'p4')
      let moved = false
      for (const e of this.activeEnemies) {
        const force = laneForce(this.player, e, reach, extension) * thrust
        if (!force) continue
        moved = true
        e.knockX = -aimY * force
        e.knockY = aimX * force
        e.chill = Math.max(e.chill, slow)
      }
      if (moved) this.player.invulnerable = Math.max(this.player.invulnerable, 0.12 * this.pathRank(id, 'p5'))
    }
  }
  /** Its call gathers with time and kills, like every other power. */
  private updatePet(pet: Companion, input: InputFrame) {
    pet.step(this.pack, this.elapsed)
    if (this.inCamp) return
    if (this.tick % (6 - this.pathRank('trail-nose', 'p3')) === 0) this.petSense()
    const call = PETS[pet.species].call
    if (input.call && !this.heldCall && this.callCharge >= 1 && !this.call.id) {
      this.callCharge = 0
      this.loose(this.call, call, petMight(pet.build), 1 + 0.03 * pet.build.grade)
      aimCall(this.call, pet.build.form, this.player.aimX, this.player.aimY)
      pet.call(this.pack)
      this.commandPet(pet)
    }
    this.heldCall = !!input.call
    if (!this.call.id)
      this.callCharge = Math.min(
        1,
        this.callCharge + (STEP / FEATS[call].recharge) * callRate(pet.haste, this.gem(2), this.training.bond),
      )
    if (this.status === 'active') playFeat(this.call, this.featTools)
  }

  private chargeShock(enemy: Enemy, element: ElementId) {
    if (this.cardLevel('shock') === 0 || this.tick < this.nextShockTick) return
    this.shockCharge += 1
    if (element !== 'electric' && this.shockCharge < 3) return
    this.shockCharge = 0
    this.nextShockTick = this.tick + 26 - 3 * this.pathRank('shock', 'p4')
    this.shockSource = { x: enemy.x, y: enemy.y, key: bodyKey(enemy) }
  }

  /**
   * Read the clock behind a card, a weapon, 'dash' or a timed blessing. Writes
   * into `out`, so the HUD can ask on every frame without allocating.
   */
  readClock(id: string, out: CardClock): CardClock {
    const player = this.player
    out.phase = 'steady'
    out.left = 0
    out.total = 1
    if (id === 'blades' && this.tick < this.blades.until) {
      out.phase = this.powerLevels.blades === MAX_RANK ? 'steady' : 'active'
      out.left = (this.blades.until - this.tick) * STEP
      out.total = Math.max(out.left, (230 + 18 * Math.floor(powerWeight(this.powerLevels.blades))) * STEP)
    } else if (Object.hasOwn(this.powerWait, id)) {
      const power = id as SurvivorPowerId
      out.left = Math.max(0, this.nextPowerTick[power] - this.tick) * STEP
      out.total = this.powerWait[power] * STEP
      // A card drawn late starts on its first cast, never on a wait it did not earn.
      out.left = Math.min(out.left, out.total)
      out.phase = out.left > 0 ? 'wait' : 'ready'
    } else if (id === this.currentWeapon || id === 'cold-front' || id === 'suture') {
      const reloading = player.reloadTimer > 0
      const own = id === this.currentWeapon
      out.left = reloading ? player.reloadTimer : own ? this.attackTimer : 0
      out.total = reloading ? this.reloadDuration : this.attackDuration
      out.phase = out.left > 0 ? 'wait' : 'ready'
    } else if (isManual(id)) {
      const stored = this.holstered[id]
      if (stored && stored.until > this.weaponTick) {
        out.left = (stored.until - this.weaponTick) * STEP
        out.total = Math.max(out.left, stored.duration)
        out.phase = 'wait'
      }
    } else if (id === 'dash' || id === 'cinder-step') {
      out.left = player.dashCooldown
      out.total = Math.max(this.dashWait, out.left)
      out.phase = out.left > 0 ? 'wait' : 'ready'
    } else if (id === 'lode' || id === 'shock') {
      const wait = id === 'lode' ? this.seamDelay : 26 - 3 * this.pathRank('shock', 'p4')
      out.left = Math.max(0, (id === 'lode' ? this.nextLode : this.nextShockTick) - this.tick) * STEP
      out.total = wait * STEP
      out.phase = out.left > 0 ? 'wait' : 'ready'
      if (id === 'shock' && !out.left && this.shockCharge) {
        out.phase = 'count'
        out.left = this.shockCharge
        out.total = 3
      }
    } else if (id === 'fault') {
      out.phase = 'count'
      out.total = this.faultThreshold
      out.left = Math.min(out.total, this.kills - this.nextFault)
    } else if (id === 'luckycoin' || id === 'windboot') {
      const coin = id === 'luckycoin', remaining = (coin ? this.goldUntil : this.windUntil) - this.tick
      if (remaining > 0) {
        out.phase = 'active'
        out.total = (coin ? coinTicks(this.pathRanks.luckycoin) : windTicks(this.pathRanks.windboot)) * STEP
        out.left = Math.min(out.total, remaining * STEP)
      } else if (!coin) {
        out.total = windCharge(this.pathRanks.windboot) * STEP
        out.left = Math.max(0, out.total - this.stepsToGust * STEP)
        out.phase = 'wait'
      }
    } else if (id === 'ironheart' && player.health < player.maxHealth * ironThreshold(this.pathRanks.ironheart)) {
      out.phase = 'count' // Full defensive ring, no countdown while resistance is active.
      out.left = out.total = 1
    } else if (id === 'wildspark') {
      out.phase = 'count'
      out.left = this.omens.streak
      out.total = sparkNeed(this.pathRanks.wildspark)
    } else if (id === 'runeshell') {
      out.phase = 'count' // A full ring stays lit until hit. There is no countdown.
      out.total = shellNeed(this.pathRanks.runeshell)
      out.left = this.omens.shell ? out.total : this.omens.runes
    } else if (id === 'galeheart') {
      out.left = Math.max(0, this.omens.gustReady - this.tick) * STEP
      out.total = gustWait(this.pathRanks.galeheart) * STEP
      out.phase = out.left > 0 ? 'wait' : 'ready'
    } else if (id === 'momentum') {
      out.phase = this.stride >= 1 ? 'active' : this.stride > 0 ? 'count' : 'ready'
      out.left = this.stride >= 1 ? 1 : Math.floor(this.stride * 5)
      out.total = this.stride >= 1 ? 1 : 5
    } else if (id === 'cornered') {
      out.phase = 'count'
      out.left = this.near
      out.total = this.corneredLimit
    } else if (id === 'hourglass') {
      out.left = player.dashCooldown
      out.total = Math.max(this.dashWait, out.left)
      out.phase = out.left > 0 ? 'wait' : 'ready'
    } else if (id === 'frenzy') {
      out.phase = this.frenzyTime > 0 ? 'active' : 'ready'
      out.left = Math.max(0, this.frenzyTime)
      out.total = 3 + 0.5 * this.pathRank('frenzy', 'p1')
    } else if (id === 'calling') {
      const every = { huntress: 6, herald: 10 - this.pathRank('herald-gift','p5'), ember: 3, singer: 5, reaver: 0, keeper: 0, winter: 0 }[this.calling!]
      if (every) {
        out.phase = 'count'
        out.total = every
        out.left = Math.min(every, this.giftCount)
      } else if (this.calling === 'keeper') {
        out.left = Math.max(0, this.giftReady - this.tick) * STEP
        out.total = 9 - 0.5 * this.pathRank('keeper-gift','p1')
        out.phase = out.left > 0 ? 'wait' : 'ready'
      }
    } else if (id === 'attuned') {
      if (this.attuned === 'ember' || this.attuned === 'sky') {
        out.phase = 'count'
        out.total = this.attuned === 'ember' ? 10 : 16
        out.left = Math.min(out.total, this.attunedCount)
      } else if (this.attuned === 'tide') {
        out.left = Math.max(0, this.attunedReady - this.tick) * STEP
        out.total = ATTUNED_TIDE * STEP
        out.phase = out.left > 0 ? 'wait' : 'ready'
      } else if (this.attuned === 'time') {
        out.left = Math.max(0, this.attunedRush - this.tick) * STEP
        out.total = 3
        out.phase = out.left > 0 ? 'active' : 'ready'
      } else out.phase = player.health < player.maxHealth * 0.4 ? 'active' : 'ready'
    } else if (id === 'wing-guard') {
      out.phase = this.tick < this.nextWingGuard ? 'wait' : 'ready'
      out.left = Math.max(0, this.nextWingGuard - this.tick) * STEP
      out.total = wingDelay(this.weight(id), this.pathRank(id, 'p5'))
    } else if (id === 'still-hand') {
      out.phase = this.stillTicks === this.steadyTicks ? 'ready' : 'wait'
      out.left = (this.steadyTicks - this.stillTicks) * STEP
      out.total = this.steadyTicks * STEP
    } else if (id === 'two-breaths') {
      out.phase = this.tick < this.breathUntil ? 'active' : 'ready'
      out.left = Math.max(0, this.breathUntil - this.tick) * STEP
      out.total = 0.35 + 0.14 * this.weight(id) + 0.2 * this.pathRank(id, 'p1')
    } else if (id === 'second-wind') out.phase = this.spentRescues.secondWind ? 'spent' : 'ready'
    else if (id === 'garb') {
      if (this.watch === 6 || this.shore === 6) {
        const left = (this.watch === 6 ? this.sunWard : this.lureUntil) - this.tick
        out.phase = left > 0 ? 'active' : 'ready'
        out.total = this.watch === 6 ? 2 : 1.25
        out.left = Math.max(0, left) * STEP
      } else if (this.barrow) out.phase = this.spentRescues.barrow ? 'spent' : 'ready'
      else if (this.herla) {
        const on = this.tick < this.hornUntil
        out.phase = on ? 'active' : 'count'
        out.left = on ? (this.hornUntil - this.tick) * STEP : this.hornCount
        out.total = on ? HORN.seconds : HORN.kills
      }
    } else if (id === 'wind' || id === 'ember' || id === 'tempo-boon') {
      const boon = id === 'tempo-boon' ? 'tempo' : id
      out.left = Math.max(0, this.blessingEnds[boon] - this.tick) * STEP
      out.total = blessings[boon].seconds
      out.phase = out.left > 0 ? 'active' : 'spent'
    }
    return out
  }

  private giftDue(x: number, y: number) {
    if (this.giftsDue >= this.giftX.length) return
    this.giftX[this.giftsDue] = x
    this.giftY[this.giftsDue++] = y
  }
  private giftOnHit(enemy: Enemy) {
    if (this.calling === 'huntress' && ++this.giftCount >= 6) {
      this.giftCount = 0
      this.giftDue(enemy.x, enemy.y)
    } else if (this.calling === 'herald' && ++this.giftCount >= 10 - this.pathRank('herald-gift','p5')) {
      this.giftCount = 0
      this.giftDue(enemy.x, enemy.y)
    } else if (this.calling === 'reaver' && this.tick >= this.giftHealed) {
      this.giftHealed = this.tick + 12 - 2 * this.pathRank('reaver-gift','p2')
      const last = this.player.health < this.player.maxHealth * 0.3 ? 0.25 * this.pathRank('reaver-gift','p5') : 0
      this.player.health = Math.min(this.player.maxHealth, this.player.health + (0.55 + 0.08 * this.pathRank('reaver-gift','p1')) * this.giftStrength() + last)
    }
  }
  private giftOnKill(enemy: Enemy) {
    if (this.rite.id === 'bloodmoon') this.player.health = Math.min(this.player.maxHealth, this.player.health + 2 + this.pathRank('reaver-rite','p4'))
    const every = this.calling === 'ember' ? 3 : this.calling === 'singer' ? 5 : 0
    if (every && ++this.giftCount >= every) {
      this.giftCount = 0
      this.giftDue(enemy.x, enemy.y)
    }
  }
  private fillFeats(kills: number) {
    if (this.calling && !this.rite.id)
      this.riteCharge = Math.min(
        1,
        this.riteCharge + (kills / 75) * this.riteRate(this.calling),
      )
    if (!this.action && this.relicPower && !this.relic.id)
      this.relicCharge = Math.min(1, this.relicCharge + (kills / 90) * this.relicPower.haste)
    if (this.pet && !this.call.id)
      this.callCharge = Math.min(
        1,
        this.callCharge + (kills / 80) * callRate(this.pet.haste, this.gem(2), this.training.bond),
      )
  }
  private emitFeat(feat: FeatId, x: number, y: number, radius: number, beat: number) {
    const event = this.emit('feat', x, y, beat, radius)
    if (event) event.feat = feat
  }
  /** What a power may do to the fight. Made once, so letting one loose allocates nothing. */
  private readonly featTools: FeatTools = this.lendTools()
  private lendTools(): FeatTools {
    const sim = this
    return {
      get x() {
        return sim.player.x
      },
      get y() {
        return sim.player.y
      },
      random: () => sim.deal(),
      foes: () => sim.activeEnemies,
      strike(x, y, radius, damage, element, push = 0) {
        let struck = 0
        for (let i = sim.activeEnemies.length - 1; i >= 0; i--) {
          const e = sim.activeEnemies[i]!
          const dx = e.x - x,
            dy = e.y - y,
            d = Math.hypot(dx, dy)
          if (d > radius + e.radius) continue
          const nx = d > 0.01 ? dx / d : 1,
            ny = d > 0.01 ? dy / d : 0
          if (push && e.kind !== 'boss') {
            e.knockX += nx * push
            e.knockY += ny * push
          }
          struck++
          if (damage > 0) sim.hit(e, damage * sim.damageScale, sim.currentWeapon, element, nx, ny, 'core', 'level')
          if (sim.status !== 'active') break
        }
        return struck
      },
      bolt(foe, damage, jumps) {
        sim.emitPower('lightning', foe.x, foe.y, 0.2, 1.3, 0, 0, 'electric')
        const enemy = foe as Enemy
        const { x, y, id } = foe
        sim.hit(enemy, damage * sim.damageScale, sim.currentWeapon, 'electric', 0, 1, 'core', 'level')
        if (jumps && sim.status === 'active') sim.chainPower('lightning', x, y, 5, damage * 0.5, jumps, 4.5, id)
      },
      spirit: (kind, x, y, angle, damage) => sim.spirit(kind, x, y, angle, damage),
      hold(x, y, radius, seconds) {
        for (const e of sim.activeEnemies) {
          if (Math.hypot(e.x - x, e.y - y) > radius + e.radius) continue
          // Wardens and kings only slow down.
          if (e.kind === 'boss' || e.breed === 'king') e.chill = Math.max(e.chill, seconds)
          else {
            e.held = Math.max(e.held, seconds)
            e.chill = Math.max(e.chill, seconds + 0.5)
            e.telegraph = 0
            if (e.breed) e.strike = undefined
          }
        }
      },
      sign: (feat, x, y, radius, beat) => sim.emitFeat(feat, x, y, radius, beat),
    }
  }
  private spirit(kind: Spirit['kind'], x: number, y: number, angle: number, damage: number) {
    const s = this.spirits[this.nextSpirit]!
    this.nextSpirit = (this.nextSpirit + 1) % this.spirits.length
    const speed = kind === 'arrow' ? 17 : 7
    s.active = true
    s.kind = kind
    s.x = x
    s.y = y
    s.z = kind === 'arrow' ? 1.25 : 0.95
    s.vx = Math.cos(angle) * speed
    s.vy = Math.sin(angle) * speed
    s.life = kind === 'arrow' ? 1.5 + 0.3 * this.pathRank('huntress-gift','p4') : 3.8 + 0.5 * this.pathRank('singer-gift','p2')
    s.rest = kind === 'arrow' ? 0.1 : 0.42 - 0.06 * this.pathRank('singer-gift','p1')
    s.damage = damage
    s.born++
  }
  private updateSpirits() {
    const arrow = this.calling === 'huntress'
    const range = 11 + 2 * this.pathRank(arrow ? 'huntress':'singer','p2')
    const top = arrow ? 21 + 2 * this.pathRank('huntress-gift','p3') : 10.5 + 1.5 * this.pathRank('singer-gift','p3')
    const bend = arrow ? 0.13 + 0.03 * this.pathRank('huntress-gift','p5') : 0.085 + 0.025 * this.pathRank('singer-gift','p5')
    for (const s of this.spirits) {
      if (!s.active) continue
      s.life -= STEP
      if (s.life <= 0) {
        s.active = false
        continue
      }
      s.rest -= STEP
      if (s.rest > 0) {
        s.x += s.vx * STEP
        s.y += s.vy * STEP
        if (s.kind === 'wisp') {
          s.vx *= 0.94
          s.vy *= 0.94
          s.z = 0.95 + 0.55 * Math.sin((s.rest / 0.42) * Math.PI)
        }
        continue
      }
      const target = this.nearestEnemy(s.x, s.y, range)
      if (target) {
        const dx = target.x - s.x,
          dy = target.y - s.y,
          d = Math.hypot(dx, dy) || 0.01
        if (d < target.radius + 0.32) {
          s.active = false
          this.emit('spirit', s.x, s.y, s.z, s.kind === 'arrow' ? 0 : 1, dx / d, dy / d)
          this.hit(target, s.damage * this.damageScale, this.currentWeapon, 'physical', dx / d, dy / d, 'core', 'level')
          if (this.status !== 'active') return
          continue
        }
        // They bend towards the living, harder the closer they come.
        const turn = bend + (d < 3 ? 0.14 : 0)
        s.vx += ((dx / d) * top - s.vx) * turn
        s.vy += ((dy / d) * top - s.vy) * turn
      }
      s.x += s.vx * STEP
      s.y += s.vy * STEP
    }
  }
  private loose(run: FeatRun, feat: FeatId, might: number, area: number) {
    run.id = feat
    run.t = 0
    run.x = this.player.x
    run.y = this.player.y
    run.might = might * (1 + 0.035 * this.level)
    run.area = area * this.area
    run.mark = -1
    this.player.invulnerable = Math.max(this.player.invulnerable, 0.5)
    this.addScore(180, 'feat')
  }
  /** One expedition action can take over the relic badge. */
  action?: FieldAction
  private readonly footprints = new Footprints()
  actionSwap(id: FieldAction) {
    if (id === this.action) return 'Upgrade · active slot'
    const old = this.action ? fieldActions[this.action] : this.relicPower ? FEATS[this.relicPower.feat] : undefined
    return old ? 'Replaces ' + old.name : 'Active slot · ready'
  }
  get returnPoint() {
    if (this.action !== 'backtrace' || this.relicCharge < 1) return
    const to = this.footprints.at(this.pathRank('backtrace', 'p1'))
    if (to && Math.hypot(to.x - this.player.x, to.y - this.player.y) >= 0.5) return to
  }
  private actionMiss(reason: string) {
    const event = this.emit('action-miss', this.player.x, this.player.y, 0)
    if (event) event.message = reason
  }
  private castArcana(id: Arcanum, weight: number) {
    const p = this.player
    if (id === 'boltstep' && (this.dashTimer > 0 || this.stabTick > 0 || this.lungeTicks > 0))
      return this.actionMiss('Finish your movement first')
    const stats = arcaneStats(id, weight, this.pathRank(id, 'p1'), this.pathRank(id, 'p2'),
      this.pathRank(id, 'p3'), this.pathRank(id, 'p4'))
    const cast = aimArcana(id, stats, p, this.activeEnemies, this.arenaRadius, this.origin.blastBlocked)
    if (!cast) return this.actionMiss(id === 'boltstep' ? 'Aim into clear ground' :
      id === 'emberfan' ? 'Aim at a nearby enemy' : 'No visible enemy within ' + value(stats.reach) + ' m')
    const powerId = id === 'emberfan' ? 'aura' : id === 'rimegate' ? 'nova' : id === 'witchfire' ? 'rift' : 'shock'
    const element = id === 'emberfan' ? 'fire' : id === 'rimegate' ? 'ice' : id === 'witchfire' ? 'physical' : 'electric'
    this.relicCharge = 0
    const event = this.emit('power', cast.x, cast.y, .15, id === 'starfall' ? stats.shape : stats.reach,
      p.aimX, p.aimY, this.currentWeapon, element)
    if (event) {
      event.source = id
      if (id === 'emberfan') event.halfWidth = stats.shape * Math.PI / 360
      if (id === 'boltstep') event.halfWidth = stats.shape / 2
      if (id === 'witchfire') event.drains = cast.targets.map(({ foe }) => ({ x: foe.x, y: foe.y }))
    }
    if (id === 'boltstep') {
      p.x = cast.x
      p.y = cast.y
      this.moveVX = this.moveVY = 0
      p.invulnerable = Math.max(p.invulnerable, stats.bonus)
      this.footprints.reset()
    }
    let struck = 0
    for (const { foe, generation, damage, dx, dy } of cast.targets) {
      if (this.status !== 'active' || this.finale) break
      if (!foe.active || foe.generation !== generation) continue
      const hp = foe.health
      this.hit(foe, damage * this.damageScale, this.currentWeapon, element, dx, dy, 'core', 'spell', { powerId })
      if (foe.generation === generation && foe.health >= hp) continue
      struck++
      if (!foe.active || foe.generation !== generation) continue
      if (id === 'emberfan' && foe.statusElement === 'fire') foe.statusTime += stats.bonus
      if (id === 'rimegate') {
        foe.chill = Math.max(foe.chill, stats.shape)
        if (foe.kind !== 'boss' && foe.breed !== 'king') {
          foe.held = Math.max(foe.held, stats.shape)
          foe.telegraph = 0
          if (foe.breed) foe.strike = undefined
        }
      }
    }
    if (id === 'witchfire') p.health = Math.min(p.maxHealth, p.health + struck * stats.bonus)
    if (id === 'rimegate' && struck) p.guard = Math.min(p.maxGuard, p.guard + stats.bonus)
  }
  private leafWard?: { capacity: number, left: number, until: number, guard: number, mend: number }
  get leafCoverage() {
    const ward = this.leafWard
    return ward && this.tick < ward.until ? ward.left / ward.capacity : 0
  }

  private fieldPulse(id: 'nightglass' | 'earthdrum', x: number, y: number, r: number, damage: number,
    push: number, weapon: WeaponId) {
    if (this.status !== 'active' || this.finale) return
    const event = this.emit('power', x, y, .12, r, 0, 0, weapon)
    if (event) {
      event.source = id
      event.powerPhase = 'impact'
    }
    const contact: HitContact = { powerId: id === 'earthdrum' ? 'quake' : 'shock' }
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const foe = this.activeEnemies[i]
      if (!foe?.active || foe.health <= 0) continue
      const dx = foe.x - x, dy = foe.y - y, d = Math.hypot(dx, dy)
      if (d > r + foe.radius || this.origin.blastBlocked?.(x, y, foe.x, foe.y)) continue
      const nx = d ? dx/d : 0, ny = d ? dy/d : 1
      if (push && foe.kind !== 'boss' && foe.breed !== 'king' && foe !== this.guardian?.foe) {
        foe.knockX += nx * push
        foe.knockY += ny * push
      }
      this.hit(foe, damage, weapon, 'physical', nx, ny, 'core', 'spell', contact)
      if (this.status !== 'active' || this.finale) break
    }
  }

  private castFieldRite(id: FieldRite, weight: number) {
    const p = this.player, { x, y } = p
    const weapon = this.currentWeapon, paths = this.pathRanks[id]
    if (id === 'greenward') {
      const shield = leaves(weight, paths)
      this.leafWard = { ...shield, left: shield.capacity, until: this.tick + shield.ticks }
      const event = this.emit('power', x, y, .55, 1)
      if (event) {
        event.source = id
        event.powerPhase = 'cast'
      }
      this.relicCharge = 0
      return
    }
    if (id === 'earthdrum') {
      const { radius, damage, push, echo } = drum(weight, paths)
      if (!this.activeEnemies.some(e => e.active && e.health > 0 &&
          Math.hypot(e.x - x, e.y - y) <= radius + e.radius && !this.origin.blastBlocked?.(x, y, e.x, e.y)))
        return this.actionMiss('No visible foe within ' + value(radius) + ' m')
      this.relicCharge = 0
      const blow = damage * this.damageScale
      this.fieldPulse(id, x, y, radius, blow, push, weapon)
      if (echo && !this.finale) this.defer(18, () => this.fieldPulse(id, x, y, radius, blow*echo, 0, weapon))
      return
    }
    const { range, count, damage, radius } = night(weight, paths)
    const targets = moonTargets(p, this.activeEnemies, range, count, this.origin.blastBlocked)
    if (!targets.length) return this.actionMiss('No visible foe within ' + value(range) + ' m')
    this.relicCharge = 0
    const blow = damage * this.damageScale
    for (let i = 0; i < count; i++) {
      const { x, y } = targets[i % targets.length]!
      const delay = 15 + i * 7
      const event = this.emit('power', x, y, .08, radius, i, delay / 60, weapon)
      if (event) {
        event.source = id
        event.powerPhase = 'cast'
      }
      this.defer(delay, () => this.fieldPulse(id, x, y, radius, blow, 0, weapon))
    }
  }

  private stepAction(input: InputFrame) {
    const id = this.action!,
      p = this.player,
      weight = this.weight(id)
    this.relicCharge = Math.min(1, this.relicCharge + STEP / (this.skillRecovery * cooldown(id, weight, this.pathRank(id, 'p5'))))
    const press = input.relic && !this.heldRelic && this.relicCharge >= 1 && !this.relic.id
    this.heldRelic = !!input.relic
    if (!press) {
      if (id === 'backtrace') this.footprints.record(p)
      return
    }
    let x = p.x,
      y = p.y,
      dx = 0,
      dy = 0,
      r = 1
    if (isFieldRite(id)) return this.castFieldRite(id, weight)
    if (isArcanum(id)) return this.castArcana(id, weight)
    if (id === 'flareguard') {
      r = flashRadius(weight) + 0.5 * this.pathRank(id, 'p1')
      if (!flash(this.activeProjectiles, p, r, 1 + 0.12 * this.pathRank(id, 'p2')))
        return this.actionMiss('No incoming shots in range')
      p.guard = Math.min(p.maxGuard, p.guard + 5 * this.pathRank(id, 'p3'))
      p.invulnerable = Math.max(p.invulnerable, 0.1 * this.pathRank(id, 'p4'))
    } else if (id === 'backtrace') {
      const to = this.footprints.at(this.pathRank('backtrace', 'p1'))
      if (
        !to ||
        this.dashTimer > 0 ||
        this.stabTick > 0 ||
        Math.hypot(to.x - x, to.y - y) < 0.5 ||
        this.origin.blastBlocked?.(x, y, to.x, to.y)
      ) {
        this.footprints.record(p)
        return this.actionMiss('Move into open ground to retrace')
      }
      dx = to.x - x
      dy = to.y - y
      p.x = to.x
      p.y = to.y
      this.moveVX = this.moveVY = 0
      p.invulnerable = Math.max(p.invulnerable, traceGuard(weight) + 0.05 * this.pathRank(id, 'p2'))
      p.dashCooldown = Math.max(0, p.dashCooldown - 0.2 * this.pathRank(id, 'p3'))
      p.guard = Math.min(p.maxGuard, p.guard + 6 * this.pathRank(id, 'p4'))
      this.footprints.reset()
    } else {
      const reach = 7 + 0.8 * this.pathRank(id, 'p1')
      const anchor = this.origin.breakDeposit?.(x, y, reach) ?? this.nearestEnemy(x, y, reach)
      if (!anchor) return this.actionMiss('No ore, stone or enemy within ' + reach + ' m')
      x = anchor.x
      y = anchor.y
      r = forkRadius(weight) + 0.3 * this.pathRank(id, 'p3')
      this.featTools.strike(x, y, r, forkHit(weight) + 8 * this.pathRank(id, 'p2'), 'physical', 4 + 1.5 * this.pathRank(id, 'p4'))
    }
    this.relicCharge = 0
    const event = this.emit('power', x, y, 0.15, r, dx, dy)
    if (event) event.source = id
  }

  private updateCalling(input: InputFrame) {
    const calling = callingOf(this.calling)
    if (calling && input.rite && !this.heldRite && this.riteCharge >= 1 && !this.rite.id) {
      this.riteCharge = 0
      const key = calling.id + '-rite'
      const might = 1 + CALLING.rite * this.strength(key) + 0.1 * this.pathRank(calling.id,'p4') + 0.08 * this.pathRank(key,'p1')
      const reach = this.rite.reachRank = this.pathRank(key,'p3')
      this.rite.shapeRank = this.pathRank(key,'p4')
      const force = this.rite.forceRank = this.pathRank(key,'p5')
      const ward = calling.id === 'herald' || calling.id === 'singer'
      const area = 1 + (ward ? 0 : calling.id === 'reaver' ? 0.05 * force : (calling.id === 'keeper' ? 0.06 : 0.05) * reach)
      this.loose(this.rite, calling.rite, might, area)
      if (ward) this.player.invulnerable = Math.max(this.player.invulnerable,0.5 + 0.12 * force)
    }
    const relic = this.action ? undefined : this.relicPower
    if (relic && input.relic && !this.heldRelic && this.relicCharge >= 1 && !this.relic.id) {
      this.relicCharge = 0
      this.loose(this.relic, relic.feat, relic.might, relic.area)
    }
    this.heldRite = !!input.rite
    this.heldRelic = !!input.relic
    if (calling && !this.rite.id)
      this.riteCharge = Math.min(
        1,
        this.riteCharge +
          (STEP / (this.skillRecovery * FEATS[calling.rite].recharge)) * this.riteRate(calling.id),
      )
    if (relic && !this.relic.id)
      this.relicCharge = Math.min(1, this.relicCharge + (STEP / (this.skillRecovery * FEATS[relic.feat].recharge)) * relic.haste)
    while (this.giftsDue > 0 && this.status === 'active') {
      const x = this.giftX[--this.giftsDue]!,
        y = this.giftY[this.giftsDue]!
      const strength = this.giftStrength()
      if (this.calling === 'huntress') {
        const a = Math.atan2(y - this.player.y, x - this.player.x)
        const damage = (17 + 2 * this.pathRank('huntress-gift','p2')) * strength
        for (let i = -1; i < 2; i++) this.spirit('arrow', this.player.x, this.player.y, a + i * 0.62, damage)
        for (let i=0;i<this.pathRank('huntress-gift','p1');i++) this.spirit('arrow',this.player.x,this.player.y,a+(i?0.31:-0.31),damage*0.5)
      } else if (this.calling === 'herald') this.chainPower('lightning', x, y, 3 + 0.5 * this.pathRank('herald-gift','p4'), (26 + 3 * this.pathRank('herald-gift','p2')) * strength, 3 + this.pathRank('herald-gift','p1'), 4.5 + 0.5 * this.pathRank('herald-gift','p3'))
      else if (this.calling === 'ember') {
        const radius = (2.1 + 0.25 * this.pathRank('ember-gift','p1')) * this.area
        this.player.health = Math.min(this.player.maxHealth,this.player.health + 0.5 * this.pathRank('ember-gift','p5'))
        this.emitFeat('fallingsky', x, y, radius, 3)
        this.featTools.strike(x, y, radius, (21 + 3 * this.pathRank('ember-gift','p2')) * strength, 'fire', 3 + 1.5 * this.pathRank('ember-gift','p3'))
      } else if (this.calling === 'singer') this.spirit('wisp', x, y, this.deal() * TWO_PI, (30 + 4 * this.pathRank('singer-gift','p4')) * strength)
    }
    this.giftsDue = 0
    if (this.calling === 'winter' && this.tick % (15 - 3 * this.pathRank('winter-gift','p5')) === 0) {
      const reach = 3.4 + 0.5 * this.giftStrength() + 0.6 * this.pathRank('winter','p2') + 0.35 * this.pathRank('winter-gift','p1')
      const chill = 0.6 + 0.2 * this.pathRank('winter-gift','p2')
      for (const e of this.activeEnemies)
        if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < reach + e.radius) e.chill = Math.max(e.chill, chill)
    }
    if (this.status === 'active') this.updateSpirits()
    if (this.status === 'active') playFeat(this.rite, this.featTools)
    if (this.status === 'active') playFeat(this.relic, this.featTools)
  }

  /** The strike lands on the next tick, never inside the blow that earned it. */
  private attune(enemy: Enemy) {
    this.attunedCount = 0
    this.attunedDue = true
    this.attunedX = enemy.x
    this.attunedY = enemy.y
  }

  readonly fusionOrbs = [
    {a:'lightning',b:'waterfall',element:'electric',left:47,right:37},
    {a:'meteor',b:'rift',element:'fire',left:103,right:40},
    {a:'aura',b:'nova',element:'ice',left:34,right:40},
  ].map(spec=>({...spec,x:0,y:0,dx:0,dy:0,remaining:0,next:0}))

  get automaticCount() {
    let count = 0
    for (const id of SURVIVOR_POWERS)
      if (this.powerLevels[id] > 0 && combinedAuto(this.cardLevels, id)?.[1] !== id) count++
    // A mastered school can hold one automatic effect on a weapon.
    // Never refund a second slot for the same card or go below zero.
    if (count && this.study?.caps.some(id => fusionReady(id, this.cardLevels) &&
      !combinedAuto(this.cardLevels, schools[id].partner))) count--
    return count
  }
  get solarEclipse() {
    return this.powerLevels.lodestar === MAX_RANK && this.powerLevels.sunbee === MAX_RANK
  }
  readonly sky = new Sky(
    (id, e, amount, dx, dy, push) => {
      if (this.status !== 'active' || this.finale) return
      const length = Math.hypot(dx, dy) || 1
      if (push) {
        e.knockX += (push * dx) / length
        e.knockY += (push * dy) / length
      }
      this.hit(
        e,
        amount * this.damageScale,
        this.currentWeapon,
        id === 'sunbee' ? 'electric' : 'physical',
        dx / length,
        dy / length,
        id === 'sunbee' ? 'arm' : 'core',
        id,
        { powerId: id },
      )
    },
    (id, x, y, r, cast) => {
      const event = this.emitPower(
        id,
        x,
        y,
        0.2,
        r,
        0,
        0,
        id === 'sunbee' ? 'electric' : 'physical',
        cast ? 'cast' : 'impact',
      )
      if (event && id === 'lodestar' && this.sky.merged) event.source = 'eclipse'
    },
  )
  private eclipseCore() {
    return (0.95 + 0.2 * this.pathRank('sunbee', 'technique') + 0.15 * this.pathRank('sunbee', 'echo')) * this.area
  }
  private castSky(id: SkyId, n: number) {
    const sky = this.sky,
      p = this.player,
      form = this.hasForm(id),
      sig = this.pathRank(id, 'signature')
    const tech = this.pathRank(id, 'technique'),
      echo = this.pathRank(id, 'echo')
    const wide = this.tuned(id, 0)
    let damage = skyDamage(id, n) * (this.tuned(id, 1) ? 1.16 : 1)
    if (id === 'sandclock') {
      if (sky.cloud.age >= 0) return false
      const reach = grainReach(tech, wide),
        target = this.nearestEnemy(p.x, p.y, reach)
      if (!target) return false
      sky.castSand(p, target, damage, grains(n, sig), reach, form, (0.12 + 0.09 * echo) * this.area)
    } else if (id === 'sunbee') {
      if (sky.merged || sky.bee.age >= 0) return false
      const target = sky.target(p, this.activeEnemies, beeRange(sig, wide), 0, true)
      if (!target) return false
      sky.castBee(p, target, damage, form, beeTime(tech), !!echo)
    } else {
      if (sky.fall.age >= 0) return false
      const radius = orbitRadius(n, sig, wide) * this.area
      const reach = sky.merged ? 2 + beeRange(this.pathRank('sunbee', 'signature'), this.tuned('sunbee', 0)) : 12
      const target = sky.target(p, this.activeEnemies, reach, radius, sky.merged)
      if (!target) return false
      // hit() applies the first component's multipliers. Keep the two contributions independent.
      if (sky.merged)
        damage +=
          (skyDamage('sunbee', 5) * (this.tuned('sunbee', 1) ? 1.16 : 1) * this.powerBoost('sunbee')) /
          this.powerBoost(id)
      const core = this.eclipseCore()
      sky.castFall(p, target, damage, radius, form, 4 + tech * 2, core, !!echo)
    }
    return true
  }

  private updateFusions() {
    for(const orb of this.fusionOrbs) {
      if (!fused(this.cardLevels,orb.a)) continue
      const a=orb.a as SurvivorPowerId, b=orb.b as SurvivorPowerId
      const element=orb.element as ElementId
      if(orb.remaining<=0){
        if(this.tick<orb.next)continue
        const foe=this.nearestEnemy(this.player.x,this.player.y,13)
        if(!foe) continue
        orb.x=this.player.x
        orb.y=this.player.y
        const d=Math.hypot(foe.x-orb.x,foe.y-orb.y)||0.001
        orb.dx=(foe.x-orb.x)/d
        orb.dy=(foe.y-orb.y)/d
        orb.remaining=d
        orb.next=this.tick+216
      }
      const step=Math.min(orb.remaining,STEP*17)
      orb.x+=step*orb.dx
      orb.y+=step*orb.dy
      orb.remaining-=step
      if(orb.remaining>0) continue
      // hit() applies the first power's modifiers once. Weight in the other half independently.
      const damage=orb.left+orb.right*this.powerBoost(b)/this.powerBoost(a)
      this.emitPower(b,orb.x,orb.y,.25,2.4,orb.dx,orb.dy,element)
      this.areaPower(a,orb.x,orb.y,2.4,damage,element)
      if(this.status!=='active')return
    }
  }

  private readonly delayed: { at: number; run: () => void }[] = []
  private defer(frames: number, run: () => void) {
    this.delayed.push({ at: this.tick + frames, run })
  }
  private clearForms() {
    this.fieldStrikes.clear()
    this.autoRelics.clear()
    this.footprints.reset()
    this.sky.clear()
    this.weaver.clear()
    this.drawingSince = -1
    this.bankSight.active = false
    this.embers.length = 0
    this.breakerUntil = -1
    this.sight.key = -1
    this.sight.ticks = 0
    this.indexShots = 0
    this.delayed.length = 0
    this.meteorImpact = null
    this.aftershockAt = 0
    this.anchor = this.pole = undefined
    this.iceNeedles.clear()
    this.gate = undefined
    this.trail.length = 0
  }
  private readonly trail: { x: number; y: number; at: number }[] = []
  private lastHeading = 0
  private tideAt = -1000
  private gate?: {
    ax: number
    ay: number
    bx: number
    by: number
    until: number
    ignore: Set<number>
    remaining: number
    damage: number
    count: number
  }
  private stepForms() {
    for (let i = this.delayed.length - 1; i >= 0; i--) {
      if (this.delayed[i]!.at > this.tick) continue
      this.delayed.splice(i, 1)[0]!.run()
      if (this.status !== 'active' || this.finale) return
    }
    const p = this.player
    if (this.hasForm('pyre') && this.tick % 9 === 0) {
      this.trail.unshift({ x: p.x, y: p.y, at: this.tick })
      if (this.trail.length > 8) this.trail.pop()
    }
    if (this.hasForm('orbit') && Math.hypot(this.moveVX, this.moveVY) > 0.1) {
      const a = Math.atan2(this.moveVY, this.moveVX)
      if (Math.cos(a - this.lastHeading) < 0.5) this.tideAt = this.tick
      this.lastHeading = a
    }
    const g = this.gate
    if (!g) return
    if (g.until <= this.tick || g.count <= 0 || g.remaining <= 0) {
      this.gate = undefined
      return
    }
    const dx = g.bx - g.ax,
      dy = g.by - g.ay,
      d = Math.hypot(dx, dy) || 1
    if ((g.until - this.tick) % 10 === 0) this.emitPower('lightning', g.bx, g.by, 0.6, d, dx / d, dy / d, 'electric')
    for (let i = this.activeEnemies.length - 1; i >= 0 && g.count && g.remaining > 0; i--) {
      const e = this.activeEnemies[i]
      if (!e?.active || g.ignore.has(bodyKey(e)) || lineDistance(e.x, e.y, g.ax, g.ay, g.bx, g.by) > e.radius + 0.12)
        continue
      g.ignore.add(bodyKey(e))
      g.count--
      const hit = Math.min(g.damage, g.remaining)
      g.remaining -= hit
      this.hit(e, hit, this.currentWeapon, 'electric', dx / d, dy / d, 'core', 'lightning', { powerId: 'lightning' })
      if (this.status !== 'active' || this.finale) return
    }
  }
  private updatePowers() {
    this.stepForms()
    if (this.status !== 'active' || this.finale) return
    if (this.powerLevels.lodestar || this.powerLevels.sunbee || this.powerLevels.sandclock) {
      if (!this.sky.merged && this.solarEclipse) this.sky.merge()
      this.sky.step(this.activeEnemies)
      if (this.status !== 'active' || this.finale) return
    }
    this.updateFusions()
    if(this.status!=='active')return
    if (this.attunedDue) {
      this.attunedDue = false
      if (this.attuned === 'ember') this.areaPower('meteor', this.attunedX, this.attunedY, 2.3, 26, 'fire')
      else this.chainPower('lightning', this.attunedX, this.attunedY, 5, 22, 3, 4)
    }
    if (this.shockSource) {
      const { x, y, key } = this.shockSource
      const level = this.cardLevel('shock')
      this.shockSource = null
      this.emitPower('shock', x, y, 0.7, 0.8, 0, 0, 'electric')
      const reach = 2.8 + level * 0.3
      this.chainPower('shock', x, y, reach + 0.65 * this.pathRank('shock', 'p5'),
        10 + this.strength('shock') * 4 + 4 * this.pathRank('shock', 'p3'),
        1 + level + this.pathRank('shock', 'p1'), reach + 0.45 * this.pathRank('shock', 'p2'), this.pinned(key)?.id)
    }
    if (this.status !== 'active') return

    if (this.aftershockAt && this.tick >= this.aftershockAt) {
      this.aftershockAt = 0
      this.areaPower(
        'meteor',
        this.aftershockX,
        this.aftershockY,
        2.1,
        (53 + 10 * powerWeight(this.powerLevels.meteor)) * 0.22,
        'fire',
      )
      if (this.status !== 'active') return
    }
    const meteor = this.meteorImpact
    if (meteor && this.tick >= meteor.tick) {
      this.meteorImpact = null
      const level = powerWeight(this.powerLevels.meteor)
      const radius =
        2.45 + 0.32 * level + 0.2 * this.pathRank('firestorm', 'p4') + 0.45 * this.pathRank('meteor', 'signature') + (this.tuned('meteor', 0) ? 0.9 : 0)
      const force = 53 + 10 * level
      if (!meteor.echo && meteor.cluster) {
        const accept = sharedLimit(1.05 * force)
        for (const [i, mark] of meteor.cluster.entries()) {
          const strike = () =>
            this.areaPower('meteor', mark.x, mark.y, mark.radius / this.area, force * 0.62, 'fire', accept)
          if (i) this.defer(i * 6, strike)
          else strike()
        }
      } else this.areaPower('meteor', meteor.x, meteor.y, radius, force * (meteor.echo ? 0.72 : 1), 'fire')
      if (!meteor.echo && this.pathRank('meteor', 'echo')) {
        this.aftershockX = meteor.x
        this.aftershockY = meteor.y
        this.aftershockAt = this.tick + 30
      }
      if (!meteor.echo && this.tuned('meteor', 1)) {
        const target = this.nearestEnemy(meteor.x, meteor.y, 6)
        const x = target?.x ?? meteor.x - 1.6,
          y = target?.y ?? meteor.y + 1
        this.meteorImpact = { x, y, tick: this.tick + 21, echo: true }
        const cast = this.emitPower('meteor', x, y, 0, radius * this.area, 0, 0, 'fire', 'cast')
        if (cast) cast.descentTicks = 21
      }
      if (!meteor.echo && level === 5) this.areaPower('meteor', meteor.x + 2.6, meteor.y - 1.6, 2.7, 66, 'fire')
    }
    if (this.status !== 'active') return
    this.turnBlades()
    if (this.status !== 'active') return
    this.reap()
    if (this.status !== 'active') return
    this.arsenal.step(this.sealedLevel, this.enemies, this.ground)
    if (this.fieldStrikes.active.length) this.fieldStrikes.step(this.ground)
    if (this.autoRelics.active.length) this.autoRelics.step(this.ground)
    if (this.terrainPowers.active.length) this.terrainPowers.step(this.ground)
    if (this.status !== 'active' || this.finale) return

    for (const id of SURVIVOR_POWERS) {
      const level = powerWeight(this.powerLevels[id])
      if (id === 'sunbee' && this.sky.merged) continue
      if (level <= 0 || this.tick < this.nextPowerTick[id]) continue
      const player = this.player
      if (id === 'lodestar' || id === 'sandclock' || id === 'sunbee') {
        if (!this.castSky(id, level)) continue
        this.nextPowerTick[id] = this.tick + skyWait(id, level)
      } else if (isFieldArm(id)) {
        const wait = this.fieldStrikes.cast(id, level, this.ground)
        if (!wait) continue
        this.nextPowerTick[id] = this.tick + wait
      } else if (isTrialPower(id)) {
        const wait = castTrial(id, level, this.ground)
        if (!wait) continue
        this.nextPowerTick[id] = this.tick + wait
      } else if (isAutoRelic(id)) {
        const wait = this.autoRelics.cast(id, this.powerLevels[id], this.ground)
        if (!wait) continue
        this.nextPowerTick[id] = this.tick + wait
      } else if (id === 'ravens' || id === 'hands' || id === 'totem' || id === 'hexes' || id === 'bell') {
        // Out of danger the flock stays with her and the bell keeps its breath.
        if (id === 'bell' && !this.nearestEnemy(player.x, player.y, 6.5)) continue
        const wait = this.arsenal.cast(id, level, this.powerLevels[id], this.ground)
        if (wait === undefined) continue
        this.nextPowerTick[id] = this.tick + Math.max(12, Math.round(wait))
      } else if (isTerrainPower(id)) {
        const wait = this.terrainPowers.cast(id, level, this.ground)
        if (!wait) continue
        this.nextPowerTick[id] = this.tick + wait
      } else if (id === 'aura') {
        const third = ++this.haloPulse % 3 === 0
        const ring =
          2.35 + 0.15 * this.pathRank('firestorm', 'p1') +
          level * 0.3 +
          (third ? 1.1 * this.pathRank('aura', 'echo') : 0) +
          0.4 * this.pathRank('aura', 'signature') +
          (this.tuned(id, 0) ? 1 : 0)
        // Icebound adds cold on top of the pulse's own element.
        if (third && fused(this.cardLevels, id)) {
          this.emitPower(id, player.x, player.y, 0.15, ring, 0, 0, 'ice')
          for (const enemy of this.activeEnemies)
            if (Math.hypot(enemy.x - player.x, enemy.y - player.y) <= ring * this.area + enemy.radius) enemy.chill = 1.6
        }
        const shield = third && this.hasForm(id)
        if (shield)
          for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
            const shot = this.activeProjectiles[i]
            const dx = shot.x - player.x,
              dy = shot.y - player.y
            if (
              shot.friendly ||
              shot.bossVolley ||
              shot.radius > 0.24 ||
              dx * player.aimX + dy * player.aimY < 0 ||
              Math.hypot(dx, dy) > ring * this.area
            )
              continue
            this.emitPower(id, shot.x, shot.y, 0.7, 0.75, 0, 0, 'electric')
            this.releaseProjectile(i, shot)
            break
          }
        this.areaPower(
          id,
          player.x,
          player.y,
          ring,
          8 + 5.2 * level + (this.tuned(id, 1) ? 6 : 0),
          this.cardLevel('firestorm') > 0 ? 'fire' : this.powerLevels.aura >= 3 ? 'electric' : 'physical',
          shield
            ? (e, v) => {
                const x = e.x - player.x,
                  y = e.y - player.y
                return x * player.aimX + y * player.aimY < -0.707 * Math.hypot(x, y) ? 0 : v
              }
            : undefined,
        )
        this.nextPowerTick[id] = this.tick + 83 - level * 6
      } else {
        const target = this.nearestEnemy(player.x, player.y, id === 'waterfall' ? (this.tuned(id, 1) ? 11 : 8) : 13)
        if (!target) continue
        if (id === 'blades') {
          // At full rank the ring never comes to rest.
          this.blades.until = this.tick + (this.powerLevels.blades === MAX_RANK ? 1e6 : 230 + 18 * Math.floor(level))
          this.nextPowerTick[id] = this.blades.until + 190 - 16 * level
          this.shapeBlades()
          this.emitPower(id, player.x, player.y, 0.9, this.blades.radius, 0, 0, 'physical', 'cast')
        } else if (id === 'scythe') {
          const angle = Math.atan2(target.y - player.y, target.x - player.x)
          const full = fused(this.cardLevels, id)
          const side = this.scythe.back ? -1 : 1
          this.scythe.back = !this.scythe.back
          this.scythe.twin = this.hasForm(id)
          this.scythe.span = side * (this.scythe.twin ? (full ? Math.PI : (Math.PI * 5) / 6) : full ? TWO_PI : 4.1)
          this.scythe.from = angle - this.scythe.span * 0.5
          this.scythe.radius =
            (3.05 + 0.2 * level + 0.55 * this.pathRank(id, 'signature') + (this.tuned(id, 0) ? 0.6 : 0)) * this.area
          this.scythe.began = this.tick
          this.nextPowerTick[id] = this.tick + 178 - 11 * level
          this.emitPower(
            id,
            player.x,
            player.y,
            0.9,
            this.scythe.radius,
            Math.cos(angle),
            Math.sin(angle),
            'physical',
            'cast',
          )
        } else if (id === 'quake' || id === 'pyre' || id === 'orbit') {
          const sig = this.pathRank(id, 'signature'),
            art = this.pathRank(id, 'technique'),
            echo = this.pathRank(id, 'echo')
          const angle = Math.atan2(target.y - player.y, target.x - player.x)
          const strength = (level === 5 ? 1.15 : 1) * (this.tuned(id, 1) ? 1.16 : 1)
          if (id === 'orbit') {
            const count = 2 + sig,
              distance =
                (3.1 - art) *
                (this.hasForm(id) ? 1 - 0.3 * Math.cos(Math.min(1, (this.tick - this.tideAt) / 90) * Math.PI) : 1)
            for (let i = 0; i < count && this.status === 'active'; i++) {
              const phase = this.tick * 0.012 + (i * 2 * Math.PI) / count
              this.areaPower(
                id,
                player.x + Math.cos(phase) * distance,
                player.y + Math.sin(phase) * distance,
                1.35 + 0.12 * level + (this.tuned(id, 0) ? 0.35 : 0) + 0.55 * echo,
                (10 + 3.1 * level) * strength,
                'ice',
              )
            }
            this.nextPowerTick[id] = this.tick + 96 - 7 * level
          } else if (id === 'quake') {
            const x = target.x,
              y = target.y,
              d = 3.5 - 1.2 * echo,
              r = 1.65 + 0.15 * level + (this.tuned(id, 0) ? 0.4 : 0) + 0.6 * sig
            const force = (22 + 5 * level) * strength * (fused(this.cardLevels, id) ? 1.2 : 1)
            this.areaPower(id, x, y, r, force, 'physical')
            if (this.status === 'active' && this.hasForm(id)) {
              const second = force * (0.7 + 0.245 * art),
                accept = sharedLimit(second)
              for (const a of [angle - 0.56, angle + 0.56])
                this.areaPower(id, x + d * Math.cos(a), y + d * Math.sin(a), r, second * 0.6, 'physical', accept)
            } else if (this.status === 'active')
              this.areaPower(
                id,
                x + d * Math.cos(angle),
                y + d * Math.sin(angle),
                r,
                force * (0.7 + 0.245 * art),
                'physical',
              )
            this.nextPowerTick[id] = this.tick + 195 - 11 * level
          } else {
            for (let i = 0; i < 3 + sig && this.status === 'active'; i++) {
              const d = 1.8 + i * 2.35
              const foot = i % 2 && this.hasForm(id) ? this.trail[i * 2] : undefined
              const back = foot && this.tick - foot.at < 72 && Math.hypot(foot.x - player.x, foot.y - player.y) > 0.75
              this.areaPower(
                id,
                back ? foot.x : player.x + d * Math.cos(angle),
                back ? foot.y : player.y + d * Math.sin(angle),
                1.2 +
                  0.08 * level +
                  (this.tuned(id, 0) ? 0.25 : 0) +
                  0.45 * art +
                  Number(fused(this.cardLevels, id)) * 0.35,
                (12 + 3 * level) * strength * (i === 0 ? 1 + 0.5 * echo : 1),
                'fire',
              )
            }
            this.nextPowerTick[id] = this.tick + 184 - 10 * level
          }
        } else if (id === 'meteor') {
          const x = target.x,
            y = target.y
          const radius =
            (2.45 + 0.32 * level + 0.2 * this.pathRank('firestorm', 'p4') + 0.45 * this.pathRank('meteor', 'signature') + (this.tuned(id, 0) ? 0.9 : 0)) *
            this.area
          const bearing = this.hasForm(id) ? Math.atan2(y - player.y, x - player.x) : undefined
          const cluster = []
          if (bearing === undefined) this.emitPower(id, x, y, 0, radius, 0, 0, 'fire', 'cast')
          else
            for (let j = 0; j < 3; j++) {
              const angle = bearing + (j * TWO_PI) / 3
              const mark = {
                x: x + 0.56 * radius * Math.cos(angle),
                y: y + 0.56 * radius * Math.sin(angle),
                radius: 0.69 * radius,
              }
              cluster.push(mark)
              const cast = () => this.emitPower('meteor', mark.x, mark.y, 0, mark.radius, 0, 0, 'fire', 'cast')
              if (j) this.defer(6 * j, cast)
              else cast()
            }
          this.meteorImpact = { x, y, tick: this.tick + 19, cluster: cluster.length ? cluster : undefined }
          this.nextPowerTick[id] = this.tick + 298 - level * 19
        } else if (id === 'rift' || id === 'nova') {
          const pull = id === 'rift'
          const x = pull ? target.x : player.x,
            y = pull ? target.y : player.y
          const radius =
            4 +
            0.4 * level +
            (!pull ? 0.65 * this.pathRank('nova', 'signature') : 0.8 * this.pathRank('rift', 'echo')) +
            (this.tuned(id, 0) ? 1.5 : 0)
          const force = 15 + level * 5 + (!pull && this.tuned(id, 1) ? 12 : 0)
          const element = pull ? (fused(this.cardLevels, 'rift') ? 'fire' : 'electric') : 'ice'
          if (!this.hasForm(id)) this.areaPower(id, x, y, radius, force, element)
          else if (pull) {
            const angle = Math.atan2(y - player.y, x - player.x)
            const ax = -Math.sin(angle) * radius * 0.44 * this.area,
              ay = Math.cos(angle) * radius * 0.44 * this.area
            const hit = sharedLimit(force)
            for (const side of [-1, 1])
              this.areaPower(id, x + side * ax, y + side * ay, radius * 0.7, force, element, (e, v) =>
                ((e.x - x) * ax + (e.y - y) * ay) * side < 0 ? 0 : hit(e, v),
              )
            this.defer(39, () => this.areaPower('rift', x, y, radius * 0.7, force, element, hit))
          } else {
            const marked = new Set<number>()
            this.areaPower('nova', x, y, radius, force * 0.7, 'ice', (e, v) => {
              marked.add(bodyKey(e))
              return v
            })
            this.defer(19, () =>
              this.areaPower('nova', x, y, radius, force * 0.45, 'physical', (e, v) =>
                marked.has(bodyKey(e)) ? v : 0,
              ),
            )
          }
          this.nextPowerTick[id] = this.tick + 245 - 15 * level
        } else if (id === 'waterfall') {
          this.waterfallPower(target, level)
          if (this.status === 'active' && fused(this.cardLevels, 'waterfall')) this.skyBolt(0.35, false)
          this.nextPowerTick[id] = this.tick + 222 - level * 16
        } else {
          this.chainPower(
            id,
            player.x,
            player.y,
            13,
            17 + 6 * level,
            2 +
              Math.floor(level) +
              (level === 5 ? 3 : 0) +
              this.pathRank('lightning', 'signature') + this.pathRank('storm-tide', 'p5') +
              (this.tuned(id, 0) ? 2 : 0),
            3.8 + 0.25 * level + (this.tuned(id, 1) ? 1.8 : 0) + 0.9 * this.pathRank('lightning', 'echo') + 0.35 * this.pathRank('storm-tide', 'p3'),
          )
          if (this.status === 'active' && this.pathRank('lightning', 'technique')) this.skyBolt(0.45, true)
          this.nextPowerTick[id] = this.tick + (this.synergy ? 142 : 207) - level * 14
        }
      }
      // Pulse Engine, Haste and an evolved power under Apex all shorten the wait.
      const recovery = this.powerRecovery(id,level)
      if (recovery !== 1)
        this.nextPowerTick[id] = this.tick + Math.round((this.nextPowerTick[id] - this.tick) * recovery)
      if (id === 'lodestar' && this.sky.merged) {
        const half = (recovery + this.powerRecovery('sunbee', 5)) * 0.5
        this.nextPowerTick.sunbee = this.nextPowerTick.lodestar = this.tick + Math.round(skyWait(id, level) * half)
        this.powerWait.sunbee = this.nextPowerTick.sunbee - this.tick
      }
      this.powerWait[id] = Math.max(1, this.nextPowerTick[id] - this.tick)
      if (this.status !== 'active') return
    }
  }

  private powerRecovery(id: string, level: number) {
    const singer = this.calling === 'singer' ? this.oath('singer') + 0.01 * this.pathRank('singer-oath','p1') +
      0.02 * this.pathRank('singer-oath', level <= 3 ? 'p3' : 'p4') +
      (this.player.health < this.player.maxHealth / 2 ? 0.02 * this.pathRank('singer-oath','p5') : 0) : 0
    return (
      this.autoRecovery * this.relayRecovery *
      (1 - 0.02 * this.pathRank('convergence', 'p2')) *
      (id === 'lightning' ? 1 - 0.04 * this.pathRank('storm-tide', 'p1') : 1) *
      (id === 'meteor' ? 1 - 0.04 * this.pathRank('firestorm', 'p5') : 1) *
      (1 - Math.min(0.4, singer)) *
      (1 - 0.03 * this.pathRank('reserve-core', 'p1') -
        (this.player.health < this.player.maxHealth / 2 ? 0.06 * this.pathRank('reserve-core', 'p3') : 0) -
        (level <= 3 ? 0.06 * this.pathRank('reserve-core', 'p5') : 0)) *
      (1 - 0.015 * this.strength('reserve-core') - 0.05 * Number(fused(this.cardLevels, 'reserve-core'))) *
      (id === 'orbit' && fused(this.cardLevels, id) ? 0.85 : 1) *
      (1 - 0.08 * this.pathRank(id, 'cycle') - 0.03 * (this.allocations[id]?.tempo ?? 0)) *
      (this.skills.includes('pulse') ? 0.9 : 1) *
      (1 - 0.015 * this.haste) *
      (level >= 5 && this.skills.includes('apex') ? 0.9 : 1)
    )
  }

  /** Read the combat getters against the offered rank. No pick, RNG, pool or path in the run is changed. */
  private tabletView(id: string, rank: number, quality: number, path?: PathId, build?: Allocation): CombatSim {
    const power = SURVIVOR_POWERS.includes(id as SurvivorPowerId)
    return Object.assign(Object.create(this), {
      cardLevels: { ...this.cardLevels, [id]: rank },
      quality: { ...this.quality, [id]: quality },
      powerLevels: power ? { ...this.powerLevels, [id]: rank } : this.powerLevels,
      pathRanks: path ? { ...this.pathRanks, [id]: { ...this.pathRanks[id], [path]: this.pathRank(id, path) + 1 } } : this.pathRanks,
      allocations: build ? { ...this.allocations, [id]: build } : this.allocations,
    })
  }

  private callingElementBonus(element: ElementId) {
    if (this.calling === 'herald' && element === 'electric') return 1 + 0.05 * this.pathRank('herald','p2')
    if (this.calling === 'ember' && element === 'fire') return 1 + 0.05 * this.pathRank('ember','p2') + 0.04 * this.pathRank('ember-oath','p3')
    if (this.calling === 'ember' && element === 'poison') return 1 + 0.05 * this.pathRank('ember-oath','p4')
    return 1
  }

  private powerElement(id: SurvivorPowerId): ElementId {
    if (isFieldArm(id)) return armElements[id]
    const rank = this.cardLevel(id)
    const ice = (isTrialPower(id) && trialElements[id] === 'ice') || id === 'orbit' || id === 'waterfall' || id === 'nova' || id === 'frostchain' || id === 'avalanche'
    return isTrialPower(id) ? trialElements[id] : ice ? 'ice'
      : id === 'meteor' || id === 'pyre' || id === 'hexes' || id === 'geyser' || id === 'sundial' ? 'fire'
      : id === 'lightning' || id === 'sunbee' || id === 'prismray' ? 'electric'
      : id === 'rift' ? (fused(this.cardLevels, 'rift') ? 'fire' : 'electric')
      : id === 'aura' ? (this.cardLevel('firestorm') ? 'fire' : rank >= 3 ? 'electric' : 'physical')
      : id === 'totem' || id === 'scarab' || id === 'mire' ? 'poison' : 'physical'
  }

  private tabletPower(id: SurvivorPowerId) {
    const rank = this.cardLevel(id)
    const reserve = 1 + 0.04 * this.pathRank('reserve-core', 'p2') +
      (rank >= 5 ? 0.06 * this.pathRank('reserve-core', 'p4') : 0)
    const element = this.powerElement(id)
    const multiplier = this.damageScale * this.powerBoost(id) * reserve *
      this.callingElementBonus(element) * (this.skills.includes('fuse') ? 1.15 : 1) *
      (element === 'ice' ? 1 + 0.06 * this.pathRank('shatterpoint', 'p5') : 1)
    return powerMetric(id, rank, {
      levels: this.cardLevels, area: this.area, form: this.hasForm(id), mask: this.tuning[id] ?? 0,
      path: this.pathRank.bind(this), recovery: this.powerRecovery(id, powerWeight(rank)), multiplier,
    })
  }

  tabletMetric(id: string, rank: number, quality: number, draft?: Allocation, branch?: PathId) {
    if (SURVIVOR_POWERS.includes(id as SurvivorPowerId)) {
      const view = this.tabletView(id, rank, quality, branch, draft)
      if ((id === 'sunbee' || id === 'lodestar') && view.solarEclipse)
        return value(view.tabletEclipse().damage) + ' centre · 35% outer ring'
      return view.tabletPower(id as SurvivorPowerId).metric
    }
    if (Object.hasOwn(WEAPON_SPECS, id))
      return this.tabletView(id, rank, quality, branch, draft).tabletWeapon(id as WeaponId).metric
    if (isAction(id)) {
      const view = this.tabletView(id, rank, quality, branch, draft)
      const path = (key: PathId) => view.pathRank(id, key)
      return actionMetric(id, view.weight(id), path('p1'), path('p2'), path('p3'), path('p5'), path('p4'), this.skillRecovery)
    }
    if (isCharm(id)) {
      const view = this.tabletView(id, rank, quality, branch, draft)
      return charmMetric(id, view.weight(id), view.pathRanks[id])
    }
    if (id === 'dodge') return value(100 * this.tabletView(id, rank, quality, branch, draft).dodgeChance) + '% dodge · 45% cap'
    if (id === 'field') return metres(this.tabletView(id, rank, quality, branch, draft).attractRadius) + ' pickup'
    if (id === 'magnet-pill' || id === 'blade-rush' || id === 'rapid-fire' || id === 'heartseed' || isRelicArt(id)) {
      const view = this.tabletView(id, rank, quality, branch, draft)
      return perkMetric(id, view.weight(id), view.pathRanks[id])
    }
    if (isOmen(id)) {
      const view = this.tabletView(id,rank,quality,branch,draft)
      return omenMetric(id,view.weight(id),view.pathRanks[id])
    }
    if (id === 'splinters') {
      const view = this.tabletView(id, rank, quality, branch, draft)
      const damage = (9 + 5 * (view.weight(id) + view.pathRank(id, 'p1'))) * (fused(view.cardLevels, id) ? 1.4 : 1)
      return value(damage * view.damageScale) + ' damage · ' + metres(5.2 + view.pathRank(id, 'p2')) + ' search'
    }
    if (id === 'supply-health') {
      const extra = branch === 'p1' ? 6 : branch === 'p4' ? 3 : 0
      const healed = Math.min(45 + extra, this.player.maxHealth - this.player.health)
      const excess = Math.min(extra, 45 + extra - healed)
      const shield = (branch === 'p2' ? 6 : branch === 'p4' ? 3 : 0) + excess
      return 'Heal ' + value(healed + (branch === 'p5' ? 3 : 0)) + ' HP' +
        (branch === 'p5' ? ' · +3 max HP' : shield ? ' · ' + value(shield) + ' shield' : '')
    }
    if (id === 'supply-rounds') {
      const charge = Math.min(branch === 'p3' && this.canSpecial ? 4 : 3, 12 - this.charge)
      return 'Up to ' + (branch === 'p2' ? 75 : 50) + '% reserves · +' + value(charge) + ' charge'
    }
    if (id === 'overdrive' && branch)
      return '+' + (branch === 'p2' ? 10 : branch === 'p4' ? 9 : 8) + '% base damage · +' +
        (branch === 'p1' ? 13 : branch === 'p4' ? 11 : 10) + ' max HP'
  }

  private tabletEclipse() {
    const part = (key: SkyId) => skyDamage(key, 5) * (this.tuned(key, 1) ? 1.16 : 1) * this.powerBoost(key)
    const damage = (part('lodestar') + part('sunbee')) * this.damageScale *
      (1 + 0.04 * this.pathRank('reserve-core', 'p2') + 0.06 * this.pathRank('reserve-core', 'p4'))
    const wait = skyWait('lodestar', 5) * (this.powerRecovery('sunbee', 5) + this.powerRecovery('lodestar', 5)) * 0.5
    const radius = orbitRadius(5, this.pathRank('lodestar', 'signature'), this.tuned('lodestar', 0)) * this.area
    const interval = seconds(Math.round(wait))
    return { damage, interval, facts: [
      ['Solar Eclipse', 'Replaces both attacks · frees one automatic slot'],
      ['Centre', metres(this.eclipseCore()) + ' · 68 + 32 base · ' + value(damage) + ' with bonuses'],
      ['Ring', metres(radius) + ' · 35% · ' + value(damage * 0.35) + ' with bonuses'],
      ['Recovery', interval + ' · tracks for 0.4 s'],
    ] }
  }

  /** Compare alternatives at the same new rank. Changing weapon tuning refreshes these numbers too. */
  tabletPath(card: CardChoice, option: Pick<PathOption, 'id' | 'text'>, draft?: Allocation) {
    const { id, nextLevel } = card
    const key = option.id
    if (card.kind !== 'power' && card.kind !== 'manual') return option.text
    if (!['focus', 'rapid', 'cycle', 'reserve', 'hunt'].includes(key) && id !== 'meteor') return option.text
    const quality = (this.quality[id] ?? 0) + (card.worth ?? 0)
    const base = this.tabletView(id, nextLevel, quality, undefined, draft)
    const withPath = this.tabletView(id, nextLevel, quality, key, draft)
    if (card.kind === 'manual') {
      const w = id as WeaponId
      const before = base.tabletWeapon(w), after = withPath.tabletWeapon(w)
      if (key === 'rapid') return value(before.rate) + ' → ' + value(after.rate) + ' attacks/s'
      if (key === 'reserve') return value(before.reload) + ' → ' + value(after.reload) + ' s reload'
      if (key === 'focus') return value(before.damage) + ' → ' + value(after.damage) + ' damage'
      return option.text
    }
    const power = (view: CombatSim) => (id === 'lodestar' || id === 'sunbee') && view.solarEclipse
      ? view.tabletEclipse() : view.tabletPower(id as SurvivorPowerId)
    const before = power(base), after = power(withPath)
    if (key === 'cycle') return before.interval === 'Always active'
      ? 'Always active at this rank' : before.interval + ' → ' + after.interval + ' recovery'
    if (key === 'focus') return value(before.damage) + ' → ' + value(after.damage) + ' damage'
    if (key === 'hunt' && id !== 'lodestar' && id !== 'sunbee') {
      const hit = (view: CombatSim) => value(before.damage * (1 + 0.18 * view.pathRank(id, 'hunt')))
      return hit(base) + ' → ' + hit(withPath) + ' vs Brutes and Wardens'
    }
    if (id === 'meteor') {
      if (key === 'signature') {
        const radius = (view: CombatSim) => meteorRadius(powerWeight(nextLevel), view.pathRank.bind(view),
          view.tuned('meteor', 0), view.hasForm(id), view.area)
        const a = radius(base), b = radius(withPath)
        return value(a) + ' → ' + metres(b) + ' · +' + Math.round(100 * ((b / a) ** 2 - 1)) + '% area'
      }
      if (key === 'echo') return value(before.damage) + ' hit + ' +
        value(before.damage * 0.22 / (base.hasForm(id) ? 0.62 : 1)) + ' after 0.5 s'
      if (key === 'technique') return value(base.meteorBurn()) + ' → ' + value(withPath.meteorBurn()) + ' s burn'
    }
    return option.text
  }

  private meteorBurn() {
    return 1.2 + 0.2 * this.pathRank('linger', 'p2') + 0.6 * this.pathRank('meteor', 'technique') +
      (this.calling === 'ember' ? 0.2 * this.pathRank('ember-gift', 'p4') : 0)
  }

  tabletFacts(card: CardChoice, draft?: Allocation, branch?: PathId): string[][] {
    const { id } = card
    const view = this.tabletView(id, card.nextLevel, (this.quality[id] ?? 0) + (card.worth ?? 0), branch, draft)
    if (card.kind === 'power') {
      if ((id === 'lodestar' || id === 'sunbee') && view.solarEclipse) return view.tabletEclipse().facts
      const power = id as SurvivorPowerId
      const { facts, interval } = view.tabletPower(power)
      if (card.level) {
        const current = this.tabletPower(power).interval
        if (current !== interval) facts[2]![1] = current + ' → ' + interval
      }
      if (id === 'meteor') {
        const burn = 12 * (1 + 0.06 * this.pathRank('linger', 'p4')) * this.damageScale * this.affliction
        facts.push(['Burn', value(burn) + ' damage/s for ' + value(view.meteorBurn()) + ' s · refreshes on hit'])
      }
      return facts
    }
    if (card.kind === 'manual') return view.tabletWeapon(id as WeaponId).facts
    const base = view.passiveFacts(card, this, branch)
    const held = this.pathRanks[id]
    if (held) {
      const field = fieldOptions(card, {})
      if (field) for (const p of field) {
        const picked = held[p.id]
        if (picked) base.push([p.title + ' ×' + picked, p.text + ' per pick'])
      }
    }
    return base
  }

  private manualRate(w: WeaponId) {
    const ticks = cadenceTicks(this.baseInterval(w), this.manualSpeed(w))
    return 60 / Math.max(w === 'sunspike' || w === 'longbow' ? 13 : 1, ticks)
  }

  private tabletWeapon(w: WeaponId) {
    const s = WEAPON_SPECS[w], sword = w === 'katana'
    const twin = w === 'smg' && this.prestige.rank >= 1
    const offhand = w === 'pistol' && this.skills.includes('dual-wield')
    const sig = this.pathRank(w, 'signature'), tech = this.pathRank(w, 'technique')
    const paired = fused(this.cardLevels, w)
    const rate = this.manualRate(w)
    const reload = this.magazineTime(w)
    const base = this.standing.hit(w) * (twin ? 0.9 : 1)
    let damage = base
    const rows: string[][] = []
    const degrees = (radians: number) => value(radians * 180 / Math.PI) + '°'
    if (sword) {
      const reach = this.bladeReach('')
      const arc = Math.acos(0.16 - 0.24 * tech - (paired ? 0.13 : 0)) + (this.pathRank('edge', 'p2') + this.pathRank('blade-rush', 'p3')) * Math.PI / 72
      rows.push(['First cut', metres(reach) + ' reach · ' + degrees(2 * arc) + ' sweep'],
        ['Chain', this.swordLength + ' cuts · ' + value(this.swordLength / rate) + ' s'],
        ['Finisher', swordBeats[this.swordLength - 1].name + ' · ' + value(base * swordBeats[this.swordLength - 1].weight) + ' damage'])
    } else if (w === 'flame') {
      const reach = (4.7 + 1.4 * tech + Number(paired)) *
        (1 + 0.04 * this.strength('horizon') + 0.05 * this.pathRank('horizon', 'p1')) * (1 + 0.5 * (this.area - 1))
      rows.push(['Cone', metres(reach) + ' · ' + degrees(2 * (0.36 + 0.12 * sig + 0.05 * Math.min(3, this.cardLevel('split')))) +
        ' · 65% damage at full reach'])
    } else if (w === 'censer') {
      const reach = (3.05 + 0.2 * this.pathRank('span', 'p3') + 0.4 * sig) * (1 + 0.6 * (this.area - 1))
      rows.push(['Sweep', metres(reach) + ' reach · ' + degrees(2 * Math.acos(-0.18))],
        ['Slam', 'Every ' + (tech ? 'second' : 'third') + ' swing · ' + value(base * 1.7 * (paired ? 1.2 : 1)) + ' damage'])
    } else {
      const wedge = w === 'shotgun' && this.hasForm(w)
      const volley = isFieldWeapon(w) ? fieldVolley(w, sig, this.hasForm(w), false)
        : isTrialManual(w) ? trialVolley(w, sig, this.hasForm(w), false) : undefined
      const pellets = (volley?.count ?? s.pellets) + (w === 'shard' ? sig : 0) + (w === 'lantern' ? sig + Number(paired) : 0) +
        (w === 'shotgun' ? Number(paired) + (this.skills.includes('fragment') ? 2 : 0) : 0)
      const remaining = pellets - (wedge ? 3 : 0)
      const cut = w === 'shotgun' ? fan(remaining, this.origin.shotChoke) : undefined
      const count = cut?.count ?? remaining
      // Run the real projectile initializer in an isolated one-slot pool. Use an ordinary
      // shot to exclude first-volley and perfect-reload bonuses from the comparison.
      const probe: CombatSim = Object.assign(Object.create(this), {
        player: { ...this.player, weapon: w, maxMagazine: s.magazine, magazine: w === 'arcfork' ? 1 : 0 },
        perimeter: false, primed: false, activeProjectiles: [], projectileFree: [0],
        projectiles: [createProjectile(0)], flying: new LiveSlots(1),
      })
      const shot = probe.fireFriendly(0, base, w, probe.attackElement)!
      damage = shot.damage * (cut?.hit ?? volley?.hit ?? 1)
      const moving = this.moveVX ** 2 + this.moveVY ** 2 > 0.01
      const spread = (this.indexShots > 0 ? 0.65 : 1) * (this.tick < this.steadyUntil ? 0.15 : 1) *
        (w === 'shard' ? 1 - 0.32 * tech : w === 'smg' ? 1 - 0.35 * sig : w === 'shotgun' ? 1 - 0.28 * sig : 1) *
        (this.origin.plummet && !moving && this.dashTimer <= 0 ? 0.7 : 1) * (1 - this.training.steady) *
        (1 - 0.06 * this.pathRank('horizon', 'p3')) *
        (this.stillTicks === this.steadyTicks ? (1 - 0.05 * this.weight('still-hand')) * (1 - 0.08 * this.pathRank('still-hand', 'p2')) : 1) *
        (moving ? 1 - this.gem(6, w) / 100 : 1) * (this.bonuses[w]?.precision ?? 1)
      const half = wedge
        ? (0.08 + 0.05 * Math.floor((remaining - 1) / 2)) * (1 - 0.28 * sig)
        : (isArchery(w) && count > 1 ? s.spread : scatterAngle(count - 1, count, s.pellets, s.spread, 1)) *
          spread * (volley?.spread ?? 1)
      const halfAngle = w === 'shard' && this.hasForm(w) ? Math.atan(half / 3) : half
      rows.push(['Main volley', count + ' × ' + value(damage) + ' damage' + (wedge ? ' + slug × ' + value(shot.damage * 3) : '')],
        ['Spread', 'Up to ±' + degrees(halfAngle * (cut?.width ?? 1)) + ' from aim · main shots'])
      if (w !== 'mortar') rows.push(['Flight', value(Math.hypot(shot.vx, shot.vy)) + ' m/s · ' +
        Math.max(0, shot.hitsRemaining - 1) + ' extra targets pierced'])
      if (shot.jumps)
        rows.push(['Electric arc', shot.jumps + (shot.jumps === 1 ? ' jump' : ' jumps') + ' · ' + metres(JUMP_METRES) + ' · −10% each'])
      if (shot.hitsRemaining > 1 && isBullet(w))
        rows.push(['Penetration', 'Up to 4 bodies · −25%, then −15%, then −7.5% per pass before perks'])
      const side = Math.min(this.cardLevel('split'), sideLimit(w)), fork = this.pathRank(w, 'fork')
      if (fork) rows.push(['Fork', fork + ' × ' + value(shot.damage * sidePercent(w) / 100) + ' damage'])
      if (side) rows.push(['Split shot', side + ' × ' +
        value(shot.damage * (sidePercent(w) + 4 * this.weight('split') + 5 * this.pathRank('split', 'p1')) / 100) + ' damage'])
      if (offhand || twin) rows.push(['Off hand', value(shot.damage * (twin ? 1 : 0.75)) + ' damage · ' +
        (twin ? 'uses a second round when available' : 'no extra ammo')])
      if (w === 'arcfork') rows.push(['Final cell', Math.min(4,(shot.jumps ?? 1)+2) + ' jumps · −10% each'])
      if (w === 'sunjaw') rows.push(['Furnace', '+35% within ' + metres(shot.reachGate!) + ' of the muzzle'])
      if (w === 'thornjack') rows.push(['Open barb', '+' + (this.hasForm(w) ? 70 : 40) + '% beyond ' + metres(shot.reachGate!)])
      if (w === 'flaregun') rows.push(['Flare', value(1.65 + sig * .55) + ' m · ' + (40 + 15 * tech) + '% to nearby foes'])
      if (w === 'needler') rows.push(['Poisoned', '+' + (25 + sig * 20) + '% direct damage'])
      if (w === 'slugger') rows.push(['Chilled', '+' + (20 + sig * 25) + '% direct damage · knockback'])
      if (isArchery(w)) rows.push(['Nock', arrowName(w, this.ammoFor(w)) + (w === 'longbow' ? ' · 0.2 s draw' : '')])
      const school = this.study?.skills[w]
      const rounds = (n: number, hit: number) => (n > 1 ? n + ' × ' : '') + value(hit) + ' damage'
      if (school?.chamber)
        rows.push(['First chamber', rounds(count, damage * FULL_BORE * this.openingVolley(true) * (1 + this.gem(0, w) / 100))])
      if (school?.last || w === 'arcfork' || w === 'revolver' || w === 'cinderlock' || w === 'veindrinker') {
        const burst = isTrialManual(w) ? trialVolley(w, sig, this.hasForm(w), true)
          : isFieldWeapon(w) ? fieldVolley(w, sig, this.hasForm(w), true) : undefined
        const hit = shot.damage * (burst?.hit ?? 1) * (school?.last ? PARTING_SHOT : 1)
        rows.push(['Final chamber', rounds(burst?.count ?? count, hit)])
      }
      if (w === 'saltshot' || w === 'cindermaw') rows.push(['Falloff', metres(.42 + shot.life * Math.hypot(shot.vx, shot.vy)) + ' max range'])
      if (w === 'sawthorn') rows.push(['Bleed', '22% extra damage over 1.5 s'], ['Cutter radius', metres(shot.radius)])
      if (w === 'veindrinker') rows.push(['Siphon', 'Recover 3% of enemy HP removed'])
      if (w === 'tidecoil') rows.push(['Soaked', '+25% ice and electric damage for 3 s'])
      if (w === 'wraithbell') rows.push(['Hex', '+12% direct damage for 3 s · refreshes'], ['Orb radius', metres(shot.radius)])
      if (isFieldWeapon(w) || isTrialManual(w)) {
        const specials = [1,2,3].map(tier => (isTrialManual(w) ? trialSpecial(w, tier) : fieldSpecial(w, tier)).count)
        rows.push(['Special volley', specials.join(' / ') + ' projectiles'])
      }
      if (w === 'sunspike') rows.push(['Cast', '0.2 s wind-up · 10 m'],
        ['Recall', seconds(spearTime(!!sig)) + ' lodged · ' + value(recallDamage(!!tech) * 100) + '% returning'])
      if (w === 'foldbow') rows.push(['Anchors', '9 m · 5 s to place the next arrow'],
        ['Wire', seconds(wireTime(!!sig)) + ' · ' + value(wireDamage(!!tech) * 100) + '% once per body'])
      if (w === 'glassgun') rows.push(['Lens', '+20 heat per shot · 100 capacity'],
        ['Bank', beamRange(!!tech) + ' m · ' + (tech ? 2 : 1) + ' reflections at ' + value(bankDamage(!!sig) * 100) + '% per bounce'])
      if (twin) rows.push(['Twin Fire', 'Every sixth pair arcs for 35% within 4 m'])
    }
    const metric = value(damage) + (sword || w === 'censer' ? ' per swing' : ' per shot') + ' · ' + value(rate) + ' attacks/s'
    rows.push([sword ? 'Mean rate' : 'Rate', value(rate) + ' attacks/s · ' + value(1 / rate) + ' s apart'])
    if (s.magazine) {
      const capacity = this.reserveCapacity(w)
      const reserve = this.loadout.includes(w) ? Math.min(capacity, this.reserves[w] + Math.ceil(s.reserve * 0.28)) : this.reserves[w]
      rows.push(['After pick', this.magazines[w] + '/' + (s.magazine + (this.bonuses[w]?.magazine ?? 0)) + ' loaded · ' +
        reserve + '/' + capacity + ' reserve'], ['Reload', value(reload) + ' s'])
    }
    return { metric, damage, rate, reload, facts: rows }
  }

  private passiveFacts(card: CardChoice, before: CombatSim, branch?: PathId): string[][] {
    const { id } = card
    const { health, maxHealth } = this.player
    const path = (key: PathId) => this.pathRank(id, key)
    const cap = (amount: number) => value(Math.min(maxHealth, health + amount))
    const weight = this.weight(id)
    const change = (a: number, b: number, unit: string) => value(a) + ' → ' + value(b) + unit
    if (id === 'magnet-pill') {
      const mods = this.pathRanks[id]
      const reach = this.attractRadius + magnetReach(weight, mods)
      return [['XP radius', metres(reach)], ['Pulse', metres(reach + magnetWave(mods)) + ' every ' + magnetTicks(mods)/60 + ' s'],
        ['Claim', 'Runes keep flying to you after the pulse']]
    }
    if (id === 'heartseed') return [
      ['Recovery', value(heartRate(weight, this.pathRanks[id])) + ' HP/s'],
      ['Below half HP', value(heartRate(weight, this.pathRanks[id], true)) + ' HP/s'],
      ['Walk speed', (100 - 5 * path('p1')) + '%'], ['Hits blocked', String(before.hitWards + Number(path('p2') > before.pathRank(id, 'p2')))],
    ]
    if (id === 'blade-rush' || id === 'rapid-fire') return this.loadout
      .filter(w => (w === 'katana') === (id === 'blade-rush'))
      .map(w => [w === 'katana' ? 'Katana' : MANUALS.find(c => c.id === w)?.title ?? w, change(before.tabletWeapon(w).rate, this.tabletWeapon(w).rate, ' attacks/s')])
    if (isOmen(id)) return omenDetails(id,weight,this.pathRanks[id])
    if (isCharm(id)) {
      const rows = charmFacts(id, weight, this.pathRanks[id])
      if (id === 'ironheart') {
        const gain = ironHP(weight, this.pathRanks[id]) - ironHP(before.weight(id), before.pathRanks[id])
        rows.unshift(['On pick', '+' + gain + ' max HP · heal up to ' + (gain + (branch === 'p2' ? 8 : 0)) + ' HP'])
      }
      return rows
    }
    if (isFieldRite(id)) return [
      ['Active slot', before.actionSwap(id) + ' · V / L3 or tap the badge · this expedition'],
      ['Recharge', value(this.skillRecovery * cooldown(id, weight, path('p5'))) + ' s · failed casts keep the charge'],
      ...riteFacts(id, weight, this.pathRanks[id]),
    ]
    if (isArcanum(id)) return [
      ['Active slot', before.actionSwap(id) + ' · V / L3 or tap the badge · this expedition'],
      ['Recharge', value(this.skillRecovery * cooldown(id, weight, path('p5'))) + ' s · failed casts keep the charge'],
      ...arcaneFacts(id, arcaneStats(id, weight, path('p1'), path('p2'), path('p3'), path('p4'))),
    ]
    if (isAction(id)) return [
      ['Active slot', this.actionSwap(id) + ' · V / L3 or tap the badge · this expedition'],
      ['Recharge', value(this.skillRecovery * cooldown(id, weight, path('p5'))) + ' s · no valid target keeps the charge'],
      ['Effect', id === 'flareguard' ? 'Approaching hostile shots only · excludes boss volleys' :
        id === 'backtrace' ? 'Move at least 0.5 m with a clear path to the earlier position.' :
        'Search ' + metres(7 + path('p1') * 0.8) + ' · stone or iron first, then nearest foe'],
    ]
    if (commands.includes(id)) {
      const pet = this.pet
      const wait = pet ? FEATS[PETS[pet.species].call].recharge / callRate(pet.haste, this.gem(2), this.training.bond) : undefined
      return [
        ['Command', 'Trigger with a fully charged pet call'],
        ['Recharge', wait ? value(wait) + ' s after the call · kills accelerate recovery' : 'Requires a companion'],
        ['Target', id === 'fetch-find' ? value(2 * Math.acos(0.7) * 180 / Math.PI + 14 * path('p2')) + '° aim cone · equipment first' :
          id === 'fell-joint' ? 'Nearest leg on aim line · ' + value(2 + 0.4 * path('p3')) + ' s slow' :
          'Lesser enemies only · excludes hunters, Brutes, bosses and tempered foes'],
      ]
    }
    if (id === 'wing-guard') return [
      ['Reaction', 'Interrupt one Shrike preparing a dive within ' + metres(dive.approach)],
      ['Hold', value(0.55 + 0.15 * path('p1')) + ' s · ' + value(dive.cooldown + 0.3 * path('p2')) + ' s until its next dive'],
    ]
    if (reactions.includes(id)) return [
      ['Reaction', 'Scan every ' + seconds(6 - this.pathRank('trail-nose', 'p3')) + ' · no call needed'],
      ['Signal', id === 'watch-eye' ? seconds(7 + 12 * path('p3')) + ' · nearest rear wind-up or charge' :
        seconds(7 + 18 * path('p2')) + ' · nearest loose material'],
    ]
    switch (id) {
      case 'vital': {
        const gain = vitalGain(card.nextLevel, card.worth === undefined ? 1 : STRENGTH[card.rarity], branch)
        const max = maxHealth + gain.capacity
        return [
          ['On pick', '+' + gain.capacity + ' max HP · heal up to ' + gain.healing + ' HP'],
          ['Health', value(health) + '/' + maxHealth + ' → ' + value(Math.min(max, health + gain.healing)) + '/' + max],
        ]
      }
      case 'scavenger':
      case 'field':
        return [['Pickup radius', change(before.attractRadius, this.attractRadius, ' m')]]
      case 'cornered': {
        const range = 3.5 + 0.45 * path('p2')
        const each = 1.2 * weight + 0.3 * path('p1') + (health < maxHealth / 2 ? 0.5 * path('p5') : 0)
        const nearby = this.activeEnemies.filter((e) => Math.hypot(e.x - this.player.x, e.y - this.player.y) < range).length
        return [['Crowd', nearby + ' within ' + metres(range) + ' · scan every 0.1 s'],
          ['Damage', '+' + value(each * Math.min(nearby, this.corneredLimit)) + '% now · +' + value(each * this.corneredLimit) + '% maximum']]
      }
      case 'splinters': return [['Flight', value(17 * (1 + 0.25 * path('p3'))) + ' m/s for ' + seconds(21 + 4 * path('p2')) +
        ' · one hit within ' + metres(0.62 + 0.12 * path('p4'))]]
      case 'hourglass': return [['On dash', 'All nearby foes · −' + (66 + 5 * path('p3')) + '% speed · bosses −30%']]
      case 'tooth': return [['Found this run', this.spoils.coins + ' coins · +' +
        change(card.level ? 100 * before.toothBite : 0, 100 * this.toothBite, '% damage')]]
      case 'momentum': return [['Build stride', 'Run above ' + (60 - 10 * path('p4')) + '% of base speed · ' +
        value(this.stride * 100) + '% built'], ['Decay', value(1 / (2.2 * (1 - 0.25 * path('p2')))) + ' s from full when idle']]
      case 'still-hand': return [['Time to focus', seconds(this.steadyTicks)], ['Resets on', 'Moving or dashing']]
      case 'vamp': return [['Next heal', 'Kill ' + (Math.floor(this.kills / (6 - path('p2'))) + 1) * (6 - path('p2')) +
        ' · up to ' + cap(3 * weight + 2 * path('p1') + (health < 0.3 * maxHealth ? 4 * path('p4') : 0)) + ' HP at current health']]
      case 'second-wind': return [['Once per run', this.spentRescues.secondWind ? 'Already used' :
        Math.min(maxHealth, Math.ceil(maxHealth * (0.2 + 0.1 * weight + 0.05 * path('p1')))) + ' HP on revival · ' +
        value(2.5 + 0.5 * path('p2')) + ' s immunity']]
      case 'suture': {
        const amount = weight + path('p1') + (health < maxHealth * 0.35 ? 2 * path('p2') : 0)
        return [['After reload', cap(amount) + ' HP · ' + cap(amount + 2 * path('p3')) + ' HP on perfect reload']]
      }
      case 'edge': return [['Current weapon', change(before.standing.hit(this.currentWeapon), this.standing.hit(this.currentWeapon), ' base damage')]]
      case 'tempo': return [['Current weapon', change(before.tabletWeapon(this.currentWeapon).rate, this.tabletWeapon(this.currentWeapon).rate, ' attacks/s')]]
      case 'span': return [['Radius scale', change(100 * before.area, 100 * this.area, '%')]]
      case 'electric-shot': return !this.roundArcs
        ? [['Electric damage', 'Stronger electric shots · no round arcs with this kit']]
        : [['Round arc', roundJumps(card.nextLevel) + ' of 4 jumps · ' + metres(JUMP_METRES) + ' each'],
        ['Falloff', '−10% per jump · 90%, 81%, 72.9%, 65.61% before defences'],
        ['Ranks', '+1 jump at 3, 5 and 7 · pierce at 3 · no explosive splash']]
      case 'shock': return [['On hit', 'Electric or every third weapon hit · ' + seconds(26 - 3 * path('p4')) + ' recovery'],
        ['Chain', metres(2.8 + card.nextLevel * 0.3 + path('p2') * 0.45) + ' per jump · −11% per jump to 55%']]
      case 'glass-path': return [['On dash', (3 + path('p1')) + ' shards · ' + seconds(18 - 3 * path('p3')) + ' delay · once per foe']]
      case 'fault': return [['Fracture', metres((2.7 + 0.12 * card.nextLevel + 0.25 * path('p2')) * this.area) + ' radius around you']]
      case 'lode': return [['On cover hit', seconds(this.seamDelay) + ' between pulls']]
      case 'windfall': return [['Trigger', 'Fell a tree · final hit aims the falling trunk']]
      case 'conductor': return [['On Waterfall', 'One arc per wave · each foe once']]
      case 'cold-front': return [['On reload', 'All foes in range · ' + value((this.skills.includes('permafrost') ? 2.25 : 1.75) +
        0.25 * path('p2') + 0.15 * this.pathRank('shatterpoint', 'p2') + 0.5 * this.pathRank('nova', 'technique')) + ' s chill']]
      case 'cinder-step': return [['On dash', card.nextLevel === MAX_RANK ? 'Both departure and landing' : 'Departure only']]
      case 'undertow': return [['Level wave', card.nextLevel === MAX_RANK ? 'Pulls and chills the crowd' : 'Pulls the crowd inward']]
    }
    return []
  }

  private readonly sealedLevel = (id: SealedPower) => powerWeight(this.powerLevels[id])
  /** What the flies may see and do. */
  private openHive(): Hive {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const sim = this
    return {
      get player() {
        return sim.player
      },
      get paceX() {
        return sim.moveVX
      },
      get paceY() {
        return sim.moveVY
      },
      get elapsed() {
        return sim.elapsed
      },
      get stage() {
        return sim.realm
      },
      get open() {
        return (
          !sim.inDuel &&
          !sim.trial &&
          !sim.inTrainingOpening &&
          sim.elapsed >= sim.lullUntil &&
          // Leave space for the entire announced sweep, including the
          // second flight. The hive retries in 2 s if the ground is busy.
          sim.activeEnemies.length < (sim.fieldWaves ? 11 : 130) &&
          (sim.origin.flightReady?.('sweep') ?? true)
        )
      },
      hatch: (bug, x, y) => sim.hatch(bug, x, y),
      leave: (foe) => sim.releaseEnemy(foe),
      drag: (foe) => sim.drag(foe),
      bite: (foe, damage, dx, dy) => sim.sting(foe, damage, dx, dy),
      splash: (x, y, dx, dy) => {
        sim.hurt(BUGS.spitter.damage * (1 + 0.15 * (sim.stage - 1)), sim.facing(-dx, -dy), 'slime', dx, dy)
      },
      tell: (what, x, y, power, dx, dy) => {
        const event = sim.emit(
          what === 'sweep' || what === 'broken' ? 'warning' : 'attack',
          x,
          y,
          what === 'spit' ? 1.3 : 0.1,
          power,
          dx,
          dy,
          'enemy',
          'poison',
          'core',
          'wing',
        )
        if (!event) return
        event.bug = what === 'sweep' || what === 'broken' ? 'gorefly' : 'spitter'
        event.source = what
      },
    }
  }

  /** The host comes in. From here on he follows his own evening. */
  private receive(goat: Enemy) {
    this.hostBody = goat
    this.host.arrive(goat, this.hall)
  }

  /** What the host may see and do. */
  private openHall(): Hall {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const sim = this
    return {
      get player() {
        return sim.player
      },
      get radius() {
        return sim.arenaRadius - 9
      },
      strike: (damage, dx, dy, what) => {
        sim.hurt(damage * BALANCE.host, what !== 'doom' && sim.facing(-dx, -dy), 'host', dx, dy)
      },
      cue: (what, x, y, power) => sim.tellHost(what, x, y, power),
    }
  }

  private tellHost(what: Cue, x: number, y: number, power: number) {
    const event = this.emit('host', x, y, 0.1, power, 0, 0, 'enemy', 'fire', 'core', 'boss')
    if (event) event.source = what
    if (what !== 'part') return
    this.emit('phase', x, y, 0.15, power, 0, 0, 'enemy', 'electric', 'core', 'boss', wardenHints[3]![power - 1])
  }

  private hatch(bug: Bug, x: number, y: number) {
    if (this.activeEnemies.length >= 178 || !(this.origin.flightReady?.('sweep') ?? true) ||
      !this.spawnEnemy('wing', 9, 0, undefined, 'sweep')) return undefined
    const foe = this.activeEnemies[this.activeEnemies.length - 1]!
    const spec = BUGS[bug]
    foe.maxHealth = foe.health = Math.ceil((foe.maxHealth * spec.health) / ENEMIES.wing.health)
    foe.bug = bug
    foe.guise = undefined
    foe.shrike = false
    // One of a swarm: it gives a third of a rune, and steel goes straight through it.
    foe.swarm = bug === 'gorefly'
    foe.radius = spec.radius
    foe.x = x
    foe.y = y
    return foe
  }

  private sting(foe: Enemy, damage: number, dx: number, dy: number) {
    if (this.parryTimer > 0 && this.player.invulnerable <= 0 && this.facing(-dx, -dy)) {
      this.parry(damage)
      foe.knockX = -dx * 12
      foe.knockY = -dy * 12
      this.hit(foe, 30 * this.damageScale, this.currentWeapon, 'physical', -dx, -dy, 'core', 'counter')
      return
    }
    this.hurt(damage * (1 + 0.15 * (this.stage - 1)), this.facing(-dx, -dy), BUGS[foe.bug!].name, dx, dy)
  }

  /** Not one fly got away: what they had eaten lies on the ground. */
  private breakSweep(x: number, y: number) {
    for (let i = 0; i < 5; i++) this.spawnPickup(x, y, 'xp', RUNE_XP[1], 0, 0, 0.45, 1)
    this.spawnPickup(x, y, 'health', 12, 0, 0, 0.4)
    this.spawnPickup(x, y, 'scrap', 8, 0, 0, 0.4)
    this.addScore(400, 'sweep')
    this.hive.tell('broken', x, y, 1, 0, 0)
  }

  private lendGround(): Ground {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const sim = this
    const contacts = Object.fromEntries(
      [...SURVIVOR_POWERS,'shock'].map(id => [id, { powerId: id }]),
    ) as unknown as Record<string, HitContact>
    this.arsenal.soak = (foe, damage) => {
      foe.chill = Math.max(foe.chill, 0.5)
      sim.hit(foe, damage, 'mortar', 'poison', 0, 0, 'leg', 'pool')
    }
    this.arsenal.prick = (foe, damage, dx, dy) => {
      sim.emit('splinter', foe.x, foe.y, foe.z + 0.8, 1, dx, dy, sim.currentWeapon, 'physical')
      sim.hit(foe, damage * sim.damageScale, sim.currentWeapon, 'physical', dx, dy, 'core', 'level')
    }
    return {
      get live() {
        return sim.status === 'active' && !sim.finale
      },
      get tick() {
        return sim.tick
      },
      get area() {
        return sim.area
      },
      get player() {
        return sim.player
      },
      get foes() {
        return sim.activeEnemies
      },
      form: (id) => sim.hasForm(id),
      path: (id, path) => sim.pathRank(id, path),
      free: (x, y, radius) => sim.openGround?.(x, y, radius) ?? true,
      tuned: (id, slot) => sim.tuned(id, slot),
      fused: (id) => !!fused(sim.cardLevels, id),
      strike: (foe, damage, id, element, dx, dy) =>
        sim.hit(foe, damage * sim.damageScale, sim.currentWeapon, element, dx, dy, 'core', id, contacts[id]),
      sign: (id, x, y, radius, dx, dy, element, cast, halfWidth) => {
        const event = sim.emitPower(
          id,
          x,
          y,
          id === 'ravens' || id === 'totem' || isAutoRelic(id) || (isFieldArm(id) && !isFieldTerrain(id)) ||
          (isTrialPower(id) && !isTrialTerrain(id)) ? 1.1 : 0.15,
          radius,
          dx,
          dy,
          element,
          cast ? 'cast' : 'impact',
        )
        if (event) event.halfWidth = halfWidth
      },
    }
  }

  /** Number and width of the ring follow the build at once, so a new card shows on the blades already out. */
  private shapeBlades() {
    this.blades.count = bladeCount(
      this.powerLevels.blades,
      this.pathRank('blades', 'signature') + Math.min(1, this.cardLevel('split')),
    )
    this.blades.radius =
      (1.95 +
        0.13 * powerWeight(this.powerLevels.blades) + 0.2 * this.pathRank('span', 'p5') +
        0.6 * this.pathRank('blades', 'technique') +
        (this.tuned('blades', 0) ? 0.5 : 0)) *
      this.area
  }

  /** The blades cut each foe their edge passes. The cut runs along the turn, so that is where the blood goes. */
  private turnBlades() {
    const ring = this.blades
    if (this.tick >= ring.until || !this.powerLevels.blades) return
    this.shapeBlades()
    const { x, y } = this.player
    const shears = this.hasForm('blades')
    const before = ring.angle
    ring.angle = (before + BLADE_STEP) % TWO_PI
    const level = powerWeight(this.powerLevels.blades)
    const damage = (7.5 + 2.7 * level) * (this.tuned('blades', 1) ? 1.16 : 1) * this.damageScale
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const enemy = this.activeEnemies[i]
      const dx = enemy.x - x,
        dy = enemy.y - y,
        distance = Math.hypot(dx, dy)
      if (Math.abs(distance - ring.radius) > (shears ? 1.07 : .62) + enemy.radius) continue
      const bearing = Math.atan2(dy, dx)
      const generation = enemy.generation
      // At most one blade per track can cross this bearing per step.
      // Opposite tracks can coincide; keep both contacts if the body survives.
      const first = shears ? 0 : Math.round((bearing - before + 2*TWO_PI) * ring.count / TWO_PI) % ring.count
      for (let j = first; j < (shears ? ring.count : first + 1); j++) {
        const outer = shears && j % 2 === 1
        const direction = outer ? -1 : 1
        if (Math.abs(distance - ring.radius - (outer ? .45 : 0)) > .62 + enemy.radius ||
            !bladePassed(direction * (bearing - j*TWO_PI/ring.count), before, BLADE_STEP, 1)) continue
        const nx = dx / Math.max(distance, .01), ny = dy / Math.max(distance, .01)
        if (enemy.kind !== 'boss') {
          enemy.knockX += nx * .9 - ny * 1.3 * direction
          enemy.knockY += ny * .9 + nx * 1.3 * direction
        }
        const plane = .86 + Math.sin(this.tick * .09 + j * 2.1) * .06
        this.hit(enemy, damage, this.currentWeapon, 'physical', -ny*direction, nx*direction,
          'core', 'blades', { powerId:'blades', plane })
        if (this.status !== 'active') return
        if (!enemy.active || enemy.generation !== generation) break
      }
    }
  }

  /** One sweep of the scythe, and with Second Harvest its lighter return. */
  private reap() {
    if (!this.powerLevels.scythe) return
    const sweep = this.scythe
    let ticks = this.tick - sweep.began
    let strength = 1
    let span = sweep.span
    if (ticks > REAP_TICKS && this.pathRank('scythe', 'technique')) {
      ticks -= REAP_TICKS + REAP_REST
      strength = 0.6
      span = -span
    }
    if (ticks <= 0 || ticks > REAP_TICKS) return
    const { x, y } = this.player
    const level = powerWeight(this.powerLevels.scythe)
    const damage =
      (27 + 7.5 * level) * strength * (sweep.twin ? 0.9 : 1) * (this.tuned('scythe', 1) ? 1.16 : 1) * this.damageScale
    const from = strength === 1 ? sweep.from : sweep.from + sweep.span
    const before = reapProgress(ticks - 1),
      now = reapProgress(ticks) + (ticks === REAP_TICKS ? 1e-6 : 0)
    const stroke = sweep.began * 2 + Number(strength < 1)
    for (let i = this.activeEnemies.length - 1; i >= 0; i--) {
      const enemy = this.activeEnemies[i]
      const dx = enemy.x - x,
        dy = enemy.y - y,
        distance = Math.hypot(dx, dy)
      if (distance > sweep.radius + enemy.radius || enemy.reaped === stroke) continue
      const bearing = Math.atan2(dy, dx)
      if (
        !reapPassed(bearing, from, span, before, now) &&
        !(sweep.twin && reapPassed(bearing, from + Math.PI, span, before, now))
      )
        continue
      const nx = dx / Math.max(distance, 0.01),
        ny = dy / Math.max(distance, 0.01),
        turn = Math.sign(span)
      enemy.reaped = stroke
      if (enemy.kind !== 'boss') {
        enemy.knockX = -ny * turn * 4.6 + nx * 2.2
        enemy.knockY = nx * turn * 4.6 + ny * 2.2
      }
      this.hit(
        enemy,
        damage,
        this.currentWeapon,
        'physical',
        -ny * turn,
        nx * turn,
        'core',
        'scythe',
        { powerId:'scythe', plane:.95 - .2*Math.sin(reapProgress(ticks)*Math.PI) },
      )
      if (this.status !== 'active') return
    }
  }

  // A single, non-recursive vertical strike. The main chain has already
  // marked each target. Only repeat one if there is no fresh target nearby.
  private skyBolt(scale: number, preferFresh: boolean) {
    const { x, y } = this.player
    const target = (preferFresh && this.nearestEnemy(x, y, 13, this.arcTargets)) || this.nearestEnemy(x, y, 13)
    if (!target) return
    this.emitPower('lightning', target.x, target.y, 0.2, 1.1, 0, 0, 'electric')
    const damage = (17 + 6 * powerWeight(this.powerLevels.lightning)) * scale * this.damageScale
    this.hit(target, damage, this.currentWeapon, 'electric', 0, 1, 'core', 'lightning', { powerId: 'lightning' })
  }

  private emitPower(
    id: PowerEffectId,
    x: number,
    y: number,
    z: number,
    radius: number,
    dx: number,
    dy: number,
    element: ElementId,
    phase: 'cast' | 'impact' = 'impact',
  ) {
    const event = this.emit('power', x, y, z, radius, dx, dy, this.currentWeapon, element)
    if (!event) return
    event.powerId = id
    event.powerPhase = phase
    return event
  }

  private areaPower(
    id: SurvivorPowerId,
    x: number,
    y: number,
    radius: number,
    damage: number,
    element: ElementId,
    accept?: (e: Enemy, raw: number) => number,
    ground?: HitContact['ground'],
  ) {
    // Bind only the originating terrain effect. A normal rift, meteor or nova
    // must not inherit the extra paths of every card using its animation.
    const ranks = ground && this.pathRanks[ground]
    const pullScale = 1 + (ground === 'undertow' ? 0.14 : 0.12) * (ranks?.p2 ?? 0)
    const push = (ground === 'fault' ? 1.6 : ground === 'cold-front' || ground === 'cinder-step' ? 1.4 : 0) * (ranks?.p4 ?? 0)
    const inner = ground === 'cinder-step' ? 0.15 * (ranks?.p5 ?? 0)
      : ground === 'fault' ? 0.2 * (ranks?.p5 ?? 0) : ground === 'undertow' ? 0.2 * (ranks?.p4 ?? 0) : 0
    const slow = ground === 'lode' ? 36 * (ranks?.p5 ?? 0) : 0
    const duration = ground === 'cold-front' ? 0.25 * (ranks?.p2 ?? 0)
      : ground === 'cinder-step' ? 0.3 * (ranks?.p3 ?? 0) : 0
    radius *= this.area
    this.emitPower(id, x, y, 0.15, radius, 0, 0, element)
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      const dx = enemy.x - x
      const dy = enemy.y - y
      const distance = Math.hypot(dx, dy)
      if (distance > radius + enemy.radius) continue
      if (id === 'aura' && (!lowReach(enemy) || (enemy.bug && this.flies.airborne(enemy)))) continue
      if (id === 'meteor' && this.origin.blastBlocked?.(x, y, enemy.x, enemy.y)) continue
      const directionX = dx / Math.max(distance, 0.01)
      const directionY = dy / Math.max(distance, 0.01)
      const raw = damage * (id === 'meteor' ? Math.max(0.55, 1 - distance * 0.12) : 1)
      const dealt = accept ? accept(enemy, raw) : raw
      if (dealt <= 0) continue
      if (id === 'rift') {
        const pull = (this.tuned(id, 1) ? 7.2 : 4.8) * (1 + 0.3 * this.pathRank('rift', 'signature'))
        enemy.knockX = -directionX * distance * pull * pullScale
        enemy.knockY = -directionY * distance * pull * pullScale
        if (slow) enemy.slowed = Math.max(enemy.slowed ?? 0, this.tick + slow)
      } else if (push) {
        enemy.knockX += directionX * push
        enemy.knockY += directionY * push
      }
      const contact: HitContact = { powerId: id, ground }
      if (id === 'meteor' && !ground) {
        // A falling stone meets the body below it before grounding it.
        // The expanding ring still enters through the near side.
        contact.radial = distance / Math.max(.01, radius)
        contact.contactBaseZ = enemy.z
        if (distance <= enemy.radius) {
          contact.x = x
          contact.y = y
        }
      }
      if (id === 'meteor' && distance < radius * 0.45) {
        enemy.liftSpeed = 0
        enemy.z = 0
      }
      let falloff = distance < radius / 2 ? 1 + inner : 1
      if (!ground && id === 'rift' && distance < 2) falloff += 0.25 * this.pathRank('rift', 'technique')
      if (!ground && id === 'nova' && distance >= (radius * 2) / 3) falloff += 0.22 * this.pathRank('nova', 'echo')
      if (id === 'aura' && distance < radius / 2 && this.pathRank('aura', 'technique')) {
        enemy.knockX += directionX * 2.7
        enemy.knockY += directionY * 2.7
      }
      if (id === 'meteor') {
        enemy.knockX += directionX * 4.2
        enemy.knockY += directionY * 4.2
      }
      this.hit(
        enemy,
        dealt * falloff * this.damageScale,
        this.currentWeapon,
        element,
        directionX,
        directionY,
        contact.radial === undefined ? 'core' : meteorContact(contact.radial),
        ground ?? id,
        contact,
      )
      if (duration && enemy.active && enemy.statusElement === element) enemy.statusTime += duration
    }
    if (id === 'meteor') this.scorch(x, y, 1, 0, radius, -1)
  }

  private waterfallPower(target: Enemy, level: number) {
    const player = this.player
    const dx = target.x - player.x
    const dy = target.y - player.y
    const distance = Math.hypot(dx, dy)
    const directionX = distance > 0.01 ? dx / distance : player.aimX
    const directionY = distance > 0.01 ? dy / distance : player.aimY
    const length = 7.5 + level * 0.6 + 0.6 * this.pathRank('storm-tide', 'p4') + 1.6 * this.pathRank('waterfall', 'echo') + (this.tuned('waterfall', 1) ? 3 : 0)
    const width =
      (0.95 + level * 0.26 + 0.15 * this.pathRank('storm-tide', 'p2')) *
      (1 + 0.22 * this.pathRank('waterfall', 'signature')) *
      (this.tuned('waterfall', 0) ? 1.45 : 1) *
      this.area
    const chain = this.cardLevels.conductor ? 3 + this.pathRank('conductor', 'p1') : 0
    let arcs = chain
    let fromX = player.x,
      fromY = player.y
    const wave = this.emitPower('waterfall', player.x, player.y, 0.22, length, directionX, directionY, 'ice')
    this.tideImage(false)
    if (wave) wave.halfWidth = width
    let fork = Infinity
    if (this.hasForm('waterfall')) {
      for (const e of this.activeEnemies) {
        if (e.kind !== 'boss' && e.kind !== 'brute') continue
        const u = e.x - player.x,
          v = e.y - player.y,
          a = u * directionX + v * directionY
        if (a > 0 && a < length && Math.abs(u * directionY - v * directionX) <= width + e.radius)
          fork = Math.min(a, fork)
      }
      if (Number.isFinite(fork))
        for (const side of [-1, 1]) {
          const spray = this.emitPower(
            'waterfall',
            player.x + fork * directionX,
            player.y + fork * directionY,
            0.22,
            3,
            directionX * 0.86 + side * directionY * 0.51,
            directionY * 0.86 - side * directionX * 0.51,
            'ice',
          )
          if (spray) spray.halfWidth = width * 0.65
        }
    }
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      const offsetX = enemy.x - player.x
      const offsetY = enemy.y - player.y
      const along = offsetX * directionX + offsetY * directionY
      const across = Math.abs(offsetX * directionY - offsetY * directionX)
      const split = along > fork && along <= fork + 3
      const offset = split ? width * Math.sin(((along - fork) * Math.PI) / 3) : 0
      const coverage = split
        ? Math.min(
            1.1,
            0.6 *
              (Number(Math.abs(across - offset) <= width * 0.72 + enemy.radius) +
                Number(across + offset <= width * 0.72 + enemy.radius)),
          )
        : Number(across <= width + enemy.radius)
      if (along < -enemy.radius || along > length + enemy.radius || !coverage) continue
      if (this.pathRank('waterfall', 'technique')) {
        const side = (offsetX * directionY - offsetY * directionX) * 2
        enemy.knockX -= directionY * side
        enemy.knockY += directionX * side
      }
      if (arcs > 0) {
        const vx = enemy.x - fromX,
          vy = enemy.y - fromY,
          d = Math.hypot(vx, vy) || 1
        this.emitPower('shock', enemy.x, enemy.y, 0.75, d, vx / d, vy / d, 'electric')
        fromX = enemy.x
        fromY = enemy.y
        const push = 1.4 * this.pathRank('conductor', 'p4')
        enemy.knockX += directionX * push
        enemy.knockY += directionY * push
        enemy.chill = Math.max(enemy.chill, 0.6 * this.pathRank('conductor', 'p5'))
        const surge = arcs === chain ? 1 + 0.35 * this.pathRank('conductor', 'p3') : 1
        arcs--
        this.hit(
          enemy,
          (6 + 4 * this.weight('conductor') + 3 * this.pathRank('conductor', 'p2')) * this.damageScale * surge,
          this.currentWeapon,
          'electric',
          vx / d,
          vy / d,
          'core',
          'conductor',
        )
        if (!enemy.active) continue
      }
      enemy.knockX += directionX * (2.9 + level * 0.5)
      enemy.knockY += directionY * (2.9 + level * 0.5)
      this.hit(
        enemy,
        (12 + level * 5) * this.damageScale * coverage,
        this.currentWeapon,
        'ice',
        directionX,
        directionY,
        'leg',
        'waterfall',
        { powerId: 'waterfall' },
      )
    }
  }

  private nearestEnemy(x: number, y: number, range: number, ignored?: ReadonlySet<number>, touchBody = false) {
    let bestDistance = touchBody ? Infinity : range * range
    let target: Enemy | undefined
    for (const enemy of this.activeEnemies) {
      if (ignored?.has(enemy.id)) continue
      const dx = enemy.x - x
      const dy = enemy.y - y
      const distance = dx * dx + dy * dy
      if (distance > bestDistance || (touchBody && distance > (range + enemy.radius) ** 2)) continue
      bestDistance = distance
      target = enemy
    }
    return target
  }

  private chainPower(
    id: 'lightning' | 'shock',
    startX: number,
    startY: number,
    firstRange: number,
    damage: number,
    count: number,
    jumpRange = firstRange,
    excluded?: number,
  ) {
    this.arcTargets.clear()
    if (excluded !== undefined) this.arcTargets.add(excluded)
    const gate =
      id === 'lightning' && startX === this.player.x && startY === this.player.y && this.hasForm(id)
        ? new Set<number>()
        : undefined
    let ax = 0,
      ay = 0,
      total = 0
    let x = startX
    let y = startY
    for (let jump = 0; jump < count; jump += 1) {
      const target = this.nearestEnemy(x, y, jump === 0 ? firstRange : jumpRange, this.arcTargets)
      if (!target) break
      this.arcTargets.add(target.id)
      if (gate) {
        if (!jump) {
          ax = target.x
          ay = target.y
        }
        gate.add(bodyKey(target))
        total += damage * this.damageScale * Math.max(0.55, 1 - jump * 0.11)
      }
      const dx = target.x - x
      const dy = target.y - y
      const distance = Math.hypot(dx, dy)
      const directionX = dx / Math.max(distance, 0.01)
      const directionY = dy / Math.max(distance, 0.01)
      this.emitPower(
        id,
        target.x,
        target.y,
        target.z + 0.7,
        Math.max(0.9, distance),
        directionX,
        directionY,
        'electric',
      )
      this.hit(
        target,
        damage * this.damageScale * Math.max(0.55, 1 - jump * 0.11),
        this.currentWeapon,
        'electric',
        directionX,
        directionY,
        'core',
        id,
        { powerId: id },
      )
      if (this.status !== 'active') break
      x = target.x
      y = target.y
    }
    if (gate && gate.size > 1)
      this.gate = {
        ax,
        ay,
        bx: x,
        by: y,
        ignore: gate,
        until: this.tick + 36,
        count: 2,
        damage: damage * this.damageScale * 0.35,
        remaining: total * 0.25,
      }
  }

  trackedPair?: string
  private levelCost(earned: number) {
    if (!this.sounding && this.route && this.stage === 1 && this.profileRun && !this.perimeter && earned < 2) {
      // Before both camp preparations the starting blade can take an entire
      // phrase per pack. Bring only the first choice forward on that trip.
      if (earned === 0 && this.preparationBlocked && this.hitBack) return 18
      return earned ? 160 : 30
    }
    // Preserve the tutorial, then leave room for a focused pair before the Warden.
    if (this.profileRun && !this.perimeter && earned >= 2) {
      // Nine completed picks put Liv at level ten. The next card is the first costlier one.
      const late = this.route ? Math.max(0, earned - 8) : 0
      return 190 + 4 * (earned - 2) + 30 * late + 83 * Math.max(0, earned - 17)
    }
    return Math.round(expeditionXp(earned) * (this.perimeter ? 0.5 : 1))
  }

  /** Redraw the level-up cards once per run (Second Look). */
  redraw() {
    if (this.cardChoices[0]?.kind === 'calling') return false
    if (this.status !== 'cards' || this.rerolls <= 0 || !this.expedition) return false
    this.rerolls--
    this.drawCards(true)
    return true
  }

  /** Whether a synergy's two halves are both in play this run. */
  private synergyReady(id: string) {
    const has = (power: SurvivorPowerId) => this.powerLevels[power] > 0
    if (id === 'storm-tide') return has('lightning') && has('waterfall')
    if (id === 'firestorm') return has('aura') && has('meteor')
    if (id === 'shatterpoint') {
      const channel = (e: ElementId) => this.loadout.some(w => this.elementFor(w) === e) ||
        SURVIVOR_POWERS.some(p => has(p) && this.powerElement(p) === e)
      const cold = channel('ice') || this.cardLevel('cold-front') > 0 || this.cardLevel('glass-path') > 0
      const spark = channel('electric') || this.cardLevel('shock') > 0 || this.cardLevel('conductor') > 0
      return cold && spark
    }
    return SURVIVOR_POWERS.filter(has).length >= 3
  }

  private bondReady(id: string) {
    return !this.cardLevel(id)
      ? BONDS.find((b) => (b.a === id ? this.cardLevel(b.b) : b.b === id && this.cardLevel(b.a)))
      : undefined
  }
  private manualUnlocked(id: WeaponId) {
    if (isTrialManual(id)) return this.discoveries.some(c => c.id === id)
    if (isFieldWeapon(id)) return this.loadout.includes(id) || !!this.unlockedManuals?.includes(id)
    if (this.discoveries.some((d) => d.id === id)) return true
    if (isSealed(id)) return false
    if (isSolar(id)) return this.loadout.includes(id)
    if (id === 'harpoon') return this.profileRun
    if (id === 'viper' || id === 'shard') return false
    if (!this.unlockedManuals) return id !== 'sun' && id !== 'storm'
    if (id === 'pistol') {
      if (this.loadout.includes(id)) return this.profileRun
      // A chest gift or a different opener must not invalidate an eligible
      // pistol plan. Slot limits and banishes still apply in deck().
      return this.loadout.length === 1 || (this.katanaStart && (
        (this.level <= 2 && this.favorite === id) || this.trackedSchool === id || this.trackedPair === id
      ))
    }
    return this.unlockedManuals.includes(id)
  }

  get trackedSchool() {
    if (!this.trackedPair?.startsWith('study-')) return
    const id = this.trackedPair.slice(6)
    return isManual(id) && this.study?.skills[id]?.link ? id : undefined
  }
  /** Read the actual draw pool once per atlas opening, without consuming a roll. */
  fusionPool() {
    const { available, manuals, powers, passive } = this.deck()
    const pool = new Set([...manuals, ...powers, ...passive].map(c => c.id))
    const rows = {
      Manual: this.manualSlots - this.loadout.length,
      Automatic: this.automaticSlots - this.automaticCount,
      Passive: this.passiveSlots - this.passives,
    }
    const ingredient = (id: string) => {
      const manual = MANUALS.find(c => c.id === id)
      const row = manual || id === 'katana' ? 'Manual' :
        SURVIVOR_POWERS.some(key => key === id) ? 'Automatic' : 'Passive'
      const rank = this.cardLevel(id)
      const needsSlot = row === 'Manual' ? !!manual && !this.loadout.includes(manual.id) : rank === 0
      const why = () => {
        if (rank >= MAX_RANK || pool.has(id)) return ''
        if (this.banished.has(id)) return 'Banished this run'
        const requirement = this.unmetRequirement(id)
        if (requirement) return requirement
        if (id === 'katana') return !this.skills.includes('keen') ? 'Learn Moon Edge' : 'Take a second weapon'
        const deed = this.sealed.find(d => d.card === id)
        if (deed) {
          const n = Math.floor(reached(deed.count, this.counted[deed.count] ?? 0, this.tally[deed.count]))
          return deed.text + ' · ' + n + '/' + deed.goal + (deed.count === 'seconds' ? ' s' : '')
        }
        if (id === 'hourglass' && !this.canDash) return 'Unlock Dash'
        if (manual ? !this.manualUnlocked(manual.id) : !available.some(c => c.id === id)) {
          if (id === 'pistol') return 'Equip the pistol or take only your katana.'
          if (manual && !VAULT.some(c => c.id === id) && !isSealed(id)) return 'Unlock weapon in camp'
          return 'Discovery required'
        }
        return needsSlot && rows[row] <= 0 ? row + ' row full' : 'Outside this draw pool'
      }
      return { row, rank, needsSlot, reason: why() } as const
    }
    return { rows, ingredient }
  }

  /** A future unlock cannot make a dead choice useful on the current hand. */
  private unmetRequirement(id: string) {
    if (!this.profileRun) return ''
    switch (id) {
      case 'focus':
        return this.canSpecial ? '' : 'Unlock specials'
      case 'stock':
        if (this.canSpecial) return ''
        return this.loadout.some(w => WEAPON_SPECS[w].reserve > 0) ? '' : 'Equip a ranged weapon'
      case 'cold-front':
      case 'suture':
      case 'opener':
        return this.loadout.some(w => w !== 'katana' && WEAPON_SPECS[w].magazine > 0) ? '' : 'Equip a magazine weapon'
      case 'pierce':
        return this.loadout.some(w => w !== 'rocket' && w !== 'flame' && w !== 'censer' && w !== 'mortar' &&
          WEAPON_SPECS[w].velocity > 0) ? '' : 'Equip a piercing weapon'
      case 'split':
        if (this.powerLevels.blades) return ''
        return this.loadout.some(w => w !== 'katana') ? '' : 'Equip a gun or Spinning Blades'
      case 'blade-rush':
        return this.loadout.includes('katana') ? '' : 'Equip a katana'
      case 'rapid-fire':
        return this.loadout.some(w => w !== 'katana') ? '' : 'Equip a ranged weapon'
      case 'electric-shot':
        return this.loadout.some(w => w !== 'katana' && this.elementFor(w, true) === 'electric')
          ? '' : 'Equip physical or electric rounds'
      case 'supply-health':
        return this.player.health < this.player.maxHealth ? '' : 'Full health'
      case 'supply-rounds':
        return (this.canSpecial && this.charge < 12) ||
          this.loadout.some(w => this.reserves[w] < this.reserveCapacity(w)) ? '' : 'Full reserves'
      default:
        return ''
    }
  }

  /** Every card this run may still be offered, by what it is. */
  private deck() {
    const cap = MAX_RANK
    const actionSlot = this.expedition && !this.perimeter && !this.pursuit && !this.relic.id
    const available = [
      ...(actionSlot ? CARDS : CARDS.filter(c => !isAction(c.id))),
      ...(this.profileRun ? [...BALLISTICS, ...ARMS] : []),
      ...EXTRAS.filter((c) => c.kind !== 'power' || this.discoveries.some((d) => d.id === c.id)),
      ...collectionCards.filter(
        (c) =>
          c.kind !== 'manual' &&
          c.kind !== 'power' &&
          (!isAction(c.id) || actionSlot) &&
          (!petSlot(c.id) ||
            (!!this.pet &&
              !(commands.includes(c.id) ? commands : reactions).some((id) => id !== c.id && this.cardLevel(id) > 0))) &&
          (!['glass-path', 'cinder-step'].includes(c.id) || this.canDash) &&
          (c.id !== 'conductor' || this.powerLevels.waterfall > 0) &&
          (c.id !== 'windfall' || !!this.sweepScenery) &&
          (c.id !== 'two-breaths' || this.loadout.some((w) => w !== 'katana' && WEAPON_SPECS[w].magazine > 0)) &&
          (c.id !== 'still-hand' || this.loadout.some((w) => w !== 'katana' && WEAPON_SPECS[w].spread > 0)) &&
          this.discoveries.some((d) => d.id === c.id),
      ),
      ...[...SEALED_POWERS, ...WILD_POWERS, ...trialPowers, ...SEALED_PASSIVES, ...fieldRewards, ...OMENS, ...EXPEDITION_PERKS].filter(
        (c) => (!isAction(c.id) || actionSlot) && (c.id !== 'hourglass' || this.canDash) &&
          (c.id !== 'wildspark' || this.canSpecial) &&
          (c.id !== 'crossbrand' || SURVIVOR_POWERS.some(id => this.powerLevels[id] > 0)) &&
          (c.id !== 'edgewatch' || this.loadout.some((w) => WEAPON_SPECS[w].velocity > 0)) &&
          this.discoveries.some((d) => d.id === c.id),
      ),
    ]
    const powerCount = this.automaticCount
    const room = this.passives < this.passiveSlots
    const ground = this.grounds < this.groundSlots
    const eligible = available.filter(
      (c) =>
        !this.banished.has(c.id) && !this.unmetRequirement(c.id) &&
        (this.cardLevel(c.id) ||
          (c.kind === 'power' ? powerCount < this.automaticSlots : isField(c.id) ? ground : room || !this.passive(c))),
    )
    const manuals: CardDefinition[] = MANUALS.filter((c) => {
      if (this.banished.has(c.id)) return false
      if (!this.loadout.includes(c.id) && this.loadout.length >= this.manualSlots) return false
      if (this.cardLevel(c.id) >= cap) return false
      return this.manualUnlocked(c.id)
    })
    if (this.profileRun && this.skills.includes('keen') && !this.banished.has('katana') && this.loadout.length > 1 && this.cardLevel('katana') < cap)
      manuals.push({
        id: 'katana',
        title: 'Red Knot',
        description: 'Reinforce your katana and equip it.',
        rarity: 'Rare',
        kind: 'manual',
      })
    return {
      available,
      eligible,
      manuals,
      powers: eligible.filter((c) => c.kind === 'power' && this.cardLevel(c.id) < cap),
      passive: eligible.filter((c) => (c.kind === 'weapon' || c.kind === 'stat') && this.cardLevel(c.id) < cap),
      /** The cards of the road taken. They need no place of their own. */
      own: this.calling
        ? callingCards(this.calling).filter((c) => !this.banished.has(c.id) && this.cardLevel(c.id) < cap)
        : [],
      powerCount,
    }
  }

  /** A free pick from the whole deck. Cards already carried turn up more often, so a build can grow. */
  private wildCard(taken: readonly (CardDefinition | undefined)[]) {
    const { manuals, powers, passive, own } = this.deck()
    const pool: CardDefinition[] = [...own, ...powers, ...passive, ...manuals].filter(
      (c) => !taken.some((t) => t?.id === c.id),
    )
    const weigh = (c: CardDefinition) =>
      (this.cardLevel(c.id) ? 1.6 : 1) * (own.some((card) => card.id === c.id) ? 2.6 : 1)
    let left = this.deal() * pool.reduce((sum, c) => sum + weigh(c), 0)
    return pool.find((c) => (left -= weigh(c)) < 0) ?? pool.at(-1)
  }

  /** Another place, once a row is full. It comes sooner the longer it has been waited for. */
  private slotCard(powerCount: number) {
    if (!this.profileRun || this.perimeter || this.level < 5) return
    const used = { manual: this.loadout.length, automatic: powerCount, passive: this.passives }
    const open = { manual: this.manualSlots, automatic: this.automaticSlots, passive: this.passiveSlots }
    const full = SLOT_CARDS.filter((c) => used[c.slot] >= open[c.slot] && open[c.slot] < SLOT_CAPS[c.slot])
    if (!full.length || this.deal() > 0.12 + 0.12 * this.slotWait++) return
    return full[Math.floor(this.deal() * full.length)]
  }

  /** Send a card away for the rest of the run. Another one takes its place at once. */
  banish(id: string) {
    const index = this.cardChoices.findIndex((c) => c.id === id)
    if (this.status !== 'cards' || this.banishes <= 0 || index < 0) return false
    const card = this.cardChoices[index]!
    if (card.level || card.kind === 'slot' || id === OVERDRIVE.id || id.startsWith('supply-')) return false
    this.banished.add(id)
    const next = this.wildCard([...this.cardChoices, this.mirrorBack])
    if (!next) {
      this.banished.delete(id)
      return false
    }
    this.banishes--
    this.cardChoices[index] = this.offer(next)
    return true
  }

  mirrorBack?: CardChoice
  flipFourth() {
    const last = this.cardChoices.length - 1
    if (!this.mirrorBack || this.status !== 'cards' || last < 2) return false
    const front = this.cardChoices[last]
    this.cardChoices[last] = this.mirrorBack
    this.mirrorBack = front
    return true
  }
  private drawCards(again = false) {
    const cap = MAX_RANK
    const { eligible, manuals, powers, passive, powerCount, own } = this.deck()
    const recovered = manuals.filter(
      (c) => !this.loadout.includes(c.id as WeaponId) && this.discoveries.some((d) => d.id === c.id),
    )
    const next =
      (this.profileRun && this.level > 2
        ? undefined
        : manuals.find((c) => c.id === 'pistol' && !this.loadout.includes(c.id as WeaponId))) ??
      (recovered.length
        ? recovered[Math.floor(this.scatter() * recovered.length)]
        : this.profileRun
          ? undefined
          : manuals.find((c) => !this.loadout.includes(c.id as WeaponId)))
    const pick = (pool: CardDefinition[]) => pool[Math.floor(this.random() * pool.length)]
    // Keep the seeded power and passive rolls stable even when only one manual is eligible.
    const chosen: (CardDefinition | undefined)[] = [
      (this.level === 2 && manuals.find((c) => c.id === this.favorite)) || pick(next ? [next] : manuals),
      pick(powers),
      pick(passive),
    ]
    // Keep passives in rotation even in deep Endless.
    if (powers.length + passive.length < 1 || (this.endless && this.level >= 20 && this.level % 3 === 0))
      chosen[2] = OVERDRIVE
    // Skill tree draws use their own stream, so the rest of a seeded run is unchanged.
    const extra = (pool: CardDefinition[]) => pool[Math.floor(this.scatter() * pool.length)]
    // Quickening: a card one rank from its evolution always shows up.
    if (this.skills.includes('quickening')) {
      const near = [...powers, ...passive].filter((c) => this.cardLevel(c.id) === cap - 1 && !chosen.includes(c))
      const card = extra(near)
      if (card) chosen[card.kind === 'power' ? 1 : 2] = card
    }
    // A synergy unlocked in the skill tree can take the third slot once its halves are in play.
    const synergies = SYNERGIES.filter(
      (c) => this.skills.includes(c.skill) && !this.banished.has(c.id) && this.cardLevel(c.id) < MAX_RANK && this.synergyReady(c.id),
    )
    if (synergies.length && chosen[2] !== OVERDRIVE && (again || this.scatter() < 0.5)) chosen[2] = extra(synergies)
    // Track one pair per run, without granting cards automatically. Reuse filtered lists to respect locked
    // discoveries, empty slots, progression gates and the tutorial sidearm.
    const plan = this.trackedSchool
    const pin = plan ? [plan, schools[plan].partner] : unisons.find(([key]) => key === this.trackedPair)
    if (pin && this.level > 2) {
      const ids = [pin[0], pin[1]].sort((a, b) => this.cardLevel(a) - this.cardLevel(b))
      for (const id of ids) {
        const index = manuals.some((c) => c.id === id)
          ? 0
          : powers.some((c) => c.id === id)
            ? 1
            : passive.some((c) => c.id === id)
              ? 2
              : -1
        if (index < 0) continue
        const options: CardDefinition[] = index === 0 ? manuals : index === 1 ? powers : passive
        const candidate = options.find((c) => c.id === id)
        if (candidate) {
          chosen[Number(index)] = candidate
          break
        }
      }
    }
    // Give each promised choice priority over optional replacements. A calling is
    // part of the ordinary hand, so learning Wide Draw is never a prerequisite.
    const free = (order: number[]) => order.find(i => {
      const current = chosen[i]
      if (!current) return true
      const { id } = current
      return !(this.level === 2 && i === 0) && current.kind !== 'slot' &&
        id !== this.freshCard && id !== pin?.[0] && id !== pin?.[1] &&
        !(this.skills.includes('quickening') && this.cardLevel(id) === cap - 1) &&
        !own.some(c => c.id === id) && !synergies.some(c => c.id === id)
    })
    if (this.profileRun) {
      const slot = this.slotCard(powerCount)
      const place = free([2, 0, 1])
      if (slot && place !== undefined) chosen[place] = slot
    }
    const age = this.level - CALLING_LEVEL - 1
    if (this.profileRun && this.calling && age >= 0 && own.length && (this.callingDue || again || age % 3 === 0)) {
      const offset = again ? Math.floor(this.deal() * own.length) : ((this.origin.seed ?? 0) >>> 0) + Math.floor(age / 3)
      const place = free([offset % 3, (offset + 1) % 3, (offset + 2) % 3])
      this.callingDue = place === undefined
      if (place !== undefined) chosen[place] = own[offset % own.length]!
    }
    // A regular hand should have a way to build on a previous choice.
    // Replace at most one discovery, never an unlock, a tracked pair or a promised offer.
    if (!again && this.profileRun && this.level > 2 && !chosen.some(c => c && this.cardLevel(c.id))) {
      for (const index of [1, 2, 0]) {
        if (free([index]) === undefined) continue
        const options = [manuals, powers, passive][index].filter(c => this.cardLevel(c.id) > 0)
        if (options.length) {
          chosen[index] = options[((this.level + (this.origin.seed ?? 0)) >>> 0) % options.length]
          break
        }
      }
    }
    if (this.skills.includes('wide-draw')) chosen.push(this.wildCard(chosen))
    if (this.freshCard) {
      const card = [...manuals, ...powers, ...passive].find(c => c.id === this.freshCard)
      if (card) {
        const place = chosen.some(c => c?.id === card.id) ? undefined :
          free(chosen.length === 4 ? [3, 2, 0, 1] : [2, 0, 1])
        if (place !== undefined) chosen[place] = card
        if (chosen.some(c => c?.id === card.id)) this.freshCard = undefined
      }
    }
    // A bound lesson can fill the fourth seat every third level. Resolve the
    // normal hand first so an elemental pick can never displace a promised card.
    this.mirrorBack = undefined
    this.cardChoices = []
    for (let def of chosen) {
      if (!def) {
        const remaining = eligible.filter(
          (c) => !chosen.some(pick => pick?.id === c.id) && !this.cardChoices.some((item) => item.id === c.id),
        )
        const upgrades = remaining.filter((c) => this.cardLevel(c.id) < cap)
        const fallback = upgrades.length
          ? upgrades
          : [OVERDRIVE, ...RESUPPLY].filter(
              (c) => !this.unmetRequirement(c.id) && !chosen.some(pick => pick?.id === c.id) && !this.cardChoices.some((item) => item.id === c.id),
            )
        def = pick(fallback)
      }
      if (def) this.cardChoices.push(this.offer(def))
    }
    const lesson = this.origin.spell
    if (lesson && lesson.rank >= 1 && this.route && !this.perimeter && !this.pursuit &&
        this.level % 3 === 0 && this.cardChoices.length === 3 && !this.skills.includes('wide-draw')) {
      const match = spellPicks[lesson.id]
      const extra = [...powers, ...passive].filter(c =>
        match.includes(c.id) && !this.cardChoices.some(other => other.id === c.id))
      // Card banishes, unlocks, active-skill prerequisites and row caps have
      // already been checked by deck(). No legal match means no bonus seat.
      if (extra.length) {
        const index = ((this.pathSeed + this.level / 3) >>> 0) % extra.length
        this.cardChoices.push({ ...this.offer(extra[index]), lesson: lesson.id })
      }
    }
    if (this.countercall && this.level % 5 === 0 && this.level !== CALLING_LEVEL && this.cardChoices.length >= 3) {
      const available = (o: CardDefinition) => !this.cardChoices.some((c) => c.id === o.id)
      const next =
        (pin &&
          [...manuals, ...powers, ...passive].find((o) => (o.id === pin[0] || o.id === pin[1]) && available(o))) ??
        this.deck().own.find(available) ??
        this.wildCard(this.cardChoices)
      if (next) this.mirrorBack = this.offer(next)
    }
  }

  /** The card as it lies on the table: its next rank, and the grade it was drawn in. */
  private offer(def: CardDefinition): CardChoice {
    if (def === OVERDRIVE) {
      const stack = this.overdrive % MAX_RANK
      return { ...OVERDRIVE, level: stack, nextLevel: stack + 1 }
    }
    if (def.kind === 'slot') return { ...def, level: 0, nextLevel: 1 }
    const level = this.cardLevel(def.id)
    const discovery = this.discoveries.find((d) => d.id === def.id)
    const rank = discoveryRank(discovery?.rarity)
    const nextLevel = level
      ? Math.min(MAX_RANK, level + 1)
      : openingRank(def.id, rank, discovery?.level ?? 1, this.skills)
    const evolve =
      nextLevel === MAX_RANK
        ? 'Evolution · '
        : level === 0 && discovery && !trialArm(def.id)
          ? STARTER_CARDS.some((c) => c.id === def.id)
            ? 'Trained · '
            : VAULT.some((card) => card.id === def.id)
              ? 'Vault · '
              : 'Research · '
          : ''
    const fusion = this.bondReady(def.id)
    const resupply = def.id.startsWith('supply-')
    // Adjacent seeds share the first xorshift roll's high bits. An odd multiplier permutes all
    // 32-bit outcomes without bias or consuming another draw from the shared deal stream.
    const roll = (Math.imul(this.deal() * 2 ** 32, 0x9e3779b1) >>> 0) / 2 ** 32
    const drawn = rollGrade(
      roll,
      gradeOdds(this.level + 4 * (this.phase - 1), this.fieldLuck, Math.min(3, rank >> 1)),
    )
    const row = def.kind === 'manual' ? 'manual' : def.kind === 'power' ? 'automatic' :
      !resupply && this.passive(def) ? 'passive' : undefined
    const rarity = resupply
      ? def.rarity
      : nextLevel >= MAX_RANK
        ? 'Mythical'
        : this.profileRun
          ? (row ? trainedGrade(drawn, level, nextLevel, this.slotTraining[row]) : drawn)
          : ((discovery?.rarity as CardRarity) ?? def.rarity)
    const card: CardChoice = {
      ...def,
      fusion: fusion?.name,
      title: (fusion ? 'Fusion · ' : evolve) + def.title,
      description:
        (level >= 3 && refinedText[def.id]
          ? refinedText[def.id]
          : level && def.kind === 'manual'
            ? def.id === 'katana'
              ? 'A keener edge. Draw Red Knot.'
              : 'More damage, refills ammo and equips the weapon.'
            : def.description) +
        (discovery?.mod ? ' ' + etchEffect(discovery.mod) + '.' : '') +
        (fusion ? ' ' + fusion.effect : ''),
      level,
      nextLevel,
      rarity,
    }
    if (this.profileRun && !resupply) card.worth = worth(card)
    return card
  }

  private openCards() {
    this.xp -= this.xpRequired
    this.level += 1
    if (this.profileRun) this.count('level', this.level)
    if (this.crewLesson === 1) this.lightPulse = true
    if (this.crewLesson === 6) this.player.health = Math.min(this.player.maxHealth, this.player.health + 3)
    const earned = this.level - 1
    this.xpRequired = this.expedition ? this.levelCost(earned) : Math.round(24 + earned * 10 + earned ** 1.12)
    if (this.expedition) {
      this.status = 'cards'
      if (this.profileRun && !this.perimeter && !this.pursuit && !this.calling && this.level >= CALLING_LEVEL)
        this.cardChoices = offerCallings(this.deal).map((id) => {
          const calling = callingOf(id)!
          return {
            id,
            title: calling.name,
            description: calling.line,
            level: 0,
            nextLevel: 1,
            rarity: 'Mythical',
            kind: 'calling',
          }
        })
      else this.drawCards()
      return
    }
    const pool = CARDS.filter((card) => !isAction(card.id) && this.cardLevel(card.id) < MAX_RANK)
    if (pool.length < 3) pool.push(...[OVERDRIVE, ...RESUPPLY].slice(0, 3 - pool.length))
    const powers = pool.filter((card) => card.kind === 'power')
    const firstSkills = this.level === 2 ? powers.filter((card) => card.id !== 'aura' && card.id !== 'quake') : []
    this.mirrorBack = undefined
    this.cardChoices = []
    for (let i = 0; i < 3; i += 1) {
      const choices = firstSkills.length > 0 ? firstSkills : i === 0 && powers.length > 0 ? powers : pool
      const definition = choices[Math.floor(this.random() * choices.length)]
      if (!definition) continue
      if (choices !== pool) choices.splice(choices.indexOf(definition), 1)
      pool.splice(pool.indexOf(definition), 1)
      const level = this.cardLevel(definition.id)
      const evolves = definition.id !== OVERDRIVE.id
      const rarity =
        evolves && level === MAX_RANK - 1 ? 'Mythical' : evolves && level >= 5 ? 'Legendary' : definition.rarity
      this.cardChoices.push({
        id: definition.id,
        title: definition.title,
        description: definition.description,
        level,
        nextLevel: level + 1,
        rarity,
        kind: definition.kind,
      })
    }
    this.status = 'cards'
  }
}

/** A card that a profile can own: from the start, from the vault, or by a deed. */
export const deckCard = (id: string): CardDefinition | undefined =>
  STARTER_CARDS.find((c) => c.id === id) ?? VAULT.find((c) => c.id === id) ?? learnedCards.find((c) => c.id === id) ?? SEALED.find((c) => c.id === id) ?? trialArm(id)
export const STARTER_CARDS = [...CARDS, ...ARMS, ...MANUALS].filter((c) =>
  ['harpoon', 'opener', 'quake', 'blades', 'scythe', 'knifeflight', 'stonehail', 'earthdrum', 'windboot'].includes(c.id),
)
