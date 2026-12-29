/**
 * How every part finds its place on a weapon. A muzzle is screwed on, a sight slides along its rail, a magazine is
 * slapped home, a grip is wound band by band: each in its own time, with its own knocks. Pure arithmetic, in the
 * space of the model: forward is z, up is y.
 */
export type Mounting = {
  x: number
  y: number
  z: number
  /** Turned round the barrel, and nodding up. */
  roll: number
  nod: number
  size: number
  /** 0 to 1: how much of a part that is laid on bit by bit is there. */
  laid: number
}
/** A knock on the way, and how hard. The last one is the part coming home. */
export type Knock = readonly [at: number, force: number, sound: 'tick' | 'slide' | 'slap' | 'wind' | 'ring' | 'set']

/** The bore lies over the hand, so what is screwed on turns round that line. */
export const BORE_HIGH = 0.088

export const THREAD_LENGTH = 0.036
type Seat = { bore?: number; pistol?: boolean; length?: number }
type Part = { time: number; knocks: readonly Knock[]; at: (t: number, out: Mounting, seat: Seat) => void }
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (v: number) => v * v * (3 - 2 * v)
const fall = (v: number) => v * v * v
const rise = (v: number) => 1 - (1 - v) ** 3
function rolled(out: Mounting, roll: number, bore = BORE_HIGH) {
  out.roll = roll
  out.x += bore * Math.sin(roll)
  out.y += bore * (1 - Math.cos(roll))
}

