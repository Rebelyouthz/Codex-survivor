import { isWear, WEAR } from './sets.ts'
import type { Item } from './progression.ts'

export const BAG_ORDERS = ['Rarity', 'Level', 'Newest', 'In use', 'Set', 'Locked'] as const
export type BagOrder = (typeof BAG_ORDERS)[number]

export function itemSet(item: Item) {
  return isWear(item.kind) ? WEAR[item.kind].set : ''
}

/** Only reorder the visible pool. Fitting defaults, comparison targets and meld donors
 * keep their existing priority. Stable ties inherit the bench's rarity order. */
export function orderBag(
  pool: readonly Item[],
  order: BagOrder,
  acquired: readonly Item[],
  carried: ReadonlySet<string | undefined>,
  fitted: ReadonlySet<string>,
) {
  switch (order) {
    case 'Rarity':
      return pool
    case 'Level':
      return [...pool].sort((a, b) => b.level - a.level)
    case 'Newest': {
      const visible = new Set(pool.map((i) => i.id))
      return acquired.filter((i) => visible.has(i.id)).reverse()
    }
    case 'In use': {
      const score = (item: Item) => (carried.has(item.id) ? 2 : fitted.has(item.id) ? 1 : 0)
      return [...pool].sort((a, b) => score(b) - score(a))
    }
    case 'Set':
      return [...pool].sort((a, b) => {
        const x = itemSet(a),
          y = itemSet(b)
        return x && y ? x.localeCompare(y) : Number(!!y) - Number(!!x)
      })
    case 'Locked':
      return [...pool].sort((a, b) => Number(!!b.protected) - Number(!!a.protected))
  }
}
