import { cuts } from './choke.ts'
import { fittedGems, gemKind, gemBonus } from './paths.ts'
import { LEVELS_PER_TIER, RARITIES, type Item } from './progression.ts'
import { WEAPON_SPECS, type WeaponId } from './combat.ts'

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

/**
 * What gear is worth. Bare weapons start modest and every forge level, rarity
 * grade and fitted part counts for a lot, so the build grows from upgrades.
 */
export const GEAR = {
  /** A bare weapon's damage, before any upgrade. */
  base: 0.88,
  /** Per forge level and per rarity grade. */
  level: 0.09,
  rarity: 0.12,
  /** Share of a fitted part's or rune's own quality, plus a flat gain per fitted piece. */
  fitted: 0.7,
  piece: 0.04,
  /** Edge or barrel, wrap or muzzle, magazine and sight. */
  edge: 0.2,
  speed: 1.18,
  magazine: 6,
  feed: 1.06,
  sight: 0.6,
  /** Hit points from a guard. */
  guard: 16,
  /** How many forge levels each tier holds before it can ascend. */
  levelsPerTier: LEVELS_PER_TIER,
}

export const quality = (item?: Item) =>
  item ? (item.level - 1) * GEAR.level + RARITIES.indexOf(item.rarity) * GEAR.rarity : 0
export function weaponBonuses(items: readonly Item[], item?: Item) {
  let damage = 1,
    speed = 1
  for (const n of fittedGems(item)) {
    const kind = gemKind(n)
    const factor = 1 + gemBonus(n, true) / 100
    if (kind === 2 || (kind === 0 && item?.kind === 'katana')) damage *= factor
    if (kind === 2 || kind === 1) speed *= factor
  }
  const rail = item?.patterns?.barrel
  const cost = item?.patterns?.magazine
    ? Math.round((WEAPON_SPECS[weapons[item.kind]].magazine + GEAR.magazine) * 0.1)
    : 0
  const fitted = items
    .filter((part) => part.id === item?.runeId || Object.values(item?.mods ?? {}).includes(part.id))
    .reduce((bonus, part) => bonus + quality(part) * GEAR.fitted + GEAR.piece, 0)
  return {
    damage:
      damage * (GEAR.base + quality(item) + fitted + Number(!!(item?.mods.edge || item?.mods.barrel)) * GEAR.edge),
    speed:
      speed *
      (rail ? 0.92 : 1) *
      (item?.mods.muzzle ? cuts[item.choke ?? 'echo'].rate : item?.mods.wrap ? GEAR.speed : 1) *
      (item?.mods.magazine ? GEAR.feed : 1),
    magazine: item?.mods.magazine ? GEAR.magazine - cost : 0,
    precision: item?.mods.sight ? GEAR.sight : 1,
  }
}
