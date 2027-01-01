import { EXPEDITION_PERKS, type ExpeditionPerk } from './expeditionPerks.ts'
import { OMENS, type Omen } from './omenCards.ts'
import { earnedCards } from './fieldActions.ts'
import { earnedArms, type EarnedArm } from './fieldArms.ts'
import { AUTO_RELICS, type AutoRelic } from './autoRelics.ts'
import { TERRAIN_CARDS, type TerrainId } from './terrainPowers.ts'
import { bodyKey, lineDistance } from './forms.ts'
import type { CardDefinition, ElementId, Enemy, SurvivorPowerId, WeaponId } from './combat.ts'
import type { PathId } from './refinement.ts'

/**
 * The forbidden shelf: manual weapons, automatic attacks and passives that change
 * how Liv fights. None of them can be bought or drawn. Each is won by a deed, and the card joins the
 * deck in the very run where the deed is done.
 *
 * Everything here runs on the fixed tick of the fight. The pools are made once and used again, and
 * nothing below draws from the fight's streams of chance.
 */
export type SealedWeapon = Extract<WeaponId, 'flame' | 'nailer' | 'mortar' | 'lantern' | 'censer'>
export type SealedPower = Extract<SurvivorPowerId, 'ravens' | 'hands' | 'totem' | 'hexes' | 'bell'>
export type SealedPassive = 'cornered' | 'splinters' | 'hourglass' | 'tooth' | 'momentum'
export type SealedCard = SealedWeapon | SealedPower | SealedPassive | AutoRelic | TerrainId | Omen | ExpeditionPerk | EarnedArm | typeof earnedCards[number]['id']

export const SEALED_MANUALS: (CardDefinition & { id: SealedWeapon })[] = [
  {
    id: 'nailer',
    title: 'Coffin Nailer',
    description: 'Fast iron nails that stay in the body. The fifth one drives them all out at once.',
    rarity: 'Uncommon',
    kind: 'manual',
  },
  {
    id: 'flame',
    title: 'Dragon’s Breath',
    description: 'A roaring cone of fire. It burns everything in front of Liv, however many they are.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'mortar',
    title: 'Bog Mortar',
    description: 'Lobs a shell over rocks and heads. It bursts and leaves a pool of poison.',
    rarity: 'Rare',
    kind: 'manual',
  },
  {
    id: 'lantern',
    title: 'Soul Lantern',
    description: 'Lets out two spirits that hunt down the nearest foes on their own.',
    rarity: 'Epic',
    kind: 'manual',
  },
  {
    id: 'censer',
    title: 'Censer Flail',
    description: 'A burning censer on a chain. Two wide sweeps, then a slam that shakes the ground.',
    rarity: 'Epic',
    kind: 'manual',
  },
]
export const SEALED_POWERS: (CardDefinition & { id: SealedPower })[] = [
  {
    id: 'ravens',
    title: 'Raven Flock',
    description: 'Two ravens circle Liv and dive from foe to foe. More join at ranks 3 and 6.',
    rarity: 'Uncommon',
    kind: 'power',
  },
  {
    id: 'hands',
    title: 'Grave Hands',
    description: 'Dead hands break out of the ground, hurt a crowd and hold it still.',
    rarity: 'Rare',
    kind: 'power',
  },
  {
    id: 'totem',
    title: 'Bone Totem',
    description: 'Plants a totem that spits plague at the nearest foe while it stands.',
    rarity: 'Rare',
    kind: 'power',
  },
  {
    id: 'hexes',
    title: 'Hex Trail',
    description: 'Leaves burning signs where Liv walks. They burst under the first foe to step on them.',
    rarity: 'Uncommon',
    kind: 'power',
  },
  {
    id: 'bell',
    title: 'Drowned Bell',
    description: 'A bell tolls. The sound rolls outward and throws foes back. Every third toll is a great one.',
    rarity: 'Epic',
    kind: 'power',
  },
]
export const SEALED_PASSIVES: (CardDefinition & { id: SealedPassive })[] = [
  {
    id: 'cornered',
    title: 'Cornered Beast',
    description: '+1.2% damage per rank for every foe within 3.5 m, up to eight of them.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'splinters',
    title: 'Bone Splinters',
    description: 'Each foe Liv fells throws a splinter at the next one. +5 damage per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'hourglass',
    title: 'Black Hourglass',
    description: 'A dash slows every foe within 5.5 m to a crawl. +0.25 s per rank.',
    rarity: 'Epic',
    kind: 'stat',
  },
  {
    id: 'tooth',
    title: 'Golden Tooth',
    description: '+1% damage for every 25 coins found in this run, up to 4% per rank.',
    rarity: 'Rare',
    kind: 'stat',
  },
  {
    id: 'momentum',
    title: 'Long Road',
    description: 'Keep running. At full stride Liv hits 4.5% harder per rank.',
    rarity: 'Uncommon',
    kind: 'stat',
  },
]
export const WILD_POWERS = [...AUTO_RELICS, ...TERRAIN_CARDS, ...earnedArms]
export const SEALED: readonly (CardDefinition & { id: SealedCard })[] = [
  ...SEALED_MANUALS,
  ...SEALED_POWERS,
  ...WILD_POWERS,
  ...earnedCards,
  ...SEALED_PASSIVES,
  ...OMENS,
  ...EXPEDITION_PERKS,
]
export const SEALED_IDS = SEALED.map((c) => c.id)
export const isSealed = (id: string): id is SealedCard => SEALED_IDS.some((k) => k === id)

