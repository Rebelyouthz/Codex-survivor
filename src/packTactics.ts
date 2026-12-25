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
export const wingDelay = (w: number, recovery = 0) => Math.max(4, 13 - 1.25 * w) * (1 - 0.07 * recovery)
export const wingRecovery = (tick: number, weight: number, recovery = 0) => tick + Math.ceil(60 * wingDelay(weight, recovery))
export const laneHalf = 1.5
export const fetchCos = 0.7
export const fellMargin = 0.65
type Position = { x: number; y: number }
export type Aim = Position & { aimX: number; aimY: number }
type Drop = Pick<Pickup, 'x' | 'y' | 'landed' | 'claimed' | 'kind'>
type Threat = Pick<Enemy, 'x' | 'y' | 'active' | 'telegraph' | 'chargeTime'>
type Mark = Pick<Enemy, 'x' | 'y' | 'active' | 'radius'>
type Blocker = Pick<Enemy, 'x' | 'y' | 'active' | 'hunter' | 'temper' | 'kind'>

export function rearThreat<T extends Threat>(p: Aim, foes: readonly T[], weight: number, distance = 0, arc = 0) {
  const threshold = Math.sin(arc * Math.PI / 18)
  let nearest = rearRange(weight) + distance,
    target: T | undefined
  for (const e of foes) {
    if (!e.active || (!e.telegraph && !e.chargeTime)) continue
    const dx = e.x - p.x,
      dy = e.y - p.y
    const d = Math.hypot(dx, dy)
    if (dx * p.aimX + dy * p.aimY >= threshold * d) continue
    if (d < nearest) {
      nearest = d
      target = e
    }
  }
  return target
}

export function sniff<T extends Drop>(p: Position, items: readonly T[], weight: number, distance = 0) {
  let nearest = scentRange(weight) + distance,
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

export function fetchDrop<T extends Drop>(p: Aim, items: readonly T[], weight: number, distance = 0, arc = 0) {
  const reach = fetchRange(weight) + distance
  const threshold = arc ? Math.cos(Math.acos(fetchCos) + arc * 7 * Math.PI / 180) : fetchCos
  let best = Infinity,
    target: T | undefined
  for (const item of items) {
    if (!item.landed || item.claimed) continue
    const dx = item.x - p.x,
      dy = item.y - p.y,
      d = Math.hypot(dx, dy)
    if (d > reach || dx * p.aimX + dy * p.aimY < threshold * d) continue
    const score = d + (item.kind === 'find' ? 0 : item.kind === 'xp' ? 2 * reach : reach)
    if (score < best) {
      best = score
      target = item
    }
  }
  return target
}

export function jointTarget<T extends Mark>(p: Aim, foes: readonly T[], distance = 0, margin = 0) {
  let best = fellRange + distance,
    target: T | undefined
  for (const e of foes) {
    const dx = e.x - p.x,
      dy = e.y - p.y,
      d = Math.hypot(dx, dy)
    if (
      !e.active ||
      d > best ||
      dx * p.aimX + dy * p.aimY < 0 ||
      Math.abs(dx * p.aimY - dy * p.aimX) > e.radius + fellMargin + margin
    )
      continue
    best = d
    target = e
  }
  return target
}

export function laneForce(p: Aim, e: Blocker, reach: number, extension = 0) {
  if (!e.active || e.temper || e.kind === 'boss' || e.kind === 'brute' || e.hunter) return 0
  const dx = e.x - p.x,
    dy = e.y - p.y
  const along = dx * p.aimX + dy * p.aimY,
    side = dy * p.aimX - dx * p.aimY
  if (along < 0 || along > reach || Math.abs(side) > laneHalf + extension) return 0
  return side < 0 ? -14 : 14
}
