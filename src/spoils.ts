import { siteShrine, type Shrine } from './shrines.ts'
import { MODEL, modelIds, type ModelId } from './makers.ts'
import type { PetSpecies } from './pets.ts'
import type { ItemKind, Rarity } from './progression.ts'
import type { ElementId } from './combat.ts'
import { ALTAR, altarTrial, type Altar } from './champions.ts'

/**
 * What a run holds besides foes: sealed caches, the parts inside them, the golden scarab,
 * and the ground itself. Blooms burst, storm stones leap and warden teeth impale whatever
 * is thrown onto them. Everything is drawn from its own seeded stream, so none of it moves
 * a single roll of the fight.
 */
export type TrapKind = 'bloom' | 'stone' | 'teeth'
export type Trap = {
  kind: TrapKind
  x: number
  y: number
  phase: number
  /** A load-bearing pillar in the chalk tunnels, instead of a Storm Stone. */
  rockfall?: boolean
  /** Tick at which a struck bloom bursts or a falling load lands. */
  litAt: number
  /** Tick at which it can be used again. */
  readyAt: number
  /** Tick of its latest use, for the picture. */
  usedAt: number
}
export type Cache = {
  x: number
  y: number
  phase: number
  grade: number
  /** Ticks her hand has been on it. */
  worked: number
  taken?: boolean
  openedAt: number
}
/** A weapon part found in the field. It is in the bag the moment Liv touches it. */
export type Find = { kind: ItemKind; rarity: Rarity }
export type Egg = { species: PetSpecies; grade: number }
export type Spoils = { tokens?: number; couplings: number; coins: number; finds: Find[]; eggs?: Egg[] }

/** Parts for weapons that can lie in the field, by the names they carry at the workbench. */
const standardParts = {
  wrap: 'Grip Wrap',
  magazine: 'Extended Magazine',
  optic: 'Reflex Sight',
  edge: 'Rune Edge',
  barrel: 'Precision Barrel',
  guard: 'Guard Plate',
  muzzle: 'Echo Silencer',
  sheath: 'Wind Sheath',
} as const satisfies Partial<Record<ItemKind, string>>
export const PART_NAMES = {
  ...standardParts,
  ...Object.fromEntries(modelIds.map(id => [id, MODEL[id].label])) as Record<ModelId, string>,
}
const baseParts = Object.keys(standardParts) as (keyof typeof standardParts)[]
const variants = {
  optic: modelIds.filter(id => MODEL[id].slot === 'sight'),
  magazine: modelIds.filter(id => MODEL[id].slot === 'magazine'),
  barrel: modelIds.filter(id => MODEL[id].slot === 'barrel'),
}
// Subdivide a roll inside its original slot. Unrelated parts keep their exact
// drop intervals and no extra random draw can change the next seeded reward.
export function fieldPart(roll: number): keyof typeof PART_NAMES {
  const position = roll * baseParts.length
  const key = baseParts[Math.floor(position)]
  if (key !== 'optic' && key !== 'barrel' && key !== 'magazine') return key
  const models = variants[key]
  return models[Math.floor((position % 1) * (models.length + 1)) - 1] ?? key
}
export const FIELD_PARTS = Object.keys(PART_NAMES) as (keyof typeof PART_NAMES)[]
/** Rarities a find can have, lined up with the grades of the runes. */
export const FIND_GRADES: readonly Rarity[] = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical']

export const ROCKFALL = { fuse: 42, reach: 2.85, damage: 96, share: 0.9 } as const
export const TRAP = {
  bloom: { radius: 0.5, reach: 3.1, fuse: 24, rest: 48 * 60, damage: 74, share: 0.42 },
  stone: { radius: 0.5, reach: 7, jump: 4.6, links: 7, rest: 13 * 60, damage: 46, share: 0.3 },
  teeth: { radius: 1.3, rest: 45, damage: 90, share: 1.1 },
} as const
/** A foe has to be thrown at least this fast, in metres a second, to be driven onto the teeth. */
export const IMPALE_SPEED = 2.2
/** Ticks from her hand on a cache to the seal giving, unless she strikes it open. */
export const CACHE_TICKS = 16
export const CACHE_REACH = 1.5

/** The scarab keeps out of reach, stays for a while and then leaves for good. */
export const SCARAB = { first: 65, gap: 115, spread: 50, stay: 17, health: 2.6, speed: 5.2, most: 3 } as const

/** What it costs to seat a part in a weapon, in couplings. */
export const COUPLING_COST: Record<Rarity, number> = {
  Common: 1,
  Uncommon: 1,
  Rare: 2,
  Epic: 3,
  Legendary: 4,
  Relic: 4,
  Mythical: 5,
}

export function stream(seed: number) {
  let state = (seed ^ 0x3c6ef372) >>> 0 || 0x1b873593
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 4294967296
  }
}

