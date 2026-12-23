import type { Good } from './goods.ts'

/**
 * What Liv may pack before she leaves, paid with goods she carried home. Two things fit in the
 * bag. They last one expedition, so there is always a use for the next armful of wood.
 */
export const PACKED_AT_ONCE = 2
export type ProvisionId = 'broth' | 'edge' | 'loads' | 'signs' | 'clover' | 'grease'
export type Provision = {
  title: string
  gain: string
  cost: Partial<Record<Good, number>>
  health?: number
  blade?: number
  rate?: number
  luck?: number
  speed?: number
  rerolls?: number
}
export const PROVISIONS: Record<ProvisionId, Provision> = {
  broth: { title: 'Marrow broth', gain: '+25 health', cost: { wood: 10, essence: 6 }, health: 25 },
  edge: { title: 'Fresh edge', gain: '+15% katana damage', cost: { stone: 14, ore: 4 }, blade: 0.15 },
  loads: { title: 'Hand loads', gain: '+8% attack speed', cost: { scrap: 45, ore: 6 }, rate: 0.08 },
  signs: { title: 'Trail signs', gain: '+1 redraw of the cards', cost: { wood: 14, scrap: 25 }, rerolls: 1 },
  clover: { title: 'Pressed clover', gain: '+4 luck', cost: { essence: 14, stone: 8 }, luck: 4 },
  grease: { title: 'Boot grease', gain: '+5% speed', cost: { wood: 8, scrap: 30 }, speed: 0.26 },
}
export const PROVISION_IDS = Object.keys(PROVISIONS) as ProvisionId[]
export const isProvision = (id: unknown): id is ProvisionId => typeof id === 'string' && Object.hasOwn(PROVISIONS, id)

type Stock = Readonly<Record<Good, number>>
/** Those of the chosen things she can pay for, in the order they were chosen. */
export function affordable(chosen: readonly ProvisionId[], stock: Stock): ProvisionId[] {
  const left = { ...stock }
  return chosen.slice(0, PACKED_AT_ONCE).filter((id) => {
    const cost = Object.entries(PROVISIONS[id].cost) as [Good, number][]
    if (cost.some(([good, need]) => left[good] < need)) return false
    for (const [good, need] of cost) left[good] -= need
    return true
  })
}
/** The sum of what lies in the bag. */
export function packedGains(packed: readonly ProvisionId[]) {
  const sum = { health: 0, blade: 0, rate: 0, luck: 0, speed: 0, rerolls: 0 }
  for (const id of packed)
    for (const key of Object.keys(sum) as (keyof typeof sum)[]) sum[key] += PROVISIONS[id][key] ?? 0
  return sum
}
