import { letters, letterBonus, nextLetter } from './letters.ts'
import { SKILLS, CIRCUITS, tuneCosts, type Skill, type Tuning } from './talents.ts'
export { SKILLS, type Skill } from './talents.ts'
const RESOURCES = ['wood', 'stone', 'ore', 'scrap', 'essence', 'goldOre'] as const
const ATTRIBUTES = ['strength', 'agility', 'vitality', 'precision', 'reach', 'resonance'] as const
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Relic', 'Mythical'] as const
const EQUIPMENT_SLOTS = ['melee', 'ranged', 'armor'] as const
const MOD_SLOTS = ['sight', 'magazine', 'barrel', 'wrap', 'muzzle', 'edge', 'guard', 'sheath'] as const
const PET_SPECIES = ['mossling', 'sparkwing'] as const
const PET_STAGES = ['egg', 'juvenile', 'adult'] as const
const PET_ASSIGNMENTS = ['home', 'expedition', 'patrol'] as const
const MAX_QUANTITY = 1_000_000_000

export type Resource = (typeof RESOURCES)[number]
export type Attribute = (typeof ATTRIBUTES)[number]
export type Rarity = (typeof RARITIES)[number]
export type EquipmentSlot = (typeof EQUIPMENT_SLOTS)[number]
type ModSlot = (typeof MOD_SLOTS)[number]
export type PetSpecies = (typeof PET_SPECIES)[number]
export type PetAssignment = (typeof PET_ASSIGNMENTS)[number]
type Supply = Partial<Record<Resource, number>>

export type Building = 'hearth' | 'forge' | 'shop' | 'questboard' | 'stash' | 'hatchery' | 'ripperdoc' | 'home'
type BuildingPhase = { label: string; cost: Supply }
type BuildingSpec = { label: string; requires: Building[]; phases: BuildingPhase[] }

export const BUILDINGS: Record<Building, BuildingSpec> = {
  hearth: {
    label: 'Härd',
    requires: [],
    phases: [
      { label: 'Röj gläntan', cost: {} },
      { label: 'Lägg stenringen', cost: { stone: 3 } },
      { label: 'Tänd elden', cost: { wood: 3 } },
    ],
  },
  home: {
    label: 'Stuga',
    requires: ['hearth'],
    phases: [
      { label: 'Lägg grunden', cost: { stone: 5 } },
      { label: 'Sätt syllar och res reglarna', cost: { wood: 8 } },
      { label: 'Spika väggar, golv och tak', cost: { wood: 8, scrap: 2 } },
      { label: 'Möblera stugan', cost: { wood: 3 } },
    ],
  },
  forge: {
    label: 'Smedja',
    requires: ['hearth'],
    phases: [
      { label: 'Lägg grunden', cost: { stone: 5 } },
      { label: 'Res reglarna', cost: { wood: 6 } },
      { label: 'Lägg taket', cost: { wood: 4 } },
      { label: 'Montera ässjan', cost: { stone: 3, ore: 3 } },
    ],
  },
  shop: {
    label: 'Handelsbod',
    requires: ['hearth', 'stash'],
    phases: [
      { label: 'Lägg golvet', cost: { wood: 5, stone: 2 } },
      { label: 'Res väggar och tak', cost: { wood: 6 } },
      { label: 'Montera disken', cost: { wood: 3, scrap: 2 } },
    ],
  },
  questboard: {
    label: 'Missionshus',
    requires: ['hearth'],
    phases: [
      { label: 'Lägg grunden', cost: { stone: 3 } },
      { label: 'Res stommen', cost: { wood: 5 } },
      { label: 'Häng upp uppdragstavlan', cost: { wood: 2, scrap: 1 } },
    ],
  },
  stash: {
    label: 'Förråd',
    requires: ['hearth'],
    phases: [
      { label: 'Lägg golvet', cost: { stone: 3 } },
      { label: 'Res väggar och tak', cost: { wood: 5 } },
      { label: 'Montera lådorna', cost: { wood: 3 } },
    ],
  },
  hatchery: {
    label: 'Kläckeri',
    requires: ['hearth'],
    phases: [
      { label: 'Röj och hägna in', cost: { wood: 5 } },
      { label: 'Bygg ett skydd', cost: { wood: 4, stone: 2 } },
      { label: 'Montera kuvösen', cost: { scrap: 4, essence: 2 } },
    ],
  },
  ripperdoc: {
    label: 'Implantatklinik',
    requires: ['forge', 'questboard'],
    phases: [
      { label: 'Lägg grunden', cost: { stone: 5 } },
      { label: 'Res väggar och tak', cost: { wood: 6, scrap: 3 } },
      { label: 'Starta klinikens system', cost: { ore: 6, essence: 4 } },
    ],
  },
}