/* ---------------------------------------------------------------- deeds */

/** What a run counts towards the deeds. `chain` and `level` keep the best run, the rest add up. */
export const TALLIES = [
  'bullets',
  'cuts',
  'burned',
  'field',
  'dead',
  'trials',
  'flyers',
  'champions',
  'powers',
  'slips',
  'wardens',
  'chain',
  'chests',
  'seconds',
  'coins',
  'level',
] as const
export type TallyId = (typeof TALLIES)[number]
export type Tally = Record<TallyId, number>
export const emptyTally = () => Object.fromEntries(TALLIES.map((id) => [id, 0])) as Tally
const BEST: readonly TallyId[] = ['chain', 'level']
/** Where a count stands when a run is added to what was saved. */
export const reached = (id: TallyId, saved: number, run: number) =>
  BEST.includes(id) ? Math.max(saved, run) : saved + run

export type Deed = { card: SealedCard; count: TallyId; goal: number; text: string }
/** In the order a player meets them: the first few fall within an evening. */
export const DEEDS: readonly Deed[] = [
  { card: 'nailer', count: 'bullets', goal: 150, text: 'Fell 150 foes with guns' },
  { card: 'hexes', count: 'slips', goal: 25, text: 'Slip past 25 blows' },
  { card: 'momentum', count: 'level', goal: 15, text: 'Reach run level 15' },
  { card: 'ravens', count: 'flyers', goal: 80, text: 'Bring down 80 flyers' },
  { card: 'splinters', count: 'chests', goal: 5, text: 'Open 5 war chests' },
  { card: 'flame', count: 'burned', goal: 120, text: 'Burn 120 foes to death' },
  { card: 'cornered', count: 'chain', goal: 80, text: 'Reach a chain of 80' },
  { card: 'mortar', count: 'field', goal: 30, text: 'Let the field itself kill 30 foes' },
  { card: 'hands', count: 'champions', goal: 6, text: 'Defeat 6 champions' },
  { card: 'tooth', count: 'coins', goal: 600, text: 'Find 600 coins in runs' },
  { card: 'lantern', count: 'dead', goal: 80, text: 'Put 80 of the dead back to rest' },
  { card: 'totem', count: 'powers', goal: 500, text: 'Fell 500 foes with automatic powers' },
  { card: 'censer', count: 'trials', goal: 4, text: 'Win 4 trials' },
  { card: 'bell', count: 'wardens', goal: 3, text: 'Defeat 3 Wardens' },
  { card: 'hourglass', count: 'seconds', goal: 3600, text: 'Fight for an hour in all' },
  { card: 'bramble', count: 'field', goal: 12, text: 'Use the terrain to kill 12 foes' },
  { card: 'bonefan', count: 'dead', goal: 35, text: 'Put 35 of the dead back to rest' },
  { card: 'mire', count: 'seconds', goal: 720, text: 'Survive 12 minutes across runs' },
  { card: 'sunwheel', count: 'chain', goal: 55, text: 'Reach a chain of 55' },
  { card: 'geyser', count: 'burned', goal: 75, text: 'Burn 75 foes to death' },
  { card: 'scarab', count: 'chests', goal: 9, text: 'Open 9 war chests' },
  { card: 'frostchain', count: 'champions', goal: 10, text: 'Defeat 10 champions' },
  { card: 'avalanche', count: 'trials', goal: 6, text: 'Win 6 trials' },
  { card: 'sundial', count: 'powers', goal: 900, text: 'Fell 900 foes with automatic powers' },
  { card: 'runeshell', count: 'chests', goal: 3, text: 'Open 3 war chests' },
  { card: 'edgewatch', count: 'flyers', goal: 38, text: 'Bring down 38 flyers' },
  { card: 'wildspark', count: 'bullets', goal: 420, text: 'Fell 420 foes with guns' },
  { card: 'crossbrand', count: 'powers', goal: 200, text: 'Fell 200 foes with automatic powers' },
  { card: 'galeheart', count: 'champions', goal: 11, text: 'Defeat 11 champions' },
  { card: 'magnet-pill', count: 'coins', goal: 300, text: 'Gather 300 coins on expeditions' },
  { card: 'blade-rush', count: 'cuts', goal: 120, text: 'Defeat 120 foes with the katana' },
  { card: 'rapid-fire', count: 'bullets', goal: 260, text: 'Defeat 260 foes with ranged weapons' },
  { card: 'scarlet-thread', count: 'cuts', goal: 75, text: 'Defeat 75 enemies with the katana' },
  { card: 'hollow-heart', count: 'champions', goal: 8, text: 'Defeat 8 champions' },
  { card: 'rimeheart', count: 'dead', goal: 55, text: 'Lay 55 undead to rest' },
  { card: 'drowned-pearl', count: 'field', goal: 18, text: 'Use the terrain to defeat 18 foes' },
  { card: 'witch-oath', count: 'powers', goal: 350, text: 'Defeat 350 enemies with automatic powers' },
  { card: 'heartseed', count: 'seconds', goal: 1200, text: 'Survive 20 minutes across runs' },
  { card: 'fusepot', count: 'chests', goal: 4, text: 'Open 4 war chests' },
  { card: 'stormlash', count: 'chain', goal: 65, text: 'Reach a chain of 65' },
  { card: 'waspnest', count: 'powers', goal: 130, text: 'Fell 130 foes with automatic powers' },
  { card: 'ghostbow', count: 'dead', goal: 100, text: 'Lay 100 undead to rest' },
  { card: 'ramshead', count: 'champions', goal: 13, text: 'Defeat 13 champions' },
  { card: 'skyaxe', count: 'cuts', goal: 320, text: 'Fell 320 foes with the katana' },
  { card: 'dustdevil', count: 'seconds', goal: 1800, text: 'Survive 30 minutes across runs' },
  { card: 'glassharp', count: 'wardens', goal: 4, text: 'Defeat 4 Wardens' },
  { card: 'greenward', count: 'slips', goal: 45, text: 'Slip past 45 blows' },
  { card: 'luckycoin', count: 'coins', goal: 440, text: 'Collect 440 coins during runs' },
  { card: 'ironheart', count: 'champions', goal: 4, text: 'Defeat 4 champions' },
  { card: 'nightglass', count: 'powers', goal: 625, text: 'Fell 625 foes with automatic powers' },
  { card: 'stormheron', count: 'flyers', goal: 115, text: 'Bring down 115 flyers' },
  { card: 'saltspire', count: 'field', goal: 39, text: 'Use the terrain to defeat 39 foes' },
  { card: 'hawkeye', count: 'bullets', goal: 530, text: 'Fell 530 foes with guns' },
  { card: 'prismray', count: 'wardens', goal: 5, text: 'Defeat 5 Wardens' },
]
export const deedFor = (card: string) => DEEDS.find((d) => d.card === card)
/** The deed that came closest without being done, and how far this run carried it. */
export function closestDeed(
  before: Readonly<Partial<Tally>>,
  after: Readonly<Partial<Tally>>,
  owned: (card: string) => boolean,
) {
  let best: { deed: Deed; from: number; to: number } | undefined
  for (const deed of DEEDS) {
    if (owned(deed.card)) continue
    const from = Math.min(deed.goal, before[deed.count] ?? 0)
    const to = Math.min(deed.goal, after[deed.count] ?? 0)
    if (to > from && to < deed.goal && (!best || to / deed.goal > best.to / best.deed.goal)) best = { deed, from, to }
  }
  return best
}

