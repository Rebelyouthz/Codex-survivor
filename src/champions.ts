import type { ElementId } from './combat.ts'
import type { Grade } from './deal.ts'
import { isCaptain, type Captain } from './captains.ts'

/**
 * What stands out of the crowd in a run: champions with a power of their own, trial stones that
 * ask for something and pay for it, and the war chests both of them leave behind.
 * This file holds the numbers and the choices; the fight itself plays them.
 */
export type TemperId = Captain | 'cinder' | 'rime' | 'storm' | 'blood' | 'stone' | 'gale'
export type Temper = {
  id: TemperId
  /** Prefix for ordinary champions, full name for captains. */
  name: string
  tint: string
  hint: string
  element: ElementId
}
export const TEMPERS: readonly Temper[] = [
  {
    id: 'orsa',
    name: 'Orsa, Ember Vicar',
    tint: '#ffa544',
    hint: 'Leave the centre. Step back between the twin fires.',
    element: 'fire',
  },
  {
    id: 'veyr',
    name: 'Veyr, the Glasswright',
    tint: '#78ecff',
    hint: 'Dodge diagonally. The ice cuts twice.',
    element: 'ice',
  },
  {
    id: 'cinder',
    name: 'Cinderborn',
    tint: '#ff8a42',
    hint: 'The ground bursts around it. Step out of the ring.',
    element: 'fire',
  },
  { id: 'rime', name: 'Rimebound', tint: '#8fdcff', hint: 'Ice walks toward you. Move sideways.', element: 'ice' },
  {
    id: 'storm',
    name: 'Stormcalled',
    tint: '#7f9dff',
    hint: 'It throws a ring of bolts. Slip between them.',
    element: 'electric',
  },
  {
    id: 'blood',
    name: 'Bloodfed',
    tint: '#ff4f68',
    hint: 'It heals when left alone. Keep hitting it.',
    element: 'physical',
  },
  {
    id: 'stone',
    name: 'Stonehide',
    tint: '#d9cba4',
    hint: 'Its hide halves every blow until it cracks.',
    element: 'physical',
  },
  {
    id: 'gale',
    name: 'Windborne',
    tint: '#9ff2cf',
    hint: 'It never slows down. Parry it or strike as it passes.',
    element: 'physical',
  },
]
export const temperOfFoe = (id: TemperId | undefined) => TEMPERS.find((t) => t.id === id)

export const CHAMPION = {
  /** Seconds before the first one, between two, and how far that can drift. */
  first: 58,
  gap: 92,
  spread: 20,
  most: 2,
  /** Times the health of its kind, and never less than this many plain foes. */
  health: 3.6,
  least: 7,
  bulk: 1.36,
  /** Share of its life a Bloodfed champion takes back each second once it has been left alone. */
  mend: 0.035,
  /** Ticks between two uses of its power. */
  pulse: 205,
  /** Ticks from the mark on the ground to the blow. */
  warning: 48,
} as const

/** Which power the next champion brings. The same one never comes twice in a row. */
export function pickTemper(roll: number, last?: TemperId): TemperId {
  const pool = TEMPERS.filter((t) => !isCaptain(t.id) && t.id !== last)
  return pool[Math.min(pool.length - 1, Math.floor(roll * pool.length))]!.id
}

/** Grades a war chest can have, 0 Common to 5 Mythical. Depth and luck push it upwards, a floor holds it there. */
export function chestGrade(roll: number, depth: number, luck = 0, floor = 0) {
  const lift = Math.min(1, depth / 6) + Math.min(1, luck / 20) * 0.3
  const from = [30, 34, 22, 9.5, 3.6, 0.9]
  const to = [6, 22, 32, 23, 12, 5]
  const odds = from.map((w, i) => (i < floor ? 0 : Math.max(0.5, w + (to[i]! - w) * Math.min(1, lift))))
  let left = roll * odds.reduce((a, b) => a + b, 0)
  for (let i = 0; i < odds.length; i++) if ((left -= odds[i]!) < 0) return i
  return 5
}
/** How often a Skinwalker carries a chest. The Bone King always does. */
export const HUNTER_CHEST = 0.25
/** How many of her cards a chest strengthens. */
export const CHEST_GIFTS = [1, 1, 1, 2, 3, 5] as const
/** Minimum haul including cards. Ringbreaker also owes a token and equipment. */
export const minimumGifts = (grade: number, ring: boolean) => Math.min(7, grade + (ring ? 2 : 1))
export const CHEST_COINS = [8, 14, 24, 40, 70, 120] as const
/** Ticks from her hand on the lid to a war chest coming open, and how close she has to be. */
export const CHEST_TICKS = 20
export const CHEST_REACH = 1.6
export const MOST_CHESTS = 5

