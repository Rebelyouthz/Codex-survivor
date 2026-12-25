import type { CardDefinition, Projectile } from './combat.ts'

export const fieldActions = {
  flareguard: { name: 'Backlight', tint: '#ffca66', ticks: 1, recharge: 10 },
  backtrace: { name: 'Retrace', tint: '#72eddd', ticks: 1, recharge: 13 },
  tuningfork: { name: 'Tuning Fork', tint: '#a7c7ff', ticks: 1, recharge: 14 },
} as const
export type FieldAction = keyof typeof fieldActions
export const isAction = (id: string): id is FieldAction => Object.hasOwn(fieldActions, id)
export const actionCards: CardDefinition[] = [
  {
    id: 'flareguard',
    title: 'Backlight',
    rarity: 'Rare',
    kind: 'stat',
    description: 'Turn incoming shots away from Liv, keeping their speed. Boss volleys resist the flash.',
  },
  {
    id: 'backtrace',
    title: 'Retrace',
    rarity: 'Epic',
    kind: 'stat',
    description: 'Return to where you stood 0.8 s ago. A blocked path cancels the return and keeps the charge.',
  },
  {
    id: 'tuningfork',
    title: 'Tuning Fork',
    rarity: 'Rare',
    kind: 'stat',
    description:
      'Shatter the nearest stone or ore node, striking nearby foes. Without a node the nearest foe becomes the centre.',
  },
]
export const cooldown = (id: FieldAction, weight: number) =>
  Math.max(4, fieldActions[id].recharge - 0.75 * (weight - 1))
export const flashRadius = (weight: number) => 4 + 0.48 * weight
export const traceGuard = (weight: number) => 0.16 + 0.04 * weight
export const forkRadius = (weight: number) => 2.1 + 0.2 * weight
export const forkHit = (weight: number) => 31 + 9 * weight
export function actionMetric(id: FieldAction, weight: number) {
  const item =
    id === 'backtrace'
      ? 'Rewind 0.8 s · ' + traceGuard(weight).toFixed(2) + ' s guard'
      : id === 'flareguard'
        ? 'Deflect shots · ' + flashRadius(weight).toFixed(1) + ' m radius'
        : Math.round(forkHit(weight)) + ' dmg · ' + forkRadius(weight).toFixed(1) + ' m pulse'
  return item + ' · ' + Number(cooldown(id, weight).toFixed(2)) + '\u00a0s\u00a0cooldown'
}
type Point = { x: number; y: number }
export class Footprints {
  private readonly path = Array.from({ length: 48 }, () => ({ x: 0, y: 0 }))
  private next = 0
  private count = 0
  reset() {
    this.next = this.count = 0
  }
  record(p: Point) {
    const slot = this.path[this.next]
    slot.x = p.x
    slot.y = p.y
    this.next = (this.next + 1) % this.path.length
    if (this.count < this.path.length) this.count++
  }
  get destination() {
    return this.count === this.path.length ? this.path[this.next] : undefined
  }
}
export function flash(shots: readonly Projectile[], p: Point, radius: number) {
  let count = 0
  for (const shot of shots) {
    if (!shot.active || shot.friendly || shot.bossVolley) continue
    const dx = shot.x - p.x,
      dy = shot.y - p.y,
      d2 = dx * dx + dy * dy
    if (d2 > radius * radius || dx * shot.vx + dy * shot.vy >= 0) continue
    const speed = Math.hypot(shot.vx, shot.vy) / Math.sqrt(d2)
    shot.vx = dx * speed
    shot.vy = dy * speed
    shot.guide = undefined
    count++
  }
  return count
}
