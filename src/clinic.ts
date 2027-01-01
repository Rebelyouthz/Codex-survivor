import { grades } from './coffer.ts'
import type { Implant } from './progression.ts'

export type CircuitRanks = Partial<Record<Implant, number>>
export const maxRank = grades.length * 4
export const legacyRank = 13 // Old saves received Epic technology.
export const grade = (rank: number) => grades[Math.max(0, Math.floor((rank - 1) / 4))]!
export const serial = (rank: number) => (rank ? grade(rank) + ' · Lv ' + (1 + ((rank - 1) % 4)) : 'Open socket')
export const tone = ['#c5ced4', '#78ef99', '#68bfff', '#d999ff', '#ffb53b', '#ff6062']
export const signal = (rank: number) => tone[grades.indexOf(grade(rank))]!
export function surgery(rank: number) {
  const promote = rank % 4 === 0
  return { wire: 1 + Math.floor(rank / 8) + Number(promote), cores: promote && rank >= 12 ? 1 : 0, promote }
}
export const links = [
  {
    id: 'relay',
    name: 'Reflex relay',
    parts: ['hydraulic-legs', 'neural-link'],
    effect: 'Perfect dodge grants 1 extra special charge.',
  },
  {
    id: 'rebound',
    name: 'Counterpulse',
    parts: ['infrared-optics', 'titan-frame'],
    effect: 'Parry to recover 8 extra guard and gain 0.35 s to counter.',
  },
] as const
export const linked = (ranks: CircuitRanks, pair: (typeof links)[number]) =>
  pair.parts.every((id) => (ranks[id] ?? 0) >= 9)

// These are additive bonuses. At Epic I they exactly reproduce all four old implants.
export const firmware = {
  'hydraulic-legs': { name: 'Spring heels', detail: '+12% dash speed · −0.12 speed rating' },
  'infrared-optics': { name: 'Long exposure', detail: '+6% attack power · −4% attack rate' },
  'titan-frame': { name: 'Ballast', detail: '+16 HP · −0.16 speed rating' },
  'neural-link': { name: 'Redline', detail: '+8% attack rate · −10 HP' },
} as const
export function cyberStats(ranks: CircuitRanks, active: readonly Implant[] = []) {
  const legs = ranks['hydraulic-legs'] ?? 0
  const frame = ranks['titan-frame'] ?? 0
  const eyes = ranks['infrared-optics'] ?? 0
  const brain = ranks['neural-link'] ?? 0
  const spring = legs >= 5 && active.includes('hydraulic-legs')
  const exposure = eyes >= 5 && active.includes('infrared-optics')
  const ballast = frame >= 5 && active.includes('titan-frame')
  const redline = brain >= 5 && active.includes('neural-link')
  return {
    health: (frame ? 2 + frame * 2 : 0) + (ballast ? 16 : 0) - (redline ? 10 : 0),
    speed: (legs ? (29 + legs * 2) / 100 : 0) - (ballast ? 0.16 : 0) - (spring ? 0.12 : 0),
    dash: legs ? 7 + legs + (spring ? 12 : 0) : 0,
    power: eyes ? (7 + eyes) / 2 + (exposure ? 6 : 0) : 0,
    rate: (brain ? 2 + brain : 0) + (redline ? 8 : 0) - (exposure ? 4 : 0),
    relay: linked(ranks, links[0]),
    rebound: linked(ranks, links[1]),
  }
}
export function readout(id: Implant, rank: number) {
  const v = cyberStats({ [id]: rank })
  switch (id) {
    case 'titan-frame':
      return '+' + v.health + ' max HP'
    case 'infrared-optics':
      return '+' + v.power + '% attack power'
    case 'hydraulic-legs':
      return '+' + v.speed.toFixed(2) + ' speed rating · +' + v.dash + '% dash speed'
    case 'neural-link':
      return '+' + v.rate + '% attack rate'
  }
}

/** One shared socket. A Rare implant supplies the power, so switching
 * between recovered seals in camp costs nothing and never stacks them. */
export const seals = [
  { id: 'basalt', name: 'Basalt Heart', health: 8, speed: -.1, rate: 0, luck: 0 },
  { id: 'dawn', name: 'Dawn Pulse', health: -4, speed: 0, rate: 5, luck: 0 },
  { id: 'eye', name: 'Oracle Eye', health: 0, speed: 0, rate: -2, luck: 3 },
] as const
export type Seal = (typeof seals)[number]['id']
export const sealPowered = (ranks: CircuitRanks) => Object.values(ranks).some(rank => rank >= 9)
export const sealFor = (ranks: CircuitRanks, id: unknown) =>
  id && sealPowered(ranks) ? seals.find(s => s.id === id) : undefined

/** Body equipment is the additive path for a seal. In particular Luck
 * counts towards the combined cap, separate from the 20 attribute points. */
export function inlaid<T extends { health: number; speed: number; rate: number; luck: number }>(
  base: T, seal: (typeof seals)[number] | undefined,
) {
  if (!seal) return base
  return {
    ...base,
    health: base.health + seal.health,
    speed: base.speed + seal.speed,
    rate: base.rate + seal.rate,
    luck: base.luck + seal.luck,
  }
}
