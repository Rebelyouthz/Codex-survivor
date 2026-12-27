import { upload, uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import type { CombatEvent, CombatSim, Enemy } from './combat.ts'
import { FLIGHT, SLIME, type Bug } from './flies.ts'
import { mediaFile } from './media.ts'

/**
 * The flies made visible. A whole sweep is three draw calls: the bodies of each kind and the wings of
 * all of them. Wings beat, legs trail and walk, and the abdomen curls in the vertex shader, so a fly
 * costs the processor a few numbers a frame. A dead one is the same mesh drawn in pieces: every
 * instance says which of its parts are still on it.
 */
const TAU = Math.PI * 2
const PARTS = 16
const LIVE = 72
const PIECES = 72
const ROOM = LIVE + PIECES
const ALL = 0xffff
const REAR = 2
const HEAD = 4
/** Bits of the legs of one side: right, then left. */
const LEGS: Record<Bug, [number, number]> = {
  gorefly: [0b111 << 3, 0b111 << 6],
  spitter: [0b111000111 << 3, 0b111000111 << 6],
}
/** Middle of the front and of the rear, in the fly's own frame. */
const MIDDLE: Record<Bug, { front: THREE.Vector3; rear: THREE.Vector3; limb: THREE.Vector3; wing: THREE.Vector3 }> = {
  gorefly: {
    front: new THREE.Vector3(0, 0, 0.08),
    rear: new THREE.Vector3(0, -0.03, -0.27),
    limb: new THREE.Vector3(-0.12, -0.1, 0.02),
    wing: new THREE.Vector3(-0.16, 0.06, 0),
  },
  spitter: {
    front: new THREE.Vector3(0, 0.02, 0),
    rear: new THREE.Vector3(0, -0.12, -0.08),
    limb: new THREE.Vector3(-0.2, -0.2, 0),
    wing: new THREE.Vector3(-0.3, 0.12, -0.05),
  },
}
const SIZE: Record<Bug, number> = { gorefly: 2.05, spitter: 2.1 }
export const ICHOR = new THREE.Color(0.38, 0.62, 0.08)

interface Piece {
  bug: Bug
  age: number
  life: number
  /** Bits of the body that this piece still has, and bits of its wings. */
  parts: number
  wings: number
  at: THREE.Vector3
  speed: THREE.Vector3
  turn: THREE.Quaternion
  spin: THREE.Vector3
  middle: THREE.Vector3
  size: number
  curl: number
  /** Radius of what it lies on. */
  rest: number
  /** Wings that still beat pull it round in a spiral. */
  buzz: number
  wet: number
  frozen: number
  down: boolean
}

const vertexPars = /* glsl */ `
attribute float aPiece;
attribute vec4 aTone;
attribute vec4 iPlace;
attribute vec4 iTurn;
attribute vec4 iPose;
attribute vec4 iLook;
uniform vec3 hinges[${PARTS}];
uniform float kind;
varying vec4 vTone;
varying vec4 vLook;
vec3 spun(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 about(vec3 axis, float a, vec3 v){ float s = sin(a), c = cos(a); return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1. - c); }
vec3 flyPoint;
vec3 flyNormal;
void hinge(vec3 at, vec3 axis, float a){ flyPoint = at + about(axis, a, flyPoint - at); flyNormal = about(axis, a, flyNormal); }
void pose(){
  flyPoint = position; flyNormal = normal;
  int part = int(aPiece + .5);
  float beat = iPose.x, curl = iPose.y, step = iPose.z, fold = iPose.w;
  if (kind > 1.5) {
    // Four wings: fore and hind on each side. They blur when they beat and lie along the back at rest.
    bool hind = part == 1 || part == 3;
    float side = part < 2 ? -1. : 1.;
    float big = iLook.w;
    vec3 root = big > .5 ? vec3(side * .05, .1, hind ? -.13 : -.1) : vec3(side * .035, .06, hind ? -.02 : .01);
    float span = big > .5 ? 1.8 : 1.1;
    vec3 v = flyPoint * span;
    float flap = sin(beat + (hind ? .9 : 0.)) * .62 + .3;
    v = about(vec3(0., 0., 1.), side * mix(flap, .06, fold), v); flyNormal = about(vec3(0., 0., 1.), side * mix(flap, .06, fold), flyNormal);
    float back = side * mix(hind ? .3 : -.12, hind ? 1.15 : .95, fold);
    v = about(vec3(0., 1., 0.), back, v);
    if (big > .5) v = about(vec3(1., 0., 0.), -.82 * (1. - fold * .4), v);
    flyPoint = root + v;
  } else if (kind > .5) {
    if (part == 1) { float full = 1. + .28 * iLook.y; flyPoint = hinges[1] + (flyPoint - hinges[1]) * vec3(full, 1. + .12 * iLook.y, full); hinge(hinges[1], vec3(1., 0., 0.), curl); }
    else if (part == 2) hinge(hinges[2], vec3(1., 0., 0.), -curl * 1.15);
    else if (part > 2) {
      int leg = part > 8 ? part - 9 : part - 3;
      int k = leg % 3;
      float side = leg < 3 ? -1. : 1.;
      vec3 out1 = vec3(0., 0., 1.);
      float beatLeg = step * 6.2832 + ((k == 1) == (side > 0.) ? 0. : 3.1416);
      // In the air the legs trail and tremble. On the ground two groups of three take turns.
      float reach = mix(sin(beatLeg) * .42, (float(k) - 1.) * -.35 + sin(beat * .31 + float(leg)) * .06, 1. - fold);
      float lift = mix(max(0., cos(beatLeg)) * .4, -.34 + sin(beat * .23 + float(leg) * 2.) * .05, 1. - fold);
      if (part > 8) hinge(hinges[part], out1, side * mix(-lift * .5, -.55, 1. - fold));
      hinge(hinges[leg + 3], vec3(0., 1., 0.), side * reach);
      hinge(hinges[leg + 3], out1, side * lift);
    }
  } else {
    if (part == 1) hinge(hinges[1], vec3(1., 0., 0.), curl);
    else if (part > 2) {
      float leg = float(part - 3), side = part < 6 ? -1. : 1.;
      hinge(hinges[part], vec3(0., 0., 1.), side * (-.3 + fold * .5 + sin(beat * .21 + leg * 1.9) * .1));
      hinge(hinges[part], vec3(1., 0., 0.), .32 + sin(beat * .17 + leg * 2.7) * .13);
    }
  }
  // Parts that are no longer on this piece fold into nothing.
  float bits = floor(iLook.x / exp2(float(part)));
  if (mod(bits, 2.) < .5) flyPoint = vec3(0.);
  vTone = aTone;
  vLook = iLook;
}
`

export class FliesView {
  readonly root = new THREE.Group()
  private readonly bodies: Record<Bug, Swarm>
  private readonly wings: Swarm
  private readonly pools: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly poolShape: THREE.InstancedBufferAttribute
  private readonly globs: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private readonly pieces: Piece[] = Array.from({ length: PIECES }, () => ({
    bug: 'gorefly' as Bug,
    age: 1,
    life: 0,
    parts: 0,
    wings: 0,
    at: new THREE.Vector3(),
    speed: new THREE.Vector3(),
    turn: new THREE.Quaternion(),
    spin: new THREE.Vector3(),
    middle: new THREE.Vector3(),
    size: 1,
    curl: 0,
    rest: 0.1,
    buzz: 0,
    wet: 0,
    frozen: 0,
    down: false,
  }))
  private nextPiece = 0
  private ready = false
  private request?: Promise<void>
  /** The way each fly was last drawn, so that a dead one falls out of its own flight. */
  private readonly lean = Array.from({ length: 256 }, () => new THREE.Quaternion())
  private readonly heading = new Float32Array(256)
  private readonly bank = new Float32Array(256)
  private readonly stride = new Float32Array(256)
  private readonly curl = new Float32Array(256)
  private readonly seen = new Int32Array(256).fill(-1)
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ')
  private readonly turn = new THREE.Quaternion()
  private readonly spun = new THREE.Quaternion()
  private readonly v = new THREE.Vector3()
  private readonly matrix = new THREE.Matrix4()
  private readonly grown = new THREE.Vector3()
  private time = 0
  /** How loud the air is, 0 to 1, and from which side. */
  hum = 0
  side = 0

  constructor() {
    this.root.name = 'Flies'
    this.bodies = { gorefly: new Swarm('Goreflies', 0, ROOM), spitter: new Swarm('Spitter flies', 1, 24) }
    this.wings = new Swarm('Fly wings', 2, ROOM + 24)
    this.poolShape = new THREE.InstancedBufferAttribute(new Float32Array(14 * 4), 4).setUsage(THREE.DynamicDrawUsage)
    const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
    flat.setAttribute('aPool', this.poolShape)
    this.pools = new THREE.InstancedMesh(flat, poolMaterial(), 14)
    // One moist sac with a dimpled membrane and yellow pockets of venom.
    // The lip and shading ride the surface as the whole lump rolls.
    const ball = new THREE.IcosahedronGeometry(.2, 2)
    const points = ball.getAttribute('position')
    const colours = new THREE.Float32BufferAttribute(new Float32Array(points.count * 3), 3)
    const tint = new THREE.Color(), skin = new THREE.Color('#487521'), acid = new THREE.Color('#edff4c')
    for (let i=0; i<points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i)
      const vein = Math.sin(23*x - 9*z) * Math.sin(26*z - 6*y) + .32*Math.cos(21*y + 15*x)
      const scale = 1 + .18*vein
      points.setXYZ(i, x*scale, y*scale, z*scale)
      tint.copy(skin).lerp(acid, THREE.MathUtils.smoothstep(vein,-.45,.64))
      colours.setXYZ(i,tint.r,tint.g,tint.b)
    }
    ball.setAttribute('color',colours)
    ball.computeVertexNormals()
    this.globs = new THREE.InstancedMesh(
      ball,
      new THREE.MeshStandardMaterial({vertexColors:true, emissive:0x538308, emissiveIntensity:.48, roughness:.17}),
      12,
    )
    for (const mesh of [this.pools, this.globs]) {
      mesh.count = 0
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    }
    this.pools.name = 'Slime pools'
    this.globs.name = 'Slime in the air'
    this.pools.renderOrder = 1
    this.root.add(this.bodies.gorefly.mesh, this.bodies.spitter.mesh, this.wings.mesh, this.pools, this.globs)
  }

  /** Fetch both flies. The fight can go on without them: nothing is drawn until they are here. */
  get asked() {
    return !!this.request
  }
  prepare() {
    this.request ??= fetch(mediaFile('bugs.bin'))
      .then((r) => {
        if (!r.ok) throw new Error('No flies')
        return r.arrayBuffer()
      })
      .then((data) => {
        const size = new DataView(data).getUint32(4, true)
        const list = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, size))) as Baked[]
        for (const baked of list) {
          const swarm = baked.name === 'wings' ? this.wings : this.bodies[baked.name === 'fly' ? 'gorefly' : 'spitter']
          swarm.dress(data, 8 + size, baked)
        }
        this.ready = true
      })
      .catch(() => {
        this.request = undefined
      })
    return this.request
  }

  begin(dt: number) {
    this.time += dt
    for (const swarm of [this.bodies.gorefly, this.bodies.spitter, this.wings]) swarm.count = 0
    this.hum = this.side = 0
  }

  /** One living fly. Returns the height of its mouth. */
  live(enemy: Enemy, sim: CombatSim, dt: number, visible: boolean) {
    const { flies } = sim
    const { id } = enemy
    const bug = enemy.bug!
    const state = flies.state[id]!
    // The fight counts angles from +x, a body looks along +z.
    const want = Math.PI / 2 - flies.course[id]!
    if (this.seen[id] !== enemy.generation) {
      this.seen[id] = enemy.generation
      this.heading[id] = want
      this.bank[id] = this.curl[id] = this.stride[id] = 0
    }
    const off = Math.atan2(Math.sin(want - this.heading[id]!), Math.cos(want - this.heading[id]!))
    const follow = Math.min(1, dt * 14)
    this.heading[id]! += off * follow
    if (dt > 0)
      this.bank[id]! +=
        (THREE.MathUtils.clamp((off * follow) / dt, -5, 5) * 0.15 - this.bank[id]!) * Math.min(1, dt * 7)
    const flying = state < FLIGHT.fall
    const time = this.time + id * 0.37
    if (flying) {
      const dx = enemy.x - sim.player.x
      const loud = (bug === 'spitter' ? 0.34 : 0.15) / (1 + 0.05 * (dx * dx + (enemy.y - sim.player.y) ** 2))
      this.hum += loud
      this.side += loud * THREE.MathUtils.clamp(dx * 0.12, -0.8, 0.8)
    }
    let pitch = 0,
      curl = 0,
      swell = 0,
      fold = 0
    if (bug === 'gorefly' && flying) {
      const p = sim.player
      const near = 1 - THREE.MathUtils.clamp((Math.hypot(p.x - enemy.x, p.y - enemy.y) - 1.2) / 2.6, 0, 1)
      // The closer it comes the more it curls: needle first.
      curl = -0.25 - 0.95 * near * near + Math.sin(time * 11) * 0.06
      pitch = 0.2 - 0.3 * near + Math.sin(time * 8.3) * 0.05
    } else if (flying) {
      const wind = state === FLIGHT.spit ? 1 - flies.time[id]! / 0.75 : 0
      // It fills up, leans back, and throws its whole head into it.
      curl = 0.12 * Math.sin(time * 3) + 0.5 * wind * wind
      swell = wind
      pitch = 0.4 - 0.65 * wind + Math.sin(time * 4.1) * 0.06
    } else {
      fold = 1
      const left = flies.time[id]!
      if (state === FLIGHT.walk) this.stride[id]! += dt * 2.6
      else if (state === FLIGHT.flail) this.stride[id]! += dt * 5.5
      if (state === FLIGHT.bite) pitch = -0.34 * (1 - left / 0.5)
      else if (state === FLIGHT.lunge) pitch = 0.38
      else if (state === FLIGHT.recover) pitch = 0.2 * (left / 0.75)
      curl = Math.sin(time * 5) * 0.08
    }
    this.curl[id]! += (curl - this.curl[id]!) * Math.min(1, dt * 16)
    const upset = flies.upset[id]!
    this.euler.set(
      pitch,
      this.heading[id]!,
      this.bank[id]! + (flies.lostWing[id] || 1) * upset * Math.PI + (upset ? Math.sin(time * 26) * 0.16 * upset : 0),
    )
    const turn = this.lean[id]!.setFromEuler(this.euler)
    if (!visible || !this.ready) return
    const size = SIZE[bug] * (enemy.radius / (bug === 'gorefly' ? 0.36 : 0.52)) * (0.94 + 0.12 * ((id * 7) % 10) * 0.1)
    // On its feet the body rides at the height of its legs, on its back at the thickness of its shell.
    const ground = bug === 'spitter' ? (flying ? 0.35 : 0.42 - 0.24 * upset) * size : 0.12
    const y = enemy.z + ground + (state === FLIGHT.walk ? Math.abs(Math.sin(this.stride[id]! * TAU)) * 0.03 : 0)
    const wet = Math.min(0.6, 0.9 * (1 - enemy.health / enemy.maxHealth))
    const frozen = enemy.held > 0 || (enemy.statusTime > 0 && enemy.statusElement === 'ice') ? 1 : 0
    this.v.set(enemy.x, y, enemy.y)
    // Folded wings of one that lies on its back buzz now and then.
    const beat = fold ? (state === FLIGHT.flail ? time * 70 : 0) : enemy.held > 0 ? id : time * 74
    this.add(
      bug,
      this.v,
      turn,
      size,
      beat,
      this.curl[id]!,
      this.stride[id]!,
      fold,
      ALL,
      flies.lostWing[id] ? (flies.lostWing[id]! > 0 ? 0b1100 : 0b0011) : ALL,
      swell,
      enemy.flash > 0 ? 1 : 0,
      wet,
      frozen,
    )
  }

  private add(
    bug: Bug,
    at: THREE.Vector3,
    turn: THREE.Quaternion,
    size: number,
    beat: number,
    curl: number,
    step: number,
    fold: number,
    parts: number,
    wings: number,
    swell: number,
    flash: number,
    wet: number,
    frozen: number,
  ) {
    const big = bug === 'spitter' ? 1 : 0
    const tone = flash ? 2 : frozen ? -1 : wet
    if (parts) this.bodies[bug].add(at, turn, size, beat, curl, step, fold, parts, swell, tone, big)
    if (wings) this.wings.add(at, turn, size, beat, curl, step, fold, wings, swell, tone, big)
  }

  /** A killed fly comes apart the way it was hit. */
  fell(event: CombatEvent) {
    const bug = event.bug!
    const id = event.targetId ?? 0
    const turn = this.lean[id]!
    const size = SIZE[bug]
    const heavy =
      event.weapon === 'shotgun' ||
      event.weapon === 'rocket' ||
      event.source === 'explosion' ||
      event.powerId === 'meteor' ||
      event.powerId === 'quake'
    const blade =
      event.weapon === 'katana' || event.weapon === 'censer' || event.powerId === 'blades' || event.powerId === 'scythe'
    const cut = (id + Math.round(4 * Math.atan2(event.dy,event.dx)) + 16) % 4
    const roll = Math.random()
    const missing = event.lostWing ? (event.lostWing > 0 ? 3 : 12) : 0
    const base = this.v.set(event.x, event.z - 0.7 + (bug === 'spitter' ? 0.5 : 0.12), event.y).clone()
    const frozen = event.element === 'ice' ? 1 : 0
    const throwBy = heavy ? 5.5 : blade ? 3.8 : 2.4
    const legs = LEGS[bug]
    const shed = (
      parts: number,
      wings: number,
      middle: THREE.Vector3,
      mirror: boolean,
      push: number,
      up: number,
      spin: number,
      rest: number,
      buzz = 0,
      life = 7,
    ) => {
      const p = this.pieces[this.nextPiece]!
      this.nextPiece = (this.nextPiece + 1) % PIECES
      p.bug = bug
      p.age = 0
      p.life = life + Math.random() * 2
      p.parts = parts
      if (event.type === 'kill') wings &= ~missing
      if (!parts && !wings) { p.life = 0; return }
      p.wings = wings
      p.middle.copy(middle)
      if (mirror) p.middle.x *= -1
      p.size = size
      p.turn.copy(turn)
      p.at.copy(p.middle).multiplyScalar(size).applyQuaternion(turn).add(base)
      const side = (Math.random() - 0.5) * 2.4
      p.speed.set(event.dx * push - event.dy * side, up + Math.random() * 1.4, event.dy * push + event.dx * side)
      p.spin.set((Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin)
      p.curl = this.curl[id]!
      p.rest = rest
      p.buzz = buzz
      p.wet = 0.55
      p.frozen = frozen
      p.down = false
    }
    const m = MIDDLE[bug]
    if (event.type === 'hit') {
      shed(0, missing, m.wing, missing === 12, 1.4, 1.7, 14, 0.02)
      return
    }
    const body = bug === 'gorefly' ? 0.1 : 0.17
    const whole = ALL
    if (blade && !frozen && !heavy && cut === 1) {
      shed(whole & ~HEAD, 15, m.front, false, throwBy, 1.2, 9, body, -.65)
      shed(HEAD,0,m.front,false,throwBy*1.6,3.8,25,body*.55)
    } else if (blade && !frozen && !heavy && cut === 2) {
      const left = event.dx * event.dy < 0
      shed(whole & ~REAR, left ? 12 : 3, m.front,false,throwBy*.7,3.5,15,body, left ? .9 : -.9)
      shed(REAR,left ? 3 : 12,m.rear,false,throwBy*1.6,.6,23,body*.8)
    } else if (blade || heavy || frozen || (roll < 0.3 && !missing)) {
      // Cut or blown in two. The front keeps beating what wings it has left.
      const lost = heavy || frozen ? legs[0] | (Math.random() < 0.5 ? legs[1] : 0) : 0
      const gone = heavy || frozen ? 0b0011 : blade ? (cut===3 ? 0b1100 : 0) : Math.random() < 0.5 ? 0b0010 : 0
      shed(
        whole & ~REAR & ~lost & ~(bug === 'spitter' && heavy ? HEAD : 0),
        0b1111 & ~gone,
        m.front,
        false,
        throwBy,
        2.2,
        13,
        body,
        heavy || frozen ? 0 : 0.5,
      )
      shed(REAR, 0, m.rear, false, throwBy * 1.35, 1.8, 17, body * 0.8)
      if (bug === 'spitter' && heavy) shed(HEAD, 0, MIDDLE.spitter.front, false, throwBy * 1.6, 3.4, 20, 0.1)
      if (lost) shed(legs[0], 0, m.limb, false, throwBy * 1.2, 3, 22, 0.04)
      if (lost & legs[1]) shed(legs[1], 0, m.limb, true, throwBy * 1.1, 2.6, 22, 0.04)
      if (gone) shed(0, gone, m.wing, false, 1, 2.2, 9, 0.02)
    } else if (!missing && roll < 0.68) {
      // A wing goes, and it spirals down on the others.
      const right = Math.random() < 0.5
      shed(whole, right ? 0b1100 : 0b0011, m.front, false, throwBy * 0.7, 2.4, 3, body, right ? 1 : -1)
      shed(0, right ? 0b0011 : 0b1100, m.wing, !right, 0.8, 2.6, 9, 0.02)
    } else {
      // Swatted out of the air, legs up.
      shed(whole, 0b1111, m.front, false, throwBy * 1.5, 0.6, 15, body)
    }
  }

  finish(dt: number, sim: CombatSim) {
    for (const p of this.pieces) {
      if (p.age >= p.life) continue
      p.age += dt
      this.fall(p, dt)
      if (p.age >= p.life || !this.ready) continue
      // It draws itself together and sinks at the end, instead of blinking out.
      const left = Math.min(1, (p.life - p.age) / 0.8)
      const size = p.size * (0.35 + 0.65 * left)
      this.v.copy(p.middle).multiplyScalar(-size).applyQuaternion(p.turn).add(p.at)
      this.v.y -= (1 - left) * 0.12
      const twitch = p.down && p.age < 2.2 && p.parts ? Math.max(0, Math.sin(p.age * 9) - 0.6) * (2.2 - p.age) : 0
      this.add(
        p.bug,
        this.v,
        p.turn,
        size,
        p.buzz && !p.down ? this.time * 70 : twitch * 40,
        p.curl + twitch * 0.5,
        twitch,
        p.down ? 0.85 : 0.25,
        p.parts,
        p.wings,
        0,
        0,
        p.wet,
        p.frozen,
      )
    }
    this.bodies.gorefly.finish()
    this.bodies.spitter.finish()
    this.wings.finish()
    this.drawSlime(sim)
  }

  private fall(p: Piece, dt: number) {
    if (p.down) return
    p.speed.y -= (p.parts ? 13 : 3.2) * dt
    if (p.buzz) {
      // Lopsided wings carry it round and round.
      const a = p.buzz * 9 * dt
      const { x, z } = p.speed
      p.speed.x = x * Math.cos(a) - z * Math.sin(a)
      p.speed.z = x * Math.sin(a) + z * Math.cos(a)
      p.speed.y += 6.5 * dt
      p.spin.y += p.buzz * 26 * dt
    }
    if (!p.parts) p.speed.multiplyScalar(Math.max(0, 1 - 2.4 * dt))
    p.at.addScaledVector(p.speed, dt)
    const spin = p.spin.length()
    if (spin > 0.01)
      p.turn
        .premultiply(this.spun.setFromAxisAngle(this.v.copy(p.spin).multiplyScalar(1 / spin), spin * dt))
        .normalize()
    if (p.at.y > p.rest) return
    p.at.y = p.rest
    if (p.speed.y < -1.6 && p.parts) {
      p.speed.set(p.speed.x * 0.5, p.speed.y * -0.28, p.speed.z * 0.5)
      p.spin.multiplyScalar(0.5)
      p.buzz = 0
      return
    }
    p.speed.set(p.speed.x * 0.86, 0, p.speed.z * 0.86)
    p.spin.multiplyScalar(0.8)
    // What is flat lies flat.
    this.v.set(0, 1, 0).applyQuaternion(p.turn)
    const up = this.v.y >= 0 ? 1 : -1
    this.turn.setFromUnitVectors(this.v, this.grown.set(0, up, 0))
    p.turn.premultiply(this.spun.identity().slerp(this.turn, Math.min(1, dt * 12)))
    if (Math.abs(p.speed.x) + Math.abs(p.speed.z) < 0.08 && Math.abs(this.v.y) > 0.985) p.down = true
  }

  private drawSlime(sim: CombatSim) {
    let n = 0
    for (const pool of sim.flies.puddles) {
      if (!pool.active) continue
      const grow = 1 - Math.pow(1 - Math.min(1, pool.age / 0.28), 3)
      const r = SLIME.radius * 1.22 * (0.4 + 0.6 * grow)
      this.matrix.makeScale(r, 1, r).setPosition(pool.x, 0.034 + n * 0.0006, pool.y)
      this.pools.setMatrixAt(n, this.matrix)
      this.poolShape.setXYZW(n, pool.seed, pool.age, Math.min(1, (SLIME.life - pool.age) / 0.9), 0)
      n++
    }
    this.pools.count = n
    this.pools.visible = n > 0
    if (n) {
      this.pools.material.uniforms.time!.value = this.time
      uploadBatch(this.pools)
      upload(this.poolShape, 0, n)
    }
    let g = 0
    for (const glob of sim.flies.globs) {
      if (!glob.active) continue
      const u = THREE.MathUtils.clamp(glob.age / SLIME.flight, 0, 1)
      const y = glob.from * (1 - u) + 4 * 1.75 * u * (1 - u) + .08
      const dx = glob.toX - glob.x, dz = glob.toY - glob.y
      // Follow the tangent of the actual parabola. The skin stretches
      // along the fall and relaxes at the apex, keeping volume constant.
      const rise = 7 * (1 - 2*u) - glob.from
      const stretch = 1 + Math.min(.25, Math.abs(rise)*.034)
      const waist = 1 / Math.sqrt(stretch)
      this.euler.set(-Math.atan2(rise, Math.hypot(dx,dz)), Math.atan2(dx,dz), u*8, 'YXZ')
      this.turn.setFromEuler(this.euler)
      this.grown.set(waist,waist,stretch)
      this.v.set(glob.x+dx*u, y, glob.y+dz*u)
      this.matrix.compose(this.v,this.turn,this.grown)
      this.globs.setMatrixAt(g++,this.matrix)
    }
    this.globs.count = g
    this.globs.visible = g > 0
    uploadBatch(this.globs)
  }

  clear() {
    for (const p of this.pieces) p.age = p.life
    this.seen.fill(-1)
    this.pools.count = this.globs.count = 0
  }

  dispose() {
    for (const swarm of [this.bodies.gorefly, this.bodies.spitter, this.wings]) swarm.dispose()
    for (const mesh of [this.pools, this.globs]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.dispose()
    }
  }
}

