import type { EnemyKind } from './combat.ts'
import type { ClipName } from './motion.ts'

/**
 * The hunters of Zero Point. Each breed borrows the weapon response, sound and
 * drops of an existing kind, and brings its own body, stride and attack.
 */
export type Breed =
  | 'dogman'
  | 'werewolf'
  | 'wendigo'
  | 'mothman'
  | 'grey'
  | 'mantid'
  | 'rake'
  | 'skeleton'
  | 'bones'
  | 'king'

export type Strike = {
  clip: ClipName
  /** Seconds of visible warning before the blow. */
  windup: number
  /** Seconds the attacker is committed after it. */
  recovery: number
  /** Shape on the ground: a fan, a disc ahead of the attacker, a narrow line, a leap or a volley. */
  shape: 'arc' | 'disc' | 'line' | 'leap' | 'volley'
  /** Distance at which it starts the attack, and how far the blow reaches. */
  range: number
  reach: number
  /** Half angle of a fan, radius of a disc, half width of a line. */
  width: number
  damage: number
  rest: number
}

export interface Species {
  name: string
  kind: EnemyKind
  /** Standing height in metres. */
  height: number
  bulk: number
  radius: number
  health: number
  move: number
  /** Rune grade, common to mythical. */
  grade: number
  /** What is inside: red blood, pale ichor or dry bone. */
  inside: 'blood' | 'ichor' | 'bone'
  tint: number
  glow: number
  walk: ClipName
  run?: ClipName
  /** Forward lean added to every stride, in radians. */
  hunch: number
  strikes: Strike[]
  /** One line of advice, shown the first time it appears. */
  hint: string
  /** Seconds into a run, campaign stage and weight used by the spawner. */
  from: number
  stage: number
  weight: number
  /** How many arrive together. */
  pack: number
}

const swipe = (over: Partial<Strike> = {}): Strike => ({
  clip: 'claw',
  windup: 0.52,
  recovery: 0.5,
  shape: 'arc',
  range: 1.75,
  reach: 2.15,
  width: 1,
  damage: 13,
  rest: 0.9,
  ...over,
})

