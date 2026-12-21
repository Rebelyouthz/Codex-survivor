import type { CombatEvent } from './combat.ts'

// Both the painted warning and the fixed tick hit test use this same sector.
export const claw = { reach: 2.24, halfAngle: 1.04, windup: 0.54, recovery: 0.42 }
export function inClaw(dx: number, dy: number, x: number, y: number) {
  const d2 = dx * dx + dy * dy
  return d2 <= claw.reach ** 2 && dx * x + dy * y >= Math.cos(claw.halfAngle) * Math.sqrt(d2)
}

export function hunterFall(e: CombatEvent) {
  if (e.powerId === 'meteor') return 'crush'
  if (e.element === 'electric') return 'shock'
  if (e.element === 'ice' || e.source === 'shatter') return 'freeze'
  if (!e.powerId && e.weapon === 'rocket') return 'blast'
  if (e.element === 'fire' || e.element === 'poison') return 'wither'
  if (!e.powerId && (e.weapon === 'katana' || e.weapon === 'sun')) return 'slice'
  if (!e.powerId && (e.weapon === 'shotgun' || e.weapon === 'machineGun')) return 'blast'
  return e.zone === 'head' ? 'snap' : e.zone === 'leg' ? 'kneel' : 'fold'
}
