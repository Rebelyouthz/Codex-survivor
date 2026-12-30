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
  | 'troll'
  | 'jotun'
  | 'hollow'
  | 'acolyte'
  | 'hexer'
  | 'goblin'
  | 'quiet'
  | 'reptile'
  | 'draugr'
  | 'visitor'
  | 'bockfot'
  | 'vampire' | 'goatman' | 'ashguard' | 'devil'
  | 'rimejaw' | 'frostseer' | 'veil' | 'cantor'
  | 'ashmaw'
  | 'lizard' | 'draconian'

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
  /** How it stands while it waits. */
  idle?: ClipName
  /** Holds its weapon in the right hand, so its blows are never played from the other side. */
  armed?: boolean
  /** Its loose joints are cloth on the back, not a tail. */
  cloth?: boolean
  /** Forward lean added to every stride, in radians. */
  hunch: number
  /** Brightens the coat, and the light along its edges. */
  lift?: number
  rim?: number
  strikes: Strike[]
  /** Alternate approach to the same contact time for a plain melee foe. */
  counter?: ClipName
  /** One line of advice, shown the first time it appears. */
  hint: string
  /** Seconds into a run, campaign stage and weight used by the spawner. */
  from: number
  stage: number
  native?: boolean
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

/** The foot soldiers: they share the build of a person and differ in face, gait and weapon. */
const common = (over: Partial<Species> & Pick<Species, 'name' | 'height' | 'walk' | 'strikes' | 'hint'>): Species => ({
  kind: 'grunt',
  bulk: 0.95,
  radius: 0.45,
  health: 44,
  move: 2.15,
  grade: 0,
  inside: 'blood',
  tint: 0xffffff,
  glow: 0xffffff,
  idle: 'stand',
  armed: true,
  hunch: 0,
  from: 0,
  stage: 1,
  // They never take a turn of their own. A plain foe wears one of them.
  weight: 0,
  pack: 1,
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
    armed: true,
    idle: 'stand',
    hunch: 0.1,
    strikes: [
      swipe({ clip: 'slash', windup: 0.46, range: 1.35, reach: 1.65, width: 0.8, damage: 9 }),
      swipe({ clip: 'cut', windup: 0.54, recovery: 0.42, range: 1.25, reach: 1.57, width: 0.65, damage: 9 }),
    ],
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
    idle: 'stand',
    run: 'sprint',
    hunch: 0.42,
    strikes: [
      swipe({ windup: 0.4, recovery: 0.36, reach: 2, damage: 12, rest: 0.55 }),
      swipe({ clip: 'slash', windup: 0.49, recovery: 0.34, range: 1.58, reach: 1.85, width: 1.08, damage: 12, rest: 0.51 }),
    ],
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
    walk: 'lumber',
    idle: 'stand',
    armed: true,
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
    walk: 'loom',
    run: 'sprint',
    hunch: 0.085,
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
    name: 'Sable Devil',
    kind: 'wing',
    height: 2.45,
    bulk: 0.95,
    radius: 0.46,
    health: 66,
    move: 3.2,
    grade: 3,
    inside: 'blood',
    tint: 0x6d4231,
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
    hint: 'Wings up · Dodge the dive sideways',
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
    tint: 0xfff6f2,
    glow: 0xffd24a,
    walk: 'lumber',
    run: 'sprint',
    hunch: 0.07,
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
    armed: true,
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
      swipe({ clip: 'swing', windup: 0.7, recovery: 0.55, range: 2.8, reach: 3.5, width: 1.15, damage: 24, rest: 0.9 }),
    ],
    hint: 'It calls the dead at half health',
    from: 185,
    stage: 1,
    weight: 0,
    pack: 1,
  },
  troll: {
    name: 'Mountain Troll',
    kind: 'brute',
    height: 3.3,
    bulk: 1.3,
    radius: 0.7,
    health: 210,
    move: 1.75,
    grade: 2,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0xffb347,
    walk: 'loom',
    idle: 'stand',
    armed: true,
    hunch: 0.2,
    strikes: [
      swipe({ clip: 'swing', windup: 0.78, recovery: 0.6, range: 2.4, reach: 3, width: 1.15, damage: 22, rest: 1.1 }),
      swipe({
        clip: 'chop',
        windup: 0.92,
        recovery: 0.7,
        shape: 'disc',
        range: 2.6,
        reach: 2,
        width: 1.35,
        damage: 26,
        rest: 1.5,
      }),
    ],
    hint: 'Wide club · Step inside or stay away',
    from: 118,
    stage: 1,
    weight: 0.6,
    pack: 1,
  },
  jotun: {
    name: 'Jotun',
    kind: 'brute',
    height: 4.5,
    bulk: 1.15,
    radius: 0.92,
    health: 360,
    move: 1.6,
    grade: 3,
    inside: 'blood',
    tint: 0xffffff,
    glow: 0x59d9ff,
    walk: 'loom',
    idle: 'stand',
    armed: true,
    cloth: true,
    hunch: 0.08,
    strikes: [
      swipe({
        clip: 'chop',
        windup: 1.02,
        recovery: 0.85,
        shape: 'disc',
        range: 3.3,
        reach: 2.6,
        width: 1.75,
        damage: 30,
        rest: 1.5,
      }),
      swipe({ clip: 'swing', windup: 0.86, recovery: 0.7, range: 3, reach: 3.8, width: 1.2, damage: 25, rest: 1.2 }),
    ],
    hint: 'A giant · Get out from under the axe',
    from: 200,
    stage: 2,
    weight: 0.4,
    pack: 1,
  },
  hollow: common({
    counter: 'cut',
    name: 'Possessed',
    height: 1.84,
    glow: 0xffb04a,
    walk: 'lurch',
    run: 'sprint',
    hunch: 0.12,
    strikes: [swipe({ clip: 'chop', windup: 0.6, recovery: 0.45, range: 1.3, reach: 1.7, damage: 11 })],
    hint: 'A neighbour once · Keep moving',
  }),
  acolyte: common({
    name: 'Acolyte',
    height: 1.88,
    glow: 0xff3a1e,
    walk: 'stalk',
    run: 'dash',
    cloth: true,
    hunch: 0.06,
    strikes: [swipe({ clip: 'cut', windup: 0.56, recovery: 0.45, range: 1.3, reach: 1.7, damage: 12 })],
    hint: 'They come in numbers',
  }),
  hexer: common({
    name: 'Hexer',
    kind: 'shooter',
    height: 1.98,
    health: 39,
    move: 1.45,
    glow: 0xff6a1e,
    walk: 'glide',
    run: 'stalk',
    cloth: true,
    hunch: 0,
    strikes: [
      swipe({ clip: 'cast', windup: 0.8, shape: 'volley', range: 7, reach: 8, width: 0.2, damage: 9, rest: 1.9 }),
    ],
    hint: 'Watch the raised staff',
  }),
  goblin: common({
    counter: 'chop',
    name: 'Goblin',
    height: 1.3,
    bulk: 0.8,
    radius: 0.32,
    health: 15,
    move: 2.8,
    glow: 0xffd84a,
    walk: 'scurry',
    run: 'sprint',
    hunch: 0.16,
    strikes: [swipe({ clip: 'slash', windup: 0.46, recovery: 0.35, range: 1.15, reach: 1.5, damage: 6, rest: 0.7 })],
    hint: 'Small, quick and never alone',
  }),
  quiet: common({
    name: 'Man in Black',
    kind: 'shooter',
    height: 1.9,
    health: 39,
    move: 1.45,
    glow: 0x9fe8ff,
    walk: 'aim',
    hunch: 0,
    strikes: [
      swipe({ clip: 'shoot', windup: 0.8, shape: 'volley', range: 7, reach: 8, width: 0.2, damage: 9, rest: 1.9 }),
    ],
    hint: 'Move when the pistol comes up',
  }),
  reptile: common({
    name: 'Reptilian',
    height: 2.08,
    bulk: 1.05,
    inside: 'ichor',
    glow: 0xffc53a,
    walk: 'raptor',
    run: 'sprint',
    hunch: 0.1,
    strikes: [swipe({ clip: 'cut', windup: 0.56, recovery: 0.45, range: 1.4, reach: 1.8, damage: 13 })],
    hint: 'Hooked blade · Step out of its arc',
  }),
  draugr: common({
    counter: 'swing',
    name: 'Draugr',
    height: 2,
    bulk: 1.05,
    glow: 0x6fe6ff,
    walk: 'lumber',
    run: 'dash',
    cloth: true,
    hunch: 0.05,
    strikes: [swipe({ clip: 'cut', windup: 0.6, recovery: 0.5, range: 1.4, reach: 1.8, damage: 14 })],
    hint: 'Drowned long ago · Still angry',
  }),
  visitor: common({
    counter: 'slash',
    name: 'Visitor',
    height: 1.42,
    bulk: 0.8,
    radius: 0.32,
    health: 15,
    move: 2.8,
    inside: 'ichor',
    tint: 0xd8e6d2,
    glow: 0x7dffb0,
    walk: 'scurry',
    run: 'dash',
    hunch: 0.04,
    strikes: [swipe({ clip: 'cut', windup: 0.46, recovery: 0.35, range: 1.15, reach: 1.5, damage: 6, rest: 0.7 })],
    hint: 'Small and grey · They work in threes',
  }),
  bockfot: {
    name: 'Bockfot',
    kind: 'boss',
    height: 3.5,
    bulk: 1.05,
    radius: 0.95,
    health: 520,
    move: 2,
    grade: 5,
    inside: 'blood',
    tint: 0xffffff,
    // A dark coat in a dark hall. Blue fire runs along his edges instead.
    lift: 1.9,
    rim: 0.9,
    glow: 0x59b4ff,
    walk: 'loom',
    run: 'sprint',
    idle: 'stand',
    armed: true,
    cloth: true,
    hunch: 0.04,
    // host.ts tells him what to do and when. This is only how he meets the ones who never listen.
    strikes: [swipe({ clip: 'chop', windup: 0.95, recovery: 0.7, shape: 'disc', range: 3, reach: 2.4, width: 1.6 })],
    hint: 'He knocks four times',
    from: 0,
    stage: 4,
    weight: 0,
    pack: 1,
  },
  vampire: common({
    name: 'Barrow Vampire', cloth: true, height: 2.12, bulk: 0.87,
    walk: 'stalk', run: 'dash', hunch: -0.07, health: 57, move: 2.8, radius: 0.41,
    tint: 0xc3acbd, glow: 0xb90031, from: 36, stage: 1, native: true, weight: 0.64, grade: 1,
    strikes: [
      swipe({ clip: 'slash', windup: 0.54, width: 0.78, recovery: 0.38, damage: 11 }),
      swipe({ clip: 'pounce', shape: 'leap', windup: 0.83, recovery: 0.74, range: 4.6, reach: 4.8, width: 0.46, rest: 1.65 }),
    ],
    hint: 'Step across its dive, then close in',
  }),
  goatman: common({
    name: 'Blackthorn Goatman', kind: 'brute', height: 2.64, bulk: 1.12,
    walk: 'lumber', run: 'prowl', hunch: 0.12, health: 102, move: 1.9, radius: 0.62,
    tint: 0xd5b18a, glow: 0xff7624, from: 68, stage: 1, native: true, weight: 0.44, grade: 2,
    strikes: [
      swipe({ clip: 'slam', shape: 'disc', windup: 0.9, recovery: 0.85, range: 2.8, reach: 2.08, width: 1.28, damage: 19 }),
      swipe({ clip: 'swing', windup: 0.6, range: 2.05, reach: 2.53, width: 1.23, damage: 14 }),
    ],
    hint: 'Roll past its shoulders at the stamp',
  }),
  ashguard: common({
    name: 'Ash Guard', height: 2.25, bulk: 1.04, inside: 'bone',
    walk: 'undead', hunch: 0.09, health: 65, move: 2.02, radius: 0.44,
    tint: 0xcab785, glow: 0xffb95a, from: 26, stage: 2, native: true, weight: 0.71, grade: 1,
    strikes: [
      swipe({ clip: 'sword', shape: 'line', windup: 0.63, recovery: 0.44, range: 2.62, reach: 3.03, width: 0.42, damage: 14 }),
      swipe({ clip: 'chop', windup: 0.78, recovery: 0.7, range: 1.8, reach: 2.16, width: 0.69, damage: 18 }),
    ],
    hint: 'Strafe the thrust, punish the chop',
  }),
  devil: common({
    name: 'The Furnace Devil', kind: 'brute', height: 3.06, bulk: 1.23,
    walk: 'giant', armed: false, hunch: 0.04, health: 137, move: 1.76, radius: 0.7,
    tint: 0xd77a66, glow: 0xff4a17, from: 62, stage: 2, native: true, weight: 0.34, grade: 3,
    strikes: [
      swipe({ clip: 'scythe', windup: 0.75, recovery: 0.54, range: 2.31, reach: 2.85, width: 1.31, damage: 19 }),
      swipe({ clip: 'slam', shape: 'disc', windup: 1.05, recovery: 1.1, range: 3.4, reach: 2.6, width: 1.52, damage: 23, rest: 1.25 }),
    ],
    hint: 'Draw the long slam away from cover',
  }),
  rimejaw: common({
    name: 'Rimejaw', height: 2.44, bulk: 0.82, inside: 'ichor',
    walk: 'crawl', run: 'raptor', armed: false, hunch: 0.18, health: 74, move: 3.05, radius: 0.48,
    tint: 0xb2dfea, glow: 0x7afff9, from: 18, stage: 3, native: true, weight: 0.69, grade: 2,
    strikes: [
      swipe({ clip: 'pounce', shape: 'leap', windup: 0.92, recovery: 0.64, range: 5.85, reach: 6.05, width: 0.56, damage: 16, rest: 1.55 }),
      swipe({ clip: 'claw', windup: 0.62, range: 2.36, reach: 2.64, width: 0.63, damage: 15 }),
    ],
    hint: 'Leave the lane before the ice breaks',
  }),
  frostseer: common({
    name: 'Whiteout Oracle', kind: 'seer', cloth: true, height: 2.36, inside: 'ichor',
    walk: 'glide', armed: false, hunch: -0.02, health: 64, move: 1.45, radius: 0.43,
    tint: 0x9ec9fc, glow: 0x53aaff, from: 47, stage: 3, native: true, weight: 0.48, grade: 2,
    strikes: [
      swipe({ clip: 'cast', shape: 'volley', windup: 0.87, recovery: 0.78, range: 8.3, reach: 9.3, width: 0.19, damage: 10, rest: 2.35 }),
      swipe({ clip: 'scythe', shape: 'arc', windup: 0.74, recovery: 0.82, range: 1.52, reach: 1.78, width: 1.04, damage: 11, rest: 1.85 }),
    ],
    hint: 'Circle the fan, parry the close sweep',
  }),
  veil: common({
    name: 'Veiled Penitent', height: 1.89, bulk: 0.9, cloth: true,
    walk: 'lurch', run: 'sprint', hunch: 0.13, health: 49, move: 2.54, radius: 0.4,
    tint: 0xfff2e7, glow: 0xe44532, from: 14, stage: 4, native: true, weight: 0.6, grade: 1, pack: 2,
    strikes: [
      swipe({ clip: 'swing', windup: 0.49, recovery: 0.43, range: 1.46, reach: 1.88, width: 0.88, damage: 10, rest: 0.73 }),
      swipe({ clip: 'slash', windup: 0.68, recovery: 0.59, range: 2, reach: 2.28, width: 1.13, damage: 14 }),
    ],
    hint: 'Separate the pair before they cut',
  }),
  cantor: common({
    name: 'Cantor of the Black Mass', kind: 'seer', height: 2.85, bulk: 1.15, cloth: true,
    walk: 'loom', hunch: -0.1, health: 230, move: 1.6, radius: 0.64,
    tint: 0xffcc92, glow: 0xff9632, from: 72, stage: 4, native: true, weight: 0.32, grade: 4,
    strikes: [
      swipe({ clip: 'cast', shape: 'volley', windup: 1.1, recovery: 0.65, range: 8.5, reach: 10.1, width: 0.26, damage: 13, rest: 1.6 }),
      swipe({ clip: 'howl', shape: 'volley', windup: 0.84, recovery: 0.86, range: 5.1, reach: 6.7, width: 0.44, damage: 15, rest: 1.8 }),
    ],
    hint: 'His volleys heal cultists · Split them',
  }),
  // Keep the new encounters at the end. Encounter discovery is a 32-bit mask.
  ashmaw: common({
    name: 'Cinder Maw', height: 2.61, bulk: 1.08, radius: .6,
    walk: 'raptor', run: 'sprint', armed: false, health: 113, move: 2.54, hunch: .1, kind: 'brute',
    tint: 0xffede5, glow: 0xff5418, from: 56, stage: 4, native: true, weight: .37, grade: 2,
    strikes: [
      swipe({ clip: 'pounce', shape: 'leap', windup: .97, recovery: .84, range: 4.93, reach: 5.2, width: .58, damage: 17, rest: 1.64 }),
      swipe({ clip: 'scythe', windup: .71, recovery: .56, range: 2.17, reach: 2.57, width: 1.18, damage: 15 }),
      swipe({ clip: 'claw', shape: 'line', windup: .54, recovery: .47, range: 1.82, reach: 2.22, width: .49, damage: 12 }),
    ],
    hint: 'Slip inside the leap, then back off',
  }),
  // Slots 30 and 31 fill the encounter mask. Widen it before adding a breed.
  lizard: common({
    name: 'Frill Scout', height: 1.81, bulk: .87, radius: .37, inside: 'ichor',
    walk: 'scurry', run: 'dash', health: 52, move: 3.14, hunch: .08,
    tint: 0xcdf9f4, glow: 0x54fdd1, from: 39, stage: 2, native: true, weight: .45, grade: 1,
    strikes: [
      swipe({ clip: 'pounce', shape: 'leap', windup: .82, recovery: .61, range: 4.22, reach: 4.55, width: .42, damage: 12, rest: 1.28 }),
      swipe({ clip: 'cut', windup: .45, recovery: .46, range: 1.54, reach: 1.92, width: .77, damage: 10, rest: .82 }),
    ],
    hint: 'Sidestep the dash, parry the knife',
  }),
  draconian: common({
    name: 'Draconian', kind: 'brute', height: 3.16, bulk: 1.16, radius: .69,
    walk: 'loom', armed: false, health: 154, move: 1.7, hunch: .09,
    tint: 0xffdfd4, glow: 0xff7129, from: 89, stage: 2, native: true, weight: .27, grade: 3,
    strikes: [
      swipe({ clip: 'howl', shape: 'volley', windup: 1.06, recovery: .96, range: 5.7, reach: 6.4, width: .17, damage: 14, rest: 2.45 }),
      swipe({ clip: 'swing', windup: .78, recovery: .73, range: 2.33, reach: 2.85, width: 1.26, damage: 18, rest: 1.24 }),
    ],
    hint: 'Flank the flame, roll past the claws',
  }),
}