export const SPECIES: Record<Breed, Species> = {
  bones: {
    name: 'Hollow',
    kind: 'grunt',
    height: 1.95,
    bulk: 0.8,
    radius: 0.36,
    health: 24,
    move: 2.3,
    grade: 0,
    inside: 'bone',
    tint: 0xffffff,
    glow: 0xff5a26,
    walk: 'undead',
    run: 'sprint',
    hunch: 0.1,
    strikes: [swipe({ clip: 'slash', windup: 0.46, range: 1.35, reach: 1.65, width: 0.8, damage: 9 })],
    hint: 'Brittle, but never alone',
    from: 24,
    stage: 1,
    weight: 0.8,
    pack: 4,
  },
  rake: {
    name: 'The Rake',
    kind: 'grunt',
    height: 2.2,
    bulk: 0.85,
    radius: 0.4,
    health: 52,
    move: 3.05,
    grade: 1,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0xffc84a,
    walk: 'prowl',
    run: 'sprint',
    hunch: 0.42,
    strikes: [swipe({ windup: 0.4, recovery: 0.36, reach: 2, damage: 12, rest: 0.55 })],
    hint: 'Strikes fast · Keep it at range',
    from: 46,
    stage: 1,
    weight: 1,
    pack: 1,
  },
  skeleton: {
    name: 'Grave Legionary',
    kind: 'brute',
    height: 2.4,
    bulk: 0.95,
    radius: 0.5,
    health: 104,
    move: 1.65,
    grade: 2,
    inside: 'bone',
    tint: 0xffffff,
    glow: 0xff5a26,
    walk: 'undead',
    hunch: 0.04,
    strikes: [
      swipe({ clip: 'sword', windup: 0.62, recovery: 0.55, range: 1.9, reach: 2.35, width: 0.9, damage: 18, rest: 1 }),
      swipe({
        clip: 'slam',
        windup: 0.78,
        recovery: 0.7,
        shape: 'disc',
        range: 2,
        reach: 1.5,
        width: 1.25,
        damage: 21,
        rest: 1.3,
      }),
    ],
    hint: 'Step out of the overhead slam',
    from: 62,
    stage: 1,
    weight: 0.9,
    pack: 1,
  },
  dogman: {
    name: 'Dogman',
    kind: 'ram',
    height: 2.55,
    bulk: 1.05,
    radius: 0.52,
    health: 88,
    move: 2.9,
    grade: 2,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0xffa63a,
    walk: 'prowl',
    run: 'sprint',
    hunch: 0.16,
    strikes: [
      swipe({
        clip: 'pounce',
        windup: 0.86,
        recovery: 0.5,
        shape: 'leap',
        range: 5.4,
        reach: 5.6,
        width: 0.62,
        damage: 17,
        rest: 1.7,
      }),
      swipe({ windup: 0.44, damage: 14, rest: 0.7 }),
    ],
    hint: 'Dodge sideways when it crouches',
    from: 78,
    stage: 1,
    weight: 0.9,
    pack: 2,
  },
  mantid: {
    name: 'Mantid Choir',
    kind: 'ram',
    height: 2.7,
    bulk: 0.85,
    radius: 0.48,
    health: 74,
    move: 2.35,
    grade: 2,
    inside: 'ichor',
    tint: 0xffffff,
    glow: 0x4bffa0,
    walk: 'mantis',
    hunch: 0,
    strikes: [
      swipe({
        clip: 'scythe',
        windup: 0.5,
        recovery: 0.46,
        shape: 'line',
        range: 3.1,
        reach: 3.5,
        width: 0.42,
        damage: 18,
        rest: 1.05,
      }),
    ],
    hint: 'Long, narrow reach · Sidestep',
    from: 96,
    stage: 2,
    weight: 0.7,
    pack: 1,
  },
  grey: {
    name: 'Tall Grey',
    kind: 'seer',
    height: 2.62,
    bulk: 0.8,
    radius: 0.42,
    health: 60,
    move: 1.5,
    grade: 3,
    inside: 'ichor',
    tint: 0xffffff,
    glow: 0xc35cff,
    walk: 'giant',
    hunch: 0,
    strikes: [
      swipe({
        clip: 'cast',
        windup: 0.86,
        recovery: 0.6,
        shape: 'volley',
        range: 8.5,
        reach: 9,
        width: 0.3,
        damage: 11,
        rest: 2.1,
      }),
    ],
    hint: 'Break the line before it casts',
    from: 108,
    stage: 2,
    weight: 0.7,
    pack: 1,
  },
  mothman: {
    name: 'Mothman',
    kind: 'wing',
    height: 2.45,
    bulk: 0.95,
    radius: 0.46,
    health: 66,
    move: 3.2,
    grade: 3,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0xff2415,
    walk: 'prowl',
    hunch: 0.2,
    strikes: [
      swipe({
        clip: 'pounce',
        windup: 1.02,
        recovery: 0.6,
        shape: 'leap',
        range: 6.4,
        reach: 7.4,
        width: 0.66,
        damage: 16,
        rest: 2.4,
      }),
      swipe({ windup: 0.5, reach: 2.2, damage: 13, rest: 0.9 }),
    ],
    hint: 'It dives · Move across its path',
    from: 126,
    stage: 2,
    weight: 0.7,
    pack: 1,
  },
  werewolf: {
    name: 'Werewolf',
    kind: 'brute',
    height: 2.85,
    bulk: 1.2,
    radius: 0.62,
    health: 168,
    move: 2.45,
    grade: 3,
    inside: 'blood',
    tint: 0x64584f,
    glow: 0xffd24a,
    walk: 'prowl',
    run: 'sprint',
    hunch: 0.14,
    strikes: [
      swipe({ windup: 0.5, recovery: 0.34, range: 2.1, reach: 2.6, width: 1.1, damage: 19, rest: 0.42 }),
      swipe({
        clip: 'pounce',
        windup: 0.96,
        recovery: 0.6,
        shape: 'leap',
        range: 4.6,
        reach: 5,
        width: 0.75,
        damage: 23,
        rest: 2.2,
      }),
    ],
    hint: 'Parry the claws, dodge the leap',
    from: 138,
    stage: 1,
    weight: 0.7,
    pack: 1,
  },
  wendigo: {
    name: 'Wendigo',
    kind: 'brute',
    height: 3.4,
    bulk: 1,
    radius: 0.66,
    health: 224,
    move: 1.7,
    grade: 3,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0x4de4ff,
    walk: 'giant',
    hunch: 0.18,
    strikes: [
      swipe({
        clip: 'slam',
        windup: 0.86,
        recovery: 0.8,
        shape: 'disc',
        range: 2.7,
        reach: 2,
        width: 1.55,
        damage: 27,
        rest: 1.4,
      }),
      swipe({ windup: 0.64, recovery: 0.5, range: 2.4, reach: 3, width: 1.05, damage: 21, rest: 0.9 }),
    ],
    hint: 'Slow and heavy · Leave the red ring',
    from: 165,
    stage: 3,
    weight: 0.5,
    pack: 1,
  },
  king: {
    name: 'The Ossuary King',
    kind: 'brute',
    height: 3.95,
    bulk: 0.95,
    radius: 0.82,
    health: 520,
    move: 1.55,
    grade: 4,
    inside: 'bone',
    tint: 0xffffff,
    glow: 0xff2a14,
    walk: 'giant',
    hunch: 0.05,
    strikes: [
      swipe({
        clip: 'slam',
        windup: 0.95,
        recovery: 0.85,
        shape: 'disc',
        range: 3,
        reach: 2.3,
        width: 1.95,
        damage: 30,
        rest: 1.3,
      }),
      swipe({ windup: 0.7, recovery: 0.55, range: 2.8, reach: 3.5, width: 1.15, damage: 24, rest: 0.9 }),
    ],
    hint: 'It calls the dead at half health',
    from: 185,
    stage: 1,
    weight: 0,
    pack: 1,
  },
}

