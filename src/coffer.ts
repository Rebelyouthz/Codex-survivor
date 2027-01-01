import { normalizeSpin, type Spin } from './reliquary.ts'

/** Five families, recovered from different versions of the same expedition.
 * Negative values are flat trade-offs. Only the positive stat levels up.
 * The first ten stand in pairs; the third of each family comes after them, in the same order. */
export const artifacts = [
  ['Ash compass', 'Ember', 'surge', -6, 9, 0, 0],
  ['Sera’s match', 'Ember', 'firestorm', 0, 0, -12, 9],
  ['Tide glass', 'Tide', 'waterfall', 12, 0, 0, -4],
  ['Drowned bell', 'Tide', 'aura', 0, -4, 30, 0],
  ['Broken gnomon', 'Sky', 'lightning', -8, 0, 0, 11],
  ['Parallax lens', 'Sky', 'apex', 0, 7, -20, 0],
  ['Ivory seal', 'Chalk', 'stone', 17, -5, 0, 0],
  ['White flint', 'Chalk', 'keen', 0, 10, 0, -5],
  ['Needle of Nine', 'Time', 'afterimage', -5, 0, 36, 0],
  ['Echo reel', 'Time', 'rift', 0, -5, 0, 13],
  ['Cinder thread', 'Ember', 'pyre', 0, 6, 0, 4],
  ['Harbour lantern', 'Tide', 'vital', 14, 0, 12, 0],
  ['Copper vane', 'Sky', 'shock', 0, 0, 24, 5],
  ['Quarry tooth', 'Chalk', 'quake', 20, 3, 0, -4],
  ['Tenth minute', 'Time', 'second-look', 0, 5, 16, 0],
  ['Brass Plummet', 'Chalk', 'plummet', 0, 4, 0, 0],
  ['Blank Wristband', 'Tide', 'blank-band', -8, 0, 0, 4],
  ['Nadir’s Needle', 'Time', 'survey-needle', 0, 0, 12, 0],
] as const
export const surveyRelics = {
  plummet: 15,
  band: 16,
  needle: 17,
} as const
export const fieldEffects: Record<number, string> = {
  [surveyRelics.plummet]: 'Guns · Stand still for −30% spread. First step is 25% slower for 0.15 s.',
  [surveyRelics.band]: 'Bank up to 18 excess HP from one health pickup. Absorbs the next hit, then empties.',
  [surveyRelics.needle]:
    'Marks the inscription on both maps. Two guards wake as you approach. The puzzle still seals the door.',
}
/** Which of the five families an artifact belongs to. */
export const familyOf = (id: number) => (id < 10 ? id >> 1 : id < 15 ? id - 10 : id === 15 ? 3 : id === 16 ? 1 : 4)
export const inscriptions = ['+7% damage', '+16 HP', '+0.4 speed', '+10 HP and +4% damage', '+10% attack rate']
/** Three of a family change how Liv fights, not only her numbers. */
export type Attuned = 'ember' | 'tide' | 'sky' | 'chalk' | 'time'
export const attuned: { id: Attuned; name: string; effect: string }[] = [
  { id: 'ember', name: 'Wildfire', effect: 'Every tenth kill bursts into fire around the body.' },
  {
    id: 'tide',
    name: 'Undertow',
    effect: 'Every 14 seconds a wave takes the next blow for you and freezes what stands close.',
  },
  { id: 'sky', name: 'Overcast', effect: 'Every sixteenth weapon hit calls lightning that jumps between three foes.' },
  { id: 'chalk', name: 'Bedrock', effect: 'Below 40% health you take 30% less damage.' },
  {
    id: 'time',
    name: 'Ninth Second',
    effect: 'A perfect dodge readies your dash and gives +25% damage for 3 seconds.',
  },
]
export const artifactGate = 4
/** Profile levels that open the third and the fourth place. */
export const artifactPlaces = [artifactGate, artifactGate, 8, 14] as const
export const placesAt = (level: number) => artifactPlaces.filter((gate) => level >= gate).length
export const grades = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical'] as const
// Alongside the card and optional artifact, each new seal adds another kind of supply.
export function chestSupplies(grade: number) {
  return {
    coins: 3 + grade * 3,
    parts: 1 + Math.floor(grade / 2),
    wire: 2 + grade,
    cores: Number(grade >= 3),
    couplings: Math.max(0, grade - 3),
    stock: {
      scrap: 1 + grade,
      wood: grade,
      essence: Math.floor(grade / 2),
      ore: grade > 2 ? 2 : 0,
      goldOre: Number(grade === 5),
    },
  }
}
export const supplyRoute = [0, 1, 1, 2, 2, 3, 4] as const
export const utcDay = () => Math.floor(Date.now() / 86400000)
// One table drives the dial, the receipt and the transaction. Existing saves
// remember which wheel they spun so an old receipt never promises a new reward.
const oldWheel = ['6 coins','2 scrap','1 key','4 coins','1 token','3 scrap','1 essence','8 coins']
export const wheelPrizes = [
  { icon:'coins',    reward:'coins',    amount:8, name:'coins',         grade:1 },
  { icon:'scrap',    reward:'scrap',    amount:3, name:'scrap',         grade:0 },
  { icon:'ward-key', reward:'keys',     amount:1, name:'Ward key',      grade:2 },
  { icon:'alloy',    reward:'alloy',    amount:1, name:'alloy',         grade:2 },
  { icon:'token',    reward:'tokens',   amount:1, name:'relic token',   grade:3 },
  { icon:'parts',    reward:'parts',    amount:2, name:'parts',         grade:1 },
  { icon:'essence',  reward:'essence',  amount:2, name:'essence',       grade:2 },
  { icon:'chest-common', reward:'chest',amount:1, name:'chest + key',   grade:4 },
] as const
export const wheelArc = 360 / wheelPrizes.length
export function wheelPrizeName(index: number) {
  const prize = wheelPrizes[index]!
  return prize.amount + ' ' + prize.name
}
export function wheelReceipt(spin: NonNullable<Coffer['wheel']>) {
  return spin.edition === 2 ? wheelPrizeName(spin.result) : oldWheel[spin.result]
}
// The cursor is fixed at twelve. Always travel forwards from yesterday's slice.
export function wheelTurn(index: number, previous?: number) {
  const finish = (i: number) => -(i + .5) * wheelArc
  const from = previous === undefined ? 0 : finish(previous)
  return { from, to: finish(index) + 360 * (index <= (previous ?? -1) ? 4 : 5) }
}
export type Coffer = {
  wheel?: {day:number; result:number; edition?: 2}
  day: number
  visits: number
  keys: number
  chests: number[]
  ranks: number[]
  /** The bound artifacts. The first one leads: it lends Liv its power. */
  equipped: number[]
  /** For the Reliquary. */
  tokens: number
  /** Turns since three alike. */
  dark: number
  /** A turn that has been paid for and not yet settled. It outlives a closed window. */
  spin?: Spin
}
/** `welcome` is what a save from before the Reliquary finds in the tray. */
export function normalizeCoffer(raw: Record<string, unknown>, welcome = 0, level = 99): Coffer {
  const n = (v: unknown, cap = 1e9) =>
    typeof v === 'number' && Number.isSafeInteger(v) && v > 0 ? Math.min(cap, v) : 0
  const read = (key: string, i: number, limit: number) => (Array.isArray(raw[key]) ? n(raw[key][i], limit) : 0)
  const ranks = artifacts.map((_, i) => read('ranks', i, 24))
  const equipped = Array.isArray(raw.equipped)
    ? [...new Set(raw.equipped.filter((v) => Number.isInteger(v) && ranks[v] > 0))].slice(0, placesAt(level))
    : []
  const spin = normalizeSpin(raw.spin)
  return {
    ...(raw.wheel && typeof raw.wheel==='object' && 'day' in raw.wheel && 'result' in raw.wheel
      ? {wheel:{day:n(raw.wheel.day),result:n(raw.wheel.result,wheelPrizes.length-1),
          ...('edition' in raw.wheel && raw.wheel.edition === 2 ? { edition: 2 as const } : {})}} : {}),
    day: n(raw.day),
    visits: n(raw.visits),
    keys: n(raw.keys),
    chests: grades.map((_, i) => read('chests', i, 1e9)),
    ranks,
    equipped,
    tokens: raw.tokens === undefined ? welcome : n(raw.tokens),
    dark: n(raw.dark, 9),
    ...(spin && { spin }),
  }
}
/** Preview and commit use the same slot order. An outgoing ID names an
 * exact replacement, so a stale click cannot remove a different piece. */
