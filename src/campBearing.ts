import { campRoutes, navigationMask } from './campLayout.ts'

type Place = { x: number; y: number }
const distance = (a: Place, b: Place) => Math.hypot(b.x - a.x, b.y - a.y)

/** Keep the same route for the HUD, pause map and world arrow. Only bend
 * around an actual obstacle. Drop passed corners as soon as the way opens. */
export class CampBearing {
  private mask?: number
  private destination?: Place
  private path: Place[] = []
  private last = { x: 0, y: 0 }
  private angle = NaN
  private metres = NaN

  layout(buildings: Record<string, number>, reliquary: boolean) {
    const mask = navigationMask(buildings, reliquary)
    if (mask === this.mask) return
    this.mask = mask
    this.clear()
  }

  clear() {
    this.destination = undefined
    this.angle = this.metres = NaN
    this.path.length = 0
  }

  route(p: Place, goal: Place): readonly Place[] {
    const changed = this.destination !== goal
    if (changed) {
      this.clear()
      this.destination = goal
    }
    if (!changed && distance(p, this.last) < 0.09) return this.path
    this.last.x = p.x
    this.last.y = p.y
    const survey = campRoutes(this.mask)
    // Pull a straight line to the farthest visible bend while walking. A
    // side step behind a wall (or a new goal) needs a fresh path.
    for (let i = this.path.length - 1; i >= 0; i--) {
      if (!survey.clear(p, this.path[i])) continue
      if (i) this.path.splice(0, i)
      return this.path
    }
    this.path = survey.path(p, goal)
    return this.path
  }

  range(p: Place, goal: Place) {
    const path = this.route(p, goal)
    let d = distance(p, path[0])
    for (let i = 1; i < path.length; i++) d += distance(path[i - 1], path[i])
    if (!Number.isFinite(this.metres) || Math.abs(d - this.metres) >= 0.6) this.metres = Math.round(d)
    return this.metres
  }

  steer(p: Place, goal: Place, seconds: number, reduced = false) {
    const turn = this.route(p, goal)[0]
    const heading = Math.atan2(turn.x - p.x, (p.y - turn.y) * 0.87)
    const gap = heading - this.angle
    if (!Number.isFinite(gap) || reduced) this.angle = heading
    else this.angle += Math.atan2(Math.sin(gap), Math.cos(gap)) * (1 - Math.exp(-19 * seconds))
    return this.angle
  }
}
