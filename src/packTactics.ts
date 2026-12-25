import { isGood } from './goods.ts'
import type { Enemy, Pickup } from './combat.ts'

// Both the expedition and the Hatchery use these distances in world metres.
// Never sort the active pools. Spawn order breaks ties just as in combat.
export const fetchRange = (w: number) => 6 + 1.4 * w
export const fellDamage = (w: number) => 35 + 15 * w
export const fellRange = 9
export const leadRange = (w: number) => 3 + 0.6 * w
export const rearRange = (w: number) => 4 + 1.5 * w
export const scentRange = (w: number) => 5 + 2 * w
export const wingDelay = (w: number) => Math.max(4, 13 - 1.25 * w)
export const wingRecovery = (tick: number, weight: number) => tick + Math.ceil(60 * wingDelay(weight))
export const laneHalf = 1.5
export const fetchCos = 0.7
export const fellMargin = 0.65
type Position = { x: number; y: number }
export type Aim = Position & { aimX: number; aimY: number }
type Drop = Pick<Pickup, 'x' | 'y' | 'landed' | 'claimed' | 'kind'>
type Threat = Pick<Enemy, 'x' | 'y' | 'active' | 'telegraph' | 'chargeTime'>
type Mark = Pick<Enemy, 'x' | 'y' | 'active' | 'radius'>
type Blocker = Pick<Enemy, 'x' | 'y' | 'active' | 'hunter' | 'temper' | 'kind'>

export function rearThreat<T extends Threat>(p: Aim, foes: readonly T[], weight: number) {
  let nearest = rearRange(weight),
    target: T | undefined
  for (const e of foes) {
    if (!e.active || (!e.telegraph && !e.chargeTime)) continue
    const dx = e.x - p.x,
      dy = e.y - p.y
    if (dx * p.aimX + dy * p.aimY >= 0) continue
    const d = Math.hypot(dx, dy)
    if (d < nearest) {
      nearest = d
      target = e
    }
  }
  return target
}

export function sniff<T extends Drop>(p: Position, items: readonly T[], weight: number) {
  let nearest = scentRange(weight),
    target: T | undefined
  for (const item of items) {
    if (!item.landed || item.claimed || !isGood(item.kind)) continue
    const d = Math.hypot(item.x - p.x, item.y - p.y)
    if (d < nearest) {
      nearest = d
      target = item
    }
  }
  return target
}

export function fetchDrop<T extends Drop>(p: Aim, items: readonly T[], weight: number) {
  const reach = fetchRange(weight)
  let best = Infinity,
    target: T | undefined
  for (const item of items) {
    if (!item.landed || item.claimed) continue
    const dx = item.x - p.x,
      dy = item.y - p.y,
      d = Math.hypot(dx, dy)
    if (d > reach || dx * p.aimX + dy * p.aimY < fetchCos * d) continue
    const score = d + (item.kind === 'find' ? 0 : item.kind === 'xp' ? 2 * reach : reach)
    if (score < best) {
      best = score
      target = item
    }
  }
  return target
}

export function jointTarget<T extends Mark>(p: Aim, foes: readonly T[]) {
  let best = fellRange,
    target: T | undefined
  for (const e of foes) {
    const dx = e.x - p.x,
      dy = e.y - p.y,
      d = Math.hypot(dx, dy)
    if (
      !e.active ||
      d > best ||
      dx * p.aimX + dy * p.aimY < 0 ||
      Math.abs(dx * p.aimY - dy * p.aimX) > e.radius + fellMargin
    )
      continue
    best = d
    target = e
  }
  return target
}

export function laneForce(p: Aim, e: Blocker, reach: number) {
  if (!e.active || e.temper || e.kind === 'boss' || e.kind === 'brute' || e.hunter) return 0
  const dx = e.x - p.x,
    dy = e.y - p.y
  const along = dx * p.aimX + dy * p.aimY,
    side = dy * p.aimX - dx * p.aimY
  if (along < 0 || along > reach || Math.abs(side) > laneHalf) return 0
  return side < 0 ? -14 : 14
}