const PARTS: Record<string, Part> = {
  // Comes up to the mouth of the barrel, finds the thread, and goes on in turns that tighten.
  muzzle: {
    time: 1.48,
    knocks: [
      [0.36, 0.21, 'tick'],
      [0.61, 0.14, 'tick'],
      [0.86, 0.15, 'tick'],
      [1.11, 0.18, 'tick'],
      [1.34, 0.9, 'set'],
    ],
    at(t, out, seat) {
      // Four wrist strokes with a brief pause to regrip. The axial travel
      // follows the angle, including the last short tightening stroke.
      const away = 1 - smooth(part(t, 0, 0.36))
      const turns = 0.56 * smooth(part(t, 0.39, 0.61))
        + 0.56 * smooth(part(t, 0.64, 0.86))
        + 0.56 * smooth(part(t, 0.89, 1.11))
        + 0.32 * smooth(part(t, 1.17, 1.34))
      const remaining = Math.max(0, 2 - turns)
      out.z = 0.48 * away + THREAD_LENGTH * remaining / 2
      out.y = 0.085 * away
      rolled(out, remaining * Math.PI * 2, seat.bore)
    },
  },
  // Slides over from the front and locks with a quarter turn.
  barrel: {
    time: 1.1,
    knocks: [
      [0.66, 0.35, 'slide'],
      [0.96, 1, 'set'],
    ],
    at(t, out, seat) {
      const loose = 1 - smooth(part(t, 0.73, 0.96))
      out.z = 0.76 * (1 - smooth(part(t, 0, 0.66))) + 0.012 * loose
      rolled(out, Math.PI / 2 * loose, seat.bore)
    },
  },
  // Lower the shoe onto the rail, advance three notches, clamp it down.
  sight: {
    time: 1.02,
    knocks: [
      [0.38, 0.4, 'tick'],
      [0.52, 0.1, 'tick'],
      [0.62, 0.1, 'tick'],
      [0.72, 0.1, 'tick'],
      [0.9, 0.8, 'set'],
    ],
    at(t, out, seat) {
      const away = 1 - smooth(part(t, 0, 0.38))
      const step = seat.pistol ? 0.011 : 0.024
      const notches = smooth(part(t, 0.44, 0.52)) + smooth(part(t, 0.53, 0.62)) + smooth(part(t, 0.63, 0.72))
      out.y = 0.34 * away + 0.004 * (1 - fall(part(t, 0.8, 0.9)))
      out.z = -step * (3 - notches)
      out.nod = -0.16 * away
    },
  },
  // Guide the lips into the well, slap the heel and test the latch.
  magazine: {
    time: 0.86,
    knocks: [
      [0.36, 0.25, 'slide'],
      [0.6, 1.25, 'slap'],
      [0.78, 0.55, 'set'],
    ],
    at(t, out, seat) {
      const away = 1 - smooth(part(t, 0, 0.36))
      const pull = smooth(part(t, 0.63, 0.69)) - smooth(part(t, 0.69, 0.78))
      out.y = -0.38 * away - (seat.pistol ? 0.15 : 0.095) * (1 - fall(part(t, 0.39, 0.6))) - 0.008 * pull
      out.z = out.y * Math.tan(seat.pistol ? 0.22 : 0.08) - 0.055 * away
      out.nod = 0.16 * away
    },
  },
  // Wound on, band after band.
  wrap: {
    time: 1.28,
    knocks: [0.16, 0.34, 0.52, 0.7, 0.88, 1.12].map(
      (at, i) => [at, i > 4 ? 0.6 : 0.1, i > 4 ? 'set' : 'wind'] as const,
    ),
    at(t, out) {
      out.laid = part(t, 0, 1.12)
    },
  },
  // The whetstone goes along the blade once, and the light stays behind it.
  edge: {
    time: 1.2,
    knocks: [
      [0.08, 0.2, 'slide'],
      [0.42, 0.2, 'slide'],
      [0.76, 0.2, 'slide'],
      [1.08, 0.7, 'ring'],
    ],
    at(t, out) {
      out.laid = smooth(part(t, 0.04, 1.08))
    },
  },
  // Down the whole length of the blade, onto the collar.
  guard: {
    time: 0.96,
    knocks: [
      [0.12, 0.1, 'slide'],
      [0.74, 1.05, 'ring'],
    ],
    at(t, out) {
      out.z = 1.25 * (1 - fall(part(t, 0.06, 0.74)))
      out.size = 1 + 0.16 * (1 - part(t, 0, 0.2))
      out.roll = 0.16 * Math.exp(-part(t, 0.74, 0.96) * 5) * Math.sin(part(t, 0.74, 0.96) * 18) * +(t > 0.74)
    },
  },
  sheath: {
    time: 1,
    knocks: [
      [0.3, 0.12, 'slide'],
      [0.82, 0.75, 'slap'],
    ],
    at(t, out) {
      const near = rise(part(t, 0, 0.32))
      out.z = 0.5 * (1 - near) + 0.95 * (1 - smooth(part(t, 0.24, 0.82)))
      out.x = 0.3 * (1 - near)
      out.nod = -0.25 * (1 - near)
    },
  },
}
// Runes circle the weapon and are drawn in.
const rune: Part = {
  time: 1.3,
  knocks: [
    [0.1, 0.05, 'wind'],
    [1.06, 1.1, 'ring'],
  ],
  at(t, out) {
    const away = 1 - fall(part(t, 0, 1.06))
    const turn = away * 9
    out.x = Math.sin(turn) * 0.46 * away
    out.y = Math.cos(turn) * 0.46 * away
    out.roll = turn * 1.5
    out.size = 1 + 0.7 * away * smooth(part(t, 0, 0.2)) - (1 - smooth(part(t, 0, 0.2)))
  },
}
const partOf = (key: string) => PARTS[key] ?? rune

export const MOUNTS = [...Object.keys(PARTS), 'ice', 'fire'] as const
export const mountTime = (key: string) => partOf(key).time
export const mountKnocks = (key: string) => partOf(key).knocks
/** Seconds until it sits. */
export const mountHome = (key: string) => partOf(key).knocks.at(-1)![0]

