import { BRIDGES, CAPSULE, keepOut, MILL, RELIQUARY } from './campLayout.ts'

// Test the completed village so an animal never has to move as a building appears.
export function meadow(x: number, y: number) {
  if (
    Math.hypot(x, y) < 1.62 ||
    Math.hypot(x - CAPSULE.x, y - CAPSULE.z) < 2 ||
    Math.hypot(x - RELIQUARY.x, y - RELIQUARY.z) < 1.25
  )
    return false
  if (Math.abs(y - MILL.z) < 1.14 && !BRIDGES.some((b) => Math.abs(x - b) < 0.27)) return false
  const p = { x, y }
  keepOut(p, () => 3)
  return p.x === x && p.y === y
}

export type Stop = readonly [number, number]
const candidates: Stop[] = [
  [-4.7, 3.8],
  [-2, 3.8],
  [0.8, 4.7],
  [2.5, 2.1],
  [-3.4, 0.7],
  [-2.4, 1.9],
  [0, 2.3],
  [2.6, 0.15],
  [4.8, 0.7],
  [5.3, -1.4],
  [-4.6, 2.3],
  [-1.85, -0.75],
  [1.9, -1.6],
  [0.3, -1.87],
  [-3.6, -5.7],
  [-0.7, -5.8],
  [1.9, -5.7],
  [0.6, -6.3],
  ...BRIDGES.flatMap(
    (x) =>
      [
        [x, MILL.z + 1.5],
        [x, MILL.z - 1.5],
      ] as Stop[],
  ),
]
export const pasture = candidates.filter(([x, y]) => meadow(x, y))
export function safeTrail(a: Stop, b: Stop) {
  const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) * 10)
  if (!n || n > 45) return false
  for (let i = 1; i <= n; i++) if (!meadow(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false
  return true
}
export const trails = pasture.map((a) => pasture.flatMap((b, i) => (safeTrail(a, b) ? [i] : [])))
export function bridgeHeight(x: number, y: number) {
  return BRIDGES.some((b) => Math.abs(x - b) < 0.36)
    ? Math.max(0, Math.min(0.086, (1.28 - Math.abs(y - MILL.z)) * 0.42))
    : 0
}

// Costs depend only on the finished village. Never search the terrain every frame.
const distance = pasture.map(([x, y], i) =>
  pasture.map(([u, v], j) => (i === j ? 0 : trails[i].includes(j) ? Math.hypot(x - u, y - v) : Infinity)),
)
// Re-evaluate only on arrival. A stationary resident can block an entire bridge,
// so routing to the closest reachable clearing matters more than straight-line distance.
const costs = new Float64Array(pasture.length),
  first = new Int16Array(pasture.length),
  visited = new Uint8Array(pasture.length)
export function approach(from: number, x: number, y: number, blocked: (index: number, start: number) => boolean) {
  costs.fill(Infinity)
  visited.fill(0)
  costs[from] = 0
  let best = Infinity,
    goal = from
  for (;;) {
    let i = -1
    for (let j = 0; j < pasture.length; j++) if (!visited[j] && costs[j] < (i < 0 ? Infinity : costs[i])) i = j
    if (i === -1) break
    visited[i] = 1
    const [u, v] = pasture[i]
    const score = Math.hypot(u - x, v - y) + 0.025 * costs[i]
    if (score < best) {
      goal = i
      best = score
    }
    for (const j of trails[i]) {
      const cost = costs[i] + distance[i][j]
      if (visited[j] || cost >= costs[j] || blocked(j, i)) continue
      first[j] = i === from ? j : first[i]
      costs[j] = cost
    }
  }
  return goal === from ? [] : [first[goal]]
}

export class CampCall {
  held = 0
  sample(down: boolean, dt: number) {
    if (!down) {
      const short = this.held > 0
      this.held = 0
      return short ? 'one' : undefined
    }
    if (this.held < 0) return
    this.held += dt
    if (this.held >= 0.58) {
      this.held = -1
      return 'all'
    }
  }
}
