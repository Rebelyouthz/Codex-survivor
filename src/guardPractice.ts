import { CombatSim } from './combat.ts'
import { GUARD_TIME, MIRROR_GUARD_TIME } from './guardTrace.ts'
import type { LessonAttack } from './lessonAttack.ts'

const frame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const ready = 36
/** A rehearsal has no profile, inventory, run ID, RNG or callbacks shared with the expedition. */
export class GuardPractice {
  readonly move: LessonAttack
  sim: CombatSim
  readonly contact: number
  half = false
  state: 'ready' | 'playing' | 'done' = 'ready'
  attempts = 0
  successes = 0
  press = 0
  result?: 'parry' | 'hurt' | 'miss'
  private wait = ready
  private debt = 0
  private impact = 0
  readonly mirror: boolean
  readonly guardTicks: number
  constructor(move: LessonAttack, mirror = false) {
    this.mirror = mirror
    this.guardTicks = Math.ceil((mirror ? MIRROR_GUARD_TIME : GUARD_TIME) * 60)
    this.move = move
    // Calibrate against the real hit test. In particular a leap can hit before the landing circle.
    const rehearsal = CombatSim.guardLesson(move, mirror)
    for (let i = 0; i < 180; i++) {
      rehearsal.step(frame)
      if (rehearsal.events.some((e) => e.type === 'hurt')) break
    }
    this.contact = rehearsal.tick
    this.sim = CombatSim.guardLesson(move, mirror)
  }
  get opening() {
    return this.contact - this.guardTicks + 1
  }
  get fraction() {
    return Math.min(1, this.sim.tick / this.contact)
  }
  get timing() {
    if (!this.result)
      return this.wait
        ? 'Get ready'
        : this.press
          ? 'Guard raised'
          : this.sim.tick + 1 >= this.opening
            ? 'Parry now'
            : 'Watch the tell'
    if (this.result === 'miss') return 'No contact · Try again'
    if (!this.press) return 'Hit · No guard'
    const diff = this.press - this.impact
    const time = Math.round((Math.abs(diff) * 1000) / 60) + ' ms'
    if (this.result === 'parry') return diff === 0 ? 'Parried · On contact' : 'Parried · ' + time + ' before contact'
    return diff < 0 ? 'Early · ' + time + ' before contact' : 'Late · ' + time + ' after contact'
  }
  start() {
    if (this.state === 'playing') return
    if (this.state === 'done') this.sim = CombatSim.guardLesson(this.move, this.mirror)
    this.wait = ready
    this.impact = this.press = this.debt = 0
    this.result = undefined
    this.state = 'playing'
  }
  guard() {
    if (this.state !== 'playing' || this.press || this.wait > 0) return
    this.press = this.sim.tick + 1
  }
  advance(dt: number, consume: (s: CombatSim) => void) {
    if (this.state !== 'playing') return 0
    let steps = 0
    this.debt += Math.min(0.1, dt) * (this.half ? 30 : 60)
    while (this.debt >= 1) {
      this.debt--
      if (this.wait > 0) {
        this.wait--
        continue
      }
      const sim = this.sim
      const block =
        !!this.press && sim.tick + 1 >= this.press && sim.tick < this.press + this.guardTicks - 1 && !this.impact
      sim.step(block ? { ...frame, block } : frame)
      steps++
      if (!this.impact) {
        const hit = sim.events.find((e) => e.type === 'hurt' || e.type === 'parry')
        if (hit || sim.tick > this.contact + 3) {
          this.impact = sim.tick
          this.result = hit ? (hit.type === 'parry' ? 'parry' : 'hurt') : 'miss'
          if (hit) this.attempts++
          if (this.result === 'parry') this.successes++
        }
      }
      consume(sim)
      if (this.impact && (sim.tick - this.impact >= 28 || sim.status !== 'active')) {
        this.state = 'done'
        break
      }
    }
    return steps / 60
  }
}
