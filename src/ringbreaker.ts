import { RiteTime, impactTime } from './riteTime.ts'
import { directWeapon, impactWeight, responseIndex } from './impactMotion.ts'
import { tightVolley } from './volleyImpact.ts'
import { impulsePath } from './impulsePath.ts'
import { reaction } from './reaction.ts'
import type { CombatEvent, Enemy } from './combat.ts'
import { Footwork } from './bossFootwork.ts'
import { RingFault } from './ringFault.ts'
type Point = { x: number; y: number }
type Action = 'sleep' | 'rise' | 'hunt' | 'lift' | 'hurl' | 'smash' | 'rest' | 'fault' | 'finish' | 'dead'
export type RingImpact = 'throw' | 'slam' | 'landing' | 'right fist' | 'left fist' | 'shockwave' | 'return wave'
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
export const waveHalfWidth = 0.36
const waveStart = 11, waveEnd = 54, waveSpeed = 0.104
const breakEnd = waveEnd + 72
const waveReach = (waveEnd - waveStart) * waveSpeed + waveHalfWidth
// Distance from planted feet to the centre of the bare knuckles at contact.
const fistReach = 1.85
export const contactFrames = [63, 22, 30, 23] as const
export const beats = [
  { title: 'Vault onto his back', duration: 78 },
  { title: 'Break the shoulder stone', duration: 99 },
  { title: 'Drive the blade home', duration: 78 },
  { title: 'Fire through the visor', duration: 120 },
]
/** Fixed steps. Time in the field stops, but the performers keep a continuous clock across cuts and retries. */
export class RingDuel {
  foe?: Enemy
  // Visual only. Keep the impact for every draw between fixed ticks.
  readonly recoil = {
    at: -100, variant: 0, power: 0, charged: false, frozen: false, arc: false,
    side: 1, high: false, tempo: 1, bank: 0, bow: 0, reach: 0, lag: 0,
  }

  noteContact(e: CombatEvent) {
    if (e.lingering || !this.foe || this.foe.id !== e.targetId || this.foe.generation !== e.targetGeneration) return
    const response = this.recoil
    const weapon = directWeapon(e), path = impulsePath(e, weapon)
    const profile = weapon || e.powerId ? reaction(e) : undefined
    // A wide pattern at range no longer takes the same weight as a
    // point-blank volley. The range upgrade travels on the impact.
    const volley = tightVolley(e)
    const scattered = e.pelletTravel !== undefined && !volley
    const bullet = e.round === 'armor' ? .82 : e.round === 'dumdum' ? 1.21 : e.round === 'hollow' ? 1.12 : 1
    const load = (.63 + .37 * (profile?.force ?? 1)) * (scattered ? .52 : bullet)
    const power = Math.min(.51, load * impactWeight(e) * (.21 + (e.zone === 'head' ? .08 : 0) +
      (e.affinity === 'water' ? .07 : 0) + Math.min(.17, (e.trauma ?? 0)*3)))
    // Do not repeatedly restart anticipation under automatic fire.
    if (this.clock - response.at < 7 && !this.finishing) {
      response.power = Math.max(response.power,power)
      return
    }
    const across = e.dx * Math.cos(this.face) - e.dy * Math.sin(this.face)
    response.side = Math.sign(e.eccentricity || -across) || 1
    response.high = e.zone === 'head'
    response.arc = e.powerId === 'lightning' || e.powerId === 'thunderhead'
    const overhead = path === 'overhead' || e.bladeCut === 'plunge'
    const hooked = path === 'hook' || path === 'draw'
    const cut = !!e.edge || path === 'sweep' || weapon === 'katana'
    const rising = path === 'upthrow' || e.bladeCut === 'rising'
    const shaft = weapon === 'longbow' || weapon === 'crossbow' || weapon === 'thornjack' ||
      weapon === 'harpoon' || weapon === 'foldbow' || weapon === 'sunspike'
    response.tempo = .72 + .83 * (profile?.recovery ?? .30)
    response.bank = cut ? .63 : overhead ? .055 : path === 'push' ? .17 : e.zone === 'arm' ? .44 : .22
    response.bow = overhead ? .59 : rising ? -.57 : hooked ? .32 : path === 'push' ? -.33 :
      response.high ? -.43 : e.zone === 'leg' ? .19 : -.16
    response.reach = overhead ? 1 : hooked ? .79 : shaft ? .6 : cut ? .41 :
      path === 'push' || volley ? .68 : .07
    response.lag = shaft ? (e.perforated ? 1.2 : 5.3) : hooked ? 4.2 : cut ? 3.1 : overhead ? 0 : 1.7
    response.at = this.clock
    response.variant = responseIndex(e)
    response.power = power
    response.charged = e.element === 'electric'
    response.frozen = e.element === 'ice'
  }

