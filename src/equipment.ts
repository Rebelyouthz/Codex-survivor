import { RARITIES, type Item } from './progression.ts'
import type { WeaponId } from './combat.ts'

export const weapons: Record<string, WeaponId> = {
  sun: 'sun',
  storm: 'storm',
  prism: 'prism',
  frost: 'frost',
  katana: 'katana',
  smg: 'smg',
  rifle: 'rifle',
  pistol: 'pistol',
  shotgun: 'shotgun',
  machinegun: 'machineGun',
  launcher: 'rocket',
}

export const quality = (item?: Item) => (item ? (item.level - 1) * 0.055 + RARITIES.indexOf(item.rarity) * 0.08 : 0)
export function weaponBonuses(items: readonly Item[], item?: Item) {
  const fitted = items
    .filter((part) => part.id === item?.runeId || Object.values(item?.mods ?? {}).includes(part.id))
    .reduce((bonus, part) => bonus + quality(part) * 0.5, 0)
  return {
    damage: 1 + quality(item) + fitted + Number(!!(item?.mods.edge || item?.mods.barrel)) * 0.12,
    speed: item?.mods.wrap || item?.mods.muzzle ? 1.12 : 1,
    magazine: item?.mods.magazine ? 4 : 0,
    precision: item?.mods.sight ? 0.68 : 1,
  }
}
