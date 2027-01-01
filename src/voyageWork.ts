import {
  bearings, choosingShadow, cistern, listening, moonrise, replyCue, replyReach, shadowLock, shadowRadius, shown,
} from './signalChoice.ts'
import type { Course } from './voyageChoice.ts'
import { afterTargets } from './afterRoutes.ts'
import { crossingAt, type Work } from './voyageSites.ts'
import type { CombatObjective, Enemy } from './combat.ts'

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
const reach2 = 1.75 ** 2
// A normal hold may start at the outer edge. Choosing a side calls for
// a foot on the slate, with a small allowance for analogue steering.
const seal2 = .92 ** 2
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
  private joinedAt = 0
  private readonly radius: number
  private lastX = Infinity
  private lastY = Infinity
  private readonly turn: number
  private readonly angle: number
  private readonly moon: boolean
  course?: Course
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

  get choice() {
    if (this.course) return
    const option = bearings[this.index]
    if (option?.phase !== this.phase + 1 || !shown(option, this.active.progress / this.active.target, this.left)) return
    if (this.left || (this.lastX - this.anchorX) ** 2 + (this.lastY - this.anchorY) ** 2 <= 5 ** 2)
      return option
  }
  get choiceTitle() { return this.choice?.title }
  title(goal: CombatObjective) {
    if (goal.kind === 'passage' || goal.id === 'nine') return goal.label
    if (this.course === 'button') return goal.kind === 'ore' ? 'Cem’s rose' : 'Cem · Four holes'
    if (this.course === 'toggle') return goal.kind === 'ore' ? 'Eilidh’s rose' : 'Eilidh · Two loops'
    if (this.course === 'boat') return 'Boat · Tove'
    if (this.course === 'shore') return 'Shore · Sera'
    if (this.course === 'ford') return 'Ford · Cross first'
    if (this.course === 'shelf') return 'Shelf · Cross last'
    if (this.course === 'sea') return goal.kind === 'ore' ? 'Sea · Seal valve' : 'Sea · Twin pistons'
    if (this.course === 'rift') return goal.kind === 'ore' ? 'Rift · Seal valve' : 'Rift · Double beat'
    if (this.course === 'hand') return goal.kind === 'ore' ? 'Follow the hand' : 'Rewind the clock'
    if (this.course === 'lips') return goal.kind === 'ore' ? 'Read Liv’s lips' : goal.label
    if (this.course === 'whistle') return goal.kind === 'rune' ? 'Answer Cem' : goal.kind === 'relay' ? 'Follow the pump' : goal.label
    if (this.course === 'forecast') return goal.kind === 'ore' ? 'Forecast · Seal valve' : 'Bo · Forecast'
    if (this.course === 'apology') return goal.kind === 'ore' ? 'Apology · Seal valve' : 'Bo · Two replies'
    return this.choiceTitle ?? goal.label
  }
  // A fast crossing can leave less than five seconds for the watch
  // to arrive. Even a lone sentry follows the moving hour hand. Keep
  // the existing roll as a spread of three hours around that bearing.
  sentry(angle: number) {
    // When the last call goes out, leave a lane on the listening side.
    // The reply only directs new arrivals, never a living enemy or Keeper.
    if (this.index === 7 && this.course && !this.boarding)
      return (this.course === 'boat' ? .5 : -.5) * Math.PI + (angle - Math.PI)*.68
    if (this.index !== 0 || !this.course || this.signals === 3) return angle
    const o = this.active
    return Math.atan2(o.y - this.anchorY, o.x - this.anchorX) + (angle - Math.PI) / 4
  }

  get steppingOut() { return this.left }
  get active() { return this.goals[this.phase] }
  get kind() { return crossingAt(this.index).signals[this.phase][1] }

  // Clock pulses have a wide window and hold on the current beat, even
  // if the player leaves the signal to evade an attack.
  private pulseAge(tick: number) {
    const age = tick - this.openAt
    // The fissure brings the second stroke forward. The third still
    // opens at 160 and any missed strokes can be recovered as usual.
    return this.course === 'rift' && age >= 64 && age < 160 ? Math.min(age + 16,159) : age
  }
  private pulseLimit(tick: number) {
    return (1 + Math.floor(this.pulseAge(tick) / 80)) * (this.active.target / 3)
  }
  // Release pressure at the piston just worked, before the next hold.
  // Never move the origin of a committed strike or displace a captain.
  release(foes: Enemy[], x: number, y: number) {
    for (const foe of foes) {
      if (!foe.active || foe.kind !== 'grunt' || foe.breed || foe.temper || foe.raider ||
        foe.strike !== undefined || foe.chargeTime || foe.telegraph || foe.held || foe.z > .1) continue
      const dx = foe.x - x, dy = foe.y - y, d2 = dx*dx + dy*dy
      if (d2 >= 16 || d2 < .0001) continue
      const push = 5.5 * (1 - d2/16)
      if (this.course === 'sea') {
        const k = push / Math.sqrt(d2)
        foe.knockX += dx*k
        foe.knockY += dy*k
      } else foe.knockX += dx < 0 ? -push : push
    }
  }
  private noteAt(progress: number) {
    return 4 * (progress / this.active.target - this.joinedAt) / (1 - this.joinedAt)
  }
  pipeBeat(before: number) {
    const n = Math.floor(this.noteAt(this.active.progress))
    return n < 4 && n > Math.floor(this.noteAt(before))
  }

  /** The shutter is driven by the same clock as the charge. It cannot
   * drift out of phase on a slow device or while the game is paused. */
  lightAt(tick: number) {
    if (this.openAt < 0) return true
    if (this.kind === 'listen' && this.course === 'whistle') return this.noteAt(this.active.progress) % 1 < .32
    if (this.kind === 'pulse') return this.pulseAge(tick) % 80 < 43 && this.active.progress < this.pulseLimit(tick)
    return this.kind !== 'prism' || this.active.progress < .25*this.active.target ||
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
        const n = Math.floor(fraction*5)
        if ((goal.x - this.lastX) ** 2 + (goal.y - this.lastY) ** 2 > reach2)
          return n === 4 ? 'Return to the centre' : 'Reach receiver ' + n + ' of 3'
        if (n === 4) return this.quiet ? 'Hold the centre' : 'Stand still at centre'
        return (this.quiet ? 'Listening' : 'Stand still') + ' · ' + n + ' of 3'
      }
      case 'align':
        if (this.course === 'button')
          return fraction < .1 ? 'Seat the button' : 'Stand on hole ' + (1+Math.floor((fraction-.1)/.225)) + ' of 4'
        if (this.course === 'toggle')
          return fraction < .5 ? 'Follow the right loop' : 'Follow the left loop'
        return 'Stand on mark ' + (1 + Math.floor(3 * fraction)) + ' of 3'
      case 'sweep':
        if (this.index === 5 && fraction >= .25) {
          if (!this.course) return this.choice ? 'Step on drop or stairs' : 'Return to the cistern'
          if (fraction < .5) return 'Fill channel 2 of 4'
          if (fraction < .75) return this.course === 'ford' ? 'Cross up left · 3/4' : 'Follow left · 3/4'
          return this.course === 'ford' ? 'Follow right · 4/4' : 'Cross down right · 4/4'
        }
        return 'Trace point ' + (1 + Math.floor(4 * fraction)) + ' of 4'
      case 'lift': return fraction < .10 ? 'Hold the brake' : fraction < .30 ? 'Follow the weight left' :
        fraction < .45 ? 'Hold at the left stop' : fraction < .85 ? 'Follow the weight right' : 'Set the right brake'
      case 'tune':
        if (this.course === 'apology') return replyCue(fraction)
        return fraction < 1 / 3 ? 'Trace the left bearing' : fraction < .55 ? 'Follow the dial right' :
          fraction < 2 / 3 ? 'Follow it to centre' : 'Stand still to lock north'
      case 'knock':
        if (this.index === 20 && fraction >= .6)
          return this.answering ? 'Kindle answers · Stay out ' + (fraction >= .8 ? '2/2' : '1/2') : 'Step back 3 m to hear Kindle'
        if (fraction < .6) return 'Hold to knock · ' + (1 + Math.floor(5*fraction)) + ' of 3'
        if (this.course === 'boat' && this.answering && fraction >= .8) return 'Stay out · Stand still · 2/2'
        return this.answering ? 'Stay out · Reply ' + (fraction >= .8 ? '2' : '1') + ' of 2' : 'Back away 3 m to listen'
      case 'draw': {
        if (fraction < 1 / 3) return 'Hold the handle · 1/3'
        const side = goal.x > this.anchorX ? 'right' : 'left'
        if (this.course === 'hand' && fraction < 2 / 3) return 'Lower ' + side + ' handle · 2/3'
        return fraction < 2 / 3 ? 'Haul ' + side + ' · 2/3' : 'Set ' + side + ' brake · 3/3'
      }
      case 'vent':
        if (this.index === 2 && this.left) return 'Back away 3 m to vent'
        if (this.index === 6) {
          if (this.left) return (this.lastX - this.anchorX) ** 2 + (this.lastY - this.anchorY) ** 2 < replyReach ** 2
            ? 'Back away 3 m to a side' : 'Move left or right to send'
          return fraction < .5 ? 'Open valve · Pick a call'
            : this.course === 'apology' ? 'Return · Apology sent' : 'Return · Forecast sent'
        }
        return this.left ? 'Back away 3 m' : fraction < .5 ? 'Open the valve' : 'Return to seal it'
      case 'defend':
        if (this.choice) return 'Hold or take the toggle'
        if (this.course === 'whistle') return 'Follow each breath · Kill to pump'
        return 'Hold ground · Kills speed it up'
      case 'drift':
        if (this.index !== 0) return 'Stay with the moving ring'
        if (fraction < moonrise) return 'Hold until the seals light'
        if (choosingShadow(fraction)) {
          if (!this.choiceTitle) return 'Return to the stone clock'
          if ((goal.x - this.lastX) ** 2 + (goal.y - this.lastY) ** 2 > seal2) return 'Stand on either seal'
          return goal.x > this.anchorX ? 'Hold for the sun' : 'Hold for the moon'
        }
        return this.course === 'moon' ? 'Moon · Follow the shadow' : 'Sun · Follow the shadow'
      case 'listen':
        if (this.course === 'hand') return 'Trace the print to the lever'
        if (this.choice) return this.index === 1 ? 'Stay or stop on the note' : 'Hold or touch the print'
        return this.quiet ? 'Stand still and listen' : 'Stop moving to listen'
      case 'pulse':
        if (this.course === 'sea' && fraction >= 1/3) {
          const side = fraction < 2/3 ? 'left piston' : 'right piston'
          return (this.lightAt(tick) ? 'Catch · ' : 'Move to ') + side
        }
        if (this.course === 'rift')
          return this.lightAt(tick) ? 'Catch · Hold the lever' : 'Hold · Wait for steam'
        return this.lightAt(tick) ? 'Catch three pulses' : 'Stay · Wait for the next pulse'
    }
  }

  private outlet(p: Spot) {
    const marks = bearings[this.index]!.marks
    const dot = (p.x-this.anchorX)*marks[0].x + (p.y-this.anchorY)*marks[0].y
    return marks[dot>0 ? 0 : 1].id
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
    const work = this.kind
    const dial = this.index === 0 && work === 'drift'
    const fraction = o.progress / o.target
    // A single, trackable marker. Step across the diameter before the
    // seal sets to change course. Once set it never snaps to the other side.
    const choosing = dial && choosingShadow(fraction)
    if (choosing) {
      const x = p.x - this.anchorX
      const next = this.anchorX + (x < 0 ? -shadowRadius : shadowRadius)
      if (next !== o.x && (next - p.x) ** 2 + (o.y - p.y) ** 2 <= seal2) {
        // Only the unconfirmed seal starts again when crossing sides.
        o.progress = moonrise * o.target
        o.x = next
      }
    }
    let d2 = (p.x - o.x) ** 2 + (p.y - o.y) ** 2
    this.quiet = (p.x - this.lastX) ** 2 + (p.y - this.lastY) ** 2 < .00015
    this.lastX = p.x
    this.lastY = p.y
    // When the regular centre remains available, leaving its hold
    // deliberately can engage an optional mark. Only Cem needs silence.
    const extra = work === 'listen' || (work === 'defend' && this.index === 3)
    if (extra && d2 > reach2 && !this.course) {
      const plate = this.choice?.marks[0]
      if (plate && (this.quiet || plate.id !== 'whistle')) {
        const x = this.anchorX + plate.x, y = this.anchorY + plate.y
        const gap = (p.x-x)**2 + (p.y-y)**2
        if (gap <= seal2) {
          this.course = plate.id
          this.joinedAt = fraction
          o.x = x
          o.y = y
          d2 = gap
        }
      }
    }
    // Both channels start as soon as the first cup is full. The
    // original arrow still leads straight to the lower channel.
    if (this.index === 5 && work === 'sweep' && !this.course && fraction >= .25) {
      const high = p.y < this.anchorY
      const y = this.anchorY + (high ? -cistern : cistern)
      d2 = (p.x-o.x)**2 + (p.y-y)**2
      if (d2 > seal2) return false
      this.course = high ? 'shelf' : 'ford'
      o.y = y
    }
    if (this.left) {
      if (work !== 'knock') {
        if (d2 < replyReach ** 2) return false
        if (this.index === 2) this.course = this.outlet(p)
        if (this.index === 6) {
          const side = p.x - this.anchorX
          if (Math.abs(side) < 1.5) return false
          this.course = side < 0 ? 'forecast' : 'apology'
        }
        this.left = false
        return false
      }
      // Liv's three calls, Tove's two replies. Crossing the boundary
      // pauses the answer. Already heard knocks do not have to be repeated.
      this.answering = d2 >= 2.6 ** 2
      if (!this.answering) return false
      // Only the ship offers boat and shore. At Heaven's Gate the
      // reply comes from the hatchling, wherever Liv is standing.
      if (this.index === 7) this.course ??= this.outlet(p)
      if (this.course === 'boat' && fraction >= .8 && !this.quiet) return true
    } else if (d2 > (choosing ? seal2 : reach2)) return false
    if (this.openAt < 0) this.openAt = tick
    if (work === 'tune' && !this.quiet && (this.course === 'apology' ? listening(fraction) : fraction >= 2/3))
      return true
    if ((work === 'prism' || work === 'pulse') && !this.lightAt(tick)) return true
    if (!this.quiet && ((work === 'listen' && this.course !== 'hand') ||
        (work === 'triangulate' && o.progress >= .2*o.target))) return true
    const before = o.progress
    const amount = this.pace * (work === 'defend' ? 1 + Math.min(gain, 3) * 28 : 1)
    o.progress = Math.min(o.target, o.progress + amount)
    if (work === 'pulse') {
      // Only a third of the transmission fits in each pulse.
      o.progress = Math.min(o.progress, this.pulseLimit(tick))
    }
    if (work === 'knock' && !this.left && o.progress >= .6 * o.target) {
      o.progress = .6 * o.target
      this.left = true
    }
    // A defence kill can fill the last fifth in one tick. Record the
    // ordinary button before returning, even on a full final wave.
    if (extra && !this.course) {
      const booth = bearings[this.index]
      if (booth?.centre && o.progress >= booth.lock! * o.target) this.course = booth.centre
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
    } else if (work === 'pulse' && this.course === 'sea') {
      if (before < o.target/3 && t >= 1/3) o.x = this.anchorX - this.radius
      else if (before < 2*o.target/3 && t >= 2/3) o.x = this.anchorX + this.radius
    } else if (this.index === 5 && work === 'sweep') {
      // Fill the same four mouths with one diagonal crossing. Take
      // the ford to cross early or stay on the shelf until the end.
      const shelf = this.course === 'shelf'
      o.x = this.anchorX + (t < .25 ? 0 : t >= .5 && t < .75 ? -cistern : cistern)
      o.y = this.anchorY + (t < .25 ? 0 : t < .5 ? (shelf ? -cistern : cistern)
        : t >= .75 && shelf ? cistern : -cistern)
    } else if (work === 'align' && this.course === 'button') {
      // Four stops, 3.54 m apart. Even the nearest pair of hold
      // circles cannot be charged at once from a common midpoint.
      if (t >= .1) {
        const part = Math.floor((t-.1)/.225)
        const offset = 2.5 * Math.SQRT1_2
        o.x = this.anchorX + (part < 2 ? offset : -offset)
        o.y = this.anchorY + (part === 0 || part === 3 ? -offset : offset)
      }
    } else if (work === 'align' && this.course === 'toggle') {
      // Eilidh’s single thread and Cem’s square both travel 13.1 m.
      // Ease into each high-curvature turn without adding dwell time.
      const orbit = Math.PI * 2 * t
      const u = orbit - .04*Math.sin(2*orbit) - .055*Math.sin(4*orbit)
      o.x = this.anchorX + 2.5 * Math.sin(u)
      o.y = this.anchorY + .873 * Math.sin(2*u)
    } else if (work === 'listen') {
      if (this.course === 'hand') {
        // Renzo runs the film back to the emergency lever. If she
        // loses the print it waits, like every travelling sight.
        const u = glide((t - this.joinedAt) / (1 - this.joinedAt))
        o.x = this.anchorX - 1.94 * Math.sin(Math.PI * u)
        o.y = this.anchorY + bearings[this.index]!.marks[0].y * (1-u)
      }
    } else if (work === 'defend' && this.course === 'whistle') {
      o.x = this.anchorX + this.radius * Math.sin(2 * Math.PI * t)
    } else if (dial) {
      if (t >= shadowLock) {
        this.course ??= o.x > this.anchorX ? 'sun' : 'moon'
        const angle = 2 * Math.PI * (t - shadowLock) / (1 - shadowLock)
        o.x = this.anchorX + (this.course === 'sun' ? 1 : -1) * shadowRadius * Math.cos(angle)
        o.y = this.anchorY + shadowRadius * Math.sin(angle)
      } else if (fraction < moonrise && t >= moonrise)
        o.x = this.anchorX + (p.x < this.anchorX ? -shadowRadius : shadowRadius)
    } else if (work === 'lift' || work === 'tune') {
      const bearing = work === 'tune' && this.course === 'apology'
        ? glide(t*6) - 2*glide((t-1/4)*3) + glide((t-2/3)*6)
        : offset(work, t)
      o.x = this.anchorX + this.radius * bearing
      o.y = this.anchorY
    } else if (work === 'draw') {
      // Take the slack on the far side of the spool, then cross back to
      // the opposite brake. Staying in one overlap cannot wind the drum.
      if (before < o.target / 3 && t >= 1 / 3) {
        const low = this.course === 'hand'
        o.x = this.anchorX + (p.x > this.anchorX ? -1 : 1) * (this.radius + .45) * (low ? .8 : 1)
        if (low) o.y = this.anchorY + (this.radius + .45) * .6
      } else if (before < 2 * o.target / 3 && t >= 2 / 3) {
        o.x = this.anchorX + (o.x > this.anchorX ? -1.05 : 1.05)
        o.y = this.anchorY
      }
    } else if (work === 'drift' || work === 'align' || work === 'sweep') {
      let theta = this.angle
      let length = this.radius
      if (work === 'drift') {
        theta += this.turn * t * 2 * Math.PI
        length *= Math.min(1, t * 8)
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
  get receipt() {
    return { index: this.index, signals: this.signals, rescued: this.rescued,
      ...(this.rescued && this.course ? { course: this.course } : {}) }
  }
}