/* ---------------------------------------------------------- automatic powers */

export type Raven = {
  relay?: boolean
  x: number
  y: number
  z: number
  /** Heading in the plane, for the picture. */
  dx: number
  dy: number
  fromX: number
  fromY: number
  fromZ: number
  began: number
  hops: number
  target: number
  generation: number
  state: 'circle' | 'dive' | 'home'
}
export type Grasp = {
  release?: number
  victims?: Set<number>
  x: number
  y: number
  radius: number
  began: number
  until: number
  struck: boolean
}
export type Totem = { pair?: boolean; x: number; y: number; began: number; until: number; next: number; shotAt: number }
export type Hex = { x: number; y: number; began: number; until: number }
export type Pool = { x: number; y: number; radius: number; began: number; until: number; damage: number; next: number }
export type Splinter = {
  x: number
  y: number
  dx: number
  dy: number
  until: number
  damage: number
  last: number
}
export const FLOCK = 7
export const DIVE = 15
export const HOME = 20
/** Ticks from the first crack in the ground until the hands close. */
export const GRASP = 14
export const HEX_ARM = 20
export const TOLL_SPEED = 13
const TAU = Math.PI * 2

/** What the fight lends the shelf. */
export interface Ground {
  form?(id: SurvivorPowerId | 'mortar'): boolean
  readonly live: boolean
  readonly tick: number
  readonly area: number
  readonly player: { x: number; y: number }
  readonly foes: readonly Enemy[]
  path(id: string, path: PathId): number
  /** Whether something this wide can stand here. */
  free(x: number, y: number, radius: number): boolean
  tuned(id: SurvivorPowerId, slot: number): boolean
  fused(id: string): boolean
  strike(foe: Enemy, damage: number, id: SurvivorPowerId | 'shock', element: ElementId, dx: number, dy: number): void
  sign(
    id: SurvivorPowerId,
    x: number,
    y: number,
    radius: number,
    dx: number,
    dy: number,
    element: ElementId,
    cast: boolean,
    halfWidth?: number,
  ): void
}