export type ShopOffer = 'wood-bundle' | 'stone-bundle' | 'ore-bundle'
export const SHOP_OFFERS: Record<ShopOffer, { label: string; cost: Supply; gain: Supply }> = {
  'wood-bundle': { label: 'Virke', cost: { scrap: 3 }, gain: { wood: 5 } },
  'stone-bundle': { label: 'Byggsten', cost: { scrap: 3 }, gain: { stone: 5 } },
  'ore-bundle': { label: 'Smältmalm', cost: { scrap: 5 }, gain: { ore: 3 } },
}

export type Implant = 'hydraulic-legs' | 'infrared-optics' | 'titan-frame' | 'neural-link'
export const IMPLANTS: Record<Implant, { label: string; description: string; cost: Supply }> = {
  'hydraulic-legs': { label: 'Hydrauliska ben', description: 'Ökad rörelsehastighet.', cost: { ore: 4, scrap: 6 } },
  'infrared-optics': {
    label: 'Infraröd optik',
    description: 'Förstärkta distansträffar.',
    cost: { scrap: 5, essence: 3 },
  },
  'titan-frame': { label: 'Titanskelett', description: 'Ökad maximal hälsa.', cost: { ore: 8, scrap: 3 } },
  'neural-link': {
    label: 'Neurolänk',
    description: 'Snabbare återhämtning för specialförmågor.',
    cost: { scrap: 7, essence: 6 },
  },
}

