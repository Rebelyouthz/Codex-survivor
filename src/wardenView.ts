import { DANAKIL, SOCOTRA, TIANMEN, isAerie, type AerieIndex } from './aerie.ts'
import { ARECIBO, PHAROS, isStation, type Station } from './farStations.ts'
import * as T from 'three'
import type { CombatSim } from './combat.ts'
import { fitShot, promptHeight, RiteOrbit, type Mark } from './ringCamera.ts'
import { sight } from './visibility.ts'
import { WardenFinale } from './wardenFinale.ts'

// Keep vertical aim intact. A narrow portrait lens needs both bodies
// in view when the keeper steps in beside Liv at 6.2 m.
export const keeperRoom = (aspect: number) => 2.47 * (1 - T.MathUtils.smoothstep(aspect, .49, .85))

export function keeperLead(aim: number, separation: number, aspect: number) {
  return T.MathUtils.lerp(aim, T.MathUtils.clamp(separation * .32 + aim * .47, -2.24, 2.24), keeperRoom(aspect) / 2.47)
}

// Short landscape screens put the whole north/south cast lane under
// the two HUD rails. Bias the existing spring, preserving free aim.
export const watchRise = .92
export function watchLead(aim: number, separation: number) {
  return T.MathUtils.clamp(separation * .33 + aim * .43, -1.74, 2.14)
}

export function watchFrame(lag: number) {
  // At the normal lens leave space for the 2.75 m rift behind Liv.
  return keeperFrame(lag, lag < 0 ? 4.7 : 5.2)
}

// The follow spring lags during a dash away from the caster. Ease into
// the outside margin without clamping the spring itself. Reserve space
// for the 2.75 m rift on either side while the camera is pulling back.
export function keeperFrame(lag: number, halfWidth: number) {
  const margin = T.MathUtils.clamp(halfWidth - 2.96, .45, 2.24)
  const edge = Math.max(0, Math.abs(lag) - margin)
  return lag - Math.sign(lag) * edge * edge / (.18 + edge)
}

// Sample an independent clock once per shot, never mutate the live prompt or
// advance the battle. Heading and arena translation are applied only after fit.
function frameRite(f: WardenFinale, camera: T.PerspectiveCamera, eye: T.Vector3, target: T.Vector3) {
  const close = f.phase >= 2
  const h = f.rite.height
  const marks: Mark[] = [
    [0, 0, 0],
    [0, h, 0],
    [0, h * 0.87, 0],
    [0, 1.1, 0],
  ]
  if (f.afterIndex !== undefined) {
    // The swept outline includes the creature's shoulders, lifted weapons
    // and the brass fixtures before release. Leave room for the bottom cue.
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI * i / 5
      const x = Math.sin(angle) * 1.74, z = Math.cos(angle) * 1.74
      marks.push([x, .08, z], [x, h + .14, z])
    }
  }
  const probe = new WardenFinale(f.stage, f.foe, { x: f.foe.x, y: f.foe.y + f.distance }, f.blow, false, f.afterIndex)
  probe.phase = close ? 3 : 1
  const end = close ? f.rite.hit * 2 + 44 : probe.approach
  for (let i = 0; i <= end; i++) {
    probe.age = i
    const p = probe.pose()
    const dx = p.x - probe.x,
      dz = p.y - probe.y,
      y = p.height
    const c = Math.cos(p.orbit),
      sn = Math.sin(p.orbit)
    // Feet, chest, crown and the swept reach of both grip and blade. The blade
    // extends forward (towards the boss) along negative local Z.
    marks.push([dx, y, dz], [dx, y + 1, dz], [dx, y + 1.88, dz])
    for (const sign of [-1, 1]) {
      marks.push([dx + sign * 0.34 * c, y + 0.12, dz - sign * 0.34 * sn])
    }
    // Extrema in Liv's local frame, measured from the weapon tracks. Include
    // the overhead wind-up on the ice and the far side of the follow-through.
    if (f.stage !== 2) {
      const high = f.stage === 3 || isStation(f.afterIndex) || f.afterIndex === SOCOTRA ? 2.71 : 2
      const grip = (lateral: number, lift: number, reach: number) =>
        marks.push([dx - lateral * c - reach * sn, y + lift, dz + lateral * sn - reach * c])
      grip(1.55, 1.4, 0)
      grip(1.55, 1.4, 0.98)
      grip(0.55, high, 0.52)
      if (close) {
        grip(-0.96, 0.45, 1.32)
        grip(0, 1.4, 1.35)
        grip(1.23, high, 0)
      }
    }
    if (f.stage === 2) {
      const glass = probe.prism
      marks.push([glass.x - probe.x, glass.z, glass.y - probe.y])
    }
  }
  const orbit = probe.pose().orbit
  const axis = close ? orbit : orbit * 0.5
  // Most of these rigs carry a weapon across their bodies. Look down the
  // open shoulder so neither the second prompt nor contact disappears
  // behind the haft or a raised wing.
  const profile = fixtureFor(f.afterIndex)
  const angles = profile
    ? (close ? [profile.close, profile.close * .92] : [profile.wide, profile.wide * .84]).map(a => a + axis)
    : (close ? [1.55, 1.31, 1.79, 1.08] : [1.33, 1.62, 1.04, 0.86]).map((a) => axis + f.rite.side * a)
  const elevation = profile && close
    ? f.stage === 3 ? [-.08, .08, .18] : f.stage === 4 ? [.26, .37, .16] : [.14, .26, .04]
    : f.stage === 3 && close ? [-0.12, 0, 0.13] : f.stage === 4 ? [0.39, 0.24, 0.5] : [0.12, 0.29, 0.45]
  fitShot(camera, marks, angles, elevation, f.angle, f.x, f.y, eye, target)
  return marks
}

