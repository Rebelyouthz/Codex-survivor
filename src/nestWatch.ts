import { nestWatches } from './aerie.ts'
import type { Campaign } from './campaign.ts'

export const lanes = [0, 1, 2] as const
export type Lane = (typeof lanes)[number]
export type Night = 1 | 2 | 3
export const towers = ['bolt', 'frost', 'ram'] as const
export type Tower = (typeof towers)[number]
export const works = {
  bolt: { name: 'Ballista', detail: 'Fast, single shots. Punches through salt armour.' },
  frost: { name: 'Ice spire', detail: 'Slows a whole trail. Weak against salt armour.' },
  ram: { name: 'Bell tower', detail: 'Hits a crowd and pushes it back at short range.' },
}
export const trails = ['Ridge', 'Pines', 'Brook'] as const
export function nextNight(c: Campaign): Night | undefined {
  const available = nestWatches(c)
  if (available < 1) return
  return available === 3 ? 3 : available === 2 && c.log?.firewatch ? 2 : 1
}

type Peril = 'bat' | 'salt' | 'spark'
export type Intruder = {
  type: Peril; lane: Lane; serial: number; t: number; hp: number; max: number
  pace: number; wound: number; frost: number; struck: number
}
export type Signal = { type: Tower | 'claw' | 'fire' | 'fall' | 'breach'; lane: Lane; t: number; peril: Peril }
const patrols = [
  ['b..', '..b', '.b.', 'b.b', '.s.', 'b.b', '.b.', 'bb.', '..b'],
  ['.b.', 'b.b', 'x..', '.bb', 'x.x', '.s.', '..x', 'xb.', 'b.b', '.x.', 'b.b'],
  ['s..', '.b.', '..s', 'b.b', '.x.', 'bx.', '..x', 's.s', '.b.', '.s.', 'xbx', 'b.b'],
]
const tempests = [
  ['.s.', 'b.b', 'x..', '.b.', '..x', 'bb.', '.xb', 's.b', '..x', '.s.', 'xbx'],
  ['x.x', '.b.', 's.s', 'x..', '.b.', '..x', 'bx.', 'b.b', '.xb', '.s.', 'b.x', 'xb.'],
  ['s.s', '.x.', 'b.b', '.s.', 'x.x', 'bb.', '.bb', '.x.', 's.s', 'xbx', '.s.', 'b.b', 'xbx'],
]

// Kindle echoes Sera's knocks in three phrases. Each phrase crosses the
// whole board once. The fire lights a beacon and still hits the entire lane.
export const LIGHT_SECONDS = 12
const calls: readonly (readonly Lane[])[] = [[1,0,2],[2,1,0],[0,2,1]]
const echoes = [
  ['.sb', 'x..', '..b', 'b.b', 'sx.', 'b.b', '..x', '.s.', 'bx.', 'b.b', '.x.', 's.s', '.b.'],
  ['x.s', 'b.b', 'x..', '.sb', '..b', 'xb.', 's.x', '.b.', '..s', 'b.b', '.xb', 'sx.', '..s', 'x.b'],
  ['s.s', 'bb.', '.x.', 'b.b', 'x.s', 'b.b', '.s.', 'xbx', '.b.', 's.s', '.x.', 'b.b', '.s.', 'xbx', '.b.'],
]

/** A short defence between expeditions. Fixed 60 Hz simulation, no camp
 * timers or run loot, and only one permanent receipt for each night. */