export const BREEDS = Object.keys(SPECIES) as Breed[]

/** The range of a breed's shortest standing blow: how close it needs to come. */
export const STANDOFF = Object.fromEntries(
  BREEDS.map((b) => [b, Math.min(9, ...SPECIES[b].strikes.filter((s) => s.shape !== 'leap').map((s) => s.range))]),
) as Record<Breed, number>

/** Later breeds still turn up on an easier map, only deeper into the run. */
export const arrival = (breed: Breed, stage: number) =>
  SPECIES[breed].from + Math.max(0, SPECIES[breed].stage - stage) * 55

const seen = (mask: number, breed: Breed) => (mask >> BREEDS.indexOf(breed)) & 1

/**
 * Pick the next arrival. A breed that is due and has not been met yet always goes first,
 * so every run introduces them one at a time. `roll` is 0..1, `met` a bit mask of BREEDS.
 */
export function nextBreed(elapsed: number, stage: number, met: number, roll: number): Breed | undefined {
  let total = 0,
    debut: Breed | undefined
  for (const breed of BREEDS) {
    const s = SPECIES[breed]
    if (!s.weight || elapsed < arrival(breed, stage)) continue
    if (!seen(met, breed) && (!debut || arrival(breed, stage) < arrival(debut, stage))) debut = breed
    total += s.weight
  }
  if (debut) return debut
  let left = roll * total
  for (const breed of BREEDS) {
    const s = SPECIES[breed]
    if (!s.weight || elapsed < arrival(breed, stage)) continue
    left -= s.weight
    if (left <= 0) return breed
  }
  return undefined
}

/** Seconds before the blow at which the aim stops following the hero. */
export const LOCK = 0.3
/** Seconds of flight that end every leap. */
export const FLIGHT = 0.34

/** A leap lands a little wider than it flies. The warning shader draws the same ring. */
export const LANDING_RING = 1.3

/** Does a strike standing at the origin, aimed along (ax, ay), reach a body of radius r at (x, y)? */
export function strikes(s: Strike, x: number, y: number, ax: number, ay: number, r: number) {
  const along = x * ax + y * ay,
    across = Math.abs(x * ay - y * ax)
  switch (s.shape) {
    case 'arc': {
      const d = Math.hypot(x, y)
      return d <= s.reach + r * 0.5 && (d < 0.7 || Math.atan2(across, along) <= s.width + 0.1)
    }
    case 'disc':
      return Math.hypot(along - s.reach, across) <= s.width + r * 0.5
    case 'line':
      return along > -0.4 && along <= s.reach + r * 0.5 && across <= s.width + r * 0.7
    default:
      return false
  }
}