export class Arsenal {
  readonly ravens: Raven[] = Array.from({ length: FLOCK }, () => ({
    x: 0,
    y: 0,
    z: 2,
    dx: 1,
    dy: 0,
    fromX: 0,
    fromY: 0,
    fromZ: 2,
    began: 0,
    hops: 0,
    target: -1,
    generation: -1,
    state: 'circle' as const,
  }))
  flock = 0
  readonly grasps: Grasp[] = Array.from({ length: 4 }, () => ({
    x: 0,
    y: 0,
    radius: 0,
    began: 0,
    until: 0,
    struck: true,
  }))
  readonly totems: Totem[] = Array.from({ length: 2 }, () => ({ x: 0, y: 0, began: 0, until: 0, next: 0, shotAt: -99 }))
  readonly hexes: Hex[] = Array.from({ length: 14 }, () => ({ x: 0, y: 0, began: 0, until: 0 }))
  readonly pools: Pool[] = Array.from({ length: 8 }, () => ({
    x: 0,
    y: 0,
    radius: 0,
    began: 0,
    until: 0,
    damage: 0,
    next: 0,
  }))
  readonly splinters: Splinter[] = Array.from({ length: 32 }, () => ({
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    until: 0,
    damage: 0,
    last: -1,
  }))
  /** The last toll: where it began, how far it goes and how hard it is. */
  readonly toll = { x: 0, y: 0, began: -999, radius: 0, damage: 0, great: false, echo: false }
  private readonly lastSoak = new Map<number, number>()
  private tolls = 0
  private lastHexX = Infinity
  private lastHexY = 0
  private nextSplinter = 0

  /** New ground: nothing planted in the last sector follows her down the stairs. */
  clear() {
    for (const set of [this.grasps, this.totems, this.hexes, this.pools, this.splinters])
      for (const one of set) one.until = 0
    for (const raven of this.ravens) raven.state = 'circle'
    this.toll.began = -999
    this.lastHexX = Infinity
  }

  private nearest(ground: Ground, x: number, y: number, reach: number, skip: (foe: Enemy) => boolean) {
    let best: Enemy | undefined
    let far = reach * reach
    for (const foe of ground.foes) {
      if (!foe.active || skip(foe)) continue
      const d = (foe.x - x) ** 2 + (foe.y - y) ** 2
      if (d < far) {
        far = d
        best = foe
      }
    }
    return best
  }

