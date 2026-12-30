import type { ElementId } from './combat.ts'
import type { CallId } from './feats.ts'

/**
 * The companions of the hatchery, out of the folklore of the south of England: what each one does in
 * a fight, what it lends Liv while it is beside her, what it does when she calls on it, and how it grows.
 * Rules only. `companion.ts` fights with them and `petsView.ts` draws them.
 */
export const PET_SPECIES = ['mossling', 'sparkwing', 'grim', 'corbie', 'knucker'] as const
export type PetSpecies = (typeof PET_SPECIES)[number]
export const PET_STAGES = ['egg', 'juvenile', 'adult'] as const
export type PetStage = (typeof PET_STAGES)[number]
export const PET_ASSIGNMENTS = ['home', 'expedition', 'patrol'] as const
export type PetAssignment = (typeof PET_ASSIGNMENTS)[number]

/** What a companion lends her. The numbers are for a common one at level 1. */
export type PetGift = 'luck' | 'rate' | 'damage' | 'evasion' | 'health'
type Species = {
  name: string
  kin: string
  line: string
  tint: string
  element: ElementId
  strike: { name: string; text: string; damage: number; wait: number; reach: number }
  gift: { kind: PetGift; amount: number; name: string }
  call: CallId
  callText: string
  /** What it brings home from a patrol. */
  forage: 'wood' | 'stone' | 'ore' | 'scrap' | 'essence'
}
export const PETS: Record<PetSpecies, Species> = {
  mossling: {
    name: 'Chalkfox',
    kin: 'Out of the white hill',
    line: 'Cut from the same chalk as the old hill figures.',
    tint: '#7df29a',
    element: 'physical',
    strike: { name: 'Pounce', text: 'Leaps on the nearest foe.', damage: 17, wait: 1.35, reach: 5.4 },
    gift: { kind: 'luck', amount: 2, name: 'A nose for it' },
    call: 'foxfire',
    callText: 'Seven ghost foxes race out from Liv and back again.',
    forage: 'wood',
  },
  sparkwing: {
    name: 'Sparkwing',
    kin: 'A moth out of the storm',
    line: 'It drinks lightning the way others drink nectar.',
    tint: '#63e6ff',
    element: 'electric',
    strike: { name: 'Arc', text: 'A bolt that leaps to two more foes.', damage: 9, wait: 1.55, reach: 6.4 },
    gift: { kind: 'rate', amount: 0.04, name: 'Static' },
    call: 'cloudburst',
    callText: 'Lightning falls on the thickest crowds, twelve times.',
    forage: 'scrap',
  },
  grim: {
    name: 'Grim',
    kin: 'The black dog of the lanes',
    line: 'Travellers fear it. It has never once hurt an honest one.',
    tint: '#ff7a3c',
    element: 'fire',
    strike: { name: 'Ember bite', text: 'A heavy bite that sets the foe alight.', damage: 27, wait: 1.95, reach: 5 },
    gift: { kind: 'damage', amount: 0.05, name: 'At your heel' },
    call: 'howl',
    callText: 'Three howls. Every foe in earshot stands frozen with fear and burns.',
    forage: 'ore',
  },
  corbie: {
    name: 'Corbie',
    kin: 'Raven of the hanging tree',
    line: 'It counts. Nobody knows what.',
    tint: '#9cc4ff',
    element: 'physical',
    strike: {
      name: 'Stoop',
      text: 'Dives through the crowd and strikes all in its way.',
      damage: 13,
      wait: 1.5,
      reach: 7.6,
    },
    gift: { kind: 'evasion', amount: 3, name: 'A word of warning' },
    call: 'unkindness',
    callText: 'Nine ravens circle Liv for five seconds and tear at whatever comes near.',
    forage: 'essence',
  },
  knucker: {
    name: 'Knucker',
    kin: 'Water dragon of the Sussex pools',
    line: 'The pool it hatched in has no bottom.',
    tint: '#4fe3e8',
    element: 'ice',
    strike: {
      name: 'Cold breath',
      text: 'Breathes frost over everything in front of it.',
      damage: 8,
      wait: 2.5,
      reach: 5,
    },
    gift: { kind: 'health', amount: 12, name: 'Deep water' },
    call: 'deepwater',
    callText: 'Four springs burst out of the ground under the thickest crowds and hold them in ice.',
    forage: 'stone',
  },
}

