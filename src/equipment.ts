import { partModel } from './makers.ts'
import { cuts } from './choke.ts'
import { fittedGems, gemKind, gemBonus } from './paths.ts'
import { isBullet } from './penetration.ts'
import { ITEMS, LEVELS_PER_TIER, RARITIES, type Item, type Skill } from './progression.ts'
import { WEAPON_SPECS, type WeaponId } from './combat.ts'

export const weapons: Record<string, WeaponId> = {
  longbow:'longbow', crossbow:'crossbow', revolver:'revolver', blunderbuss:'blunderbuss',
  chakram:'chakram', railgun:'railgun', repeater:'repeater',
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

/** A set belongs to a single gun. Inspect actual attachments, never spares,
 * and leave the rune and gem slots independent of the mechanical build. */
export function specialistFit(items: readonly Item[], weapon: Item, skills: readonly Skill[]) {
  const slots = ITEMS[weapon.kind].mods
  if (!slots || !isBullet(weapons[weapon.kind])) return
  const rails = slots.filter(s => s === 'sight' || s === 'magazine' || s === 'barrel')
  if (rails.length < 2) return
  const mounted = slots.map(slot => {
    const id = weapon.mods[slot]
    return id ? items.find(i => i.id === id && ITEMS[i.kind].slot === slot) : undefined
  })
  const missing = slots.filter((_, i) => !mounted[i])
  const brands = rails.map(s => partModel(mounted[slots.indexOf(s)]?.kind ?? '')?.maker)
  const maker = brands.every(b => b === brands[0]) ? brands[0] : undefined
  const training = (['critical', 'headhunter'] as const).filter(s => !skills.includes(s))
  return { maker, rails, missing, training, active: !!maker && !missing.length && !training.length }
}

/**
 * What gear is worth. Bare weapons start modest and every forge level, rarity
 * grade and fitted part counts for a lot, so the build grows from upgrades.
 */
export const GEAR = {
  /** A bare weapon's damage, before any upgrade. */
  base: 0.8,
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
  const rail = item?.mods.barrel && item.patterns?.barrel
  const mounted = Object.values(item?.mods ?? {})
  let fitted = 0
  let capacity = item?.mods.magazine ? GEAR.magazine : 0
  let feed = item?.mods.magazine ? GEAR.feed : 1
  let precision = item?.mods.sight ? GEAR.sight : 1
  for (const part of items) {
    if (part.id !== item?.runeId && !mounted.includes(part.id)) continue
    fitted += quality(part) * GEAR.fitted + GEAR.piece
    const model = partModel(part.kind)
    if (!model || item?.mods[model.slot] !== part.id) continue
    // A maker's model replaces the standard fitting on this rail.
    if (model.slot === 'magazine') {
      capacity = model.capacity
      feed = 1
    }
    damage *= 1 + model.hit / 100
    speed *= 1 + model.rate / 100
    precision *= (1 + model.spread / 100) / (model.slot === 'sight' ? GEAR.sight : 1)
  }
  const cost = item?.mods.magazine && item.patterns?.magazine
    ? Math.round((WEAPON_SPECS[weapons[item.kind]].magazine + capacity) * 0.1)
    : 0
  return {
    damage:
      damage * (GEAR.base + quality(item) + fitted + Number(!!(item?.mods.edge || item?.mods.barrel)) * GEAR.edge),
    speed:
      speed *
      (rail ? 0.92 : 1) *
      (item?.mods.muzzle ? cuts[item.choke ?? 'echo'].rate : item?.mods.wrap ? GEAR.speed : 1) *
      feed,
    magazine: capacity - cost,
    precision,
  }
}