  /** Send a power off. Returns the ticks until it may go again, or nothing if it found no use for itself. */
  cast(id: SealedPower, level: number, rank: number, ground: Ground): number | undefined {
    const { player, tick } = ground
    const strong = ground.tuned(id, 1) ? 1.16 : 1
    if (id === 'ravens') {
      this.flock = Math.min(
        FLOCK,
        2 +
          Number(rank >= 3) +
          Number(rank >= 6) +
          ground.path(id, 'signature') +
          Number(ground.tuned(id, 0)) +
          Number(ground.fused(id)),
      )
      const mark = ground.form?.(id)
        ? this.nearest(ground, player.x, player.y, 10, (e) => e.kind !== 'shooter' && e.kind !== 'seer')
        : undefined
      let sent = 0
      for (let i = 0; i < this.flock; i++) {
        const raven = this.ravens[i]!
        if (raven.state === 'dive') continue
        const foe = (i < 2 && mark) || this.nearest(ground, player.x, player.y, 10, (e) => this.hunted(e, i))
        if (!foe) break
        raven.hops = 1 + Math.floor(level / 2) + 2 * ground.path(id, 'technique')
        this.dive(raven, foe, tick)
        raven.relay = !!mark && i === 1
        sent++
      }
      if (!sent) return
      ground.sign(id, player.x, player.y, 1.6, 0, 0, 'physical', true)
      return 150 - 8 * level
    }
    if (id === 'hands') {
      // The thickest part of the crowd, looked for among the nearest dozen.
      let best: Enemy | undefined
      let most = 0
      let looked = 0
      for (const foe of ground.foes) {
        if (!foe.active || foe.z > 0.6 || (foe.x - player.x) ** 2 + (foe.y - player.y) ** 2 > 90) continue
        let near = 0
        for (const other of ground.foes) if (other.active && (other.x - foe.x) ** 2 + (other.y - foe.y) ** 2 < 5) near++
        if (near > most) {
          most = near
          best = foe
        }
        if (++looked > 11) break
      }
      const spot = this.grasps.find((g) => tick >= g.until)
      if (!best || !spot) return
      spot.x = best.x
      spot.y = best.y
      spot.radius =
        (1.9 + 0.16 * level + 0.45 * ground.path(id, 'signature') + (ground.tuned(id, 0) ? 0.4 : 0)) * ground.area
      spot.began = tick
      spot.until = tick + 96
      spot.struck = false
      spot.release = undefined
      spot.victims = ground.form?.('hands') ? new Set() : undefined
      ground.sign(id, spot.x, spot.y, spot.radius, 0, 0, 'physical', true)
      return 250 - 15 * level
    }
    if (id === 'totem') {
      const spot = this.totems.find((t) => tick >= t.until)
      const foe = this.nearest(ground, player.x, player.y, 12, () => false)
      if (!spot || !foe) return
      // An arm's length ahead of her, towards what it is about to spit at.
      const far = Math.hypot(foe.x - player.x, foe.y - player.y) || 1
      const step = Math.min(1.7, far * 0.5) / far
      const x = player.x + (foe.x - player.x) * step,
        y = player.y + (foe.y - player.y) * step
      const room = ground.free(x, y, 0.4)
      spot.x = room ? x : player.x
      spot.y = room ? y : player.y
      spot.began = tick
      spot.pair = false
      const other = this.totems.find((t) => t !== spot && tick >= t.until)
      if (other && ground.form?.('totem')) {
        const u = ((foe.y - player.y) * 1.6) / far,
          v = ((player.x - foe.x) * 1.6) / far
        if (ground.free(x + u, y + v, 0.4) && ground.free(x - u, y - v, 0.4)) {
          spot.x = x + u
          spot.y = y + v
          spot.pair = true
          Object.assign(other, {
            pair: true,
            x: x - u,
            y: y - v,
            began: tick,
            next: Infinity,
            shotAt: -99,
            until: tick + 390 + (ground.tuned(id, 0) ? 120 : 0),
          })
          ground.sign(id, other.x, other.y, 1.3, 0, 0, 'poison', true)
        }
      }
      spot.next = tick + 26
      spot.shotAt = -99
      spot.until = tick + 390 + (ground.tuned(id, 0) ? 120 : 0)
      ground.sign(id, spot.x, spot.y, 1.3, 0, 0, 'poison', true)
      return 500 - 22 * level
    }
    if (id === 'hexes') {
      if ((player.x - this.lastHexX) ** 2 + (player.y - this.lastHexY) ** 2 < 1.5) return
      const most = Math.min(this.hexes.length, 4 + Math.floor(level) + 2 * ground.path(id, 'signature'))
      let spot = this.hexes.slice(0, most).find((h) => tick >= h.until)
      // All in use: the oldest gives way.
      if (!spot) for (let i = 0; i < most; i++) if (!spot || this.hexes[i]!.began < spot.began) spot = this.hexes[i]
      spot!.x = this.lastHexX = player.x
      spot!.y = this.lastHexY = player.y
      spot!.began = tick
      spot!.until = tick + 660
      return 62 - 4 * level
    }
    const { toll } = this
    this.tolls++
    toll.great = this.tolls % (ground.path(id, 'technique') ? 2 : 3) === 0
    toll.echo = toll.great && !!ground.form?.('bell')
    toll.x = player.x
    toll.y = player.y
    toll.began = tick
    toll.radius =
      (4.9 +
        0.35 * level +
        0.9 * ground.path(id, 'signature') +
        (ground.tuned(id, 0) ? 1 : 0) +
        (toll.great ? 1.4 : 0)) *
      ground.area
    toll.damage = (14 + 4.3 * level) * strong * (toll.great ? 1.8 : 1) * (ground.fused(id) ? 1.2 : 1)
    ground.sign(id, toll.x, toll.y, toll.radius, toll.great ? 1 : 0, 0, 'physical', true)
    return 262 - 15 * level
  }

  private hunted(foe: Enemy, mine: number) {
    for (let i = 0; i < this.flock; i++)
      if (i !== mine && this.ravens[i]!.state === 'dive' && this.ravens[i]!.target === foe.id) return true
    return false
  }
  private dive(raven: Raven, foe: Enemy, tick: number) {
    raven.state = 'dive'
    raven.relay = false
    raven.target = foe.id
    raven.generation = foe.generation
    raven.fromX = raven.x
    raven.fromY = raven.y
    raven.fromZ = raven.z
    raven.began = tick
  }

  private readonly armed: Hex[] = []
  triangle(tick: number) {
    this.armed.length = 0
    for (const h of this.hexes) if (tick < h.until && tick - h.began >= HEX_ARM) this.armed.push(h)
    this.armed.sort((a, b) => a.began - b.began)
    if (this.armed.length > 3) this.armed.length = 3
    return this.armed
  }

