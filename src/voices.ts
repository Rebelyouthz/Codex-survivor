import { SPECIES, type Breed } from './bestiary.ts'

/** What a creature has to say: it arrives, strikes, loses a limb, dies. */
export const CRIES = ['arrive', 'strike', 'maim', 'death'] as const
export type Cry = (typeof CRIES)[number]

/** The throat of one species. Pitches in Hz; formants are the resonances of its skull. */
interface Throat {
  pitch: number
  formants: readonly [number, number, number]
  /** Depth of the rough beating in a growl, and its rate. */
  growl: number
  beat: number
  /** Share of breath in the sound. */
  breath: number
  /** Dry knocks per second: bones, mandibles. */
  rattle: number
  /** How far the voice climbs and falls over one cry, in octaves. */
  bend: number
}
const throat = (
  pitch: number,
  formants: Throat['formants'],
  growl: number,
  beat: number,
  breath: number,
  rattle: number,
  bend: number,
): Throat => ({ pitch, formants, growl, beat, breath, rattle, bend })

const THROATS: Record<Breed, Throat> = {
  draconian: throat(53, [379, 1060, 2370], 0.87, 24, 0.46, 9, -0.5),
  lizard: throat(198, [923, 2210, 3820], 0.52, 48, 0.67, 25, 0.74),
  ashmaw: throat(63, [340, 1010, 1830], 0.81, 23, 0.31, 14, 0.87),
  vampire: throat(181, [690, 1520, 3320], 0.24, 21, 0.49, 0, 1.14),
  goatman: throat(89, [580, 1680, 2710], 0.72, 39, 0.18, 12, 0.73),
  ashguard: throat(60, [940, 2040, 3800], 0.33, 18, 0.34, 43, -0.31),
  devil: throat(44, [377, 782, 2140], 0.93, 17, 0.32, 4, -0.67),
  rimejaw: throat(253, [1530, 2430, 4030], 0.42, 52, 0.31, 18, 0.94),
  frostseer: throat(325, [712, 1610, 3520], 0.14, 11, 0.72, 0, -0.94),
  veil: throat(169, [694, 1400, 2800], 0.53, 32, 0.41, 0, 0.63),
  cantor: throat(81, [471, 1330, 3060], 0.42, 8, 0.18, 0, 0.71),
  bones: throat(0, [900, 2100, 3400], 0, 0, 0.12, 34, 0),
  rake: throat(310, [840, 1650, 3100], 0.5, 41, 0.42, 0, 0.7),
  skeleton: throat(74, [420, 1150, 2500], 0.55, 23, 0.3, 21, 0.2),
  dogman: throat(118, [520, 1180, 2550], 0.85, 31, 0.3, 0, 0.45),
  mantid: throat(620, [1900, 3300, 5200], 0.9, 74, 0.22, 46, 0.35),
  grey: throat(205, [360, 980, 3700], 0.2, 9, 0.16, 0, -0.5),
  mothman: throat(480, [1300, 2700, 4300], 0.6, 57, 0.5, 0, 0.9),
  werewolf: throat(92, [460, 1020, 2300], 0.9, 27, 0.26, 0, 0.55),
  wendigo: throat(150, [600, 1500, 2900], 0.6, 17, 0.55, 7, 0.8),
  king: throat(46, [310, 860, 2100], 0.8, 19, 0.34, 15, 0.25),
  troll: throat(58, [380, 900, 2050], 0.75, 14, 0.28, 0, 0.5),
  jotun: throat(41, [290, 760, 1900], 0.7, 11, 0.38, 0, 0.4),
  hollow: throat(136, [610, 1340, 2600], 0.45, 19, 0.38, 0, -0.35),
  acolyte: throat(124, [560, 1220, 2480], 0.15, 12, 0.24, 0, 0.3),
  hexer: throat(98, [480, 1080, 2700], 0.35, 8, 0.44, 0, -0.45),
  goblin: throat(390, [980, 2100, 3600], 0.4, 36, 0.2, 0, 0.85),
  quiet: throat(110, [520, 1500, 2450], 0.05, 6, 0.3, 0, -0.2),
  reptile: throat(84, [700, 1900, 4100], 0.6, 29, 0.68, 0, 0.35),
  visitor: throat(520, [1500, 2900, 4700], 0.25, 13, 0.18, 0, -0.6),
  bockfot: throat(52, [340, 820, 1850], 0.85, 26, 0.34, 0, 0.6),
  draugr: throat(69, [400, 1000, 2250], 0.6, 16, 0.42, 0, 0.3),
}
const LENGTH: Record<Cry, number> = { arrive: 1.35, strike: 0.3, maim: 0.62, death: 1.05 }

/** One resonance of the skull: a two-pole filter kept inside the loop below. */
function pole(frequency: number, width: number, rate: number) {
  const r = Math.exp((-Math.PI * width) / rate)
  return [2 * r * Math.cos((2 * Math.PI * frequency) / rate), -r * r, 1 - r] as const
}

/**
 * Bake one cry into samples. A pulsing glottis and breath go through three
 * resonances, and dry knocks are laid over the top for anything made of bone.
 * Deterministic for a given take, and played as an ordinary buffer afterwards.
 */
