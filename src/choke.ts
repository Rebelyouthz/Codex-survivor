/** A die changes only the main pellet fan. Split Shot and the Wedge slug keep their own budgets. */
export const dies = ['echo', 'crown', 'needle'] as const
export type Die = (typeof dies)[number]
export const cuts = {
  echo: { name: 'Echo', extra: 0, width: 1, power: 1, rate: 1.18, note: 'Original muzzle · +18% fire rate' },
  crown: {
    name: 'Spread Crown',
    extra: 2,
    width: 1.12,
    power: 1,
    rate: 1,
    note: '2 more pellets · 12% wider · Same shell damage',
  },
  needle: {
    name: 'Needle',
    extra: -2,
    width: 0.68,
    power: 0.94,
    rate: 1,
    note: '2 fewer pellets · 32% narrower · −6% shell damage',
  },
} as const
export function fan(base: number, die: Die = 'echo') {
  const shape = cuts[die]
  const count = Math.max(1, base + shape.extra)
  return { count, width: shape.width, hit: (base * shape.power) / count }
}
