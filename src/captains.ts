/** A captain replaces a scheduled champion. It takes neither another spawn
 * nor another random draw. Never introduce two in a row or alongside a trial. */
export type Captain = 'orsa' | 'veyr'
export const isCaptain = (id?: string): id is Captain => id === 'orsa' || id === 'veyr'
export const CAPTAIN = {
  first: 120, gap: 175, chance: .4, opening: 54, cooldown: 267, range: 9.5,
} as const

export function pickCaptain(roll: number, last?: Captain): Captain | undefined {
  if (roll >= CAPTAIN.chance) return
  if (last) return last === 'orsa' ? 'veyr' : 'orsa'
  return roll < CAPTAIN.chance / 2 ? 'orsa' : 'veyr'
}

type Point = { x: number; y: number }
export type CaptainMark = Point & {
  dx: number; dy: number; reach: number; radius: number; at: number
}
export type CaptainCast = {
  age: number
  marks: CaptainMark[]
}

/** One snapshot for the rig, warning and hit test. Freeze the complete
 * sequence at the start so the delayed blow never follows a successful dodge. */
export function captainCast(id: Captain, from: Point, target: Point): CaptainCast {
  const { x, y } = target
  const d = Math.hypot(x - from.x, y - from.y)
  const dx = d ? (x - from.x) / d : 0
  const dy = d ? (y - from.y) / d : 1
  if (id === 'orsa') {
    // The first eruption leaves a pocket between the two later ones.
    return { age: 0, marks: [
      { x, y, dx, dy, reach: 0, radius: 1.28, at: 54 },
      { x: x + dy * 2.55, y: y - dx * 2.55, dx, dy, reach: 0, radius: 1.1, at: 81 },
      { x: x - dy * 2.55, y: y + dx * 2.55, dx, dy, reach: 0, radius: 1.1, at: 81 },
    ] }
  }
  // The crossing seam arrives half a second after the longitudinal cut.
  return { age: 0, marks: [
    { x: from.x, y: from.y, dx, dy, reach: d + 2.8, radius: .55, at: 51 },
    { x: x + dy * 3.8, y: y - dx * 3.8, dx: -dy, dy: dx, reach: 7.6, radius: .52, at: 84 },
  ] }
}

export function captainHit(mark: CaptainMark, target: Point) {
  const x = target.x - mark.x, y = target.y - mark.y
  if (!mark.reach) return x * x + y * y <= mark.radius * mark.radius
  const along = x * mark.dx + y * mark.dy
  return along >= 0 && along <= mark.reach && Math.abs(x * mark.dy - y * mark.dx) <= mark.radius
}
