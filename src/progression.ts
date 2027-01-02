import { eyries, isAerie, flightLog, nestLevel, nestWatches, readyToFly, watchPrizes, type AerieIndex } from './aerie.ts'
import type { NestWatch } from './nestWatch.ts'
import { ledHome } from './foxTrail.ts'
import { boarding, canPatrol, crossed, trailOpen } from './nestFlood.ts'
import { hasPost, letterPrize, tieLetter, WindLetter } from './aeriePost.ts'
import { canSing, type CallForm } from './nightCalls.ts'
import { isStation as isFarStation, stations, tokenPrize } from './farStations.ts'
import { packByDoor, restorePegs, type PackOrder } from './packNotes.ts'
import type { WeaponId } from './combat.ts'
import { knowsManual } from './manualLoadout.ts'
import { discoveryRank, openingRank } from './etching.ts'
import { canAnswer, lessonKnown, studyWithCrew, taught } from './crewLessons.ts'
import { bookOpen, carried as packedSouvenir, isVoyage, nextWatch, notePassage, rescued, voyagePrefix, voyageReceipt, type Book, type PassageReceipt } from './voyage.ts'
import { setTable, type TableOrder } from './breakfast.ts'
import { furnishHome, homeBonus, restoreHomestead, returnHome, validateHome, rooms, type Room, type HomeOrder, type Homestead } from './homestead.ts'
import { changeSchool, mountWeapon, type MountOrder, recordPractice, restoreDisciplines, type Disciplines, type Practice, type StudyOrder, type SealBook } from './discipline.ts'
import type { FieldWeapon } from './fieldWeapons.ts'
import { campaignFrom, chapterLimit, isHero, winChapter, type Campaign, type CampaignHero } from './campaign.ts'
import { MODEL, type ModelId } from './makers.ts'
import { noteDefeat, restoreStudies, type AttackStudy } from './attackStudies.ts'
import { RETURN_RELAY_KILLS, SEAL_SECONDS } from './seals.ts'
import type { LessonAttack } from './lessonAttack.ts'
import { isFusionId } from './mastery.ts'
import { arcanaIds, isArcanum, learned as learnedSkill, learnedCards } from './arcana.ts'
import { isSpell, restoreGrimoire, spellCost, type SpellId } from './spells.ts'
import { isStation, restoreRanks, stationQuote, type Discipline, type Station } from './stationRanks.ts'
import { dueSite, planReturn, resumePlan, syncChapter, sites, induction } from './homecoming.ts'
import { CAMP_GROUND, groundKey, millChoice, type MillChoice } from './campFinds.ts'
import { recordId, records, type Finding } from './meridian.ts'
import { patterns, maxDies, recipe, type Patterns, type PatternSlot } from './patterns.ts'
import { dies, type Die } from './choke.ts'
import { vaultKeys, type PrestigeEvent } from './vaults.ts'
import { gems, gemId, gemKind, gemGrade, fittedGems, validGem, socketable } from './paths.ts'
import { affordable, isProvision, PACKED_AT_ONCE, PROVISIONS, type ProvisionId } from './provisions.ts'
import { reached, SEALED, SEALED_IDS, TALLIES, type Tally } from './arsenal.ts'
import { normalizeThreat, STAGES, THREAT_MAX, threatPay, upgradeCost } from './threat.ts'
import { COUPLING_COST, FIELD_PARTS, FIND_GRADES, type Spoils } from './spoils.ts'
import { isWear, WEAR, WEAR_KINDS, type WearKind } from './sets.ts'
import {
  ADULT_AT,
  bredGrade,
  eggExchange,
  FEED_XP,
  inherit,
  levelCap,
  MOST_PETS,
  MOST_TRAITS,
  nestGrade,
  patrolYield,
  PET_ASSIGNMENTS,
  PET_SPECIES,
  PET_STAGES,
  petNeed,
  rollTraits,
  TRAIT_IDS,
  type PetAssignment,
  SCHOOLS,
  type School,
  PET_RIG,
  type PetRig,
  type PetBuild,
  type PetSpecies,
  type PetStage,
  type TraitId,
} from './pets.ts'
import {
  consignment,
  caravanPart,
  shipment,
  chestPart,
  materials,
  specialPrice,
  ammoPaths,
  campaignBonus,
  effortCap,
  RUN_LEVEL_XP,
  fieldReturn,
  gate,
  pattern,
  tuneGate,
  type Workshop,
  type Round,
  phases,
} from './workshop.ts'
import { legacyRank, maxRank, sealFor, surgery, type CircuitRanks, type Seal } from './clinic.ts'
import { handlingCaps } from './handling.ts'
import {
  artifactGate,
  artifacts,
  addArtifact,
  attunement,
  drawArtifact,
  chestSupplies,
  artifactLoadout,
  grades,
  grantChest,
  normalizeCoffer,
  supplyRoute, wheelPrizes,
  utcDay,
  type Coffer,
} from './coffer.ts'
import { best as bestAlike, LAMPS, prizeGrade, pushWheel, rollSpin, TOKEN_MINUTE } from './reliquary.ts'
import { letters, letterBonus, nextLetter } from './letters.ts'
import { SKILLS, CIRCUITS, tuneCosts, type Skill, type Tuning } from './talents.ts'
export { SKILLS, type Skill } from './talents.ts'
const RESOURCES = ['wood', 'stone', 'ore', 'scrap', 'essence', 'goldOre'] as const
export const ATTRIBUTES = [
  'strength',
  'agility',
  'acceleration',
  'braking',
  'steering',
  'strafe',
  'retreat',
  'vitality',
  'precision',
  'reach',
  'resonance',
  'haste',
  'grit',
  'luck',
  'evasion',
  'area',
  'affliction',
] as const
/** Highest value each attribute can reach. */
/** Liv's starting body before the camp, gear and training. */
export const HERO = { health: 76, speed: 5.2, damage: 0.69 }
/** What one attribute point is worth. */
export const ATTRIBUTE_GAINS = { strength: 0.055, agility: 0.13, vitality: 8, precision: 0.02 }
export const ATTRIBUTE_CAPS: Partial<Record<(typeof ATTRIBUTES)[number], number>> = {
  ...handlingCaps,
  strength: 20,
  agility: 16,
  vitality: 24,
  precision: 20,
  reach: 16,
  resonance: 25,
  haste: 20,
  grit: 20,
  luck: 20,
  evasion: 15,
  area: 15,
  affliction: 20,
}
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Relic', 'Mythical'] as const
/** Forge levels a gear tier holds before it can ascend; five tiers in all. */
export const LEVELS_PER_TIER = 4
export const BODY_SLOTS = ['armor', 'trousers', 'boots', 'amulet', 'rings', 'earrings'] as const
export const EQUIPMENT_SLOTS = ['melee', 'ranged', ...BODY_SLOTS] as const
export const MOD_SLOTS = ['sight', 'magazine', 'barrel', 'wrap', 'muzzle', 'edge', 'guard', 'sheath'] as const
const MAX_QUANTITY = 1_000_000_000

export type Resource = (typeof RESOURCES)[number]
export type Attribute = (typeof ATTRIBUTES)[number]
export type Rarity = (typeof RARITIES)[number]
export type EquipmentSlot = (typeof EQUIPMENT_SLOTS)[number]
type ModSlot = (typeof MOD_SLOTS)[number]
export type { PetAssignment, PetSpecies }
type Supply = Partial<Record<Resource, number>>

export type Building =
  | 'hearth'
  | 'forge'
  | 'shop'
  | 'questboard'
  | 'stash'
  | 'hatchery'
  | 'ripperdoc'
  | 'home'
  | 'observatory'
type BuildingPhase = { label: string; cost: Supply }
type BuildingSpec = { label: string; requires: Building[]; phases: BuildingPhase[] }

// A house grants stock or points once. Its stat bonus applies to every
// expedition. The construction receipt reads these same amounts.
export const BUILD_GAINS = {
  hearth: { health: 6 },
  home: { health: 5, skillPoints: 1 },
  stash: { health: 3 },
  forge: { damage: 0.1, parts: 2, couplings: 2, weave: 1, alloy: 1 },
  questboard: { damage: 0.05, essence: 3 },
  shop: { speed: 0.2 },
} as const

export const BUILDINGS: Record<Building, BuildingSpec> = {
  hearth: {
    label: 'Hearth',
    requires: [],
    phases: [
      { label: 'Clear the glade', cost: {} },
      { label: 'Lay the stone ring', cost: { stone: 3 } },
      { label: 'Light the fire', cost: { wood: 3 } },
    ],
  },
  home: {
    label: 'Cabin',
    requires: ['hearth'],
    phases: [
      { label: 'Lay the stone footing', cost: { stone: 5 } },
      { label: 'Stack the log walls', cost: { wood: 8 } },
      { label: 'Raise the roof and chimney', cost: { wood: 8, scrap: 2 } },
      { label: 'Furnish the cabin', cost: { wood: 3 } },
    ],
  },
  forge: {
    label: 'Forge',
    requires: ['hearth'],
    phases: [
      { label: 'Lay the flagstone floor', cost: { stone: 5 } },
      { label: 'Raise the timber frame', cost: { wood: 6 } },
      { label: 'Roof the smithy', cost: { wood: 4 } },
      { label: 'Build the forge and anvil', cost: { stone: 3, ore: 3 } },
    ],
  },
  shop: {
    label: 'Trading Post',
    requires: ['hearth', 'stash'],
    phases: [
      { label: 'Build the plank deck', cost: { wood: 5, stone: 2 } },
      { label: 'Raise the walls and awning', cost: { wood: 6 } },
      { label: 'Stock the counter and shelves', cost: { wood: 3, scrap: 2 } },
    ],
  },
  questboard: {
    label: 'Mission House',
    requires: ['hearth'],
    phases: [
      { label: 'Lay the stone plinth', cost: { stone: 3 } },
      { label: 'Raise the timber frame and roof', cost: { wood: 5 } },
      { label: 'Put up the mission board and antenna', cost: { wood: 2, scrap: 1 } },
    ],
  },
  stash: {
    label: 'Gear & Inventory',
    requires: ['hearth'],
    phases: [
      { label: 'Set the piers and floor', cost: { stone: 3 } },
      { label: 'Raise the barn walls and roof', cost: { wood: 5 } },
      { label: 'Stack the crates and shelves', cost: { wood: 3 } },
    ],
  },
  hatchery: {
    label: 'Hatchery',
    requires: ['hearth'],
    phases: [
      { label: 'Clear and fence the pen', cost: { wood: 5 } },
      { label: 'Build a thatched shelter', cost: { wood: 4, stone: 2 } },
      { label: 'Install the incubator', cost: { scrap: 4, essence: 2 } },
    ],
  },
  observatory: {
    label: 'Observatory',
    requires: ['questboard', 'forge'],
    phases: [
      { label: 'Cut a circular foundation', cost: { stone: 8 } },
      { label: 'Join the cedar ribs', cost: { wood: 9, scrap: 3 } },
      { label: 'Rivet the copper dome', cost: { ore: 6, scrap: 4 } },
      { label: 'Align the star lens', cost: { essence: 4, ore: 3 } },
    ],
  },
  ripperdoc: {
    label: 'Implant Clinic',
    requires: ['forge', 'questboard'],
    phases: [
      { label: 'Pour the concrete slab', cost: { stone: 5 } },
      { label: 'Raise the metal walls and roof', cost: { wood: 6, scrap: 3 } },
      { label: 'Start the clinic systems', cost: { ore: 6, essence: 4 } },
    ],
  },
}

export type ShopOffer = 'wood-bundle' | 'stone-bundle' | 'ore-bundle'
export const SHOP_OFFERS: Record<ShopOffer, { label: string; cost: Supply; gain: Supply }> = {
  'wood-bundle': { label: 'Timber', cost: { scrap: 3 }, gain: { wood: 5 } },
  'stone-bundle': { label: 'Building Stone', cost: { scrap: 3 }, gain: { stone: 5 } },
  'ore-bundle': { label: 'Smelting Ore', cost: { scrap: 5 }, gain: { ore: 3 } },
}

export type Implant = 'hydraulic-legs' | 'infrared-optics' | 'titan-frame' | 'neural-link'
export const IMPLANTS: Record<Implant, { label: string; description: string; cost: Supply }> = {
  'hydraulic-legs': {
    label: 'Hydraulic Legs',
    description: 'Increased speed of movement.',
    cost: { ore: 4, scrap: 6 },
  },
  'infrared-optics': {
    label: 'Infrared Optics',
    description: 'Improves attack power.',
    cost: { scrap: 5, essence: 3 },
  },
  'titan-frame': { label: 'Titanium Frame', description: 'Increased maximum health.', cost: { ore: 8, scrap: 3 } },
  'neural-link': {
    label: 'Neural Link',
    description: 'Increases attack rate.',
    cost: { scrap: 7, essence: 6 },
  },
}

export type ItemKind =
  | FieldWeapon
  | ModelId
  | 'katana'
  | 'sun'
  | 'storm'
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'shotgun'
  | 'machinegun'
  | 'launcher'
  | 'prism'
  | 'frost'
  | WearKind
  | 'ember-rune'
  | 'frost-rune'
  | 'optic'
  | 'magazine'
  | 'barrel'
  | 'wrap'
  | 'muzzle'
  | 'edge'
  | 'guard'
  | 'sheath'