export const BREEDS = Object.keys(SPECIES) as Breed[]

/** The Oracle holds casting distance. Its bracer is a defence against a rush. */
export const STANDOFF = Object.fromEntries(
  BREEDS.map((b) => {
    const approach = SPECIES[b].strikes.filter(s => b === 'frostseer' ? s.shape === 'volley' : s.shape !== 'leap')
    return [b, Math.min(9, ...approach.map(s => s.range))]
  }),
) as Record<Breed, number>

/** Later breeds still turn up on an easier map, only deeper into the run. */
export const arrival = (breed: Breed, stage: number) =>
  SPECIES[breed].native && SPECIES[breed].stage !== stage ? Infinity :
  SPECIES[breed].from + Math.max(0, SPECIES[breed].stage - stage) * 55

/**
 * Who the plain foes of a map are. The rules of a grunt, a runner and a shooter stay the same;
 * only the body, the voice and the moves belong to the breed.
 */
/** The host of the last map wears a body of his own and fights by the rules of host.ts. */
export const HOST_STAGE = 4
const CASTS: readonly { melee: readonly Breed[]; pack: Breed; ranged: readonly Breed[] }[] = [
  { melee: ['hollow', 'acolyte', 'hollow'], pack: 'goblin', ranged: ['hexer'] },
  { melee: ['reptile', 'acolyte', 'reptile'], pack: 'visitor', ranged: ['quiet'] },
  { melee: ['draugr', 'acolyte', 'draugr'], pack: 'goblin', ranged: ['hexer', 'quiet'] },
  { melee: ['acolyte', 'hollow', 'acolyte', 'draugr'], pack: 'goblin', ranged: ['hexer'] },
]
const castOf = (stage: number) => CASTS[Math.max(1, Math.min(CASTS.length, stage)) - 1]!

