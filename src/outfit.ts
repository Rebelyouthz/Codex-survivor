import { BODY_SLOTS, ITEMS, RARITIES, type Item, type ProgressionState } from './progression.ts'
import { quality } from './equipment.ts'
export type WearSlot = (typeof BODY_SLOTS)[number]
export type Outfit = Partial<Record<WearSlot, Item>>
type Inventory = ProgressionState['inventory']
export const stitches = {
  armor: 'Bastion',
  mantle: 'Kestrel',
  trousers: 'Kestrel',
  greaves: 'Bastion',
  boots: 'Kestrel',
  sabatons: 'Bastion',
  amulet: 'Kestrel',
  seal: 'Bastion',
  rings: 'Kestrel',
  bands: 'Bastion',
  earrings: 'Kestrel',
  studs: 'Bastion',
} as const
export const isWearSlot = (slot: string): slot is WearSlot => BODY_SLOTS.some((k) => k === slot)
export const family = (item: Item) => stitches[item.kind as keyof typeof stitches]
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
export const bonuses = {
  health: 'HP',
  guard: 'Guard',
  speed: 'speed rating',
  rate: '% rate',
  damage: '% power',
  reach: 'm pickup',
} as const
export function outfitStats(worn: Outfit) {
  let health = 0,
    guard = 0,
    speed = 0,
    rate = 0,
    damage = 0,
    reach = 0,
    kestrel = 0,
    bastion = 0
  for (const slot of BODY_SLOTS) {
    const item = worn[slot]
    if (!item) continue
    if (family(item) === 'Kestrel') kestrel++
    else bastion++
    const q = quality(item)
    const scale = 1 + q * 0.5
    switch (item.kind) {
      case 'armor':
        health += 14 + item.level * 4 + Math.round(q * 55)
        break
      case 'mantle':
        health += 9 + item.level * 2 + Math.round(q * 24)
        speed += 0.12 * scale
        break
      case 'trousers':
        rate += 3.5 * scale
        break
      case 'greaves':
        health += Math.round(16 * scale)
        break
      case 'boots':
        speed += 0.22 * scale
        break
      case 'sabatons':
        guard += Math.round(12 * scale)
        break
      case 'amulet':
        reach += 0.55 * scale
        break
      case 'seal':
        health += Math.round(13 * scale)
        break
      case 'rings':
        rate += 4 * scale
        break
      case 'bands':
        damage += 6 * scale
        break
      case 'earrings':
        damage += 4 * scale
        break
      case 'studs':
        guard += Math.round(10 * scale)
        break
    }
    if (item.runeId) health += slot === 'armor' ? 12 : 3
  }
  if (kestrel >= 2) reach += 0.5
  if (bastion >= 2) health += 14
  if (kestrel >= 4) speed += 0.18
  if (bastion >= 4) guard += 15
  return { health, guard, speed, rate, damage, reach, kestrel, bastion }
}
export const setNotes = {
  Kestrel: ['+0.5 m pickup', '+0.18 speed rating', 'Perfect dash refunds half its cooldown'],
  Bastion: ['+14 HP', '+15 guard', 'Parry releases a force wave'],
}
export function gearGuide(kind: keyof typeof stitches) {
  const slot = ITEMS[kind].slot
  const profile = outfitStats({ [slot]: { kind, id: 'preview', rarity: 'Common', level: 1, tier: 1, mods: {} } })
  return (
    stitches[kind] +
    ' · ' +
    (Object.keys(bonuses) as (keyof typeof bonuses)[])
      .filter((key) => profile[key])
      .map((key) => '+' + profile[key] + ' ' + bonuses[key])
      .join(' · ')
  )
}