interface Baked {
  name: 'fly' | 'spitter' | 'wings'
  scale: number
  vertices: number
  indices: number
  pivots: number[][]
  position: number
  normal: number
  colour: number
  part: number
  index: number
}

/** One kind of mesh and what each of its instances needs to know. */
class Swarm {
  private readonly room: number
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.MeshStandardMaterial>
  count = 0
  private readonly rows: THREE.InstancedBufferAttribute[]
  private readonly hinges = { value: Array.from({ length: PARTS }, () => new THREE.Vector3()) }

  constructor(name: string, kind: number, room: number) {
    this.room = room
    const geometry = new THREE.InstancedBufferGeometry()
    // Until the real one is here a single point holds its place, so that the program is built with the scene.
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3))
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3))
    geometry.setAttribute('aTone', new THREE.BufferAttribute(new Float32Array(12), 4))
    geometry.setAttribute('aPiece', new THREE.BufferAttribute(new Float32Array(3), 1))
    this.rows = ['iPlace', 'iTurn', 'iPose', 'iLook'].map((key) => {
      const row = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4).setUsage(THREE.DynamicDrawUsage)
      geometry.setAttribute(key, row)
      return row
    })
    geometry.instanceCount = 0
    this.mesh = new THREE.Mesh(geometry, flyMaterial(kind, this.hinges))
    this.mesh.name = name
    this.mesh.frustumCulled = false
    if (kind === 2) this.mesh.renderOrder = 3
  }

  dress(data: ArrayBuffer, base: number, b: Baked) {
    const g = this.mesh.geometry
    const at = new Int16Array(data.slice(base + b.position, base + b.position + b.vertices * 8))
    const place = new Float32Array(b.vertices * 3)
    for (let i = 0; i < b.vertices; i++)
      for (let k = 0; k < 3; k++) place[i * 3 + k] = (at[i * 4 + k]! / 32767) * b.scale
    g.dispose()
    g.setAttribute('position', new THREE.BufferAttribute(place, 3))
    g.setAttribute(
      'normal',
      new THREE.BufferAttribute(new Int8Array(data.slice(base + b.normal, base + b.normal + b.vertices * 4)), 4, true),
    )
    g.setAttribute(
      'aTone',
      new THREE.BufferAttribute(new Uint8Array(data.slice(base + b.colour, base + b.colour + b.vertices * 4)), 4, true),
    )
    g.setAttribute(
      'aPiece',
      new THREE.BufferAttribute(Float32Array.from(new Uint8Array(data, base + b.part, b.vertices)), 1),
    )
    g.setIndex(
      new THREE.BufferAttribute(new Uint16Array(data.slice(base + b.index, base + b.index + b.indices * 2)), 1),
    )
    b.pivots.forEach((p, i) => this.hinges.value[i]?.set(p[0]!, p[1]!, p[2]!))
  }

  add(
    at: THREE.Vector3,
    turn: THREE.Quaternion,
    size: number,
    beat: number,
    curl: number,
    step: number,
    fold: number,
    parts: number,
    swell: number,
    tone: number,
    big: number,
  ) {
    if (this.count === this.room) return
    const i = this.count++
    const [place, spin, pose, look] = this.rows
    place!.setXYZW(i, at.x, at.y, at.z, size)
    spin!.setXYZW(i, turn.x, turn.y, turn.z, turn.w)
    pose!.setXYZW(i, beat % (TAU * 100), curl, step % 1, fold)
    look!.setXYZW(i, parts, swell, tone, big)
  }

  finish() {
    this.mesh.geometry.instanceCount = this.count
    this.mesh.visible = this.count > 0
    if (!this.count) return
    for (const row of this.rows) {
      row.clearUpdateRanges()
      row.addUpdateRange(0, this.count * 4)
      row.needsUpdate = true
    }
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

function flyMaterial(kind: number, hinges: { value: THREE.Vector3[] }) {
  const wing = kind === 2
  const material = new THREE.MeshStandardMaterial({
    roughness: wing ? 0.3 : 0.42,
    metalness: wing ? 0 : 0.12,
    transparent: wing,
    depthWrite: !wing,
    side: wing ? THREE.DoubleSide : THREE.FrontSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.hinges = hinges
    shader.uniforms.kind = { value: kind }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + vertexPars)
      .replace('#include <beginnormal_vertex>', 'pose();\nvec3 objectNormal = spun(iTurn, flyNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = spun(iTurn, flyPoint * iPlace.w) + iPlace.xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTone;\nvarying vec4 vLook;')
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
  vec3 hue = vTone.rgb * vTone.rgb;
  diffuseColor.rgb = hue * ${wing ? '1.' : '1.15'};
  ${wing ? 'diffuseColor.a = mix(.3, .62, vTone.a);' : 'if (vLook.z > 0. && vLook.z < 1.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .3, .02), vLook.z * .4);'}
  if (vLook.z < 0.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .68, .85), .55);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
  ${wing ? 'totalEmissiveRadiance += vec3(.15, .2, .11) * (1. - vTone.a);' : 'totalEmissiveRadiance += hue * smoothstep(.2, .9, vTone.a) * 1.25 + vec3(.45, .8, .05) * vLook.y * vLook.y * .55 * (1. - step(.5, 1. - vTone.g));'}
  // A dark shell needs a lit edge against a dark forest floor.
  float brim = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.);
  totalEmissiveRadiance += vec3(.12, .17, .075) * brim * ${wing ? '.25' : '.7'};
  if (vLook.z > 1.5) totalEmissiveRadiance += vec3(.55, .16, .08);`,
      )
  }
  material.customProgramCacheKey = () => 'fly' + (wing ? 'wing' : '')
  return material
}

function poolMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { time: { value: 0 } },
    vertexShader: /* glsl */ `
attribute vec4 aPool;
varying vec2 vAt;
flat varying vec4 vPool;
void main(){ vAt = position.xz; vPool = aPool; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `
uniform float time;
varying vec2 vAt;
flat varying vec4 vPool;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
void main(){
  float r = length(vAt), a = atan(vAt.y, vAt.x);
  float edge = .74 + .13 * sin(a * 3. + vPool.x) + .08 * sin(a * 7. - vPool.x * 2.) + .06 * sin(a * 12. + vPool.x * 5.);
  float in_ = edge - r;
  if (in_ < 0.) discard;
  float skin = smoothstep(0., .035, in_), rim = smoothstep(.13, .02, in_);
  // Bubbles come up, swell and burst.
  vec2 cellAt = vAt * 5. + vPool.x, id = floor(cellAt);
  float wait = h(id), t = fract(time * (.35 + .4 * wait) + wait * 7.);
  float b = length(fract(cellAt) - .5 - (vec2(h(id + 3.), h(id + 9.)) - .5) * .4), size = .3 * t * step(.45, wait);
  float ring = smoothstep(.05, .0, abs(b - size)) * step(.02, size) * (1. - t);
  float swirl = n(vAt * 4. + vec2(time * .15, vPool.x));
  vec3 c = mix(vec3(.1, .19, .015), vec3(.34, .52, .05), swirl * .7 + rim * .4);
  c += vec3(.5, .8, .12) * (ring * .6 + rim * .28);
  float shine = smoothstep(.62, .75, n(vAt * 6. - vec2(time * .1) + vPool.x)) * .35;
  c += vec3(.8, 1., .6) * shine * (1. - rim);
  gl_FragColor = vec4(c, skin * .86 * vPool.z);
  #include <colorspace_fragment>
}`,
  })
}
