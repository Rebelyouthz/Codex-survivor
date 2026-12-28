import type { CombatEvent, Enemy } from './combat.ts'

export function isWeaver(e: Pick<Enemy, 'kind'|'bug'|'breed'|'guise'|'hunter'|'gilded'|'practiceDummy'>) {
  return (e.kind === 'ram' || e.kind === 'brute') && !e.bug && !e.breed && !e.guise && !e.hunter && !e.gilded && !e.practiceDummy
}

export function weaverEvent(e: CombatEvent) {
  return (e.enemyKind === 'ram' || e.enemyKind === 'brute') && !e.bug && !e.breed && !e.guise && !e.hunter && !e.gilded && !e.practiceDummy
}

// Bits 0–3 and 4–7 run front to back on the two sides, as on the rig.
export function legLoss(mask: number) {
  mask -= (mask >>> 1) & 0x55
  mask = (mask & 0x33) + ((mask >>> 2) & 0x33)
  return (mask + (mask >>> 4)) & 15
}

export function legSpeed(mask = 0) {
  return mask ? Math.max(0.23, 1 - 0.095 * legLoss(mask)) : 1
}

/** Resolve the contact on the facing at impact. A locked rush can be flanked.
 * Aim from the side to remove walking legs, or intercept a raised hook.
 * A missing target never redirects the blow through the body to the far side. */
export function legStrike(
  e: Enemy,
  toPlayerX: number,
  toPlayerY: number,
  dx: number,
  dy: number,
  zone: CombatEvent['zone'],
  lever: number,
  blade: boolean,
  impact: number,
) {
  if (zone === 'head' || impact <= 0) return -1
  const locked = e.kind === 'ram' && (e.telegraph > 0 || e.chargeTime)
  const yaw = locked ? Math.atan2(e.chargeX ?? 0, e.chargeY ?? 0) : Math.atan2(toPlayerX, toPlayerY)
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const front = -(sin * dx + cos * dy)
  const side = sin * dy - cos * dx
  // The bullet's signed chord is measured perpendicular to its travel.
  const across = side - front * lever
  const base = (across || (e.id % 2 ? -1 : 1)) < 0 ? 0 : 4
  const mask = e.missingLegs ?? 0
  const raised = e.telegraph > 0 && e.telegraph < (e.kind === 'ram' ? 0.53 : 0.39) && front > 0.52
  const outside = Math.abs(across) >= 0.55
  if (!raised && zone !== 'leg' && !outside && !(blade && zone === 'arm')) return -1
  const row = raised && !outside ? 0 : front < -0.5 ? 3 : front < 0.25 || Math.abs(across) > 0.85 ? 2 : outside ? 1 : 0
  if (raised && !outside) {
    if (!(mask & (1 << base))) return base
    return mask & (1 << (4 - base)) ? -1 : 4 - base
  }
  // An edge travelling across the flank can catch the next leg in its path.
  for (let distance = 0; distance < 4; distance++) {
    for (let sign = 1; sign >= -1; sign -= 2) {
      const r = row + sign * distance
      if (r >= 0 && r < 4 && !(mask & (1 << (base + r)))) return base + r
    }
  }
  return -1
}