function ray(mesh: T.Mesh, a: T.Vector3, b: T.Vector3, flash: number) {
  mesh.position.lerpVectors(a, b, 0.5)
  mesh.scale.set(flash, flash, a.distanceTo(b))
  mesh.lookAt(b)
}

// A single translucent crest substitutes for separate full rings at the kill.
function shockFront() {
  const geo = new T.RingGeometry(0.78, 1, 72, 3).rotateX(-Math.PI / 2)
  const colour = []
  for (const alpha of [0, 0.11, 0.94, 0]) {
    for (let i = 0; i <= 72; i++) colour.push(1, 1, 1, alpha)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colour, 4))
  return geo
}

// Each ritual has different props. Their silhouettes and metal bands are cut
// into the geometry, so there is no second shell to shade or sort.
function relief(stage: number) {
  const profile = stage === 2
    ? [[0, -0.5], [0.2, 0.06], [0.19, 0.13], [0.08, 0.41], [0, 0.48]]
    : stage === 3
      ? [[0, -0.4], [0.12, -0.29], [0.1, 0.06], [0, 0.46]]
      : [[0.21, -0.16], [0.23, -0.13], [0.18, -0.09], [0.12, 0.12], [0.07, 0.17], [0, 0.17]]
  const geom = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), stage === 4 ? 10 : 6)
  const position = geom.getAttribute('position')
  const colour = []
  for (let i = 0; i < position.count; i++) {
    const row = i % profile.length
    const light = (stage === 4 ? [0.21, 1, 0.38, 0.68, 0.93, 0.42]
      : stage === 2 ? [0.13, 1, 0.57, 0.92, 1] : [0.09, 0.27, 0.72, 1])[row]
    colour.push(light, light, light)
    if (stage === 3) position.setX(i, position.getX(i) + 0.14 * position.getY(i))
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  if (stage === 2) geom.scale(1, 1, 0.64)
  return geom
}

// The same two batches carry a chased metal housing and its luminous
// centre. Each transverse section is radius, elevation and metal brightness.
// Raised rims, flutes and the lit sections are geometry, not separate draws.
type Fixture = {
  count: number
  facets: number
  wide: number
  close: number
  profile: [number, number, number][]
  light: [number, number][]
  flute?: number
}