/** The charging role keeps its original save key, including Sera's sketches. */
export const BINDER_NAME = 'Gravebinder'
export const WEAVER_NAME = 'Barrow Weaver'

/** The bodies that can stand in for each other in one role, the preferred one first. */
export function guises(kind: EnemyKind, runner: boolean, stage: number): readonly Breed[] {
  const cast = castOf(stage)
  if (kind === 'brute') return stage === 2 ? ['skeleton'] : ['werewolf', 'skeleton']
  // The Weaver has its own eight-legged rig. Dogman still hunts as a separate breed.
  if (kind === 'ram') return []
  if (kind === 'seer') return stage === 2 ? ['grey'] : ['hexer']
  if (kind === 'wing') return ['mothman']
  if (kind === 'boss') return stage === HOST_STAGE ? ['bockfot'] : []
  return kind === 'shooter' ? cast.ranged : kind !== 'grunt' ? [] : runner ? [cast.pack] : cast.melee
}

/** The body of one plain foe. `turn` is any whole number that belongs to it alone. */
export function guiseOf(kind: EnemyKind, runner: boolean, stage: number, turn: number): Breed | undefined {
  const set = guises(kind, runner, stage)
  // A cheap scramble: neighbours in the pool must not all get the same face.
  const pick = Math.imul(turn, 2654435761) >>> 16
  // One heavy in three fights in its own spider body. Leave named breeds,
  // the map cast, and the simulation's random stream alone.
  if (kind === 'brute' && pick % 3 === 0) return undefined
  return set.length ? set[pick % set.length] : undefined
}

