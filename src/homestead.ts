import { lightsOut, restoreWatch } from './nightWatch.ts'
import { canServe, dishes, restoreTable, shareBreakfast, type BreakfastTable } from './breakfast.ts'
import type { Building, Progression, ProgressionState, Resource, RunResult } from './progression.ts'

// A night is a chance to work, not a calendar day. Its only sources are
// qualifying expedition receipts and a small credit on old profiles.
export const rooms = ['oven', 'garden', 'loft', 'beacon'] as const
export type Room = typeof rooms[number]
export type Homestead = {
  nights: number
  /** Four independent bedside discoveries per species. */
  watch?: number
  /** One freely chosen crew pattern. Absence preserves Liv's original cedar. */
  pattern?: number
  table?: BreakfastTable
  pegs?: import('./packNotes.ts').Pegs
  ranks: Record<Room, number>
  active: Room | null
}
export type HomeOrder = {
  kind: 'build' | 'use'
  breakfast?: number
  room: Room
  rank: number
  active: Room | null
}

type Step = { title: string; cost: Partial<Record<Resource, number>> }
type Plan = {
  name: string
  stat: 'health' | 'speed' | 'rate' | 'damage'
  unit: string
  perRank: number
  station: Building
  linked: Room
  chapter: number
  steps: [Step, Step, Step, Step]
}

export const homePlans: Record<Room, Plan> = {
  oven: {
    name: 'Oven', stat: 'health', unit: ' base HP', perRank: 2,
    station: 'forge', linked: 'garden', chapter: 1,
    steps: [
      { title: 'Baker’s table', cost: { wood: 2 } },
      { title: 'Brick oven', cost: { stone: 4, scrap: 2 } },
      { title: 'Herb rail', cost: { wood: 3, ore: 1 } },
      { title: 'Copper bread bell', cost: { ore: 3, essence: 2 } },
    ],
  },
  garden: {
    name: 'Garden', stat: 'speed', unit: ' m/s', perRank: 0.04,
    station: 'shop', linked: 'beacon', chapter: 2,
    steps: [
      { title: 'Mint bed', cost: { stone: 2 } },
      { title: 'Pea trellis', cost: { wood: 3, scrap: 2 } },
      { title: 'Night garden', cost: { ore: 2, essence: 2 } },
      { title: 'Sun glass', cost: { scrap: 6, essence: 3 } },
    ],
  },
  loft: {
    name: 'Loft', stat: 'rate', unit: '% attack speed', perRank: 1,
    station: 'hatchery', linked: 'oven', chapter: 3,
    steps: [
      { title: 'Drying rail', cost: { scrap: 2 } },
      { title: 'Patchwork quilt', cost: { wood: 3, essence: 1 } },
      { title: 'Chimes of clay', cost: { stone: 4, ore: 2 } },
      { title: 'Polar star', cost: { ore: 3, essence: 3 } },
    ],
  },
  beacon: {
    name: 'Beacon', stat: 'damage', unit: '% base damage', perRank: 1,
    station: 'questboard', linked: 'loft', chapter: 4,
    steps: [
      { title: 'Lamp stand', cost: { wood: 1, scrap: 1 } },
      { title: 'Signal lantern', cost: { scrap: 4, essence: 1 } },
      { title: 'Copper cupola', cost: { wood: 4, ore: 2 } },
      { title: 'Swallow vane', cost: { goldOre: 1, essence: 3 } },
    ],
  },
}

type Finished = (state: ProgressionState, id: Building) => boolean
export const isRoom = (id: unknown): id is Room => typeof id === 'string' && Object.hasOwn(homePlans, id)
const validCount = (n: unknown) => Number.isSafeInteger(n) && Number(n) > 0 ? Number(n) : 0
// Total evenings spent upon completing each rank, including rank zero.
const spent = [0, 1, 2, 3, 5]
export const homeCapacity = spent[spent.length - 1] * rooms.length
const empty = () => ({ oven: 0, garden: 0, loft: 0, beacon: 0 })
export const eveningsLeft = (home: Homestead) =>
  rooms.reduce((left, id) => left - spent[home.ranks[id]], home.nights)

export function restoreHomestead(raw: unknown, sorties: number, complete: boolean): Homestead {
  const saved = raw as Partial<Homestead> | undefined
  const nights = Math.min(homeCapacity, validCount(sorties), raw === undefined ? 4 : validCount(saved?.nights))
  const home: Homestead = { nights, ranks: empty(), active: null }
  if (!complete) return home
  for (const id of rooms) {
    const n = validCount(saved?.ranks?.[id])
    if (n < spent.length) home.ranks[id] = n
  }
  for (const id of rooms) {
    if (home.ranks[id] >= 3 && !home.ranks[homePlans[id].linked]) home.ranks[id] = 2
  }
  // An impossible allocation has no reliable build order. Keep the earned
  // nights and the rest of the profile intact instead of inventing a perk.
  if (eveningsLeft(home) < 0) home.ranks = empty()
  if (isRoom(saved?.active) && home.ranks[saved.active]) home.active = saved.active
  restoreTable(home, saved?.table)
  restoreWatch(home, saved?.watch, validCount(sorties))
  return home
}

