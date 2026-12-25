import type { Building, ProgressionState } from './progression.ts'

export const stations = {
  forge: { name: 'Water hammer', modes: ['breaker', 'steady'] },
  home: { name: 'Sword school', modes: ['return'] },
  ripperdoc: { name: 'Recovery lab', modes: ['cooling', 'footing'] },
  hatchery: { name: 'Whistle post', modes: ['bond'] },
} as const
export type Station = keyof typeof stations
export type Discipline = (typeof stations)[Station]['modes'][number]
export type StationRanks = Partial<Record<Station, { rank: number; mode: Discipline }>>
export function isStation(id: string): id is Station {
  return Object.hasOwn(stations, id)
}
const allowed = (id: Station, mode: unknown): mode is Discipline => stations[id].modes.some((m) => m === mode)
const required = [1, 4, 8] as const

export function restoreRanks(raw: unknown, completed: readonly Building[], sorties: number) {
  const result: StationRanks = {}
  if (!raw || typeof raw !== 'object') return result
  for (const site of completed) {
    if (!isStation(site)) continue
    const saved = (raw as StationRanks)[site]
    if (!saved || !Number.isInteger(saved.rank) || saved.rank < 1 || !allowed(site, saved.mode)) continue
    const rank = Math.min(saved.rank, required.filter((n) => sorties >= n).length)
    if (rank) result[site] = { rank, mode: saved.mode }
  }
  return result
}

/** A level belongs to the building. Refitting the same level is always free. */
export function stationQuote(state: ProgressionState, site: Station, mode: Discipline) {
  if (!isStation(site) || !allowed(site, mode)) return
  const w = state.workshop
  const current = w.stations[site]
  const rank = current?.rank ?? 0
  const switchOnly = !!current && current.mode !== mode
  const next = switchOnly ? rank : rank + 1
  const parts = switchOnly || next > 3 ? 0 : next
  const scrap = 2 * parts
  const visits = required[next - 1] ?? 0
  return {
    rank,
    next,
    parts,
    scrap,
    visits,
    switchOnly,
    ready: next <= 3 && w.sorties >= visits && w.parts >= parts && state.resources.scrap >= scrap,
  }
}

export const gain = (rank: number) => rank * 0.04
export function stationStats(ranks: StationRanks = {}) {
  const stats = { breaker: 0, steady: 0, return: 0, cooling: 0, footing: 0, bond: 0 }
  for (const site of Object.keys(stations) as Station[]) {
    const entry = ranks[site]
    if (entry && allowed(site, entry.mode) && Number.isInteger(entry.rank) && entry.rank >= 1 && entry.rank <= 3)
      stats[entry.mode] = gain(entry.rank)
  }
  return stats
}
export const settleTicks = (bonus: number) => Math.round(24 * (1 - bonus))
export const recoveryRate = (brace: boolean, bonus: number) => (brace ? 35 : 23) * (1 + bonus)
export const lensTime = (time: number, bonus: number) => time * (1 - bonus)
export const swordCadence = (cadence: number, bonus: number) => cadence * (1 - bonus)
export const callRate = (haste: number, gem: number, bonus: number) => haste * (1 + gem / 100) * (1 + bonus)
export const plateDamage = (base: number, gem: number, bonus: number) => base * (1 + gem / 100 + bonus)
export const stoneHit = (damage: number, intact: boolean) => damage * (intact ? 0.5 : 1.2)

/** Unmodified fan angle, with one shared distribution for trials and field shots. */
export function scatterAngle(index: number, count: number, pellets: number, spread: number, roll: number) {
  const offset = count > 1 ? (index / (count - 1) - 0.5) * 2 : 0
  return (offset + (roll - 0.5) * (pellets > 1 ? 0.22 : 0.8)) * spread
}
