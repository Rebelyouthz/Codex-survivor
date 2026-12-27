import type { Breed } from './bestiary.ts'
import type { EnemyKind } from './combat.ts'
import { PINE_STRENGTH } from './timber.ts'

/** What Liv builds with. It grows on the maps, lies in the ground and sits in the pockets of her foes. */
export const GOODS = ['wood', 'stone', 'ore', 'scrap', 'essence', 'goldOre'] as const
export type Good = (typeof GOODS)[number]
const known: ReadonlySet<string> = new Set(GOODS)
export const isGood = (kind: string): kind is Good => known.has(kind)

/** How much a thing takes before it breaks. One is a single bullet. */
export const TOUGH: Record<Good, number> = {
  wood: PINE_STRENGTH,
  stone: 6,
  ore: 7,
  scrap: 5,
  essence: 6,
  goldOre: 11,
}
/** Seconds before the ground of an endless field holds something again. */
export const REGROW = 150

/** The part of the dead that leave their own goods behind instead of scrap. */
export const POCKET = 0.5
/** A swarm leaves little, one of the many a piece or two, a large one an armful. */
export const LOOT_CHANCE = { swarm: 0.05, single: 0.17 }

const breeds: Record<Breed, Good> = {
  ashmaw: 'ore',
  bones: 'stone',
  skeleton: 'ore',
  king: 'goldOre',
  troll: 'stone',
  jotun: 'stone',
  dogman: 'wood',
  werewolf: 'wood',
  wendigo: 'wood',
  rake: 'wood',
  mothman: 'essence',
  mantid: 'essence',
  grey: 'essence',
  hollow: 'wood',
  acolyte: 'essence',
  hexer: 'essence',
  goblin: 'scrap',
  quiet: 'ore',
  reptile: 'ore',
  lizard: 'scrap',
  draconian: 'ore',
  draugr: 'ore',
  visitor: 'essence',
  bockfot: 'goldOre',
  vampire: 'essence', goatman: 'wood', devil: 'ore', ashguard: 'stone',
  rimejaw: 'scrap', frostseer: 'essence', veil: 'scrap', cantor: 'goldOre',
}
const kinds: Record<EnemyKind, Good> = {
  grunt: 'wood',
  shooter: 'ore',
  brute: 'stone',
  ram: 'wood',
  seer: 'essence',
  wing: 'essence',
  boss: 'ore',
}
/** What a body carries: its own trade if it has one, otherwise something of its size. */
export function carries(breed: Breed | undefined, kind: EnemyKind, hunter = false): Good {
  // The Weaver keeps the wood its former Dogman guise carried. Skinwalkers still carry stone.
  if (hunter) return 'stone'
  return breed ? breeds[breed] : kinds[kind]
}

/** One armful, in as few pieces as still look like an armful. */
export const pieces = (amount: number) => Math.min(3, Math.max(1, Math.ceil(amount / 2)))

/** What the recipe ledger can count on even if the expedition ends in defeat. */
export function bankedOnLoss(kind: Good, count: number) {
  return kind === 'essence' || kind === 'goldOre' ? count : Math.floor(count / 2)
}
