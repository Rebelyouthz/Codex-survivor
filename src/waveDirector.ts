import type { EnemyKind } from './combat.ts'
import { THREAT_MAX } from './threat.ts'

// Counts are sampled on arrivals, not every frame. Neither equipment, health,
// XP nor player input is available here. A clear field can invite the next
// approach early, but a crowded one never banks a backlog of missed waves.
type Point = { x: number, y: number }
type Presence = { kind: EnemyKind, telegraph: number }

export class WaveDirector {
  private wings = 0
  private rams = 0
  private ranged = 0
  private turn = 0
  private pair = 0
  private phase = 0
  private heat = 0
  private open = false
  private recovering = false
  interval = 1

  read(field: readonly Presence[], phase: number, threat: number) {
    this.phase = phase
    this.heat = threat / THREAT_MAX
    const count = field.length
    this.wings = this.rams = this.ranged = 0
    let alerts = 0
    for (const foe of field) {
      if (foe.kind === 'wing') this.wings++
      else if (foe.kind === 'ram') this.rams++
      else if (foe.kind === 'shooter' || foe.kind === 'seer') this.ranged++
      if (foe.telegraph > 0) alerts++
    }
    const limit = 14 + 2 * phase + Math.floor(4 * this.heat)
    if (count >= limit || alerts >= 5) this.recovering = true
    if (this.recovering && count <= limit - 5 && alerts < 3) this.recovering = false
    this.open = !this.recovering && count <= 2 + Math.floor(4 * this.heat) && alerts < 2
    return !this.recovering
  }

  available(kind: EnemyKind) {
    if (kind === 'wing') return Math.max(0, 1 + this.phase - this.wings)
    if (kind === 'ram') return Math.max(0, 1 + this.phase - this.rams)
    if (kind === 'shooter' || kind === 'seer') return Math.max(0, 2 + this.phase - this.ranged)
    return Infinity
  }

  advance() {
    // A group of quick approaches followed by a deliberate breathing space.
    // The slow beat is never shortened, even if the group dies instantly.
    const beat = this.turn++ % 5
    this.interval = !this.open ? 1 : beat === 4 ? 1.24 :
      (beat % 2 ? .59 : .44) - this.heat * .13
  }

  get pairable() { return this.open && this.turn % 5 !== 0 }
  // Use the ordinary second slot first. At Threat VI and X one, then
  // two of the five approaches may also bring help into a clear lane.
  get reinforce() {
    const beat = this.turn % 5
    return this.open && ((beat === 1 && this.heat >= .5) || (beat === 3 && this.heat >= .8))
  }

  // Enter on one shoulder, change sides on the next pair. Preserve the
  // opposite escape lane and try the other side at a wall or the rim.
  bearing(lead: Point, hero: Point, range: number, rim: number, clear?: (x: number, y: number, radius: number) => boolean) {
    const facing = Math.atan2(lead.y - hero.y, lead.x - hero.x)
    const spread = (this.pair % 2 ? 1 : -1) * (.25 + this.phase * .34)
    for (let side = 1; side >= -1; side -= 2) {
      const angle = facing + side * spread
      const x = hero.x + Math.cos(angle) * range, y = hero.y + Math.sin(angle) * range
      if (x*x + y*y <= rim*rim && (!clear || clear(x, y, .75))) return angle
    }
  }

  escort(lead: EnemyKind): EnemyKind {
    const index = this.pair++ % 4
    if (index === 0 || (this.heat < .5 && index === 2)) return 'grunt'
    if (lead === 'shooter' || lead === 'seer')
      return this.phase > 1 ? 'brute' : 'grunt'
    if (this.phase > 1 && lead !== 'ram' && index === 1 && this.available('ram')) return 'ram'
    if (this.available('shooter')) return this.phase === 3 && index === 3 ? 'seer' : 'shooter'
    return 'grunt'
  }
}