const fixtures: readonly Fixture[] = [
  { // Nine pins from the copper dial, with a window for the lost minute.
    wide: -1.06, close: -1.34, count: 9, facets: 8,
    profile: [[0,-.31,.1],[.062,-.14,.32],[.09,-.12,1],[.09,-.09,.5],[.053,-.08,.12],
      [.053,.08,.28],[.09,.09,1],[.09,.11,.44],[.064,.13,.2],[0,.24,.98]],
    light: [[0,-.058],[.057,-.054],[.057,.05],[0,.055]],
  },
  { // Riveted air-shaft hubs. The centre of the hub directs Liv’s shot.
    wide: .88, close: 1.12, count: 5, facets: 16, flute: .14,
    profile: [[0,-.072,.72],[.124,-.07,.14],[.175,-.06,.71],[.19,-.1,.95],[.21,-.098,.55],
      [.252,-.06,.3],[.252,.06,.12],[.21,.098,.78],[.19,.1,.97],[.165,.046,.09],
      [.096,.047,.31],[.091,.081,.72],[0,.081,.1]],
    light: [[0,-.12],[.068,-.081],[.068,.086],[0,.12]],
  },
  { // Dark columnar basalt with a molten fault just under the cap.
    wide: -1.12, close: -1.21, count: 7, facets: 6, flute: .28,
    profile: [[0,-.38,.04],[.128,-.21,.08],[.135,.018,.23],[.121,.04,.56],
      [.096,.06,.19],[.128,.074,.21],[.129,.149,.046],[.06,.26,.12],[0,.31,.06]],
    light: [[0,.028],[.12,.044],[.139,.058],[.124,.077],[0,.083]],
  },
  { // Faceted prisms with a polished edge from the lighthouse lens.
    wide: -1.14, close: -1.25, count: 6, facets: 8,
    profile: [[0,-.3,.04],[.086,-.14,.81],[.14,-.111,1],[.14,-.092,.33],
      [.08,-.075,.12],[.08,.08,.08],[.14,.117,.9],[.137,.144,.19],[0,.28,.7]],
    light: [[0,-.093],[.096,-.07],[.13,.027],[.09,.082],[0,.114]],
  },
  { // Lead plumb weights hung from the tidal clock.
    wide: -1.27, close: -1.17, count: 4, facets: 12, flute: .18,
    profile: [[0,-.36,1],[.17,-.16,.19],[.167,-.13,.7],[.19,-.128,1],[.19,-.08,.04],
      [.152,-.063,.06],[.102,.098,.26],[.062,.137,.88],[.053,.174,.25],
      [.07,.188,1],[.048,.25,.48],[0,.26,.26]],
    light: [[0,-.05],[.158,-.047],[.15,-.021],[0,-.017]],
  },
  { // The Tollkeeper’s old fare, pressed into a fluted edge.
    wide: -.95, close: -1.24, count: 5, facets: 24, flute: .086,
    profile: [[0,-.046,.23],[.17,-.054,.72],[.2,-.043,.18],[.218,-.067,.97],
      [.245,-.03,.12],[.245,.03,.24],[.218,.067,1],[.2,.043,.19],
      [.168,.052,.7],[.13,.047,.1],[.055,.052,.87],[0,.07,.07]],
    light: [[0,-.082],[.094,-.054],[.094,.055],[0,.093]],
  },
  { // Insulators and two brass coils at the foot of each radio aerial.
    wide: -1.09, close: -1.28, count: 8, facets: 8,
    profile: [[0,-.394,.7],[.071,-.31,.45],[.079,-.26,.08],[.081,-.23,.9],
      [.05,-.21,.14],[.092,-.198,.61],[.091,-.17,.92],[.05,-.156,.12],
      [.018,.208,.87],[.047,.241,.91],[.046,.261,.2],[0,.275,.7]],
    light: [[0,.25],[.047,.296],[.043,.323],[0,.36]],
  },
  { // Cabin lamps from Nine. Let a narrow band of light escape the shutter.
    wide: -1.18, close: -1.27, count: 7, facets: 10,
    profile: [[0,-.22,.16],[.09,-.184,.36],[.131,-.139,.9],[.106,-.087,.07],
      [.089,.082,.14],[.158,.085,.96],[.149,.116,.13],[.066,.165,.31],
      [.052,.196,.83],[.027,.239,.11],[0,.241,.23]],
    light: [[0,-.116],[.097,-.086],[.115,-.04],[.106,.084],[0,.09]],
  },
]

