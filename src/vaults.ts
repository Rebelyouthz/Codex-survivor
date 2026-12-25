export const vaultKeys = ['archive', 'mirror', 'station', 'kitchen', 'zero'] as const
export const vaultNames = ['Chalk Archive', 'Mirror Aisle', 'Silent Station', 'The Empty Kitchen', 'Zero Chamber']
export const signatures = ['Chalk Fracture', 'Mirror Stitch', 'Afterice', 'Countercall', 'Twin Fire']
export const vaultSites = [
  { x: -9, y: 6 },
  { x: 7, y: 8 },
  { x: -6, y: 8 },
  { x: 8, y: -6 },
]
export const vaultEffects = [
  'Break a heavy shell at half health or land six direct hits on lighter foes. Two neighbours within 2.8 m take 30% of the hit. Cooldown 3 s. Four extra stones now appear on side trails.',
  'One manual round rebounds to a different foe within 4 m for 40% of its hit. Cooldown 0.9 s. Adds one manual slot, up to 11. Fit a gun in Gear → Weapons → Mirror or leave it open for a card.',
  'Every sixth direct hit chills its target. Frost kills leave a 2.4 m circle for 2 s. Enemies inside move 22% slower. Two circles at most. Unlocks the second socket at the Forge.',
  'A parry or perfect dodge returns 40% of the incoming damage within 3 m. Cooldown 1.5 s. Flip the fourth card every five levels, except level 15.',
  'Every sixth paired volley arcs to a nearby foe for 35% of the volley. Dual SMGs and the Prestige branch are now available.',
]
export const waveshifts = [1, 3, 4]
export function matched(signal: number[]) {
  return waveshifts.every((offset, i) => signal[i] === offset)
}
export const knocks = [2, 4, 1, 3]
export class HouseLock {
  door = -1
  replies = 0
  tap(index: number) {
    if (index !== this.door) {
      this.door = index
      this.replies = 0
    }
    this.replies++
    return knocks[index] === 3 && this.replies === 2
  }
}
export class StarLock {
  angle = 0
  pins = [false, false, false]
  misses = 0
  turn() {
    this.angle = (this.angle + 1) % 6
  }
  position(i: number) {
    return i === 2 ? (this.angle + 2) % 6 : [1, 5][i]
  }
  press(i: number) {
    this.pins[i] = !this.pins[i]
  }
  check() {
    const solved = this.pins[0] && this.pins[1] && !this.pins[2] && this.position(2) === 0
    if (!solved) this.misses++
    return solved
  }
}
// Interpolate on the simulation clock so smaller substeps do not shorten the echo.
export class EchoGuard {
  history: { x: number; z: number; t: number }[] = []
  age = 0
  x = 0
  z = -4
  caught = [false, false]
  step(dt: number, x: number, z: number) {
    this.age += dt
    this.history.push({ x, z, t: this.age })
    const t = this.age - 1.2
    while (this.history.length > 1 && this.history[1].t <= t) this.history.shift()
    const [a, b] = this.history
    if (t < a.t) return
    const mix = b ? (t - a.t) / (b.t - a.t) : 0
    this.x = a.x + ((b?.x ?? a.x) - a.x) * mix
    this.z = a.z + ((b?.z ?? a.z) - a.z) * mix
    for (let i = 0; i < 2; i++) if (Math.hypot(this.x - (i ? 4 : -4), this.z + 2) < 1.25) this.caught[i] = true
  }
  get open() {
    return this.caught.every(Boolean)
  }
}
export type PrestigeEvent = 'belt' | 'cross' | 'lock'
export class Prestige {
  rank: number
  locks: number
  split: boolean
  reverse: boolean
  private save?: (event: PrestigeEvent) => boolean
  private spent = new Set<string>()
  private last = [-100, -100]
  private targets = [-1, -1]
  constructor(rank = 0, locks = 0, split = false, reverse = false, save?: (event: PrestigeEvent) => boolean) {
    this.rank = rank
    this.locks = locks
    this.split = split && rank >= 3
    this.reverse = reverse && rank >= 2
    this.save = save
  }
  empty(gun: string) {
    if (this.rank !== 1) return
    this.spent.add(gun)
    if (this.spent.size >= 2 && this.save?.('belt') !== false) this.rank = 2
  }
  contact(left: boolean, target: number, time: number) {
    if (this.rank !== 2) return
    const i = +left
    this.last[i] = time
    this.targets[i] = target
    if (
      time >= this.last[1 - i] &&
      time - this.last[1 - i] <= 1 &&
      this.targets[1 - i] !== target &&
      this.save?.('cross') !== false
    )
      this.rank = 3
  }
  perfect() {
    if (this.rank !== 3 || this.save?.('lock') === false) return
    if (++this.locks >= 3) this.rank = 4
  }
}
