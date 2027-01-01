import { artifactGate, artifactPlaces } from './coffer.ts'
import { RARITIES, isComplete, type ProgressionState } from './progression.ts'

/** Total profile XP a level asks for. Each level needs 160 XP more than the one before. */
export const totalXp = (level: number) => 80 * level * (level - 1)

export interface LevelGift {
  icon: string
  label: string
  detail: string
  /** Something new to use, as opposed to points to spend. */
  unlock?: boolean
}

const unlocks: Record<number, LevelGift[]> = {
  2: [{ icon: 'dash', label: 'Dash', detail: 'Slip through danger and trigger Timebreak', unlock: true }],
  3: [{ icon: 'katana', label: 'Special attacks', detail: 'Three charged tiers for every weapon', unlock: true }],
}
unlocks[artifactGate] = [
  { icon: 'relic-case', label: 'Artifacts', detail: 'Bind two at the Hearth, and get a sealed chest', unlock: true },
]
artifactPlaces.slice(2).forEach((level, i) => {
  ;(unlocks[level] ??= []).push({
    icon: 'artifact-place-' + (3 + i),
    label: ['Third', 'Fourth'][i] + ' artifact place',
    detail: i ? 'Room for a full family and one more' : 'Three of a family wake a power',
    unlock: true,
  })
})
// Memory Resonance asks for two more levels each time. The rank itself is bought with essence at the Hideout.
RARITIES.forEach((rarity, rank) => {
  if (!rank) return
  const level = (rank + 1) * 2
  ;(unlocks[level] ??= []).push({
    icon: 'resonance',
    label: rarity + ' resonance',
    detail: 'Can be raised at home for +5% damage',
    unlock: true,
  })
})

// The level gate is only half of a workroom unlock. Keep the XP path
// and level celebration in sync, without altering the underlying grant.
function availableAt(level: number, state?: ProgressionState) {
  const options = unlocks[level] ?? []
  if (!state) return options
  return options.filter(({ icon }) => {
    if (icon === 'resonance') return isComplete(state, 'home')
    if (icon === 'relic-case' || icon.startsWith('artifact-place-')) return isComplete(state, 'hearth')
    return true
  })
}

/** What reaching `level` gives. Every level after the first adds one point of each kind. */
export function levelGifts(level: number, state?: ProgressionState): LevelGift[] {
  if (level < 2) return []
  return [
    ...availableAt(level, state),
    { icon: 'skill', label: '+1 Skill Point', detail: 'Learn new techniques in the constellation' },
    { icon: 'attribute', label: '+1 Attribute Point', detail: 'Raise Liv herself at home' },
  ]
}

/** Everything gained on the way from one level to another, with the points added together. */
export function giftsBetween(from: number, to: number, state?: ProgressionState): LevelGift[] {
  const news: LevelGift[] = []
  for (let level = from + 1; level <= to; level++) {
    // A receipt always lists every earned milestone, even before its room.
    const active = availableAt(level, state)
    for (const gift of unlocks[level] ?? []) news.push(active.includes(gift) ? gift : {
      ...gift, unlock: false, detail: gift.icon === 'resonance' ? 'Saved for the Cabin' : 'Saved for the Hearth',
    })
  }
  const points = to - from
  if (points < 1) return news
  const saved = state && !isComplete(state, 'home')
  const many = points > 1 ? 's' : ''
  return [
    ...news,
    { icon: 'skill', label: `+${points} Skill Point${many}`, detail: saved ? 'Saved for the Cabin' : 'Learn new techniques' },
    { icon: 'attribute', label: `+${points} Attribute Point${many}`, detail: saved ? 'Saved for the Cabin' : 'Raise Liv herself' },
  ]
}

/** The closest level ahead that opens something new. */
export function nextUnlock(level: number, state?: ProgressionState) {
  const ahead = Object.keys(unlocks)
    .map(Number)
    .filter((at) => at > level && availableAt(at, state).length > 0)
  if (!ahead.length) return
  const at = Math.min(...ahead)
  return { level: at, gift: availableAt(at, state)[0] }
}
