import type { Enemy, ElementId, WeaponId, HitZone, PowerEffectId } from './combat.ts'
import { afterWarden, type Finisher } from './afterWardens.ts'

// Distances are in metres, all timings in simulation frames (60 Hz).
export const rites = [
  {
    body: 'king',
    height: 3.85,
    colour: 0xf8bc64,
    first: 'Break the binding',
    last: 'Take the crown',
    wind: 55,
    hit: 24,
    reach: 1.04,
    side: 1,
    source: 'crown',
  },
  {
    body: 'reptile',
    height: 3.24,
    colour: 0xff743e,
    first: 'Turn the mirror',
    last: 'Fire through the prism',
    wind: 42,
    hit: 33,
    reach: 3.45,
    side: -1,
    source: 'mirror',
  },
  {
    body: 'jotun',
    height: 4.48,
    colour: 0x83dcff,
    first: 'Ride the ice',
    last: 'Split the archive',
    wind: 69,
    hit: 29,
    reach: 1.17,
    side: 1,
    source: 'archive',
  },
  {
    body: 'bockfot',
    height: 3.5,
    colour: 0x6fdccc,
    first: 'Answer the knock',
    last: 'Silence the host',
    wind: 62,
    hit: 19,
    reach: 1.05,
    side: -1,
    source: 'knock',
  },
] as const
const finishers: readonly Finisher[] = [
  { weapon: 'katana', element: 'physical', zone: 'head' },
  { weapon: 'pistol', element: 'fire', zone: 'head' },
  { weapon: 'katana', element: 'ice', zone: 'core' },
  { weapon: 'katana', element: 'physical', zone: 'core' },
]

export function wardenRite(stage: number, afterIndex?: number) {
  return afterWarden(afterIndex, stage) ?? rites[stage - 1]
}

const ease = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
export type LastImpact = {
  weapon: WeaponId | 'enemy'
  element: ElementId
  zone: HitZone
  dx: number
  dy: number
  lethal: boolean
  power?: PowerEffectId
  source?: string
}
export class WardenFinale {
  readonly rite: ReturnType<typeof wardenRite>
  readonly afterIndex?: number
  private readonly keeper: ReturnType<typeof afterWarden>
  get finisher() {
    return this.keeper?.finisher ?? finishers[this.stage - 1]
  }
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly distance: number
  clock = 0
  age = 0
  phase = 0
  private held = true
  misses = 0
  retrying = false
  private readonly window: number
  private get duration() {
    return this.window + Math.min(this.misses, 3) * 36
  }
  readonly stage: number
  readonly foe: Enemy
  readonly blow: LastImpact
  constructor(
    stage: number, foe: Enemy, player: { x: number; y: number }, blow: LastImpact,
    assisted = false, afterIndex?: number,
  ) {
    this.stage = stage
    this.foe = foe
    this.blow = blow
    this.keeper = afterWarden(afterIndex, stage)
    this.afterIndex = this.keeper ? afterIndex : undefined
    this.rite = this.keeper ?? rites[stage - 1]
    this.x = foe.x
    this.y = foe.y
    this.distance = Math.hypot(player.x - this.x, player.y - this.y)
    this.angle = Math.atan2(player.x - this.x, player.y - this.y)
    this.window = assisted ? 235 : 153
  }
  get waiting() {
    return this.phase === 0 || this.phase === 2
  }
  get remaining() {
    return Math.max(0, 1 - this.age / this.duration)
  }
  get title() {
    return this.phase === 0 ? this.rite.first : this.rite.last
  }
  get sinceHit() {
    return this.phase === 3 ? this.age - this.rite.hit : -Infinity
  }
  get struck() {
    return this.sinceHit >= 0
  }
  // Shared world-space anchors. As elsewhere in the simulation, z is elevation.
  get contact() {
    const z = this.keeper?.contact ?? (this.stage === 4 ? 1.1 : this.rite.height * 0.87)
    return { x: this.x, y: this.y, z }
  }
  get prism() {
    const orbit = this.pose().orbit
    const radius = this.keeper?.prism?.radius ?? 1.57
    return { x: this.x + Math.sin(orbit) * radius, y: this.y + Math.cos(orbit) * radius, z: this.keeper?.prism?.height ?? 2.19 }
  }
  get weight() {
    return ease(this.clock, 0, 32)
  }
  get prep() {
    return this.phase === 0 ? 0 : this.phase === 1 ? ease(this.age, 0, this.rite.wind) : 1
  }
  get follow() {
    return this.phase === 3 ? ease(this.age, 0, this.rite.hit) : 0
  }
  tick(press: boolean, tap = false) {
    // A touch on the first visible frame is already a fresh down edge.
    // Keep the hold latch separate so it still takes two distinct actions.
    const edge = tap || (press && !this.held)
    this.held = press
    this.clock++
    this.age++
    if (this.waiting) {
      if (edge) {
        this.retrying = false
        this.phase++
        this.age = 0
        return 'cue'
      }
      if (this.age >= this.duration) {
        // Hold the choreography on its current mark. Never turn overkill or
        // a missed input into an automatic kill or a fresh boss encounter.
        this.age = 0
        this.misses++
        this.retrying = true
        return 'retry'
      }
    } else if (this.phase === 1 && this.age >= this.rite.wind) {
      this.phase = 2
      this.age = 0
    } else if (this.phase === 3) {
      if (this.sinceHit === 0) return 'hit'
      if (this.sinceHit >= 118) return 'done'
    }
    return 'wait'
  }
  // Start on Liv's actual side of the arena. Preserve the angle across close contact.
  pose(u = this.prep, action = this.phase === 3 ? this.age : 0) {
    const w = ease(action, 0, this.rite.hit)
    const after = Math.max(0, action - this.rite.hit)
    const run = u === 1 ? 0 : Math.sin(Math.PI * u)
    const finish = this.stage === 2
    // The second prompt is held on the ground. Launch and land on opposite sides
    // of contact, so a late input cannot leave Liv hanging in the air.
    const jump = this.stage === 1 ? this.keeper?.leap ?? 1.58 : this.stage === 3 ? this.keeper?.leap ?? 2.36 : 0
    const flight = Math.max(0, Math.sin(Math.PI * Math.min(1, action / (this.rite.hit * 2))))
    const height = jump * flight + (this.stage === 4 ? (this.keeper?.leap ?? 0.54) * run : 0)
    const swing = this.keeper?.swing ?? [0.6, -1.23, 0.29, -0.92][this.stage - 1]
    const orbit = this.angle + u * swing + (this.keeper?.follow ?? (this.stage === 1 ? .37 : 0)) * w
    const r =
      this.distance +
      (this.rite.reach - this.distance) * u +
      (this.stage === 2 ? 1.18 * run : this.stage === 4 ? 0.59 * u * (1 - w) - 0.23 * w : 0.23 * run) +
      ease(after, 4, 43) * 0.67 +
      (jump ? u * (1 - w) * 1.12 : 0)
    const x = this.x + Math.sin(orbit) * r,
      y = this.y + Math.cos(orbit) * r
    const blade = action === 0 || finish ? 0 : Math.max(0, 1 - action / (this.rite.hit * (this.stage === 4 ? 2 : 3.05)))
    const recoil = finish && this.struck ? Math.exp(-after / 6) : 0
    return { x, y, height, flight, yaw: orbit + Math.PI, run, blade, recoil, finish, orbit, after }
  }
}
