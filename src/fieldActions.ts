import { rites, isFieldRite, riteMetric } from './fieldTalismans.ts'
import { arcana, arcaneMetric, arcaneStats, isArcanum } from './arcana.ts'
import type { CardDefinition, Projectile } from './combat.ts'

export const openCards = [
  { id: 'earthdrum', title: 'Earth Drum', kind: 'stat', rarity: 'Uncommon',
    description: 'Strike the drum. A shock wave hits nearby foes and drives them away. Bosses hold their ground.' },
  { id: 'windboot', title: 'Wind Boots', kind: 'stat', rarity: 'Uncommon',
    description: 'Walk faster. A dash or four seconds on the move gives an extra burst of speed.' },
] as const satisfies readonly CardDefinition[]
export const earnedCards = [
  { id: 'hawkeye', title: 'Hawk Eye', kind: 'stat', rarity: 'Rare',
    description: 'Manual hits deal bonus damage to enemies above 90% health or at least 6 m away. Meeting both conditions counts once.' },
  { id: 'greenward', title: 'Green Ward', kind: 'stat', rarity: 'Rare',
    description: 'Raise a shield of leaves. It absorbs damage until the leaves fall.' },
  { id: 'nightglass', title: 'Nightglass', kind: 'stat', rarity: 'Epic',
    description: 'A dark moon calls down spears of light, marking each impact before it falls.' },
  { id: 'luckycoin', title: 'Lucky Coin', kind: 'stat', rarity: 'Rare',
    description: 'Gain luck and critical hit chance. Picking up coins briefly improves that chance.' },
  { id: 'ironheart', title: 'Iron Heart', kind: 'stat', rarity: 'Rare',
    description: 'Raise maximum health, heal immediately and harden against damage at low health.' },
] as const satisfies readonly CardDefinition[]

export const fieldActions = {
  ...arcana,
  ...rites,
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
    description: 'Turn incoming shots away from Liv. Boss volleys resist the flash.',
  },
  {
    id: 'backtrace',
    title: 'Retrace',
    rarity: 'Epic',
    kind: 'stat',
    description: 'Return to an earlier position. A blocked path cancels the return and keeps the charge.',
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
export const cooldown = (id: FieldAction, weight: number, reduction = 0) =>
  Math.max(4, fieldActions[id].recharge - 0.75 * (weight - 1)) * (1 - 0.05 * reduction)
export const flashRadius = (weight: number) => 4 + 0.48 * weight
export const traceGuard = (weight: number) => 0.16 + 0.04 * weight
export const forkRadius = (weight: number) => 2.1 + 0.2 * weight
export const forkHit = (weight: number) => 31 + 9 * weight
export function actionMetric(id: FieldAction, weight: number, reach = 0, force = 0, width = 0, reduction = 0, bonus = 0, recovery = 1) {
  const item = isFieldRite(id) ? riteMetric(id, weight, { p1: reach, p2: force, p3: width, p4: bonus }) :
    isArcanum(id) ? arcaneMetric(id, arcaneStats(id, weight, reach, force, width, bonus)) :
    id === 'backtrace'
      ? 'Rewind ' + (0.8 + 0.1 * reach).toFixed(1) + ' s · ' + (traceGuard(weight) + 0.05 * force).toFixed(2) + ' s guard'
      : id === 'flareguard'
        ? 'Deflect shots · ' + (flashRadius(weight) + 0.5 * reach).toFixed(1) + ' m radius'
        : Math.round(forkHit(weight) + 8 * force) + ' dmg · ' + (forkRadius(weight) + 0.3 * width).toFixed(1) + ' m pulse'
  return item + ' · ' + Number((recovery * cooldown(id, weight, reduction)).toFixed(2)) + '\u00a0s\u00a0cooldown'
}
type Point = { x: number; y: number }
export class Footprints {
  private readonly path = Array.from({ length: 60 }, () => ({ x: 0, y: 0 }))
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
    return this.at(0)
  }
  at(depth: number) {
    const ticks = 48 + depth * 6
    return this.count >= ticks ? this.path[(this.next + this.path.length - ticks) % this.path.length] : undefined
  }
}
export function flash(shots: readonly Projectile[], p: Point, radius: number, speedScale = 1) {
  let count = 0
  for (const shot of shots) {
    if (!shot.active || shot.friendly || shot.bossVolley) continue
    const dx = shot.x - p.x,
      dy = shot.y - p.y,
      d2 = dx * dx + dy * dy
    if (d2 > radius * radius || dx * shot.vx + dy * shot.vy >= 0) continue
    const speed = speedScale * Math.hypot(shot.vx, shot.vy) / Math.sqrt(d2)
    shot.vx = dx * speed
    shot.vy = dy * speed
    shot.guide = undefined
    count++
  }
  return count
}
