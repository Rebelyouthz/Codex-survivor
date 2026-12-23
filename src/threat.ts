/**
 * Threat: the climb that never flattens. Once a map is won, the same map can be fought at a
 * higher threat. Foes grow a fifth tougher for each step, on top of each other, and the pay
 * grows with them, so new gear always has something to be measured against.
 */
export const THREAT_MAX = 12
/** Maps in the campaign. */
export const STAGES = 4

export const threatHealth = (level: number) => 1.2 ** level
export const threatDamage = (level: number) => 1 + 0.1 * level
/** Shares added to coins, essence and profile XP. */
export const threatPay = (level: number) => 1 + 0.12 * level
/** Extra couplings a won run pays. */
export const threatCouplings = (level: number) => Math.floor(level / 3)
/** Grades the best find of a won run rises by. */
export const threatGrade = (level: number) => Math.floor(level / 4)

const NUMERALS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
export const threatName = (level: number) => (level ? 'Threat ' + NUMERALS[level] : 'No threat')
/** What a level changes, as shares of the map's own numbers. */
export const threatTerms = (level: number): [label: string, percent: number][] => [
  ['health', Math.round((threatHealth(level) - 1) * 100)],
  ['damage', Math.round((threatDamage(level) - 1) * 100)],
  ['pay', Math.round((threatPay(level) - 1) * 100)],
]

/** Highest threat open on each map. A list from before the last map was found is simply longer now. */
export function normalizeThreat(raw: unknown): number[] {
  const list = Array.isArray(raw) ? raw : []
  return Array.from({ length: STAGES }, (_, i) =>
    Math.max(0, Math.min(THREAT_MAX, Number.isInteger(list[i]) ? (list[i] as number) : 0)),
  )
}

/** What the next level of a piece costs, in parts or couplings: cheap at first, dear at the end. */
export const upgradeCost = (level: number) => 1 + Math.floor(level / 3)