export type ChestSource = 'ringbreaker' | 'champion' | 'hunter' | 'king' | 'warden' | 'trial'
export type WarChest = {
  x: number
  y: number
  phase: number
  grade: number
  source: ChestSource
  /** A field kill cracks its own seal on landing. Scripted rewards wait for a hand. */
  burst?: boolean
  /** Tick it fell. It is out of reach until it has landed. */
  droppedAt: number
  worked: number
  /** Her hand is on the lid. */
  taken?: boolean
  openedAt: number
  /** It has thrown back those who crowded round it. */
  woken?: boolean
}
/** One thing out of a chest, ready to be shown. It is already hers when this is written. */
export type Gift = {
  id: string
  title: string
  grade: Grade
  from: number
  to: number
  /** The path it took, when the card has one. */
  path?: string
  /** For the hatchery, not for the fight. */
  egg?: boolean
  /** A full pen at reveal. The receipt checks capacity again. */
  eggEssence?: number
  /** A piece of clothing, by its family. For the pack, not for the fight. */
  gear?: string
  /** A part for a weapon. It lies in the pack when she comes home. */
  part?: boolean
  token?: boolean
  gun?: boolean
  /** The card as it was before the chest, so that the page can say what it gives now and what it gave. */
  card?: import('./combat.ts').CardChoice
  quality?: number
  pathId?: string
}
/** Hers after the run too. Everything else out of a chest is for this run only. */
export const keeps = (gift: Gift) => !!(gift.token || gift.gun || gift.egg || gift.gear || gift.part)
export type Haul = { grade: number; source: ChestSource; gifts: Gift[]; coins: number; chest: WarChest }

export type TrialId = 'toll' | 'steel' | 'unscathed' | 'circle' | 'marked' | 'lights' | 'ferry' | 'snare'
  | 'watch' | 'twin' | 'backdraft'
export type TrialRule = { name: string; line: string; seconds: number; goal: number; unit: string }
export const TRIALS: Record<TrialId, TrialRule> = {
  toll: { name: 'Blood Toll', line: 'Defeat 24 enemies in 26 seconds.', seconds: 26, goal: 24, unit: 'defeated' },
  steel: {
    name: 'Steel Only',
    line: 'Defeat 10 enemies with the blade in 30 seconds.',
    seconds: 30,
    goal: 10,
    unit: 'by blade',
  },
  unscathed: { name: 'Unscathed', line: 'Take no damage for 16 seconds.', seconds: 16, goal: 16, unit: 'seconds' },
  circle: {
    name: 'Hold the Circle',
    line: 'Stand in the circle for 13 seconds.',
    seconds: 28,
    goal: 13,
    unit: 'seconds held',
  },
  marked: {
    name: 'The Marked One',
    line: 'Bring down the champion within 45 seconds.',
    seconds: 45,
    goal: 1,
    unit: 'champion',
  },
  lights: { name: 'Eight Lights', line: 'Touch all eight lights in 21 seconds.', seconds: 21, goal: 8, unit: 'lights' },
  ferry: {
    name: 'The Ferryman',
    line: 'Bring 3 lights back to the stone, one at a time.',
    seconds: 30,
    goal: 3,
    unit: 'returned',
  },
  snare: {
    name: 'Deadfall',
    line: 'Kill 2 foes with traps, falling trees or shattered urns.',
    seconds: 40,
    goal: 2,
    unit: 'field kills',
  },
  watch: {
    name: 'Last Watch',
    line: 'Lure 8 foes into the ring and kill them inside it.',
    seconds: 32, goal: 8, unit: 'in the ring',
  },
  twin: {
    name: 'Twin Flames',
    line: 'Hold the two fires in order for 6 seconds each.',
    seconds: 24, goal: 12, unit: 'seconds held',
  },
  backdraft: {
    name: 'Backdraft',
    line: 'Make 2 kills per ring. Move out, in and out again.',
    seconds: 32, goal: 8, unit: 'kills',
  },
}
export const TRIAL_IDS = Object.keys(TRIALS) as TrialId[]
export const ALTAR = {
  /** Seconds Liv stands on the stone to say yes. */
  accept: 54,
  reach: 1.5,
  circle: 3.3,
  inner: 2.4,
  fringe: 4,
  outer: 6.4,
  flame: 2.1,
  /** Ticks a stone rests after a loss, and after a win in Endless. */
  again: 45 * 60,
  renew: 130 * 60,
  /** How much faster foes arrive while a trial runs. */
  haste: 0.62,
} as const
export type Altar = {
  x: number
  y: number
  phase: number
  trial: TrialId
  /** Second brazier reserved when the map is built. */
  beacon?: { x: number; y: number }
  state: 'waiting' | 'running' | 'won'
  worked: number
  readyAt: number
}
export type Light = { x: number; y: number; taken: boolean }
export type Trial = {
  altar: Altar
  id: TrialId
  /** Ticks left. */
  left: number
  progress: number
  goal: number
  lights: Light[]
  carrying?: boolean
  /** Half-ticks of accumulated firelight. A completed brazier stays lit. */
  heat?: number
}
/** The trial a stone asks for. Sectors never repeat one another. */
export function altarTrial(seed: number, phase: number): TrialId {
  // Keep the original three site layouts and the exact sector chosen for
  // Deadfall, whose Storm Stone also changes the obstacle layout.
  const roll = seed >>> 0
  const original = (sector: number) => TRIAL_IDS[(roll + (sector - 1) * 5) % 8]!
  const pick = (Math.imul(roll ^ (roll >>> 16), 0x9e3779b1) >>> 0) % 9
  let replace = 1 + pick % 3
  if (original(replace) === 'snare') replace = 1 + replace % 3
  return phase === replace ? TRIAL_IDS[8 + Math.floor(pick / 3)]! : original(phase)
}

