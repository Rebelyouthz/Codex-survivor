import { campApproach } from './campLayout.ts'

type Place = { x: number; y: number }

/** Steer along the surveyed lane. Keep a bend until reached or the player
 * deliberately leaves this stretch of path, even between two nearby roads. */
export class CampBearing {
  private destination?: Place
  private turn?: Place
  private fromX = 0
  private fromY = 0
  private angle = 0
  private metres = 0

  clear() {
    this.destination = this.turn = undefined
  }

  range(p: Place, goal: Place) {
    const d = Math.hypot(goal.x - p.x, goal.y - p.y)
    if (this.destination !== goal || Math.abs(d - this.metres) >= 0.6) this.metres = Math.round(d)
    return this.metres
  }

  steer(p: Place, goal: Place, seconds: number, reduced = false) {
    const changed = this.destination !== goal
    let turn = this.turn
    if (!turn || changed || this.strayed(p, turn)) {
      this.destination = goal
      this.fromX = p.x
      this.fromY = p.y
      turn = campApproach(p, goal)
    }
    if (turn !== goal && Math.hypot(turn.x - p.x, turn.y - p.y) < 0.5) {
      this.fromX = turn.x
      this.fromY = turn.y
      const next = campApproach(turn, goal)
      turn = next === turn ? goal : next
    }
    this.turn = turn
    const heading = Math.atan2(turn.x - p.x, (p.y - turn.y) * 0.87)
    const gap = heading - this.angle
    if (changed || reduced) this.angle = heading
    else this.angle += Math.atan2(Math.sin(gap), Math.cos(gap)) * (1 - Math.exp(-19 * seconds))
    return this.angle
  }

  private strayed(p: Place, turn: Place) {
    const u = turn.x - this.fromX, v = turn.y - this.fromY
    const x = p.x - this.fromX, y = p.y - this.fromY
    const t = Math.max(0, Math.min(1, (x * u + y * v) / (u * u + v * v || 1)))
    return (x - t * u) ** 2 + (y - t * v) ** 2 > 1.55 ** 2
  }
}