export function artifactLoadout(box: Coffer, level: number, id: number, outgoing?: number) {
  const capacity = placesAt(level)
  if (!capacity || !Number.isInteger(id) || !box.ranks[id]) return
  const next = box.equipped.slice()
  const slot = next.indexOf(id)
  if (outgoing !== undefined) {
    const replace = next.indexOf(outgoing)
    if (slot !== -1 || replace < 0 || replace >= capacity) return
    next[replace] = id
  } else if (slot >= 0) next.splice(slot, 1)
  else if (next.length < capacity) next.push(id)
  else return
  return next
}

/** An artifact joins the collection, or the one she has grows. */
export function addArtifact(box: Coffer, id: number, grade: number) {
  if (box.ranks[id] === 24) return false
  box.ranks[id] = Math.min(24, Math.max(grade * 4 + 1, box.ranks[id]! + 1))
  return true
}
export const gradeOf = (rank: number) => Math.floor((rank - 1) / 4)
export function artifactStats(id: number, rank: number) {
  const spec = artifacts[id]
  const scaled = (n: number) => (n > 0 ? Math.round(n * (1 + 0.035 * (rank - 1))) : n)
  return [scaled(spec[3]), scaled(spec[4]), scaled(spec[5]), scaled(spec[6])]
}
export function describeArtifact(id: number, rank: number) {
  return artifactStats(id, rank)
    .map((v, i) =>
      !v ? '' : (v > 0 ? '+' : '') + (i === 2 ? v / 100 : v) + [' HP', '% damage', ' speed', '% attack rate'][i],
    )
    .filter(Boolean)
    .join(' · ')
}
const pairBonus: readonly (readonly number[])[] = [
  [0, 7, 0, 0],
  [16, 0, 0, 0],
  [0, 0, 40, 0],
  [10, 4, 0, 0],
  [0, 0, 0, 10],
]
export function attunement(box: Coffer) {
  const stats = [0, 0, 0, 0]
  const counts = [0, 0, 0, 0, 0]
  for (const id of box.equipped) {
    artifactStats(id, box.ranks[id]).forEach((v, i) => (stats[i] += v))
    counts[familyOf(id)]++
  }
  counts.forEach((n, family) => {
    if (n >= 2) pairBonus[family].forEach((v, i) => (stats[i] += v))
  })
  const full = counts.findIndex((n) => n >= 3)
  return {
    health: stats[0],
    damage: stats[1] / 100,
    speed: stats[2] / 100,
    rate: stats[3] / 100,
    counts,
    /** The first family with two or more, or -1. */
    pair: counts.findIndex((n) => n >= 2),
    /** The power of a full family. */
    power: full < 0 ? undefined : attuned[full].id,
  }
}
/**
 * Which artifact a chest holds. Rare chests and better ones bring something new while anything is
 * missing, and Epic ones look first in the family Liv has come furthest with.
 */
export function drawArtifact(box: Coffer, grade: number, roll: number) {
  const missing = artifacts.map((_, id) => id).filter((id) => !box.ranks[id])
  if (grade < 2 || !missing.length) return Math.floor(roll * artifacts.length)
  let pool = missing
  if (grade > 2) {
    const held = (id: number) => box.ranks.filter((rank, other) => rank && familyOf(other) === familyOf(id)).length
    const most = Math.max(...missing.map(held))
    pool = missing.filter((id) => held(id) === most)
  }
  return pool[Math.floor(roll * pool.length)]!
}
export function grantChest(box: Coffer, grade: number) {
  if (!Number.isInteger(grade)||grade<0||grade>=grades.length) throw new RangeError("Invalid chest grade")
  box.keys = Math.min(1e9, box.keys + 1)
  box.chests[grade] = Math.min(1e9, box.chests[grade] + 1)
}
