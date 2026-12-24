import type { Enemy } from './combat.ts'
type Point = { x: number; y: number }
type Action = 'sleep' | 'rise' | 'hunt' | 'lift' | 'hurl' | 'smash' | 'rest' | 'finish' | 'dead'
export type StoneCue = 'stone-heave' | 'megalith-crash' | 'katana-rise' | 'katana-stab' | 'pistol' | 'iron-rattle'
export const beats = [
  { title: 'Vault onto his back', duration: 78 },
  { title: 'Shatter the shoulder stone', duration: 99 },
  { title: 'Drive the blade home', duration: 78 },
  { title: 'Fire through the visor', duration: 120 },
]
/** Fixed steps. The duel uses its own clock while the rest of the field is suspended. */
export class RingDuel {
  foe?: Enemy
  mode: Action = 'sleep'
  age = 0
  face = 0
  speed = 0
  stones: Point[] = []
  fallen: Point[] = []
  aim = { x: 0, y: 0 }
  start = { x: 0, y: 0 }
  cues: StoneCue[] = []
  phase = 0
  moving = false
  misses = 0
  get finishing() {
    return this.mode === 'finish'
  }
  get waiting() {
    return this.finishing && !this.moving && this.age >= 22
  }
  get window() {
    return 144 + Math.min(this.misses, 3) * 48
  }
  get remaining() {
    return Math.min(1, 1 - (this.age - 22) / this.window)
  }
  get progress() {
    return this.moving ? this.age / beats[this.phase].duration : 0
  }
  get windup() {
    return this.mode === 'hurl' ? 77 : 63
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
  check(player: Point) {
    const e = this.foe
    if (!e || this.finishing || e.health > 0.05 * e.maxHealth) return
    e.health = Math.max(1, e.health)
    this.start = { x: player.x, y: player.y }
    this.face = Math.atan2(player.x - e.x, player.y - e.y)
    this.enter('finish')
  }
  // An expired prompt gives Liv another chance at this hold. It never replays damage or drops another chest.
  execute(press: boolean) {
    this.age++
    if (!this.moving) {
      if (this.waiting && press) {
        this.moving = true
        this.age = 0
        if (!this.phase) this.cues.push('katana-rise')
      } else if (this.remaining <= 0) {
        this.age = -15
        this.misses++
      }
      return false
    }
    if (this.phase === 1 && [22, 76].includes(this.age)) this.cues.push('megalith-crash')
    if (this.phase === 2 && this.age === 30) this.cues.push('katana-stab', 'iron-rattle')
    if (this.phase === 3 && this.age === 23) this.cues.push('pistol')
    if (this.age < beats[this.phase].duration) return false
    this.moving = false
    this.age = 0
    if (++this.phase < beats.length) return false
    this.enter('dead')
    return true
  }
  advance(p: Point, hurt: (amount: number, dx: number, dy: number) => void) {
    const e = this.foe
    if (!e || this.finishing) return
    this.age++
    const dx = p.x - e.x,
      dy = p.y - e.y,
      d = Math.hypot(dx, dy)
    e.knockX = e.knockY = e.liftSpeed = e.z = 0
    e.flash = Math.max(0, e.flash - 1 / 60)
    if (this.mode === 'rise' || this.mode === 'rest') {
      if (this.age >= (this.mode === 'rest' ? 63 : 126)) this.enter('hunt')
    } else if (this.mode === 'hunt') {
      this.face = Math.atan2(dx, dy)
      if (this.intact && this.age > 45) {
        this.enter('lift')
        this.cues.push('stone-heave')
      } else if (!this.intact && d < 3.6) {
        this.aim = { x: p.x, y: p.y }
        this.enter('smash')
      } else if (d > 2) {
        this.speed = this.intact ? 2.45 : 5.7
        e.x += ((dx / d) * this.speed) / 60
        e.y += ((dy / d) * this.speed) / 60
      }
    } else if (this.mode === 'lift') {
      this.face = Math.atan2(dx, dy)
      if (this.age >= 56) {
        this.aim = { x: p.x, y: p.y }
        this.enter(d > 4.5 ? 'hurl' : 'smash')
      }
    } else if (this.age >= this.windup) {
      if (this.intact) this.fallen.push(this.aim)
      this.cues.push('megalith-crash')
      const thrown = this.mode === 'hurl'
      if (Math.hypot(p.x - this.aim.x, p.y - this.aim.y) < (thrown ? 2.25 : 2.8)) hurt(thrown ? 19 : 24, dx, dy)
      this.enter('rest')
    }
  }
}
