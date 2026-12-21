import type { Building, ItemKind, ProgressionState, RunResult } from './progression.ts'
import type { Tuning } from './talents.ts'

export const phases: readonly (readonly Building[])[] = [
  ['hearth', 'home'],
  ['stash', 'forge'],
  ['questboard', 'shop'],
  ['hatchery', 'ripperdoc'],
  ['observatory'],
]
export const itinerary = phases.flat()
export const lessons: Record<Building, string> = {
  hearth: 'Claim A fire at the water in Quests',
  home: 'Learn a skill in the Memory Weave',
  stash: 'Check your loadout in Storage',
  forge: 'Craft your first item at the Forge',
  questboard: 'Decode a signal in the Card Vault',
  shop: 'Inspect the Trading Post offers',
  hatchery: 'Inspect the nursery',
  ripperdoc: 'Inspect the Implant Clinic',
  observatory: 'Inspect your cards at the Star lens',
}
export const ammoPaths = {
  hollow: ['Hollow Point', 'hearth', 'Claim the Hearth contract'],
  dumdum: ['Dumdum', 'apprentice', 'Claim My First Forging'],
  armor: ['Armor-Piercing', 'tuning', 'Claim the weapon mod contract'],
  ice: ['Ice', 'cache', 'Claim Beneath the Chalk'],
  fire: ['Fire', 'hunt', 'Claim Shadows over the ring'],
  poison: ['Poison', 'archive', 'Claim A Voice in the Static'],
  electric: ['Electric', 'passage', 'Claim Over the threshold'],
} as const
export type Round = keyof typeof ammoPaths
export type Workshop = {
  chapter: number
  visited: Building[]
  parts: number
  alloy: number
  weave: number
  purchased: boolean
  sorties: number
  boxes: number
  crafted: ItemKind[]
  ammo: Round[]
  powers: Partial<Record<keyof Tuning, number>>
}
export function lesson(s: ProgressionState, id: Building) {
  switch (id) {
    case 'hearth':
      return s.claimed.includes('hearth')
    case 'home':
      return s.hero.skills.length > 0 || (s.workshop.visited.includes(id) && !s.hero.skillPoints)
    case 'forge':
      return !!s.workshop.crafted.length
    case 'questboard':
      return !!s.research.length || (!!s.vault.length && s.workshop.visited.includes('questboard'))
    default:
      return s.workshop.visited.includes(id)
  }
}
export function gate(s: ProgressionState, id: Building, finished: (s: ProgressionState, b: Building) => boolean) {
  if (s.buildings[id] > 0) return ''
  const batch = s.workshop.chapter
  const pair = phases[batch]
  if (!pair) return ''
  for (const b of pair) {
    if (id === b) return ''
    if (!finished(s, b))
      return (
        'Build ' +
        {
          hearth: 'Hearth',
          home: 'Cabin',
          stash: 'Storage',
          forge: 'Forge',
          questboard: 'Mission House',
          shop: 'Trading Post',
          hatchery: 'Hatchery',
          ripperdoc: 'Implant Clinic',
          observatory: 'Observatory',
        }[b] +
        ' first'
      )
  }
  for (const b of pair) if (!lesson(s, b)) return lessons[b]
  return 'Deploy · survive 20s or defeat 8 foes'
}
export function fieldReturn(
  s: ProgressionState,
  r: RunResult,
  finished: (s: ProgressionState, b: Building) => boolean,
) {
  const run = r.run
  if (
    !run ||
    !['map1', 'map2', 'map3', 'endless'].includes(run.mode) ||
    (run.time < 20 && run.kills < 8 && r.outcome !== 'victory')
  )
    return
  const w = s.workshop
  s.depleted = []
  w.purchased = false
  if (r.outcome === 'victory') {
    w.alloy += 2
    w.weave += 2
  } else if (w.sorties % 2 === 0) w.weave++
  else w.alloy++
  const pair = phases[w.chapter]
  if (pair?.every((b) => finished(s, b) && lesson(s, b))) w.chapter++
  w.sorties++
  w.parts += 2 + Number(run.kills >= 45) + Number(run.time >= 150) + (r.outcome === 'victory' ? 5 : 0)
  for (const id of r.powerPicks ?? []) w.powers[id] = Math.min(99, 1 + (w.powers[id] ?? 0))
}
// The training wrap is the first guaranteed recipe. Further patterns have
// deterministic sources as well as an expedition fallback for unlucky players.
const tiers: ItemKind[][] = [
  ['wrap', 'katana', 'pistol'],
  ['smg', 'boots', 'mantle', 'magazine', 'trousers'],
  ['guard', 'optic', 'armor', 'shotgun', 'greaves', 'sabatons'],
  ['barrel', 'edge', 'rifle', 'amulet', 'rings', 'ember-rune'],
  ['sheath', 'muzzle', 'earrings', 'bands', 'seal', 'studs', 'frost-rune'],
  ['machinegun', 'prism'],
  ['launcher', 'frost'],
  ['sun', 'storm'],
]
export function pattern(s: ProgressionState, id: ItemKind) {
  const w = s.workshop
  const tier = tiers.findIndex((row) => row.includes(id))
  const cost = 1 + Number(tier >= 3) + Number(tier >= 5)
  const score = w.sorties + Math.min(3, w.boxes) + s.stats.victories * 2
  const material: 'weave' | 'alloy' | undefined = [
    'armor',
    'mantle',
    'trousers',
    'greaves',
    'boots',
    'sabatons',
    'amulet',
    'seal',
    'rings',
    'bands',
    'earrings',
    'studs',
  ].includes(id)
    ? 'weave'
    : ['optic', 'magazine', 'barrel', 'muzzle', 'edge', 'guard', 'sheath'].includes(id)
      ? 'alloy'
      : undefined
  const known = w.crafted.includes(id) || s.blueprints.includes(id) || score >= tier
  return {
    cost,
    material,
    ready: known && w.parts >= cost && (!material || w[material] > 0),
    requirement: 'Precision parts · ' + cost + (material ? ' + 1 ' + materials[material] : ''),
    known,
    hint: known ? '' : 'Pattern · ' + score + '/' + tier + ' marks · expeditions, first 3 chests or Wardens (+2)',
  }
}
export function tuneGate(s: ProgressionState, id: keyof Tuning, index: 0 | 1) {
  const w = s.workshop
  if (index && !(s.tuning[id]! & 1)) return 'Fit the first circuit first'
  const needed = index ? 3 : 1
  const used = w.powers[id] ?? 0
  if (used < needed) return 'Return with this power · ' + used + '/' + needed + ' expeditions'
  if (w.parts < index + 1) return 'Recover more parts on an expedition'
  return ''
}

export const materials = { weave: 'Anchor silk', alloy: 'Star alloy' } as const
export const specialPrice = 24