/** Seconds into a run at which a body is needed on this map. Never, for the faces of another map. */
export function due(breed: Breed, stage: number, voyage = false) {
  if (SPECIES[breed].weight || breed === 'king') return arrival(breed, stage)
  // The Host never joins ordinary packs. A crossing has its own Keeper in this slot.
  if (breed === 'bockfot') return stage === HOST_STAGE && !voyage ? 0 : Infinity
  const { melee, pack, ranged } = castOf(stage)
  return breed === pack || melee.includes(breed) || ranged.includes(breed) ? 0 : Infinity
}

const seen = (mask: number, breed: Breed) => (mask >> BREEDS.indexOf(breed)) & 1

/**
 * Pick the next arrival. A breed that is due and has not been met yet always goes first,
 * so every run introduces them one at a time. `roll` is 0..1, `met` a bit mask of BREEDS.
 */
export function nextBreed(elapsed: number, stage: number, met: number, roll: number,
  available?: (breed: Breed) => boolean): Breed | undefined {
  let total = 0,
    debut: Breed | undefined
  for (const breed of BREEDS) {
    const s = SPECIES[breed]
    if (!s.weight || elapsed < arrival(breed, stage) || (breed === 'cantor' && seen(met, breed)) ||
        (available && !available(breed))) continue
    if (!seen(met, breed) && (!debut || arrival(breed, stage) < arrival(debut, stage))) debut = breed
    total += s.weight
  }
  if (debut) return debut
  let left = roll * total
  for (const breed of BREEDS) {
    const s = SPECIES[breed]
    if (!s.weight || elapsed < arrival(breed, stage) || (breed === 'cantor' && seen(met, breed)) ||
        (available && !available(breed))) continue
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