/** The element a bloom holds: fire in the south, frost on the ice. */
export const bloomElement = (stage: number): ElementId => (stage === 3 ? 'ice' : 'fire')

/** Common to legendary; luck and a deeper sector tilt the scale. */
export function cacheGrade(roll: number, depth: number) {
  const tilt = 0.05 * depth
  return roll > 0.985 - tilt * 0.3
    ? 4
    : roll > 0.92 - tilt * 0.7
      ? 3
      : roll > 0.72 - tilt
        ? 2
        : roll > 0.4 - tilt
          ? 1
          : 0
}

type Spot = { x: number; y: number }
type Keep = Spot & { clear: number }

/**
 * Lay out one sector: two blooms that can set each other off, one more on its own, a storm
 * stone, two beds of teeth and a sealed cache. `clear` says where the scenery leaves room;
 * without it every spot is as good as another.
 */
export function furnish(
  seed: number,
  stage: number,
  phase: number,
  radius: number,
  keep: readonly Keep[],
  clear?: (x: number, y: number, radius: number) => boolean,
  approach?: Spot,
): { traps: Trap[]; cache: Cache; altar: Altar; shrine?: Shrine } {
  const random = stream(seed + phase * 7919)
  const traps: Trap[] = []
  const far = Math.min(25, radius - 4)
  const taken: Keep[] = [{ x: 0, y: 0, clear: 5 }, ...keep]
  const spot = (near: number, wide: number, room: number, around?: Spot, close = 0): Spot => {
    let best: Spot = { x: 0, y: 0 },
      most = -Infinity
    for (let tries = 0; tries < 60; tries++) {
      const a = random() * Math.PI * 2
      const r = around ? close : near + Math.sqrt(random()) * (wide - near)
      const x = (around?.x ?? 0) + Math.cos(a) * r,
        y = (around?.y ?? 0) + Math.sin(a) * r
      // How far it stands clear of the nearest thing it must keep away from.
      let gap = far - Math.hypot(x, y)
      for (const k of taken) if (k !== around) gap = Math.min(gap, Math.hypot(k.x - x, k.y - y) - k.clear - room)
      if (clear && !clear(x, y, room)) gap -= 60
      if (gap > most) {
        most = gap
        best = { x, y }
      }
      if (gap >= 0) break
    }
    return best
  }
  const set = (kind: TrapKind, at: Spot, clear: number) => {
    const trap: Trap = { kind, x: at.x, y: at.y, phase, litAt: 0, readyAt: 0, usedAt: -10000 }
    if (stage === 1 && phase === 2 && kind === 'stone') trap.rockfall = true
    traps.push(trap)
    const kept = { ...at, clear }
    taken.push(kept)
    return kept
  }
  // Keep the side trip visible from the campaign route. Never reserve a slot on
  // the objective itself, at a landing, or across an occupied piece of terrain.
  const beside = (at: Spot | undefined, room: number) => {
    if (!at) return
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4 + seed % 19, r = Math.sqrt(i)
      const x = at.x + Math.cos(a) * r, y = at.y + Math.sin(a) * r
      if (Math.hypot(x, y) > far || taken.some(k => (k.x - x) ** 2 + (k.y - y) ** 2 < (room + k.clear) ** 2))
        continue
      if (!clear || clear(x, y, room)) return { x, y }
    }
  }
  const trial = altarTrial(seed, phase)
  const pair = set('bloom', spot(6.5, 13, 0.6), 1.2)
  set('bloom', spot(0, 0, 0.6, pair, 2.5), 3)
  set('teeth', spot(6, 14, 1.4), 4)
  const stone = set('stone', (trial === 'snare' ? beside(approach, 0.6) : undefined) ?? spot(8, 18, 0.6), 4)
  set('bloom', spot(12, far, 0.6), 3)
  set('teeth', spot(13, far, 1.4), 4)
  const chest = spot(13, far, 0.9)
  const grade = cacheGrade(random(), stage + phase - 2)
  taken.push({ ...chest, clear: 2 })
  // The optional sites come last, preserving the original trap and chest rolls.
  const altar: Altar = {
    ...(beside(trial === 'snare' ? stone : approach, 2.4) ?? spot(8, Math.min(far, 17), 2.4)),
    phase,
    trial,
    state: 'waiting',
    worked: 0,
    readyAt: 0,
  }
  taken.push({ ...altar, clear: 2.8 })
  const shrine = approach && siteShrine(seed, stage, phase, far, approach, taken, clear)
  if (trial === 'twin') {
    if (shrine) taken.push({ ...shrine, clear: 2 })
    altar.beacon = beside(altar, ALTAR.flame + 0.25)
    // Show an attainable objective even if every safe spoke is occupied.
    if (!altar.beacon) altar.trial = 'watch'
  }
  return { traps, cache: { ...chest, phase, grade, worked: 0, openedAt: -1 }, altar, shrine }
}
