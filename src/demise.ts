import { responseIndex, impactTransfer, plainCutStep } from './impactMotion.ts'
import { armRemaining, crownLoss, intensity, transfer } from './woundTrack.ts'
import type { CombatEvent } from './combat.ts'
import type { Species } from './bestiary.ts'
import type { ClipName } from './motion.ts'

/** Limb indices baked into every creature. */
export const LIMB = { torso: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5 } as const
/** How the open end of a wound looks. */
export type Finish = 'torn' | 'clean' | 'seared' | 'ice'
export interface Cut {
  limb: number
  /** Share of the limb that stays on the body. Joints sit at quarters: 0.25 is an elbow or a knee. */
  at: number
  /** Seconds after the killing blow. */
  delay: number
}
export interface Slice {
  /** Plane normal in the creature's own standing pose: x forward, y up, z right. */
  x: number
  y: number
  z: number
  /** Height through which the plane passes, as a share of the body. */
  height: number
  delay: number
  /** Speed at which the halves part. */
  part: number
}

/** Everything the renderer needs to play one death. */
export interface Demise {
  name: string
  /** Performance that carries the first part of the fall, before physics takes over. */
  clip?: ClipName
  mirror: boolean
  hold: number
  /** Seconds the body stays on its feet before anything lets go. */
  stand: number
  cuts: Cut[]
  slice?: Slice
  /** Share of the segments that come loose. */
  burst: number
  burstDelay: number
  /** A frozen or skeletal body that breaks when it meets the ground. */
  brittle: boolean
  finish: Finish
  forward: number
  up: number
  /** Turn about the vertical, tumble over the shot line, in radians per second. */
  spin: number
  tumble: number
  /** Repeated small impacts, for automatic fire. */
  rattle: number
  char: number
  frost: number
  shock: number
  lightning?: boolean
  venom: number
  /** Pulls the body in on itself. */
  implode: number
  /** Flattens the body into the ground. */
  crush: number
  /** Compress only the detached piece. The rest can tumble freely. */
  compact?: { limb: number, ratio: number }
  /** Drag of the slide along the ground. */
  slide: number
}

const base = (name: string, over: Partial<Demise> = {}): Demise => ({
  name,
  mirror: false,
  hold: 0,
  stand: 0,
  cuts: [],
  burst: 0,
  burstDelay: 0,
  brittle: false,
  finish: 'torn',
  forward: 2.6,
  up: 0.6,
  spin: 0,
  tumble: 0,
  rattle: 0,
  char: 0,
  frost: 0,
  shock: 0,
  venom: 0,
  implode: 0,
  crush: 0,
  slide: 0.42,
  ...over,
})

/** Small deterministic stream, separate from the combat RNG. */
export function stream(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d)
    s = Math.imul(s ^ (s >>> 12), 0x297a2d39)
    s ^= s >>> 15
    return (s >>> 0) / 4294967296
  }
}

const cut = (limb: number, at: number, delay = 0): Cut => ({ limb, at, delay })

/**
 * Choose a death that fits the weapon, the place it struck and the body it
 * struck. Seeds only vary the performance; damage and drops are already settled.
 */
