import type { Enemy } from './combat.ts'
type Point = { x: number; y: number }
type Action = 'sleep' | 'rise' | 'hunt' | 'lift' | 'hurl' | 'smash' | 'rest' | 'finish' | 'dead'
export type StoneCue =
  | 'stone-heave'
  | 'megalith-crash'
  | 'katana-rise'
  | 'katana-stab'
  | 'pistol'
  | 'iron-rattle'
  | 'step-stone'
  | 'dash'
  | 'shard'
  | 'charge'
  | 'timebreak'
  | 'casings'
  | 'katana'
  | 'lock-fit'
export const riseDuration = 246
export const liftDuration = 65
export const beats = [
  { title: 'Vault onto his back', duration: 78 },
  { title: 'Break the shoulder stone', duration: 99 },
  { title: 'Drive the blade home', duration: 78 },
  { title: 'Fire through the visor', duration: 120 },
]
/** Fixed steps. Time in the field stops, but the performers keep a continuous clock across cuts and retries. */
export class RingDuel {
  foe?: Enemy
  mode: Action = 'sleep'
  age = 0
  clock = 0
  face = 0
  speed = 0
  stones: Point[] = []
  fallen: Point[] = []
  aim = { x: 0, y: 0 }
  start = { x: 0, y: 0 }
  remains = { x: 0, y: 0 }
  cues: StoneCue[] = []
  phase = 0
  moving = false
  misses = 0
  enraged = false
  lastAttack?: 'smash' | 'hurl'
  private urgent = false
  private waveHit = false
  private fractured = false
  private stride = 0
  get march() {
    return this.stride
  }
  get finishing() {
    return this.mode === 'finish'
  }
  get cinematic() {
    return this.finishing || this.mode === 'rise'
  }
  get waiting() {
    return this.finishing && !this.moving && this.age >= 22
  }
  get window() {
    return 144 + Math.min(this.misses, 3) * 48
  }
  get remaining() {
    return Math.max(0, Math.min(1, 1 - (this.age - 22) / this.window))
  }
  get progress() {
    return this.moving ? this.age / beats[this.phase].duration : 0
  }
  get windup() {
    return this.mode === 'hurl' ? (this.urgent ? 65 : 77) : this.urgent ? 51 : 63
  }
  get radius() {
    return (this.mode === 'rest' ? this.lastAttack : this.mode) === 'hurl' ? 2.25 : 2.8
  }
  /** One delayed aftershock. Its safe centre is intentional: dash in, or clear the outer edge. */
  get wave() {
    return this.mode === 'rest' && this.fractured && this.age >= 11 && this.age <= 54
      ? this.radius + (this.age - 11) * 0.104
      : 0
  }
  get intact() {
    return this.stones[this.fallen.length]
  }
  private enter(mode: Action) {
    this.mode = mode
    this.age = 0
    this.speed = 0
  }
  wake(foe: Enemy, door: Point, player: Point) {
    this.foe = foe
    foe.x = door.x
    foe.y = door.y + 1.6
    this.face = Math.atan2(player.x - foe.x, player.y - foe.y)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.32
      this.stones.push({ x: door.x + Math.sin(a) * 4.8, y: door.y + Math.cos(a) * 4.8 })
    }
    this.enter('rise')
    this.cues.push('stone-heave')
  }
  /** End in the stance actually on screen. The chest stays by his feet. */
  landing() {
    const s = Math.sin(this.face),
      c = Math.cos(this.face)
    return { x: this.remains.x + 2.05 * c - 3.55 * s, y: this.remains.y - 3.55 * c - 2.05 * s }
  }
  check(player: Point) {
    const e = this.foe
    if (!e || this.finishing || this.mode === 'rise' || this.mode === 'dead') return
    if (e.health > 0.05 * e.maxHealth) {
      if (!this.enraged && e.health <= 0.5 * e.maxHealth) {
        this.enraged = true
        this.cues.push('iron-rattle', 'charge')
      }
      return
    }
    e.health = Math.max(1, e.health)
    e.flash = 0
    const dx = player.x - e.x,
      dy = player.y - e.y
    const distance = Math.max(2.45, Math.min(4.5, Math.hypot(dx, dy)))
    this.face = Math.atan2(dx, dy)
    this.start = { x: e.x + Math.sin(this.face) * distance, y: e.y + Math.cos(this.face) * distance }
    this.remains = { x: e.x, y: e.y }
    // An interrupted lift loses its stone instead of snapping it back into the ring.
    if (this.intact && (this.mode === 'hurl' || this.mode === 'smash' || this.mode === 'lift')) {
      this.fallen.push({ x: e.x + Math.cos(this.face) * 2, y: e.y - Math.sin(this.face) * 2 })
      this.cues.push('shard')
    }
    this.enter('finish')
    this.cues.push('timebreak')
  }
  execute(press: boolean) {
    if (!this.finishing) return false
    this.age++
    this.clock++
    if (!this.moving) {
      if (this.waiting && press) {
        this.moving = true
        this.age = 0
        if (!this.phase) this.cues.push('katana-rise')
        if (this.phase === 1) this.cues.push('katana')
        if (this.phase === 2) this.cues.push('dash')
        if (this.phase === 3) this.cues.push('lock-fit')
      } else if (this.remaining <= 0) {
        this.age = -15
        this.misses++
      }
      return false
    }
    if (this.phase === 0 && this.age === 63) this.cues.push('step-stone')
    if (this.phase === 1 && [22, 76].includes(this.age)) this.cues.push('megalith-crash')
    if (this.phase === 1 && this.age === 26) this.cues.push('shard')
    if (this.phase === 2 && this.age === 30) this.cues.push('katana-stab', 'iron-rattle')
    if (this.phase === 3 && this.age === 23) this.cues.push('pistol')
    if (this.phase === 3 && this.age === 38) this.cues.push('casings', 'iron-rattle')
    if (this.phase === 3 && this.age === 91) this.cues.push('step-stone')
    if (this.age < beats[this.phase].duration) return false
    this.moving = false
    this.age = 0
    if (++this.phase < beats.length) return false
    this.enter('dead')
    return true
  }
  private target(p: Point, thrown: boolean) {
    this.aim = { x: p.x, y: p.y }
    this.urgent = this.enraged
    this.enter(thrown ? 'hurl' : 'smash')
  }
  advance(p: Point & { z?: number }, hurt: (amount: number, dx: number, dy: number) => void) {
    if (this.finishing || this.mode === 'sleep') return
    this.age++
    this.clock++
    const e = this.foe
    if (!e) return
    const dx = p.x - e.x,
      dy = p.y - e.y,
      d = Math.hypot(dx, dy)
    e.knockX = e.knockY = e.liftSpeed = e.z = 0
    e.flash = Math.max(0, e.flash - 1 / 60)
    if (this.mode === 'rise') {
      if (this.age === 46 || this.age === 118 || this.age === 218) this.cues.push('megalith-crash')
      if (this.age === 83) this.cues.push('stone-heave')
      if (this.age === 175) this.cues.push('iron-rattle')
      if (this.age >= riseDuration) this.enter('hunt')
    } else if (this.mode === 'rest') {
      const r = this.wave
      if (
        r &&
        !this.waveHit &&
        (p.z ?? 0) < 0.42 &&
        Math.abs(Math.hypot(p.x - this.aim.x, p.y - this.aim.y) - r) < 0.36
      ) {
        this.waveHit = true
        hurt(12, p.x - this.aim.x, p.y - this.aim.y)
      }
      if (this.age >= (this.fractured ? 65 : 63)) this.enter('hunt')
    } else if (this.mode === 'hunt' || this.mode === 'lift') {
      const diff = Math.atan2(dx, dy) - this.face
      this.face += Math.max(-0.105, Math.min(0.105, Math.atan2(Math.sin(diff), Math.cos(diff))))
      if (this.mode === 'lift') {
        if (this.age >= liftDuration) this.target(p, d > 4.5)
      } else if (this.intact && this.age > (this.enraged ? 27 : 45)) {
        this.enter('lift')
        this.cues.push('stone-heave')
      } else if (!this.intact && d < 3.6) {
        this.target(p, false)
      } else if (d > 2) {
        this.speed = this.intact ? (this.enraged ? 3.9 : 2.45) : 5.7
        const step = Math.floor(this.stride / 1.55)
        this.stride += this.speed / 60
        if (Math.floor(this.stride / 1.55) > step) {
          this.cues.push('step-stone')
        }
        e.x += ((dx / d) * this.speed) / 60
        e.y += ((dy / d) * this.speed) / 60
      }
    } else if (this.mode === 'hurl' || this.mode === 'smash') {
      const thrown = this.mode === 'hurl'
      if (this.age === Math.round(this.windup * (thrown ? 0.3 : 0.74))) this.cues.push('dash')
      if (this.age < this.windup) return
      if (this.intact) this.fallen.push(this.aim)
      this.cues.push('megalith-crash')
      if (Math.hypot(p.x - this.aim.x, p.y - this.aim.y) < this.radius) hurt(thrown ? 19 : 24, dx, dy)
      this.lastAttack = this.mode
      this.fractured = this.urgent || !this.intact
      this.waveHit = false
      this.enter('rest')
    }
  }
}
