import { artifacts, familyOf, type Coffer } from './coffer.ts'

/**
 * The Reliquary: an old machine with three wheels and an artifact on every face. One token turns it once.
 * Every turn pays. She keeps one of the three she sees, and two or three alike raise its grade.
 * Once in a turn she may give a single wheel another push.
 */
export type Spin = {
  /** The artifact each wheel stopped at. */
  reels: [number, number, number]
  /** The grade before anything alike raises it. */
  grade: number
  pushed: boolean
}
/** Chance of each grade, Common to Mythical, in percent. */
export const SPIN_ODDS: readonly number[] = [40, 30, 18, 8.5, 3, 0.5]
export const TRIPLE_ODDS = 0.06
export const PAIR_ODDS = 0.34
/** After this many turns without three alike, the next one is certain. */
export const LAMPS = 10
/** How often a pushed wheel stops where she needs it: at a third alike, or at one of two different ones. */
export const PUSH_THIRD = 0.2
export const PUSH_PAIR = 0.35
/** Endless pays a token for every milestone from here on. */
export const TOKEN_MINUTE = 4

export const spinGrade = (roll: number) => {
  let rest = roll * 100
  for (const [grade, odds] of SPIN_ODDS.entries()) if ((rest -= odds) < 0) return grade
  return 0
}
/** Another artifact than the ones named, more often than not one she still misses. */
function another(box: Coffer, not: readonly number[], random: () => number) {
  const all = artifacts.map((_, id) => id).filter((id) => !not.includes(id))
  const missing = all.filter((id) => !box.ranks[id])
  const pool = missing.length && random() < 0.6 ? missing : all
  return pool[Math.floor(random() * pool.length)]!
}
export function rollSpin(box: Coffer, random: () => number): Spin {
  const grade = spinGrade(random())
  const first = another(box, [], random)
  const luck = box.dark >= LAMPS - 1 ? 0 : random()
  if (luck < TRIPLE_ODDS) return { reels: [first, first, first], grade, pushed: false }
  const second = another(box, [first], random)
  if (luck < TRIPLE_ODDS + PAIR_ODDS) {
    const reels: Spin['reels'] = [first, first, first]
    reels[Math.floor(random() * 3)] = second
    return { reels, grade, pushed: false }
  }
  return { reels: [first, second, another(box, [first, second], random)], grade, pushed: false }
}
/** How many wheels show the same as this one, itself included. */
export const alike = (spin: Spin, reel: number) => spin.reels.filter((id) => id === spin.reels[reel]).length
export const best = (spin: Spin) => Math.max(alike(spin, 0), alike(spin, 1), alike(spin, 2))
/** What she gets if she keeps this wheel. */
export const prizeGrade = (spin: Spin, reel: number) => Math.min(5, spin.grade + alike(spin, reel) - 1)

export function pushWheel(box: Coffer, spin: Spin, reel: number, random: () => number): Spin {
  const others = spin.reels.filter((_, i) => i !== reel)
  const pair = others[0] === others[1]
  const helped = random() < (pair ? PUSH_THIRD : PUSH_PAIR)
  const reels = [...spin.reels] as Spin['reels']
  reels[reel] = helped ? others[random() < 0.5 ? 0 : 1]! : another(box, [...others, spin.reels[reel]!], random)
  return { ...spin, reels, pushed: true }
}
export function normalizeSpin(raw: unknown): Spin | undefined {
  const spin = raw as Partial<Spin> | undefined
  if (!spin || typeof spin !== 'object' || !Array.isArray(spin.reels) || spin.reels.length !== 3) return
  if (!spin.reels.every((id) => Number.isInteger(id) && id >= 0 && id < artifacts.length)) return
  if (!Number.isInteger(spin.grade) || spin.grade! < 0 || spin.grade! > 5) return
  return { reels: [...spin.reels] as Spin['reels'], grade: spin.grade!, pushed: spin.pushed === true }
}

/** The power each family lends to the artifact in the first socket. */
export const relicPowers = [
  { feat: 'firewheel', text: 'Three rings of fire burst out around you, each wider than the last.' },
  { feat: 'flood', text: 'A flood runs out from where you stand. It strikes, chills and carries everything with it.' },
  { feat: 'vaultbreak', text: 'Six bolts leap from the sky, and each jumps on through five more foes.' },
  { feat: 'whitewall', text: 'A wall of chalk throws the crowd back. For five seconds you take 55% less damage.' },
  { feat: 'stoppedclock', text: 'Every foe in sight stands still for more than four seconds.' },
] as const
/** The three artifacts of a family share a power and differ in temper: might, reach and how fast it gathers. */
const tempers = [
  { name: 'Fierce', line: '+25% power', might: 1.25, area: 1, haste: 0.9 },
  { name: 'Swift', line: 'Gathers 30% faster', might: 0.92, area: 1, haste: 1.3 },
  { name: 'Wide', line: 'Reaches 30% farther', might: 1, area: 1.3, haste: 1 },
] as const
export const temperOf = (id: number) => tempers[id < 10 ? id & 1 : id >= 15 ? id - 15 : 2]!
const round = (n: number) => Math.round(n * 1000) / 1000

/** What the artifact in the first socket lets Liv do. */
export function relicPower(box: Coffer) {
  const id = box.equipped[0]
  if (id === undefined || !box.ranks[id]) return
  const family = familyOf(id)
  const count = box.equipped.filter((other) => familyOf(other) === family).length
  const temper = temperOf(id)
  const rank = box.ranks[id]!
  return {
    feat: relicPowers[family]!.feat,
    might: round(temper.might * (1 + 0.045 * (rank - 1)) * (count >= 3 ? 1.2 : 1)),
    area: temper.area,
    haste: round(temper.haste * (count >= 2 ? 1.15 : 1)),
    /** From Legendary on it is ready when the run begins. */
    ready: rank > 16,
  }
}