export class NestWatch {
  readonly night: Night
  readonly guests: Intruder[] = []
  readonly posts: (Tower | undefined)[] = [undefined, undefined, undefined]
  readonly tiers = [1, 1, 1]
  readonly cool = [0, 0, 0]
  signal?: (event: Signal) => void
  phase: 'plan' | 'rush' | 'held' | 'lost' = 'plan'
  wave = 0
  heart = 10
  stopped = 0
  leaks = 0
  blaze = 0
  readonly wait: number
  /** -1 chooses shelter repairs instead of advancing one tower. */
  improve = -1
  private pulse = 0
  private replies = 0
  get lights() { return this.replies }
  get call() { return this.night === 3 ? calls[this.wave] : undefined }
  get target() { return this.call?.[this.replies - this.wave * 3] }
  lit(lane: Lane) {
    const order = this.call
    return !!order && order.indexOf(lane) < this.replies - this.wave * 3
  }
  get secondsLeft() { return Math.max(0, Math.ceil((LIGHT_SECONDS * 60 - this.pulse) / 60)) }
  /** An empty lane can take fire while it's the active beacon. */
  canBreathe(lane: Lane) {
    return this.phase === 'rush' && !this.blaze && lanes.includes(lane) &&
      (this.target === lane || this.guests.some(g => g.lane === lane && g.hp > 0))
  }
  private count = 0
  private born = 0
  private claws = 0
  private remainder = 0
  constructor(night: Night) {
    this.night = night
    this.wait = night === 1 ? 204 : 168
  }
  get forecast() { return (this.night === 1 ? patrols : this.night === 2 ? tempests : echoes)[this.wave] }
  get ready() { return this.phase === 'plan' && this.posts.every(Boolean) }
  get repair() { return Math.min(3, 10 - this.heart) }
  get complete() {
    return this.phase === 'held' && this.wave === 2 && this.heart > 0
      && (this.night !== 3 || this.replies === 9)
      && this.count === this.forecast.length && this.guests.length === 0
      && this.stopped + this.leaks === this.born
  }
  plan(lane: Lane, type: Tower) {
    if (this.phase !== 'plan' || !lanes.includes(lane) || !towers.includes(type)) return
    if (this.wave === 0) this.posts[lane] = type
    else this.improve = lane
  }
  start() {
    if (!this.ready) return false
    if (this.wave > 0) {
      if (this.improve === -1) this.heart += this.repair
      else this.tiers[this.improve]++
    }
    this.phase = 'rush'
    this.cool.fill(0)
    this.pulse = this.count = this.blaze = this.remainder = 0
    this.claws = 105
    return true
  }
  breathe(lane: Lane) {
    if (!this.canBreathe(lane)) return false
    if (this.target === lane) this.replies++
    this.blaze = this.wait
    this.signal?.({type: 'fire', lane, t: 0, peril: 'bat'})
    for (const g of this.guests) if (g.lane === lane) this.hit(g, this.night === 1 ? 8 : 10)
    return true
  }
  step(seconds: number) {
    if (this.phase !== 'rush' || !Number.isFinite(seconds)) return
    this.remainder += Math.min(.12, Math.max(0, seconds)) * 60
    while (this.remainder >= 1 && this.phase === 'rush') {
      this.remainder--
      this.advance()
    }
  }
  private spawn(code: string, lane: Lane) {
    if (code === '.') return
    const type = code === 's' ? 'salt' : code === 'x' ? 'spark' : 'bat'
    const max = (type === 'salt' ? 11 : type === 'spark' ? 3.5 : 4.5) * (this.night === 1 ? 1 : 1.16)
    const pace = (type === 'salt' ? .14 : type === 'spark' ? .34 : .218) * (1 + this.wave * .042)
    this.guests.push({ type, lane, serial: this.born++, t: 0, hp: max, max, pace,
      wound: type === 'salt' ? 3 : type === 'spark' ? 2 : 1, frost: 0, struck: 0 })
  }
  private hit(g: Intruder, n: number) {
    if (g.hp <= 0) return
    g.hp -= n
    g.struck = 9
    if (g.hp <= 0) {
      this.stopped++
      this.signal?.({ type: 'fall', lane: g.lane, t: g.t, peril: g.type })
    }
  }
  private closest(lane?: Lane) {
    let pick: Intruder | undefined
    for (const g of this.guests)
      if (g.hp > 0 && (lane === undefined || g.lane === lane) && (!pick || g.t > pick.t)) pick = g
    return pick
  }
  private defend(lane: Lane) {
    if (--this.cool[lane] > 0) return
    const type = this.posts[lane]!
    const front = this.closest(lane)
    if (!front || front.t < (type === 'ram' ? .48 : .12)) return
    const boost = 1 + .4 * (this.tiers[lane] - 1)
    this.cool[lane] = type === 'bolt' ? 53 : type === 'frost' ? 85 : 79
    this.signal?.({ type, lane, t: front.t, peril: front.type })
    if (type === 'bolt') return this.hit(front, (front.type === 'salt' ? 3.6 : 2.2) * boost)
    for (const g of this.guests) {
      if (g.hp <= 0 || g.lane !== lane) continue
      if (type === 'ram') {
        if (g.t < .32) continue
        this.hit(g, 2.7 * boost)
        g.t = Math.max(.3, g.t - (g.type === 'salt' ? .015 : .07))
      } else {
        this.hit(g, (g.type === 'salt' ? .83 : 1.65) * boost)
        g.frost = 64
      }
    }
  }
  private advance() {
    const script = this.forecast
    const gap = this.night === 1 ? 59 : 52
    if (this.count < script.length && this.pulse >= this.count * gap) {
      const row = script[this.count++]
      for (const lane of lanes) this.spawn(row[lane], lane)
    }
    this.pulse++
    if (this.blaze) this.blaze--
    for (const lane of lanes) this.defend(lane)
    if (--this.claws <= 0) {
      const close = this.closest()
      if (close && close.t > .57) {
        this.signal?.({ type: 'claw', lane: close.lane, t: close.t, peril: close.type })
        this.hit(close, 2.2)
        this.claws = this.night === 1 ? 134 : 106
      }
    }
    for (let i = this.guests.length - 1; i >= 0; i--) {
      const g = this.guests[i]
      if (g.hp > 0) {
        const slow = g.frost > 0 && g.type !== 'salt'
        g.t += g.pace / 60 * (slow ? .51 : 1)
        if (g.frost) g.frost--
        if (g.struck) g.struck--
        if (g.t < 1) continue
        this.heart = Math.max(0, this.heart - g.wound)
        this.leaks++
        this.signal?.({ type: 'breach', lane: g.lane, t: 1, peril: g.type })
      }
      this.guests.splice(i, 1)
    }
    if (!this.heart) this.phase = 'lost'
    else if (this.target !== undefined) {
      // Even if all threats die early the player gets the entire phrase.
      if (this.pulse >= LIGHT_SECONDS * 60) this.phase = 'lost'
    } else if (!this.guests.length && this.count === script.length) {
      if (this.wave === 2) this.phase = 'held'
      else {
        this.wave++
        this.improve = this.repair ? -1 : 1
        this.phase = 'plan'
      }
    }
  }
}