export type ItemKind =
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
  | 'armor'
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
  katana: { label: 'Katana', slot: 'melee', cost: { ore: 3, wood: 1 }, mods: ['wrap', 'edge', 'guard', 'sheath'] },
  sun: { label: 'Solskiva', slot: 'ranged', cost: { ore: 5, essence: 3, scrap: 2 }, mods: ['edge', 'guard', 'wrap'] },
  storm: {
    label: 'Stormspira',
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
    label: 'Kulsprutepistol',
    slot: 'ranged',
    cost: { ore: 3, scrap: 3 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  rifle: {
    label: 'Automatkarbin',
    slot: 'ranged',
    cost: { ore: 7, scrap: 5 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  shotgun: {
    label: 'Hagelgevär',
    slot: 'ranged',
    cost: { ore: 4, scrap: 3 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  machinegun: {
    label: 'Kulspruta',
    slot: 'ranged',
    cost: { ore: 6, scrap: 6 },
    mods: ['sight', 'magazine', 'barrel', 'muzzle'],
  },
  launcher: { label: 'Raketkastare', slot: 'ranged', cost: { ore: 9, scrap: 6 }, mods: ['sight', 'barrel', 'muzzle'] },
  prism: { label: 'Prismalans', slot: 'ranged', cost: { ore: 7, essence: 4 }, mods: ['sight', 'muzzle', 'magazine'] },
  frost: { label: 'Rimfrost', slot: 'ranged', cost: { ore: 5, essence: 3 }, mods: ['magazine', 'barrel', 'muzzle'] },
  armor: { label: 'Skyddsväst', slot: 'armor', cost: { ore: 2, scrap: 3 } },
  'ember-rune': { label: 'Glödruna', slot: 'rune', cost: { essence: 3, stone: 1 } },
  'frost-rune': { label: 'Frostruna', slot: 'rune', cost: { essence: 3, stone: 1 } },
  optic: { label: 'Reflexsikte', slot: 'sight', cost: { scrap: 3, essence: 1 } },
  magazine: { label: 'Större magasin', slot: 'magazine', cost: { ore: 2, scrap: 2 } },
  barrel: { label: 'Precisionspipa', slot: 'barrel', cost: { ore: 3, scrap: 1 } },
  muzzle: { label: 'Ekomynning', slot: 'muzzle', cost: { ore: 2, essence: 1 } },
  edge: { label: 'Runegg', slot: 'edge', cost: { ore: 2, scrap: 1 } },
  guard: { label: 'Parerplåt', slot: 'guard', cost: { ore: 1, scrap: 1 } },
  sheath: { label: 'Vindslida', slot: 'sheath', cost: { wood: 2, essence: 1 } },
  wrap: { label: 'Handtagslindning', slot: 'wrap', cost: { wood: 1, scrap: 2 } },
}

export type Item = {
  id: string
  kind: ItemKind
  level: number
  rarity: Rarity
  tier: number
  runeId?: string
  mods: Partial<Record<ModSlot, string>>
}

export type Pet = {
  id: string
  species: PetSpecies
  stage: (typeof PET_STAGES)[number]
  assignment: PetAssignment
}

export const caravan = {
  timber: { label: 'Sågat virke', cost: 6, gain: { wood: 10 } },
  chalk: { label: 'Byggsten', cost: 5, gain: { stone: 8 } },
  metal: { label: 'Järnmalm', cost: 8, gain: { ore: 5 } },
  parts: { label: 'Kapseldelar', cost: 6, gain: { scrap: 5 } },
  shard: { label: 'Ekokristaller', cost: 12, gain: { essence: 3 } },
}
export const contracts = {
  timebreak: {
    coins: 15,
    title: 'Mellan hjärtslagen',
    goal: 'Utlös tre Tidsbrott. Dasha just när en attack träffar.',
    reward: { essence: 3, scrap: 5 },
  },
  streak: {
    coins: 20,
    title: 'Den tolfte tonen',
    goal: 'Nå 55 i samma kedja och få ×12 i poäng.',
    reward: { essence: 4, ore: 5 },
  },
  mastery: {
    coins: 18,
    title: 'En kropp som minns',
    goal: 'Lär dig fyra färdigheter vid härden',
    reward: { scrap: 6, essence: 4 },
  },
  echoes: {
    coins: 24,
    title: 'Tre förlorade röster',
    goal: 'Bryt ekoskärvan i sektor två på varje karta',
    reward: { ore: 12, essence: 8 },
  },
  apprentice: {
    coins: 9,
    title: 'Mitt första smide',
    goal: 'Smid ett nytt distansvapen i smedjan',
    reward: { scrap: 4, essence: 2 },
  },
  tuning: {
    coins: 12,
    title: 'Det som passar',
    goal: 'Montera en mod på din utrustning',
    reward: { ore: 5, essence: 3 },
  },
  archive: {
    coins: 14,
    title: 'Rösten i bruset',
    goal: 'Avkoda ett kort i missionshuset',
    reward: { stone: 5, wood: 8 },
  },
  passage: {
    coins: 10,
    title: 'Över tröskeln',
    goal: 'Nå den andra sektorn på en kampanjkarta',
    reward: { ore: 4, scrap: 3 },
  },

  hearth: { coins: 12, title: 'En eld vid vattnet', goal: 'Tänd härden i gläntan', reward: { scrap: 3, essence: 1 } },
  rescue: {
    coins: 15,
    title: 'Den andra signalen',
    goal: 'Aktivera ett tidsrelä i fält',
    reward: { ore: 5, essence: 3 },
  },
  cache: { coins: 8, title: 'Under kalken', goal: 'Bryt den markerade ådern i fält', reward: { wood: 8, stone: 5 } },
  hunt: { coins: 10, title: 'Skuggor över ringen', goal: 'Besegra fem flygare', reward: { essence: 6, scrap: 5 } },
  merchant: {
    coins: 6,
    title: 'Vittnet vid västra stigen',
    goal: 'Tala med vandraren Inez utanför skyddsringen',
    reward: { wood: 4, ore: 2 },
  },
  forge: { coins: 10, title: 'Låna min hammare', goal: 'Bygg smedjan vid bäcken', reward: { stone: 4, scrap: 3 } },
  survey: {
    coins: 14,
    title: 'Guldet i sprickan',
    goal: 'Bryt guldmalm i yttersta stenröset',
    reward: { essence: 2, ore: 3 },
  },
  questboard: { coins: 15, title: 'Frekvens 17', goal: 'Res missionshuset', reward: { wood: 8, stone: 5 } },
  home: { coins: 18, title: 'Två koppar vid bordet', goal: 'Färdigställ stugan', reward: { essence: 5, ore: 3 } },
}
export type Contract = keyof typeof contracts
type Research = { id: 'rift' | 'nova'; rarity: Rarity }
export type ProgressionState = {
  echoes: number
  tuning: Tuning
  reserveWeapon?: ItemKind
  coins: number
  memories: string[]
  blueprints: ItemKind[]
  claimed: Contract[]
  signals: number
  bestChain: number
  perfectDodges: number
  wings: number
  veins: number
  research: Research[]
  version: 1
  unlockedStage: number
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
  inventory: { items: Item[]; equipped: Partial<Record<EquipmentSlot, string>> }
  pets: Pet[]
  milestones: number[]
  stats: { deaths: number; extractions: number; victories: number }
  completedRuns: string[]
  nextId: number
}

export type RunResult = {
  relay?: boolean
  vein?: boolean
  bestChain?: number
  perfectDodges?: number
  wings?: number
  id?: string
  stage?: number
  outcome: 'death' | 'extract' | 'victory'
  xp: number
  loot?: Supply
  secured?: Supply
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

function levelAt(xp: number) {
  return 1 + Math.floor((Math.sqrt(1 + xp / 12.5) - 1) / 2)
}

function normalizeItems(raw: unknown) {
  const items = new Map<string, Item>()
  const possibleLinks = new Map<string, Record<string, unknown>>()
  for (const candidate of list(raw)) {
    const item = record(candidate)
    if (typeof item.id !== 'string' || !item.id || !hasKey(ITEMS, item.kind) || items.has(item.id)) continue
    const tier = count(item.tier, 5) || 1
    items.set(item.id, {
      id: item.id,
      kind: item.kind,
      level: count(item.level, tier * 3) || 1,
      rarity: isOneOf(RARITIES, item.rarity) ? item.rarity : 'Common',
      tier,
      mods: {},
    })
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
  }
  return items
}

export function normalizeSave(raw: unknown): ProgressionState {
  const saved = record(raw)
  const resources = record(saved.resources)
  const buildings = record(saved.buildings)
  const hero = record(saved.hero)
  const attributes = record(hero.attributes)
  const inventory = record(saved.inventory)
  const equipment = record(inventory.equipped)
  const stats = record(saved.stats)
  const items = normalizeItems(inventory.items)
  const equipped: ProgressionState['inventory']['equipped'] = {}
  for (const slot of EQUIPMENT_SLOTS) {
    const id = equipment[slot]
    const item = typeof id === 'string' ? items.get(id) : undefined
    if (item && ITEMS[item.kind].slot === slot) equipped[slot] = item.id
  }

  const pets = new Map<string, Pet>()
  let hasExpeditionPet = false
  for (const candidate of list(saved.pets)) {
    const pet = record(candidate)
    if (typeof pet.id !== 'string' || !pet.id || pets.has(pet.id) || !isOneOf(PET_SPECIES, pet.species)) continue
    const stage = isOneOf(PET_STAGES, pet.stage) ? pet.stage : 'egg'
    let assignment = isOneOf(PET_ASSIGNMENTS, pet.assignment) && stage === 'adult' ? pet.assignment : 'home'
    if (assignment === 'expedition') {
      if (hasExpeditionPet) assignment = 'home'
      hasExpeditionPet = true
    }
    pets.set(pet.id, { id: pet.id, species: pet.species, stage, assignment })
  }

  const xp = count(hero.xp)
  return {
    version: 1,
    blueprints: [
      ...new Set(
        [...list(saved.blueprints), ...[...items.values()].map((item) => item.kind)].filter(
          (k): k is ItemKind => hasKey(ITEMS, k) && ITEMS[k].slot === 'ranged',
        ),
      ),
    ],
    echoes: count(saved.echoes),
    tuning: keyed(Object.keys(CIRCUITS) as (keyof Tuning)[], (k) => count(record(saved.tuning)[k], 3)),
    reserveWeapon:
      hasKey(ITEMS, saved.reserveWeapon) && ITEMS[saved.reserveWeapon].slot === 'ranged'
        ? saved.reserveWeapon
        : undefined,
    coins: count(saved.coins),
    memories: [
      ...new Set(list(saved.memories).filter((k): k is string => typeof k === 'string' && /^[a-z0-9-]{1,48}$/.test(k))),
    ].slice(0, 200),
    claimed: [...new Set(list(saved.claimed).filter((key): key is Contract => hasKey(contracts, key)))],
    signals: count(saved.signals),
    bestChain: count(saved.bestChain),
    perfectDodges: count(saved.perfectDodges),
    wings: count(saved.wings),
    veins: count(saved.veins),
    research: (['rift', 'nova'] as const).flatMap((id) => {
      const entry = list(saved.research)
        .map(record)
        .find((r) => r.id === id)
      return entry && isOneOf(RARITIES, entry.rarity) ? [{ id, rarity: entry.rarity }] : []
    }),
    unlockedStage: count(saved.unlockedStage, 3) || 1,
    resources: keyed(RESOURCES, (resource) => count(resources[resource])),
    buildings: keyed(BUILDING_IDS, (building) => count(buildings[building], BUILDINGS[building].phases.length)),
    hero: {
      level: levelAt(xp),
      xp,
      rarity: isOneOf(RARITIES, hero.rarity) ? hero.rarity : 'Common',
      attributePoints: count(hero.attributePoints),
      skillPoints: count(hero.skillPoints),
      attributes: keyed(ATTRIBUTES, (attribute) => count(attributes[attribute])),
      skills: [...new Set(list(hero.skills).filter((skill): skill is Skill => hasKey(SKILLS, skill)))],
      implants: [...new Set(list(hero.implants).filter((implant): implant is Implant => hasKey(IMPLANTS, implant)))],
    },
    inventory: { items: [...items.values()], equipped },
    pets: [...pets.values()],
    milestones: [...new Set(list(saved.milestones).filter(isMilestone))].sort((a, b) => a - b),
    stats: { deaths: count(stats.deaths), extractions: count(stats.extractions), victories: count(stats.victories) },
    completedRuns: [
      ...new Set(list(saved.completedRuns).filter((id): id is string => typeof id === 'string' && id.length > 0)),
    ],
    nextId: count(saved.nextId) || 1,
  }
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

function isComplete(state: ProgressionState, id: Building) {
  return state.buildings[id] === BUILDINGS[id].phases.length
}

function isMounted(state: ProgressionState, id: string) {
  return state.inventory.items.some((item) => item.runeId === id || Object.values(item.mods).includes(id))
}

function nextId(state: ProgressionState, prefix: string) {
  let id: string
  do {
    id = prefix + state.nextId++
  } while (state.inventory.items.some((item) => item.id === id) || state.pets.some((pet) => pet.id === id))
  return id
}

function grantSidearm(state: ProgressionState) {
  if (state.blueprints.includes('pistol')) return
  state.blueprints.push('pistol')
  const id = nextId(state, 'item-')
  state.inventory.items.push({ id, kind: 'pistol', level: 1, rarity: 'Common', tier: 1, mods: {} })
  state.inventory.equipped.ranged ??= id
}
export class Progression {
  #state: ProgressionState
  #save?: (state: ProgressionState) => void
  #committing = false

  constructor(raw?: unknown, save?: (state: ProgressionState) => void) {
    const restored = normalizeSave(raw)
    if (restored.stats.deaths || restored.stats.victories) grantSidearm(restored)
    this.#state = freezeSnapshot(restored)
    this.#save = save
  }

  get state() {
    return this.#state
  }

  #change(change: (draft: ProgressionState) => boolean) {
    if (this.#committing) return false
    const draft = structuredClone(this.#state)
    if (!change(draft)) return false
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

  remember(key: string) {
    if (!/^[a-z0-9-]{1,48}$/.test(key) || this.#state.memories.includes(key) || this.#state.memories.length >= 200)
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
    const bonus = letterBonus(this.#state)
    const built = (id: Building) => Number(isComplete(this.#state, id))
    return {
      health: bonus.health + 12 * built('hearth') + 10 * built('home') + 6 * built('stash'),
      damage: bonus.damage + 0.1 * built('forge') + 0.05 * built('questboard'),
      speed: bonus.speed + 0.2 * built('shop'),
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

  gather(resource: Resource, amount = 1) {
    if (!isOneOf(RESOURCES, resource) || count(amount) === 0) return false
    return this.#change((state) => {
      addStock(state, { [resource]: amount })
      if (resource === 'goldOre' && !state.memories.includes('mined-gold')) state.memories.push('mined-gold')
      return true
    })
  }

  buildInfo(id: Building) {
    const spec = BUILDINGS[id]
    const phase = this.#state.buildings[id]
    const nextPhase = spec.phases[phase]
    return {
      label: spec.label,
      phase,
      completed: !nextPhase,
      next: nextPhase?.label ?? null,
      cost: { ...nextPhase?.cost },
      blockedBy: spec.requires.filter((requirement) => !isComplete(this.#state, requirement)),
    }
  }

  build(id: Building) {
    if (!hasKey(BUILDINGS, id)) return false
    const info = this.buildInfo(id)
    if (info.completed || info.blockedBy.length) return false
    return this.#change((state) => {
      if (!pay(state, info.cost)) return false
      state.buildings[id]++
      return true
    })
  }

  finishRun(result: RunResult) {
    if (!['death', 'extract', 'victory'].includes(result.outcome)) return false
    if (result.id && this.#state.completedRuns.includes(result.id)) return false
    const stage = result.stage ?? 1
    if (!Number.isInteger(stage) || stage < 1 || stage > this.#state.unlockedStage) return false
    return this.#change((state) => {
      if (result.id) state.completedRuns.push(result.id)
      const stat = result.outcome === 'death' ? 'deaths' : result.outcome === 'extract' ? 'extractions' : 'victories'
      state.stats[stat]++
      if (result.outcome === 'death') state.echoes = count(state.echoes + 1)
      if (result.outcome !== 'extract') grantSidearm(state)
      if (result.outcome === 'victory') state.coins = count(state.coins + 20 * stage)
      if (result.outcome === 'victory') state.unlockedStage = Math.max(state.unlockedStage, Math.min(3, stage + 1))
      state.signals += result.relay ? 1 : 0
      state.veins += result.vein ? 1 : 0
      state.wings += count(result.wings)
      state.perfectDodges = count(state.perfectDodges + count(result.perfectDodges))
      state.bestChain = Math.max(state.bestChain, count(result.bestChain))
      addStock(state, result.secured)
      if (result.outcome !== 'death') addStock(state, result.loot)
      state.hero.xp = count(state.hero.xp + count(result.xp))
      const newLevel = levelAt(state.hero.xp)
      const gained = newLevel - state.hero.level
      state.hero.level = newLevel
      state.hero.attributePoints = count(state.hero.attributePoints + gained)
      state.hero.skillPoints = count(state.hero.skillPoints + gained)
      for (const pet of state.pets) {
        if (pet.assignment === 'expedition') pet.assignment = 'home'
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
    if (id === 'survey') return this.#state.memories.includes('mined-gold')
    if (id === 'merchant') return this.#state.memories.includes('trader')
    if (id === 'hearth' || id === 'home' || id === 'forge' || id === 'questboard') return isComplete(this.#state, id)
    return id === 'rescue' ? this.#state.signals > 0 : id === 'cache' ? this.#state.veins > 0 : this.#state.wings >= 5
  }

  claimQuest(id: Contract) {
    if (!hasKey(contracts, id) || this.#state.claimed.includes(id) || !this.questReady(id)) return false
    return this.#change((state) => {
      state.claimed.push(id)
      state.coins = count(state.coins + contracts[id].coins)
      addStock(state, contracts[id].reward)
      return true
    })
  }

  research(roll: number) {
    if (!isComplete(this.#state, 'questboard') || this.#state.research.length >= 2 || !(roll >= 0 && roll < 1))
      return false
    return this.#change((state) => {
      if (!pay(state, { essence: 3 })) return false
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

  findBlade() {
    if (this.#state.inventory.items.some((item) => item.kind === 'katana')) return false
    return this.#change((state) => {
      const id = nextId(state, 'item-')
      state.inventory.items.push({ id, kind: 'katana', rarity: 'Common', level: 1, tier: 1, mods: {} })
      state.inventory.equipped.melee = id
      return true
    })
  }

  awardMilestone(minute: number) {
    if (!isMilestone(minute) || this.#state.milestones.includes(minute)) return false
    return this.#change((state) => {
      state.milestones.push(minute)
      state.milestones.sort((a, b) => a - b)
      addStock(state, { essence: Math.min(minute, 10) })
      return true
    })
  }

  spendAttribute(attribute: Attribute) {
    if (
      (attribute === 'reach' && this.#state.hero.attributes.reach >= 16) ||
      (attribute === 'resonance' && this.#state.hero.attributes.resonance >= 25)
    )
      return false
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
    const mask = this.#state.tuning[id] ?? 0
    if (mask & (1 << index)) return false
    return this.#change((state) => {
      if (!pay(state, tuneCosts[index])) return false
      state.tuning[id] = mask | (1 << index)
      return true
    })
  }
  reserve(kind?: ItemKind) {
    if (!this.#state.hero.skills.includes('harness') || (kind && !this.#state.blueprints.includes(kind))) return false
    return this.#change((state) => {
      state.reserveWeapon = kind
      return true
    })
  }
  learnSkill(id: Skill) {
    if (!hasKey(SKILLS, id)) return false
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
    return this.#change((state) => {
      const rank = RARITIES.indexOf(state.hero.rarity) + 1
      if (rank >= RARITIES.length || state.hero.level < (rank + 1) * 2) return false
      if (!pay(state, { essence: rank * 4 })) return false
      state.hero.rarity = RARITIES[rank]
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

  installImplant(id: Implant) {
    if (!hasKey(IMPLANTS, id) || !isComplete(this.#state, 'ripperdoc')) return false
    if (this.#state.hero.implants.includes(id)) return false
    return this.#change((state) => {
      if (!pay(state, IMPLANTS[id].cost)) return false
      state.hero.implants.push(id)
      return true
    })
  }

  forge(kind: ItemKind) {
    if (!hasKey(ITEMS, kind) || !isComplete(this.#state, 'forge')) return false
    return this.#change((state) => {
      if (!pay(state, ITEMS[kind].cost)) return false
      if (ITEMS[kind].slot === 'ranged' && !state.blueprints.includes(kind)) state.blueprints.push(kind)
      state.inventory.items.push({ id: nextId(state, 'item-'), kind, level: 1, rarity: 'Common', tier: 1, mods: {} })
      return true
    })
  }

  equip(id: string) {
    return this.#change((state) => {
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item) return false
      const slot = ITEMS[item.kind].slot
      if (!isOneOf(EQUIPMENT_SLOTS, slot)) return false
      state.inventory.equipped[slot] = id
      return true
    })
  }

  upgradeItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item || item.level >= item.tier * 3 || !pay(state, { scrap: item.level + 1 })) return false
      item.level++
      return true
    })
  }

  ascendItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item || item.tier >= 5 || item.level < item.tier * 3) return false
      if (!pay(state, { ore: item.tier * 3, essence: item.tier * 2 })) return false
      item.tier++
      return true
    })
  }

  mergeItems(baseId: string, donorId: string) {
    if (baseId === donorId) return false
    return this.#change((state) => {
      if (!isComplete(state, 'forge') || isMounted(state, donorId)) return false
      if (Object.values(state.inventory.equipped).includes(donorId)) return false
      const base = state.inventory.items.find((item) => item.id === baseId)
      const donor = state.inventory.items.find((item) => item.id === donorId)
      if (!base || !donor || base.kind !== donor.kind || base.tier !== donor.tier || base.rarity !== donor.rarity)
        return false
      const rarity = RARITIES[RARITIES.indexOf(base.rarity) + 1]
      if (!rarity) return false
      base.rarity = rarity
      base.level = Math.max(base.level, donor.level)
      state.inventory.items = state.inventory.items.filter((item) => item.id !== donorId)
      return true
    })
  }

  salvageItem(id: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge') || isMounted(state, id)) return false
      if (Object.values(state.inventory.equipped).includes(id)) return false
      const item = state.inventory.items.find((entry) => entry.id === id)
      if (!item) return false
      state.inventory.items = state.inventory.items.filter((entry) => entry.id !== id)
      addStock(state, { scrap: item.tier + item.level - 1 })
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

  attachMod(baseId: string, slot: ModSlot, modId?: string) {
    return this.#change((state) => {
      if (!isComplete(state, 'forge')) return false
      const base = state.inventory.items.find((item) => item.id === baseId)
      if (!base || !ITEMS[base.kind].mods?.includes(slot)) return false
      if (modId === undefined) {
        delete base.mods[slot]
        return true
      }
      const mod = state.inventory.items.find((item) => item.id === modId)
      if (!mod || ITEMS[mod.kind].slot !== slot || isMounted(state, modId)) return false
      base.mods[slot] = modId
      return true
    })
  }

  findEgg(species: PetSpecies) {
    if (!isOneOf(PET_SPECIES, species)) return false
    return this.#change((state) => {
      if (!isComplete(state, 'hatchery') || !pay(state, { essence: 1 })) return false
      state.pets.push({ id: nextId(state, 'pet-'), species, stage: 'egg', assignment: 'home' })
      return true
    })
  }

  petCare(id: string) {
    return this.#change((state) => {
      const pet = state.pets.find((entry) => entry.id === id)
      if (!pet || pet.assignment !== 'home' || pet.stage === 'adult' || !pay(state, { essence: 1 })) return false
      pet.stage = pet.stage === 'egg' ? 'juvenile' : 'adult'
      return true
    })
  }

  assignPet(id: string, assignment: PetAssignment) {
    if (!isOneOf(PET_ASSIGNMENTS, assignment)) return false
    return this.#change((state) => {
      const pet = state.pets.find((entry) => entry.id === id)
      if (!pet || pet.stage !== 'adult') return false
      if (
        assignment === 'expedition' &&
        state.pets.some((entry) => entry.id !== id && entry.assignment === 'expedition')
      )
        return false
      pet.assignment = assignment
      return true
    })
  }

  breedPets(firstId: string, secondId: string) {
    if (firstId === secondId) return false
    return this.#change((state) => {
      const parents = state.pets.filter((pet) => pet.id === firstId || pet.id === secondId)
      if (parents.length !== 2 || parents.some((pet) => pet.stage !== 'adult' || pet.assignment !== 'home'))
        return false
      if (parents[0].species !== parents[1].species || !pay(state, { essence: 3 })) return false
      state.pets.push({ id: nextId(state, 'pet-'), species: parents[0].species, stage: 'egg', assignment: 'home' })
      return true
    })
  }
}
