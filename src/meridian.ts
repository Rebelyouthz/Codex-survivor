const birdsLeft = [
  '',
  '1 / 3 · Birds to the east and north',
  '1 / 3 · Birds to the west and north',
  '2 / 3 · Last bird in the centre',
  '1 / 3 · Birds to the southwest and southeast',
  '2 / 3 · Last bird to the southeast ↘',
  '2 / 3 · Last bird to the southwest ↙',
]
export type Crossing = 0 | 1 | 2
export const crossings = ['The survey plateau', 'Terrace of rain', 'The name shaft']
export const survey = [
  [
    [-4.3, 2],
    [4.3, 2],
    [-4.8, -4.2],
    [3.6, -4.2],
  ],
  [
    [-4.8, 3.8],
    [3.5, 2.1],
    [-1.3, -1],
    [-3.4, -3.9],
    [3.4, -3.9],
    [0, -4.7],
    [-4.7, -6.8],
    [4.7, -6.8],
  ],
  [
    [-4.4, 1.8],
    [4.4, -3],
    [0, -5.7],
  ],
] as const
export const records = ['canal', 'ledger', 'relay'] as const
export type Finding = (typeof records)[number] | 'nadir'
export const recordId = (id: Finding) => 'meridian-' + id
export const recordNames = [
  'Yr · A waterwheel in the desert',
  'Inez · The eighteenth line',
  'Elias · A Tuesday under glass',
]
export const letters = [
  'The canal was built to turn a single wheel. Yr finds a sound in its teeth. Every ninth turn, a spoon strikes the rim of a cup in the kitchen at home.',
  'There are seventeen names on the roster and eighteen cups on the table. Inez uncovers the last entry in the carbon copy. “Nadir. Surveyor. Still below.”',
  'At three different depths Elias hears the same Tuesday afternoon. In the last recording, a pencil scratches his name off the list of the dead.',
]
export type Signal = 'align' | 'canal' | 'ledger' | 'relay' | 'hurt' | 'nadir' | 'lead' | 'follow' | 'free' | 'open'
export class SunWalk {
  place: Crossing
  elapsed = 0
  marks = 0
  reached = -1
  progress = 0
  clock = 0
  route = 0
  saved = false
  freed = false
  leading = 0
  escort = 0
  paperX = 0
  paperZ = -4.7
  cooldown = 0
  get open() {
    return this.place === 1 ? !this.leading || this.saved : this.place === 0 ? this.route !== 0 : (this.marks & 3) === 3
  }
  constructor(place: Crossing, saved = false) {
    this.place = place
    this.saved = saved
  }
  active(i: number) {
    if (this.marks & (1 << i)) return false
    if (this.place === 0) return i < 2 || (this.marks === 3 && !this.route)
    if (this.place === 2) return i < 2 || (this.marks & 3) === 3
    if (this.saved) return false
    if (i < 3) return true
    if (i < 5) return (this.marks & 7) === 7
    if (i === 5) return (this.marks & 31) === 31
    return this.freed && !this.leading
  }
  get guide() {
    if (!this.place) {
      if (this.open)
        return this.route === 1
          ? 'Canal chart recovered · North to the causeway'
          : 'Dash across the burning lines · North to the causeway'
      return this.marks === 3
        ? 'Choose a path · West canal or east fire lanes'
        : this.marks === 1
          ? '1 / 2 · Turn the east mirror →'
          : this.marks === 2
            ? '1 / 2 · Turn the west mirror ←'
            : 'Stand by both bronze mirrors to turn them'
    }
    if (this.place === 2)
      return this.open
        ? this.marks & 4
          ? 'Signal saved · North to the Namekeeper'
          : 'North to the king · Optional gold receiver in the centre'
        : this.marks === 1
          ? '1 / 2 · Dodge to the northeast seal ↗'
          : this.marks === 2
            ? '1 / 2 · Dodge to the southwest seal ↙'
            : 'Dodge the rotating beam · Stand on the two outer seals'
    if (this.saved) return 'Nadir is safe · The north stairs lead to the lift'
    if (this.leading)
      return this.leading === 1 ? 'Lead the paper bird to the north arch' : 'Keep up with the bird · Follow it north'
    if (this.freed) return 'Choose a gold rune · West to lead, east to follow Nadir'
    if (!(this.marks & 7)) return 'North to descend · Optional rescue · Trace the three paper birds'
    if ((this.marks & 7) !== 7) return birdsLeft[this.marks & 7]
    if (this.marks === 15) return '1 / 2 · Bind the east post →'
    if (this.marks === 23) return '1 / 2 · Bind the west post ←'
    if ((this.marks & 31) !== 31) return 'Nadir · Bind the rope to both bronze posts'
    return 'Cut the net between the posts with your blade'
  }
  get beam() {
    return this.elapsed * 0.84
  }
  step(dt: number, x: number, z: number, cut: boolean): Signal | undefined {
    this.elapsed += dt
    this.cooldown = Math.max(0, this.cooldown - dt)
    if (this.leading && !this.saved) {
      const dx = x - this.paperX,
        dz = z - this.paperZ,
        d = Math.hypot(dx, dz)
      const u = this.leading === 1 ? dx : -this.paperX,
        v = this.leading === 1 ? dz : -8 - this.paperZ
      if (this.leading === 1 || d < 3.8) {
        const f = Math.min(1, (dt * (this.leading === 1 ? 4 : 2.5)) / (Math.hypot(u, v) || 1))
        this.paperX += u * f
        this.paperZ += v * f
      }
      if (Math.hypot(this.paperX, this.paperZ + 8) < 1.25 && Math.hypot(x, z + 8) < 1.7) {
        this.saved = true
        return 'nadir'
      }
    }
    const points = survey[this.place]
    let selected = -1
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      if (this.active(i) && (x - p[0]) ** 2 + (z - p[1]) ** 2 < (this.place === 1 && i === 5 ? 3.4 : 1.55)) {
        selected = i
        break
      }
    }
    if (this.reached !== selected) {
      this.reached = selected
      this.progress = 0
    }
    if (selected >= 0) {
      const net = this.place === 1 && selected === 5
      this.progress = net ? (cut ? 1 : 0) : Math.min(1, this.progress + dt / 0.6)
      if (this.progress >= 1 - 1e-6) {
        this.marks |= 1 << selected
        this.progress = 0
        if (!this.place && selected > 1) {
          this.route = selected - 1
          return selected === 2 ? 'canal' : 'open'
        }
        if (this.place === 1) {
          if (selected === 5) {
            this.freed = true
            return 'free'
          }
          if (selected > 5) {
            this.leading = selected - 5
            return this.leading === 1 ? 'lead' : 'follow'
          }
          if ((this.marks & 7) === 7 && selected < 3) return 'ledger'
        }
        if (this.place === 2 && selected === 2) return 'relay'
        return 'align'
      }
    }
    if (!this.cooldown) {
      const lane = this.place === 0 && this.route === 2 && Math.min(Math.abs(z + 5.6), Math.abs(z + 7)) < 0.17
      const ray =
        this.place === 2 &&
        !this.open &&
        Math.hypot(x, z) > 1 &&
        Math.abs(z * Math.cos(this.beam) - x * Math.sin(this.beam)) < 0.2
      if (lane || ray) {
        this.cooldown = 0.82
        return 'hurt'
      }
    }
  }
}
