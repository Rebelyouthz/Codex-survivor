import { BODY_SLOTS, ITEMS, RARITIES, type Item, type ProgressionState } from './progression.ts'
import { quality } from './equipment.ts'
import {
  cutOf,
  isWear,
  SET_IDS,
  SETS,
  statName,
  STATS,
  WEAR,
  WEAR_KINDS,
  written,
  type GearStat,
  type SetId,
  type WearKind,
} from './sets.ts'
export type WearSlot = (typeof BODY_SLOTS)[number]
export type Outfit = Partial<Record<WearSlot, Item>>
type Inventory = ProgressionState['inventory']
export const stitches = Object.fromEntries(WEAR_KINDS.map((kind) => [kind, WEAR[kind].set])) as Record<WearKind, SetId>
export const isWearSlot = (slot: string): slot is WearSlot => BODY_SLOTS.some((k) => k === slot)
export const family = (item: Item) => stitches[item.kind as WearKind]
export function outfit(inventory: Inventory, preview?: Item) {
  const result: Outfit = {}
  for (const slot of BODY_SLOTS) {
    const item =
      preview && ITEMS[preview.kind].slot === slot
        ? preview
        : inventory.items.find((i) => i.id === inventory.equipped[slot])
    if (item && ITEMS[item.kind].slot === slot) result[slot] = item
  }
  return result
}
export const accents = [0xc0cbd2, 0x68fa92, 0x54a9ff, 0xd78aff, 0xffac3a, 0x57ffef, 0xff344d] as const
export const gem = (i: Item) => accents[RARITIES.indexOf(i.rarity)]
export type Stats = Record<GearStat, number>
const blank = () => Object.fromEntries(STATS.map((key) => [key, 0])) as Stats

/** What one piece gives as it is now, before any set or rune. */
export function pieceStats(item: Item, total = blank()): Stats {
  if (!isWear(item.kind)) return total
  const { plain, scaled } = cutOf(item.kind)
  const q = quality(item)
  // Each level adds 8 % of the bare piece and each rarity a quarter of it, so every blow of the hammer shows.
  const scale = 1 + (item.level - 1) * 0.08 + RARITIES.indexOf(item.rarity) * 0.25
  if (plain) {
    const [base, level, fine] = plain.health
    total.health += base + item.level * level + Math.round(q * fine)
  }
  for (const key of STATS) {
    const gain = scaled?.[key]
    // Health and guard are whole points; everything else keeps its fractions.
    if (gain) total[key] += key === 'health' || key === 'guard' ? Math.round(gain * scale) : gain * scale
  }
  return total
}
export function outfitStats(worn: Outfit) {
  const total = blank()
  const sets = Object.fromEntries(SET_IDS.map((id) => [id, 0])) as Record<SetId, number>
  for (const slot of BODY_SLOTS) {
    const item = worn[slot]
    if (!item) continue
    sets[family(item)]++
    pieceStats(item, total)
    if (item.runeId) total.health += slot === 'armor' ? 12 : 3
  }
  for (const id of SET_IDS) {
    if (sets[id] >= 2) for (const key of STATS) total[key] += SETS[id].two[key] ?? 0
    if (sets[id] >= 6 && SETS[id].six) for (const key of STATS) total[key] += SETS[id].six?.[key] ?? 0
    if (sets[id] >= 4) for (const key of STATS) total[key] += SETS[id].four[key] ?? 0
  }
  return { ...total, sets, kestrel: sets.Kestrel, bastion: sets.Bastion }
}
export function gearGuide(kind: WearKind, rarity: Item['rarity'] = 'Common') {
  return wornGuide({ kind, id: 'preview', rarity, level: 1, tier: 1, mods: {} })
}
export function wornGuide(item: Item) {
  const profile = pieceStats(item)
  return (
    family(item) +
    ' · ' +
    STATS.filter((key) => profile[key])
      .map((key) => '+' + written(key, profile[key]) + ' ' + statName[key])
      .join(' · ')
  )
}