  /** One tick for everything that is out. `levels` gives the weight of each power. */
  step(levels: (id: SealedPower) => number, enemies: readonly Enemy[], ground: Ground) {
    const { tick } = ground
    if (this.flock) this.fly(levels('ravens'), enemies, ground)
    for (const grasp of this.grasps) {
      if (tick >= grasp.until) continue
      const age = tick - grasp.began
      if (grasp.release === tick && grasp.victims?.size) {
        const next = this.nearest(
          ground,
          grasp.x,
          grasp.y,
          grasp.radius + 3,
          (e) => e.z > 0.6 || e.kind === 'boss' || e.breed === 'king' || grasp.victims!.has(bodyKey(e)),
        )
        if (next) {
          next.held = Math.max(next.held, (tick - grasp.began - GRASP) / 120)
          ground.sign('hands', next.x, next.y, 1, 0, 0, 'physical', false)
        }
      }
      if (age >= GRASP && !grasp.struck) {
        grasp.struck = true
        const level = levels('hands')
        const damage = (15 + 4.6 * level) * (ground.tuned('hands', 1) ? 1.16 : 1)
        const hold = 0.75 + 0.1 * level + 0.5 * ground.path('hands', 'technique') + 0.5 * Number(ground.fused('hands'))
        if (grasp.victims) {
          grasp.release = tick + Math.ceil(60 * hold)
          grasp.until = Math.max(grasp.until, grasp.release + 1)
        }
        ground.sign('hands', grasp.x, grasp.y, grasp.radius, 0, 0, 'physical', false)
        for (let i = ground.foes.length - 1; i >= 0; i--) {
          const foe = ground.foes[i]
          if (!foe || foe.z > 0.9) continue
          const dx = foe.x - grasp.x,
            dy = foe.y - grasp.y,
            d = Math.hypot(dx, dy)
          if (d > grasp.radius + foe.radius) continue
          if (foe.kind !== 'boss' && foe.breed !== 'king') {
            foe.held = Math.max(foe.held, hold)
            grasp.victims?.add(bodyKey(foe))
          }
          if (ground.path('hands', 'echo') && foe.kind !== 'boss') {
            foe.knockX -= dx * 3.4
            foe.knockY -= dy * 3.4
          }
          ground.strike(foe, damage, 'hands', 'physical', dx / (d || 1), dy / (d || 1))
        }
      }
    }
    for (const totem of this.totems) {
      if (tick > totem.until || !totem.until) continue
      const level = levels('totem')
      const paired = totem.pair ? this.totems.find((t) => t !== totem && t.pair && t.until === totem.until) : undefined
      if (paired && totem === this.totems[0]) {
        for (const e of ground.foes)
          if (lineDistance(e.x, e.y, paired.x, paired.y, totem.x, totem.y) < e.radius + 0.12) e.bridgeUntil = tick + 6
      }
      if (tick === totem.until) {
        if (!ground.path('totem', 'echo')) continue
        // Its last breath takes whoever stands near.
        ground.sign('totem', totem.x, totem.y, 2.6 * ground.area, 0, 0, 'poison', true)
        this.around(
          ground,
          totem.x,
          totem.y,
          2.6 * ground.area,
          (28 + 9 * level) * (paired ? 0.5 : 1),
          'totem',
          'poison',
          4,
        )
        continue
      }
      if (tick < totem.next) continue
      const volley = 1 + ground.path('totem', 'signature')
      const might = (11 + 3.3 * level) * (ground.tuned('totem', 1) ? 1.16 : 1) * (ground.fused('totem') ? 1.25 : 1)
      let first: Enemy | undefined
      for (let i = 0; i < volley; i++) {
        const foe = this.nearest(ground, totem.x, totem.y, 8 * Math.sqrt(ground.area), (e) => e === first)
        if (!foe) break
        first ??= foe
        const dx = foe.x - totem.x,
          dy = foe.y - totem.y,
          d = Math.hypot(dx, dy) || 1
        ground.sign('totem', totem.x, totem.y, d, dx / d, dy / d, 'poison', false)
        ground.strike(foe, might, 'totem', 'poison', dx / d, dy / d)
        totem.shotAt = tick
      }
      totem.next = tick + (first ? Math.round((40 - 2.6 * level) * (ground.path('totem', 'technique') ? 0.75 : 1)) : 8)
      if (paired && first) {
        paired.next = totem.next
        totem.next = Infinity
      }
    }
    const triad = ground.form?.('hexes') ? this.triangle(tick) : undefined
    if (triad?.length === 3) {
      const cross = (a: Hex, b: Hex, p: { x: number; y: number }) =>
        (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
      const [a, b, c] = triad as [Hex, Hex, Hex]
      const area = cross(a, b, c)
      const trigger = ground.foes.find(
        (e) =>
          e.z < 0.9 &&
          (triad.some((h) => Math.hypot(h.x - e.x, h.y - e.y) < 0.95) ||
            (Math.abs(area) > 0.2 &&
              cross(a, b, e) * area >= 0 &&
              cross(b, c, e) * area >= 0 &&
              cross(c, a, e) * area >= 0)),
      )
      if (trigger) {
        for (const h of triad) {
          h.until = 0
          ground.sign('hexes', h.x, h.y, 0.6, 0, 0, 'fire', false)
        }
        this.burst({ x: trigger.x, y: trigger.y, until: 0, began: tick }, levels('hexes'), 2, ground)
      }
    }
    for (const hex of this.hexes) {
      if (triad?.length === 3 && triad.includes(hex)) continue
      if (tick >= hex.until || tick - hex.began < HEX_ARM || (tick + hex.began) % 2) continue
      if (this.nearest(ground, hex.x, hex.y, 0.95, (e) => e.z > 0.9)) this.burst(hex, levels('hexes'), 1, ground)
    }
    const { toll } = this
    const run = (tick - toll.began) / 60
    const back = toll.echo && run * TOLL_SPEED > toll.radius
    const reach = back ? 2 * toll.radius - run * TOLL_SPEED : run * TOLL_SPEED
    if (toll.radius && reach >= -TOLL_SPEED / 60 && reach - TOLL_SPEED / 60 < toll.radius) {
      const before = back ? Math.max(0, reach) : reach - TOLL_SPEED / 60
      const now = Math.min(toll.radius, back ? reach + TOLL_SPEED / 60 : reach)
      for (let i = ground.foes.length - 1; i >= 0; i--) {
        const foe = ground.foes[i]
        if (!foe) continue
        const dx = foe.x - toll.x,
          dy = foe.y - toll.y,
          d = Math.hypot(dx, dy)
        if (d < before || d >= now) continue
        const push = (toll.great ? 8.5 : 5) * (foe.kind === 'boss' ? 0.1 : foe.kind === 'brute' ? 0.5 : 1)
        foe.knockX += (dx / (d || 1)) * push
        foe.knockY += (dy / (d || 1)) * push
        if (ground.path('bell', 'echo')) foe.rung = tick + 180
        ground.strike(
          foe,
          toll.damage * (back ? 0.45 : toll.echo ? 0.7 : 1),
          'bell',
          'physical',
          dx / (d || 1),
          dy / (d || 1),
        )
      }
    }
    for (const pool of this.pools) {
      if (tick >= pool.until || tick < pool.next) continue
      pool.next = tick + 21
      for (let i = ground.foes.length - 1; i >= 0; i--) {
        const foe = ground.foes[i]
        if (!foe || foe.z > 0.5 || (foe.x - pool.x) ** 2 + (foe.y - pool.y) ** 2 > (pool.radius + foe.radius) ** 2)
          continue
        if (ground.form?.('mortar')) {
          if ((this.lastSoak.get(foe.id) ?? -99) + 21 > tick) continue
          this.lastSoak.set(foe.id, tick)
        }
        this.soak(foe, pool.damage)
      }
    }
    this.scatter(ground)
  }
  /** Set by the fight: what a pool of bog water does to the feet in it. */
  soak: (foe: Enemy, damage: number) => void = () => {}
  /** Set by the fight: a splinter goes in. */
  prick: (foe: Enemy, damage: number, dx: number, dy: number) => void = () => {}

  private around(
    ground: Ground,
    x: number,
    y: number,
    radius: number,
    damage: number,
    id: SealedPower,
    element: ElementId,
    push: number,
  ) {
    for (let i = ground.foes.length - 1; i >= 0; i--) {
      const foe = ground.foes[i]
      if (!foe) continue
      const dx = foe.x - x,
        dy = foe.y - y,
        d = Math.hypot(dx, dy)
      if (d > radius + foe.radius) continue
      const share = foe.kind === 'boss' ? 0.1 : 1
      foe.knockX += (dx / (d || 1)) * push * share
      foe.knockY += (dy / (d || 1)) * push * share
      ground.strike(foe, damage, id, element, dx / (d || 1), dy / (d || 1))
    }
  }

  private burst(hex: Hex, level: number, share: number, ground: Ground) {
    hex.until = 0
    const radius =
      (1.6 +
        0.4 * ground.path('hexes', 'technique') +
        (ground.tuned('hexes', 0) ? 0.3 : 0) +
        0.4 * Number(ground.fused('hexes'))) *
      ground.area
    ground.sign('hexes', hex.x, hex.y, radius, 0, 0, 'fire', false)
    const damage = (18 + 5.4 * level) * share * (ground.tuned('hexes', 1) ? 1.16 : 1)
    this.around(ground, hex.x, hex.y, radius, damage, 'hexes', 'fire', 3.2)
    if (!ground.path('hexes', 'echo')) return
    // One sets off the next. Each is spent before it bursts, so the chain always ends.
    for (const next of this.hexes)
      if (ground.tick < next.until && (next.x - hex.x) ** 2 + (next.y - hex.y) ** 2 < 6.5)
        this.burst(next, level, 1.3, ground)
  }

  private fly(level: number, enemies: readonly Enemy[], ground: Ground) {
    const { tick, player } = ground
    for (let i = 0; i < this.flock; i++) {
      const raven = this.ravens[i]!
      const turn = tick * 0.034 + (i * TAU) / this.flock
      const homeX = player.x + Math.cos(turn) * 1.7,
        homeY = player.y + Math.sin(turn) * 1.7,
        homeZ = 2.15 + 0.16 * Math.sin(tick * 0.05 + i * 2)
      let { x, y } = raven
      if (raven.state === 'dive') {
        const foe = enemies[raven.target]
        const alive = foe?.active && foe.generation === raven.generation
        const p = Math.min(1, (tick - raven.began) / DIVE)
        if (!alive) this.leave(raven, ground, i)
        else {
          const ease = p * p * (3 - 2 * p)
          x = raven.fromX + (foe.x - raven.fromX) * ease
          y = raven.fromY + (foe.y - raven.fromY) * ease
          if (raven.relay) {
            const u = foe.x - player.x,
              v = foe.y - player.y,
              d = Math.hypot(u, v) || 1
            const swing = Math.sin(p * Math.PI) * 2
            x += ((u * p * 2 - v) * swing) / d
            y += ((v * p * 2 + u) * swing) / d
          }
          raven.z =
            raven.fromZ + (foe.z + 0.95 - raven.fromZ) * p * p + 0.5 * Math.sin(p * Math.PI) * Number(raven.fromZ < 1.5)
          if (p === 1) {
            const d = Math.hypot(raven.dx, raven.dy) || 1
            const damage = (12 + 3.5 * level) * (ground.tuned('ravens', 1) ? 1.16 : 1)
            ground.sign('ravens', foe.x, foe.y, 0.8, raven.dx / d, raven.dy / d, 'physical', false)
            ground.strike(foe, damage * (raven.relay ? 1.2 : 1), 'ravens', 'physical', raven.dx / d, raven.dy / d)
            this.leave(raven, ground, i, foe)
          }
        }
      } else if (raven.state === 'home') {
        const p = Math.min(1, (tick - raven.began) / HOME)
        const ease = p * p * (3 - 2 * p)
        x = raven.fromX + (homeX - raven.fromX) * ease
        y = raven.fromY + (homeY - raven.fromY) * ease
        raven.z = raven.fromZ + (homeZ - raven.fromZ) * ease
        if (p === 1) raven.state = 'circle'
      } else {
        x = homeX
        y = homeY
        raven.z = homeZ
      }
      if (Math.abs(x - raven.x) + Math.abs(y - raven.y) > 0.004) {
        raven.dx = x - raven.x
        raven.dy = y - raven.y
      }
      raven.x = x
      raven.y = y
    }
  }
  /** On to the next one, or back to her. */
  private leave(raven: Raven, ground: Ground, mine: number, from?: Enemy) {
    const next =
      raven.hops-- > 0
        ? this.nearest(ground, raven.x, raven.y, 5.5, (e) => e === from || this.hunted(e, mine))
        : undefined
    if (next) return this.dive(raven, next, ground.tick)
    raven.state = 'home'
    raven.target = -1
    raven.fromX = raven.x
    raven.fromY = raven.y
    raven.fromZ = raven.z
    raven.began = ground.tick
  }

  pour(x: number, y: number, radius: number, damage: number, ticks: number, tick: number) {
    let spot = this.pools[0]!
    for (const pool of this.pools) if (pool.until < spot.until) spot = pool
    spot.x = x
    spot.y = y
    spot.radius = radius
    spot.damage = damage
    spot.began = tick
    spot.next = tick + 12
    spot.until = tick + ticks
  }

  /** A foe falls and a piece of it flies at the nearest one left. */
  splinter(x: number, y: number, from: number, damage: number, ground: Ground) {
    const extra = ground.path('splinters', 'p2')
    const foe = this.nearest(ground, x, y, 5.2 + extra, (e) => e.id === from)
    if (!foe) return
    const one = this.splinters[(this.nextSplinter = (this.nextSplinter + 1) % this.splinters.length)]!
    const d = Math.hypot(foe.x - x, foe.y - y) || 1
    one.x = x
    one.y = y
    one.dx = (foe.x - x) / d
    one.dy = (foe.y - y) / d
    one.damage = damage
    one.last = from
    one.until = ground.tick + 21 + 4 * extra
  }
  private scatter(ground: Ground) {
    const stride = 17 / 60 * (1 + 0.25 * ground.path('splinters', 'p3'))
    const radius = 0.62 + 0.12 * ground.path('splinters', 'p4')
    for (const one of this.splinters) {
      if (ground.tick >= one.until) continue
      one.x += one.dx * stride
      one.y += one.dy * stride
      const foe = this.nearest(ground, one.x, one.y, radius, (e) => e.id === one.last)
      if (!foe) continue
      one.until = 0
      const bonus = foe.kind === 'brute' || foe.kind === 'boss' ? 0.3 * ground.path('splinters', 'p5') : 0
      this.prick(foe, one.damage * (1 + bonus), one.dx, one.dy)
    }
  }
}