export function planDemise(e: CombatEvent, species: Pick<Species, 'height' | 'inside'>, seed: number, distance: number): Demise {
  const range = e.pelletTravel ?? distance
  const r = stream(seed * 2654435761 + 97)
  r()
  const pick = <T>(...options: T[]) => options[Math.min(options.length - 1, Math.floor(r() * options.length))]
  const span = (a: number, b: number) => a + (b - a) * r()
  // The original weapon and power still own the kill. Skip all contact
  // modifiers, including the shot's wound geometry and momentum.
  if (e.lingering && e.source !== 'bleed') {
    const collapse = { mirror: r() < .5, forward: 0, up: 0, hold: span(.78, 1.08) }
    return e.element === 'fire'
      ? base('burned down', { ...collapse, clip: 'stagger', char: 1, finish: 'seared' })
      : base('withered', { ...collapse, clip: 'dieKnees', venom: 1 })
  }
  const lean = Math.sign(e.eccentricity ?? 0) || (r() < 0.5 ? -1 : 1)
  const right = lean > 0
  const arm = right ? LIMB.armR : LIMB.armL,
    otherArm = right ? LIMB.armL : LIMB.armR
  const leg = right ? LIMB.legR : LIMB.legL,
    otherLeg = right ? LIMB.legL : LIMB.legR
  const mirror = right
  const heavy = species.height > 2.3 ? 0.72 : species.height < 1.7 ? 1.25 : 1
  const bony = species.inside === 'bone'
  const zone = e.zone
  const plan = (name: string, over: Partial<Demise> = {}) => {
    const d = base(name, { mirror, ...over })
    d.forward *= heavy
    d.up *= Math.sqrt(heavy)
    // Keep authored timing for delayed cuts, but separate neighbouring bodies in a sweep.
    const recoil = ((Math.imul((e.targetId ?? seed) + 1, 2654435761) >>> 0) / 4294967296 - .5)
    d.spin *= 1 + .48 * recoil
    d.tumble *= 1 - .38 * recoil
    d.forward *= 1 + .22 * recoil
    if (d.slice) {
      d.slice.height += .063 * recoil
      d.slice.part *= 1 + .34 * recoil
      d.slice.z += .14 * (e.eccentricity ?? 0)
    }
    if (!e.powerId && (e.weapon === 'pistol' || e.weapon === 'smg') && !bony &&
        e.enemyKind !== 'boss' && (!e.source || e.source === e.weapon) && !d.frost) {
      const loss = crownLoss(e)
      d.cuts = loss ? [cut(LIMB.head, 1 - loss, .035)] : []
      if (loss) d.name = e.round === 'dumdum' ? 'expanding round' : 'clustered fracture'
    }
    if (zone === 'arm' && e.round && !e.powerId && e.enemyKind !== 'boss' && !bony && e.element === 'physical' &&
        (e.weapon === 'machineGun' || e.weapon === 'shotgun' || e.weapon === 'rifle')) {
      const remaining = armRemaining(e.weapon, e.grouping ?? 1, e.trauma ?? 0)
      d.cuts = remaining < 1 ? [cut(arm, remaining)] : []
      d.burst = 0
      d.slice = undefined
    }
    if (e.trauma !== undefined && e.enemyKind !== 'boss') {
      const weight = intensity(e)
      d.forward *= weight
      d.spin *= Math.sqrt(weight)
      if (d.burst) d.burst = Math.min(1, d.burst * weight)
    }
    // A square, close volley drives the heels along the ground. On a
    // grazing chord the same impulse rotates the torso around the far hip.
    // Keep supernatural finishes and externally triggered blasts intact.
    if (!e.powerId && (!e.source || e.source === e.weapon) && !d.frost &&
        (e.round || e.weapon === 'shotgun' || e.weapon === 'sunjaw' || e.weapon === 'blunderbuss' || e.weapon === 'saltshot' || e.weapon === 'cindermaw')) {
      const pellets = e.weapon === 'shotgun' || e.weapon === 'sunjaw' || e.weapon === 'blunderbuss' || e.weapon === 'saltshot' || e.weapon === 'cindermaw'
      const lever = e.eccentricity ?? 0
      const centre = 1 - Math.abs(lever)
      const momentum = transfer(e, range)
      d.forward *= momentum * (.73 + .27 * centre)
      d.up *= momentum * (.68 + .32 * centre)
      // Eccentricity is (x * dz - z * dx); torque around +Y has the
      // opposite sign. Keep the authored spin on a centre strike.
      d.spin = d.spin * centre - lever * (.35 * Math.abs(d.spin) + momentum * (pellets ? 3.2 : 1.62))
      d.tumble *= Math.min(1.13, momentum)
      if (pellets) {
        const drive = Math.min(1, Math.max(0, (momentum - .5) * 1.6)) * centre
        // Send the weight across the floor instead of lifting a whole
        // torso several metres. A close volley digs the heels in first.
        d.forward = 8.6 * Math.tanh(d.forward / 8.6)
        d.up = 1.36 * Math.tanh(d.up / 1.36)
        d.slide = Math.min(.95, d.slide * (1.3 - .66 * drive))
      }
    }
    // A chain strike chars the entire silhouette, even on the shortest fall.
    if (e.powerId === 'lightning') {
      d.lightning = true
      d.char = Math.max(0.85, d.char)
    }
    // A round can retain both its ballistic reaction and its elemental payload.
    if (!e.powerId && !e.source && e.weapon !== 'enemy') {
      if (e.element === 'electric' && !d.shock) d.shock = 0.84
      if (e.element === 'fire' && !d.char) d.char = 0.74
    }
    if (e.responseVariant !== undefined && e.enemyKind !== 'boss') {
      // Preserve the actual point on the moving bone. A glancing hit on a
      // shin should not take the whole thigh, even when it kills outright.
      const selected = zone === 'leg' ? leg : zone === 'arm' ? arm : zone === 'head' ? LIMB.head : LIMB.torso
      if (e.section && !d.slice && !d.compact && !d.frost && !d.burst && !e.powerId && e.source === e.weapon) {
        const site = e.limbPoint ?? .5
        if (e.section === 'horn' && e.element === 'physical') {
          d.cuts = [cut(LIMB.head, .84)]
        } else if (zone === 'arm' || zone === 'leg') {
          const heavy = e.weapon === 'rifle' || e.weapon === 'machineGun' || e.weapon === 'shotgun' ||
            e.weapon === 'keelbolt' || e.weapon === 'saltshot' || e.weapon === 'cindermaw' || e.weapon === 'sawthorn'
          const edge = e.weapon === 'katana' || e.weapon === 'chakram' || e.weapon === 'sun'
          if (edge || (heavy && (e.tissue ?? 0) > .27 && (e.grouping ?? 1) >= 2)) {
            const depth = Math.max(.085, Math.min(.69, site*.77 - Math.min(.15, (e.tissue ?? 0)*.083)))
            d.cuts = [cut(selected,depth)]
            if (depth < .35 && (e.tissue ?? 0) > .63 && (e.strikeCount ?? 1) > 1)
              d.cuts = [cut(selected,.59),cut(selected,depth,.065)]
          }
        }
      }
      const trace = impactTransfer(e)
      // Contact timing also changes an unanimated, pure physics release.
      d.tumble += trace.pitch * Math.min(1.7, Math.abs(d.forward)*.32)
      d.spin += lean * trace.turn * Math.min(2.4, Math.abs(d.forward)*.55)
      d.up *= .68 + .32 * trace.lift
    }
    // Dry bones never fall as one piece for long.
    if (bony && !d.burst && !d.frost) {
      d.brittle = true
      if (d.burst === 0 && r() < 0.5 && !d.slice && d.hold < 0.5) {
        d.burst = span(0.25, 0.6)
        d.burstDelay = d.stand + d.hold * 0.5 + 0.04
      }
    }
    return d
  }
  if (e.enemyKind === 'boss') {
    switch (e.source) {
      // The crossing closes on the same frame as the keeper's prop flies
      // loose. The delayed break belongs to the fall, never a second kill.
      case 'resin-shear':
        return plan('the first heartbeat', {
          clip: 'dieSpin', hold: .43, spin: -2.13, shock: .61, forward: 1.23, up: .34,
          cuts: [cut(arm, .47, .04), cut(otherArm, .34, .17)], finish: 'clean',
        })
      case 'brine-valve':
        return plan('the boiling year', {
          clip: 'dieBack', hold: .36, stand: .12, shock: .69, forward: 2.95, up: 1.16,
          tumble: 1.84, char: .76, burst: .58, burstDelay: .48, finish: 'seared',
        })
      case 'sky-knot':
        return plan('the open sky', {
          clip: 'dieKnees', hold: .54, stand: .19, spin: .74, lightning: true, shock: .94,
          char: .36, forward: .42, cuts: [cut(LIMB.head, .21, .22)], finish: 'clean',
        })
      case 'dial-cut':
        return plan('the ninth hour', {
          clip: 'dieSpin', hold: .49, spin: 3.74, shock: .74, forward: 1.24, up: .31,
          cuts: [cut(LIMB.head, .17, .06), cut(arm, .24, .38)], finish: 'clean',
        })
      case 'gate-pin':
        return plan('the wheel slips', {
          clip: 'dieKnees', hold: .53, brittle: true, burst: .86, burstDelay: .64,
          forward: .56, tumble: 1.81, up: .24, cuts: [cut(arm, .3, .19)],
        })
      case 'basalt-split':
        return plan('crust fracture', {
          clip: 'dieFall', hold: .32, char: 1, finish: 'seared', forward: 1.54, tumble: -1.2,
          slice: { x: .11, y: .45, z: .89, height: .71, delay: .09, part: 2.73 },
        })
      case 'lens-rift':
        return plan('lamp out', {
          clip: 'stagger', stand: .16, hold: .41, shock: 1, lightning: true, char: .65,
          finish: 'seared', spin: -1.46, up: .17, cuts: [cut(leg, .12, .25)],
        })
      case 'tide-cut':
        return plan('the tide turns', {
          clip: 'dieSlip', hold: .4, spin: -3.2, slide: .72, forward: 3.16, up: .38,
          cuts: [cut(LIMB.head, .13)], frost: .72, finish: 'ice', burst: .45, burstDelay: .58,
        })
      case 'sluice-tap':
        return plan('the seal blows', {
          clip: 'dieBack', hold: .24, forward: 5.86, up: 1.95, tumble: 3.27,
          char: .8, burst: .68, burstDelay: .22, finish: 'seared',
        })
      case 'carrier-break':
        return plan('radio silence', {
          clip: 'dieKnees', stand: .14, hold: .64, frost: 1, brittle: true, finish: 'ice',
          burst: 1, burstDelay: .83, shock: .43, forward: .08, up: .12,
        })
      case 'pilot-line':
        return plan('the last crossing', {
          clip: 'dieSpin', hold: .39, spin: 2.66, slide: .46, forward: 1.43, finish: 'clean',
          slice: { x: .14, y: .95, z: .29, height: .36, delay: .08, part: 1.88 },
        })
      case 'pharos-edge':
        return plan('the brass seam', {
          clip: 'dieBack', hold: .36, forward: 1.81, up: .73, spin: -2.31, char: .88, finish: 'seared',
          slice: { x: .28, y: .79, z: -.55, height: .41, delay: .07, part: 2.23 },
        })
      case 'arecibo-return':
        return plan('the vanishing tone', {
          clip: 'stagger', stand: .18, hold: .61, shock: 1, lightning: true, char: .73, finish: 'seared',
          forward: .4, up: .09, tumble: 1.13, cuts: [cut(arm, .39, .14)],
        })
      case 'crown':
        return plan('the crown falls', {
          clip: 'dieKnees',
          hold: 0.68,
          cuts: [cut(LIMB.head, 0.08), cut(arm, 0.15, 0.28)],
          spin: 1.9,
          finish: 'clean',
          up: 0.34,
        })
      case 'mirror':
        return plan('reflected fire', {
          clip: 'dieBack',
          hold: 0.36,
          forward: 6,
          up: 1.8,
          char: 0.94,
          finish: 'seared',
          burst: 0.59,
          burstDelay: 0.41,
        })
      case 'archive':
        return plan('icefall', {
          clip: 'dieFall',
          hold: 0.3,
          frost: 1,
          finish: 'ice',
          burst: 1,
          burstDelay: 0.38,
          forward: 1.35,
          up: 1.3,
        })
      case 'knock':
        return plan('last guest', {
          clip: 'dieSpin',
          hold: 0.57,
          spin: -3.8,
          forward: 2.1,
          finish: 'clean',
          slice: { x: 0.16, y: 0.87, z: -0.46, height: 0.54, delay: 0.19, part: 2.4 },
        })
    }
  }
  const neck = span(0.06, 0.2)
  const upperArm = span(0.05, 0.2),
    foreArm = span(0.27, 0.44)
  const thigh = span(0.07, 0.2),
    shin = span(0.27, 0.42)

  // Forces that ignore the weapon in hand.
  if (e.source === 'rockfall') return plan('chalk fall', { crush: 1, forward: 0.45, up: 0, slide: 0.42 })
  if (e.source === 'timber') return plan('timber', { crush: 1, forward: 0.8, up: 0, slide: 0.8 })
  if (e.source === 'shatter') return plan('shatter', { burst: 1, finish: 'ice', frost: 1, forward: 3.4, up: 1.6 })
  // The land's own kills. The teeth hold what lands on them: it hangs, twitches and goes still.
  if (e.source === 'teeth')
    return pick(
      () => plan('impaled', { clip: 'dieBack', hold: 1.2, rattle: 0.7, forward: 0.3, up: 0, slide: 0.9 }),
      () => plan('run through', { clip: 'stagger', hold: 1.3, rattle: 0.5, forward: 0.1, up: 0, slide: 0.9 }),
      () =>
        plan('torn on the teeth', {
          cuts: [cut(arm, foreArm, 0.1), cut(leg, shin, 0.16)],
          clip: 'dieKnees',
          hold: 0.8,
          forward: 0.4,
          up: 0.3,
          slide: 0.8,
        }),
    )()
  if (e.source === 'bloom') {
    const iced = e.element === 'ice'
    const over = iced ? { frost: 0.9, finish: 'ice' as const } : { char: 1, finish: 'seared' as const }
    return pick(
      () => plan('bloom burst', { ...over, burst: 1, forward: 6.2, up: 4.6 }),
      () => plan('thrown by the bloom', { ...over, forward: 9, up: 5.4, tumble: span(5, 9) * lean }),
      () =>
        plan('bloom torn', {
          ...over,
          cuts: [cut(leg, thigh), cut(arm, upperArm, 0.03)],
          forward: 6.8,
          up: 4,
          spin: 8 * lean,
        }),
      () =>
        iced ? frozen() : plan('lit by the bloom', { ...over, clip: 'stagger', hold: 0.95, forward: 2.4, up: 0.2 }),
    )()
  }
  if (e.source === 'stone') return electrocuted()
  if (e.source === 'round-arc')
    return plan('conducted', { shock: span(.53, .84), stand: span(.21, .46), char: .24, forward: span(.5, 1.1), spin: lean * .43 })
  // An open wound finishes what the blow began: no force, only legs that give way.
  if (e.source === 'bleed')
    return pick(
      () => plan('bled out', { clip: 'dieKnees', hold: 0.9, forward: 0.4, up: 0 }),
      () => plan('last steps', { clip: 'stagger', hold: 0.95, forward: 0.9, up: 0 }),
      () => plan('folded', { clip: 'dieFall', hold: 1, forward: 0.3, up: 0 }),
    )()
  // The ten relics have their own release instead of inheriting the sidearm
  // Liv happened to have out at the time. The same applies to the older trials.
  const variant = responseIndex(e)
  const hit = impactTransfer(e)
  const fall = (['dieBack','stagger','dieKnees','dieSlip','dieFall'] as const)[variant]!
  // A low edge takes the supporting joint where it actually hit. Keep the
  // other foot planted for the first transfer. Bosses resolve above.
  if (e.edge && (zone === 'leg' || zone === 'arm')) {
    const site = Math.max(.085, Math.min(.72, (e.limbPoint ?? .5) * .77))
    const lower = zone === 'leg'
    const saw = e.edge === 'saw' || e.edge === 'hook'
    const force = e.edge === 'ring' ? 1 : saw ? 1.24 : 1.08
    const name = lower ? ['heel check','knee buckle','support lost','pivot fall','last step'][variant] : 'blade recoil'
    return plan(name, {
      clip: fall, hold: lower ? [.24, .38, .48, .3, .52][variant] : .33,
      cuts: [cut(lower ? leg : arm, site)], finish: e.element === 'fire' ? 'seared' : e.element === 'ice' ? 'ice' : saw ? 'torn' : 'clean',
      forward: (lower ? [2.4,.74,1.3,1.68,.56][variant] : 1.6) * force,
      spin: lean * (lower ? [.6,-1.13,.25,3.8,-.4][variant] : 2.1),
      slide: lower ? [.46,.08,.23,.35,.1][variant] : .18,
      up: lower ? .14 : .45, shock: e.element === 'electric' ? .71 : 0,
      frost: e.element === 'ice' ? .68 : 0, char: e.element === 'fire' ? .78 : 0,
    })
  }
  switch (e.powerId) {
    case 'twinfall':
    case 'meteor': {
      const centre = 1 - Math.min(1, Math.max(0, e.blastRadiusFraction ?? .27))
      const crushed = zone === 'arm' ? arm : zone === 'leg' ? leg : zone === 'head' ? LIMB.head : LIMB.torso
      const at = zone === 'head' ? neck : zone === 'core' ? .34 + .14 * (e.limbPoint ?? .5)
        : Math.max(.08, Math.min(.57, (e.limbPoint ?? .46) * .59))
      // At the rim a shockwave knocks a foot out rather than flattening
      // the entire actor. At the centre the upper piece takes the load.
      const cuts = [cut(crushed,at,.01)]
      if (variant === 2 && centre > .38 && (zone === 'leg' || zone === 'arm') && at < .34)
        cuts.unshift(cut(crushed,.61))
      if (variant === 4 && centre > .65 && zone === 'core') cuts.unshift(cut(arm, upperArm))
      const names = ['meteor crater','meteor half','meteor crush','meteor recoil','meteor incline']
      return plan(names[variant]!, {
        cuts, compact:{limb:crushed, ratio:.89 - .46*centre - .072*variant},
        char:.31+.66*centre, finish:centre > .46 ? 'seared' : 'torn',
        forward:[2.15,5.2,.6,3.8,1.3][variant]! * (1.24 - .51*centre),
        up:[.76,1.7,0,2.1,.38][variant]! * (.52 + .56*centre),
        slide:[.61,.39,.83,.31,.2][variant]!, spin:lean*hit.turn*4.8, tumble:hit.pitch*2.7,
      })
    }
    case 'razorwing':
      return plan('twin incisions', {cuts:[cut(arm,.29+variant*.057)], spin:3.3*lean, forward:2.9, finish:'clean'})
    case 'bloodmill':
      return plan('wheel shear', {slice:{x:.16,y:1,z:lean*(.14+.52*hit.turn),height:.42+.04*variant,delay:hit.delay,part:2.3}, spin:lean*4.6,forward:3.2,finish:'clean'})
    case 'soulfang': case 'redtithe':
      return plan(e.powerId === 'soulfang' ? 'fang pull' : 'tithe', {clip:fall, hold:.32+hit.delay, rattle:.48, forward:e.powerId === 'soulfang' ? -1.68 : -.53,up:.12+hit.lift*.34})
    case 'tidefork': case 'floodgate':
      return plan(e.powerId === 'tidefork' ? 'riptide' : 'undertow', {slide:.12, forward:e.powerId === 'tidefork' ? 4.1 : 7.3, up:1.75*hit.lift, spin:2.3*lean, tumble:hit.pitch*3})
    case 'cindercoil': case 'emberkite': case 'firefault':
      return plan('ember eddy', {char:1, finish:'seared', forward:e.powerId === 'firefault' ? 5.2 : 2.4, up:2.1*hit.lift, spin:(e.powerId === 'cindercoil' ? 6.4 : 3.2)*lean})
    case 'voidloom': case 'nightveil': case 'gravechoir':
      return plan('shadow snare', {clip:fall, hold:.38+hit.delay, forward:e.powerId === 'voidloom' ? -2.7 : .68, char:.65, up:hit.lift*.72, spin:lean*3.1*hit.turn, crush:e.powerId === 'nightveil' ? .56 : 0})
    case 'blightpool': case 'thornshot': case 'briarwell':
      return plan('last spasm', {venom:1,clip:fall, hold:.54+hit.delay, rattle:.73, forward:.65,up:0})
    case 'hailwheel': case 'glacialrift':
      return plan('fracture front', {frost:1,finish:'ice',brittle:true, burst:.67, burstDelay:.17+hit.delay,forward:2.65,up:1.4*hit.lift})
    case 'voltlance': case 'thunderhead':
      return plan('voltaic recoil', {shock:1.1,char:.68,clip:fall,hold:.28+hit.delay,forward:1.73,up:hit.lift,finish:'seared'})
    case 'knifeflight':
      if (variant%2) return plan('thrown off balance', {clip:'dieSpin',hold:.26+hit.delay,forward:2.1,spin:lean*4.6,slide:.41})
      return plan('steel flick', {clip:'dieKnees',forward:2.8,hold:.21+hit.delay,spin:lean*(1.9+hit.turn)})
    case 'stormlash':
      if (variant%2) return plan('arc lock', {shock:1.04,char:.42,clip:'dieKnees',rattle:.71,hold:.42+hit.delay,up:0})
      return plan('lash recoil', {shock:.84,clip:fall,char:.36,hold:.23+hit.delay,spin:5.2*lean,up:.68*hit.lift})
    case 'fusepot':
      if (variant%2) return plan('powder tumble', {char:.52,up:2.3*hit.lift,tumble:hit.pitch*5.2,forward:6.7,slide:.62})
      return plan('powder blast', {char:.7,finish:'seared',up:4.7*hit.lift,tumble:hit.pitch*4.2,forward:7.7,burst:.63})
    case 'skyaxe':
      if (variant%2) return plan('axe shear', {slice:{x:.47,y:1,z:.37*lean,height:.54,delay:hit.delay,part:2.1},finish:'clean',tumble:hit.pitch*2,forward:1.8})
      return plan('axe cleft', {slice:{x:1,y:.3*lean,z:.16,height:.63,delay:hit.delay,part:2.4},finish:'clean',spin:lean*2,forward:3})
    case 'stormheron':
      return pick(
        () => plan('wings of light', {shock:.88,clip:'dieSpin',spin:lean*5.2,up:.55,forward:2.86}),
        () => plan('diving shock', {shock:.67,char:.31,clip:'dieKnees',hold:.36,rattle:.64,forward:.66}),
        () => plan('cloud heel', {shock:.79,clip:fall,spin:lean*1.6,up:.36,forward:1.97,rattle:.54}),
        () => plan('storm bank', {shock:.75,clip:'dieSlip',hold:.27,slide:.65,forward:3.87}),
        () => plan('thunderclap', {shock:.93,clip:'stagger',stand:.14,hold:.31,forward:.58,rattle:.81})
      )()
    case 'saltspire':
      return pick(
        () => plan('salt spring', {clip:'dieBack',up:1.73,forward:1.76,tumble:-3.24}),
        () => plan('halite fault', {clip:'dieSpin',up:1.44,spin:4.63*lean,forward:1.28}),
        () => plan('salt clasp', {clip:'dieKnees',hold:.61,crush:.23,up:.27,forward:.27}),
        () => plan('leg spike', {clip:'dieSlip',slide:.34,up:1.24,forward:-1.73,tumble:.75}),
        () => plan('brine crest', {clip:fall,up:1.31,spin:-2.53*lean,forward:1.12})
      )()
    case 'ghostbow':
      if (variant%2) return plan('pinned by the shaft', {clip:'dieKnees',hold:.45+hit.delay,forward:1.7,rattle:.48,up:.04})
      return plan('spectral shaft', {clip:'dieBack',hold:.2+hit.delay,forward:5.2,spin:lean*hit.turn,up:.32})
    case 'ramshead':
      if (variant%2) return plan('ram skid', {clip:'dieBack',up:1.11,forward:10.1,slide:.72,crush:.35})
      return plan('horn toss', {up:3.2*hit.lift,forward:9.4,tumble:hit.pitch*4.3,slide:.4,crush:.42})
    case 'glassharp':
      if (variant%2) return plan('silent chord', {frost:.8,clip:'dieKnees',finish:'ice',stand:.43,char:0,forward:.52})
      return plan('crystal chord', {frost:.9,brittle:true,finish:'ice',hold:.27+hit.delay,forward:1.75,burst:.54})
    case 'stonehail':
      if (variant%2) return plan('glancing rock', {crush:.45,clip:fall,up:.32,forward:2.9,tumble:hit.pitch*2.7})
      return plan('stone press', {clip:'dieKnees',up:0,crush:.94,hold:.14+hit.delay,forward:1.7,spin:lean*1.6})
    case 'dustdevil':
      if (variant%2) return plan('wind shear', {clip:'dieSpin',up:1.1*hit.lift,forward:3.1,spin:lean*7.8,slide:.51})
      return plan('dust spiral', {up:3.2*hit.lift,spin:lean*(6+hit.turn*2),forward:-1.6,tumble:hit.pitch*1.7})
    case 'waspnest':
      if (variant%2) return plan('venom spiral', {clip:'stagger',hold:.42+hit.delay,venom:.82,rattle:.4,spin:lean*4.1})
      return plan('swarm fever', {clip:fall,venom:1,hold:.59+hit.delay,rattle:.89,up:0,forward:.83})
    case 'sunwheel':
      return pick(
        () => plan('scored across the ribs', { slice:{x:.08,y:1,z:.13*lean,height:.5,delay:.04,part:2.1}, finish:'clean', spin:4*lean }),
        () => plan('caught on the rim', { cuts:[cut(arm,foreArm)], spin:8*lean, finish:'clean', forward:3 }),
        () => plan('turned by the disc', { clip:'dieSpin', hold:.38, spin:5*lean, slide:.36 }),
      )()
    case 'bonefan':
      return pick(
        () => plan('quilled', { clip:'dieBack', hold:.34, rattle:.61, forward:4.7 }),
        () => plan('buckled by ivory', { clip:'dieKnees', hold:.46, rattle:.38, forward:1.9, up:.3 }),
      )()
    case 'frostchain':
      return pick(
        () => plan('reeled in', { frost:.82, forward:-3.3, up:.41, tumble:-2.1, finish:'ice' }),
        () => plan('icebound shoulder', { cuts:[cut(arm,upperArm,.12)], frost:1, brittle:true, forward:-1.9, spin:4*lean, finish:'ice' }),
      )()
    case 'scarab':
      return pick(
        () => plan('venom bite', { clip:'stagger', hold:.72, venom:.91, rattle:.41, forward:.62, up:0 }),
        () => plan('hive sting', { clip:'dieKnees', hold:.57, venom:.84, spin:2*lean, forward:1.2 }),
      )()
    case 'prismray':
      return pick(
        () => plan('violet arc', { shock:.8, char:.43, stand:.36, forward:2.6, finish:'seared' }),
        () => plan('through the lens', { shock:.48, char:.37, forward:5.7, tumble:-2.4, up:.9, finish:'seared' }),
      )()
    case 'bramble':
      return pick(
        () => plan('thorn snare', { clip:'dieKnees', hold:.49, forward:.1, up:0, slide:1 }),
        () => plan('caught at the ankle', { cuts:[cut(leg,shin,.21)], stand:.22, forward:.46, spin:2.8*lean }),
      )()
    case 'geyser':
      return pick(
        () => plan('pressure vent', { char:.62, up:6.8, forward:1.36, tumble:5*lean, finish:'seared' }),
        () => plan('steam spiral', { char:.45, up:5.8, forward:2.7, spin:8*lean, finish:'seared' }),
      )()
    case 'sundial':
      return pick(
        () => plan('solar trace', { char:1, stand:.24, spin:4*lean, forward:2.1, finish:'seared' }),
        () => plan('sunstruck', { clip:'dieSpin', hold:.58, char:.77, forward:1.3, finish:'seared' }),
      )()
    case 'mire':
      return pick(
        () => plan('mired', { venom:.81, clip:'dieSlip', hold:.66, forward:.35, up:0, slide:.91 }),
        () => plan('bog sickness', { venom:1, clip:'dieFall', hold:.81, rattle:.47, forward:.14, up:0 }),
      )()
    case 'avalanche':
      return pick(
        () => plan('cracked under ice', { frost:1, crush:.78, burst:.61, up:.16, forward:3.3, finish:'ice' }),
        () => plan('rolling glacier', { frost:.91, brittle:true, forward:8.1, up:2, tumble:6*lean, finish:'ice' }),
      )()
    case 'scythe':
      // One level stroke through whatever stands in the way.
      return pick(
        () =>
          plan('reaped at the waist', {
            cuts: [cut(LIMB.torso, span(0.12, 0.3))],
            stand: 0.1,
            finish: 'clean',
            forward: 3.4,
            up: 1.5,
            spin: 7 * lean,
          }),
        () =>
          plan('legs harvested', {
            cuts: [cut(leg, thigh), cut(otherLeg, thigh, 0.03)],
            finish: 'clean',
            forward: 1.6,
            up: 1.9,
            tumble: 2.6 * lean,
          }),
        () =>
          plan('head off the stalk', {
            cuts: [cut(LIMB.head, neck)],
            stand: 0.5,
            finish: 'clean',
            forward: 0.7,
            up: 0,
            tumble: 1.3,
          }),
        () =>
          plan('cut to the hip', {
            slice: { x: 0, y: 0.8, z: 0.6 * lean, height: span(0.48, 0.62), delay: 0.06, part: 2.4 },
            stand: 0.14,
            finish: 'clean',
            forward: 1.8,
            up: 0.7,
          }),
        () => plan('swept off its feet', { forward: 6.4, up: 2.1, spin: 8 * lean, slide: 0.16, finish: 'clean' }),
      )()
    case 'blades':
      return pick(
        () =>
          plan('arm by arm', {
            cuts: [cut(arm, upperArm), cut(otherArm, foreArm, 0.12)],
            finish: 'clean',
            forward: 1.4,
            up: 0.8,
            spin: 6 * lean,
          }),
        () =>
          plan('shredded', {
            cuts: [cut(arm, foreArm), cut(leg, shin, 0.06), cut(LIMB.head, neck, 0.13)],
            rattle: 0.8,
            finish: 'clean',
            forward: 2,
            up: 1.4,
            spin: 9 * lean,
          }),
        () =>
          plan('spun around', { clip: 'stagger', hold: 0.22, forward: 1.9, up: 0.6, spin: 11 * lean, finish: 'clean' }),
        () =>
          plan('neck opened', {
            cuts: [cut(LIMB.head, neck, 0.1)],
            stand: 0.32,
            finish: 'clean',
            forward: 0.9,
            up: 0.1,
          }),
      )()
    case 'ravens':
      return pick(
        () => plan('pecked blind', { clip: 'stagger', hold: 0.85, rattle: 0.6, forward: 0.7, up: 0 }),
        () =>
          plan('eyes first', { cuts: [cut(LIMB.head, neck, 0.34)], stand: 0.3, rattle: 0.5, forward: 0.6, up: 0.1 }),
        () => plan('borne down by wings', { clip: 'dieBack', hold: 0.32, forward: 2.8, up: 0.9 }),
        () => plan('torn at the shoulder', { cuts: [cut(arm, upperArm, 0.08)], forward: 1.8, up: 1, spin: 6 * lean }),
      )()
    case 'hands':
      // They do not throw anything. They pull.
      return pick(
        () => plan('dragged under', { crush: 0.9, clip: 'dieKnees', hold: 0.6, forward: 0.1, up: 0, slide: 0.95 }),
        () =>
          plan('held and pulled apart', {
            cuts: [cut(leg, thigh, 0.22), cut(arm, upperArm, 0.34)],
            stand: 0.34,
            rattle: 0.8,
            forward: 0.2,
            up: 0.1,
          }),
        () =>
          plan('legs kept by the grave', { cuts: [cut(leg, shin), cut(otherLeg, shin, 0.03)], forward: 0.7, up: 0.2 }),
        () => plan('choked', { stand: 0.8, rattle: 0.9, forward: 0.1, up: 0, tumble: 1.2, slide: 0.9 }),
      )()
    case 'hexes':
      return pick(
        () => plan('signed in fire', { char: 1, forward: 2.4, up: 6.4, tumble: span(4, 8) * lean, finish: 'seared' }),
        () =>
          plan('burst by the sign', {
            cuts: [cut(leg, thigh), cut(otherLeg, shin, 0.02)],
            char: 0.8,
            forward: 2.2,
            up: 4.6,
            tumble: -5,
            finish: 'seared',
          }),
        () => plan('branded', { clip: 'stagger', hold: 0.9, char: 1, forward: 1.2, up: 0, finish: 'seared' }),
        () => plan('gone in a flash', { burst: 0.9, char: 1, forward: 3, up: 4.4, finish: 'seared' }),
      )()
    case 'bell':
      // Nothing touches them. The sound goes through, and what is inside gives way.
      return pick(
        () => plan('struck by the toll', { forward: 7.6, up: 1.6, tumble: 3 * lean, slide: 0.18 }),
        () => plan('bones rung loose', { shock: 0.3, stand: 0.36, burst: 0.8, burstDelay: 0.38, forward: 2, up: 1.4 }),
        () => plan('deafened', { clip: 'dieKnees', hold: 0.9, rattle: 0.7, forward: 0.5, up: 0 }),
        () => plan('swept by the sound', { forward: 6.2, up: 0.7, spin: 7 * lean, slide: 0.1 }),
      )()
    case 'waterfall':
      return plan('washed away', { forward: 7.4, up: 0.9, spin: span(2, 5) * lean, slide: 0.05 })
    case 'rift':
      return pick(
        () => plan('imploded', { implode: 1, burst: 1, burstDelay: 0.46, forward: -1.2, up: 1.8, spin: 7 * lean }),
        () =>
          plan('rift torn', {
            implode: 0.45,
            cuts: [cut(arm, upperArm, 0.24), cut(otherLeg, thigh, 0.34)],
            forward: -3.4,
            up: 3,
            spin: 9 * lean,
          }),
      )()
    case 'nova':
      return pick(
        () => plan('nova thrown', { forward: 9.5, up: 3.2, tumble: 6 * lean, char: 0.35 }),
        () => plan('nova torn', { cuts: [cut(arm, upperArm), cut(leg, shin)], forward: 8.4, up: 3.6, spin: 6 * lean }),
        () => plan('nova burst', { burst: 0.9, forward: 7, up: 3.2 }),
      )()
    case 'quake':
      return pick(
        () => plan('thrown by the fault', { forward: 2.2, up: 7.2, tumble: span(5, 9) * lean, spin: 2 }),
        () => plan('hammered flat', { crush: 1, forward: 0.4, up: 0 }),
        () =>
          plan('legs shattered', {
            cuts: [cut(leg, shin), cut(otherLeg, thigh, 0.04)],
            forward: 1.4,
            up: 2.6,
            tumble: -4,
          }),
        () => plan('broken by the fault', { burst: 0.75, forward: 2.6, up: 5.2 }),
        () => plan('swallowed', { stand: 0.1, crush: 0.6, clip: 'dieKnees', hold: 0.35, forward: 0.2, up: 0 }),
      )()
    case 'pyre':
      return pick(
        () => plan('walking pyre', { clip: 'stagger', hold: 1.05, char: 1, forward: 1.8, up: 0.1, finish: 'seared' }),
        () =>
          plan('burned to the knees', { clip: 'dieKnees', hold: 1.1, char: 1, forward: 0.4, up: 0, finish: 'seared' }),
        () =>
          plan('cinder limbs', {
            cuts: [cut(arm, foreArm, 0.3), cut(leg, shin, 0.44)],
            stand: 0.26,
            char: 1,
            forward: 1.2,
            up: 0.5,
            finish: 'seared',
          }),
        () => plan('thrown burning', { char: 0.8, forward: 4.8, up: 3.4, tumble: 5 * lean, finish: 'seared' }),
        () =>
          plan('ash', { stand: 0.5, burst: 0.85, burstDelay: 0.62, char: 1, forward: 0.8, up: 0.9, finish: 'seared' }),
      )()
    case 'orbit':
      return pick(
        frozen,
        frozen,
        () => plan('struck by a moon', { frost: 0.7, forward: 6.2, up: 2.4, spin: 9 * lean, finish: 'ice' }),
        () =>
          plan('halved by a moon', {
            frost: 0.9,
            cuts: [cut(LIMB.torso, span(0.2, 0.5))],
            brittle: true,
            forward: 3.6,
            up: 1.5,
            spin: 6 * lean,
            finish: 'ice',
          }),
      )()
    case 'aura':
      return plan('repelled', { clip: 'dieBack', hold: 0.34, forward: 3.6, up: 0.5, char: 0.2 })
    case 'lightning':
    case 'shock':
      return electrocuted()
  }
  if (e.source === 'level' || e.source === 'counter')
    return plan('blown back', { forward: 9.2, up: 2.9, tumble: span(-4, 5), spin: span(1, 4) * lean })
  if (e.source === 'pet') {
    if (e.element === 'electric') return electrocuted()
    if (e.element === 'ice') return frozen()
    // Jaws and talons pull it off its feet.
    const char = e.element === 'fire' ? 0.55 : 0
    return pick(
      () => plan('dragged down', { forward: -1.6, up: 0.5, spin: span(2, 5) * lean, char }),
      () => plan('bowled over', { forward: 5.4, up: 1.7, tumble: span(-3, 4), spin: span(1, 4) * lean, char }),
    )()
  }

  function electrocuted() {
    return pick(
      () => plan('electrocuted', { shock: span(0.7, 1.05), stand: 0.6, char: 0.55, forward: 0.8, up: 0.1 }),
      () =>
        plan('arc burst', {
          shock: 0.55,
          stand: 0.42,
          char: 0.8,
          cuts: [cut(pick(arm, otherArm), foreArm, 0.42), cut(LIMB.head, neck, 0.46)],
          finish: 'seared',
          forward: 1.4,
          up: 1.2,
        }),
      () =>
        plan('convulsion', { shock: 1.2, clip: 'dieKnees', hold: 0.7, char: 0.5, forward: 0.6, up: 0, rattle: 0.6 }),
      // Every muscle locks: it stands, smokes and topples like a post.
      () => plan('locked stiff', { shock: 1.1, stand: 0.95, char: 0.7, forward: 1.1, up: 0, tumble: 1.6 }),
      () =>
        plan('split by lightning', {
          shock: 0.8,
          stand: 0.26,
          char: 0.75,
          cuts: [cut(arm, 0.05, 0.26), cut(leg, thigh, 0.3)],
          finish: 'seared',
          forward: 2.6,
          up: 1.6,
          spin: 3 * lean,
        }),
      () => plan('grounded', { shock: 0.35, char: 0.9, forward: 5.4, up: 2.4, tumble: 4 * lean }),
    )()
  }
  function frozen() {
    // A fan of ice shards cuts before the cold has time to set.
    if (e.weapon === 'shard' && !e.powerId && r() < 0.6)
      return pick(
        () =>
          plan('riddled with ice', {
            frost: 0.75,
            clip: 'stagger',
            hold: 0.45,
            rattle: 0.8,
            brittle: true,
            finish: 'ice',
            forward: 2.6,
            up: 0.3,
          }),
        () =>
          plan('shredded by hail', {
            frost: 0.8,
            cuts: [cut(arm, foreArm), cut(otherArm, upperArm, 0.05), cut(leg, shin, 0.1)],
            brittle: true,
            finish: 'ice',
            forward: 3.4,
            up: 1.1,
            spin: 3 * lean,
          }),
        () =>
          plan('nailed by splinters', {
            frost: 0.9,
            stand: 0.55,
            brittle: true,
            finish: 'ice',
            forward: 0.5,
            up: 0,
            tumble: -1.4,
          }),
        () =>
          plan('face full of ice', {
            frost: 0.85,
            stand: 0.12,
            cuts: [cut(LIMB.head, neck, 0.12)],
            brittle: true,
            finish: 'ice',
            forward: 2.2,
            up: 0.5,
          }),
      )()
    return pick(
      // Frozen through and struck at once: the top half slides off a standing pair of legs.
      () =>
        plan('sheared ice', {
          frost: 1,
          stand: 0.22,
          cuts: [cut(LIMB.torso, span(0.16, 0.34), 0.22)],
          brittle: true,
          finish: 'ice',
          forward: 2.4,
          up: 0.5,
          tumble: 2 * lean,
        }),
      () =>
        plan('frozen mid-step', {
          frost: 0.95,
          clip: 'dieKnees',
          hold: 0.55,
          brittle: true,
          finish: 'ice',
          forward: 1.6,
          up: 0.1,
        }),
      () =>
        plan('frozen solid', {
          frost: 1,
          stand: span(0.32, 0.5),
          burst: 1,
          burstDelay: 0.5,
          finish: 'ice',
          forward: 1.6,
          up: 0.8,
        }),
      () =>
        plan('ice statue', {
          frost: 1,
          brittle: true,
          finish: 'ice',
          stand: 0.24,
          forward: 1.1,
          up: 0,
          tumble: 1.6 * lean,
        }),
      () =>
        plan('ice snapped', {
          frost: 1,
          stand: 0.34,
          cuts: [cut(LIMB.torso, span(0.2, 0.5), 0.34)],
          brittle: true,
          finish: 'ice',
          forward: 1.7,
          up: 0.6,
        }),
      () =>
        plan('limbs of ice', {
          frost: 1,
          stand: 0.3,
          cuts: [cut(arm, upperArm, 0.18), cut(otherArm, foreArm, 0.27), cut(LIMB.head, neck, 0.4)],
          brittle: true,
          finish: 'ice',
          forward: 0.9,
          up: 0.3,
        }),
    )()
  }
  // Dedicated reactions belong to the impact. A later burn or toxin tick
  // still uses the quieter status collapse, and keeps its original owner.
  if (!e.powerId && (e.source === e.weapon || !e.source || e.source === 'flare-burst')) {
    if (e.weapon === 'arcfork') {
      const current = { shock: .95, char: .43, finish: 'seared' as const }
      return pick(
        () => plan('cell lock', {...current,clip:'stagger',stand:.25,hold:.28,rattle:.86,forward:.27}),
        () => plan('magnetic spasm', {...current,clip:'dieSpin',hold:.23,spin:3.64*lean,rattle:.53,forward:1.75}),
        () => plan('circuit break', {...current,clip:'dieBack',hold:.14,up:.87,tumble:-2.7,forward:2.86}),
        () => plan('twin spark', {...current,clip:'dieKnees',stand:.12,hold:.69,rattle:.7,forward:.36}),
        () => plan('ground return', {...current,clip:'dieSlip',hold:.34,rattle:.27,slide:.58,up:.16,forward:1.72}),
      )()
    }
    if (e.weapon === 'sunjaw') {
      const close = range <= 2.4 || (e.grouping ?? 0) >= 3
      const scorch = {char:close ? .83 : .45, finish:'seared' as const}
      return pick(
        () => plan('lion kick', {...scorch,clip:'dieBack',hold:.16,slide:.52,up:close ? .88 : .23,forward:close ? 7.1 : 2.4}),
        () => plan('hot shoulder', {...scorch,clip:'dieSpin',hold:.21,spin:lean*(close ? 5.2 : 2.4),forward:2.83,up:.48}),
        () => plan('molten hinge', {...scorch,clip:'dieKnees',hold:close ? .21 : .65,forward:1.06,up:.05,
          cuts:close && zone === 'arm' ? [cut(arm,.29,.034)] : []}),
        () => plan('sunfall', {...scorch,clip:'dieFall',hold:.28,forward:close ? 5.16 : 1.15,tumble:close ? -3.84 : -1.11,up:close ? 1.4 : .19}),
        () => plan('cinder skid', {...scorch,clip:'dieSlip',hold:.24,spin:lean*1.6,forward:close ? 6.2 : 1.8,up:.13,slide:.66}),
      )()
    }
    if (e.weapon === 'thornjack' && e.element === 'physical') {
      const torque = lean * (zone === 'arm' ? 1.32 : .89)
      return pick(
        () => plan('barbed twist', {clip:'dieSpin',hold:.27,spin:torque*4.4,forward:3.88,up:.56}),
        () => plan('shaft drag', {clip:'dieSlip',hold:.16,slide:.65,forward:6.11,up:.18,spin:torque*1.5}),
        () => plan('buckling pin', {clip:'dieKnees',hold:.57,forward:.93,up:.03,rattle:.25}),
        () => plan('cross pin', {clip:'dieBack',hold:.29,forward:4.97,up:.53,tumble:-2.4,spin:torque*1.6}),
        () => plan('pierced through', {clip:'dieFall',hold:.16,stand:.08,forward:3.35,up:.33,tumble:2.76}),
      )()
    }
    if (e.weapon === 'flaregun') {
      const burst = e.source === 'flare-burst'
      const burn = { char: burst ? .78 : 1, finish: 'seared' as const }
      return pick(
        () => plan('palm to the flare', {...burn, clip:'stagger', stand:.17, hold:.41, forward:.62, up:.09}),
        () => plan('cinder pirouette', {...burn, clip:'dieSpin', hold:.36, spin:3.47*lean, forward:1.55, up:.48}),
        () => plan('signal recoil', {...burn, clip:'dieBack', hold:.19, forward:burst ? 1.42 : 3.64, up:.67, tumble:-2.16}),
        () => plan('shadow in ash', {...burn, clip:'dieKnees', hold:.8, forward:.19, up:.03, rattle:.24}),
        () => plan('scorched heel', {...burn, clip:'dieSlip', hold:.32, slide:.29, forward:2.33, up:.22}),
      )()
    }
    if (e.weapon === 'needler') return pick(
      () => plan('adder seizure', {venom:1,clip:'stagger',stand:.13,hold:.56,forward:.4,rattle:.88}),
      () => plan('numbing limbs', {venom:1,clip:'dieKnees',hold:.77,forward:.14,up:.04}),
      () => plan('lost balance', {venom:.86,clip:'dieSlip',hold:.36,forward:-.73,up:.11,spin:-2.13*lean}),
      () => plan('bitter lurch', {venom:1,clip:'dieFall',hold:.37,forward:.96,up:.19,tumble:1.7}),
      () => plan('needle twist', {venom:.93,clip:'dieSpin',hold:.46,forward:.72,up:.13,spin:2.55*lean,rattle:.29}),
    )()
    if (e.weapon === 'slugger') {
      const ice = { frost:1, brittle:true, finish:'ice' as const }
      return pick(
        () => plan('shelf shear', {...ice,burst:.86,burstDelay:.13,up:.78,forward:4.71,tumble:3.27}),
        () => plan('glacial skid', {...ice,clip:'dieBack',slide:.4,hold:.15,forward:6.62,up:.31}),
        () => plan('locked on one knee', {...ice,clip:'dieKnees',hold:.61,burst:.52,burstDelay:.59,forward:.61}),
        () => plan('calving turn', {...ice,clip:'dieSpin',hold:.21,burst:.59,burstDelay:.31,spin:4.78*lean,forward:3.25}),
        () => plan('cold snap', {...ice,stand:.24,burst:1,burstDelay:.26,forward:1.91,up:.38}),
      )()
    }
  }
  if (e.weapon === 'frost' || (e.element === 'ice' && e.weapon !== 'katana')) return frozen()
  if (e.weapon === 'storm') return electrocuted()
  if (e.weapon === 'mortar' && !e.powerId && e.source !== 'pool')
    return pick(
      () => plan('shelled', { burst: 1, venom: 0.7, forward: 4.4, up: 5 }),
      () =>
        plan('blown off its legs', {
          cuts: [cut(leg, thigh), cut(otherLeg, shin, 0.02)],
          venom: 0.6,
          forward: 3.6,
          up: 4.4,
          tumble: -6,
        }),
      () => plan('tossed by the shell', { venom: 0.5, forward: 6.4, up: 6, tumble: 7 * lean, spin: 3 }),
      () =>
        plan('half in the bog', {
          cuts: [cut(LIMB.torso, span(0.14, 0.36))],
          venom: 0.9,
          forward: 3,
          up: 3.6,
          spin: 5 * lean,
        }),
    )()
  if (e.source === 'nails' || (e.weapon === 'nailer' && !e.powerId && e.element === 'physical'))
    return e.source === 'nails'
      ? pick(
          () =>
            plan('ripped open', {
              cuts: [cut(arm, upperArm), cut(otherArm, foreArm, 0.03)],
              burst: 0.35,
              forward: 2,
              up: 2.2,
              spin: 9 * lean,
            }),
          () => plan('nails out, body down', { stand: 0.2, burst: 0.6, burstDelay: 0.2, forward: 0.8, up: 1.2 }),
          () => plan('unmade', { burst: 1, forward: 2.4, up: 3.2 }),
        )()
      : pick(
          () => plan('nailed where it stands', { stand: 0.95, rattle: 0.3, forward: 0.2, up: 0, tumble: 1 }),
          () => plan('crucified', { clip: 'dieBack', hold: 0.7, rattle: 0.5, forward: 1.6, up: 0.1 }),
          () => plan('pinned by the knee', { clip: 'dieKnees', hold: 0.9, forward: 0.4, up: 0 }),
          zone === 'head'
            ? () => plan('one through the eye', { stand: 0.42, forward: 0.5, up: 0, tumble: -1.6 })
            : () => plan('stitched shut', { clip: 'stagger', hold: 0.6, rattle: 0.8, forward: 1.4, up: 0.2 }),
        )()
  if (e.weapon === 'lantern' && !e.powerId && e.element !== 'poison')
    return pick(
      // The body is left, the rest goes with the light.
      () => plan('soul taken', { clip: 'dieKnees', hold: 1.05, frost: 0.35, forward: 0.2, up: 0 }),
      () => plan('hollowed', { stand: 0.55, frost: 0.45, forward: 0.4, up: 0, tumble: 1.3, slide: 0.7 }),
      () => plan('lifted out of itself', { frost: 0.3, forward: 0.8, up: 5.4, spin: 5 * lean }),
      () => plan('drawn after the light', { clip: 'stagger', hold: 0.9, frost: 0.3, forward: 2.6, up: 0.1 }),
      () => plan('gone cold', { frost: 0.8, brittle: true, finish: 'ice', stand: 0.4, forward: 0.8, up: 0.2 }),
    )()
  if (e.element === 'poison')
    return pick(
      // The venom reaches the nerves: it jerks where it stands, then folds.
      () => plan('seized up', { venom: 1, stand: 0.62, rattle: 0.7, forward: 0.3, up: 0, tumble: 1.2 }),
      () =>
        plan('throat dissolved', {
          venom: 1,
          clip: 'dieKnees',
          hold: 0.75,
          cuts: [cut(LIMB.head, neck, 0.8)],
          forward: 0.3,
          up: 0.1,
        }),
      () => plan('poisoned stagger', { venom: 0.9, clip: 'stagger', hold: 1, forward: 1.1, up: 0 }),
      () => plan('withered', { venom: 1, clip: 'dieKnees', hold: 1, forward: 0.4, up: 0 }),
      () =>
        plan('rotted apart', {
          venom: 1,
          stand: 0.3,
          cuts: [cut(arm, foreArm, 0.35), cut(leg, shin, 0.5)],
          forward: 0.5,
          up: 0,
        }),
      () => plan('retching', { venom: 1, clip: 'dieFall', hold: 1.1, forward: 0.3, up: 0 }),
    )()

  switch (e.weapon) {
    case 'flame':
      return pick(
        () => plan('running torch', { clip: 'stagger', hold: 1.15, char: 1, forward: 2.4, up: 0, finish: 'seared' }),
        () =>
          plan('burned to its knees', { clip: 'dieKnees', hold: 1.1, char: 1, forward: 0.4, up: 0, finish: 'seared' }),
        () =>
          plan('curled up', {
            clip: 'dieFall',
            hold: 1.1,
            char: 1,
            implode: 0.25,
            forward: 0.5,
            up: 0,
            finish: 'seared',
          }),
        () =>
          plan('burned through', {
            cuts: [cut(arm, foreArm, 0.4), cut(otherArm, upperArm, 0.58)],
            stand: 0.3,
            clip: 'stagger',
            hold: 0.7,
            char: 1,
            forward: 1,
            up: 0,
            finish: 'seared',
          }),
        () =>
          plan('burned to ash', {
            stand: 0.55,
            burst: 0.9,
            burstDelay: 0.66,
            char: 1,
            forward: 0.5,
            up: 0.7,
            finish: 'seared',
          }),
      )()
    // Four kilos of hot iron at the end of a chain.
    case 'censer':
      return pick(
        () => plan('stove in', { forward: 7.4, up: 1.8, spin: 8 * lean, char: 0.3 }),
        () =>
          plan('swung off its feet', {
            forward: 5.6,
            up: 3.4,
            tumble: 7 * lean,
            spin: 4 * lean,
            char: 0.35,
            slide: 0.2,
          }),
        zone === 'head'
          ? () =>
              plan('skull taken by the chain', {
                cuts: [cut(LIMB.head, neck)],
                stand: 0.34,
                forward: 1.2,
                up: 0.2,
                char: 0.3,
              })
          : () =>
              plan('arm gone with the globe', {
                cuts: [cut(arm, upperArm)],
                forward: 4.4,
                up: 1.4,
                spin: 9 * lean,
                char: 0.3,
              }),
        e.source === 'launch'
          ? () => plan('hammered into the ground', { crush: 1, char: 0.5, forward: 0.4, up: 0 })
          : () =>
              plan('ribs through the back', {
                cuts: [cut(LIMB.torso, span(0.2, 0.42))],
                forward: 5,
                up: 1.9,
                spin: 5 * lean,
              }),
        () => plan('set alight and thrown', { char: 0.9, forward: 6.6, up: 2.6, tumble: 4 * lean, finish: 'seared' }),
      )()
    // One heavy bolt, straight through. It carries the body or nails it where it stands.
    case 'sunspike':
      return pick(
        () => plan('braced on the spear', { stand: 0.36, rattle: 0.29, forward: 2.1, up: 0.48, char: 0.38 }),
        () => plan('sunward', { forward: 6.4, up: 2.8, tumble: -4.7, spin: 2.6 * lean, char: 0.6 }),
      )()
    case 'longbow':
      return pick(
        () => plan('pinned stride', { clip:'dieKnees', hold: .43, forward: 1.42, up: .11, spin: 1.6*lean }),
        () => plan('off balance', { clip:'dieSpin', hold:.26, forward: 2.2, up:.55, spin:-3.7*lean }),
        () => plan('stopped short', {stand:.18, forward:.62, tumble:-3.3, up:.23}),
      )()
    case 'crossbow':
      return pick(
        () => plan('quarrel carried', {clip:'dieBack',hold:.19,forward:5.7,up:.64,tumble:2.6}),
        () => plan('skidding heels', {forward:6.1,slide:.23,up:.34,spin:3.3*lean}),
        () => plan('pinned to earth', {clip:'dieKnees',hold:.66,forward:.25,up:.17,spin:1.4*lean}),
      )()
    case 'revolver':
      return pick(
        () => plan('hammered backward', {clip:'dieBack',hold:.21,forward:3.4,up:.49,spin:2.7*lean}),
        () => plan('lost footing', {clip:'dieFall',hold:.43,forward:1.6,tumble:-2.2,up:.21}),
        () => plan('side stumble', {forward:2.4,up:.48,spin:-5.2*lean}),
      )()
    case 'repeater':
      return pick(
        () => plan('double tap', {stand:.14,rattle:.21,forward:2.9,up:.34,tumble:-1.6}),
        () => plan('lowered shoulder', {clip:'dieSpin',hold:.26,forward:2.6,up:.48,spin:3.8*lean}),
        () => plan('sudden halt', {clip:'dieKnees',hold:.55,forward:.45,up:.29}),
      )()
    case 'sawthorn': {
      const cuts = zone === 'arm' ? [cut(arm, foreArm)] : zone === 'leg' ? [cut(leg, shin)] : []
      return pick(
        () => plan('hooked and turned', {clip:'dieSpin',hold:.22,forward:2.6,up:.42,spin:5.7*lean,cuts}),
        () => plan('briar stumble', {clip:'dieSlip',hold:.34,forward:2.1,up:.32,tumble:-2.7,cuts}),
        () => plan('torn stride', {clip:'dieKnees',hold:.49,forward:1.04,up:.12,spin:-2.1*lean}),
      )()
    }
    case 'veindrinker':
      return pick(
        () => plan('pulse fades', {clip:'dieKnees',hold:.72,forward:.41,up:.12,rattle:.17}),
        () => plan('drained', {clip:'dieFall',hold:.55,forward:1.17,up:.18,spin:1.41*lean}),
        () => plan('last heartbeat', {stand:.21,rattle:.16,forward:1.89,up:.24,spin:-2.16*lean}),
      )()
    case 'tidecoil':
      return pick(
        () => plan('undertow', {clip:'dieSlip',hold:.21,forward:4.7,up:.62,slide:.58,spin:1.8*lean}),
        () => plan('over the crest', {clip:'dieBack',hold:.25,forward:4.25,up:1.05,slide:.41,tumble:-2.53}),
        () => plan('side wash', {clip:'dieSpin',hold:.34,forward:3.74,up:.38,spin:-3.24*lean,slide:.32}),
      )()
    case 'wraithbell':
      return pick(
        () => plan('weight of the bell', {clip:'dieKnees',hold:.87,forward:.22,up:.05,spin:.96*lean}),
        () => plan('echoing collapse', {stand:.44,rattle:.28,forward:.73,up:.11,tumble:-1.47}),
        () => plan('after the toll', {clip:'dieFall',hold:.66,forward:.39,up:.07,spin:1.95*lean}),
      )()
    case 'cindermaw':
      return range > 4
        ? pick(
            () => plan('stray ember', {clip:'dieKnees',hold:.49,forward:1.56,up:.19,char:.65}),
            () => plan('scorched shoulder', {clip:'dieSpin',hold:.33,forward:2.67,up:.41,spin:3.82*lean,char:.5}),
          )()
        : pick(
            () => plan('furnace kick', {clip:'dieBack',hold:.14,forward:6.93,up:1.57,tumble:-3.9,char:.91,slide:.42}),
            () => plan('dragon recoil', {forward:6.2,up:1.76,spin:-4.68*lean,tumble:-2.89,char:.89}),
          )()
    case 'saltshot':
      return range > 4
        ? pick(
            () => plan('scraped shoulder', {clip:'dieSpin',hold:.29,forward:2.6,spin:3.64*lean}),
            () => plan('salt stumble', {clip:'dieKnees',hold:.39,forward:1.75,up:.19,spin:1.47*lean}),
          )()
        : pick(
            () => plan('salt recoil', {clip:'dieBack',hold:.17,forward:7.8,up:1.63,tumble:-4.8,slide:.41}),
            () => plan('swept away', {forward:6.4,spin:5.4*lean,up:1.98,cuts:zone==='arm'?[cut(arm,upperArm)]:zone==='leg'?[cut(leg,shin)]:[]}),
          )()
    case 'keelbolt':
      return pick(
        () => plan('iron keel', {clip:'dieBack',hold:.2,forward:7.6,up:1.26,tumble:-2.06,spin:.85*lean}),
        () => plan('through the ribs', {clip:'dieSpin',hold:.32,forward:4.7,up:.83,spin:4.7*lean}),
      )()
    case 'blunderbuss':
      if (range > 4.5) return pick(
        () => plan('caught on one heel', {clip:'dieSlip',hold:.37,forward:3.5,up:.34,tumble:-2.1,slide:.58}),
        () => plan('turned by the spread', {clip:'dieSpin',hold:.32,forward:3.1,up:.38,spin:3.8*lean}),
        () => plan('shoulder sinks', {clip:'dieKnees',hold:.49,forward:1.9,up:.24,spin:1.6*lean}),
      )()
      return pick(
        () => plan('powder blast', {forward:7.7,spin:4.7*lean,up:2.65,tumble:-5.4}),
        () => plan('flung clear', {forward:9,slide:.21,up:1.24,tumble:4}),
        () => plan('buckshot', {forward:5.9,spin:6*lean,up:1.95,cuts:zone==='arm'?[cut(arm,upperArm)]:zone==='leg'?[cut(leg,shin)]:[]}),
      )()
    case 'chakram':
      return pick(
        () => plan('ring cut', {cuts:[zone==='head'?cut(LIMB.head,neck):zone==='arm'?cut(arm,upperArm):zone==='leg'?cut(leg,thigh):cut(LIMB.torso,span(.26,.46))],forward:1.5,spin:7.3*lean,up:.62}),
        () => plan('hooked edge', {clip:'dieSpin',hold:.38,forward:2.7,spin:-6.6*lean,up:.73}),
        () => plan('swept leg', {cuts:[cut(leg,shin)],forward:1.1,tumble:-4.3,up:.36}),
      )()
    case 'railgun':
      return pick(
        () => plan('rail impact', {forward:7.6,up:1.2,spin:2.9*lean,char:.32}),
        () => plan('coil burn', {clip:'dieBack',hold:.26,forward:4.5,up:1.04,char:.55,finish:'seared'}),
        () => plan('overload', {stand:.19,rattle:.24,forward:3.8,up:.42,spin:4*lean,char:.52}),
      )()
    case 'foldbow':
      return e.source === 'wire'
        ? pick(
            () => plan('wire sweep', { cuts: [cut(leg, shin)], forward: 1.9, up: 0.3, tumble: -5.5 }),
            () => plan('snared ankles', { forward: 0.52, up: 0.8, tumble: 6.4, spin: 3 * lean }),
          )()
        : pick(
            () => plan('feathered', { forward: 3.4, up: 0.68, spin: 4.4 * lean }),
            () => plan('bolt through ribs', { hold: 0.18, clip: 'dieBack', forward: 2.1, up: 0.26 }),
          )()
    case 'glassgun':
      return pick(
        () => plan('lens flare', { char: 0.56, forward: 3.1, spin: -5.4 * lean, up: 1.8 }),
        () => plan('glassed', { stand: 0.24, rattle: 0.57, forward: 0.54, up: 0.17, char: 0.42 }),
      )()
    case 'harpoon':
      return pick(
        () => plan('skewered', { forward: 8.8, up: 1.5, tumble: 1.8 }),
        () => plan('nailed upright', { stand: 0.85, rattle: 0.35, forward: 0.4, up: 0, tumble: 1.1 }),
        () => plan('run through', { clip: 'dieBack', hold: 0.3, forward: 5.6, up: 0.9 }),
        () => plan('dragged off its feet', { forward: 7.2, up: 0.7, tumble: -5.4, slide: 0.12 }),
        zone === 'head'
          ? () => plan('head carried off', { cuts: [cut(LIMB.head, neck)], stand: 0.24, forward: 1.2, up: 0.2 })
          : zone === 'arm'
            ? () => plan('arm torn off by the barb', { cuts: [cut(arm, 0.05)], forward: 4.2, up: 1.1, spin: 8 * lean })
            : zone === 'leg'
              ? () => plan('leg taken by the bolt', { cuts: [cut(leg, thigh)], forward: 3.4, up: 1.4, tumble: -5 })
              : () =>
                  plan('torn at the waist', {
                    cuts: [cut(LIMB.torso, span(0.14, 0.34))],
                    forward: 5.4,
                    up: 1.7,
                    tumble: 3 * lean,
                  }),
      )()
    case 'rocket':
      return pick(
        () => plan('blown to pieces', { burst: 1, char: 0.7, forward: 5.6, up: 5.6, finish: 'seared' }),
        () =>
          plan('legs left standing', {
            cuts: [cut(LIMB.torso, span(0.12, 0.32))],
            char: 0.6,
            forward: 7.2,
            up: 5.4,
            tumble: 8 * lean,
            finish: 'seared',
          }),
        () =>
          plan('limbs scattered', {
            cuts: [cut(arm, upperArm), cut(otherArm, foreArm), cut(leg, thigh), cut(LIMB.head, neck)],
            char: 0.8,
            forward: 6.4,
            up: 5,
            spin: 6 * lean,
            finish: 'seared',
          }),
        () => plan('cartwheel', { cuts: [cut(leg, shin)], char: 0.55, forward: 9, up: 6.2, tumble: 9 * lean, spin: 3 }),
        // Two steps on fire, then the knees go.
        () =>
          plan('burning walk', {
            cuts: [cut(arm, upperArm)],
            clip: 'dieKnees',
            hold: 0.95,
            char: 0.95,
            forward: 1.2,
            up: 0.3,
          }),
        () =>
          plan('legs swept away', {
            cuts: [cut(leg, thigh), cut(otherLeg, shin)],
            char: 0.5,
            forward: 3.4,
            up: 2.6,
            tumble: -7,
            finish: 'seared',
          }),
        () =>
          plan('torn at the shoulders', {
            cuts: [cut(LIMB.head, neck), cut(arm, 0.04), cut(otherArm, 0.06, 0.05)],
            burst: 0.3,
            char: 0.65,
            forward: 6,
            up: 3.4,
            tumble: 5 * lean,
            finish: 'seared',
          }),
        () => plan('thrown like a doll', { char: 0.45, forward: 11, up: 4.4, spin: 9 * lean, tumble: 5, slide: 0.2 }),
      )()
    case 'shotgun': {
      if (range < 3.6) {
        if (zone === 'head')
          return pick(
            () => plan('head gone', { cuts: [cut(LIMB.head, neck * 0.7)], forward: 6.4, up: 1.6, tumble: 2.4 }),
            () =>
              plan('headless walk', {
                cuts: [cut(LIMB.head, neck * 0.7)],
                clip: 'dieKnees',
                hold: 0.85,
                forward: 1.6,
                up: 0.2,
              }),
          )()
        if (zone === 'arm')
          return pick(
            () =>
              plan('arm blown off', {
                cuts: [cut(arm, upperArm)],
                clip: 'dieSpin',
                hold: 0.34,
                forward: 4.8,
                up: 1.4,
                spin: 6 * lean,
              }),
            () =>
              plan('shoulder gone', {
                cuts: [cut(arm, 0.03), cut(LIMB.head, neck, 0.03)],
                forward: 6.4,
                up: 1.8,
                spin: 5 * lean,
              }),
          )()
        if (zone === 'leg')
          return pick(
            () => plan('leg blown off', { cuts: [cut(leg, shin)], forward: 2.2, up: 1.1, tumble: -5 }),
            () =>
              plan('both legs gone', {
                cuts: [cut(leg, thigh), cut(otherLeg, shin)],
                forward: 2.6,
                up: 1.5,
                tumble: -3.4,
              }),
          )()
        return pick(
          () => plan('blown in half', { cuts: [cut(LIMB.torso, span(0.18, 0.42))], forward: 7.2, up: 2.3, tumble: 5 }),
          () => plan('thrown flat', { forward: 10.4, up: 2.2, tumble: 3.2, slide: 0.2 }),
          () => plan('gutted', { cuts: [cut(otherArm, foreArm)], forward: 8.6, up: 2.4, spin: 3 * lean, tumble: 2 }),
          () => plan('chest burst', { burst: 0.42, forward: 7.6, up: 2.6 }),
        )()
      }
      return pick(
        () => plan('peppered', { forward: 5.4, up: 1.3, spin: 2.2 * lean }),
        () => plan('knocked down', { clip: 'dieBack', hold: 0.4, forward: 4.2, up: 0.9 }),
        () => plan('spun by pellets', { clip: 'dieSpin', hold: 0.5, forward: 2.8, up: 0.7, spin: 3 * lean }),
      )()
    }
    case 'machineGun':
      return pick(
        () =>
          plan('chewed apart', {
            rattle: 1,
            stand: 0.22,
            cuts: [
              cut(arm, foreArm, 0.05),
              cut(otherArm, upperArm, 0.14),
              cut(zone === 'head' ? LIMB.head : leg, zone === 'head' ? neck : shin, 0.26),
            ],
            forward: 4.6,
            up: 1.1,
          }),
        () =>
          plan('cut down', {
            rattle: 1,
            stand: 0.16,
            cuts: [cut(leg, shin, 0.08), cut(otherLeg, shin, 0.17)],
            forward: 1.8,
            up: 0.3,
          }),
        () =>
          plan('sawn in two', {
            rattle: 0.9,
            stand: 0.2,
            cuts: [cut(LIMB.torso, span(0.2, 0.5), 0.2)],
            forward: 5,
            up: 1.2,
          }),
        () => plan('danced back', { rattle: 1, clip: 'stagger', hold: 0.6, forward: 4.2, up: 0.8, spin: 2 * lean }),
        () =>
          plan('ripped spinning', {
            rattle: 0.6,
            cuts: [cut(arm, upperArm, 0.1)],
            clip: 'dieSpin',
            hold: 0.4,
            forward: 3.6,
            up: 1.1,
            spin: 6 * lean,
          }),
      )()
    case 'smg':
      if (zone === 'head')
        return pick(
          () => plan('rattled skull', { rattle: 0.8, clip: 'hitHead', hold: 0.3, forward: 1.4, up: 0.2 }),
          () =>
            plan('stitched up', {
              rattle: 0.9,
              stand: 0.18,
              cuts: [cut(LIMB.head, span(0.3, 0.38), 0.16)],
              forward: 1.6,
              up: 0.4,
            }),
        )()
      return pick(
        () => plan('bullet dance', { rattle: 1, stand: 0.34, clip: 'dieKnees', hold: 0.5, forward: 0.8, up: 0.1 }),
        () => plan('riddled', { rattle: 0.8, clip: 'stagger', hold: 0.44, forward: 2.2, up: 0.3 }),
        () => plan('unstrung', { rattle: 0.7, stand: 0.2, forward: 0.6, up: 0 }),
        () =>
          plan('twitched around', { rattle: 0.9, clip: 'dieSpin', hold: 0.62, forward: 1.4, up: 0.3, spin: 2 * lean }),
        () =>
          plan('fingers off', {
            rattle: 0.8,
            cuts: [cut(arm, span(0.44, 0.54), 0.05)],
            clip: 'dieFall',
            hold: 0.6,
            forward: 1.2,
            up: 0.2,
          }),
      )()
    case 'rifle':
      if (zone === 'head')
        return pick(
          () =>
            plan('head off', {
              cuts: [cut(LIMB.head, neck)],
              stand: 0.26,
              clip: 'dieKnees',
              hold: 0.7,
              forward: 1,
              up: 0,
            }),
          () => plan('skull opened', { cuts: [cut(LIMB.head, span(0.29, 0.36))], forward: 3.4, up: 0.8, tumble: 1.4 }),
          () =>
            plan('snapped back', { cuts: [cut(LIMB.head, neck)], clip: 'dieBack', hold: 0.3, forward: 3.8, up: 0.9 }),
        )()
      if (zone === 'arm')
        return pick(
          () =>
            plan('arm shot away', {
              cuts: [cut(arm, foreArm)],
              clip: 'dieSpin',
              hold: 0.5,
              forward: 2.8,
              up: 0.7,
              spin: 5 * lean,
            }),
          () => plan('shoulder shot', { cuts: [cut(arm, upperArm)], forward: 4.4, up: 1, spin: 6 * lean }),
        )()
      if (zone === 'leg')
        return pick(
          () =>
            plan('knee shot out', {
              cuts: [cut(leg, shin)],
              clip: 'dieFall',
              hold: 0.3,
              forward: 1.1,
              up: 0.2,
              tumble: -2.6,
            }),
          () => plan('leg swept', { forward: 1.6, up: 0.5, tumble: -4.4 }),
        )()
      return pick(
        () => plan('punched through', { clip: 'dieBack', hold: 0.26, forward: 5, up: 1.1 }),
        () => plan('dropped', { stand: 0.12, forward: 0.8, up: 0 }),
        () => plan('spun off its feet', { forward: 4.6, up: 1.3, spin: 6 * lean, tumble: 1.6 }),
        () => plan('folded', { clip: 'dieFall', hold: 0.55, forward: 1.8, up: 0.2 }),
      )()
    case 'katana':
      return bladework()
    case 'sun':
      return pick(
        () =>
          plan('seared head', {
            cuts: [cut(LIMB.head, neck)],
            finish: 'seared',
            char: 0.3,
            stand: 0.2,
            forward: 1.2,
            up: 0.3,
          }),
        () =>
          plan('sun split', {
            slice: { x: 0, y: 1, z: span(-0.5, 0.5), height: span(0.6, 0.72), delay: 0.1, part: 2.4 },
            finish: 'seared',
            char: 0.35,
            forward: 2.6,
            up: 1,
          }),
        () =>
          plan('burning limbs', {
            cuts: [cut(arm, upperArm), cut(otherArm, foreArm, 0.08)],
            finish: 'seared',
            char: 0.45,
            clip: 'dieSpin',
            hold: 0.4,
            forward: 2,
            up: 0.6,
            spin: 5 * lean,
          }),
        () =>
          plan('legs scythed', {
            cuts: [cut(leg, shin), cut(otherLeg, shin, 0.05)],
            finish: 'seared',
            char: 0.4,
            forward: 1.6,
            up: 0.8,
            tumble: -2,
          }),
        () => plan('set alight', { clip: 'stagger', hold: 0.8, char: 1, forward: 1.6, up: 0.1, finish: 'seared' }),
      )()
    case 'prism':
      return pick(
        () =>
          plan('prism cleaved', {
            slice: { x: 0.12, y: 0.22, z: 1, height: 0.62, delay: 0.16, part: 2.2 },
            finish: 'seared',
            char: 0.15,
            stand: 0.16,
            forward: 1.8,
            up: 0.4,
          }),
        () =>
          plan('three cuts of light', {
            cuts: [cut(LIMB.head, neck, 0.12), cut(LIMB.torso, span(0.2, 0.45), 0.2)],
            finish: 'seared',
            stand: 0.12,
            forward: 3.8,
            up: 1.1,
          }),
        () => plan('lanced', { forward: 8.2, up: 1.4, char: 0.35, finish: 'seared', tumble: 2 }),
        // The beam sweeps: both arms and the head part before the body folds.
        () =>
          plan('beam sweep', {
            cuts: [cut(arm, upperArm, 0.08), cut(LIMB.head, neck, 0.13), cut(otherArm, upperArm, 0.18)],
            finish: 'seared',
            stand: 0.3,
            char: 0.2,
            forward: 0.9,
            up: 0.2,
          }),
        () =>
          plan('burned through', { clip: 'dieBack', hold: 0.6, char: 0.55, finish: 'seared', forward: 2.2, up: 0.4 }),
        () => plan('hollowed', { burst: 0.5, char: 0.6, finish: 'seared', forward: 5, up: 2 }),
      )()
    case 'pistol':
      if (e.element === 'fire')
        return plan('set alight', { clip: 'stagger', hold: 0.8, char: 1, forward: 1.4, up: 0.1 })
      if (zone === 'head')
        return pick(
          () => plan('clean headshot', { clip: 'hitHead', hold: 0.2, forward: 1.7, up: 0.3, tumble: 1.2 }),
          () => plan('lights out', { stand: 0.1, forward: 0.4, up: 0 }),
          () =>
            plan('jaw turned', { clip: 'dieBack', hold: .32, forward: 1.55, up: .24, spin: lean * 1.45 }),
          () => plan('to its knees', { clip: 'dieKnees', hold: 1, forward: 0.4, up: 0 }),
        )()
      if (zone === 'arm')
        return pick(
          () => plan('winged', { clip: 'dieSpin', hold: 0.7, forward: 1.6, up: 0.4, spin: 2.6 * lean }),
          () =>
            plan('shoulder folded', { tumble: -.85, clip: 'dieFall', hold: 0.7, forward: 1.2, up: 0.2 }),
        )()
      if (zone === 'leg')
        return pick(
          () => plan('tripped', { forward: 1.4, up: 0.3, tumble: -3.6 }),
          () => plan('knee buckled', { clip: 'dieKnees', hold: 0.8, forward: 0.9, up: 0 }),
        )()
      return pick(
        () => plan('gut shot', { clip: 'dieKnees', hold: 1.1, forward: 0.5, up: 0 }),
        () => plan('fell back', { clip: 'dieBack', hold: 0.7, forward: 1.8, up: 0.4 }),
        () => plan('crumpled', { clip: 'dieFall', hold: 0.9, forward: 0.8, up: 0.1 }),
        () => plan('staggered out', { clip: 'stagger', hold: 0.7, forward: 1.6, up: 0.2 }),
        () => plan('went limp', { stand: 0.08, forward: 1, up: 0.1 }),
      )()
  }
  if (e.element === 'fire')
    return plan('burned down', { clip: 'stagger', hold: 0.9, char: 1, forward: 0.8, up: 0, finish: 'seared' })
  if (e.element === 'electric') return electrocuted()
  return pick(
    () => plan('fell', { clip: 'dieBack', hold: 0.5, forward: 2.2, up: 0.4 }),
    () => plan('slumped', { clip: 'dieKnees', hold: 0.8, forward: 0.8, up: 0 }),
  )()

  // A blade leaves clean faces. The body needs a beat to notice.
  function bladework(): Demise {
    const hard = e.source === 'air' || e.source === 'launch' || e.message === 'execution'
    const finish: Finish = e.element === 'fire' ? 'seared' : e.element === 'ice' ? 'ice' : 'clean'
    const extra: Partial<Demise> = {
      finish,
      char: e.element === 'fire' ? 0.4 : 0,
      frost: e.element === 'ice' ? 0.8 : 0,
      shock: e.element === 'electric' ? 0.6 : 0,
      forward: 1.4,
      up: 0.3,
    }
    const beat = span(0.12, 0.34)
    const blade = (name: string, over: Partial<Demise>) => plan(name, { ...extra, ...over })
    const slant = span(0.35, 0.8) * lean
    if (e.source === 'air')
      return pick(
        () =>
          blade('split down the middle', {
            slice: { x: 0, y: 0.04 * lean, z: 1, height: 0.6, delay: beat, part: 2.1 },
            stand: beat,
            forward: 0.4,
          }),
        () => blade('driven into the ground', { crush: 0.7, cuts: [cut(arm, upperArm)], forward: 0.3, up: 0 }),
      )()
    if (e.source === 'launch')
      return pick(
        () =>
          blade('carried upward', {
            cuts: [cut(LIMB.torso, span(0.2, 0.45))],
            forward: 1.8,
            up: 6.4,
            tumble: 6 * lean,
          }),
        () => blade('head sent flying', { cuts: [cut(LIMB.head, neck)], forward: 1.2, up: 5.2, spin: 4 * lean }),
        () =>
          blade('opened from below', {
            slice: { x: 0.1, y: slant, z: 1, height: 0.62, delay: 0.05, part: 2.6 },
            forward: 1.5,
            up: 4.8,
          }),
      )()
    // Keep the five recorded responses in phase with the physical fall.
    // With no captured response the same seed still produces the same fall.
    const step = plainCutStep(e)
    if (step === 6 && zone === 'leg') {
      const variant = e.responseVariant === undefined ? Math.floor(r() * 5) : responseIndex(e)
      const tilt = -lean * span(1.7, 2.45)
      // The exact cut position is resolved on the struck shin by plan().
      const low = { cuts:[cut(leg, shin)], up:0, spin:tilt }
      switch (variant) {
        case 0: return blade('heel caught', { ...low, clip:'dieSlip', hold:.28, forward:1.55, slide:.62 })
        case 1: return blade('knee buckles', { ...low, clip:'dieKnees', hold:.53, forward:.46, spin:tilt*.3 })
        case 2: return blade('support swept away', { ...low, clip:'dieFall', hold:.22, forward:1.1, tumble:-2.3 })
        case 3: return blade('turn on the far foot', { ...low, clip:'dieSpin', hold:.33, forward:.69, spin:tilt*1.72 })
        default: return blade('slip past the ankle', { ...low, forward:1.24, tumble:-3.2, slide:.8 })
      }
    }
    if (step === 7 && (zone === 'core' || zone === 'head')) {
      const variant = e.responseVariant === undefined ? Math.floor(r() * 5) : responseIndex(e)
      const delay = span(.045, .12)
      const height = zone === 'head' ? .79 : .6
      const diagonal = { x:.08, y:1, z:lean*span(.83,1.27), height, delay, part:span(1.35,1.93) }
      // A shoulder can give while the weight of the torso carries on down.
      // Keep that low drive even when the killing cut parts the body.
      const down = { up:0, forward:.85, tumble:-1.64, spin:-.66*lean }
      switch (variant) {
        case 0: return blade('cleave from high guard', { ...down, slice:diagonal, stand:delay })
        case 1: return blade('shoulder folds', { ...down, clip:'dieKnees', hold:.48,
          cuts:zone === 'head' ? [cut(LIMB.head,neck)] : [cut(arm,upperArm)] })
        case 2: return blade('cut through the collar', { ...down, slice:diagonal, cuts:[cut(arm,upperArm)], spin:-1.65*lean })
        case 3: return blade('driven forward', { ...down, clip:'dieFall', hold:.25, forward:1.42, tumble:-2.53 })
        default: return blade('peel from the far hip', { ...down, slice:diagonal, stand:delay, spin:1.92*lean, forward:.31 })
      }
    }
    // A thrust has no lateral edge travel. A draw or spin cuts almost
    // level, while a crosscut follows the leading shoulder through the torso.
    // Keep launch and airborne reactions above, including the plunge.
    if (e.bladeCut === 'stab' && zone === 'core')
      return pick(
        () => blade('fold over the point', {
          clip: 'dieKnees', hold: span(0.68, 0.93), stand: 0.09, forward: 0.38, up: 0, tumble: -0.5,
        }),
        () => blade('driven off the point', {
          clip: 'dieBack', hold: span(0.25, 0.38), forward: 2.45, up: 0.24, spin: lean * 0.65,
        }),
      )()
    if (e.bladeCut === 'crosscut' && (zone === 'arm' || zone === 'core')) {
      const first = zone === 'arm' ? arm : otherArm
      const delay = span(0.09, 0.17)
      return blade(zone === 'arm' ? 'return through shoulder' : 'return across ribs', {
        cuts: [cut(first, zone === 'arm' ? foreArm : upperArm)],
        slice: { x: 0.08, y: 1, z: lean * span(0.76, 1.12), height: zone === 'arm' ? 0.68 : 0.55,
          delay, part: span(1.6, 2.25) },
        stand: delay, spin: -lean * 1.6, forward: 0.9,
      })
    }
    if ((e.bladeCut === 'draw' || e.bladeCut === 'spin') && (zone === 'core' || zone === 'arm')) {
      const spin = e.bladeCut === 'spin'
      const delay = spin ? span(0.02, 0.09) : span(0.17, 0.29)
      return blade(spin ? 'swept across the belt' : 'parted on the draw', {
        slice: { x: 0.04, y: 1, z: lean * span(0.02, 0.12), height: spin ? 0.49 : 0.56, delay, part: spin ? 2 : 1.25 },
        cuts: zone === 'arm' ? [cut(arm, foreArm)] : [],
        stand: delay, spin: lean * (spin ? 4.6 : 0.45), forward: spin ? 1.8 : 0.36, up: spin ? 0.48 : 0,
      })
    }
    if (zone === 'head')
      return pick(
        () =>
          blade('beheaded', {
            cuts: [cut(LIMB.head, neck)],
            stand: beat,
            clip: 'dieKnees',
            hold: 0.8,
            forward: 0.3,
            up: 0,
          }),
        () =>
          blade('beheaded standing', { cuts: [cut(LIMB.head, neck, beat)], stand: beat + 0.3, forward: 0.6, up: 0 }),
        () =>
          blade('through the jaw', {
            cuts: [cut(LIMB.head, span(0.27, 0.34))],
            stand: 0.14,
            clip: 'dieSpin',
            hold: 0.5,
            forward: 0.8,
            spin: 3 * lean,
          }),
      )()
    if (zone === 'leg')
      return pick(
        () =>
          blade('legs taken', {
            cuts: [cut(leg, shin), cut(otherLeg, span(0.2, 0.36), 0.05)],
            forward: 0.6,
            up: 0.2,
            tumble: -1.2,
          }),
        () =>
          blade('leg taken', {
            cuts: [cut(leg, span(0.1, 0.36))],
            clip: 'dieFall',
            hold: 0.3,
            forward: 0.8,
            spin: 2 * lean,
          }),
      )()
    if (zone === 'arm')
      return pick(
        () => blade('disarmed', { cuts: [cut(arm, upperArm)], clip: 'dieSpin', hold: 0.6, forward: 1, spin: 3 * lean }),
        () =>
          blade('both arms', {
            cuts: [cut(arm, foreArm), cut(otherArm, upperArm, 0.09)],
            stand: 0.2,
            clip: 'dieKnees',
            hold: 0.8,
            forward: 0.4,
          }),
        () =>
          blade('shoulder to rib', {
            slice: { x: 0.1, y: 1, z: 1.15 * lean, height: 0.7, delay: beat, part: 1.5 },
            stand: beat,
          }),
      )()
    return pick(
      () =>
        blade('cut at the waist', {
          cuts: [cut(LIMB.torso, span(0.14, 0.34), beat)],
          stand: beat,
          forward: hard ? 2.6 : 1,
          up: 0.5,
        }),
      () =>
        blade('shoulder to hip', {
          slice: { x: 0.08, y: 1, z: slant * 1.5, height: span(0.6, 0.7), delay: beat, part: 1.7 },
          stand: beat,
        }),
      () =>
        blade('split in two', {
          slice: { x: 0, y: 0.1 * lean, z: 1, height: 0.6, delay: beat, part: 1.6 },
          stand: beat,
          forward: 0.7,
        }),
      () =>
        blade('cross cut', {
          slice: { x: 0, y: 1, z: slant, height: 0.62, delay: beat, part: 1.8 },
          cuts: [cut(LIMB.head, neck, beat + 0.05), cut(arm, upperArm, beat)],
          stand: beat,
        }),
      () => blade('ran through', { clip: 'dieKnees', hold: 1.1, forward: 0.4, up: 0 }),
      () => blade('opened up', { clip: 'dieFall', hold: 0.8, cuts: [cut(otherArm, foreArm, 0.06)], forward: 0.8 }),
    )()
  }
}
