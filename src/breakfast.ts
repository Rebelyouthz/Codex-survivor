import type { Homestead, Room } from './homestead.ts'
import type { RunResult } from './progression.ts'

// Stable indices keep the recipes, the painted plates and saved records together.
export const dishes = [
  { rooms: ['oven','garden'], name: 'Mint & pea soup', design: 'Swallow', goal: 'Open 4 war chests', total: 4 },
  { rooms: ['oven','loft'], name: 'Honeycomb toast', design: 'Honeybee', goal: 'Reach a 20-kill chain', total: 20 },
  { rooms: ['oven','beacon'], name: 'Sea-salt rolls', design: 'Lighthouse', goal: 'Defeat 3 champions', total: 3 },
  { rooms: ['garden','loft'], name: 'Strawberry oats', design: 'Wild berry', goal: 'Defeat 15 flying enemies', total: 15 },
  { rooms: ['garden','beacon'], name: 'Winter apple tart', design: 'Evening star', goal: 'Land 30 kills with powers', total: 30 },
  { rooms: ['loft','beacon'], name: 'Cardamom coffee', design: 'Two moons', goal: 'Win a campaign map', total: 1 },
] as const satisfies readonly {
  rooms: readonly [Room, Room]; name: string; design: string; goal: string; total: number
}[]

export const isDish = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < dishes.length

export function canServe(home: Homestead, i: unknown): i is number {
  return isDish(i) && home.ranks.oven > 0 && dishes[i].rooms.every(room => home.ranks[room] > 0)
}
export const offered = (home: Homestead) => dishes.map((_, i) => i).filter(i => canServe(home, i))
export const madePlate = (home: Homestead, i: number) =>
  canServe(home, i) && home.table?.marks[i] === dishes[i].total
export const plateCount = (home: Homestead) => dishes.filter((_, i) => madePlate(home, i)).length

// Saved totals are inclusive. They cannot paint a plate until Liv brings
// that meal home from a completed campaign outing.
export type BreakfastTable = { choice?: number; marks: number[]; saved?: number[] }
export type TableOrder = { choice?: number; expected: string }

export function tableStamp(home: Homestead) {
  return JSON.stringify([home.active,home.table?.choice,home.ranks.oven,home.ranks.garden,home.ranks.loft,home.ranks.beacon])
}

const integer = (raw: unknown) => Number.isSafeInteger(raw) && Number(raw) > 0 ? Number(raw) : 0
const emptyMarks = () => dishes.map(() => 0)

export function restoreTable(home: Homestead, raw: unknown) {
  if (!raw || typeof raw !== 'object' || !home.active) return
  const { choice, marks, saved } = raw as Partial<BreakfastTable>
  const value = emptyMarks()
  if (Array.isArray(marks)) {
    for (let i=0; i<dishes.length; i++) {
      if (!canServe(home, i)) continue
      const n = integer(marks[i])
      if (n <= dishes[i].total) value[i] = n
    }
  }
  const table:BreakfastTable = { marks:value }
  if (canServe(home, choice)) table.choice = choice
  if (Array.isArray(saved)) {
    for (let i=0; i<dishes.length; i++) {
      if (!canServe(home,i) || i === 5) continue // winning already completes the outing
      const n = integer(saved[i])
      if (n > value[i] && n <= dishes[i].total) (table.saved ??= emptyMarks())[i] = n
    }
  }
  if (table.choice !== undefined || value.some(Boolean) || table.saved) home.table = table
}

export function setTable(home: Homestead, order: TableOrder) {
  if (!home.active || !order || order.expected !== tableStamp(home)) return false
  if (order.choice === home.table?.choice) return false
  if (order.choice === undefined) {
    if (!home.table) return false
    delete home.table.choice
  } else {
    if (!canServe(home, order.choice)) return false
    home.table ??= { marks:emptyMarks() }
    home.table.choice = order.choice
  }
  return true
}

/** A short campaign outing records progress, but cannot create a plate
 * or pay a workshop bonus. Only a paid return with the same meal settles
 * those marks. A record chain is a best, never a sum. */
export function shareBreakfast(home: Homestead, result: RunResult, settled: boolean) {
  const { breakfast:i, run, tally } = result
  const table = home.table
  if (!table || !run || !canServe(home,i) || table.choice !== i) return
  const n = table.saved?.[i] || table.marks[i]
  const max = dishes[i].total
  if (table.marks[i] >= max) return
  const kills = integer(run.kills)
  if (!settled) {
    const seconds = result.activity?.seconds
    if (i === 5 || !seconds || !Number.isFinite(seconds) || seconds < 0) return
    // Do not bank impossible per-enemy counters from a corrupt short run.
    const count = [0, result.bestChain, tally?.champions, tally?.flyers, tally?.powers][i]
    if (integer(count) > kills) return
  }
  let gain = 0
  switch (i) {
    case 0: gain = integer(tally?.chests); break
    case 1: gain = Math.max(0, Math.min(kills,integer(result.bestChain)) - n); break
    case 2: gain = Math.min(kills, integer(tally?.champions)); break
    case 3: gain = Math.min(kills, integer(tally?.flyers)); break
    case 4: gain = Math.min(kills, integer(tally?.powers)); break
    case 5: gain = result.outcome === 'victory' && kills ? 1 : 0; break
  }
  const next = Math.min(max,n+gain)
  if (!settled) {
    if (next > n) (table.saved ??= emptyMarks())[i] = next
    return
  }
  table.marks[i] = next
  if (table.saved) {
    table.saved[i] = 0
    if (!table.saved.some(Boolean)) delete table.saved
  }
}