// Fifth charts have no passenger or rescue index. Keep their fittings
// separate from the eight crossings, including during same-stage replays.
const stationFixtures: Record<Station, Fixture> = {
  [PHAROS]: { // Brass, stepped burning glasses. Each one opens onto sea glass.
    wide: -.87, close: -1.34, count: 6, facets: 16, flute: .083,
    profile: [[0,-.17,.23],[.086,-.14,.42],[.096,-.13,.91],[.092,-.1,.29],
      [.15,-.08,.7],[.193,-.04,.22],[.227,-.06,.96],[.239,-.04,.34],
      [.239,.046,.16],[.218,.08,1],[.181,.061,.14],[.159,.088,.96],
      [.143,.079,.28],[.137,.106,.76],[.116,.075,.05],[0,.06,.21]],
    light: [[0,.067],[.131,.084],[.12,.127],[.095,.128],[.079,.146],[.067,.151],[.05,.14],[.032,.157],[0,.164]],
  },
  [ARECIBO]: { // Parabolic receivers. Only the tips of the feed horns glow.
    wide: -1.31, close: -1.15, count: 3, facets: 18, flute: .065,
    profile: [[0,-.16,.19],[.11,-.16,.12],[.123,-.13,.88],[.072,-.1,.29],
      [.072,-.062,.53],[.18,-.034,.23],[.254,.029,.47],[.31,.102,.94],
      [.304,.126,.31],[.267,.089,.86],[.185,.033,.41],[.07,-.007,.82],
      [.019,-.008,.12],[.016,.156,.52],[.043,.184,1],[.04,.211,.23],[0,.212,.12]],
    light: [[0,.194],[.042,.2],[.042,.225],[0,.251]],
  },
}

// The three stolen measures of time. Turned fittings share the two
// existing instance batches, including the moving cores and hot enamel.
const aerieFixtures: Record<AerieIndex, Fixture> = {
  [SOCOTRA]: { // A drop of sap hangs by its neck from a split bronze seed.
    wide: -1.17, close: -1.24, count: 6, facets: 12, flute: .23,
    profile: [[0,.019,.35],[.075,.064,.83],[.145,.019,.54],[.134,.082,.85],[.111,.113,.17],
      [.11,.128,.86],[.075,.177,.34],[.043,.18,.81],[.023,.266,.41],[0,.278,.26]],
    light: [[0,-.268],[.061,-.249],[.093,-.206],[.097,-.153],[.075,-.115],[.033,-.027],[.026,.111],[0,.13]],
  },
  [DANAKIL]: { // Vents open around a recessed high-pressure seal.
    wide: 1.39, close: 1.41, count: 5, facets: 20, flute: .16,
    profile: [[0,-.17,.23],[.121,-.15,.42],[.138,-.11,.75],[.123,-.085,.15],[.237,-.064,.26],
      [.25,-.011,.86],[.261,.059,.18],[.24,.088,.97],[.196,.083,.4],[.188,.044,.16],
      [.138,.047,.46],[.13,.132,.93],[.097,.143,.26],[.097,.083,.06],[0,.065,.09]],
    light: [[0,.092],[.102,.102],[.101,.132],[.07,.157],[0,.164]],
  },
  [TIANMEN]: { // Tapered brooches pin the seams shut, each with a lit spool.
    wide: -1.27, close: -1.49, count: 8, facets: 12, flute: .13,
    profile: [[0,-.43,.97],[.044,-.18,.56],[.056,-.12,.18],[.116,-.086,1],[.105,-.061,.28],
      [.039,-.055,.5],[.039,.061,.17],[.113,.065,.71],[.123,.086,.36],[.074,.12,.87],
      [.106,.18,.22],[.06,.213,.66],[0,.253,.89]],
    light: [[0,-.063],[.086,-.063],[.077,0],[.086,.066],[0,.066]],
  },
}

function fixtureFor(index?: number) {
  if (isAerie(index)) return aerieFixtures[index]
  return index === undefined ? undefined : isStation(index) ? stationFixtures[index] : fixtures[index]
}