/** What a companion is born with, and may hand on to its young. */
export const TRAITS = {
  fierce: { name: 'Fierce', text: '+25% damage' },
  swift: { name: 'Swift', text: 'Attacks 25% more often' },
  keen: { name: 'Keen', text: 'Every fifth attack strikes three times as hard' },
  hunter: { name: 'Giant-killer', text: '+60% damage to champions and bosses' },
  loyal: { name: 'Loyal', text: 'Its call gathers 35% faster' },
  oldsoul: { name: 'Old soul', text: 'What it lends Liv is 40% stronger' },
  forager: { name: 'Forager', text: 'Brings home twice as much from a patrol' },
  guardian: { name: 'Guardian', text: 'Takes a blow for Liv every 30 seconds' },
} as const
export type TraitId = keyof typeof TRAITS
export const TRAIT_IDS = Object.keys(TRAITS) as TraitId[]
export const MOST_TRAITS = 3

/** Rarities by grade: how much stronger it is, and how far it can grow. */
const might = [1, 1.2, 1.45, 1.75, 2.15, 2.7, 3.35]
export const levelCap = (grade: number) => 10 + 5 * grade
/** Experience from one level to the next. */
export const petNeed = (level: number) => Math.round(30 + 14 * level + 1.6 * level * level)
export const ADULT_AT = 4
export const FEED_XP = 60

export const PET_RIG = {
  harness: {
    fang: ['Boarhide', '+22% strike damage · 10% longer rest'],
    reed: ['Reed braid', '20% faster strikes · −8% strike damage'],
  },
  charm: {
    brass: ['Brass bell', '+18% call charge from time and kills'],
    amber: ['Amber', '+20% to the gift you receive'],
  },
} as const
export type PetRig = { -readonly [K in keyof typeof PET_RIG]?: keyof (typeof PET_RIG)[K] }
export const SCHOOLS = ['tracking', 'warding', 'hunting'] as const
export type School = (typeof SCHOOLS)[number]
export type PetBuild = PetRig & {
  form?: import('./nightCalls.ts').CallForm
  school?: School
  species: PetSpecies
  /** 0 to 5, Common to Mythical. */
  grade: number
  level: number
  young?: boolean
  traits: readonly TraitId[]
}
const has = (pet: { traits: readonly TraitId[] }, trait: TraitId) => pet.traits.includes(trait)
export const petMight = (pet: PetBuild) =>
  might[pet.grade]! * (1 + 0.055 * (pet.level - 1)) * (pet.young ? 0.7 : 1) * (has(pet, 'fierce') ? 1.25 : 1)
export const petDamage = (pet: PetBuild) =>
  PETS[pet.species].strike.damage * petMight(pet) * (pet.harness === 'fang' ? 1.22 : pet.harness === 'reed' ? 0.92 : 1)
export const petWait = (pet: PetBuild) =>
  (PETS[pet.species].strike.wait / (has(pet, 'swift') ? 1.25 : 1)) *
  (pet.harness === 'fang' ? 1.1 : pet.harness === 'reed' ? 1 / 1.2 : 1)
/** Seconds before it can be called on again when nothing falls. Kills shorten it. */
export const callHaste = (pet: PetBuild) =>
  (1 + 0.06 * pet.grade) * (has(pet, 'loyal') ? 1.35 : 1) * (pet.charm === 'brass' ? 1.18 : 1)
export function petGift(pet: PetBuild) {
  const { kind, amount } = PETS[pet.species].gift
  const value =
    amount *
    (1 + 0.22 * pet.grade + 0.025 * (pet.level - 1)) *
    (has(pet, 'oldsoul') ? 1.4 : 1) *
    (pet.charm === 'amber' ? 1.2 : 1)
  return { kind, value: pet.young ? value * 0.6 : value }
}
export function giftText(pet: PetBuild) {
  const { kind, value } = petGift(pet)
  if (kind === 'luck') return `+${value.toFixed(1)} luck`
  if (kind === 'rate') return `+${(value * 100).toFixed(1)}% attack rate`
  if (kind === 'damage') return `+${(value * 100).toFixed(1)}% damage`
  if (kind === 'evasion') return `+${value.toFixed(1)} evasion`
  return `+${Math.round(value)} health`
}
/** How large it stands: the young are small, and an old one is a head taller than its kin. */
export const petSize = (pet: { level: number; grade: number; young?: boolean }) =>
  (pet.young ? 0.62 + 0.05 * pet.level : 0.92) + Math.min(0.26, 0.009 * pet.level) + 0.018 * pet.grade

export const trainingRank = (pet: PetBuild) =>
  pet.young || pet.level < 4 ? 0 : pet.level >= 10 ? 3 : pet.level >= 7 ? 2 : 1
export const petReach = (pet: PetBuild) =>
  PETS[pet.species].strike.reach + (pet.school === 'tracking' ? trainingRank(pet) * 0.6 : 0)
