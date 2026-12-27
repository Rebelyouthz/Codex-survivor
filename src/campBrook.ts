/** Metres in the clearing. Negative z is the smithy bank. */
export const MILL = { x: 6.54, z: -3.38 } as const
export const FALL = { x: -3.28, z: -4.32, height: 2.18, reach: 0.52 } as const
export const BRIDGES = [2.02] as const
export const BROOK = { west: -4.62, east: 7.64, level: 0.024 } as const

export function deckWidth(x: number) {
  return x === BRIDGES[0] ? 2.2 : 0
}
export function deckLength(x: number) {
  return x === BRIDGES[0] ? 2.8 : 0
}
export function bridgeHeight(x: number, z: number) {
  if (Math.abs(z - MILL.z) < 1.5)
    for (const b of BRIDGES)
      if (Math.abs(x - b) < deckWidth(b) / 2)
        return Math.max(0, Math.min(0.086, (deckLength(b) / 2 + 0.08 - Math.abs(z - MILL.z)) * 0.42))
  return 0
}

// Shared by the water mesh, stones, vegetation and walking. The pool widens
// under the fall and reaches back under its ledge, pinching in by the bridge.
export function bankZ(x: number, side: number) {
  const lip = Math.max(0, 1 - ((x - FALL.x) / 1.65) ** 2)
  const taper = Math.max(0, 1 - Math.min(x - BROOK.west, BROOK.east - x) / 1.14)
  const width = 0.81 + 0.061 * Math.cos(3.2 * x) + 0.036 * Math.sin(6.6 * x + side)
  return MILL.z + side * (width + (side < 0 ? 1.22 : 0.28) * lip) * Math.sqrt(Math.max(0, 1 - taper * taper))
}

export function nearBrook(x: number, z: number, padding = 0.12) {
  return x > BROOK.west - padding && x < BROOK.east + padding &&
    z > bankZ(x, -1) - padding && z < bankZ(x, 1) + padding
}

/** Slide along the closest bank or rail, including when a step cuts a corner. */
export function keepOnBank(p: { x: number; y: number }) {
  const margin = 0.2
  if (Math.abs(p.y - MILL.z) > 2.5 || p.x < BROOK.west - margin || p.x > BROOK.east + margin) return
  // The posts extend past the water. Resolve the shortest exit at the ends too.
  for (const b of BRIDGES) {
    const dx = p.x - b, dz = p.y - MILL.z
    const toEnd = deckLength(b) / 2 + 0.06 - Math.abs(dz)
    const gap = Math.abs(dx) - (deckWidth(b) / 2 - 0.055)
    const toSide = 0.255 - Math.abs(gap)
    if (toEnd <= 0 || toSide < 1e-8) continue
    if (toEnd < toSide) p.y += Math.sign(dz) * toEnd
    else p.x += Math.sign(dx) * (gap > 0 ? toSide : -toSide)
  }
  if (!nearBrook(p.x, p.y, margin)) return
  const north = bankZ(p.x, -1) - margin, south = bankZ(p.x, 1) + margin
  let nearest = Math.min(p.y - north, south - p.y)
  let target = p.x
  for (const b of BRIDGES) {
    const clearance = deckWidth(b) / 2 - 0.31
    const excess = Math.abs(p.x - b) - clearance
    if (excess <= 1e-8) return
    if (excess < nearest) {
      nearest = excess
      target = b + Math.sign(p.x - b) * clearance
    }
  }
  if (p.x - BROOK.west + margin < nearest) p.x = BROOK.west - margin
  else if (BROOK.east - p.x + margin < nearest) p.x = BROOK.east + margin
  else if (target !== p.x) p.x = target
  else p.y = p.y - north < south - p.y ? north : south
}

type Point = { x: number; y: number }
// The waypoint only steers the arrow. Keep the actual target for its label,
// distance, interaction range and quest completion.
const bridge = BRIDGES[0]
const northEnd = { x: bridge, y: MILL.z - deckLength(bridge) / 2 - 0.26 }
const southEnd = { x: bridge, y: MILL.z + deckLength(bridge) / 2 + 0.26 }
export function brookApproach(from: Point, goal: Point): Point {
  // Leave the dry routes around the ends (including the west gate) alone.
  if (from.x < BROOK.west || from.x > BROOK.east || goal.x < BROOK.west || goal.x > BROOK.east) return goal
  const toNorth = goal.y < MILL.z
  const dx = Math.abs(from.x - bridge)
  const onDeck = dx <= deckWidth(bridge) / 2 - 0.3 && Math.abs(from.y - MILL.z) < deckLength(bridge) / 2 + 0.14
  if (!onDeck && (from.y < MILL.z) === toNorth) return goal
  const entry = toNorth ? southEnd : northEnd, exit = toNorth ? northEnd : southEnd
  // Clear the rail cap before turning onto or off the deck.
  return onDeck || dx <= 0.51 ? exit : entry
}