type ItemSpec = { label: string; slot: EquipmentSlot | ModSlot | 'rune'; cost: Supply; mods?: ModSlot[] }
export const ITEMS: Record<ItemKind, ItemSpec> = {
  longbow: {label:'Yew Longbow',slot:'ranged',cost:{wood:7,ore:2},mods:['sight','wrap','edge']},
  crossbow: {label:'Siege Crossbow',slot:'ranged',cost:{wood:5,ore:6,scrap:3},mods:['sight','wrap','edge','magazine']},
  revolver: {label:'Vesper Revolver',slot:'ranged',cost:{ore:4,scrap:4},mods:['sight','barrel','muzzle']},
  blunderbuss: {label:'Brass Blunderbuss',slot:'ranged',cost:{ore:6,wood:3,scrap:2},mods:['sight','barrel','muzzle']},
  chakram: {label:'Chakram',slot:'ranged',cost:{ore:6,essence:4},mods:['sight','edge','wrap']},
  railgun: {label:'Aurora Railgun',slot:'ranged',cost:{ore:9,scrap:7,essence:4},mods:['sight','magazine','barrel','muzzle']},
  flaregun: {label:'Ember Signal',slot:'ranged',cost:{ore:4,scrap:6,wood:2},mods:['sight','magazine','barrel','muzzle']},
  needler: {label:'Adder Needle',slot:'ranged',cost:{ore:7,wood:4,scrap:4,essence:2},mods:['sight','magazine','barrel','muzzle']},
  arcfork: {label:'Storm Tines',slot:'ranged',cost:{ore:7,scrap:8,essence:6},mods:['sight','magazine','barrel','muzzle']},
  sunjaw: {label:'Sunjaw',slot:'ranged',cost:{ore:10,scrap:7,essence:4},mods:['sight','magazine','barrel','muzzle']},
  thornjack: {label:'Thorn Jack',slot:'ranged',cost:{wood:8,ore:9,scrap:5,essence:3},mods:['sight','magazine','barrel','muzzle']},
  slugger: {label:'Rime Mortise',slot:'ranged',cost:{ore:9,scrap:7,essence:4},mods:['sight','magazine','barrel','muzzle']},
  repeater: {label:'Rook Repeater',slot:'ranged',cost:{ore:7,wood:3,scrap:5},mods:['sight','magazine','barrel','muzzle']},
  katana: { label: 'Katana', slot: 'melee', cost: { ore: 3, wood: 1 }, mods: ['wrap', 'edge', 'guard', 'sheath'] },
  sun: { label: 'Solar Disc', slot: 'ranged', cost: { ore: 5, essence: 3, scrap: 2 }, mods: ['edge', 'guard', 'wrap'] },
  storm: {
    label: 'Stormspire',
    slot: 'ranged',
    cost: { ore: 4, essence: 5, wood: 4 },
    mods: ['sight', 'wrap', 'muzzle'],
  },
  pistol: {
    label: 'Pistol',
    slot: 'ranged',
    cost: { ore: 2, scrap: 2 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  smg: {
    label: 'Submachine Gun',
    slot: 'ranged',
    cost: { ore: 3, scrap: 3 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  rifle: {
    label: 'Assault Rifle',
    slot: 'ranged',
    cost: { ore: 7, scrap: 5 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  shotgun: {
    label: 'Shotgun',
    slot: 'ranged',
    cost: { ore: 4, scrap: 3 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  machinegun: {
    label: 'Machine Gun',
    slot: 'ranged',
    cost: { ore: 6, scrap: 6 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  launcher: {
    label: 'Rocket Launcher',
    slot: 'ranged',
    cost: { ore: 9, scrap: 6 },
    mods: ['sight', 'barrel', 'muzzle'],
  },
  prism: { label: 'Prism Lance', slot: 'ranged', cost: { ore: 7, essence: 4 }, mods: ['sight', 'muzzle', 'magazine'] },
  frost: { label: 'Rime', slot: 'ranged', cost: { ore: 5, essence: 3 }, mods: ['magazine', 'barrel', 'muzzle'] },
  ...(Object.fromEntries(
    WEAR_KINDS.map((kind) => [kind, { label: WEAR[kind].label, slot: WEAR[kind].slot, cost: WEAR[kind].cost }]),
  ) as Record<WearKind, ItemSpec>),
  'ember-rune': { label: 'Ember Rune', slot: 'rune', cost: { essence: 3, stone: 1 } },
  'frost-rune': { label: 'Frost Rune', slot: 'rune', cost: { essence: 3, stone: 1 } },
  ...MODEL,
  optic: { label: 'Reflex Sight', slot: 'sight', cost: { scrap: 3, essence: 1 } },
  magazine: { label: 'Extended Magazine', slot: 'magazine', cost: { ore: 2, scrap: 2 } },
  barrel: { label: 'Precision Barrel', slot: 'barrel', cost: { ore: 3, scrap: 1 } },
  muzzle: { label: 'Echo Silencer', slot: 'muzzle', cost: { ore: 2, essence: 1 } },
  edge: { label: 'Rune Edge', slot: 'edge', cost: { ore: 2, scrap: 1 } },
  guard: { label: 'Guard Plate', slot: 'guard', cost: { ore: 1, scrap: 1 } },
  sheath: { label: 'Wind Sheath', slot: 'sheath', cost: { wood: 2, essence: 1 } },
  wrap: { label: 'Grip Wrap', slot: 'wrap', cost: { wood: 1, scrap: 2 } },
}

export type Item = {
  choke?: Die
  patterns?: Patterns
  id: string
  kind: ItemKind
  level: number
  rarity: Rarity
  tier: number
  socket?: number | null
  second?: number | null
  runeId?: string
  protected?: boolean
  mods: Partial<Record<ModSlot, string>>
}

export const STANDS = [1, 2, 3] as const
export type Stand = (typeof STANDS)[number]
type ArmorPlan = Partial<Record<(typeof BODY_SLOTS)[number], { id: string; kind: WearKind }>>

// Stand references never grant items. Keep a missing reference so the player
// can see which piece was recycled instead of silently wearing a partial set.
function readStands(raw: unknown) {
  const result: Partial<Record<Stand, ArmorPlan>> = {}
  for (const n of STANDS) {
    const source = record(record(raw)[n])
    const plan: ArmorPlan = {}
    const ids = new Set<string>()
    for (const slot of BODY_SLOTS) {
      if (!Object.hasOwn(source, slot)) continue
      const { id, kind } = record(source[slot])
      if (
        typeof id !== 'string' ||
        !id ||
        ids.has(id) ||
        typeof kind !== 'string' ||
        !isWear(kind) ||
        WEAR[kind].slot !== slot
      )
        break
      ids.add(id)
      plan[slot] = { id, kind }
    }
    if (ids.size && ids.size === Object.keys(source).length) result[n] = plan
  }
  return Object.keys(result).length ? { stands: result } : {}
}

export function inspectStand(inventory: ProgressionState['inventory'], n: Stand) {
  const plan = inventory.stands?.[n]
  if (!plan) return
  const worn: Partial<Record<(typeof BODY_SLOTS)[number], Item>> = {}
  let missing = 0,
    replacements = 0,
    same = true
  for (const slot of BODY_SLOTS) {
    const wanted = plan[slot]
    if (inventory.equipped[slot] !== wanted?.id) same = false
    if (!wanted) continue
    const piece = inventory.items.find((i) => i.id === wanted.id && i.kind === wanted.kind)
    if (piece) worn[slot] = piece
    else {
      missing++
      // A kind belongs to exactly one body slot. The same item can be shared across stands.
      if (inventory.items.some((i) => i.kind === wanted.kind)) replacements++
    }
  }
  return { plan, worn, missing, replacements, equipped: same && !missing }
}

export type Holster = 'harness' | 'mirror'
export function carried(inventory: ProgressionState['inventory']) {
  return new Set([...Object.values(inventory.equipped), ...Object.values(inventory.holsters ?? {})])
}

type Bag = Pick<ProgressionState, 'inventory'>
/** Free copies of the same thing at the same rarity, the least worked first. */
export function spares({ inventory }: Bag, base: Item) {
  const taken = carried(inventory)
  for (const item of inventory.items) {
    if (item.runeId) taken.add(item.runeId)
    for (const part of Object.values(item.mods)) taken.add(part)
  }
  return inventory.items
    .filter(
      (i) =>
        !i.protected &&
        i.id !== base.id &&
        i.kind === base.kind &&
        i.rarity === base.rarity &&
        i.socket === undefined &&
        !i.runeId &&
        !Object.keys(i.mods).length &&
        !taken.has(i.id),
    )
    .sort((a, b) => a.level - b.level)
}
/** The two copies that can be beaten into this piece, when there are two. */
export function gearTrio(state: Bag, id: string): Item[] | undefined {
  const base = state.inventory.items.find((item) => item.id === id)
  if (!base || base.protected || base.rarity === RARITIES.at(-1)) return
  const free = spares(state, base)
  return free.length >= 2 ? free.slice(0, 2) : undefined
}
/** The level the piece would have, and the rarity, once the donors are in it. */
export const melded = (base: Item, donors: readonly Item[]): Item => ({
  ...base,
  rarity: RARITIES[Math.min(RARITIES.length - 1, RARITIES.indexOf(base.rarity) + 1)]!,
  level: Math.max(base.level, ...donors.map((d) => d.level)),
  tier: Math.max(base.tier, ...donors.map((d) => d.tier)),
})
function meld(state: Bag, base: Item, donors: readonly Item[]) {
  if (base.protected || donors.some(i => i.protected) || base.rarity === RARITIES.at(-1)) return false
  Object.assign(base, melded(base, donors))
  state.inventory.items = state.inventory.items.filter((item) => !donors.includes(item))
  return true
}

function cleanPetName(value: unknown) {
  if (typeof value !== 'string') return ''
  return Array.from(
    value
      .normalize('NFC')
      .replace(/[^\p{L}\p{M}\p{N} ’'-]/gu, '')
      .replace(/ +/g, ' ')
      .trim(),
  )
    .slice(0, 16)
    .join('')
    .trim()
}
export type Pet = PetRig & {
  form?: CallForm
  nickname?: string
  school?: School
  favourite?: boolean
  id: string
  species: PetSpecies
  stage: PetStage
  assignment: PetAssignment
  campMode?: 'follow' | 'stay'
  rarity: Rarity
  level: number
  xp: number
  traits: TraitId[]
  /** It has had young since the last run. */
  spent?: boolean
}
/** What the rules need to know about one that has hatched. */
export const petBuild = (pet: Pet): PetBuild => ({
  species: pet.species,
  grade: RARITIES.indexOf(pet.rarity),
  level: pet.level,
  young: pet.stage !== 'adult',
  traits: pet.traits,
  harness: pet.harness,
  charm: pet.charm,
  school: pet.school,
  ...(pet.form && {form:pet.form}),
})
/** Three alike that can become one of the next rarity, or nothing. Keep the selected pet and use the lowest-level donors first. */
export function petTrio(pets: readonly Pet[], id: string): [Pet, Pet, Pet] | undefined {
  const lead = pets.find((pet) => pet.id === id)
  if (!lead || lead.stage === 'egg' || lead.rarity === 'Mythical') return undefined
  const kin = pets
    .filter(
      (pet) =>
        pet !== lead &&
        !pet.favourite &&
        pet.assignment === 'home' &&
        pet.species === lead.species &&
        pet.rarity === lead.rarity &&
        pet.stage !== 'egg',
    )
    .sort((a, b) => a.level - b.level)
  return kin.length < 2 ? undefined : [lead, kin[0]!, kin[1]!]
}
/** The preview and the save transaction use the same donor order and slot rules. */
export function petMergeResult(trio: readonly [Pet, Pet, Pet]): Pet {
  const [lead, ...others] = trio
  const result = { ...lead, traits: [...lead.traits], rarity: RARITIES[RARITIES.indexOf(lead.rarity) + 1]! }
  for (const other of others) {
    if (other.stage === 'adult') result.stage = 'adult'
    if (other.level > result.level || (other.level === result.level && other.xp > result.xp)) {
      result.level = other.level
      result.xp = other.xp
    }
    result.harness ??= other.harness
    result.charm ??= other.charm
    for (const trait of other.traits)
      if (result.traits.length < MOST_TRAITS && !result.traits.includes(trait)) result.traits.push(trait)
  }
  return result
}
export function sealPetXp(room: 1 | 2, pet: Pet) {
  return petGrowth(pet, room * FEED_XP)
}
function petGrowth(pet: Pet, reward: number) {
  const cap = levelCap(RARITIES.indexOf(pet.rarity))
  let remaining = -pet.xp
  for (let level = pet.level; level < cap && remaining < reward; ++level) remaining += petNeed(level)
  return Math.max(0, Math.min(remaining, reward))
}
function growPet(pet: Pet, xp: number) {
  if (pet.stage === 'egg') return
  const cap = levelCap(RARITIES.indexOf(pet.rarity))
  pet.xp = count(pet.xp + xp)
  while (pet.level < cap && pet.xp >= petNeed(pet.level)) {
    pet.xp -= petNeed(pet.level)
    pet.level++
  }
  if (pet.level >= cap) pet.xp = 0
  if (pet.level >= ADULT_AT) pet.stage = 'adult'
}
/** Preview and apply the same one-essence treatment. Never consume a feed at the cap. */
export function petCareResult(pet: Pet) {
  const next = { ...pet }
  let xp = 0
  if (next.stage === 'egg') next.stage = 'juvenile'
  else if (next.stage === 'juvenile') {
    next.stage = 'adult'
    next.level = Math.max(next.level, ADULT_AT)
    next.xp = 0
  } else {
    xp = petGrowth(pet, FEED_XP)
    if (!xp) return undefined
    growPet(next, xp)
  }
  return { next, xp }
}
export { MOST_PETS }

export const caravan = {
  timber: { label: 'Sawn Timber', cost: 6, gain: { wood: 10 } },
  chalk: { label: 'Building Stone', cost: 5, gain: { stone: 8 } },
  metal: { label: 'Iron ore', cost: 8, gain: { ore: 5 } },
  parts: { label: 'Capsule Parts', cost: 6, gain: { scrap: 5 } },
  shard: { label: 'Echo Crystals', cost: 12, gain: { essence: 3 } },
}
export const contracts = {
  timebreak: {
    coins: 15,
    title: 'Between Heartbeats',
    goal: 'Trigger Timebreak three times. Dash just as an attack lands.',
    reward: { essence: 3, scrap: 5 },
  },
  streak: {
    coins: 20,
    title: 'The Twelfth Tone',
    goal: 'Reach a chain of 55 for a ×12 score multiplier.',
    reward: { essence: 4, ore: 5 },
  },
  mastery: {
    coins: 18,
    title: 'A Body That Remembers',
    goal: 'Learn four skills at Cabin → Skill Tree.',
    reward: { scrap: 6, essence: 4 },
  },
  echoes: {
    coins: 24,
    title: 'Three Lost Voices',
    goal: 'Break the Echo Shard in sector two of each of the first three original maps.',
    reward: { ore: 12, essence: 8 },
  },
  apprentice: {
    coins: 9,
    title: 'My First Forging',
    goal: 'Craft a new ranged weapon at the forge',
    reward: { scrap: 4, essence: 2 },
  },
  tuning: {
    coins: 12,
    title: 'A Perfect Fit',
    goal: 'Fit a mod to your equipment',
    reward: { ore: 5, essence: 3 },
  },
  archive: {
    coins: 14,
    title: 'A Voice in the Static',
    goal: 'Decode a card at the mission house',
    reward: { stone: 5, wood: 8 },
  },
  passage: {
    coins: 10,
    title: 'Over the threshold',
    goal: 'Reach the second sector on a campaign map',
    reward: { ore: 4, scrap: 3 },
  },

  hearth: {
    coins: 12,
    title: 'A fire at the water',
    goal: 'Light the hearth in the glade',
    reward: { scrap: 3, essence: 1 },
  },
  rescue: {
    coins: 15,
    title: 'The Second Signal',
    goal: 'Activate a time relay in the field',
    reward: { ore: 5, essence: 3 },
  },
  cache: {
    coins: 8,
    title: 'Beneath the Chalk',
    goal: 'Mine the marked vein in the field',
    reward: { wood: 8, stone: 5 },
  },
  deadeye: {
    coins: 18,
    title: 'Like Clockwork',
    goal: 'Time five reloads in campaign or Endless. Release aim or press R in the gold band.',
    reward: { ore: 4, scrap: 6 },
  },
  timber: {
    coins: 14,
    title: 'The Last Lumberjack',
    goal: 'Hit three enemies with falling trees. The last shot sets the direction.',
    reward: { wood: 8, essence: 3 },
  },
  hunt: {
    coins: 10,
    title: 'Shadows over the ring',
    goal: 'Defeat five winged enemies',
    reward: { essence: 6, scrap: 5 },
  },
  merchant: {
    coins: 6,
    title: 'Witness on the West Trail',
    goal: 'Speak to the Wanderer on the west trail.',
    reward: { wood: 4, ore: 2 },
  },
  forge: {
    coins: 10,
    title: 'Borrow My Hammer',
    goal: 'Build the forge by the stream',
    reward: { stone: 4, scrap: 3 },
  },
  survey: {
    coins: 14,
    title: 'Gold in the Crack',
    goal: 'Mine gold ore at the outer cairn',
    reward: { essence: 2, ore: 3 },
  },
  questboard: { coins: 15, title: 'Frequency 17', goal: 'Build the mission house', reward: { wood: 8, stone: 5 } },
  home: {
    coins: 18,
    title: 'Two Cups at the Table',
    goal: 'Build the Cabin by the hearth',
    reward: { essence: 5, ore: 3 },
  },
}
export type Contract = keyof typeof contracts
type Research = { id: 'rift' | 'nova'; rarity: Rarity }
/** Level-up cards that can be won in the Card Vault. */
export const VAULT_CARDS = [
  'executioner',
  'frenzy',
  'scavenger',
  'second-wind',
  'suture',
  'sun',
  'storm',
  'rift',
  'nova',
  'cinder-step',
  'cold-front',
  'lode',
  'undertow',
  'fault',
  'viper',
  'shard',
  'pyre',
  'orbit',
  'reserve-core',
  'horizon',
  'still-hand',
  'two-breaths',
  'last-rivet',
  'conductor',
  'windfall',
  'glass-path',
  'fetch-find',
  'fell-joint',
  'lead-home',
  'watch-eye',
  'trail-nose',
  'lodestar',
  'sandclock',
  'sunbee',
  'sunspike',
  'foldbow',
  'glassgun',
  'wing-guard',
  'flareguard',
  'backtrace',
  'tuningfork',
] as const
export const STARTER_IDS = ['harpoon', 'quake', 'opener', 'blades', 'scythe', 'knifeflight', 'stonehail', 'earthdrum', 'windboot'] as const
import { TRIAL_ARMS, trialArm } from './trialArms.ts'
import { readOrders, soldStar, starStock, stars, starStep } from './stars.ts'
import { catalogue, readLedger, ranks, marketOffers, sold, type Prize, type Ledger } from './challenges.ts'
import type { Hunt } from './huntLedger.ts'

export const CHALLENGES = catalogue(BUILDINGS)
export function canTradeStars(s: ProgressionState) {
  return isComplete(s,'shop') && isComplete(s,'questboard') && isComplete(s,'forge') && isComplete(s,'stash') &&
    s.unlockedStage >= 3 && s.threat[0] > 0 && s.threat[1] > 0
}
const blueprintsByGoal = new Map(CHALLENGES.flatMap(g =>
  g.prize.kind === 'arm' ? [[g.prize.id as string, g.id] as const] : []))

function deliverPrize(s: ProgressionState, prize: Prize) {
  switch (prize.kind) {
    case 'arm': grantCard(s, prize.id, trialArm(prize.id)!.rarity); break
    case 'item':
      s.inventory.items.push({ id: nextId(s, 'item-'), kind: prize.id, rarity: prize.rarity, level: 1, tier: 1, mods: {} })
      break
    case 'coins': s.coins = count(s.coins + prize.amount); break
    case 'tokens': s.coffer.tokens = count(s.coffer.tokens + prize.amount); break
    case 'essence': addStock(s, { essence: prize.amount }); break
    default: s.workshop[prize.kind] = count(s.workshop[prize.kind] + prize.amount)
  }
}

export const TRAINABLE = [...VAULT_CARDS, ...STARTER_IDS, ...SEALED_IDS, ...arcanaIds, ...TRIAL_ARMS.map(c => c.id)]
export type VaultCard = (typeof TRAINABLE)[number]
export const VAULT_COST = 60
export type Etching = 'prime' | 'mend'
export type VaultEntry = { id: VaultCard; rarity: Rarity; level?: number; mod?: Etching }
export const cardCost = (level: number) => ({ coins: 16 * level, essence: 2 * level })
export const modCost = { coins: 24, essence: 3 }
// Legacy profiles with paid spell lessons gain the same cards, without replaying
// a reward or rerolling an existing grade, level or etching.
function awardLessons(state: ProgressionState) {
  for (const card of learnedCards) {
    if (learnedSkill(card.id, state.workshop.grimoire) && !state.vault.some(c => c.id === card.id))
      state.vault.push({ id: card.id, rarity: card.rarity })
  }
}
function unseal(state: ProgressionState, id: string) {
  const card = SEALED.find((c) => c.id === id)
  if (!card || state.vault.some((c) => c.id === id)) return false
  state.vault.push({ id: card.id, rarity: card.rarity as Rarity })
  return true
}
function grantCard(state: ProgressionState, id: VaultCard, rarity: Rarity) {
  const owned = state.vault.find((c) => c.id === id)
  if (!owned) state.vault.push({ id, rarity })
  else if (owned.rarity === 'Mythical') {
    if ((owned.level ?? 1) < 3) owned.level = (owned.level ?? 1) + 1
    else addStock(state, { essence: 8 })
  } else {
    const grade = Math.max(RARITIES.indexOf(owned.rarity) + 1, RARITIES.indexOf(rarity))
    owned.rarity = RARITIES[grade]!
  }
}

/** Draw odds for a card's grade, common to mythical; the same table as the Signal Archive. */
export function vaultRarity(roll: number): Rarity {
  return roll < 0.4
    ? 'Common'
    : roll < 0.68
      ? 'Uncommon'
      : roll < 0.86
        ? 'Rare'
        : roll < 0.95
          ? 'Epic'
          : roll < 0.99
            ? 'Legendary'
            : 'Mythical'
}

/** Personal bests for one way of playing. Times are whole seconds. */
export type RunRecord = { time: number; score: number; kills: number; level: number; depth: number }
function reachedGiza(state: ProgressionState) {
  return state.threat[3] > 0 || state.records.map4.time > 0 || state.memories.includes('a4-won') ||
    state.completedRuns.some(id => id === 'giza-seal-1' || id === 'giza-seal-2')
}
// The rescue and its final recording must survive the same interruption.
// Older saves can have the passenger but no scene if the page closed during
// the homecoming. Use only confirmed rescues, never a partial signal tally.
function archiveRescues({ campaign, memories }: ProgressionState) {
  const count = rescued(campaign)
  const visits = Array.from({length: count}, (_, i) => i)
  for (const id of stations) if (campaign.log?.stations?.[id]?.time) visits.push(id)
  visits.push(...eyries.slice(0, flightLog(campaign)))
  for (const i of visits) {
    if (memories.length >= 280) break
    const prefix = voyagePrefix(i)
    const key = prefix + 'won'
    if (memories.includes(key)) continue
    const boss = memories.indexOf(prefix + 'boss')
    if (boss < 0) memories.push(key)
    else memories.splice(boss + 1, 0, key)
  }
}
export const RECORD_MODES = ['endless', 'quick', 'map1', 'map2', 'map3', 'map4'] as const
export type RecordMode = (typeof RECORD_MODES)[number]
/** A finished run, as the record book sees it. */
export type RunSummary = RunRecord & { mode: RecordMode }

/**
 * Which personal bests a run beat. On campaign maps the time record is the
 * fastest victory; everywhere else a longer run is the better one.
 */
export function improvedRecords(before: RunRecord, run: RunSummary, won: boolean): (keyof RunRecord)[] {
  const map = run.mode.startsWith('map')
  const better: (keyof RunRecord)[] = []
  if (map ? won && (!before.time || run.time < before.time) : run.time > before.time) better.push('time')
  for (const key of ['score', 'kills', 'level', 'depth'] as const) if (run[key] > before[key]) better.push(key)
  return better
}

export type CachePrize = { run: string; stage: number; stone: number; part: ItemKind; weapon: ItemKind }
function cachePrizes(raw: unknown) {
  const prizes: CachePrize[] = []
  const seen = new Set<string>()
  for (const entry of list(raw)) {
    const { run, stage, stone, part, weapon } = record(entry)
    if (
      typeof run !== 'string' ||
      !run ||
      run.length > 100 ||
      seen.has(run) ||
      typeof stage !== 'number' ||
      !Number.isInteger(stage) ||
      stage < 1 ||
      stage > 4 ||
      typeof stone !== 'number' ||
      !validGem(stone) ||
      Math.floor(stone / 3) !== stage - 1 ||
      !hasKey(ITEMS, part) ||
      !hasKey(ITEMS, weapon) ||
      !ITEMS[weapon].mods?.some((slot) => slot === ITEMS[part].slot)
    )
      continue
    seen.add(run)
    prizes.push({ run, stage, stone, part, weapon })
  }
  return prizes
}

export type ProgressionState = {
  homestead: Homestead
  disciplines: Disciplines
  preparation: { hero: boolean; weapon: boolean }
  studies: AttackStudy[]
  workshop: Workshop
  clinic: { wire: number; cores: number; ranks: CircuitRanks; seal?: Seal }
  coffer: Coffer
  echoes: number
  tuning: Tuning
  reserveWeapon?: ItemKind
  coins: number
  depleted: string[]
  memories: string[]
  blueprints: ItemKind[]
  claimed: Contract[]
  signals: number
  bestChain: number
  perfectDodges: number
  perfectReloads: number
  timberHits: number
  wings: number
  veins: number
  research: Research[]
  /** Cards won in the Card Vault or by a deed, each at its best grade so far. */
  vault: VaultEntry[]
  /** What every run together has counted towards the deeds of the forbidden shelf. */
  deeds: Tally
  ledger: Ledger
  /** Repeat victories require a settled run. The other sources use existing permanent records. */
  constellation: { encores: number; spent: number; orders: string[] }
  veteranControls: boolean
  version: 2
  paths: {
    fragments: number
    stones: number[]
    run: string
    stage: number
    rooms: number
    pending: boolean
    dies: number
    clears: number[]
    tier: number
    caches: CachePrize[]
    sunSeal: 'ready' | 'bound' | null
    archive: number
    mirror: number
    station: number
    kitchen: number
    zero: number
    prestige: number
    locks: number
    split: boolean
    reverse: boolean
  }
  unlockedStage: number
  campaign: Campaign
  /** Highest threat open on each map. A map won at its highest threat opens the next. */
  threat: number[]
  resources: Record<Resource, number>
  buildings: Record<Building, number>
  hero: {
    level: number
    xp: number
    rarity: Rarity
    attributePoints: number
    skillPoints: number
    attributes: Record<Attribute, number>
    skills: Skill[]
    implants: Implant[]
  }
  inventory: {
    items: Item[]
    stands?: Partial<Record<Stand, ArmorPlan>>
    holsters?: Partial<Record<Holster, string>>
    equipped: Partial<Record<EquipmentSlot, string>>
  }
  pets: Pet[]
  /** These four places are part of the Cabin, not additional expedition slots. */
  guests: Partial<Record<Room, Pet>>
  broodPins: number
  milestones: number[]
  records: Record<RecordMode, RunRecord>
  stats: { deaths: number; extractions: number; victories: number }
  completedRuns: string[]
  epilogue: '' | 'names' | 'map'
  nadirAtTable: boolean
  unsentLetters: number[]
  nextId: number
}

// The star lens and the expedition must agree on stronger research grades.
function researched(profile: ProgressionState, card: VaultEntry) {
  const research = profile.research.find(r => r.id === card.id)
  return research && RARITIES.indexOf(research.rarity) > RARITIES.indexOf(card.rarity)
    ? { ...card, rarity: research.rarity }
    : card
}

// The outer ring is shared. Only a card the Vault can actually draw will
// pay for a duplicate, and only its own grade counts for that transaction.
export function lensStudy(profile: ProgressionState, card: VaultEntry) {
  const grade = researched(profile, card).rarity
  const level = card.level ?? 1
  const rank = (n: number) => openingRank(card.id, discoveryRank(grade), n, profile.hero.skills)
  const current = rank(level), raised = rank(Math.min(level + 1, 3))
  const outerRing = level === 2 && !profile.vault.some(c => c.level === 3)
  const copies = level >= 2 && card.rarity === 'Mythical' && VAULT_CARDS.some(id => id === card.id)
  const canRaise = level < 3 && (raised > current || outerRing || copies)
  return { grade, current, raised, outerRing, copies, canRaise }
}

export function discoveriesFor(profile: ProgressionState): VaultEntry[] {
  return [
    ...profile.vault.map(c => researched(profile, c)),
    ...profile.research.filter((r) => !profile.vault.some((c) => c.id === r.id)),
  ]
}

export type RunResult = {
  passage?: PassageReceipt
  letter?: WindLetter
  /** Item actually taken to the field, before any rescue at the end of the run. */
  souvenir?: number
  breakfast?: number
  practice?: Practice
  seals?: SealBook
  /** The optional return at the first passage, distinct from the final sector's Time Relay. */
  safeReturn?: boolean
  /** The field clock excludes vault visits. Only the manual hit rate limit
   * uses studySeconds, which also includes time spent fighting below. */
  activity?: { seconds: number; contact: boolean; studySeconds?: number }
  defeatMove?: LessonAttack
  fieldGoal?: boolean
  powerPicks?: (keyof Tuning)[]
  relay?: boolean
  vein?: boolean
  bestChain?: number
  perfectDodges?: number
  perfectReloads?: number
  timberHits?: number
  wings?: number
  id?: string
  stage?: number
  outcome: 'death' | 'extract' | 'victory'
  xp: number
  loot?: Supply
  secured?: Supply
  spoils?: Spoils
  threat?: number
  run?: RunSummary
  /** What the run counted towards deeds, and the cards it won by them. */
  hunt?: Partial<Hunt>
  tally?: Partial<Tally>
  unsealed?: readonly string[]
}

function count(value: unknown, limit = MAX_QUANTITY): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? Math.min(value, limit) : 0
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function isOneOf<T extends string>(choices: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && choices.some((choice) => choice === value)
}

function hasKey<K extends string>(table: Record<K, unknown>, key: unknown): key is K {
  return typeof key === 'string' && Object.hasOwn(table, key)
}

function keyed<K extends string, V>(keys: readonly K[], value: (key: K) => V): Record<K, V> {
  return Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>
}

const BUILDING_IDS = Object.keys(BUILDINGS) as Building[]

function isMilestone(minute: unknown): minute is number {
  return count(minute) === minute && ((minute as number) >= 10 || [1, 2, 4, 5, 7].includes(minute as number))
}

/**
 * Liv's level for her lifetime XP: 160 for level 2, 480 for 3, 960 for 4, 1600 for 5.
 * Each level pays one skill point and one attribute point, so a first lost run
 * is worth a level, and later levels ask for a few good runs each.
 */
export function levelAt(xp: number) {
  return 1 + Math.floor((Math.sqrt(1 + xp / 20) - 1) / 2)
}

function normalizeItems(raw: unknown, learned: number, double: boolean) {
  const items = new Map<string, Item>()
  const occupied = new Set<number>()
  const possibleLinks = new Map<string, Record<string, unknown>>()
  for (const candidate of list(raw)) {
    const item = record(candidate)
    if (typeof item.id !== 'string' || !item.id || !hasKey(ITEMS, item.kind) || items.has(item.id)) continue
    const tier = count(item.tier, 5) || 1
    items.set(item.id, {
      id: item.id,
      ...(item.protected === true ? { protected: true } : {}),
      kind: item.kind,
      level: count(item.level, tier * LEVELS_PER_TIER) || 1,
      rarity: isOneOf(RARITIES, item.rarity) ? item.rarity : 'Common',
      tier,
      mods: {},
    })
    const piece = items.get(item.id)!
    if (socketable(ITEMS[item.kind].slot)) {
      for (const slot of ['socket', 'second'] as const) {
        if (slot === 'second' && (!double || piece.socket === undefined)) break
        const n = item[slot]
        if (n === null) piece[slot] = null
        if (validGem(n) && occupied.size < 3 && !occupied.has(gemKind(n))) {
          occupied.add(gemKind(n))
          piece[slot] = n
        }
      }
    }
    possibleLinks.set(item.id, item)
  }

  const mounted = new Set<string>()
  for (const item of items.values()) {
    const spec = ITEMS[item.kind]
    if (!isOneOf(EQUIPMENT_SLOTS, spec.slot)) continue
    const rawItem = possibleLinks.get(item.id)!
    const rune = typeof rawItem.runeId === 'string' ? items.get(rawItem.runeId) : undefined
    if (rune && ITEMS[rune.kind].slot === 'rune' && !mounted.has(rune.id)) {
      item.runeId = rune.id
      mounted.add(rune.id)
    }
    const rawMods = record(rawItem.mods)
    for (const slot of spec.mods ?? []) {
      const id = rawMods[slot]
      const mod = typeof id === 'string' ? items.get(id) : undefined
      if (mod && ITEMS[mod.kind].slot === slot && !mounted.has(mod.id)) {
        item.mods[slot] = mod.id
        mounted.add(mod.id)
      }
    }
    if (
      item.kind === 'shotgun' &&
      item.mods.muzzle &&
      isOneOf(dies, rawItem.choke) &&
      dies.indexOf(rawItem.choke) <= learned
    )
      item.choke = rawItem.choke
    const saved = record(rawItem.patterns)
    for (const { slot } of patterns) {
      if (!item.mods[slot] || saved[slot] !== true) continue
      const info = recipe(item.kind, slot)
      if (info && learned >= info.required) (item.patterns ??= {})[slot] = true
    }
  }
  return items
}

export function prepared(state: ProgressionState) {
  return state.preparation.hero && state.preparation.weapon
}

/** Keep the last coupling for the first fitting. Only upgrades draw from this balance. */
export function upgradeCouplings(workshop: Workshop) {
  return Math.max(0, workshop.couplings - (workshop.calibrated ? 0 : COUPLING_COST.Common))
}

// Record both routes at the same commit as the purchase, equip or merge. Later
// swapping, unmounting or salvaging gear must never close an earned passage.
function markPreparation(state: ProgressionState) {
  if (prepared(state)) return
  if (state.unlockedStage > 1 || state.stats.victories) {
    state.preparation = { hero: true, weapon: true }
    return
  }
  const { preparation, hero, inventory, workshop } = state
  preparation.hero ||= hero.skills.length > 0 || ATTRIBUTES.some((key) => hero.attributes[key] > 0)
  const { melee, ranged } = inventory.equipped
  const { harness, mirror } = inventory.holsters ?? {}
  preparation.weapon ||= workshop.calibrated || inventory.items.some(({ id, level }) =>
    level >= 2 && (id === melee || id === ranged || id === harness || id === mirror),
  )
}

export function normalizeSave(raw: unknown): ProgressionState {
  const saved = record(raw)
  const paths = record(saved.paths)
  const resources = record(saved.resources)
  const buildings = record(saved.buildings)
  const hero = record(saved.hero)
  const attributes = record(hero.attributes)
  const inventory = record(saved.inventory)
  const equipment = record(inventory.equipped)
  const stats = record(saved.stats)
  const learned = count(paths.dies, maxDies)
  const items = normalizeItems(inventory.items, learned, count(paths.station, 3) === 3)
  const equipped: ProgressionState['inventory']['equipped'] = {}
  for (const slot of EQUIPMENT_SLOTS) {
    const id = equipment[slot]
    const item = typeof id === 'string' ? items.get(id) : undefined
    if (item && ITEMS[item.kind].slot === slot) equipped[slot] = item.id
  }

  // The run stores magazines per weapon family. A second copy must never share one.
  const holsters: Partial<Record<Holster, string>> = {}
  const chosen = record(inventory.holsters)
  const primary = equipped.ranged && items.get(equipped.ranged)?.kind
  let reserveWeapon: ItemKind | undefined
  if (list(hero.skills).includes('harness')) {
    const gun = typeof chosen.harness === 'string' ? items.get(chosen.harness) : undefined
    if (gun && ITEMS[gun.kind].slot === 'ranged' && gun.kind !== primary) {
      holsters.harness = gun.id
      reserveWeapon = gun.kind
    } else if (
      chosen.harness == null &&
      hasKey(ITEMS, saved.reserveWeapon) &&
      ITEMS[saved.reserveWeapon].slot === 'ranged' &&
      saved.reserveWeapon !== primary &&
      (list(saved.blueprints).includes(saved.reserveWeapon) ||
        [...items.values()].some((i) => i.kind === saved.reserveWeapon))
    ) {
      reserveWeapon = saved.reserveWeapon
    }
  }
  if (count(paths.mirror, 3) === 3 && typeof chosen.mirror === 'string') {
    const gun = items.get(chosen.mirror)
    if (gun && ITEMS[gun.kind].slot === 'ranged' && gun.kind !== primary && gun.kind !== reserveWeapon)
      holsters.mirror = gun.id
  }

  const pets = new Map<string, Pet>()
  const beds = new Map<string, Room>()
  const roster = list(saved.pets)
  const guests = record(saved.guests)
  // Hydrate both groups through the same validator. Resolve duplicates in
  // favour of the pen. A missing room must never strand a saved animal.
  function restorePet(candidate: unknown, room?: Room) {
    const pet = record(candidate)
    if (typeof pet.id !== 'string' || !pet.id || pets.has(pet.id) || !isOneOf(PET_SPECIES, pet.species)) return
    if (room) beds.set(pet.id, room)
    const stage = isOneOf(PET_STAGES, pet.stage) ? pet.stage : 'egg'
    const rarity = isOneOf(RARITIES, pet.rarity) ? pet.rarity : 'Common'
    const level = Math.min(
      levelCap(RARITIES.indexOf(rarity)),
      Math.max(stage === 'adult' ? ADULT_AT : 1, count(pet.level)),
    )
    const traits = [...new Set(list(pet.traits).filter((t): t is TraitId => isOneOf(TRAIT_IDS, t)))]
    // Companions from before they had natures get one of their own, the same at every start.
    if (!traits.length) traits.push(TRAIT_IDS[[...pet.id].reduce((n, c) => n + c.charCodeAt(0), 0) % TRAIT_IDS.length]!)
    let assignment = isOneOf(PET_ASSIGNMENTS, pet.assignment) && stage !== 'egg' ? pet.assignment : 'home'
    if (room) assignment = 'home'
    if (assignment === 'expedition') {
      if (hasExpeditionPet) assignment = 'home'
      hasExpeditionPet = true
    }
    pets.set(pet.id, {
      id: pet.id,
      species: pet.species,
      stage,
      assignment,
      ...(stage !== 'egg' && (pet.campMode === 'follow' || pet.campMode === 'stay') ? { campMode: pet.campMode } : {}),
      rarity,
      level,
      xp: Math.min(petNeed(level) - 1, count(pet.xp)),
      traits: traits.slice(0, MOST_TRAITS),
      ...(cleanPetName(pet.nickname) && { nickname: cleanPetName(pet.nickname) }),
      ...((pet.form === 'trail' || pet.form === 'hearth') && { form: pet.form }),
      ...(stage === 'adult' && isOneOf(SCHOOLS, pet.school) && { school: pet.school }),
      ...(pet.favourite === true && { favourite: true }),
      ...(stage === 'adult' && hasKey(PET_RIG.harness, pet.harness) && { harness: pet.harness }),
      ...(stage === 'adult' && level >= 6 && hasKey(PET_RIG.charm, pet.charm) && { charm: pet.charm }),
      ...(pet.spent === true && { spent: true }),
    })
  }

  let hasExpeditionPet = false
  for (const candidate of roster) restorePet(candidate)
  for (const room of rooms) restorePet(guests[room], room)

  const implants = [...new Set(list(hero.implants).filter((implant): implant is Implant => hasKey(IMPLANTS, implant)))]
  const clinic = record(saved.clinic)
  const ranks = record(clinic.ranks)
  const circuits = Object.fromEntries(
    implants.map((id) => [id, count(ranks[id], maxRank) || (saved.clinic ? 1 : legacyRank)]),
  )
  const xp = count(hero.xp)
  const profileLevel = Math.max(count(hero.level, 99) || 1, levelAt(xp))
  const w = record(saved.workshop)
  const effort = record(w.effort)
  const inherited = saved.workshop === undefined
  const ledger = readLedger(saved.ledger, CHALLENGES)
  const completed = BUILDING_IDS.filter((id) => count(buildings[id]) >= BUILDINGS[id].phases.length)
  const seal = completed.includes('ripperdoc') ? sealFor(circuits, clinic.seal) : undefined
  const grimoire = restoreGrimoire(completed.includes('observatory') ? w.grimoire : undefined)
  const oldChapter = phases.findIndex((pair) => pair.some((id) => !completed.includes(id)))
  const pending =
    paths.pending === true &&
    paths.rooms === 3 &&
    count(paths.stage, 4) > 0 &&
    typeof paths.run === 'string' &&
    !!paths.run
  // One previous clear is provable from a legacy completed run, never from a campaign unlock.
  const clears = Array.from({ length: 4 }, (_, i) =>
    Math.max(
      count(list(paths.clears)[i], 5),
      Number(!!paths.run && paths.rooms === 3 && paths.stage === i + 1 && learned > 0),
    ),
  )
  const sealed = list(saved.completedRuns).includes('giza-seal-2')
  const zero = sealed ? count(paths.zero, 3) : 0
  const epilogue = sealed && (saved.epilogue === 'names' || saved.epilogue === 'map') ? saved.epilogue : ''
  const marks = record(saved.preparation)
  const state: ProgressionState = {
    homestead: restoreHomestead(saved.homestead, count(w.sorties), count(buildings.home) >= BUILDINGS.home.phases.length),
    disciplines: restoreDisciplines(saved.disciplines),
    preparation: { hero: marks.hero === true, weapon: marks.weapon === true },
    workshop: {
      effort: {
        ticks: count(effort.ticks, effortCap.ticks),
        kills: count(effort.kills, effortCap.kills),
        contact: effort.contact === true,
      },
      grimoire,
      fusion: completed.includes('observatory') && isFusionId(w.fusion) ? w.fusion : undefined,
      stations: restoreRanks(w.stations, completed, count(w.sorties)),
      chapter: inherited ? (oldChapter < 0 ? phases.length : oldChapter) : count(w.chapter, phases.length),
      visited: inherited ? completed : BUILDING_IDS.filter((id) => list(w.visited).includes(id)),
      parts: count(w.parts),
      // Saves from before couplings existed get a handful, so nobody's forge goes quiet overnight.
      couplings: w.couplings === undefined ? (completed.includes('forge') ? 6 : 0) : count(w.couplings),
      weave: count(w.weave),
      alloy: count(w.alloy),
      programs: implants.filter((id) => list(w.programs).includes(id)),
      activePrograms: implants.filter((id) => list(w.programs).includes(id) && list(w.activePrograms).includes(id)),
      sold: ['wire', 'core', 'gear'].filter((id) => list(w.sold).includes(id)),
      packed: [...new Set(list(w.packed).filter(isProvision))].slice(0, PACKED_AT_ONCE),
      calibrated: w.calibrated === true || [...items.values()].some((i) => Object.keys(i.mods).length > 0),
      purchased: w.purchased === true,
      partOrder: completed.includes('shop') ? caravanPart(w.partOrder) : undefined,
      reservedPart: completed.includes('shop') && count(w.sorties) ? caravanPart(w.reservedPart) : undefined,
      millOrder: millChoice(w.millOrder),
      millReady: millChoice(w.millReady),
      sorties: count(w.sorties),
      boxes: count(w.boxes),
      crafted: (Object.keys(ITEMS) as ItemKind[]).filter(
        (id) =>
          list(w.crafted).includes(id) ||
          (inherited && [...items.values()].some((i) => i.kind === id && id !== 'pistol' && id !== 'katana')),
      ),
      ammo: (Object.keys(ammoPaths) as Round[]).filter((id) => list(w.ammo).includes(id)),
      powers: keyed(Object.keys(CIRCUITS) as (keyof Tuning)[], (k) => count(record(w.powers)[k], 99)),
    },
    // Before Recalled these actions were available from the beginning.
    veteranControls:
      saved.veteranControls === true ||
      (saved.veteranControls === undefined &&
        saved.version === 1 &&
        Boolean(
          count(stats.deaths) ||
          count(stats.victories) ||
          count(stats.extractions) ||
          count(hero.xp) ||
          list(hero.skills).length,
        )),
    version: 2,
    blueprints: [
      ...new Set(
        [...list(saved.blueprints), ...[...items.values()].map((item) => item.kind)].filter(
          (k): k is ItemKind => hasKey(ITEMS, k) && ITEMS[k].slot === 'ranged',
        ),
      ),
    ],
    echoes: count(saved.echoes),
    tuning: keyed(Object.keys(CIRCUITS) as (keyof Tuning)[], (k) => count(record(saved.tuning)[k], 3)),
    reserveWeapon,
    coins: count(saved.coins),
    clinic: {
      wire: count(clinic.wire),
      cores: count(clinic.cores),
      ranks: circuits,
      ...(seal && { seal: seal.id }),
    },
    // A save from before the Reliquary finds a token for every map it has opened.
    coffer: normalizeCoffer(
      record(saved.coffer),
      profileLevel >= artifactGate ? count(saved.unlockedStage, STAGES) || 1 : 0,
      profileLevel,
    ),
    depleted: [
      ...new Set(
        list(saved.depleted).filter(
          (id): id is string => typeof id === 'string' && /^[a-zA-Z]+:-?[0-9.]+:-?[0-9.]+$/.test(id) && id.length < 48,
        ),
      ),
    ].slice(0, 128),
    memories: [
      ...new Set(list(saved.memories).filter((k): k is string => typeof k === 'string' && /^[a-z0-9-]{1,48}$/.test(k))),
    ].slice(0, 280),
    claimed: [...new Set(list(saved.claimed).filter((key): key is Contract => hasKey(contracts, key)))],
    signals: count(saved.signals),
    bestChain: count(saved.bestChain),
    perfectDodges: count(saved.perfectDodges),
    perfectReloads: count(saved.perfectReloads),
    timberHits: count(saved.timberHits),
    wings: count(saved.wings),
    veins: count(saved.veins),
    research: (['rift', 'nova'] as const).flatMap((id) => {
      const entry = list(saved.research)
        .map(record)
        .find((r) => r.id === id)
      return entry && isOneOf(RARITIES, entry.rarity) ? [{ id, rarity: entry.rarity }] : []
    }),
    ledger,
    constellation: {
      encores: count(record(saved.constellation).encores, count(stats.victories)),
      spent: count(record(saved.constellation).spent),
      orders: readOrders(record(saved.constellation).orders),
    },
    vault: TRAINABLE.flatMap((id) => {
      const trial = blueprintsByGoal.get(id)
      if (trial && !ledger.claimed.includes(trial)) return []
      if (isArcanum(id) && !learnedSkill(id, grimoire)) return []
      const entry = list(saved.vault)
        .map(record)
        .find((r) => r.id === id)
      // A claimed blueprint cannot be reclaimed. Recover only the base card
      // when a legacy vault lost its entry, never replay a reward transaction.
      if (!entry || !isOneOf(RARITIES, entry.rarity))
        return trial ? [{ id, rarity: trialArm(id)!.rarity }] : []
      const card: VaultEntry = { id, rarity: entry.rarity }
      if (count(entry.level, 3) > 1) card.level = count(entry.level, 3)
      if (entry.mod === 'prime' || entry.mod === 'mend') card.mod = entry.mod
      return [card]
    }),
    // A profile from before the shelf brings what it already kept count of.
    deeds: Object.fromEntries(
      TALLIES.map((id) => [
        id,
        Math.max(
          count(record(saved.deeds)[id]),
          id === 'chain' ? count(saved.bestChain) : id === 'wardens' ? count(stats.victories) : 0,
        ),
      ]),
    ) as Tally,
    paths: {
      fragments: count(paths.fragments),
      stones: Array.from({ length: gems.length * 7 }, (_, i) => count(list(paths.stones)[i])),
      run: typeof paths.run === 'string' ? paths.run.slice(0, 100) : '',
      stage: count(paths.stage, 4),
      rooms: count(paths.rooms, 3),
      pending,
      caches: cachePrizes(paths.caches),
      dies: learned,
      clears,
      tier: Math.min(count(paths.tier, 4), clears[count(paths.stage, 4) - 1] ?? 0),
      sunSeal:
        zero !== 3 ? null : paths.sunSeal === 'bound' && pending ? 'bound' : paths.sunSeal === 'ready' ? 'ready' : null,
      archive: count(paths.archive, 3),
      mirror: count(paths.mirror, 3),
      station: count(paths.station, 3),
      kitchen: count(paths.kitchen, 3),
      zero,
      prestige:
        paths.zero === 3 && list(saved.completedRuns).includes('giza-seal-2')
          ? Math.max(1, count(paths.prestige, 4))
          : 0,
      locks: count(paths.locks, 3),
      split: paths.split === true,
      reverse: paths.reverse === true,
    },
    unlockedStage: count(saved.unlockedStage, STAGES) || 1,
    campaign: campaignFrom(undefined, 0),
    threat: normalizeThreat(saved.threat ?? [1, 2, 3].map((n) => Number(count(saved.unlockedStage, STAGES) > n))),
    resources: keyed(RESOURCES, (resource) => count(resources[resource])),
    buildings: keyed(BUILDING_IDS, (building) => count(buildings[building], BUILDINGS[building].phases.length)),
    hero: {
      // A level once reached is kept, even when the curve later asks for more XP.
      level: profileLevel,
      xp,
      rarity: isOneOf(RARITIES, hero.rarity) ? hero.rarity : 'Common',
      attributePoints: count(hero.attributePoints),
      skillPoints: count(hero.skillPoints),
      attributes: keyed(ATTRIBUTES, (attribute) => count(attributes[attribute])),
      skills: guarded([...new Set(list(hero.skills).filter((skill): skill is Skill => hasKey(SKILLS, skill)))]),
      implants,
    },
    inventory: { items: [...items.values()], equipped, ...readStands(inventory.stands), ...(Object.keys(holsters).length && { holsters }) },
    pets: [...pets.values()],
    guests: {},
    broodPins: Math.min(3, count(saved.broodPins)),
    milestones: [...new Set(list(saved.milestones).filter(isMilestone))].sort((a, b) => a - b),
    records: keyed(RECORD_MODES, (mode) => {
      const best = record(record(saved.records)[mode])
      return {
        time: count(best.time),
        score: count(best.score),
        kills: count(best.kills),
        level: count(best.level),
        depth: count(best.depth),
      }
    }),
    studies: restoreStudies(saved.studies),
    epilogue,
    nadirAtTable: !!epilogue && saved.nadirAtTable === true && list(saved.completedRuns).includes(recordId('nadir')),
    unsentLetters:
      epilogue === 'map'
        ? [1, 2, 3, 4].filter((stage) => clears[stage - 1] && list(saved.unsentLetters).includes(stage))
        : [],
    stats: { deaths: count(stats.deaths), extractions: count(stats.extractions), victories: count(stats.victories) },
    completedRuns: [
      ...new Set(list(saved.completedRuns).filter((id): id is string => typeof id === 'string' && id.length > 0)),
    ],
    nextId: count(saved.nextId) || 1,
  }
  // Some older exports lost their map cursor or threat array. Restore access
  // from normalized victory evidence only. Do not replay loot or invent a time.
  if (state.threat[2] || state.records.map3.time || state.memories.includes('a3-won') || reachedGiza(state))
    state.unlockedStage = 4
  if (state.disciplines.focus) delete state.workshop.fusion
  state.campaign = campaignFrom(saved.campaign, reachedGiza(state) ? 4 : state.unlockedStage - 1)
  archiveRescues(state)
  validateHome(state, isComplete)
  for (const pet of state.pets) {
    if (pet.form && !canSing(state.homestead, pet, pet.form)) delete pet.form
  }
  if (beds.size && isComplete(state, 'hatchery') && isComplete(state, 'home')) {
    state.pets = state.pets.filter(pet => {
      const room = beds.get(pet.id)
      if (!room || pet.stage === 'egg' || !state.homestead.ranks[room]) return true
      state.guests[room] = pet
      return false
    })
  }
  // The crew log is authoritative. An old, damaged or partial save cannot
  // equip a gift from someone who never reached the jetty.
  const pattern = record(saved.homestead).pattern
  if (isComplete(state, 'home') && isVoyage(pattern) && pattern < rescued(state.campaign) &&
      lessonKnown(state.campaign, pattern)) state.homestead.pattern = pattern
  const opener = state.disciplines.opener
  if (opener && (!isComplete(state, 'forge') || !knowsManual(state, opener))) delete state.disciplines.opener
  restorePegs(state, record(saved.homestead).pegs, isComplete)
  // Old slots did not record entry into Ringbreaker's arena. Keep access
  // when an earlier run is ambiguous, including before versioned saves.
  const legacy = saved.preparation === undefined && (
    saved.version === 1 || saved.version === 2 || state.completedRuns.length || state.workshop.sorties ||
    state.stats.deaths || state.stats.extractions || state.hero.xp || state.records.map1.kills ||
    state.veins || state.signals || state.veteranControls
  )
  if (
    legacy || state.threat.some(Boolean) ||
    state.records.map1.time || state.claimed.includes('passage') ||
    state.memories.some((key) => /^a1-(veil|shard|vault|boss|won)$|^a[234]-/.test(key))
  ) state.preparation = { hero: true, weapon: true }
  const plan = record(w.homecoming)
  // The receipt ledger also holds Quick, Endless, and abandoned attempts.
  // Only resume a legacy storyline with evidence of a map or a real plot.
  const legacyCamp = state.workshop.sorties &&
    (sites.some(site => state.buildings[site] && !isComplete(state, site)) ||
      state.records.map1.kills || state.records.map1.time >= 20 || state.unlockedStage > 1)
  if (count(plan.through) || legacyCamp) {
    resumePlan(state, count(plan.through) ? {
      through: count(plan.through, sites.length),
      trained: sites.filter(id => list(plan.trained).includes(id) && state.workshop.visited.includes(id)),
    } : undefined, isComplete)
    syncChapter(state, isComplete)
  }
  awardLessons(state)
  markPreparation(state)
  return state
}

function freezeSnapshot<T>(value: T): T {
  if (typeof value !== 'object' || value === null) return value
  for (const nested of Object.values(value)) freezeSnapshot(nested)
  return Object.freeze(value)
}

function addStock(state: ProgressionState, supplied: Supply = {}) {
  for (const resource of RESOURCES)
    state.resources[resource] = count(state.resources[resource] + count(supplied[resource]))
}

function pay(state: ProgressionState, cost: Supply) {
  if (RESOURCES.some((resource) => state.resources[resource] < (cost[resource] ?? 0))) return false
  for (const resource of RESOURCES) state.resources[resource] -= cost[resource] ?? 0
  return true
}

export function isComplete(state: ProgressionState, id: Building) {
  return state.buildings[id] === BUILDINGS[id].phases.length
}

type MeldStep = { id: string; kind: ItemKind; rarity: Rarity; level: number; donors: number[] }
function mergeBatch(state: Bag) {
  const made: MeldStep[] = []
  const worn = carried(state.inventory)
  for (;;) {
    const worth = (item: Item) => (worn.has(item.id) || isMounted(state, item.id) ? 1000 : 0) + item.level
    const base = [...state.inventory.items]
      .sort((a, b) => worth(b) - worth(a))
      .find((item) => gearTrio(state, item.id))
    if (!base) return made
    const donors = gearTrio(state, base.id)!
    if (!meld(state, base, donors)) return made
    made.push({ id: base.id, kind: base.kind, rarity: base.rarity, level: base.level, donors: donors.map(i => i.level) })
  }
}

function isMounted(state: Bag, id: string) {
  return state.inventory.items.some((item) => item.runeId === id || Object.values(item.mods).includes(id))
}

function nextId(state: ProgressionState, prefix: string, busy?: ReadonlySet<string>) {
  let id: string
  do {
    id = prefix + state.nextId++
  } while (busy ? busy.has(id) : state.inventory.items.some((item) => item.id === id) ||
    state.pets.some((pet) => pet.id === id) || rooms.some(room => state.guests[room]?.id === id))
  return id
}

function grantSidearm(state: ProgressionState) {
  if (state.blueprints.includes('pistol')) return
  state.blueprints.push('pistol')
  const id = nextId(state, 'item-')
  state.inventory.items.push({ id, kind: 'pistol', level: 1, rarity: 'Common', tier: 1, mods: {} })
  state.inventory.equipped.ranged ??= id
}
// Saves from before Raise Guard existed could already block. Anyone who learned a node
// that builds on the guard keeps it, so no old profile loses the ability.
const AFTER_GUARD: readonly Skill[] = ['counter', 'brace', 'mirror', 'shelter', 'siphon']
function guarded(skills: Skill[]): Skill[] {
  return skills.includes('block') || !skills.some((skill) => AFTER_GUARD.includes(skill))
    ? skills
    : ['block', ...skills]
}

export class Progression {
  #state: ProgressionState
  #save?: (state: ProgressionState) => void
  #committing = false

  constructor(raw?: unknown, save?: (state: ProgressionState) => void) {
    const restored = normalizeSave(raw)
    if (record(raw).preparation === undefined && (restored.stats.deaths || restored.stats.victories))
      grantSidearm(restored)
    this.#state = freezeSnapshot(restored)
    this.#save = save
  }

  get state() {
    return this.#state
  }

  reset() {
    return this.#change((draft) => {
      Object.assign(draft, normalizeSave(null))
      return true
    })
  }

  #change(change: (draft: ProgressionState) => boolean) {
    if (this.#committing) return false
    const draft = structuredClone(this.#state)
    if (!change(draft)) return false
    syncChapter(draft, isComplete)
    markPreparation(draft)
    this.#committing = true
    try {
      const snapshot = freezeSnapshot(draft)
      this.#save?.(snapshot)
      this.#state = snapshot
      return true
    } finally {
      this.#committing = false
    }
  }

  chooseCampaign(hero: CampaignHero, hard: boolean) {
    const active = this.#state.campaign
    if (!isHero(hero) || typeof hard !== 'boolean' || active.cleared.liv !== 4 ||
        (!active.voyage && active.hero === hero && active.hard === hard)) return false
    return this.#change(({ campaign }) => {
      campaign.hero = hero
      campaign.hard = hard
      delete campaign.voyage
      return true
    })
  }

  chooseVoyage(book: Book, hero: CampaignHero) {
    const active = this.#state.campaign
    if (!isHero(hero) || !bookOpen(active, book) || (active.voyage === book && active.hero === hero)) return false
    return this.#change(({ campaign }) => {
      campaign.voyage = book
      campaign.hard = true
      campaign.hero = hero
      return true
    })
  }

  /** A care step belongs to one recovered chapter. A stale button cannot
   * spend a second step or put the saddle back on after a profile reset. */
  tendNest(expected: number) {
    return this.#change(({ campaign }) => {
      const log = campaign.log
      if (!log || expected !== (log.care ?? 0) || expected >= nestLevel(campaign)) return false
      log.care = expected + 1
      if (log.care === 3) log.mounted = true
      return true
    })
  }

  /** Each nest defence is a first-clear reward, not a new expedition.
   * The stamp and resources commit together, never on a loss or replay. */
  secureNest(watch: NestWatch) {
    const { night, complete } = watch
    if (!complete) return false
    return this.#change(state => {
      const { campaign } = state, log = campaign.log
      if (!log || night > nestWatches(campaign) || night !== (log.firewatch ?? 0) + 1) return false
      log.firewatch = night
      addStock(state, watchPrizes[night])
      return true
    })
  }
  packLetter(site: AerieIndex, expected?: AerieIndex) {
    return this.#change(({ campaign }) => tieLetter(campaign, site, expected))
  }
  openLetter(site: AerieIndex) {
    return this.#change(state => {
      const c = state.campaign
      if (!hasPost(c) || !isAerie(site) || c.log?.letters?.[site] !== 'sealed') return false
      c.log.letters[site] = 'read'
      addStock(state, { essence: letterPrize })
      return true
    })
  }
  /** Keep only the best verified route. A late save cannot displace a
   * shorter result or award another rescue. Patrol is a separate choice. */
  ferryHome(index:number, path:string) {
    return this.#change(({campaign}) => {
      if (!boarding(campaign,index) || !crossed(index,path)) return false
      const water = campaign.log!.water ??= {routes:[]}
      const best = water.routes[index]
      if (best && best.length <= path.length) return false
      water.routes[index] = path
      return true
    })
  }
  leadCubs(index:number,path:string) {
    return this.#change(({campaign}) => {
      const water=campaign.log?.water
      if (!water || !trailOpen(campaign,index) || !ledHome(index,path)) return false
      const trails=water.trails??=[]
      if (trails[index] && trails[index].length<=path.length) return false
      trails[index]=path
      return true
    })
  }
  brookPatrol(enabled:boolean) {
    return this.#change(({campaign}) => {
      const water = campaign.log?.water
      if (!water || typeof enabled !== 'boolean' || !canPatrol(campaign) || !!water.patrol === enabled) return false
      if (enabled) water.patrol = true
      else delete water.patrol
      return true
    })
  }
  rideDragon(enabled: boolean) {
    return this.#change(({ campaign }) => {
      if (!readyToFly(campaign) || typeof enabled !== 'boolean' || !!campaign.log!.mounted === enabled) return false
      if (enabled) campaign.log!.mounted = true
      else delete campaign.log!.mounted
      return true
    })
  }

  packNote(order: PackOrder) {
    return this.#change(state => packByDoor(state, order, isComplete))
  }

  chooseCabinPattern(index: number | undefined, expected?: number) {
    return this.#change(state => {
      const { homestead: home, campaign } = state
      if (!isComplete(state, 'home') || home.pattern !== expected || index === expected) return false
      if (index === undefined) delete home.pattern
      else if (isVoyage(index) && index < rescued(campaign) && lessonKnown(campaign, index)) home.pattern = index
      else return false
      return true
    })
  }

  keepSouvenir(index: number, expected?: number) {
    return this.#change(state => {
      const c = state.campaign
      if (!isComplete(state, 'home') || !c.log || !isVoyage(index) ||
          index >= rescued(c) || c.log.carrying !== expected) return false
      if (c.log.carrying === index) delete c.log.carrying
      else c.log.carrying = index
      return true
    })
  }

  chooseLesson(index: number, useLesson: boolean, expectedPacked?: number) {
    return this.#change(state => {
      const c = state.campaign
      if (!isComplete(state, 'home') || !isVoyage(index) || index >= rescued(c) ||
          packedSouvenir(c) !== expectedPacked || typeof useLesson !== 'boolean' || !lessonKnown(c, index)) return false
      const record = c.log?.lessons?.[index]
      if (!c.log || !record || (expectedPacked === index && useLesson === taught(c, index))) return false
      c.log.carrying = index
      if (useLesson) record.taught = true
      else delete record.taught
      return true
    })
  }

  answerNine(index: number, expected?: number) {
    return this.#change(state => {
      const log = state.campaign.log
      if (!isComplete(state, 'home') || !log || log.reply !== expected ||
          index === expected || !canAnswer(log.lessons, index)) return false
      log.reply = index
      return true
    })
  }

  remember(key: string) {
    if (!/^[a-z0-9-]{1,48}$/.test(key) || this.#state.memories.includes(key) || this.#state.memories.length >= 280)
      return false
    return this.#change((state) => {
      state.memories.push(key)
      return true
    })
  }

  readLetter(index: number, option: number) {
    const l = letters[index]
    if (
      !l ||
      nextLetter(this.#state) !== index ||
      !isComplete(this.#state, l.building) ||
      !Number.isInteger(option) ||
      !l.options[option]
    )
      return false
    return this.remember('letter-' + index + '-' + option)
  }
  bonuses() {
    const home = homeBonus(this.#state)
    const bonus = letterBonus(this.#state)
    const worn =
      this.#state.hero.level >= artifactGate
        ? attunement(this.#state.coffer)
        : { health: 0, damage: 0, speed: 0, rate: 0, power: undefined }
    const built = (id: Building) => Number(isComplete(this.#state, id))
    const { hearth, home: cabin, stash, forge, questboard, shop } = BUILD_GAINS
    return {
      rate: worn.rate + home.rate,
      power: worn.power,
      health: worn.health + home.health + bonus.health + (this.#state.memories.includes('elias-repair') ? 5 : 0) +
        hearth.health * built('hearth') + cabin.health * built('home') + stash.health * built('stash'),
      damage: worn.damage + home.damage + bonus.damage +
        forge.damage * built('forge') + questboard.damage * built('questboard'),
      speed: worn.speed + home.speed + bonus.speed + shop.speed * built('shop'),
    }
  }

  mint() {
    if (!isComplete(this.#state, 'forge') || !this.#state.resources.goldOre) return false
    return this.#change((state) => {
      state.resources.goldOre--
      state.coins = count(state.coins + 18)
      return true
    })
  }
  purchase(id: keyof typeof caravan) {
    if (!hasKey(caravan, id)) return false
    return this.#change((state) => {
      const offer = caravan[id]
      if (state.coins < offer.cost) return false
      state.coins -= offer.cost
      addStock(state, offer.gain)
      return true
    })
  }

  /** Lay a provision out for the next expedition, or put it back. A third takes the place of the first. */
  pack(id: ProvisionId) {
    if (!isProvision(id) || !isComplete(this.#state, 'home')) return false
    const chosen = affordable(this.#state.workshop.packed, this.#state.resources)
    const next = chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id].slice(-PACKED_AT_ONCE)
    if (!affordable([id], this.#state.resources).length && !chosen.includes(id)) return false
    return this.#change((state) => {
      state.workshop.packed = affordable(next, state.resources)
      return state.workshop.packed.includes(id) !== chosen.includes(id)
    })
  }
  /** She leaves: what she laid out is paid for and goes in the bag. It stays laid out for the next time. */
  shoulder(): ProvisionId[] {
    const taken = affordable(this.#state.workshop.packed, this.#state.resources)
    if (!taken.length || !isComplete(this.#state, 'home')) return []
    const paid = this.#change((state) => taken.every((id) => pay(state, PROVISIONS[id].cost)))
    return paid ? taken : []
  }

  tuneStation(site: Station, mode: Discipline, expectedRank: number, expectedMode?: Discipline) {
    if (!isStation(site) || !isComplete(this.#state, site)) return false
    const quote = stationQuote(this.#state, site, mode)
    if (!quote?.ready || quote.rank !== expectedRank || this.#state.workshop.stations[site]?.mode !== expectedMode)
      return false
    return this.#change((state) => {
      state.workshop.parts -= quote.parts
      state.resources.scrap -= quote.scrap
      state.workshop.stations[site] = { rank: quote.next, mode }
      return true
    })
  }
  orderMill(kind: MillChoice) {
    if (!millChoice(kind) || !this.#state.workshop.sorties || !isComplete(this.#state, 'hearth')) return false
    return this.#change(({ workshop }) => {
      workshop.millOrder = workshop.millOrder === kind ? undefined : kind
      return true
    })
  }

  gather(resource: Resource, amount = 1, deposit?: string) {
    if (deposit && this.#state.depleted.includes(deposit)) return false
    if (!isOneOf(RESOURCES, resource) || count(amount) === 0) return false
    return this.#change((state) => {
      if (deposit) state.depleted.push(deposit)
      addStock(state, { [resource]: amount })
      if (resource === 'goldOre' && !state.memories.includes('mined-gold')) state.memories.push('mined-gold')
      return true
    })
  }

  visitStation(id: Building) {
    if (!isComplete(this.#state, id) || this.#state.workshop.visited.includes(id)) return false
    return this.#change((s) => {
      s.workshop.visited.push(id)
      return true
    })
  }
  craftAmmo(id: Round) {
    if (
      !hasKey(ammoPaths, id) ||
      !isComplete(this.#state, 'forge') ||
      this.#state.workshop.ammo.includes(id) ||
      !this.#state.claimed.includes(ammoPaths[id][1])
    )
      return false
    return this.#change((s) => {
      if (!s.workshop.parts || !pay(s, { ore: 1, scrap: 2 })) return false
      s.workshop.parts--
      s.workshop.ammo.push(id)
      return true
    })
  }
  get nextDuty() {
    return dueSite(this.#state, isComplete)
  }

  /** A finite first task taught at the bench. Checked again inside the
   * transaction. Closing a panel or declining the tour teaches nothing. */
  commission(site: Building, roll = Math.random()) {
    if (!hasKey(induction, site) || this.nextDuty !== site ||
        !isComplete(this.#state, site) || !this.#state.workshop.visited.includes(site)) return false
    if (site === 'questboard') return this.research(roll)
    return this.#change(state => {
      const { workshop, inventory, pets } = state
      const plan = workshop.homecoming!
      if (plan.trained.includes(site)) return false
      if (site === 'stash' || site === 'forge') {
        // The field blade can be in the bag while a different weapon is equipped.
        const blade = inventory.items.find(i => i.id === inventory.equipped.melee && i.kind === 'katana') ??
          inventory.items.find(i => i.kind === 'katana')
        if (!blade) return false
        if (site === 'stash') blade.level = Math.max(2, blade.level)
        else {
          if (blade.mods.wrap) return false
          let wrap = inventory.items.find(i => i.kind === 'wrap' && i.rarity === 'Common' && !isMounted(state, i.id))
          if (!wrap) {
            wrap = { id: nextId(state, 'item-'), kind: 'wrap', rarity: 'Common', level: 1, tier: 1, mods: {} }
            inventory.items.push(wrap)
            if (workshop.parts) workshop.parts--
            if (!workshop.crafted.includes('wrap')) workshop.crafted.push('wrap')
          }
          workshop.couplings = Math.max(0, workshop.couplings - COUPLING_COST.Common)
          blade.mods.wrap = wrap.id
          workshop.calibrated = true
        }
      } else if (site === 'shop') addStock(state, { ore: 3 })
      else if (site === 'hatchery') {
        if (!pets.length) layEgg(state, 'mossling', 'Common', rollTraits(0, () => roll))
        const egg = pets.find(p => p.stage === 'egg')
        if (egg) Object.assign(egg, petCareResult(egg)!.next)
        else addStock(state, { essence: 1 })
      } else if (site === 'ripperdoc') state.clinic.wire = count(state.clinic.wire + 3)
      else if (site === 'observatory') addStock(state, { essence: 2 })
      plan.trained.push(site)
      return true
    })
  }

  buildInfo(id: Building) {
    const spec = BUILDINGS[id]
    const phase = this.#state.buildings[id]
    const nextPhase = spec.phases[phase]
    const cost: Supply = { ...nextPhase?.cost }
    const aid: Supply = {}
    // Field goods and the marked local deposits always come first. Once
    // the last such deposit is gone the crew can supply a shortage at the
    // active foundation only. It never enters inventory or funds upgrades.
    if (nextPhase && id === this.nextDuty) {
      const { depleted, resources } = this.#state
      for (const kind of Object.keys(cost) as Resource[]) {
        const short = cost[kind]! - resources[kind]
        if (short <= 0 || CAMP_GROUND.some(p => p[0] === kind && !depleted.includes(groundKey(...p)))) continue
        aid[kind] = short
        if (resources[kind]) cost[kind] = resources[kind]
        else delete cost[kind]
      }
    }
    return {
      lock: gate(this.#state, id, isComplete),
      label: spec.label,
      phase,
      completed: !nextPhase,
      next: nextPhase?.label ?? null,
      cost, aid,
      blockedBy: spec.requires.filter((requirement) => !isComplete(this.#state, requirement)),
    }
  }

  build(id: Building) {
    if (!hasKey(BUILDINGS, id)) return false
    const info = this.buildInfo(id)
    if (info.completed || info.lock || info.blockedBy.length) return false
    return this.#change((state) => {
      if (!pay(state, info.cost)) return false
      state.buildings[id]++
      if (isComplete(state, id)) {
        const { home, forge, questboard } = BUILD_GAINS
        if (id === 'home') state.hero.skillPoints += home.skillPoints
        if (id === 'forge') {
          state.workshop.parts += forge.parts
          state.workshop.couplings += forge.couplings
          state.workshop.weave += forge.weave
          state.workshop.alloy += forge.alloy
        }
        if (id === 'questboard') addStock(state, { essence: questboard.essence })
      }
      return true
    })
  }

  bankTimber(hits: number) {
    if (!count(hits)) return false
    return this.#change((state) => {
      state.timberHits = count(state.timberHits + count(hits))
      return true
    })
  }

  get atlasOpen() {
    return this.gizaUnlocked && this.state.completedRuns.includes('giza-seal-2')
  }
  bindAtlas(page: string) {
    if (!this.atlasOpen || this.state.epilogue || (page !== 'names' && page !== 'map')) return false
    return this.#change((state) => {
      state.epilogue = page
      // A late rescue adds a scene without rewriting the night of the choice.
      state.nadirAtTable = this.hasFinding('nadir')
      return true
    })
  }
  hasFinding(id: Finding) {
    return this.state.completedRuns.includes(recordId(id))
  }
  saveFinding(id: Finding) {
    if (!this.gizaUnlocked || this.hasFinding(id) || !(id === 'nadir' || records.includes(id))) return false
    if (id !== 'canal' && !this.state.completedRuns.includes('giza-seal-1')) return false
    if (id === 'nadir' && !this.hasFinding('ledger')) return false
    return this.#change((state) => {
      state.completedRuns.push(recordId(id))
      return true
    })
  }
  delivered(id: (typeof records)[number]) {
    return this.state.completedRuns.includes('meridian-home-' + id)
  }
  deliverFinding(id: (typeof records)[number]) {
    if (!this.gizaUnlocked || !records.includes(id) || !this.hasFinding(id) || this.delivered(id)) return false
    if (id === 'relay' && !this.state.memories.includes('elias-free')) return false
    return this.#change((state) => {
      state.completedRuns.push('meridian-home-' + id)
      if (id === 'canal') state.workshop.couplings++
      if (id === 'ledger') state.paths.fragments++
      if (id === 'relay') state.resources.essence++
      return true
    })
  }
  get gizaUnlocked() {
    return this.#state.unlockedStage === 4 && reachedGiza(this.#state)
  }
  // The vault seals and their rewards are part of the same saved transaction.
  claimGiza(room: 1 | 2) {
    if(!this.gizaUnlocked||(room!==1&&room!==2))return false
    const id='giza-seal-'+room
    if(this.#state.completedRuns.includes(id))return false
    return this.#change(state=>{
      state.completedRuns.push(id)
      grantChest(state.coffer, room + 1)
      const friend = state.pets.find((p) => p.assignment === 'expedition')
      if (friend) growPet(friend, sealPetXp(room, friend))
      if (room === 2) state.coffer.tokens = count(state.coffer.tokens + 1)
      return true
    })
  }
  trackChallenge(id: string) {
    if (this.#state.ledger.tracked === id ||
        (id && (!CHALLENGES.some(g => g.id === id) || this.#state.ledger.claimed.includes(id)))) return false
    return this.#change(({ledger}) => {
      ledger.tracked = id
      return true
    })
  }
  claimChallenge(id: string) {
    const goal = CHALLENGES.find(g => g.id === id)
    if (!goal) return false
    return this.#change(s => {
      if (s.ledger.claimed.includes(id) || goal.read(s) < goal.target) return false
      deliverPrize(s, goal.prize)
      s.ledger.claimed.push(id)
      if (s.ledger.tracked === id) s.ledger.tracked = ''
      if (!s.ledger.featured) s.ledger.featured = id
      return true
    })
  }
  featureChallenge(id: string) {
    return this.#change(({ ledger }) => {
      if (!ledger.claimed.includes(id) || ledger.featured === id) return false
      ledger.featured = id
      return true
    })
  }
  buyStar(id: string) {
    const offer = starStock.find(o => o.id === id)
    if (!offer) return false
    return this.#change(s => {
      if (!canTradeStars(s) || soldStar(s,offer) || stars(s).balance < offer.cost) return false
      if (offer.kind === 'card') {
        // Upgrade in place. A player's etching and any extra levels survive.
        const entry = s.vault.find(c => c.id === offer.id)
        if (entry) {
          entry.rarity = 'Mythical'
          entry.level = Math.max(2,entry.level ?? 1)
        } else s.vault.push({ id: offer.id, rarity:'Mythical', level:2 })
      } else {
        if (offer.kind === 'arm' && !s.blueprints.includes(offer.id)) s.blueprints.push(offer.id)
        s.inventory.items.push({
          id: nextId(s,'item-'), kind: offer.id, level:1, tier:1, rarity:'Legendary', mods:{}, protected:true,
        })
      }
      s.constellation.spent += offer.cost
      s.constellation.orders.push(offer.id)
      return true
    })
  }
  raiseStar(itemId: string, previous: string) {
    return this.#change(s => {
      const item = s.inventory.items.find(i => i.id === itemId)
      const step = starStep(previous)
      if (!item || item.rarity !== previous || !step || !canTradeStars(s) ||
          !s.constellation.orders.includes(item.kind) ||
          !starStock.some(o => o.kind !== 'card' && o.id === item.kind) ||
          stars(s).balance < step.cost) return false
      item.rarity = step.grade
      s.constellation.spent += step.cost
      return true
    })
  }

  openMarket(tier: number) {
    return this.#change(s => {
      const rank = ranks[s.ledger.market]
      if (!rank || tier !== s.ledger.market + 1 || !isComplete(s, 'shop') ||
          s.ledger.claimed.length < rank.medals || s.stats.victories < rank.victories || s.coins < rank.cost) return false
      s.coins -= rank.cost
      s.ledger.market++
      return true
    })
  }
  buyMarket(id: string, shipment: number) {
    return this.#change(s => {
      if (!isComplete(s, 'shop') || shipment !== s.workshop.sorties || sold(s,id)) return false
      const offer = marketOffers(s).find(o => o.id === id)
      if (!offer || s.coins < offer.price) return false
      if (s.ledger.shipment !== shipment) s.ledger.orders = []
      s.coins -= offer.price
      s.ledger.shipment = shipment
      s.ledger.orders.push(id)
      s.ledger.trades = count(s.ledger.trades + 1)
      deliverPrize(s, offer.prize)
      return true
    })
  }

  finishRun(result: RunResult, eggRandom: () => number = Math.random) {
    if (!['death', 'extract', 'victory'].includes(result.outcome)) return false
    if (result.id && this.#state.completedRuns.includes(result.id)) return false
    const stage = result.stage ?? 1
    if (!Number.isInteger(stage) || stage < 1 || stage > this.#state.unlockedStage) return false
    if (!voyageReceipt(this.#state.campaign, stage, result)) return false
    const { run, activity, safeReturn } = result
    if (result.outcome === 'victory' &&
        (stage > chapterLimit(this.#state.campaign) || (run && run.mode !== 'map' + stage))) return false
    if ((activity || safeReturn) && (typeof result.id !== 'string' || !result.id)) return false
    if (activity && run?.mode !== 'map' + stage) return false
    if (safeReturn && (
      result.outcome !== 'extract' || stage !== 1 || run?.mode !== 'map1' || !result.fieldGoal ||
      prepared(this.#state) || (count(run.kills) < RETURN_RELAY_KILLS && count(run.time) < SEAL_SECONDS)
    )) return false
    return this.#change((state) => {
      if (result.id) state.completedRuns.push(result.id)
      const bonus = campaignBonus(state, result)
      const study = activity?.studySeconds
      const vaultTime = !result.passage && run && study !== undefined && Number.isSafeInteger(study) &&
        study > 0 && run.time >= 0 && study >= run.time && this.vaultProgress(stage) >= 2 ? study : undefined
      studyWithCrew(state.campaign, packedSouvenir(state.campaign), result, vaultTime)
      const page = result.passage ? notePassage(state.campaign, result.passage) : undefined
      if (result.letter && result.outcome === 'victory' && result.passage?.rescued)
        WindLetter.deliver(state.campaign, result.passage.index, result.letter)
      // Actual campaign contact is banked even on a short failed run.
      // No practice from harvest, practice dummies, standing idle or a retried receipt.
      if (result.practice && result.id && activity && run && (activity.contact || count(run.kills) > 0 || vaultTime))
        recordPractice(state.disciplines, result.practice, vaultTime ?? run.time, result.seals)
      const defeat = result.outcome === 'death' && (activity ? activity.contact || count(run?.kills) > 0 : bonus)
      // Only the fixed level-one award waits for a qualifying expedition.
      // Kills, levels, active time and all field loot still count on short trips.
      const base = Math.round(RUN_LEVEL_XP * threatPay(count(result.threat)))
      const xp = bonus ? count(result.xp) : Math.max(0, count(result.xp) - base)
      const stat = result.outcome === 'death' ? 'deaths' : result.outcome === 'extract' ? 'extractions' : 'victories'
      state.stats[stat]++
      if (result.outcome === 'death' && result.defeatMove && result.run?.mode !== 'quick' && result.run?.mode !== 'endless')
        noteDefeat(state.studies, result.defeatMove)
      const previous = state.workshop.sorties
      if (bonus) fieldReturn(state, result, isComplete)
      const settled = state.workshop.sorties > previous
      planReturn(state, result, settled, isComplete)
      returnHome(state, result, settled)
      if (settled && activity) nextWatch(state.campaign)
      if (settled && result.outcome === 'extract' && result.id && run?.mode === 'map' + stage)
        state.ledger.extracts = count(state.ledger.extracts + 1)
      if (bonus && defeat) state.echoes = count(state.echoes + 1)
      // A living first return earns the skill training a Death Echo could buy.
      // The permanent blueprint remains even after the pistol is salvaged.
      if (safeReturn && !state.blueprints.includes('pistol')) state.hero.skillPoints = count(state.hero.skillPoints + 1)
      if (safeReturn || defeat || result.outcome === 'victory') grantSidearm(state)
      if (result.outcome === 'victory') {
        winChapter(state.campaign, stage)
        const open = page?.threat ?? state.threat[stage - 1]
        if ((page || open > 0) && settled && result.id && run?.mode === 'map' + stage)
          state.constellation.encores = count(state.constellation.encores + 1)
        const threat = Math.min(open, count(result.threat))
        state.coins = count(state.coins + Math.round(20 * stage * threatPay(threat)))
        const next = threat === open ? Math.min(THREAT_MAX, threat + 1) : open
        if (page) {
          page.threat = next
          // One permanent find per rescue. Later clears still award the
          // normal Warden chest and the next local Threat setting.
          if (!page.time && result.passage) {
            state.coffer.tokens = count(state.coffer.tokens + tokenPrize(result.passage.index))
            state.workshop.parts = count(state.workshop.parts + 1)
            if (state.campaign.log && !isFarStation(result.passage.index) && !isAerie(result.passage.index)) {
              state.campaign.log.watch = result.passage.index
              if (result.passage.index === 0) state.campaign.log.carrying = 0
            }
          }
        } else state.threat[stage - 1] = next
      }
      if (!page && result.outcome === 'victory') state.unlockedStage = Math.max(state.unlockedStage, Math.min(STAGES, stage + 1))
      state.signals += result.relay ? 1 : 0
      state.veins += result.vein ? 1 : 0
      state.timberHits = count(state.timberHits + count(result.timberHits))
      state.wings += count(result.wings)
      state.perfectDodges = count(state.perfectDodges + count(result.perfectDodges))
      state.bestChain = Math.max(state.bestChain, count(result.bestChain))
      if (result.hunt && result.id && run?.mode === 'map' + stage) {
        const h = state.ledger.hunt
        // Several hits can land on one target, even on a run without a kill.
        const hits = count(result.hunt.headHits)
        const kills = count(run.kills)
        for (const id of Object.keys(h) as (keyof Hunt)[]) {
          const cap = id === 'headHits' ? hits : id === 'headKills' ? Math.min(hits, kills) : kills
          h[id] = count(h[id] + Math.min(cap, count(result.hunt[id])))
        }
      }
      if (result.tally)
        for (const id of TALLIES)
          state.deeds[id] = count(Math.floor(reached(id, state.deeds[id], count(Math.floor(result.tally[id] ?? 0)))))
      for (const id of result.unsealed ?? []) unseal(state, id)
      if (run && hasKey(state.records, run.mode)) {
        if (run.mode !== 'quick') {
          state.perfectReloads = count(state.perfectReloads + count(result.perfectReloads))
        }
        const best = page ?? state.records[run.mode]
        const won = result.outcome === 'victory'
        for (const key of improvedRecords(best, run, won)) best[key] = count(Math.floor(run[key]))
        if (page && won) archiveRescues(state)
      }
      addStock(state, result.secured)
      if (result.spoils) {
        if (result.spoils.tokens===1) state.coffer.tokens=count(state.coffer.tokens+1)
        state.coins = count(state.coins + count(result.spoils.coins))
        state.workshop.couplings = count(state.workshop.couplings + count(result.spoils.couplings))
        // Long crossings can yield more than one page of gear. The serial
        // advances even on collision, so the pre-batch set never needs updating.
        const finds = Array.isArray(result.spoils.finds) ? result.spoils.finds : []
        const busy = finds.length > 4
          ? new Set([...state.inventory.items.map(item => item.id), ...state.pets.map(pet => pet.id),
            ...Object.values(state.guests).map(pet => pet.id)])
          : undefined
        for (const find of finds)
          if (
            find && hasKey(ITEMS, find.kind) &&
            ((FIELD_PARTS as readonly ItemKind[]).includes(find.kind) ||
              isWear(find.kind) ||
              (state.blueprints.includes(find.kind) && ITEMS[find.kind]?.slot === 'ranged')) &&
            isOneOf(RARITIES, find.rarity)
          )
            state.inventory.items.push({
              id: nextId(state, 'item-', busy),
              kind: find.kind,
              rarity: find.rarity,
              level: 1,
              tier: 1,
              mods: {},
            })
      }
      const eggs = result.spoils?.eggs
      for (const egg of Array.isArray(eggs) ? eggs : []) {
        if (!egg || !Number.isInteger(egg.grade) || !isOneOf(PET_SPECIES, egg.species)) continue
        // Field drops have six grades. The hatchery also has Relic below Mythical.
        const rarity = FIND_GRADES[egg.grade]
        if (!rarity) continue
        // Settle against the real roster in opening order. A chest preview
        // does not mint essence or occupy a place in the saved pen.
        const essence = eggExchange(egg.grade, state.pets.length)
        if (essence) addStock(state, { essence })
        else layEgg(state, egg.species, rarity, rollTraits(RARITIES.indexOf(rarity), eggRandom))
      }
      if (result.outcome !== 'death') addStock(state, result.loot)
      state.hero.xp = count(state.hero.xp + xp)
      const newLevel = Math.max(state.hero.level, levelAt(state.hero.xp))
      const gained = newLevel - state.hero.level
      if (state.hero.level < artifactGate && newLevel >= artifactGate) {
        grantChest(state.coffer, 2)
        state.coffer.tokens = count(state.coffer.tokens + 1)
      }
      if (result.outcome === 'victory') {
        grantChest(state.coffer, Math.min(grades.length - 1,stage + 2))
        state.coffer.tokens = count(state.coffer.tokens + 1)
        state.clinic.wire = count(state.clinic.wire + stage * 2)
        state.clinic.cores = count(state.clinic.cores + 1)
      }
      state.hero.level = newLevel
      state.hero.attributePoints = count(state.hero.attributePoints + gained)
      state.hero.skillPoints = count(state.hero.skillPoints + gained)
      for (const pet of state.pets) {
        if (bonus) delete pet.spent
        // It stays by her side until she says otherwise. Whoever fought grows the most.
        if (pet.assignment === 'expedition') growPet(pet, count(Math.round(xp * 0.7)))
        else if (pet.assignment === 'patrol' && bonus && xp >= 20) {
          growPet(pet, count(Math.round(xp * 0.25)))
          const { kind, amount } = patrolYield(petBuild(pet))
          addStock(state, { [kind]: amount })
        }
      }
      return true
    })
  }

  questReady(id: Contract) {
    if (id === 'timebreak') return this.#state.perfectDodges >= 3
    if (id === 'streak') return this.#state.bestChain >= 55
    if (id === 'mastery') return this.#state.hero.skills.length >= 4
    if (id === 'echoes') return [1, 2, 3].every((s) => this.#state.memories.includes('a' + s + '-shard'))
    if (id === 'apprentice') return this.#state.blueprints.some((k) => k !== 'pistol')
    if (id === 'tuning') return this.#state.inventory.items.some((item) => Object.keys(item.mods).length > 0)
    if (id === 'archive') return this.#state.research.length > 0
    if (id === 'passage') return this.#state.memories.some((k) => k.endsWith('-veil'))
    if (id === 'deadeye') return this.#state.perfectReloads >= 5
    if (id === 'timber') return this.#state.timberHits >= 3
    if (id === 'survey') return this.#state.memories.includes('mined-gold')
    if (id === 'merchant') return this.#state.memories.includes('trader')
    if (id === 'hearth' || id === 'home' || id === 'forge' || id === 'questboard') return isComplete(this.#state, id)
    return id === 'rescue' ? this.#state.signals > 0 : id === 'cache' ? this.#state.veins > 0 : this.#state.wings >= 5
  }

  claimQuest(id: Contract) {
    if (!hasKey(contracts, id) || this.#state.claimed.includes(id) || !this.questReady(id)) return false
    return this.#change((state) => {
      state.claimed.push(id)
      if (id !== 'hearth' && id !== 'home') state.workshop.parts++
      state.coins = count(state.coins + contracts[id].coins)
      addStock(state, contracts[id].reward)
      return true
    })
  }

  research(roll: number) {
    if (!isComplete(this.#state, 'questboard') || this.#state.research.length >= 2 || !(roll >= 0 && roll < 1))
      return false
    return this.#change((state) => {
      // If the three construction shards went into another recipe, the
      // instructor supplies just the shortfall for this first decode.
      const first = this.nextDuty === 'questboard' && state.workshop.visited.includes('questboard')
      if (!pay(state, { essence: first ? Math.min(3, state.resources.essence) : 3 })) return false
      const rarity: Rarity =
        roll < 0.4
          ? 'Common'
          : roll < 0.68
            ? 'Uncommon'
            : roll < 0.86
              ? 'Rare'
              : roll < 0.95
                ? 'Epic'
                : roll < 0.99
                  ? 'Legendary'
                  : 'Mythical'
      state.research.push({ id: state.research.some((r) => r.id === 'rift') ? 'nova' : 'rift', rarity })
      return true
    })
  }

  /** Keep a card in the moment its deed is done, whatever happens to the run after that. */
  unseal(id: string) {
    return this.#change((state) => unseal(state, id))
  }

  /** The card of the latest draw, for the screen that shows it. */
  drawn?: VaultCard
  /**
   * Draw a card from the Card Vault at the Mission House. A new card joins the
   * expedition deck; a duplicate raises the card one grade, or to the drawn
   * grade if that is higher, so it starts at a higher rank.
   */
  drawCard(roll: number, pick: number) {
    if (!isComplete(this.#state, 'questboard') || !(roll >= 0 && roll < 1) || !(pick >= 0 && pick < 1)) return false
    if (this.#state.coins < VAULT_COST) return false
    const id = VAULT_CARDS[Math.floor(pick * VAULT_CARDS.length)]!
    const saved = this.#change((state) => {
      state.coins -= VAULT_COST
      grantCard(state, id, vaultRarity(roll))
      return true
    })
    if (saved) this.drawn = id
    return saved
  }

  studySpell(id: SpellId, expectedRank: number) {
    if (!isComplete(this.#state, 'observatory') || !isSpell(id)) return false
    const rank = this.#state.workshop.grimoire.ranks[id] ?? 0
    const cost = spellCost[rank]
    if (rank !== expectedRank || !cost) return false
    return this.#change(state => {
      if (state.coins < cost.coins || !pay(state, { essence: cost.essence })) return false
      state.coins -= cost.coins
      state.workshop.grimoire.ranks[id] = rank + 1
      if (!rank) state.workshop.grimoire.bound = id
      awardLessons(state)
      return true
    })
  }
  bindSpell(id?: SpellId) {
    const book = this.#state.workshop.grimoire
    if (!isComplete(this.#state, 'observatory') || book.bound === id ||
      (id !== undefined && (!isSpell(id) || !book.ranks[id]))) return false
    return this.#change(state => {
      if (id) state.workshop.grimoire.bound = id
      else delete state.workshop.grimoire.bound
      return true
    })
  }

  serve(order: TableOrder) {
    return this.#change(state => isComplete(state, 'home') && setTable(state.homestead, order))
  }

  furnish(order: HomeOrder) {
    return this.#change(state => furnishHome(state, order, isComplete))
  }

  hangWeapon(order: MountOrder) {
    if (!isComplete(this.#state, 'home')) return false
    return this.#change(state => mountWeapon(state.disciplines, order))
  }

  chooseOpener(weapon: WeaponId | null, expected?: WeaponId) {
    if (!isComplete(this.#state, 'forge')) return false
    return this.#change(state => {
      const current = state.disciplines.opener
      if (current !== expected || (weapon ?? undefined) === current) return false
      if (weapon === null) delete state.disciplines.opener
      else if (knowsManual(state, weapon)) state.disciplines.opener = weapon
      else return false
      return true
    })
  }

  trainWeapon(order: StudyOrder) {
    if (!isComplete(this.#state, 'forge')) return false
    return this.#change(state => {
      if (!changeSchool(state.disciplines, order)) return false
      if (state.disciplines.focus) delete state.workshop.fusion
      return true
    })
  }
  setFusion(key?: string) {
    if (!isComplete(this.#state, 'observatory') || (key !== undefined && !isFusionId(key))) return false
    if (this.#state.workshop.fusion === key) return false
    return this.#change((state) => {
      if (key) delete state.disciplines.focus
      state.workshop.fusion = key
      return true
    })
  }
  etchCard(id: VaultCard, action: Etching | 'level') {
    if (!isComplete(this.#state, 'observatory') || !['level', 'prime', 'mend'].includes(action)) return false
    return this.#change((state) => {
      let card = state.vault.find((c) => c.id === id)
      if (!card && STARTER_IDS.some((key) => key === id)) {
        card = { id, rarity: 'Uncommon' }
        state.vault.push(card)
      }
      if (!card || card.mod === action) return false
      const level = card.level ?? 1
      if (action === 'level' && !lensStudy(state, card).canRaise) return false
      const cost = action === 'level' ? cardCost(level) : modCost
      if (state.coins < cost.coins || !pay(state, { essence: cost.essence })) return false
      state.coins -= cost.coins
      if (action === 'level') card.level = level + 1
      else card.mod = action
      return true
    })
  }
  findBlade() {
    if (this.#state.inventory.items.some((item) => item.kind === 'katana')) return false
    return this.#change((state) => {
      const id = nextId(state, 'item-')
      state.inventory.items.push({ id, kind: 'katana', rarity: 'Common', level: 1, tier: 1, mods: {} })
      state.inventory.equipped.melee = id
      return true
    })
  }

  spinDaily(day = utcDay(), roll = Math.random()) {
    if (!isComplete(this.#state,'hearth') || !Number.isSafeInteger(day) || day <= (this.#state.coffer.wheel?.day ?? 0)
      || !(roll >= 0 && roll < 1)) return false
    return this.#change(state=>{
      const result=Math.floor(roll*wheelPrizes.length)
      const { reward, amount } = wheelPrizes[result]!
      state.coffer.wheel = { day, result, edition: 2 }
      switch (reward) {
        case 'coins': state.coins = count(state.coins + amount); break
        case 'keys':
        case 'tokens': state.coffer[reward] = count(state.coffer[reward] + amount); break
        case 'chest': grantChest(state.coffer, 1); break
        case 'parts':
        case 'alloy': state.workshop[reward] = count(state.workshop[reward] + amount); break
        case 'scrap':
        case 'essence': addStock(state, { [reward]: amount }); break
      }
      return true
    })
  }
  claimSupply(day = utcDay()) {
    const box = this.#state.coffer
    if (!isComplete(this.#state, 'hearth') || !Number.isSafeInteger(day) || day <= box.day) return false
    return this.#change((state) => {
      grantChest(state.coffer, supplyRoute[box.visits % 7])
      state.coffer.day = day
      state.coffer.visits++
      if(state.coffer.visits%7===3) state.coins=count(state.coins+8)
      if(state.coffer.visits%7===0) state.coffer.tokens=count(state.coffer.tokens+1)
      return true
    })
  }
  mergeChests(grade: number) {
    if (!Number.isInteger(grade) || grade < 0 || grade >= grades.length - 1 || this.#state.coffer.chests[grade] < 3)
      return false
    return this.#change(({ coffer }) => {
      coffer.chests[grade] -= 3
      coffer.chests[grade + 1]++
      return true
    })
  }
  openChest(grade: number, roll: number, cardRoll = roll) {
    if (
      !Number.isInteger(grade) ||
      !this.#state.coffer.chests[grade] ||
      !(cardRoll >= 0 && cardRoll < 1) ||
      !this.#state.coffer.keys ||
      !(roll >= 0 && roll < 1) ||
      !isComplete(this.#state, 'hearth')
    )
      return false
    let card: VaultCard | undefined
    const saved = this.#change((state) => {
      const box = state.coffer
      box.keys--
      state.workshop.boxes++
      const part = chestPart(state.workshop.boxes, grade)
      if (part)
        state.inventory.items.push({
          id: nextId(state, 'item-'),
          kind: part,
          rarity: grades[grade]!,
          level: 1,
          tier: 1,
          mods: {},
        })
      if (grade >= 3 || state.workshop.boxes % 2 === 1) state.workshop.alloy++
      if (grade >= 3 || state.workshop.boxes % 2 === 0) state.workshop.weave++
      const supplies = chestSupplies(grade)
      state.workshop.parts += supplies.parts
      state.workshop.couplings = count(state.workshop.couplings + supplies.couplings)
      // Epic or higher chests protect against duplicates until the set is complete.
      const missing = grade >= 3 ? VAULT_CARDS.filter((id) => !state.vault.some((c) => c.id === id)) : []
      const pool = missing.length ? missing : VAULT_CARDS
      card = pool[Math.floor(cardRoll * pool.length)]!
      grantCard(state, card, grades[grade]!)
      box.chests[grade]--
      state.clinic.wire = count(state.clinic.wire + supplies.wire)
      state.clinic.cores = count(state.clinic.cores + supplies.cores)
      state.coins = count(state.coins + supplies.coins)
      addStock(state, supplies.stock)
      if (state.hero.level >= artifactGate) {
        const id = drawArtifact(box, grade, roll)
        if (!addArtifact(box, id, grade)) addStock(state, { essence: 6 })
      }
      return true
    })
    if (saved) this.drawn = card
    return saved
  }
  equipArtifact(id: number, outgoing?: number) {
    const next = artifactLoadout(this.#state.coffer, this.#state.hero.level, id, outgoing)
    if (!next) return false
    return this.#change(({ coffer }) => {
      coffer.equipped = next
      return true
    })
  }
  /** The artifact in the first socket lends Liv its power. */
  leadArtifact(id: number) {
    if (this.#state.coffer.equipped.indexOf(id) < 1) return false
    return this.#change(({ coffer }) => {
      coffer.equipped = [id, ...coffer.equipped.filter((other) => other !== id)]
      return true
    })
  }
  /** Turn the Reliquary. The turn is saved before a wheel moves, so nothing is lost if the page closes. */
  spinReliquary(random: () => number = Math.random) {
    const box = this.#state.coffer
    if (this.#state.hero.level < artifactGate || box.spin || box.tokens < 1) return false
    return this.#change(({ coffer }) => {
      coffer.tokens--
      coffer.spin = rollSpin(coffer, random)
      return true
    })
  }
  pushReliquary(reel: number, random: () => number = Math.random) {
    const { spin } = this.#state.coffer
    if (!spin || spin.pushed || ![0, 1, 2].includes(reel) || bestAlike(spin) === 3) return false
    return this.#change(({ coffer }) => {
      coffer.spin = pushWheel(coffer, coffer.spin!, reel, random)
      return true
    })
  }
  keepReliquary(reel: number) {
    const { spin } = this.#state.coffer
    if (!spin || ![0, 1, 2].includes(reel)) return false
    return this.#change((state) => {
      const { coffer } = state
      if (!addArtifact(coffer, spin.reels[reel]!, prizeGrade(spin, reel))) addStock(state, { essence: 6 })
      coffer.dark = bestAlike(spin) === 3 ? 0 : Math.min(LAMPS - 1, coffer.dark + 1)
      delete coffer.spin
      return true
    })
  }
  temperArtifact(id: number) {
    const rank = this.#state.coffer.ranks[id]
    if (
      this.#state.hero.level < artifactGate ||
      !isComplete(this.#state, 'forge') ||
      !Number.isInteger(id) ||
      !rank ||
      rank >= 24
    )
      return false
    const cost = Math.ceil(rank / 4)
    if (this.#state.resources.essence < cost || this.#state.resources.scrap < 2) return false
    return this.#change((state) => {
      state.resources.essence -= cost
      state.resources.scrap -= 2
      state.coffer.ranks[id]++
      return true
    })
  }

  awardMilestone(minute: number) {
    if (!isMilestone(minute) || this.#state.milestones.includes(minute)) return false
    return this.#change((state) => {
      grantChest(
        state.coffer,
        minute >= 15 ? 5 : minute >= 10 ? 4 : minute >= 7 ? 3 : minute >= 4 ? 2 : minute >= 2 ? 1 : 0,
      )
      if (minute >= TOKEN_MINUTE) state.coffer.tokens = count(state.coffer.tokens + 1)
      state.milestones.push(minute)
      state.milestones.sort((a, b) => a - b)
      addStock(state, { essence: Math.min(minute, 10) })
      return true
    })
  }

  spendAttribute(attribute: Attribute) {
    if (!isComplete(this.#state, 'home')) return false
    if (this.#state.hero.attributes[attribute] >= (ATTRIBUTE_CAPS[attribute] ?? Infinity)) return false
    if (!isOneOf(ATTRIBUTES, attribute) || !this.#state.hero.attributePoints) return false
    return this.#change((state) => {
      state.hero.attributePoints--
      state.hero.attributes[attribute]++
      return true
    })
  }

  train(kind: 'skill' | 'attribute') {
    if (!isComplete(this.#state, 'hearth') || !this.#state.echoes || (kind !== 'skill' && kind !== 'attribute'))
      return false
    if (kind === 'skill' && this.#state.hero.skills.length === Object.keys(SKILLS).length) return false
    return this.#change((state) => {
      state.echoes--
      if (kind === 'skill') state.hero.skillPoints++
      else state.hero.attributePoints += 2
      return true
    })
  }
  tune(id: keyof Tuning, index: 0 | 1) {
    if (!hasKey(CIRCUITS, id) || !isComplete(this.#state, 'questboard') || (index !== 0 && index !== 1)) return false
    if (tuneGate(this.#state, id, index)) return false
    const mask = this.#state.tuning[id] ?? 0
    if (mask & (1 << index)) return false
    return this.#change((state) => {
      if (!pay(state, tuneCosts[index])) return false
      state.workshop.parts -= index + 1
      state.tuning[id] = mask | (1 << index)
      return true
    })
  }
  reserve(kind?: ItemKind) {
    if (!this.#state.hero.skills.includes('harness') || (kind && !this.#state.blueprints.includes(kind))) return false
    return this.#change((state) => {
      const inv = state.inventory
      if (
        kind &&
        inv.items.some((i) => i.kind === kind && (i.id === inv.equipped.ranged || i.id === inv.holsters?.mirror))
      )
        return false
      if (inv.holsters) delete inv.holsters.harness
      state.reserveWeapon = kind
      return true
    })
  }
  holster(slot: Holster, id?: string) {
    return this.#change((state) => {
      if (slot === 'harness' ? !state.hero.skills.includes('harness') : slot !== 'mirror' || state.paths.mirror !== 3)
        return false
      const inv = state.inventory
      const item = inv.items.find((i) => i.id === id)
      if (id !== undefined) {
        if (!item || ITEMS[item.kind].slot !== 'ranged') return false
        if (inv.items.some((i) => i.id === inv.equipped.ranged && i.kind === item.kind)) return false
        if (
          slot === 'mirror'
            ? state.reserveWeapon === item.kind
            : inv.items.some((i) => i.id === inv.holsters?.mirror && i.kind === item.kind)
        )
          return false
        ;(inv.holsters ??= {})[slot] = id
      } else if (inv.holsters) delete inv.holsters[slot]
      if (slot === 'harness') state.reserveWeapon = item?.kind
      return true
    })
  }
  learnSkill(id: Skill) {
    if (!isComplete(this.#state, 'home') || !hasKey(SKILLS, id)) return false
    const skill = SKILLS[id]
    const hero = this.#state.hero
    if (hero.skills.includes(id) || hero.skillPoints < skill.cost) return false
    if (skill.requires.some((requirement) => !hero.skills.includes(requirement))) return false
    return this.#change((state) => {
      state.hero.skillPoints -= skill.cost
      state.hero.skills.push(id)
      return true
    })
  }

  ascendHero() {
    if (!isComplete(this.#state, 'home')) return false
    return this.#change((state) => {
      const rank = RARITIES.indexOf(state.hero.rarity) + 1
      if (rank >= RARITIES.length || state.hero.level < (rank + 1) * 2) return false
      if (!pay(state, { essence: rank * 4 })) return false
      state.hero.rarity = RARITIES[rank]
      return true
    })
  }

  buyMaterial(id: keyof typeof materials) {
    if (
      !hasKey(materials, id) ||
      !isComplete(this.#state, 'shop') ||
      this.#state.workshop.purchased ||
      this.#state.coins < specialPrice
    )
      return false
    return this.#change((state) => {
      state.coins -= specialPrice
      state.workshop[id]++
      state.workshop.purchased = true
      return true
    })
  }
  trade(id: ShopOffer) {
    if (!hasKey(SHOP_OFFERS, id) || !isComplete(this.#state, 'shop')) return false
    return this.#change((state) => {
      const offer = SHOP_OFFERS[id]
      if (!pay(state, offer.cost)) return false
      addStock(state, offer.gain)
      return true
    })
  }

  reservePart(id: ItemKind) {
    const part = caravanPart(id)
    if (!part || !isComplete(this.#state, 'shop')) return false
    return this.#change(({ workshop }) => {
      workshop.partOrder = workshop.partOrder === part ? undefined : part
      return true
    })
  }
  orderStock(id: ItemKind | 'wire' | 'core') {
    if (!isComplete(this.#state, 'shop')) return false
    return this.#change((state) => {
      const w = state.workshop
      const medical = id === 'wire' || id === 'core'
      const key = medical ? id : 'gear'
      if (w.sold.includes(key)) return false
      if (medical) {
        const { price, units } = shipment[id]
        if (state.coins < price) return false
        state.coins -= price
        if (id === 'wire') state.clinic.wire += units
        else state.clinic.cores += units
      } else {
        const offer = consignment(w).find((o) => o.id === id)
        if (!offer || state.coins < offer.price) return false
        state.coins -= offer.price
        state.inventory.items.push({
          id: nextId(state, 'item-'),
          kind: id,
          level: 1,
          tier: 1,
          rarity: offer.rarity,
          mods: {},
        })
      }
      w.sold.push(key)
      return true
    })
  }
  installImplant(id: Implant) {
    if (!hasKey(IMPLANTS, id) || !isComplete(this.#state, 'ripperdoc')) return false
    if (this.#state.hero.implants.includes(id)) return false
    return this.#change((state) => {
      if (state.clinic.wire < 3 || !pay(state, IMPLANTS[id].cost)) return false
      state.clinic.wire -= 3
      state.hero.implants.push(id)
      state.clinic.ranks[id] = 1
      return true
    })
  }

  switchProgram(id: Implant) {
    if (!isComplete(this.#state, 'ripperdoc') || (this.#state.clinic.ranks[id] ?? 0) < 5) return false
    return this.#change(({ clinic, workshop: w }) => {
      if (!w.programs.includes(id)) {
        if (clinic.cores < 1 || clinic.wire < 2) return false
        clinic.cores--
        clinic.wire -= 2
        w.programs.push(id)
      }
      if (w.activePrograms.includes(id)) w.activePrograms = w.activePrograms.filter((k) => k !== id)
      else w.activePrograms.push(id)
      return true
    })
  }
  setSeal(id?: Seal) {
    const { clinic } = this.#state
    if (!isComplete(this.#state, 'ripperdoc') || id === clinic.seal) return false
    if (id !== undefined && !sealFor(clinic.ranks, id)) return false
    return this.#change(({ clinic }) => {
      if (id === undefined) delete clinic.seal
      else clinic.seal = id
      return true
    })
  }
  refineImplant(id: Implant) {
    if (!isComplete(this.#state, 'ripperdoc') || !this.#state.hero.implants.includes(id)) return false
    const rank = this.#state.clinic.ranks[id]
    if (!rank || rank >= maxRank) return false
    const cost = surgery(rank)
    return this.#change(({ clinic }) => {
      if (clinic.wire < cost.wire || clinic.cores < cost.cores) return false
      clinic.wire -= cost.wire
      clinic.cores -= cost.cores
      clinic.ranks[id] = rank + 1
      return true
    })
  }

  forge(kind: ItemKind) {
    if (!hasKey(ITEMS, kind) || !isComplete(this.#state, 'forge')) return false
    return this.#change((state) => {
      const plan = pattern(state, kind)
      if (!plan.ready || !pay(state, ITEMS[kind].cost)) return false
      if (plan.material) state.workshop[plan.material]--
      state.workshop.parts -= plan.cost
      if (!state.workshop.crafted.includes(kind)) state.workshop.crafted.push(kind)
      if (ITEMS[kind].slot === 'ranged' && !state.blueprints.includes(kind)) state.blueprints.push(kind)
      state.inventory.items.push({ id: nextId(state, 'item-'), kind, level: 1, rarity: 'Common', tier: 1, mods: {} })
      return true
    })
  }

  /** Repair exactly one missing reference. This never equips, consumes or creates an item. */
  repairStand(n: Stand, missingId: string, replacementId: string) {
    if (!STANDS.includes(n) || !this.buildInfo('stash').completed) return false
    return this.#change(({ inventory }) => {
      const replacement = inventory.items.find((item) => item.id === replacementId)
      if (!replacement || !isWear(replacement.kind)) return false
      const slot = WEAR[replacement.kind].slot
      const stand = inspectStand(inventory, n)
      const wanted = stand?.plan[slot]
      if (!stand || !wanted || wanted.id !== missingId || wanted.kind !== replacement.kind || stand.worn[slot]) return false
      wanted.id = replacement.id
      return true
    })
  }

  // Only the six clothing slots change. Weapons, holsters, locks, runes and
  // gems remain on the same unique items. All writes are one save transaction.
  updateStand(n: Stand, action: 'save' | 'replace' | 'wear' | 'clear') {
    if (!STANDS.includes(n) || !this.buildInfo('stash').completed) return false
    return this.#change(({ inventory }) => {
      const current = inspectStand(inventory, n)
      if (action === 'clear') {
        if (!current || !inventory.stands) return false
        delete inventory.stands[n]
        if (!Object.keys(inventory.stands).length) delete inventory.stands
        return true
      }
      if (action === 'wear') {
        if (!current || current.equipped || current.missing) return false
        for (const slot of BODY_SLOTS) {
          const piece = current.worn[slot]
          if (piece) inventory.equipped[slot] = piece.id
          else delete inventory.equipped[slot]
        }
        return true
      }
      if (action !== (current ? 'replace' : 'save') || current?.equipped) return false
      const plan: ArmorPlan = {}
      for (const slot of BODY_SLOTS) {
        const id = inventory.equipped[slot]
        if (!id) continue
        const item = inventory.items.find((i) => i.id === id)
        if (!item || !isWear(item.kind) || WEAR[item.kind].slot !== slot) return false
        plan[slot] = { id, kind: item.kind }
      }
      if (!Object.keys(plan).length) return false
      inventory.stands ??= {}
      inventory.stands[n] = plan
      return true
    })
  }

  equip(id: string) {
    return this.#change((state) => {
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item) return false
      const slot = ITEMS[item.kind].slot
      if (!isOneOf(EQUIPMENT_SLOTS, slot)) return false
      if (slot === 'ranged') {
        const inv = state.inventory
        const old = inv.items.find((i) => i.id === inv.equipped.ranged)
        const holsters = inv.holsters
        if (state.reserveWeapon === item.kind) {
          state.reserveWeapon = holsters?.harness ? old?.kind : undefined
          if (holsters?.harness) holsters.harness = old?.id
        } else if (holsters?.mirror && inv.items.some((i) => i.id === holsters.mirror && i.kind === item.kind))
          holsters.mirror = old?.id
      }
      state.inventory.equipped[slot] = id
      return true
    })
  }

  stowRanged() {
    return this.#change((state) => {
      if (!state.inventory.equipped.ranged) return false
      delete state.inventory.equipped.ranged
      return true
    })
  }

  unequipBody(id: string) {
    return this.#change((state) => {
      for (const slot of BODY_SLOTS)
        if (id && state.inventory.equipped[slot] === id) {
          delete state.inventory.equipped[slot]
          return true
        }
      return false
    })
  }
  upgradeItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item || item.level >= item.tier * LEVELS_PER_TIER) return false
      // A weapon part is raised with the same couplings that seat it; everything else takes precision parts.
      const paid = isOneOf(MOD_SLOTS, ITEMS[item.kind].slot) ? 'couplings' : 'parts'
      const cost = upgradeCost(item.level)
      const available = paid === 'couplings' ? upgradeCouplings(state.workshop) : state.workshop.parts
      if (available < cost || !pay(state, { scrap: item.level + 1 })) return false
      state.workshop[paid] -= cost
      item.level++
      return true
    })
  }

  ascendItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item || item.tier >= 5 || item.level < item.tier * LEVELS_PER_TIER) return false
      if (!pay(state, { ore: item.tier * 3, essence: item.tier * 2 })) return false
      if (state.workshop.parts < item.tier) return false
      state.workshop.parts -= item.tier
      item.tier++
      return true
    })
  }

  /** Three alike become one, a rarity higher. The base keeps its parts and takes the best level and tier of the three. */
  mergeItems(baseId: string, first: string, second: string) {
    if (new Set([baseId, first, second]).size !== 3 || !isComplete(this.#state, 'forge')) return false
    return this.#change((state) => {
      const base = state.inventory.items.find((item) => item.id === baseId)
      const donors = base && spares(state, base).filter((i) => i.id === first || i.id === second)
      return donors?.length === 2 && meld(state, base!, donors)
    })
  }

  protectItem(id: string, locked: boolean) {
    return this.#change((state) => {
      const item = state.inventory.items.find(entry => entry.id === id)
      if (!item || !!item.protected === locked) return false
      if (locked) item.protected = true
      else delete item.protected
      return true
    })
  }

  /** Preview and commit use the same order, including multi-tier cascades. */
  previewMerges() {
    if (!isComplete(this.#state, 'forge')) return []
    return mergeBatch({ inventory: structuredClone(this.#state.inventory) })
  }

  mergeAll() {
    let made: MeldStep[] = []
    if (!isComplete(this.#state, 'forge')) return made
    this.#change((state) => {
      made = mergeBatch(state)
      return made.length > 0
    })
    return made
  }

  salvageItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge') || isMounted(state, id)) return false
      if (carried(state.inventory).has(id)) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item || item.protected || item.socket !== undefined) return false
      state.inventory.items = state.inventory.items.filter((entry) => entry.id !== id)
      addStock(state, { scrap: item.tier + item.level - 1 })
      return true
    })
  }

  pathOpen(stage: number) {
    const s = this.#state
    return (
      Number.isInteger(stage) &&
      stage >= 1 &&
      stage <= s.unlockedStage &&
      (s.threat[stage - 1] > 0 || stage < s.unlockedStage || (stage === 4 && this.gizaUnlocked))
    )
  }
  beginPath(stage: number, id: string, tier = 0) {
    if (!Number.isInteger(tier) || tier < 0 || tier > 4 || tier > this.state.paths.clears[stage - 1]) return false
    if (!this.pathOpen(stage) || !id || id.length > 100 || this.state.paths.pending || this.state.paths.run === id)
      return false
    return this.#change(({ paths }) => {
      Object.assign(paths, { stage, run: id, rooms: 0, tier })
      return true
    })
  }
  // The chest and token are one-time rewards. Later wins only charge one future trail.
  kindleSun() {
    if (!this.gizaUnlocked || this.state.paths.zero !== 3 || this.state.paths.sunSeal) return false
    return this.#change(({ paths }) => {
      paths.sunSeal = 'ready'
      return true
    })
  }
  get stoneGrade() {
    const { stage, sunSeal } = this.state.paths
    return sunSeal === 'bound' ? RARITIES.indexOf('Legendary') : stage - 1
  }
  bankRoom(id: string, room: number) {
    return this.#change((state) => {
      const { paths } = state
      if (!id || !this.pathOpen(paths.stage) || paths.run !== id || room !== paths.rooms || room >= 3) return false
      paths.fragments++
      paths.rooms++
      paths.pending = paths.rooms === 3
      if (paths.pending) {
        state.broodPins = Math.min(3, state.broodPins + 1)
        paths.dies = Math.min(maxDies, paths.dies + 1)
        paths.clears[paths.stage - 1] = Math.max(paths.clears[paths.stage - 1], paths.tier + 1)
        paths.fragments += paths.tier
        if (state.epilogue === 'map' && !state.unsentLetters.includes(paths.stage)) {
          state.unsentLetters.push(paths.stage)
          state.unsentLetters.sort((a, b) => a - b)
        }
      }
      if (paths.pending && paths.sunSeal === 'ready') paths.sunSeal = 'bound'
      return true
    })
  }
  takeStone(id: string, kind: number) {
    return this.#change(({ paths }) => {
      if (
        !paths.pending ||
        id !== paths.run ||
        !Number.isInteger(kind) ||
        kind < 0 ||
        kind >= (paths.archive === 3 ? gems.length : 3)
      )
        return false
      paths.stones[gemId(kind, this.stoneGrade)]++
      if (paths.sunSeal === 'bound') paths.sunSeal = null
      paths.pending = false
      return true
    })
  }
  // The chosen part and gem are recorded at the exit, never rerolled by opening the case.
  sealCache(stage: number, run: string) {
    if (
      !run ||
      run.length > 100 ||
      !Number.isInteger(stage) ||
      stage < 1 ||
      stage > 4 ||
      stage > this.state.unlockedStage ||
      this.vaultProgress(stage) !== 3
    )
      return false
    return this.#change((state) => {
      const receipt = 'vault-replay-' + run
      if (
        state.completedRuns.includes(receipt) ||
        state.completedRuns.includes(run) ||
        state.paths.caches.some((c) => c.run === run)
      )
        return false
      const { items } = state.inventory
      const worn = carried(state.inventory)
      const candidates = items.filter((i) => worn.has(i.id) && ITEMS[i.kind].mods?.length)
      const parts = candidates.flatMap((gun) =>
        FIELD_PARTS.flatMap((part) => {
          const slot = ITEMS[gun.kind].mods?.find((k) => k === ITEMS[part].slot)
          if (!slot) return []
          const score = (gun.mods[slot] ? 100 : 0) + items.filter((i) => i.kind === part).length
          return [{ part, weapon: gun.kind, score }]
        }),
      )
      const { part, weapon } = parts.sort((a, b) => a.score - b.score)[0] ?? { part: 'wrap', weapon: 'katana' }
      const offset = 3 * (stage - 1)
      const total = (id: number) =>
        state.paths.stones[id] +
        items.filter((i) => fittedGems(i).includes(id)).length +
        state.paths.caches.filter((c) => c.stone === id).length
      const stone = [offset, offset + 1, offset + 2].sort((a, b) => total(a) - total(b))[0]
      state.completedRuns.push(receipt)
      state.paths.caches.push({ run, stage, stone, part, weapon })
      return true
    })
  }
  takeCache(run: string, choice: 'stone' | 'part') {
    return this.#change((state) => {
      const i = state.paths.caches.findIndex((c) => c.run === run)
      if (i < 0 || (choice !== 'stone' && choice !== 'part')) return false
      const [c] = state.paths.caches.splice(i, 1)
      if (choice === 'stone') state.paths.stones[c.stone]++
      else {
        state.inventory.items.push({
          id: nextId(state, 'item-'),
          kind: c.part,
          level: 1,
          rarity: RARITIES[c.stage - 1],
          tier: 1,
          mods: {},
        })
        state.workshop.couplings += COUPLING_COST[RARITIES[c.stage - 1]]
      }
      return true
    })
  }
  vaultProgress(stage: number) {
    return this.state.paths[vaultKeys[stage - 1]] ?? 0
  }
  archiveStep(step: number, stage = 1) {
    const key = vaultKeys[stage - 1]
    if (!key || !Number.isInteger(stage)) return false
    if (
      stage === 5
        ? !this.gizaUnlocked || !this.state.completedRuns.includes('giza-seal-2')
        : stage > this.state.unlockedStage
    )
      return false
    return this.#change((state) => {
      const paths = state.paths
      if (step !== paths[key] + 1 || step > 3) return false
      paths[key] = step
      if (stage === 5 && step === 3) {
        if (state.completedRuns.includes('zero-chamber')) return false
        state.completedRuns.push('zero-chamber')
        paths.prestige = 1
        paths.sunSeal = 'ready'
        if (!state.blueprints.includes('smg')) state.blueprints.push('smg')
        if (!state.inventory.items.some((i) => i.kind === 'smg'))
          state.inventory.items.push({
            id: nextId(state, 'item-'),
            kind: 'smg',
            level: 1,
            rarity: 'Epic',
            tier: 1,
            mods: {},
          })
      }
      return true
    })
  }
  earnPrestige(event: PrestigeEvent) {
    return this.#change(({ paths: p }) => {
      if (p.zero !== 3) return false
      if (event === 'belt' && p.prestige === 1) p.prestige = 2
      else if (event === 'cross' && p.prestige === 2) p.prestige = 3
      else if (event === 'lock' && p.prestige === 3) {
        if (++p.locks >= 3) p.prestige = 4
      } else return false
      return true
    })
  }
  setPrestige(key: 'split' | 'reverse') {
    return this.#change(({ paths: p }) => {
      if (p.prestige < (key === 'split' ? 3 : 2)) return false
      p[key] = !p[key]
      return true
    })
  }
  cutStone(n: number) {
    return this.#change(({ paths }) => {
      if (!validGem(n) || gemGrade(n) >= 6 || paths.stones[n] < 3) return false
      paths.stones[n] -= 3
      paths.stones[gemId(gemKind(n), gemGrade(n) + 1)]++
      return true
    })
  }
  fitStone(id: string, stone?: number, slot: 'socket' | 'second' = 'socket') {
    return this.#change((state) => {
      const item = state.inventory.items.find((i) => i.id === id)
      if (!item || !isComplete(state, 'forge') || !socketable(ITEMS[item.kind].slot)) return false
      const { paths } = state
      if (slot !== 'socket' && (slot !== 'second' || item.socket === undefined || paths.station !== 3)) return false
      const before = item[slot]
      if (before === undefined) {
        const price = slot === 'second' ? 6 : 3
        if (stone !== undefined || paths.fragments < price) return false
        paths.fragments -= price
        item[slot] = null
      } else if (stone === undefined) {
        if (before === null) return false
        paths.stones[before]++
        item[slot] = null
      } else {
        if (
          !validGem(stone) ||
          before === stone ||
          !paths.stones[stone] ||
          (item.kind === 'katana' && gemKind(stone) === 6)
        )
          return false
        const other = state.inventory.items.flatMap(fittedGems).filter((n) => n !== before)
        if (other.length >= 3 || other.some((n) => gemKind(n) === gemKind(stone))) return false
        if (before !== null) paths.stones[before]++
        paths.stones[stone]--
        item[slot] = stone
      }
      return true
    })
  }
  socketRune(baseId: string, runeId?: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const base = state.inventory.items.find((item) => item.id === baseId)
      if (!base || !isOneOf(EQUIPMENT_SLOTS, ITEMS[base.kind].slot)) return false
      if (runeId === undefined) {
        delete base.runeId
        return true
      }
      const rune = state.inventory.items.find((item) => item.id === runeId)
      if (!rune || ITEMS[rune.kind].slot !== 'rune' || isMounted(state, runeId)) return false
      base.runeId = runeId
      return true
    })
  }

  tunePart(id: string, slot: PatternSlot) {
    return this.#change((state) => {
      const item = state.inventory.items.find((i) => i.id === id)
      if (!item || !isComplete(state, 'forge') || !item.mods[slot]) return false
      const info = recipe(item.kind, slot)
      if (!info || state.paths.dies < info.required) return false
      if (item.patterns?.[slot]) delete item.patterns[slot]
      else (item.patterns ??= {})[slot] = true
      return true
    })
  }
  setChoke(id: string, die: Die) {
    return this.#change((state) => {
      const gun = state.inventory.items.find((i) => i.id === id)
      if (
        !gun ||
        gun.kind !== 'shotgun' ||
        !gun.mods.muzzle ||
        !isOneOf(dies, die) ||
        dies.indexOf(die) > state.paths.dies ||
        (gun.choke ?? 'echo') === die
      )
        return false
      if (die === 'echo') delete gun.choke
      else gun.choke = die
      return true
    })
  }
  // Older saves could spend both Forge couplings on a loose wrap. Fit the
  // player's own wrap directly, never minting a part or a tradeable credit.
  get gripRepair() {
    const { workshop, inventory } = this.#state
    if (workshop.calibrated || workshop.couplings || !isComplete(this.#state, 'forge')) return
    const blade = inventory.items.find((i) => i.id === inventory.equipped.melee && i.kind === 'katana')
    const wrap = inventory.items.find((i) => i.kind === 'wrap' && i.rarity === 'Common')
    if (blade && wrap) return { blade, wrap }
  }
  repairGrip() {
    const repair = this.gripRepair
    if (!repair) return false
    return this.#change((state) => {
      const blade = state.inventory.items.find((i) => i.id === repair.blade.id)!
      blade.mods.wrap = repair.wrap.id
      state.workshop.calibrated = true
      return true
    })
  }

  attachMod(baseId: string, slot: ModSlot, modId?: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const base = state.inventory.items.find((item) => item.id === baseId)
      if (!base || !ITEMS[base.kind].mods?.includes(slot)) return false
      if (modId === undefined) {
        if (slot === 'muzzle') delete base.choke
        if (base.patterns && recipe(base.kind, slot)) delete base.patterns[slot as PatternSlot]
        delete base.mods[slot]
        return true
      }
      const mod = state.inventory.items.find((item) => item.id === modId)
      if (!mod || ITEMS[mod.kind].slot !== slot || isMounted(state, modId)) return false
      if (state.workshop.couplings < COUPLING_COST[mod.rarity]) return false
      state.workshop.couplings -= COUPLING_COST[mod.rarity]
      if (slot === 'muzzle') delete base.choke
      if (base.patterns && recipe(base.kind, slot)) delete base.patterns[slot as PatternSlot]
      base.mods[slot] = modId
      state.workshop.calibrated = true
      return true
    })
  }

  /** Swap in one save, even when the pen is full. A visitor keeps its
   * name, XP, equipment and breeding cooldown. It can't train or patrol. */
  visitCabin(room: Room, id: string | undefined, expected: ProgressionState) {
    if (expected !== this.#state || !rooms.includes(room)) return false
    return this.#change(state => {
      if (!isComplete(state, 'home') || !isComplete(state, 'hatchery') || !state.homestead.ranks[room]) return false
      const old = state.guests[room]
      if (id === undefined) {
        if (!old || state.pets.length >= MOST_PETS) return false
        state.pets.push(old)
        delete state.guests[room]
        return true
      }
      const at = state.pets.findIndex(p => p.id === id)
      const visitor = state.pets[at]
      if (!visitor || visitor.stage === 'egg' || visitor.assignment !== 'home') return false
      if (old) state.pets[at] = old
      else state.pets.splice(at, 1)
      state.guests[room] = visitor
      return true
    })
  }

  findEgg(species: PetSpecies, random: () => number = Math.random) {
    if (!isOneOf(PET_SPECIES, species)) return false
    return this.#change((state) => {
      if (!isComplete(state, 'hatchery') || state.pets.length >= MOST_PETS || !pay(state, { essence: 1 })) return false
      const grade = nestGrade(random())
      layEgg(state, species, RARITIES[grade]!, rollTraits(grade, random))
      return true
    })
  }

  /** An egg hatches and the young grow up for essence. A grown one gains experience by it. */
  petCare(id: string) {
    return this.#change((state) => {
      const pet = state.pets.find((entry) => entry.id === id)
      if (!pet) return false
      const treatment = petCareResult(pet)
      if (!treatment || !pay(state, { essence: 1 })) return false
      Object.assign(pet, treatment.next)
      return true
    })
  }

  /** Three of a kind and of one rarity become one of the next. It keeps the best of all three. */
  mergePets(id: string) {
    return this.#change((state) => {
      const trio = petTrio(state.pets, id)
      if (!trio) return false
      const [lead, ...others] = trio
      Object.assign(lead, petMergeResult(trio))
      state.pets = state.pets.filter((pet) => !others.includes(pet))
      return true
    })
  }

  namePet(id: string, value: string) {
    return this.#change(({ pets }) => {
      const pet = pets.find((p) => p.id === id)
      const name = cleanPetName(value)
      if (!pet || typeof value !== 'string' || (value.trim() && !name) || (pet.nickname ?? '') === name) return false
      if (name) pet.nickname = name
      else delete pet.nickname
      return true
    })
  }
  sing(id:string, form: CallForm | undefined, expected:ProgressionState) {
    if (expected !== this.#state) return false
    return this.#change(state => {
      if (!isComplete(state,'hatchery') || !isComplete(state,'home')) return false
      const pet = state.pets.find(p => p.id === id)
      if (!pet || pet.form === form) return false
      if (form === undefined) delete pet.form
      else if (canSing(state.homestead, pet, form)) pet.form = form
      else return false
      return true
    })
  }
  trainPet(id: string, school: School | undefined) {
    return this.#change(({ pets }) => {
      const pet = pets.find((p) => p.id === id)
      if (!pet || pet.stage !== 'adult' || pet.school === school) return false
      if (school === undefined) delete pet.school
      else if (isOneOf(SCHOOLS, school)) pet.school = school
      else return false
      return true
    })
  }
  favouritePet(id: string) {
    return this.#change(({ pets }) => {
      const pet = pets.find((p) => p.id === id)
      if (!pet) return false
      if (pet.favourite) delete pet.favourite
      else pet.favourite = true
      return true
    })
  }
  fitPet<K extends keyof PetRig>(id: string, slot: K, gear: PetRig[K]) {
    return this.#change(({ pets }) => {
      const pet = pets.find((p) => p.id === id)
      if (
        !pet ||
        pet.stage !== 'adult' ||
        !Object.hasOwn(PET_RIG, slot) ||
        (slot === 'charm' && pet.level < 6) ||
        pet[slot] === gear
      )
        return false
      if (gear === undefined) delete pet[slot]
      else {
        if (typeof gear !== 'string' || !Object.hasOwn(PET_RIG[slot], gear)) return false
        Object.assign(pet, { [slot]: gear })
      }
      return true
    })
  }
  directPet(id: string, mode: 'follow' | 'stay' | 'roam') {
    return this.#change((state) => {
      const pet = state.pets.find((p) => p.id === id)
      if (
        !pet ||
        pet.stage === 'egg' ||
        !['follow', 'stay', 'roam'].includes(mode) ||
        (pet.campMode ?? 'roam') === mode
      )
        return false
      if (mode === 'roam') delete pet.campMode
      else pet.campMode = mode
      return true
    })
  }
  assignPet(id: string, assignment: PetAssignment) {
    if (!isOneOf(PET_ASSIGNMENTS, assignment)) return false
    return this.#change((state) => {
      const pet = state.pets.find((entry) => entry.id === id)
      if (!pet || pet.stage === 'egg') return false
      if (
        assignment === 'expedition' &&
        state.pets.some((entry) => entry.id !== id && entry.assignment === 'expedition')
      )
        return false
      pet.assignment = assignment
      return true
    })
  }
  /** Take this one along and let the other rest. */
  leadPet(id: string) {
    return this.#change((state) => {
      const pet = state.pets.find((entry) => entry.id === id)
      if (!pet || pet.stage === 'egg' || pet.assignment === 'expedition') return false
      for (const other of state.pets) if (other.assignment === 'expedition') other.assignment = 'home'
      pet.assignment = 'expedition'
      return true
    })
  }

  /** Any two grown ones. The egg takes after one of them, and has something from both. */
  breedPets(firstId: string, secondId: string, random: () => number = Math.random, lock?: TraitId) {
    if (firstId === secondId) return false
    return this.#change((state) => {
      const parents = state.pets.filter((pet) => pet.id === firstId || pet.id === secondId)
      if (parents.length !== 2 || state.pets.length >= MOST_PETS) return false
      if (parents.some((pet) => pet.stage !== 'adult' || pet.assignment !== 'home' || pet.spent)) return false
      if (parents[0]!.id !== firstId) parents.reverse()
      const [a, b] = parents as [Pet, Pet]
      if (lock !== undefined && (!a.traits.includes(lock) || !state.broodPins)) return false
      if (!pay(state, { essence: 3 })) return false
      if (lock !== undefined) state.broodPins--
      const grade = bredGrade(RARITIES.indexOf(a.rarity), RARITIES.indexOf(b.rarity), random())
      layEgg(
        state,
        random() < 0.5 ? a.species : b.species,
        RARITIES[grade]!,
        inherit(lock ? [lock] : a.traits, b.traits, random),
      )
      a.spent = b.spent = true
      return true
    })
  }
}

function layEgg(state: ProgressionState, species: PetSpecies, rarity: Rarity, traits: TraitId[]) {
  state.pets.push({
    id: nextId(state, 'pet-'),
    species,
    stage: 'egg',
    assignment: 'home',
    rarity,
    level: 1,
    xp: 0,
    traits,
  })
}