export const outsideFlame = (t: Trial) => t.id === 'backdraft' && Math.floor(t.progress / 2) % 2 === 1
export const secondFlame = (t: Trial) => t.id === 'twin' && t.progress >= TRIALS.twin.goal / 2
export const trialSite = (t: Trial) => secondFlame(t) && t.altar.beacon ? t.altar.beacon : t.altar
export function trialBearing(t: Trial, player: { x:number; y:number }) {
  if (t.id !== 'watch' && t.id !== 'backdraft' && t.id !== 'twin') return
  const site = trialSite(t)
  const reach = t.id === 'watch' ? ALTAR.circle : t.id === 'twin' ? ALTAR.flame :
    outsideFlame(t) ? ALTAR.outer : ALTAR.inner
  // A centre arrow pointing inwards would contradict a move to the outer ring.
  return (player.x - site.x) ** 2 + (player.y - site.y) ** 2 > reach ** 2 ? site : undefined
}
export function trialGuide(t: Trial) {
  if (t.id === 'watch') return t.progress + ' / ' + t.goal + ' · Kill foes inside'
  if (t.id === 'backdraft')
    return t.progress + ' / ' + t.goal + (outsideFlame(t) ? ' · Stand in gold band' : ' · Stand in teal ring')
  if (t.id === 'twin') {
    const target = TRIALS.twin.goal / 2
    const second = secondFlame(t)
    return (second ? 'Fire 2' : 'Fire 1') + ' · Hold ' + Math.floor(t.progress - (second ? target : 0)) + ' / ' + target + ' s'
  }
}

/** Last Watch counts where the enemy falls. Backdraft counts Liv's
 * position at that instant. An entire volley cannot bypass the next move. */
export function riteKill(t: Trial, enemy: { x:number; y:number }, hero: { x:number; y:number }) {
  if (t.progress >= t.goal) return false
  const p = t.id === 'watch' ? enemy : hero
  const range = (p.x - t.altar.x) ** 2 + (p.y - t.altar.y) ** 2
  if (t.id === 'watch') return range <= ALTAR.circle ** 2
  return t.id === 'backdraft' && (outsideFlame(t)
    ? range >= ALTAR.fringe ** 2 && range <= ALTAR.outer ** 2
    : range <= ALTAR.inner ** 2)
}

/** A tick inside adds two units. Leaving drains one, down to the last
 * completed fire. Return true only on the handoff to the second brazier. */
export function kindleTwin(t: Trial, p: { x:number; y:number }) {
  const site = trialSite(t)
  const lit = secondFlame(t)
  const stage = TRIALS.twin.goal * 60
  const inside = (p.x - site.x) ** 2 + (p.y - site.y) ** 2 <= ALTAR.flame ** 2
  t.heat = Math.min(stage * 2, Math.max(lit ? stage : 0, (t.heat ?? 0) + (inside ? 2 : -1)))
  t.progress = t.heat / 120
  return !lit && secondFlame(t)
}

/** A trial won early is worth a better chest. */
export const trialFloor = (left: number, id: TrialId) =>
  id !== 'unscathed' && left > TRIALS[id].seconds * 60 * 0.4 ? 3 : 2

/** Eight lights on a crooked ring round the stone. */
export function layLights(
  x: number,
  y: number,
  radius: number,
  random: () => number,
  count = TRIALS.lights.goal,
  clear?: (x: number, y: number, radius: number) => boolean,
): Light[] {
  const turn = random() * Math.PI * 2
  const lights: Light[] = []
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * Math.PI * 2 + (random() - 0.5) * 0.4
    let r = 4.2 + random() * 3.4
    // Keep the intended spoke where possible. Sweep the ring before moving inward.
    // No rerolls here, so cover cannot change the contents of the next chest.
    for (let j = 0; j < 81; j++) {
      const b = a + (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 0.17
      const u = x + Math.cos(b) * r, v = y + Math.sin(b) * r
      if (Math.hypot(u, v) <= radius - 1.5 && (!clear || clear(u, v, 0.65)) &&
          !lights.some(l => (l.x - u) ** 2 + (l.y - v) ** 2 < 2)) {
        lights.push({ x: u, y: v, taken: false })
        break
      }
      if (j % 12 === 11) r = Math.max(3, r - 0.8)
    }
  }
  return lights
}