  mode: Action = 'sleep'
  age = 0
  clock = 0
  face = 0
  speed = 0
  stones: Point[] = []
  fallen: Point[] = []
  readonly fault = new RingFault()
  private callFault = false
  private lastCooldown = 0
  private dashAt = -100
  aim = { x: 0, y: 0 }
  start = { x: 0, y: 0 }
  remains = { x: 0, y: 0 }
  cues: StoneCue[] = []
  phase = 0
  readonly beat = new RiteTime()
  // Capture on the simulation tick so a skipped render cannot delay a burst.
  impactOn = -1
  get performanceClock() {
    return this.finishing ? this.finishStart + this.beat.time : this.clock
  }
  private finishStart = 0
  get performanceAge() {
    if (!this.finishing || !this.moving) return this.age
    return impactTime(this.age, this.phase === 1 && this.age > 48 ? 76 : contactFrames[this.phase])
  }
  moving = false
  misses = 0
  retrying = false
  enraged = false
  lastAttack?: 'smash' | 'hurl'
  private heldFinish = true
  private urgent = false
  private waveSpent = false
  private contactClock = -1
  private fractured = false
  private stride = 0
  private trail = new Footwork()
  private arena = Infinity
  private seen = { x: 0, y: 0 }
  private escape = { x: 0, y: 0 }
  private takeoff = { x: 0, y: 0 }
  private travel = { x: 0, y: 0 }
  private overextended = false
  private returnBlow = false
  private returnedLast = false
  private centreOpen = false
  private broken = false
  private bearing = 0
  private vaulting = false
  private striking = 0
  get fist() {
    return this.mode === 'smash' || this.mode === 'rest' ? this.striking : 0
  }
  get leaping() {
    return this.mode === 'smash' && this.vaulting
  }
  get aftershock() {
    return this.mode === 'rest' ? this.fractured : this.urgent || this.fallen.length >= 5
  }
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
    if (this.leaping) return this.urgent ? 65 : 75
    return this.mode === 'hurl' ? (this.urgent ? 65 : 77) : this.urgent ? 51 : 63
  }
  get radius() {
    return (this.mode === 'rest' ? this.lastAttack : this.mode) === 'hurl' ? 2.25 : 2.8
  }
  // Every other late strike calls the shock back to the impact point.
  // Lock the direction at aim time. Taking damage cannot flip a live tell.
  get recalling() {
    return this.returnBlow && (this.mode === 'smash' || this.mode === 'hurl' || this.mode === 'rest')
  }
  get waveOrigin() {
    return this.radius + (this.recalling ? (waveEnd - waveStart) * waveSpeed : 0)
  }
  get captureRadius() {
    return this.mode === 'rest' && this.returnBlow && this.centreOpen && this.age < waveEnd
      ? this.radius - waveHalfWidth : 0
  }
  get guardBroken() {
    return this.mode === 'fault' ? this.fault.counter >= 0 : this.mode === 'rest' && this.broken
  }
  get breakAge() {
    if (this.mode === 'fault' && this.fault.counter >= 0) return this.age - this.fault.counter
    return this.guardBroken ? this.age - waveEnd : -1
  }
  /** One delayed aftershock. The protected centre is always inside the marked edge. */
  get wave() {
    return this.mode === 'rest' && this.fractured && this.age >= waveStart && this.age <= waveEnd
      ? this.radius + (this.returnBlow ? waveEnd - this.age : this.age - waveStart) * waveSpeed
      : 0
  }
  /** Death freezes the clock on the live contact. Never pass an earlier
   * attack on to another defeat report. */
  get lastImpact(): RingImpact | undefined {
    if (this.mode === 'fault' && this.clock === this.contactClock) return 'shockwave'
    if (this.mode !== 'rest' || this.clock !== this.contactClock) return
    if (this.waveSpent) return this.returnBlow ? 'return wave' : 'shockwave'
    if (this.lastAttack === 'hurl') return 'throw'
    if (this.vaulting) return 'landing'
    if (this.fist) return this.fist > 0 ? 'right fist' : 'left fist'
    return 'slam'
  }
  hint(player: Point & { dashCooldown?: number }, canDash = true) {
    const ready = canDash && (player.dashCooldown ?? 0) <= 0
    if (this.mode === 'fault') {
      if (this.guardBroken) return 'Guard broken · +40% power'
      const fault = this.fault
      if (fault.contact || this.age > fault.end || !fault.inLane(player) ||
          fault.along(player) < fault.front(this.age) - fault.halfDepth) return 'Clear · Strike now'
      const gap = fault.along(player)
      const arrival = fault.release + fault.duration * gap / fault.length
      // Do not prompt a dash into the rocks before they can rise.
      if (ready && this.age >= fault.release - gap / .39 && arrival - this.age <= 14) return 'Dash through · Break guard'
      return 'Stone surge · Sidestep'
    }
    if (this.mode === 'lift') return 'Watch for the circle'
    if (this.mode === 'hurl' || this.mode === 'smash') {
      const gap = Math.hypot(player.x - this.aim.x, player.y - this.aim.y)
      if (gap >= this.radius) {
        if (this.returnBlow) return gap > this.waveOrigin + waveHalfWidth
          ? 'Clear · Stay outside' : 'After impact · Run in'
        if (this.aftershock && gap < this.radius + waveReach)
          return ready ? 'Clear · Save Dash for wave' : 'Wave next · Keep moving'
        return 'Clear · Stay outside'
      }
      // Allow a thumb about 0.3 s to respond. A dash earlier in the
      // wind-up can end before impact and leave no dash for the crest.
      if (this.windup - this.age <= 18) return ready ? 'Dash out now' : 'Keep moving out'
      if (this.returnBlow) return 'Step out · Then back in'
      if (this.leaping) return 'Sidestep the landing'
      if (this.mode === 'hurl') return 'Throw · Leave the circle'
      if (this.fist) return this.fist > 0 ? 'Right fist · Sidestep' : 'Left fist · Sidestep'
      return 'Slam · Leave the circle'
    }
    if (this.mode === 'rest') {
      if (this.guardBroken) return 'Guard broken · Strike now'
      if (this.returnBlow && this.age < waveEnd) {
        const gap = Math.hypot(player.x - this.aim.x, player.y - this.aim.y)
        const crest = this.wave || this.waveOrigin
        if (gap > crest + waveHalfWidth) return 'Clear · Stay outside'
        if (gap < this.radius - waveHalfWidth)
          return this.centreOpen ? 'Hold centre · Break guard' : 'Safe · Strike now'
        if (this.waveSpent) return this.centreOpen ? 'Reach the centre' : 'Recovering · Strike now'
        if (this.centreOpen && ready && crest - gap < 2.2) return 'Dash into the centre'
        return this.centreOpen ? 'Run to the centre' : 'Avoid the closing wave'
      }
      if (this.fractured && !this.waveSpent && this.age <= waveEnd) {
        const gap = Math.hypot(player.x - this.aim.x, player.y - this.aim.y)
        const crest = this.wave
        if (gap >= this.radius + waveReach) return 'Clear · Stay outside'
        if (gap >= (crest || this.radius) - waveHalfWidth) {
          if (!ready) return 'Wave · Keep moving out'
          // A short flick covers about 2 m. Once the crest moves, it
          // closes another metre in that same dash. Farther out, wait.
          if (gap - (crest || this.radius) > (crest ? 2.8 : 1.8)) return 'Shockwave coming'
          return crest ? 'Dash through the shockwave' : 'Shockwave coming · Dash in'
        }
      }
      return this.overextended ? 'Missed leap · Strike now' : 'Recovering · Strike now'
    }
    return this.intact ? 'Watch the stones' : 'Watch his fists'
  }
  get intact() {
    return this.stones[this.fallen.length]
  }
  private enter(mode: Action) {
    this.mode = mode
    this.age = 0
    this.speed = 0
  }
  /** Mark the circle while the stair is still sealed. The same six pillars
   * are lifted in battle; their original footprints stay empty afterwards. */
  placeStones(door: Point) {
    this.stones.length = 0
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.32
      this.stones.push({ x: door.x + Math.sin(a) * 4.8, y: door.y + Math.cos(a) * 4.8 })
    }
  }
  get stoneLift() {
    if (this.mode !== 'lift') return 1
    const t = Math.max(0, Math.min(1, (this.age - 16) / 32))
    return t * t * (3 - 2 * t)
  }
  get stoneRelease() {
    return this.mode === 'hurl' ? 0.3 : 0.76
  }
  get stoneFlight() {
    if (this.mode !== 'hurl' && this.mode !== 'smash') return 0
    const release = this.stoneRelease
    return Math.max(0, (this.age / this.windup - release) / (1 - release))
  }
  wake(foe: Enemy, door: Point, player: Point, radius = Infinity) {
    this.arena = radius
    this.foe = foe
    this.recoil.at = -100
    this.recoil.power = 0
    foe.x = door.x
    foe.y = door.y + 1.6
    this.face = Math.atan2(player.x - foe.x, player.y - foe.y)
    if (!this.stones.length) this.placeStones(door)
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
    e.flash = e.z = 0
    const dx = player.x - e.x,
      dy = player.y - e.y
    const gap = Math.hypot(dx, dy)
    const distance = Math.max(2.45, Math.min(4.5, gap))
    const bearing = this.face
    if (gap > 0.01) this.face = Math.atan2(dx, dy)
    this.start = { x: e.x + Math.sin(this.face) * distance, y: e.y + Math.cos(this.face) * distance }
    this.remains = { x: e.x, y: e.y }
    // An interrupted lift loses its stone instead of snapping it back into the ring.
    if (this.intact && (this.mode === 'hurl' || this.mode === 'smash' || this.mode === 'lift')) {
      // A broken cast falls along its existing path, not at the new
      // camera-facing stance. A stone still in the ground breaks in place.
      const { x, y } = this.intact
      const lift = this.stoneLift, flight = this.stoneFlight
      const sx = x + (e.x + Math.cos(bearing) * 2 - x) * lift
      const sy = y + (e.y - Math.sin(bearing) * 2 - y) * lift
      this.fallen.push({ x: sx + (this.aim.x - sx) * flight, y: sy + (this.aim.y - sy) * flight })
      this.cues.push('shard')
    }
    this.finishStart = this.clock
    this.enter('finish')
    this.cues.push('timebreak')
  }
  execute(press: boolean, tap = false) {
    if (!this.finishing) return false
    // Sample visibility before advancing the camera. Latch early presses
    // without spending them when this same tick reveals the prompt.
    const accept = this.waiting && (tap || (press && !this.heldFinish))
    this.heldFinish = press
    this.beat.advance(!this.moving, contactFrames[this.phase] - this.age - 1)
    this.age++
    this.clock++
    if (!this.moving) {
      if (accept) {
        this.retrying = false
        this.impactOn = -1
        this.moving = true
        this.age = 0
        if (!this.phase) this.cues.push('katana-rise')
        if (this.phase === 1) this.cues.push('katana')
        if (this.phase === 2) this.cues.push('dash')
        if (this.phase === 3) this.cues.push('lock-fit')
      } else if (this.remaining <= 0) {
        this.age = -15
        this.misses++
        this.retrying = true
      }
      return false
    }
    if (this.age === contactFrames[this.phase]) this.impactOn = this.beat.time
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
    this.beat.next()
    if (++this.phase < beats.length) return false
    this.enter('dead')
    return true
  }
  private target(p: Point, distance: number) {
    const e = this.foe!
    // Remember which way Liv actually left the last mark. Standing still
    // to bait the same escape twice invites a throw across that exit.
    this.seen.x = p.x
    this.seen.y = p.y
    const armed = !!this.intact
    const escaped = this.escape.x !== 0 || this.escape.y !== 0
    const ranged = distance > 4.5 && (armed || escaped)
    const lead = ranged ? (this.fallen.length ? 0.79 : 0.44) : 0.38
    const dx = this.trail.vx * lead + this.escape.x
    const dy = this.trail.vy * lead + this.escape.y
    // When the stones run out he can read a retreat but cannot fly beyond
    // his reach. A reversal after the mark appears always beats the lead.
    const cap = armed ? 3.8 : Math.min(3.8, 11 - distance)
    const scale = Math.min(1, (ranged ? cap : 1.65) / Math.max(0.01, Math.hypot(dx, dy)))
    const x = p.x + dx * scale, y = p.y + dy * scale
    const edge = Math.max(1, Math.hypot(x, y) / (this.arena - 0.6))
    this.aim = { x: x / edge, y: y / edge }
    const reach = Math.hypot(this.aim.x - e.x, this.aim.y - e.y)
    this.bearing = reach > 0.01 ? Math.atan2(this.aim.x - e.x, this.aim.y - e.y) : this.face
    // Dodge a throw and linger within vaulting distance: he follows the next
    // stone in. Its mark, not a homing arc, tells Liv which way to cut back.
    // Outside that reach he still has to let go, even on a late retreat.
    const counter = this.lastAttack === 'hurl' && escaped && reach <= 9
    const thrown = armed && reach > 4.5 && !counter
    // Alternate arms after the last monolith. Lock this at wind-up: the sixth
    // stone is still in hand when he commits, but gone on the contact frame.
    this.striking = armed ? 0 : this.striking === 1 ? -1 : 1
    this.vaulting = !thrown && reach > (armed ? 4.5 : 3.5)
    this.travel.x = this.travel.y = 0
    if (this.vaulting || this.striking) {
      // Plant a forearm's length short of the mark, even on a close blow.
      // At the rim pivot the stance about the locked point of impact, so
      // neither the hammer fist nor the warning circle slides off target.
      const r = Math.hypot(this.aim.x, this.aim.y)
      const room = this.arena - e.radius
      if (r + fistReach > room && r > 0) {
        const out = Math.atan2(this.aim.x, this.aim.y)
        const turn = this.bearing - out
        const angle = Math.atan2(Math.sin(turn), Math.cos(turn))
        const limit = Math.acos(Math.max(-1, Math.min(1, (r * r + fistReach ** 2 - room ** 2) / (2 * r * fistReach))))
        this.bearing = out + Math.max(-limit, Math.min(limit, angle))
      }
      this.travel.x = this.aim.x - fistReach * Math.sin(this.bearing) - e.x
      this.travel.y = this.aim.y - fistReach * Math.cos(this.bearing) - e.y
    }
    this.takeoff.x = e.x
    this.takeoff.y = e.y
    this.urgent = this.enraged
    this.returnBlow = this.urgent && e.health <= 0.30 * e.maxHealth && !this.returnedLast
    this.returnedLast = this.returnBlow
    this.broken = this.centreOpen = false
    if (this.returnBlow) this.cues.push('charge')
    this.enter(thrown ? 'hurl' : 'smash')
  }
  advance(p: Point & { z?: number; invulnerable?: number; dashCooldown?: number }, hurt: (amount: number, dx: number, dy: number) => void) {
    if (this.finishing || this.mode === 'sleep') return
    this.age++
    this.clock++
    const e = this.foe
    if (!e) return
    this.trail.watch(p, this.clock)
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
    } else if (this.mode === 'fault') {
      const fault = this.fault
      const cooldown = p.dashCooldown ?? 0
      if (cooldown > this.lastCooldown) this.dashAt = this.age
      this.lastCooldown = cooldown
      if (this.age === fault.release) this.cues.push('megalith-crash')
      if (fault.touches(p, this.age)) {
        fault.contact = true
        const airborne = (p.z ?? 0) >= .42
        const protectedStep = (p.invulnerable ?? 0) > 0
        // Immunity alone (for instance after a level-up) is safe but
        // cannot break the guard without timing a jump or dash.
        if (airborne || (protectedStep && this.age - this.dashAt < 11)) {
          fault.counter = this.age
          this.cues.push('shard', 'iron-rattle')
        } else if (!protectedStep) this.contactClock = this.clock
        // A dash still reaches the perfect-dodge hook. A parry may start
        // the finisher synchronously, so never transition again that tick.
        if (!airborne) hurt(13, fault.dx, fault.dy)
        if (this.finishing) return
      }
      if (fault.counter >= 0 ? this.breakAge >= 72 : this.age >= fault.end + 6) {
        this.enter(this.intact ? 'lift' : 'hunt')
        if (this.intact) this.cues.push('stone-heave')
      }
    } else if (this.mode === 'rest') {
      const r = this.wave
      if (
        r &&
        !this.waveSpent &&
        (p.z ?? 0) < 0.42 &&
        Math.abs(Math.hypot(p.x - this.aim.x, p.y - this.aim.y) - r) < waveHalfWidth
      ) {
        this.waveSpent = true
        // Dash contact still feeds perfect-dodge counters. A protected
        // crossing earns the same opening as jumping the moving crest.
        if ((p.invulnerable ?? 0) <= 0) {
          this.overextended = false
          this.centreOpen = false
          this.contactClock = this.clock
        }
        const sign = this.returnBlow ? -1 : 1
        hurt(12, sign * (p.x - this.aim.x), sign * (p.y - this.aim.y))
        // A parry may have entered the finisher in the contact callback.
        if (this.finishing) return
      }
      if (this.returnBlow && this.age === waveEnd && this.centreOpen &&
          Math.hypot(p.x - this.aim.x, p.y - this.aim.y) < this.radius - waveHalfWidth) {
        this.broken = true
        this.cues.push('shard', 'iron-rattle')
      }
      // A missed vault costs him the extra plant. Evade the wave as well
      // and the centre stays open for a half second more of close attacks.
      const opening = this.overextended ? 30 : 0
      if (this.age >= (this.broken ? breakEnd : (this.fractured ? 65 : 63) + opening)) this.enter('hunt')
    } else if (this.mode === 'hunt' || this.mode === 'lift') {
      // On alternate blows trade the next approach for a cast out of the
      // rubble. Never overlap it with the previous aftershock or counter.
      if (this.mode === 'hunt' && this.callFault) {
        this.callFault = false
        if (this.fault.lock(this.fallen, e, p, this.trail.vx, this.trail.vy, this.enraged, this.arena)) {
          this.enter('fault')
          this.lastCooldown = p.dashCooldown ?? 0
          this.dashAt = -100
          this.cues.push('charge', 'stone-heave')
          return
        }
      }
      const lead = Math.min(0.44, d * 0.075)
      const diff = Math.atan2(dx + this.trail.vx * lead, dy + this.trail.vy * lead) - this.face
      const turn = Math.atan2(Math.sin(diff), Math.cos(diff))
      this.face += Math.max(-0.084, Math.min(0.084, turn))
      if (this.mode === 'lift') {
        if (this.age >= liftDuration) this.target(p, d)
      } else if (this.intact && this.age > (this.enraged ? 27 : 45)) {
        this.enter('lift')
        this.cues.push('stone-heave')
      } else if (
        !this.intact && Math.abs(turn) < 0.24 &&
        (d < 3.6 || (d < 8 && this.age >= 20) || (d < 9.5 && this.age >= 60))
      ) {
        this.target(p, d)
      } else {
        // Plant before lifting, and pivot before putting weight on a foot.
        const brake = this.intact ? Math.min(1, ((this.enraged ? 28 : 46) - this.age) / 12) : 1
        const pace = this.intact ? (this.enraged ? 3.9 : 2.45) : 5.7
        const wanted = pace * Math.max(0, Math.cos(turn)) * Math.min(1, Math.max(0, d - 2)) * brake
        this.speed += Math.max(-0.35, Math.min(0.23, wanted - this.speed))
        const step = Math.floor(this.stride / 1.55)
        this.stride += this.speed / 60
        if (Math.floor(this.stride / 1.55) > step) {
          this.cues.push('step-stone')
        }
        e.x += Math.sin(this.face) * this.speed / 60
        e.y += Math.cos(this.face) * this.speed / 60
        const edge = Math.hypot(e.x, e.y) / (this.arena - e.radius)
        if (edge > 1) {
          e.x /= edge
          e.y /= edge
        }
      }
    } else if (this.mode === 'hurl' || this.mode === 'smash') {
      const thrown = this.mode === 'hurl'
      const error = this.bearing - this.face
      this.face += Math.max(-0.1, Math.min(0.1, Math.atan2(Math.sin(error), Math.cos(error))))
      if (this.leaping) {
        // A loaded crouch followed by a ballistic flight. No contact
        // damage along the way and no steering after the circle appears.
        const lift = Math.round(this.windup * 0.31)
        const air = this.windup - lift
        const t = Math.max(0, (this.age - lift) / air)
        if (this.age === lift) this.cues.push('dash')
        e.x = this.takeoff.x + this.travel.x * t
        e.y = this.takeoff.y + this.travel.y * t
        e.z = 0.5 * 15 * (air / 60) ** 2 * t * (1 - t)
      } else {
        if (this.striking) {
          // A short weight transfer as he raises his fist. Both boots have
          // settled before the downswing, even if Liv changes direction.
          const t = Math.max(0, Math.min(1, (this.age / this.windup - 0.1) / 0.52))
          const step = t * t * (3 - 2 * t)
          e.x = this.takeoff.x + this.travel.x * step
          e.y = this.takeoff.y + this.travel.y * step
        }
        if (this.age === Math.round(this.windup * (thrown ? 0.3 : 0.74))) this.cues.push('dash')
      }
      if (this.age < this.windup) return
      if (this.intact) this.fallen.push(this.aim)
      this.cues.push('megalith-crash')
      const caught = Math.hypot(p.x - this.aim.x, p.y - this.aim.y) < this.radius
      const awayX = p.x - this.seen.x, awayY = p.y - this.seen.y
      const distance = Math.hypot(awayX, awayY)
      const remember = !caught && distance > 1.5 ? 1.6 / distance : 0
      this.escape.x = awayX * remember
      this.escape.y = awayY * remember
      this.overextended = this.leaping && (!caught || (p.invulnerable ?? 0) > 0)
      this.centreOpen = this.returnBlow && (!caught || (p.invulnerable ?? 0) > 0)
      this.lastAttack = this.mode
      this.callFault = this.striking ? this.striking < 0 : this.fallen.length % 2 === 0
      this.fractured = this.urgent || !this.intact
      this.waveSpent = false
      // Keeper's counter can cross the 5% threshold inside hurt(). Resolve
      // this stone first so a counter cannot drop the next pillar as well
      // or overwrite the newly started finisher with a recovery.
      this.enter('rest')
      if (caught) {
        if ((p.invulnerable ?? 0) <= 0) this.contactClock = this.clock
        const x = p.x - this.aim.x, y = p.y - this.aim.y
        if (x || y) hurt(thrown ? 19 : 24, x, y)
        else hurt(thrown ? 19 : 24, p.x - e.x, p.y - e.y)
      }
    }
  }
}
