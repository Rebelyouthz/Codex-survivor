/**
 * How a level-up card is drawn. The same card can turn up in any grade, and the
 * grade decides how much that pick gives: a Common pistol card is a small step,
 * a Legendary one is worth more than two of them.
 */
export const GRADES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical'] as const
export type Grade = (typeof GRADES)[number]

/** What one pick is worth, counted in ordinary ranks. */
export const STRENGTH: Record<Grade, number> = {
  Common: 0.7,
  Uncommon: 0.9,
  Rare: 1.1,
  Epic: 1.4,
  Legendary: 1.8,
  Mythical: 2.5,
}
/** Guns grow by their picks; a first pick starts from the gun's own damage and only adds what its grade is above Common. */
export const FIRST = STRENGTH.Common
/** Damage an automatic power gains for each rank's worth of quality above Common. */
export const POWER_QUALITY = 0.1

/** Cards whose effect grows by the same step at every rank. The others ease off after rank 3. */
const LINEAR = new Set([
  'field',
  'scavenger',
  'opener',
  'horizon',
  'reserve-core',
  'thorns',
  'undertow',
  'fault',
  'lode',
  'cinder-step',
  'cold-front',
])
const eased = (rank: number) => (rank <= 3 ? rank : 3 + 0.4 * (rank - 3))
/** How much a card's own number moves between two ranks. */
export const stepOf = (id: string, from: number, to: number) => (LINEAR.has(id) ? to - from : eased(to) - eased(from))

/** What the grade adds to a card's quality, on top of the rank every pick gives. */
export function worth(card: { id: string; kind: string; level: number; nextLevel: number; rarity: Grade }) {
  const strength = STRENGTH[card.rarity]
  if (card.kind === 'power') return strength - FIRST
  if (card.kind === 'manual') return card.level ? strength - 1 : strength - FIRST
  return stepOf(card.id, card.level, card.nextLevel) * (strength - 1)
}

/** Chances for each grade. Levels, luck and a deeper sector move weight upwards, and none of them ever closes a grade. */
export function gradeOdds(level: number, luck = 0, floor = 0): number[] {
  const lift = Math.min(1, Math.max(0, level - 2) / 26) + Math.min(1, luck / 20) * 0.35
  const from = [44, 29, 16, 7.6, 2.6, 0.8]
  const to = [13, 22, 27, 21, 12, 5]
  const odds = from.map((w, i) => (i < floor ? 0 : Math.max(1, w + (to[i]! - w) * lift)))
  const sum = odds.reduce((a, b) => a + b, 0)
  return odds.map((w) => w / sum)
}
export function rollGrade(roll: number, odds: readonly number[]): Grade {
  let left = roll
  for (let i = 0; i < odds.length; i++) if ((left -= odds[i]!) < 0) return GRADES[i]!
  return 'Mythical'
}

export type SlotKind = 'manual' | 'automatic' | 'passive'
export const SLOT_CAPS: Record<SlotKind, number> = { manual: 3, automatic: 4, passive: 4 }
/** Cards that open another place for the rest of the run. */
export const SLOT_CARDS = [
  {
    id: 'slot-manual',
    slot: 'manual',
    title: 'Third Holster',
    description: 'Carry one more manual weapon for the rest of this run.',
    rarity: 'Legendary',
    kind: 'slot',
  },
  {
    id: 'slot-automatic',
    slot: 'automatic',
    title: 'Open Conduit',
    description: 'Carry one more automatic power for the rest of this run.',
    rarity: 'Legendary',
    kind: 'slot',
  },
  {
    id: 'slot-passive',
    slot: 'passive',
    title: 'Deeper Memory',
    description: 'Carry one more passive for the rest of this run.',
    rarity: 'Epic',
    kind: 'slot',
  },
] as const satisfies readonly {
  id: string
  slot: SlotKind
  title: string
  description: string
  rarity: Grade
  kind: 'slot'
}[]