/** Campaign victories are normalized after the rest of the profile. Recheck
 * their gates then, so damaged saves cannot restore a finale from an unseen
 * chapter. A lost prerequisite leaves all earlier, earned projects in place. */
export function validateHome(state: ProgressionState, finished: Finished) {
  const { ranks } = state.homestead
  if (!finished(state, 'hatchery')) delete state.homestead.watch
  for (const id of rooms) {
    const plan = homePlans[id]
    if (ranks[id] >= 2 && !finished(state, plan.station)) ranks[id] = 1
    if (ranks[id] === 4 && state.campaign.cleared.liv < plan.chapter) ranks[id] = 3
  }
}

/** Short trips keep their kitchen progress. Only fieldReturn consuming
 * the shared activity meter buys an evening, inside the run transaction. */
export function returnHome(state: ProgressionState, result: RunResult, settled: boolean) {
  const { run, activity, stage = 1, id } = result
  if (!id || !activity || !run || !stage || run.mode !== 'map' + stage) return
  const h = state.homestead
  if (settled && h.nights < Math.min(homeCapacity, state.workshop.sorties)) h.nights++
  if (settled) lightsOut(state)
  shareBreakfast(h, result, settled)
}

export function homeQuote(state: ProgressionState, room: Room, finished: Finished) {
  const home = state.homestead
  const plan = homePlans[room]
  const rank = home.ranks[room]
  const step = plan.steps[rank]
  if (!step) return
  const cost = Object.entries(step.cost) as [Resource, number][]
  const nights = spent[rank + 1] - spent[rank]
  const gate =
    !finished(state, 'home') ? 'home' :
    rank === 1 && !finished(state, plan.station) ? plan.station :
    rank === 2 && !home.ranks[plan.linked] ? plan.linked :
    rank === 3 && state.campaign.cleared.liv < plan.chapter ? plan.chapter : undefined
  const ready = !gate && eveningsLeft(home) >= nights && cost.every(([key, n]) => state.resources[key] >= n)
  return { title: step.title, ready, nights, cost, gate }
}

/** Prefer a ready recipe unlock before suggesting more ranks of one room.
 * Whichever room is selected, the player confirms every purchase. */
export function nextProject(game: Progression) {
  const home = game.state.homestead
  if (!eveningsLeft(home)) return
  const possible = (id: Room) => homeQuote(game.state, id, (_, site) => game.buildInfo(site).completed)?.ready
  if (!home.ranks.oven && possible('oven')) return 'oven'
  if (home.ranks.oven && !home.ranks.garden && !home.ranks.loft && !home.ranks.beacon) {
    const second = rooms.find(id => id !== 'oven' && possible(id))
    if (second) return second
  }
  return rooms.find(possible)
}
export function canFurnish(game: Progression) {
  return nextProject(game) !== undefined
}

/** Re-quote at the moment of spending. Two presses on an old button must
 * never buy two stages or silently replace a newly selected benefit. */
export function furnishHome(state: ProgressionState, order: HomeOrder, finished: Finished) {
  if (!order || !isRoom(order.room) || !finished(state, 'home')) return false
  const home = state.homestead
  const { room, rank, active } = order
  if (rank !== home.ranks[room] || active !== home.active || order.breakfast !== home.table?.choice) return false
  if (order.kind === 'use') {
    if (!rank || (active === room && home.table?.choice === undefined)) return false
    if (home.table) delete home.table.choice
    home.active = room
    return true
  }
  if (order.kind !== 'build') return false
  const quote = homeQuote(state, room, finished)
  if (!quote?.ready) return false
  for (const [key, n] of quote.cost) state.resources[key] -= n
  home.ranks[room]++
  home.active ??= room
  return true
}

export function homeBenefit(room: Room, rank: number) {
  return '+' + homePlans[room].perRank * rank + homePlans[room].unit
}

/** A shared breakfast divides the same room allowance equally. HP steps
 * are even, so even the first cooked breakfast gives whole hit points. */
export function pairText(home: Homestead, i: number) {
  return dishes[i].rooms.map(id => homeBenefit(id,home.ranks[id]/2)).join(' · ')
}
export function activeHome(home: Homestead) {
  const i = home.table?.choice
  if (canServe(home,i)) return dishes[i].name + ' · ' + pairText(home,i)
  const id = home.active
  return id ? homePlans[id].name + ' · ' + homeBenefit(id, home.ranks[id]) : ''
}

export function homeBonus(state: ProgressionState) {
  const bonus = { health: 0, speed: 0, rate: 0, damage: 0 }
  const { active, ranks } = state.homestead
  const dish = state.homestead.table?.choice
  const allowed = canServe(state.homestead,dish) ? dishes[dish].rooms : active ? [active] : []
  for (const id of allowed) {
    const { stat, perRank } = homePlans[id]
    bonus[stat] = perRank * ranks[id] / allowed.length / (stat === 'rate' || stat === 'damage' ? 100 : 1)
  }
  return bonus
}
