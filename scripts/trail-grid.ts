import { roster, trailLevels, trailScale, type Passage } from '../src/paths.ts'

// Side trails use their own HP budget. Campaign threat, its incoming
// damage multiplier and its rewards are all disabled on these routes.
const step = 3
const last = (trailLevels.length - 1) * step

function point(threat: number) {
  const scale = threat / step
  return {
    trailThreat: threat,
    trailTier: Number.isInteger(scale) ? scale : null,
    interpolated: !Number.isInteger(scale),
    healthScale: trailScale(scale),
  }
}

export function trailGrid(selector = '0') {
  if (selector === '--threat=all') return Array.from({ length: last + 1 }, (_, level) => point(level))
  if (selector === '--threat=live') return trailLevels.map((_, tier) => point(tier * step))
  const level = /^--threat=(\d+)$/.exec(selector)
  if (level && Number(level[1]) <= last) return [point(Number(level[1]))]
  // Keep the original positional argument in units of playable tiers.
  if (/^\d+$/.test(selector) && Number(selector) < trailLevels.length) return [point(Number(selector) * step)]
  throw Error(`Use a tier 0–${trailLevels.length - 1} or --threat=0…${last}, --threat=live or --threat=all`)
}

export function prepareRoom(path: Passage, sample: ReturnType<typeof point>) {
  // Leave the actual game rosters untouched at all five selectable levels.
  // For a hypothetical point, use the same per-unit rounding at every room.
  if (sample.interpolated) path.units = roster(path.stage, path.room, false, sample.trailThreat / step)
}