export function wardTime(pet: PetBuild) {
  const rank = pet.school === 'warding' ? trainingRank(pet) : 0
  return has(pet, 'guardian') ? 30 - 3 * rank : rank ? 60 - 8 * rank : 0
}
export const huntBonus = (pet: PetBuild) => (pet.school === 'hunting' ? trainingRank(pet) * 12 : 0)
/** What a patrol brings home after a run. */
export function patrolYield(pet: PetBuild) {
  const base = pet.species === 'corbie' ? 0.5 : pet.species === 'mossling' ? 2 : 1.2
  return {
    kind: PETS[pet.species].forage,
    amount: Math.max(
      1,
      Math.round((base + 0.45 * pet.grade + 0.06 * pet.level) * (has(pet, 'forager') ? 2 : 1)) +
        (pet.school === 'tracking' && trainingRank(pet) === 3 ? 1 : 0),
    ),
  }
}

const pick = <T>(list: readonly T[], roll: number) => list[Math.min(list.length - 1, Math.floor(roll * list.length))]!
/** One trait for most, two for the rarest eggs. */
export function rollTraits(grade: number, random: () => number): TraitId[] {
  const traits = [pick(TRAIT_IDS, random())]
  if (random() < 0.08 + 0.16 * grade)
    traits.push(
      pick(
        TRAIT_IDS.filter((t) => t !== traits[0]),
        random(),
      ),
    )
  return traits
}
export const mutationChance = 0.22
export const higherGradeChance = 0.25
/** The young takes one trait from each parent, and once in a while finds one of its own. */
export function inherit(a: readonly TraitId[], b: readonly TraitId[], random: () => number): TraitId[] {
  const traits = new Set<TraitId>()
  if (a.length) traits.add(pick(a, random()))
  const rest = b.filter((t) => !traits.has(t))
  if (rest.length) traits.add(pick(rest, random()))
  if (random() < mutationChance || !traits.size)
    traits.add(
      pick(
        TRAIT_IDS.filter((t) => !traits.has(t)),
        random(),
      ),
    )
  return [...traits].slice(0, MOST_TRAITS)
}
/** A bred egg inherits the rounded-down mean of its parents, and one in four climbs a step above it. */
export const bredGrade = (a: number, b: number, roll: number) =>
  Math.min(might.length - 1, Math.floor((a + b) / 2) + (roll < higherGradeChance ? 1 : 0))
/** The hatchery's own eggs are humble. The good ones lie in war chests. */
export const nestGrade = (roll: number) => (roll < 0.7 ? 0 : roll < 0.94 ? 1 : 2)

export const MOST_PETS = 24
/** An extra field egg finds another hearth. Common is one nest search,
 * Mythical the six essence paid for a spare artifact. No resale of bred eggs. */
export function eggExchange(grade: number, occupied: number) {
  return occupied >= MOST_PETS && Number.isInteger(grade) && grade >= 0 && grade <= 5 ? grade + 1 : 0
}

/** Does a chest hold an egg, and which? The rare chests hold the rare eggs. */
export function chestEgg(grade: number, random: () => number) {
  const roll = random(),
    kind = random(),
    quality = random()
  if (roll > 0.13 + 0.07 * grade) return undefined
  return {
    species: PET_SPECIES[Math.floor(kind * PET_SPECIES.length)]!,
    grade: Math.max(0, Math.min(5, grade - (quality < 0.45 ? 1 : 0) + (quality > 0.93 ? 1 : 0))),
  }
}

/** Enumerate the very same choices as inherit(). A pin replaces the first
 * parent's roll. Repeated traits do not consume a second slot. */
export function broodOdds(a: readonly TraitId[], b: readonly TraitId[], pin?: TraitId) {
  const first: readonly (TraitId | undefined)[] = pin ? [pin] : a.length ? a : [undefined]
  const chance = new Map<TraitId, number>()
  const slots = [0, 0, 0, 0]
  function add(id: TraitId, weight: number) {
    chance.set(id, (chance.get(id) ?? 0) + weight)
  }
  for (const left of first) {
    const choices = b.filter((t) => t !== left)
    const second: readonly (TraitId | undefined)[] = choices.length ? choices : [undefined]
    const weight = 1 / (first.length * second.length)
    for (const right of second) {
      const inherited = Number(!!left) + Number(!!right)
      const extra = inherited ? mutationChance : 1
      slots[inherited] += weight * (1 - extra)
      slots[inherited + 1] += weight * extra
      if (left) add(left, weight)
      if (right) add(right, weight)
      for (const trait of TRAIT_IDS)
        if (trait !== left && trait !== right) add(trait, (weight * extra) / (TRAIT_IDS.length - inherited))
    }
  }
  return { slots, chance: [...chance].sort((a, b) => b[1] - a[1]) }
}
