type Point = { x: number; y: number }
const gap = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y)

/** Visibility graph of the current buildings and the banks. Only test edges
 * the search visits. A changed foundation invalidates the whole graph. */
export class CampRoutes {
  private edges: Int8Array
  private corners: Point[]
  readonly clear: (a: Point, b: Point) => boolean
  constructor(corners: Point[], clear: (a: Point, b: Point) => boolean) {
    this.corners = corners
    this.clear = clear
    this.edges = new Int8Array(corners.length ** 2)
  }

  private linked(a: number, b: number) {
    const n = this.corners.length
    const index = a * n + b
    if (!this.edges[index])
      this.edges[index] = this.edges[b * n + a] = this.clear(this.corners[a], this.corners[b]) ? 1 : -1
    return this.edges[index] > 0
  }

  /** A* from Liv's actual position, never snapping back to a road. The
   * direct ray is also the fast path for a destination in the open woods. */
  path(from: Point, goal: Point): Point[] {
    if (this.clear(from, goal)) return [goal]
    const points = this.corners
    const n = points.length
    const cost = new Float64Array(n + 1).fill(Infinity)
    const previous = new Int16Array(n + 1).fill(-1)
    const estimate = new Float64Array(n + 1).fill(Infinity)
    const remaining = new Float64Array(n)
    const closed = new Uint8Array(n)
    for (let i = 0; i < n; i++) {
      remaining[i] = gap(points[i], goal)
      if (!this.clear(from, points[i])) continue
      cost[i] = gap(from, points[i])
      estimate[i] = cost[i] + remaining[i]
    }
    for (;;) {
      let best = n
      for (let i = 0; i < n; i++) if (estimate[i] < estimate[best]) best = i
      if (best === n) break
      closed[best] = 1
      if (this.clear(points[best], goal)) {
        previous[n] = best
        break
      }
      estimate[best] = Infinity
      for (let j = 0; j < n; j++) {
        if (closed[j]) continue
        const via = cost[best] + gap(points[best], points[j])
        if (via >= cost[j] || !this.linked(best, j)) continue
        previous[j] = best
        cost[j] = via
        estimate[j] = via + remaining[j]
      }
    }
    const route = [goal]
    for (let i = previous[n]; i >= 0; i = previous[i]) route.push(points[i])
    return route.reverse()
  }
}
