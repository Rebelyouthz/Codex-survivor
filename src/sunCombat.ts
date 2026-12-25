import { WEAPON_SPECS, type CombatOptions, type WeaponId, type ElementId } from './combat.ts'
import { planDemise } from './demise.ts'

export function sunKit(kit: CombatOptions) {
  const gun = kit.starter && kit.starter !== 'katana' ? kit.starter : 'pistol'
  const spec = WEAPON_SPECS[gun]
  const bonus = (id: WeaponId) =>
    Math.max(0.92, Math.min(1.52, Math.sqrt((kit.damageMultiplier ?? 1) * (kit.bonuses?.[id]?.damage ?? 1))))
  const period = Math.max(
    0.08,
    spec.cadence / Math.min(1.25, (kit.bonuses?.[gun]?.speed ?? 1) * (kit.attackSpeed ?? 1)),
  )
  const ammo = kit.ammo
  const element: ElementId =
    gun === 'frost'
      ? 'ice'
      : gun === 'storm'
        ? 'electric'
        : gun === 'flame' || gun === 'sun'
          ? 'fire'
          : ammo === 'fire' || ammo === 'ice' || ammo === 'poison' || ammo === 'electric'
            ? ammo
            : 'physical'
  const spread = spec.pellets > 1
  const power =
    Math.min(61, Math.max(41, (0.55 * spec.damage * spec.pellets) / spec.cadence)) * spec.cadence * bonus(gun)
  return {
    gun,
    period,
    element,
    blade: kit.bladeElement ?? 'physical',
    spread,
    health: Math.round(Math.min(165, Math.max(100, kit.maxHealth ?? 100))),
    damage(bullet: boolean, heavy: boolean, distance: number) {
      if (!bullet) return (heavy ? 49 : 29) * bonus('katana')
      const fraction = spread ? Math.max(0.39, Math.min(1, 1.3 - distance * 0.086)) : 1
      return power * (spread ? Math.ceil(spec.pellets * fraction) / spec.pellets : 1)
    },
    secondary(distance: number, dot: number, fromFirst: number) {
      if (gun === 'rocket' || gun === 'mortar') return fromFirst < 3.6 ? 0.8 - fromFirst * 0.15 : 0
      if (element === 'electric' && fromFirst < 4.2) return 0.43
      if (spread && distance < 8 && dot > Math.cos(spec.spread)) return 0.44
      if ((gun === 'rifle' || gun === 'prism' || kit.ammo === 'armor') && dot > 0.996) return 0.68
      return 0
    },
  }
}

export function sunDeath(
  weapon: WeaponId,
  element: ElementId,
  combo: number,
  dir: number,
  heading: number,
  boss: boolean,
  distance: number,
  seed: number,
) {
  const side = Math.sin(dir - heading)
  const zone = boss || combo === 3 ? 'head' : weapon === 'katana' ? (combo === 2 ? 'leg' : 'arm') : 'core'
  return planDemise(
    {
      type: 'kill',
      targetId: seed,
      x: 0,
      y: 0,
      z: 0,
      power: 1,
      dx: Math.sin(dir),
      dy: Math.cos(dir),
      weapon,
      element,
      zone,
      eccentricity: side,
      bladeStep: combo,
    },
    { height: boss ? 3.6 : 1.9, inside: 'blood' },
    seed,
    distance,
  )
}

// Require release after the opening, so holding fire cannot choose a finisher.
export function finishInput(age: number, armed: boolean, blade: boolean, shot: boolean) {
  if (age >= 3.65) return 'miss'
  if (age < 0.36 || !armed) return
  if (blade) return 'blade'
  if (shot) return 'shot'
}