const blank = (out: Mounting) => {
  out.x = out.y = out.z = out.roll = out.nod = 0
  out.size = out.laid = 1
}
export const mounting = (): Mounting => ({ x: 0, y: 0, z: 0, roll: 0, nod: 0, size: 1, laid: 1 })
export type HeldPart = { x: number; y: number; z: number; size: number }
export function mountPose(key: string, seconds: number, out: Mounting, from?: HeldPart, seat: Seat = {}) {
  blank(out)
  const { time, at, knocks } = partOf(key)
  // After preview the part is already in hand. Approach the first contact
  // from that exact pose instead of launching again from outside the frame.
  const touch = knocks[0]![0]
  if (from && seconds < touch && (key === 'muzzle' || key === 'barrel' || key === 'sight' || key === 'magazine')) {
    at(touch, out, seat)
    const p = smooth(clamp(seconds / touch))
    if (key === 'barrel') {
      // The collar rotates about the bore, not the weapon origin.
      out.x = out.y = 0
      rolled(out, out.roll * p, seat.bore)
    }
    out.x += from.x * (1 - p)
    out.y = key === 'barrel' ? out.y + from.y * (1 - p) : from.y + (out.y - from.y) * p
    out.z = from.z + (out.z - from.z) * p
    out.size = from.size + (1 - from.size) * p
  } else if (seconds < time) at(Math.max(0, seconds), out, seat)
  return out
}
/** Held a hand's breadth from where it would sit, so she sees what goes where. */
export function hoverPose(key: string, seconds: number, out: Mounting, seat: Seat = {}) {
  blank(out)
  const near = rise(clamp(seconds / 0.42))
  const drift = 0.018 * Math.sin(seconds * 2.3) * near
  const [x, y, z] = HOVER[key] ?? [0, 0.24, 0.04]
  // Rigid attachments stay at full scale. Scaling the weapon-space socket
  // would also translate the mesh through the gun, especially on long rifles.
  const rigid = key === 'muzzle' || key === 'barrel' || key === 'magazine' || key === 'sight'
  const away = 1 + (rigid ? 0.8 : 2.2) * (1 - near)
  out.x = x * away
  out.y = y * away + drift
  out.z = z * away
  if (key === 'magazine') out.z = out.y * Math.tan(seat.pistol ? 0.22 : 0.08)
  if (key === 'barrel') {
    out.z = Math.max(0.21, (seat.length ?? 0.64) * 0.45 + 0.05) * away
    out.y = drift
  }
  if (!rigid) out.size = 0.4 + 0.6 * near
  return out
}
const HOVER: Record<string, readonly [number, number, number]> = {
  muzzle: [0, 0, 0.17],
  barrel: [0, 0.03, 0.34],
  sight: [0, 0.13, 0],
  magazine: [0, -0.22, -0.02],
  wrap: [0, 0.16, 0],
  edge: [0.16, 0, 0.02],
  guard: [0, 0, 0.26],
  sheath: [0.17, -0.05, 0.12],
}
/** Taken off: back the way it came, quicker. `t` runs 0 to 1. */
export function leavePose(key: string, t: number, out: Mounting, seat: Seat = {}) {
  blank(out)
  const [x, y, z] = HOVER[key] ?? [0, 0.24, 0.04]
  const go = fall(clamp(t)) * 5
  out.x = x * go
  out.y = y * go
  out.z = z * go
  if (key === 'barrel' || key === 'muzzle') {
    const unlock = smooth(part(t, 0, 0.53))
    rolled(out, unlock * Math.PI * (key === 'barrel' ? 0.5 : 4), seat.bore)
    out.y -= y * go
    out.z = unlock * (key === 'barrel' ? 0.012 : THREAD_LENGTH) + z * 5 * fall(part(t, 0.53, 1))
    return out
  }
  if (key === 'magazine') {
    out.z = out.y * Math.tan(seat.pistol ? 0.22 : 0.08)
    return out
  }
  if (key === 'sight') return out
  out.size = 1 - 0.55 * smooth(clamp(t * 1.2 - 0.2))
  return out
}