export function bakeCry(breed: Breed, cry: Cry, rate: number, take = 0) {
  const t = THROATS[breed]
  const seconds = LENGTH[cry] * (SPECIES[breed].height > 2.8 ? 1.25 : 1)
  const out = new Float32Array(Math.floor(seconds * rate))
  let seed = (breed.length * 7919 + breed.charCodeAt(0) * 131 + cry.charCodeAt(0) * 17 + take * 977) >>> 0
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const lift = cry === 'arrive' ? 1 : cry === 'strike' ? 0.7 : cry === 'maim' ? 1.25 : 0.45
  const base = t.pitch * (cry === 'maim' ? 1.35 : 1) * (0.94 + 0.12 * random())
  const breath = Math.min(0.9, t.breath * (cry === 'death' ? 1.5 : 1))
  const poles = t.formants.map((f, i) => pole(f, 90 + f * 0.09 + i * 60, rate))
  const a = [0, 0, 0],
    b = [0, 0, 0]
  const knock = pole(t.rattle ? 1500 + random() * 700 : 1500, 260, rate)
  let phase = 0,
    wander = 0,
    next = 0,
    k1 = 0,
    k2 = 0,
    peak = 1e-6
  for (let i = 0; i < out.length; i++) {
    const u = i / out.length
    // Opens fast, breaks at the top and falls away.
    const swell = Math.min(1, u / 0.09) * Math.pow(1 - u, cry === 'death' ? 1.5 : 0.85)
    wander += (random() - 0.5) * 0.012 - wander * 0.0006
    const arc = Math.sin(Math.PI * Math.min(1, u * 1.25)) - (cry === 'death' ? u * 1.7 : u * 0.5)
    const pitch = base * Math.pow(2, t.bend * lift * arc + wander * 0.4)
    phase += pitch / rate
    phase -= Math.floor(phase)
    const rough = 1 - t.growl * (0.5 + 0.5 * Math.sin(2 * Math.PI * t.beat * (i / rate) * (1 + 0.2 * wander)))
    const glottis = t.pitch ? (phase < 0.36 ? Math.sin((phase / 0.36) * Math.PI) : -0.32) * rough : 0
    const source = glottis * (1 - breath) + (random() * 2 - 1) * breath * (0.55 + 0.45 * rough)
    let voice = 0
    for (let f = 0; f < 3; f++) {
      const [c1, c2, gain] = poles[f]
      const y = source * gain + c1 * a[f] + c2 * b[f]
      b[f] = a[f]
      a[f] = y
      voice += y * (f === 0 ? 1 : f === 1 ? 0.8 : 0.55)
    }
    let tap = 0
    if (t.rattle && i >= next) {
      tap = 0.5 + random() * 0.5
      // Knocks bunch up on the blow and thin out as a body comes to rest.
      const pace = t.rattle * (cry === 'death' ? 1.8 - 1.5 * u : cry === 'strike' ? 1.5 : 1)
      next = i + (rate / Math.max(3, pace)) * (0.35 + random() * 1.3)
    }
    const y = tap + knock[0] * k1 + knock[1] * k2
    k2 = k1
    k1 = y
    const sample = Math.tanh((voice * 2.6 + y * 0.09) * swell * 1.5)
    out[i] = sample
    peak = Math.max(peak, Math.abs(sample))
  }
  const fade = Math.min(out.length, Math.floor(rate * 0.012))
  for (let i = 0; i < out.length; i++) out[i] *= (0.92 / peak) * Math.min(1, (out.length - i) / fade)
  return out
}

/** How loud each cry sits in the mix, and how long before the same species may repeat it. */
export const CRY_LEVEL: Record<Cry, readonly [volume: number, rest: number]> = {
  arrive: [0.9, 6],
  strike: [0.46, 0.16],
  maim: [0.6, 0.35],
  death: [0.55, 0.12],
}

/** The cry an event calls for, if it belongs to a creature. */
export function cryFor(event: { type: string; breed?: Breed; guise?: Breed }): Cry | undefined {
  // Plain foes only cry out when they fall. A crowd of them would drown everything else.
  if (!event.breed) return event.guise && event.type === 'kill' ? 'death' : undefined
  if (event.type === 'warning') return 'arrive'
  if (event.type === 'attack') return 'strike'
  if (event.type === 'sever') return 'maim'
  if (event.type === 'kill') return 'death'
}

// A short dry performance can give a sharp intake, a full call or a lower
// release. Offsets scale with the take (0.35–1.86 s), not with a fixed clock.
export const delivery = {
  arrive: { offset: 0, rate: 0.98, length: 1.72, attack: 0.024, fade: 0.21 },
  strike: { offset: 0.08, rate: 1.11, length: 0.33, attack: 0.005, fade: 0.105 },
  maim: { offset: 0.19, rate: 1.22, length: 0.54, attack: 0.009, fade: 0.18 },
  death: { offset: 0.04, rate: 0.81, length: 1.28, attack: 0.013, fade: 0.43 },
} as const

export const fallbackBreed = { bast: 'werewolf', falcon: 'mothman', binder: 'troll', weaver: 'mantid', ring: 'jotun', sunKing: 'king' } as const
export type ThroatId = Breed | keyof typeof fallbackBreed

// Locate the articulation, rather than starting inside the acolyte's pause
// between syllables or ending the spider's hiss before its crescendo.
const articulation: Partial<Record<ThroatId, Record<Cry, number>>> = {
  falcon: { arrive: .29, strike: 0, maim: .60, death: .56 },
  goblin: { arrive: .06, strike: .37, maim: .23, death: .09 },
  acolyte: { arrive: 0, strike: 0.02, maim: 0.73, death: 0.705 },
  weaver: { arrive: 0.43, strike: 0.74, maim: 0.68, death: 0.59 },
  mantid: { arrive: 0.12, strike: 0.48, maim: 0.35, death: 0.23 },
}
export const cryOffset = (id: ThroatId, cry: Cry) => articulation[id]?.[cry] ?? delivery[cry].offset
