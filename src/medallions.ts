import { CHALLENGES, isComplete, type Building, type Contract, type Progression, type ProgressionState } from './progression.ts'
import { sheets, type Goal } from './challenges.ts'

// The ledger can keep accumulating while a room is closed. Don't erase
// earlier progress or let an old pin re-enable actions in a closed room.
const work: Partial<Record<string, Building>> = {
  plate: 'forge', jewelbox: 'forge', stock: 'forge', steel: 'forge',
  book: 'observatory', paw: 'hatchery', mask: 'shop', compass: 'shop',
}

export function visibleGoal(s: ProgressionState, id: string) {
  if (!isComplete(s, 'questboard')) return false
  const site = Object.hasOwn(work, id) ? work[id] : undefined
  return !site || isComplete(s, site) || s.ledger.claimed.includes(id)
}

const services: Partial<Record<Contract, Building>> = {
  mastery: 'home', tuning: 'stash', archive: 'questboard', apprentice: 'forge',
}

export function visibleContract(p: Progression, id: Contract) {
  const s = p.state
  if (!isComplete(s, 'hearth')) return false
  if (s.claimed.includes(id) || p.questReady(id)) return true
  if (id === 'home' || id === 'forge' || id === 'questboard') return !p.buildInfo(id).lock
  const site = services[id]
  return !site || isComplete(s, site)
}

export const readyGoals = (s: ProgressionState) =>
  CHALLENGES.filter(g => !s.ledger.claimed.includes(g.id) && g.read(s) >= g.target)

export function medallion(g: Goal) {
  const x = g.tile % 5 * 25
  const y = Math.floor(g.tile / 5) * 25
  return `<span aria-hidden="true" class="quest-medal" style="background-image:url(art/challenges/${sheets[g.sheet]}.webp);background-position:${x}% ${y}%"></span>`
}
export function displayedMedal(s: ProgressionState) {
  return CHALLENGES.find(g => g.id === s.ledger.featured)
}

const byId = new Map(CHALLENGES.map(g => [g.id, g]))

/** Settlement and side routes can leave the last sim reachable. Never add it a second time. */
export function goalValue(s: ProgressionState, goal: Goal, sim?: import('./combat.ts').CombatSim) {
  const active = sim && sim.status !== 'dead' && sim.status !== 'victory' &&
    !sim.passage && !sim.pursuit && !sim.perimeter
  return Math.min(goal.target, goal.read(s, active ? sim : undefined))
}

export function trackedProgress(s: ProgressionState, sim?: import('./combat.ts').CombatSim) {
  const id = s.ledger.tracked
  if (!id || s.ledger.claimed.includes(id)) return
  const goal = byId.get(id)
  if (goal) return { goal, value: goalValue(s, goal, sim) }
}

// Bedrifter. A paired insignia is a view over the two receipts, never a third prize.
const pairs = [
  ['Legacy of the Edge', 'red-saw', 'red-wheel'],
  ['Eye for Detail', 'eye', 'green-glass'],
  ['Skybound', 'canopy', 'red-flight'],
  ['Under One Moon', 'bone-road', 'ossuary'],
  ['Black Mass', 'choir', 'dirge'],
  ['The Price of Blood', 'dawn', 'blood-price'],
  ['Line of Steel', 'cuts', 'coil'],
  ['Heart of the Web', 'silk', 'spool'],
].map(([title, left, right], stamp) => ({ title, stamp, goals: [byId.get(left)!, byId.get(right)!] }))

export function achievements(s: ProgressionState) {
  return pairs.map(pair => {
    const count = pair.goals.filter(g => s.ledger.claimed.includes(g.id)).length
    return { ...pair, count, earned: count === pair.goals.length }
  })
}
