import type { Enemy, Projectile, ElementId } from './combat.ts'
import { bodyKey, lineDistance } from './forms.ts'

export type Point = { x: number; y: number }
export function reflect(ray: Point, normal: Point, out: Point) {
  const dot = ray.x * normal.x + ray.y * normal.y
  const k = (2 * dot) / (normal.x ** 2 + normal.y ** 2)
  if (!Number.isFinite(k) || dot >= 0) {
    out.x = -ray.x
    out.y = -ray.y
  } else {
    out.x = ray.x - k * normal.x
    out.y = ray.y - k * normal.y
  }
  return out
}

export const spearTime = (quick: boolean) => (quick ? 9 : 18)
export const wireTime = (long: boolean) => (long ? 216 : 144)
export const wireDamage = (sharp: boolean) => (sharp ? 1.05 : 0.8)
export const bankDamage = (silver: boolean) => (silver ? 0.7 : 0.5)
export const beamRange = (second: boolean) => (second ? 9 : 11)
export const recallDamage = (broad: boolean) => (broad ? 0.8 : 0.6)
export const heavy = (e: Enemy) => e.kind === 'brute' || e.kind === 'boss' || e.kind === 'ram'
export function pinTogether(first: Enemy, last: Enemy) {
  const dx = last.x - first.x,
    dy = last.y - first.y
  const strength = Math.min(9, Math.hypot(dx, dy) * 3) / (Math.hypot(dx, dy) || 1)
  for (const target of [first, last]) {
    if (heavy(target)) target.stagger = Math.max(target.stagger ?? 0, 0.32)
    else {
      const amount = target === first ? strength : -strength
      target.knockX += dx * amount
      target.knockY += dy * amount
    }
  }
}
const point = () => ({ x: 0, y: 0 })
function wire() {
  return {
    corners: [point(), point(), point()],
    edge: [point(), point(), point()],
    seen: new Set<number>(),
    size: 0,
    ends: 0,
    start: 0,
    damage: 0,
    element: 'physical' as ElementId,
  }
}
type Cut = (e: Enemy, amount: number, element: ElementId, dx: number, dy: number) => void

/** A half-made line is separate from the live traps. Primary arrows only. */
export class Weaver {
  readonly pins = [point(), point()]
  readonly wires = Array.from({ length: 8 }, wire)
  count = 0
  activeUntil = 0
  private next = 0
  private expires = 0
  clear() {
    this.activeUntil = this.next = this.count = 0
    for (const w of this.wires) w.size = 0
  }
  anchor(arrow: Projectile, tick: number, long: boolean, sharp: boolean) {
    if ((arrow.sideStrength ?? 1) < 1 || arrow.weapon !== 'foldbow') return
    const n = arrow.mainForm ? 3 : 2
    if (tick >= this.expires || this.count >= n) this.count = 0
    if (this.count < n - 1) {
      const a = this.pins[this.count++]
      a.x = arrow.x
      a.y = arrow.y
      this.expires = tick + 300
      return
    }
    const w = this.wires[this.next]
    this.next = (this.next + 1) % this.wires.length
    w.seen.clear()
    w.size = n
    w.start = tick
    w.ends = tick + wireTime(long)
    this.activeUntil = Math.max(this.activeUntil, w.ends)
    w.damage = arrow.damage * wireDamage(sharp) * (n === 3 ? 1.2 : 1)
    w.element = arrow.element
    for (let i = 0; i < n; i++) {
      const p = i === n - 1 ? arrow : this.pins[i]
      w.edge[i].x = w.corners[i].x = p.x
      w.edge[i].y = w.corners[i].y = p.y
    }
    this.count = 0
  }
  step(tick: number, enemies: readonly Enemy[], cut: Cut) {
    if (tick >= this.expires) this.count = 0
    for (const w of this.wires) {
      if (!w.size) continue
      if (tick >= w.ends) {
        w.size = 0
        continue
      }
      if (w.size === 3) {
        const [a, b, c] = w.corners,
          x = (a.x + b.x + c.x) / 3,
          y = (a.y + b.y + c.y) / 3
        const t = (tick - w.start) / (w.ends - w.start)
        for (let i = 0; i < 3; i++) {
          const p = w.corners[i]
          w.edge[i].x = p.x + (x - p.x) * t
          w.edge[i].y = p.y + (y - p.y) * t
        }
      }
      for (let j = enemies.length - 1; j >= 0 && w.size; j--) {
        const e = enemies[j]
        if (!e?.active || e.z > 1.3 || w.seen.has(bodyKey(e))) continue
        for (let i = 0; i < (w.size === 2 ? 1 : 3); i++) {
          const a = w.edge[i],
            b = w.edge[(i + 1) % w.size]
          const gap = e.radius + 0.11
          if (
            e.x < Math.min(a.x, b.x) - gap ||
            e.x > Math.max(a.x, b.x) + gap ||
            e.y < Math.min(a.y, b.y) - gap ||
            e.y > Math.max(a.y, b.y) + gap
          )
            continue
          if (lineDistance(e.x, e.y, a.x, a.y, b.x, b.y) > gap) continue
          w.seen.add(bodyKey(e))
          const r = Math.hypot(b.x - a.x, b.y - a.y) || 1
          if (heavy(e)) w.size = 0
          cut(e, w.damage, w.element, (b.y - a.y) / r, (a.x - b.x) / r)
          break
        }
      }
    }
  }
}
