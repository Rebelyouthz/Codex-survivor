import { afterTargets } from './afterRoutes.ts'
import { crossingAt, type Work } from './voyageSites.ts'
import type { CombatObjective } from './combat.ts'

const cost: Record<Work, number> = {
  align: 135, vent: 150, defend: 420, drift: 375, pulse: 108, draw: 180, listen: 175, sweep: 160,
  lift: 240, tune: 252, knock: 150, prism: 192, triangulate: 270,
}
// A counterweight slows into its stops. Antenna motion must end at centre
// before the crew can listen. All positions are relative to the installed rig.
const glide = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3-2*u)

function offset(work: 'lift' | 'tune', t: number) {
  if (work === 'lift') return -glide((t-.1)/.2) + 2*glide((t-.45)/.4)
  return -glide(3*t) + 2*glide((t-1/3)/(.55-1/3)) - glide((t-.55)/(2/3-.55))
}

type Spot = { x: number; y: number }
const seat = (id: string) => id === 'rune' ? 0 : id === 'ore' ? 1 : 2

// One simulation clock, one marker. The chart, arrow, HUD and contact test
// always read the same point. An unclaimed moving signal waits for Liv.
export class Sounding {
  readonly index: number
  readonly route: ReturnType<typeof afterTargets>
  private readonly goals: CombatObjective[]
  private readonly pace: number
  private last = ''
  private lastKills = 0
  private openAt = -1
  private left = false
  private quiet = true
  private answering = false
  private anchorX = 0
  private anchorY = 0
  private phase = 0
  private readonly radius: number
  private lastX = Infinity
  private lastY = Infinity
  private readonly turn: number
  private readonly angle: number
  private readonly moon: boolean
  signals = 0
  boarding = false
  rescued = false
  constructor(index: number, goals: CombatObjective[], compass: boolean) {
    this.index = index
    this.goals = goals
    this.route = afterTargets(index)
    this.moon = (index >= 4 && index < 8) || index === 17
    this.pace = compass ? 1.2 : 1
    this.turn = index % 2 ? -1 : 1
    this.angle = (index * 5 % 8) * Math.PI / 4
    this.radius = this.moon ? 2.45 : 2.25
    const site = crossingAt(index)
    for (let i = 0; i < 5; i++) {
      const o = goals[i]
      Object.assign(o, this.route[i])
      o.label = i < 3 ? site.signals[i][0] : site.gates[i - 3]
      o.target = i < 3 ? cost[site.signals[i][1]] : 66
    }
  }

  get steppingOut() { return this.left }
  get active() { return this.goals[this.phase] }
  get kind() { return crossingAt(this.index).signals[this.phase][1] }

  // Clock pulses have a wide window and hold on the current beat, even
  // if the player leaves the signal to evade an attack.
  private pulse(tick: number) {
    return (tick - this.openAt) % 80 < 43
  }
  /** The shutter is driven by the same clock as the charge. It cannot
   * drift out of phase on a slow device or while the game is paused. */
  lightAt(tick: number) {
    return this.kind !== 'prism' || this.openAt < 0 || this.active.progress < .25*this.active.target ||
      (tick - this.openAt) % 96 < 64
  }
  instruction(goal: CombatObjective, tick: number) {
    if (this.boarding) return 'Stand on the white step'
    if (goal.kind === 'passage') return 'Hold the crossing'
    const work = crossingAt(this.index).signals[seat(goal.id)][1]
    const fraction = Math.min(.999, goal.progress / goal.target)
    switch (work) {
      case 'prism':
        if (fraction < .25) return 'Raise the mirror'
        if (!this.lightAt(tick)) return 'Hold · Light returning'
        return fraction < .5 ? 'Catch amber · 1 of 3' : fraction < .75 ? 'Catch blue · 2 of 3' : 'Catch green · 3 of 3'
      case 'triangulate': {
        if (fraction < .2) return 'Wake the receivers'
        if (fraction >= .8) return this.quiet ? 'Hold the centre' : 'Stand still at centre'
        const n = Math.floor(fraction*5)
        return (this.quiet ? 'Listening' : 'Stand still') + ' · ' + n + ' of 3'
      }
      case 'align': return 'Stand on mark ' + (1 + Math.floor(3 * fraction)) + ' of 3'
      case 'sweep': return 'Trace point ' + (1 + Math.floor(4 * fraction)) + ' of 4'
      case 'lift': return fraction < .10 ? 'Hold the brake' : fraction < .30 ? 'Follow the weight left' :
        fraction < .45 ? 'Hold at the left stop' : fraction < .85 ? 'Follow the weight right' : 'Set the right brake'
      case 'tune': return fraction < 1 / 3 ? 'Trace the left bearing' : fraction < .55 ? 'Follow the dial right' :
        fraction < 2 / 3 ? 'Follow it to centre' : 'Stand still to lock north'
      case 'knock':
        if (fraction < .6) return 'Hold to knock · ' + (1 + Math.floor(5*fraction)) + ' of 3'
        return this.answering ? 'Stay out · Reply ' + (fraction >= .8 ? '2' : '1') + ' of 2' : 'Back away 3 m to listen'
      case 'draw': return fraction < 1 / 3 ? 'Hold the handle' : fraction < 2 / 3 ? 'Follow the line' : 'Return to the handle'
      case 'vent': return this.left ? 'Back away 3 m' : fraction < .5 ? 'Open the valve' : 'Return to seal it'
      case 'defend': return 'Hold ground · Kills speed it up'
      case 'drift': return 'Stay with the moving ring'
      case 'listen': return this.quiet ? 'Stand still and listen' : 'Stop moving to listen'
      case 'pulse': return this.openAt >= 0 && !this.pulse(tick) ? 'Stay · Wait for the next pulse' : 'Catch three pulses'
    }
  }

