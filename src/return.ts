import type { ProgressionState } from './progression.ts'

export function canReturn(state: ProgressionState) {
  return !!(
    state.stats.deaths ||
    state.stats.victories ||
    state.stats.extractions ||
    Object.values(state.buildings).some(Boolean)
  )
}