function fixtureBody(spec: Fixture) {
  const geo = new T.LatheGeometry(spec.profile.map(([r, h]) => new T.Vector2(r, h)), spec.facets)
  const p = geo.getAttribute('position')
  const colour = []
  for (let i = 0; i < p.count; i++) {
    const [, , light] = spec.profile[i % spec.profile.length]
    const flute = Math.floor(i / spec.profile.length) % 2 ? spec.flute ?? 0 : 0
    if (flute) p.setXYZ(i, p.getX(i) * (1 - flute), p.getY(i), p.getZ(i) * (1 - flute))
    colour.push(light, light, light)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  return geo
}

// The same three panes that had to be aligned at the beacon. Cut a
// stepped Fresnel lens, with a bright centre and a moving glint as it turns.
function fresnelGlass(geo: T.BufferGeometry, rows: number, facets: number) {
  const count = geo.getAttribute('position').count
  const bands = [.08, .17, .95, .25, .48, .92, .37, .88, 1]
  const colour = []
  for (let i = 0; i < count; i++) {
    const row = i % rows
    const light = bands[row] ?? 1
    const angle = 2 * Math.PI * Math.floor(i / rows) / facets
    const glint = row >= 7 ? .75 : Math.pow(Math.max(0, Math.cos(angle - .72)), 12) * .63
    colour.push(light + glint, light + glint, light + glint)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
}

const ease = T.MathUtils.smoothstep
export class WardenView {
  readonly root = new T.Group()
  private jewel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.4, flatShading: true })
  private gold = new T.MeshStandardMaterial({ vertexColors: true, color: 0xd19248, metalness: 0.61, roughness: 0.34 })
  private light = new T.MeshBasicMaterial({ toneMapped: false })
  private glassFace = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  private frame = new T.Group()
  private pulse = new T.Mesh(
    shockFront(),
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending }),
  )
  private beam = new T.Mesh(new T.CylinderGeometry(0.025, 0.013, 1, 8).rotateX(Math.PI / 2), this.light)
  private parts: T.Object3D[] = []
  private batches: T.InstancedMesh[] = []
  private stage = 0
  private afterIndex?: number
  private eye = new T.Vector3()
  private target = new T.Vector3()
  private readonly travel = new RiteOrbit()
  private readonly focus = new T.Vector3()
  private refraction = this.beam.clone()
  private glass = new T.Vector3()
  private shot = -1
  private aspect = 0
  private fov = 0
  private height = 0
  private cast = new T.Vector3()
  private origin = new T.Vector3()
  private fired = false
  private previous?: WardenFinale
  private clock = 0
  constructor(scene: T.Scene) {
    scene.add(this.root)
    this.root.visible = false
    this.root.add(this.frame, this.pulse, this.beam, this.refraction)
  }
  private build(f: WardenFinale) {
    const { stage, rite, afterIndex } = f
    this.stage = stage
    this.afterIndex = afterIndex
    this.light.color.set(rite.colour).multiplyScalar(2.2)
    this.pulse.material.color.set(rite.colour)
    this.jewel.color.set(rite.colour)
    this.jewel.emissive.set(rite.colour).multiplyScalar(afterIndex === undefined ? .24 : .028)
    for (const mesh of this.batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    this.frame.clear()
    this.parts.length = this.batches.length = 0
    // The Ossuary King has a modelled crown and mace. Keep the silhouette clear.
    const spec = fixtureFor(afterIndex)
    if (stage === 1 && !spec) return
    const count = spec?.count ?? (stage === 2 ? 5 : stage === 3 ? 12 : 4)
    const tip = stage === 2 ? .46 : stage === 3 ? .43 : -.17
    const inset = spec
      ? new T.LatheGeometry(spec.light.map(([r, y]) => new T.Vector2(r, y)), spec.facets)
      : new T.OctahedronGeometry(.05).translate(stage === 3 ? .06 : 0, tip, 0)
    const lighthouse = afterIndex === PHAROS
    if (spec && lighthouse) fresnelGlass(inset, spec.light.length, spec.facets)
    this.batches.push(
      new T.InstancedMesh(spec ? fixtureBody(spec) : relief(stage), !spec && stage === 4 ? this.gold : this.jewel, count),
      new T.InstancedMesh(inset, lighthouse ? this.glassFace : this.light, count),
    )
    if (lighthouse) {
      const panes = [0xffae32, 0x4cd5ff, 0x55ffb9]
      const tint = new T.Color()
      for (let i = 0; i < count; i++) this.batches[1].setColorAt(i, tint.setHex(panes[i % 3]).multiplyScalar(1.38))
    }
    for (const mesh of this.batches) {
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 8)
      this.frame.add(mesh)
    }
    for (let i = 0; i < count; i++) {
      const part = new T.Object3D()
      part.matrixAutoUpdate = false
      this.parts.push(part)
      this.frame.add(part)
    }
  }
  private poseProps(f: WardenFinale, h: number, dt: number, beat: number, t: number) {
    const contact = 'contact' in f.rite ? f.rite.contact : h * .87
    for (let i = 0; i < this.parts.length; i++) {
      const o = this.parts[i]
      const a = (2 * Math.PI * i) / this.parts.length
      const r = 1.02 + 0.06 * Math.sin(t * 3 + i)
      const spin = a + t * 0.65
      const route = this.afterIndex
      if (this.stage === 2) {
        const u = (i - 2) * 0.59
        o.position.set(Math.sin(u) * r, h * 0.8 + Math.cos(u) * 1.12, -0.94)
        o.rotation.set(0, spin, -u)
        if (route === DANAKIL) {
          const across = Math.sin(u) * 1.57
          o.position.set(.66 * across - .82, 2.67 + 1.22 * Math.cos(u), -.75 * across - .76)
          o.rotation.set(Math.PI / 2, 1.16 + u * .38, 0, 'YXZ')
        } else if (route === 1) {
          o.position.set((i - 2) * .68, 1.98 + (i % 2) * beat * .49, -.83)
          o.rotation.set(Math.PI / 2, .5 + u * .57, spin, 'YXZ')
        } else if (route === 5) {
          o.position.set(Math.sin(u) * 1.55, 2.64 + .68 * Math.cos(u + beat), -.89)
          o.rotation.set(1.17 + beat * .21, -.46 + u * .45, spin, 'YXZ')
        }
        if (i === 2) {
          // Carry the central facet around the head, then hold it on the sightline.
          const turn = f.prep
          const prism = f.prism
          const dx = prism.x - f.x,
            dz = prism.y - f.y
          this.glass.set(0, prism.z, Math.hypot(dx, dz))
          o.position.lerp(this.glass, turn)
          o.position.x -= 1.28 * Math.sin(Math.PI * turn)
          if (route === DANAKIL) o.rotation.y += (.95 - o.rotation.y) * turn
          else if (route !== undefined) o.rotation.y += (f.rite.side * .68 - o.rotation.y) * turn
          else o.rotation.y = T.MathUtils.lerp((a + this.clock * 0.65) % (2 * Math.PI), Math.PI + 0.32, turn)
        }
        if (route === DANAKIL) o.rotateY(.89 * beat - u)
      } else if (route === SOCOTRA) {
        const side = i % 2 ? -1 : 1, row = i >> 1
        const flare = Math.sin(f.prep * Math.PI)
        const spread = .62 + row * .44 + .17 * flare
        const rise = 3.43 - row * .49 + .19 * f.prep
        // One pulse travels down each bough into the trapped beat.
        const draw = ease(f.follow, row * .12, 1)
        const across = side * spread * (1 - .46 * draw), back = -.69 + .23 * draw
        const pinch = contact + .69 - row * .58 + (side > 0 ? .19 : 0)
        o.position.set(.34 * across - .94 * back, rise + (pinch - rise) * draw, .94 * across + .34 * back)
        o.rotation.set(.16 * flare, -1.23, side * (.18 - 1.14 * draw), 'YXZ')
      } else if (route === TIANMEN) {
        const side = i % 2 ? -1 : 1, row = i >> 1
        const theta = .23 + row * .39
        const release = ease(f.follow, .13 * row, .56 + .13 * row)
        const frame = theta + release * .39
        const across = side * 1.56 * Math.sin(frame), back = -.89 + .11 * row
        o.position.set(.38 * across - .92 * back, 1.78 + 1.74 * Math.cos(frame), .92 * across + .38 * back)
        o.rotation.set(.27, -1.18, side * (-theta + .67 * (1 - f.prep) - .91 * release), 'YXZ')
      } else if (route === PHAROS) {
        const side = i < 3 ? -1 : 1, row = i % 3
        // A crown of shutters folds open behind his shoulders. Keep both
        // triplets readable across the cut, and leave the sword arm free.
        const axis = -1.32
        const flare = .5 - .5 * Math.cos(Math.PI * beat)
        const arc = .18 + row * .43 + .19 * f.follow
        const across = side * (1.31 + .19 * flare) * Math.cos(arc)
        const rise = h * .49 + Math.sin(arc) * (1.37 + .15 * flare)
        const back = -.43 - .13 * row
        o.position.set(across * Math.cos(axis) + back * Math.sin(axis), rise, back * Math.cos(axis) - across * Math.sin(axis))
        o.rotation.set(1.36 + .23 * row - this.travel.lift, axis - side * (.24 + .38 * (1 - flare)), .08 * side, 'YXZ')
        o.rotateY(side * beat * .85)
      } else if (route === ARECIBO) {
        // Three independent bearings close on the same focus at impact.
        const angle = a + Math.PI + .24
        const rise = .5 + .5 * Math.cos(a - beat * Math.PI)
        o.position.set(Math.sin(angle) * 1.47, .44 + (.34 + .4 * rise) * (1 - f.follow), Math.cos(angle) * 1.47)
        o.rotation.set(.47 + .59 * beat * .5, angle + Math.PI, 0, 'YXZ')
      } else if (route === 0) {
        const mark = (i + 1) * Math.PI / 5 + .32 * (1 - f.prep)
        o.position.set(Math.sin(mark) * 1.32, .36 + .43 * f.prep + .13 * Math.sin(mark * 2), Math.cos(mark) * 1.32)
        o.rotation.set(0, mark, (1 - f.prep) * .84)
      } else if (route === 2) {
        const vent = .5 * (1 + Math.cos(a - beat * 3.1))
        const face = (i + 1) * Math.PI / 4 + .25 * (1 - f.prep)
        o.position.set(Math.sin(face) * 1.38, .44 + vent * (.43 + beat * .33), Math.cos(face) * 1.38)
        o.rotation.set(.31, face, .2 - .45 * vent)
      } else if (route === 3) {
        const lens = (i - 2.5) * (.28 + .095 * beat)
        o.position.set(Math.sin(lens) * 1.61, h * .64 + Math.cos(lens) * 1.15, -.88)
        o.rotation.set(.1, lens, -lens)
      } else if (route === 4) {
        const side = i % 2 ? -1 : 1
        o.position.set(side * (1.45 - .3 * f.prep), 1.64 + side * Math.cos(beat * 2.51) * .83, i < 2 ? .49 : -.84)
        o.rotation.set(.1, a, .65 * side * Math.sin(beat * 2.51))
      } else if (route === 6) {
        const mast = (i - 3.5) / 3.5
        o.position.set(mast * 1.49, 1.46 + 1.08 * Math.abs(mast) + .32 * Math.sin(i - beat * 4), -.86 - .52 * Math.cos(mast * 2))
        o.rotation.set(.14, a, -mast * .38)
      } else if (route === 7) {
        const lamp = (i - 3) * .53
        o.position.set(Math.sin(lamp) * 1.56, 1.61 + .9 * Math.cos(lamp + beat), -Math.cos(lamp) * 1.36)
        o.rotation.set(.13, lamp, .35 * Math.sin(i + beat * 2.6))
      } else if (this.stage === 3) {
        o.position.set(
          Math.cos(spin) * r,
          0.39 + h * (0.12 + 0.05 * Math.sin(t * 2 + a)) + 0.4 * beat,
          Math.sin(spin) * r,
        )
        o.rotation.set(0.16 * Math.sin(spin), spin, -Math.cos(spin) * 0.45)
      } else {
        o.position.set(Math.sin(a + 0.78) * 1.62, 2.4 + Math.sin(a + t * 3) * 0.14, Math.cos(a + 0.78) * 0.97)
        o.rotation.set(0, a, 0.5 * Math.sin(t * 5 + i))
      }
      // The active facet must remain on both rays until the flash has decayed.
      const flight = this.stage === 2 && i === 2 ? dt - 0.19 : dt
      if (flight > 0) {
        const v = 2 + i % 4
        const base = route === PHAROS ? .23 : route === ARECIBO ? .28 : route === DANAKIL ? .22 : 0.14
        const landing = (v + Math.sqrt(v * v + 36 * (o.position.y - base))) / 18
        const air = Math.min(flight, landing)
        const bounce = Math.min(0.18, flight - air)
        const slide = air + bounce * (1 - bounce / 0.36)
        o.position.x += Math.cos(a) * slide * 3.1
        o.position.z += Math.sin(a) * slide * 2.7
        o.position.y += (v - 9 * air) * air + 9 * bounce * (0.18 - bounce)
        o.rotation.x += slide * (i % 2 ? 7 : -5)
      }
      o.scale.setScalar(ease(f.clock, 0, 18) * (1 - ease(dt, 0.82, 1.37)))
      o.updateMatrix()
      this.batches[0].setMatrixAt(i, o.matrix)
      this.batches[1].setMatrixAt(i, o.matrix)
    }
    for (const mesh of this.batches) mesh.instanceMatrix.needsUpdate = true
  }
  sync(
    sim: CombatSim | undefined,
    camera: T.PerspectiveCamera,
    quiet: boolean,
    shake: boolean,
    muzzle: Readonly<T.Vector3>,
  ) {
    const f = sim?.finale
    if (this.previous && !f) sight.duel.value.w = 0
    this.root.visible = !!f
    if (!sim || !f) {
      this.previous = undefined
      return
    }
    if (this.stage !== f.stage || this.afterIndex !== f.afterIndex) this.build(f)
    if (this.previous !== f) {
      this.fired = false
      this.shot = -1
      this.previous = f
      this.clock = sim.elapsed
    }
    const { x, y } = f
    const dt = Math.max(0, f.sinceHit) / 60
    const shot = Number(f.phase >= 2)
    if (
      this.shot !== shot ||
      this.aspect !== camera.aspect ||
      this.fov !== camera.getEffectiveFOV() ||
      this.height !== promptHeight()
    ) {
      this.shot = shot
      this.aspect = camera.aspect
      this.fov = camera.getEffectiveFOV()
      this.height = promptHeight()
      const marks = frameRite(f, camera, this.eye, this.target)
      this.travel.lock(camera, marks, this.eye, this.target, f.angle)
    }
    const direction = Math.sign(fixtureFor(f.afterIndex)?.wide ?? f.rite.side)
    this.travel.track(camera, this.eye, this.target, x, y, f.angle, Math.max(f.age, f.beat.ticks),
      f.afterIndex === PHAROS ? (shot ? .31 : -.44) : direction * (shot ? .57 : -.73), quiet)
    const motion = f.pose()
    const flash = Math.max(0, 1 - dt * 3)
    const beat = f.prep + f.follow
    this.frame.position.set(x, 0, y)
    this.frame.rotation.y = motion.orbit + (f.afterIndex === PHAROS ? this.travel.pan : 0)
    this.frame.visible = this.parts.length > 0 && dt < 1.37
    if (this.frame.visible) this.poseProps(f, f.rite.height, dt, beat, this.clock + beat)
    this.pulse.visible = dt > 0 && dt < 0.62
    this.beam.visible = this.refraction.visible = false
    this.pulse.position.set(x, 0.058, y)
    this.pulse.scale.setScalar(0.45 + 5.4 * ease(dt, 0, 0.63))
    this.pulse.material.opacity = 0.8 * (1 - ease(dt, 0.1, 0.61))
    if (f.stage === 2 && f.struck && dt < 0.19) {
      this.beam.visible = this.refraction.visible = true
      if (!this.fired) this.origin.copy(muzzle)
      this.fired = true
      const prism = f.prism,
        hit = f.contact
      this.glass.set(prism.x, prism.z, prism.y)
      ray(this.beam, this.origin, this.glass, flash)
      ray(this.refraction, this.glass, this.cast.set(hit.x, hit.z, hit.y), flash)
    }
    camera.position.copy(this.eye)
    if (!quiet) {
      const dolly = shot ? 0.08 * (1 - f.follow) + 0.13 * ease(dt, 0.22, 1.52) : 0.1 * (1 - f.prep)
      camera.position.lerp(this.target, -dolly)
      if (shake && dt > 0) camera.position.y += 0.07 * flash * Math.sin(dt * 68)
    }
    this.focus.copy(this.target)
    this.travel.join(f, shot, Math.max(f.age, f.beat.ticks), quiet, camera.position, this.focus)
    camera.lookAt(this.focus)
    sight.duel.value.set(this.focus.x, this.focus.y, this.focus.z, 1)
  }
}