  // This only runs for the currently visible signal. No allocation or
  // random roll occurs on the simulation tick.
  tick(o: CombatObjective, p: Spot, tick: number, kills: number) {
    if (o.progress >= o.target) return false
    if (o.id !== this.last) {
      this.last = o.id
      this.lastKills = kills
      this.phase = seat(o.id)
      this.anchorX = o.x
      this.anchorY = o.y
      this.left = false
      this.answering = false
      this.openAt = -1
    }
    const gain = Math.max(0, kills - this.lastKills)
    this.lastKills = kills
    const d2 = (p.x - o.x) ** 2 + (p.y - o.y) ** 2
    this.quiet = (p.x - this.lastX) ** 2 + (p.y - this.lastY) ** 2 < .00015
    this.lastX = p.x
    this.lastY = p.y
    const work = this.kind
    if (this.left) {
      if (work !== 'knock') {
        if (d2 >= 2.6 ** 2) this.left = false
        return false
      }
      // Liv's three calls, Tove's two replies. Crossing the boundary
      // pauses the answer. Already heard knocks do not have to be repeated.
      this.answering = d2 >= 2.6 ** 2
      if (!this.answering) return false
    } else if (d2 > 1.75 ** 2) return false
    if (this.openAt < 0) this.openAt = tick
    if (work === 'tune' && o.progress >= o.target * 2 / 3 && !this.quiet) return true
    if (work === 'prism' && !this.lightAt(tick)) return true
    if ((work === 'listen' || (work === 'triangulate' && o.progress >= .2*o.target)) && !this.quiet) return true
    if (work === 'pulse' && !this.pulse(tick)) return true
    const before = o.progress
    const amount = this.pace * (work === 'defend' ? 1 + Math.min(gain, 3) * 28 : 1)
    o.progress = Math.min(o.target, o.progress + amount)
    if (work === 'pulse') {
      // Only a third of the transmission fits in each pulse.
      o.progress = Math.min(o.progress, (1 + Math.floor((tick - this.openAt) / 80)) * (o.target / 3))
    }
    if (work === 'knock' && !this.left && o.progress >= .6 * o.target) {
      o.progress = .6 * o.target
      this.left = true
    }
    if (o.progress >= o.target) {
      this.left = false
      this.answering = false
      this.signals++
      return true
    }
    const t = o.progress / o.target
    if (work === 'vent' && before < o.target * .5 && t >= .5) this.left = true
    if (work === 'prism' || work === 'triangulate') {
      // The sectors of the lens open west, south and east. Arecibo takes
      // three compass bearings, then needs the player back under the feed.
      const k = Math.floor(t * (work === 'prism' ? 4 : 5))
      const bearing = work === 'prism' ? (k-2)*Math.PI/2 : (2-k)*2*Math.PI/3
      const length = k && k < 4 ? this.radius : 0
      o.x = this.anchorX + length * Math.sin(bearing)
      o.y = this.anchorY + length * Math.cos(bearing)
    } else if (work === 'lift' || work === 'tune') {
      o.x = this.anchorX + this.radius * offset(work, t)
      o.y = this.anchorY
    } else if (work === 'drift' || work === 'align' || work === 'sweep' || work === 'draw') {
      let theta = this.angle
      let length = this.radius
      if (work === 'drift') {
        theta += this.turn * t * 2 * Math.PI
        length *= Math.min(1, t * 8)
      } else if (work === 'draw') {
        length = t >= 1 / 3 && t < 2 / 3 ? this.radius + .45 : 0
      } else {
        const half = work === 'align'
        const step = Math.floor(t * (half ? 3 : 4))
        theta += this.turn * (step - 1) * (half ? Math.PI : Math.PI / 2)
        if (!step) length = 0
      }
      o.x = this.anchorX + Math.cos(theta) * length
      o.y = this.anchorY + Math.sin(theta) * length
    }
    return true
  }

  beginBoarding(): CombatObjective {
    this.boarding = true
    return { id: 'nine', kind: 'relay', label: 'Board Rescue Nine', x: 8, y: -26.5, progress: 0, target: 55, complete: false }
  }
  get receipt() { return { index: this.index, signals: this.signals, rescued: this.rescued } }
}
