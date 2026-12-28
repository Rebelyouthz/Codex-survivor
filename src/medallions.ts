import { CHALLENGES, type ProgressionState } from './progression.ts'
import { sheets, type Goal } from './challenges.ts'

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
