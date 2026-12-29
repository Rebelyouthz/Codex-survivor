/** Model ids are permanent save keys. Manufacturer colours identify a part even at
 * the smallest bag size. Rarity and forge level are independent of the model. */
export const MAKERS = {
  Svale: { role: 'Rapid fire', tint: '6aebcf' },
  Mork: { role: 'Heavy hits', tint: 'ff9165' },
  Lind: { role: 'Tight groups', tint: '89bcff' },
} as const
type Brand = keyof typeof MAKERS
type Rail = 'sight' | 'magazine' | 'barrel'
const costs = {
  sight: { scrap: 3, essence: 1 },
  magazine: { ore: 2, scrap: 2 },
  barrel: { ore: 3, scrap: 1 },
}
/** Rates, spread and hit power are percentages relative to the base weapon.
 * A barrel inherits the regular barrel's fixed bonus before the multipliers. */
function model(maker: Brand, name: string, slot: Rail, marks: number,
  hit: number, rate: number, spread: number, capacity = 0) {
  return { maker, label: maker + ' ' + name, slot, marks, cost: costs[slot], hit, rate, spread, capacity }
}
export const MODEL = {
  'svale-dot': model('Svale', 'Dot', 'sight', 3, 0, 5, -16),
  'mork-iris': model('Mork', 'Iris', 'sight', 4, 9, -5, -22),
  'lind-scope': model('Lind', 'Scope', 'sight', 5, 3, -4, -65),
  'svale-spring': model('Svale', 'Spring', 'magazine', 3, 0, 12, 0, 2),
  'mork-drum': model('Mork', 'Drum', 'magazine', 5, 8, -8, 0, 11),
  'lind-stack': model('Lind', 'Stack', 'magazine', 4, 3, 0, -18, 5),
  'svale-short': model('Svale', 'Short', 'barrel', 4, -6, 12, 18),
  'mork-bull': model('Mork', 'Bull', 'barrel', 6, 14, -12, 0),
  'lind-flute': model('Lind', 'Flute', 'barrel', 5, -3, 2, -26),
  'mork-eclipse': model('Mork', 'Eclipse', 'sight', 7, 12, -9, -34),
  'lind-prism': model('Lind', 'Prism', 'sight', 6, -4, 6, -46),
  'svale-twin': model('Svale', 'Twin Feed', 'magazine', 6, -5, 14, 8, 6),
  'lind-vault': model('Lind', 'Vault', 'magazine', 7, 0, -6, -14, 12),
  'mork-breaker': model('Mork', 'Breaker', 'barrel', 8, 16, -8, 21),
  'lind-swell': model('Lind', 'Swell', 'sight', 7, 4, -7, -54),
  'mork-reef': model('Mork', 'Reef', 'magazine', 8, 11, -11, 6, 8),
  'svale-echo': model('Svale', 'Echo', 'barrel', 8, -9, 16, -6),
  'svale-whistle': model('Svale', 'Whistle', 'barrel', 6, -8, 9, -18),
} as const
export type ModelId = keyof typeof MODEL
export const modelIds = Object.keys(MODEL) as ModelId[]
export function partModel(id: string) {
  return Object.hasOwn(MODEL, id) ? MODEL[id as ModelId] : undefined
}
const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)
export function traits(id: ModelId, barrelBonus: number) {
  const part = MODEL[id]
  const labels = [
    part.slot === 'barrel' && signed(Math.round(barrelBonus * 100)) + '% base damage',
    part.capacity && signed(part.capacity) + ' rounds',
    part.hit && signed(part.hit) + '% hit power',
    part.rate && signed(part.rate) + '% fire rate',
    part.spread && signed(part.spread) + '% spread',
  ]
  return labels.filter(Boolean).join(' · ')
}
