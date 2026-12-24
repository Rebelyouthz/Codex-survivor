import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Pieces } from './landmarks.ts'
import { matte } from './shading.ts'
import { unitStone, weathered } from './nature.ts'
import { beamFragment, beamVertex } from './spoilsView.ts'

/**
 * The fourth map, after the oldest Swedish tale of its kind: the island where the witches met their host.
 * A wood in its last colours under a full moon, a church the sea took, and the hall where the table is laid.
 */
export type Isle = 'witchwood' | 'abbey' | 'blakulla'
export const isle = (site: string): site is Isle => site === 'witchwood' || site === 'abbey' || site === 'blakulla'

const tau = Math.PI * 2
type Random = () => number
type Height = (x: number, z: number) => number

/** Goals, doors and harvest that nothing tall may stand on. The same for every seed. */
const GOALS: Record<Isle, readonly (readonly [number, number, number])[]> = {
  witchwood: [
    [13, 9, 2.6],
    [-16, 23, 4.6],
    [-6, -1, 2],
    [-9, -6, 2],
    [-10, -13, 2],
    [-3, -17, 2],
    [11, -20, 2],
    [16, -9, 2],
    [-18, 8, 2],
    [25, 8, 2],
    [6, 18, 2],
    [-27, -9, 2],
    [-22, -18, 2],
    [26, -18, 2],
    [13, 27, 2],
  ],
  abbey: [
    [-24, -9, 2.6],
    [-16, 23, 4.6],
    [20, -19, 4.6],
    [20, -17, 2],
    [23, -8, 2],
    [19, 3, 2],
    [17, 12, 2],
    [6, 17, 2],
    [-11, 19, 2],
    [-23, 13, 2],
    [-19, -12, 2],
    [6, -8, 2],
    [-28, 8, 2],
    [29, 15, 2],
    [-6, 29, 2],
  ],
  blakulla: [
    [9, 25, 2.6],
    [20, -19, 4.6],
    [-14, 13, 2],
    [-9, 6, 2],
    [-8, -4, 2],
    [-14, -15, 2],
    [-4, -23, 2],
    [14, -17, 2],
    [16, 8, 2],
    [24, 16, 2],
    [7, 22, 2],
    [-26, -11, 2],
    [30, -3, 2],
    [13, 30, 2],
  ],
}
const free = (site: Isle, x: number, z: number, room = 0) =>
  GOALS[site].every(([gx, gz, r]) => Math.hypot(x - gx, z - gz) > r + room)

type Flame = { x: number; y: number; z: number; size: number; tint: number }
type Shaft = { x: number; z: number; tall: number; wide: number; tint: number }

const OAK = 0x4b3324,
  COAL = 0x2a2326,
  IRON = 0x2b2f38,
  WAX = 0xe9dcc0

// ---------------------------------------------------------------- the wood
const PYRE = [-3, -9.5] as const
const CROOKS = [
  [8.6, 4.2],
  [-8.4, 5.6],
  [9.4, -7.4],
  [-15.6, -3.4],
  [3.4, 14.2],
  [-10.6, 15.4],
  [17.8, 1.4],
  [4.6, -16.8],
  [20.6, 17.2],
  [-21.4, 1.6],
  [-14.8, -21.8],
  [21.2, -13.6],
  [-3.2, 27.4],
  [9.6, 31.6],
  [-28.2, 12.6],
  [30.2, -4.8],
] as const
const RUNES = [
  [-7.8, -11.8],
  [1.6, -13.4],
  [-12.6, 8.2],
  [11.4, 13.2],
  [22.4, 3.4],
  [-19.4, -12.4],
  [18.2, -20.6],
  [-24.6, 17.4],
] as const

export function witchwood(p: Pieces, moving: Pieces) {
  const [fx, fz] = PYRE
  // The pyre: a cone of logs in a ring of stones.
  for (let i = 0; i < 13; i++) {
    const a = (i * tau) / 13
    p.add(
      'column',
      i % 3 ? 0x3b2a20 : 0x584030,
      fx + Math.sin(a) * 0.62,
      0.95,
      fz + Math.cos(a) * 0.62,
      0.24,
      2.3,
      0.24,
      a,
      0,
      -0.52,
    )
    p.add(
      'rock',
      i % 2 ? 0x6c6668 : 0x837b78,
      fx + Math.sin(a) * 1.75,
      0.1,
      fz + Math.cos(a) * 1.75,
      0.74,
      0.5,
      0.6,
      a * 3,
    )
  }
  for (const [i, [x, z]] of CROOKS.entries()) {
    const yaw = i * 1.9,
      sx = Math.cos(yaw),
      sz = -Math.sin(yaw)
    // A bent staff with a lantern on a chain.
    p.add('column', OAK, x, 1.35, z, 0.17, 2.75, 0.17, yaw, 0.06)
    p.add('column', OAK, x + sx * 0.28, 2.86, z + sz * 0.28, 0.13, 0.86, 0.13, yaw, -0.95)
    p.add('block', IRON, x + sx * 0.62, 2.66, z + sz * 0.62, 0.34, 0.07, 0.34, yaw)
    p.add('lamp', 0xffb45c, x + sx * 0.62, 2.42, z + sz * 0.62, 0.22, 0.36, 0.22, yaw)
    p.add('block', IRON, x + sx * 0.62, 2.18, z + sz * 0.62, 0.3, 0.06, 0.3, yaw)
  }
  for (const [i, [x, z]] of RUNES.entries()) {
    const yaw = 0.3 * Math.sin(i * 4),
      h = 2.5 + 0.7 * Math.sin(i * 2.3),
      lean = 0.09 * Math.sin(i * 5)
    p.add('stele', i % 2 ? 0x8a8384 : 0x9c918a, x, h * 0.42, z, 1.25, h, 0.6, yaw, lean)
    // The serpent band and its runes, cut deep and still warm.
    const fz2 = Math.cos(yaw) * 0.27,
      fx2 = Math.sin(yaw) * 0.27
    for (let k = 0; k < 6; k++) {
      const u = Math.sin(k * 1.15 + i) * 0.27,
        v = h * (0.2 + k * 0.11)
      p.add(
        'lamp',
        0xff7a3c,
        x + fx2 + Math.cos(yaw) * u,
        v,
        z + fz2 - Math.sin(yaw) * u,
        0.055,
        0.24,
        0.09,
        yaw,
        0.75 * Math.cos(k * 1.15 + i),
      )
    }
  }
  // Nobody holds the brooms. They circle the fire all the same.
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7,
      y = Math.sin(i * 2.4) * 0.55,
      x = Math.sin(a) * 3.3,
      z = Math.cos(a) * 3.3,
      ax = Math.cos(a),
      az = -Math.sin(a)
    moving.add('column', 0x77563a, x, y, z, 0.075, 2, 0.075, a, Math.PI / 2 + 0.12)
    for (let k = 0; k < 5; k++)
      moving.add(
        'column',
        k % 2 ? 0xa67c43 : 0x8a6233,
        x - ax * (1.24 + 0.03 * k) + Math.sin(a) * (k - 2) * 0.05,
        y - 0.14 + 0.03 * Math.sin(k * 3),
        z - az * (1.24 + 0.03 * k) + Math.cos(a) * (k - 2) * 0.05,
        0.1,
        0.72,
        0.1,
        a + (k - 2) * 0.09,
        Math.PI / 2 + 0.12,
      )
    moving.add('block', 0x5b1e1a, x - ax * 0.93, y - 0.11, z - az * 0.93, 0.13, 0.14, 0.16, a)
  }
}

// ---------------------------------------------------------------- the church
const NAVE = 11
/** Which pillars still stand, how high, bay by bay. */
function pillars() {
  const list: { x: number; z: number; h: number; side: number }[] = []
  for (const side of [-1, 1])
    for (let i = -5; i <= 5; i++) {
      const x = side * NAVE,
        z = i * 6.4 + 0.6
      if (!free('abbey', x, z, 1.1) || Math.hypot(x, z) > 36) continue
      const roll = Math.sin(i * 12.9 + side * 4.1) * 0.5 + 0.5
      list.push({ x, z, side, h: roll < 0.24 ? 1.4 + roll * 5 : 6 })
    }
  return list
}
const STAINED = [0xff4d5e, 0x3f8cff, 0xffc04a, 0x46e08a, 0xb064ff]

export function abbey(p: Pieces, moving: Pieces) {
  const stone = 0x7f9690,
    pale = 0x9db0a7
  for (const [n, { x, z, side, h }] of pillars().entries()) {
    p.add('block', stone, x, 0.24, z, 2.2, 0.5, 2.2, 0.03 * n)
    p.add('column', pale, x, h / 2 + 0.4, z, 1.24, h, 1.24)
    for (let k = 0; k < 4; k++) {
      const a = k * (tau / 4) + tau / 8
      p.add(
        'column',
        stone,
        x + Math.sin(a) * 0.62,
        h / 2 + 0.4,
        z + Math.cos(a) * 0.62,
        0.42,
        h * (0.93 + 0.05 * Math.sin(n + k)),
        0.42,
      )
    }
    if (h < 5) {
      // Its upper half lies where it fell.
      const roll = n * 2.1
      if (free('abbey', x - side * 2.6, z + 1.2, 1.4))
        for (let k = 0; k < 2; k++)
          p.add(
            'column',
            pale,
            x - side * (2.1 + k * 1.35),
            0.5,
            z + 0.9 + k * 0.5,
            1.18,
            1.24,
            1.18,
            roll,
            0,
            Math.PI / 2,
          )
      continue
    }
    p.add('block', pale, x, h + 0.52, z, 1.9, 0.42, 1.9)
    p.add('block', stone, x, h + 0.86, z, 2.2, 0.3, 2.2)
    // What is left of the vault: ribs that spring from the pillar and end in the water above.
    for (const [dx, dz, steps] of [
      [-side, 0, 5],
      [0, 1, 4],
      [0, -1, 4],
      [side, 0, 3],
    ] as const) {
      const left = steps - ((n * 7 + steps) % 3 === 0 ? 1 : 0)
      for (let k = 0; k < left; k++) {
        const a = (k + 0.5) * 0.19,
          out = 4.6 * (1 - Math.cos(a)) + 0.35,
          up = 4.6 * Math.sin(a)
        p.add(
          'block',
          k % 2 ? stone : pale,
          x + dx * out,
          h + 0.95 + up,
          z + dz * out,
          0.52,
          1.02,
          0.52,
          Math.atan2(dx, dz),
          0,
          a,
        )
      }
    }
  }
  // The aisle walls: courses of stone round tall windows. Light still finds the glass.
  for (const side of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const x = side * (27.2 - Math.abs(i) * 0.35),
        z = i * 6.4 + 3.8
      if (Math.hypot(x, z) > 37) continue
      const h = 5.2 + 1.6 * Math.sin(i * 3.7 + side)
      if (free('abbey', x, z, 1.6)) {
        p.add('block', stone, x, h * 0.42, z, 1.15, h * 0.86, 2.3, 0.02 * i)
        p.add('block', pale, x, h * 0.87, z, 1.3, 0.3, 2.5, 0.02 * i)
      }
      const wz = z - 3.2
      if (!free('abbey', x, wz, 2) || Math.hypot(x, wz) > 37) continue
      for (let k = 0; k < 3; k++)
        p.add(
          'lamp',
          STAINED[(i + 9 + k * 2 + (side > 0 ? 1 : 0)) % 5]!,
          x,
          2.7 + (k === 1 ? 0.5 : 0),
          wz + (k - 1) * 0.92,
          0.12,
          k === 1 ? 3.7 : 2.7,
          0.62,
        )
      p.add('block', stone, x, 0.55, wz, 1.1, 1.1, 4.1)
      for (const s of [-1, 1]) p.add('block', pale, x, 4.55, wz + s * 0.95, 0.5, 0.36, 2.3, 0, 0, s * 0.74)
    }
  // The altar at the far end, and the bell that came down through the roof.
  for (let k = 0; k < 3; k++)
    p.add('block', k % 2 ? stone : pale, 0, 0.07 + k * 0.13, -20.5, 7.4 - k * 1.3, 0.16, 4.8 - k * 1.1)
  p.add('block', 0x5c6d6c, 0, 0.92, -20.6, 3, 1, 1.25)
  p.add('block', 0xb99a55, 0, 1.45, -20.6, 3.3, 0.1, 1.5)
  p.add('bell', 0x9c7a42, 2.6, 0.78, 25.4, 3.1, 3.1, 3.1, 0.7, 0, 1.18)
  // Lamp fish keep the hours now.
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15 + 0.2 * Math.sin(i * 7),
      r = 3.4 + 0.9 * Math.sin(i * 3.1),
      y = Math.sin(i * 2.7) * 0.8
    moving.add('lens', i % 4 ? 0x7dfff0 : 0xffd98a, Math.sin(a) * r, y, Math.cos(a) * r, 0.44, 0.17, 0.13, a)
    moving.add('cap', 0x49c9cf, Math.sin(a - 0.09) * r, y, Math.cos(a - 0.09) * r, 0.05, 0.26, 0.17, a, -Math.PI / 2)
  }
}

// ---------------------------------------------------------------- the hall
/** Where the four doors stand. */
export const DOORS = [0.62, 2.52, 3.86, 5.66] as const
const DOOR_AT = 35.4
const TABLE_AT = 31.6

function places() {
  const list: { a: number; x: number; z: number }[] = []
  for (let i = 0; i < 74; i++) {
    const a = (i * tau) / 74
    if (DOORS.some((d) => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d))) < 0.17)) continue
    const x = Math.sin(a) * TABLE_AT,
      z = Math.cos(a) * TABLE_AT
    if (free('blakulla', x, z, 2.7)) list.push({ a, x, z })
  }
  return list
}

export function hall(p: Pieces, moving: Pieces) {
  for (const [i, { a }] of places().entries()) {
    // The table goes all the way round, with one chair for everyone who went missing.
    p.arc('block', i % 2 ? 0x56331f : 0x4a2b1b, 0, 0, a, TABLE_AT, 0.98, 2.74, 0.16, 1.9)
    p.arc('block', 0x7d1822, 0, 0, a, TABLE_AT, 1.07, 2.74, 0.03, 0.78)
    if (i % 2) p.arc('block', COAL, 0, 0, a, TABLE_AT, 0.45, 0.34, 0.92, 1.3)
    for (const r of [TABLE_AT - 1.7, TABLE_AT + 1.7]) {
      const back = r < TABLE_AT ? -0.36 : 0.36
      p.arc('block', OAK, 0, 0, a, r, 0.52, 0.92, 0.14, 0.86)
      p.arc('block', OAK, 0, 0, a, r + back, 1.35, 0.92, 1.8, 0.13)
      p.arc('cap', 0x7a5a2c, 0, 0, a, r + back, 2.42, 0.62, 0.42, 0.13)
    }
    // Plates of gold, cups, and something under a cloche.
    p.arc('column', 0xd9ab4e, 0, 0, a, TABLE_AT - 0.62, 1.09, 0.56, 0.05, 0.56)
    p.arc('column', 0xd9ab4e, 0, 0, a, TABLE_AT + 0.62, 1.09, 0.56, 0.05, 0.56)
    p.arc('column', 0xc79335, 0, 0, a + 0.017, TABLE_AT - 0.34, 1.21, 0.17, 0.3, 0.17)
    if (i % 3 === 0) p.arc('column', WAX, 0, 0, a, TABLE_AT, 1.3, 0.16, 0.46, 0.16)
  }
  for (const d of DOORS) {
    const x = Math.sin(d) * DOOR_AT,
      z = Math.cos(d) * DOOR_AT,
      ax = Math.cos(d),
      az = -Math.sin(d)
    for (const s of [-1, 1]) {
      p.add('block', COAL, x + ax * s * 2.3, 3.2, z + az * s * 2.3, 1.05, 6.6, 1.5, d)
      p.add('block', 0xa9793a, x + ax * s * 2.3, 0.5, z + az * s * 2.3, 1.35, 1, 1.8, d)
      p.add('block', 0xa9793a, x + ax * s * 2.3, 6.45, z + az * s * 2.3, 1.35, 0.34, 1.8, d)
      p.add('block', COAL, x + ax * s * 1.22, 7.55, z + az * s * 1.22, 3.4, 0.95, 1.5, d, -s * 0.72)
    }
    p.add('lamp', 0xffe3b0, x, 3.4, z, 3.5, 6.6, 0.12, d)
    // The knocker, larger than a man.
    p.add('hoop', 0xe0a94e, x - Math.sin(d) * 0.5, 3.1, z - Math.cos(d) * 0.5, 2.1, 2.1, 6, d)
  }
  moving.add('hoop', 0x8a6432, 0, 0, 0, 5.2, 5.2, 4, 0, 0, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    moving.arc('column', IRON, 0, 0, a, 2.6, 0, 0.5, 0.13, 0.5)
    moving.arc('column', WAX, 0, 0, a, 2.6, 0.26, 0.15, 0.42, 0.15)
    moving.arc('lamp', 0xffd58a, 0, 0, a, 2.6, 0.55, 0.1, 0.2, 0.1)
    if (i % 3 === 0) moving.arc('block', IRON, 0, 0, a, 1.3, 0, 0.12, 0.1, 2.6)
  }
}

// ---------------------------------------------------------------- fires, shafts, windows
function flames(list: readonly Flame[], clock: { value: number }) {
  const card = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)
  const tones = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 4), 4)
  card.setAttribute('aTone', tones)
  const mesh = new THREE.InstancedMesh(
    card,
    new THREE.ShaderMaterial({
      uniforms: { clock },
      vertexShader: beamVertex,
      fragmentShader: beamFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    list.length,
  )
  const at = new THREE.Matrix4(),
    tint = new THREE.Color()
  for (const [i, f] of list.entries()) {
    mesh.setMatrixAt(i, at.makeScale(f.size * 0.62, f.size, 1).setPosition(f.x, f.y, f.z))
    tint.setHex(f.tint)
    tones.setXYZW(i, tint.r, tint.g, tint.b, -1.15 - 0.13 * Math.sin(i * 7.7))
  }
  mesh.name = 'Fires'
  mesh.renderOrder = 2
  mesh.frustumCulled = false
  return mesh
}

/** Columns of light that lean the way the sun, the moon or a window sends them. */
function shafts(list: readonly Shaft[], clock: { value: number }, lean: number) {
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  const place = new Float32Array(list.length * 4),
    tone = new Float32Array(list.length * 3),
    tint = new THREE.Color()
  for (const [i, s] of list.entries()) {
    place.set([s.x, s.z, s.tall, s.wide], i * 4)
    tint.setHex(s.tint).toArray(tone, i * 3)
  }
  geometry.setAttribute('aPlace', new THREE.InstancedBufferAttribute(place, 4))
  geometry.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 3))
  geometry.instanceCount = list.length
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { clock, lean: { value: lean } },
      vertexShader: /* glsl */ `
        attribute vec4 aPlace; attribute vec3 aTone;
        uniform float clock, lean;
        varying vec2 at; varying vec3 tone;
        void main() {
          at = position.xy;
          float breath = .72 + .28 * sin(clock * .5 + aPlace.x * 1.7 + aPlace.y);
          tone = aTone * breath;
          vec4 foot = viewMatrix * vec4(aPlace.x + lean * aPlace.z * position.y, aPlace.z * position.y, aPlace.y, 1.);
          foot.x += position.x * aPlace.w * (1. - .35 * position.y);
          gl_Position = projectionMatrix * foot;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 at; varying vec3 tone;
        uniform float clock;
        void main() {
          float side = 1. - at.x * at.x;
          float streak = .7 + .3 * sin(at.x * 9. + clock * .23) * sin(at.x * 5.3 - clock * .31);
          gl_FragColor = vec4(tone * side * side * streak * smoothstep(0., .1, at.y) * (1. - at.y) * .5, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  mesh.name = 'Shafts of light'
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  return mesh
}

/** A picture laid on the floor, drawn by the card. It lies over the ground and under everyone's feet. */
function inlay(name: string, radius: number, clock: { value: number }, picture: string, y = 0.012) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: { clock },
      vertexShader:
        'varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 at; uniform float clock;
        float speck(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          float r = length(at), a = atan(at.x, at.y);
          ${picture}
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  mesh.name = name
  mesh.position.y = y
  mesh.renderOrder = 1
  return mesh
}

/** The rose window came down whole. Twelve petals of glass, still lit from under. */
const ROSE = /* glsl */ `
  float petals = r < .3 ? 6. : r < .66 ? 12. : 24.;
  float turn = a / 6.2831853 * petals + (r > .3 && r < .66 ? .5 : 0.);
  float id = floor(turn), across = abs(fract(turn) - .5);
  float ring = r < .3 ? 0. : r < .66 ? 1. : 2.;
  float px = fwidth(r) * 1.3;
  float lead = min(min(abs(r - .3), abs(r - .66)), min(abs(r - .93), abs(r - .12)));
  float bar = (.5 - across) * r * 6.2831853 / petals;
  float arch = ring == 1. ? abs(length(vec2(across * 2.2, max(r - .5, 0.) * 5.)) - .86) * .16 : 1.;
  float glass = smoothstep(.008, .008 + px, min(min(lead, bar), arch)) * (1. - smoothstep(.93, .93 + px, r));
  float pick = speck(vec2(mod(id, 3.), ring));
  vec3 tint = ring == 0. ? vec3(1., .72, .2) : pick < .34 ? vec3(.95, .1, .2) : pick < .67 ? vec3(.12, .34, 1.) : vec3(.1, .8, .5);
  if (r < .12) tint = vec3(1., .9, .6);
  // Old glass is never even, and the water above moves the light.
  float cloudy = .62 + .38 * sin(at.x * 21. + sin(at.y * 17.)) * sin(at.y * 19. + sin(at.x * 13.));
  float wave = .5 + .5 * sin(r * 13. - clock * .9 + sin(a * 3. + clock * .4));
  vec3 lit = tint * cloudy * (.34 + .5 * wave * wave);
  vec3 stone = vec3(.055, .075, .078) * (.7 + .5 * speck(floor(vec2(a * 14., r * 26.))));
  gl_FragColor = vec4(mix(stone, lit, glass), (1. - smoothstep(.985, 1., r)) * (glass > .5 ? .86 : .95));`

/** A black sun with its crown burning round it. */
const SUN = /* glsl */ `
  float edge = .5;
  float swirl = sin(a * 5. + clock * .35 + sin(a * 3. - clock * .22) * 1.3) * .5 + sin(a * 11. - clock * .6) * .26 + sin(a * 23. + clock * .9) * .13;
  float reach = max(0., r - edge) * (3.6 - 1.5 * swirl);
  float crown = exp(-reach * 2.6) * step(edge, r) + exp(-abs(r - edge) * 95.) * 1.3;
  float rays = pow(.5 + .5 * sin(a * 12.), 9.) * smoothstep(1., .55, r) * step(edge, r) * .5;
  float ring = exp(-abs(r - .93) * 130.) * .75 * step(.12, fract(a / 6.2831853 * 24.));
  float marks = exp(-abs(r - .86) * 60.) * step(.8, fract(a / 6.2831853 * 48. + .4)) * .7;
  float disc = 1. - smoothstep(edge - .012, edge, r);
  vec3 fire = mix(vec3(1., .16, .03), vec3(1., .8, .45), clamp(crown * .8, 0., 1.));
  vec3 lit = fire * (crown + rays * .8) + vec3(1., .5, .16) * (ring + marks);
  float cover = max(disc * .94, clamp(crown * .9 + rays * .5 + ring + marks, 0., 1.));
  gl_FragColor = vec4(lit * (.82 + .18 * sin(clock * 1.7)), cover * (1. - smoothstep(.97, 1., r)));`

/** Leaves that let go. They fall round Liv and nowhere else, so a hundred of them are a whole wood. */
function leafFall(random: Random, clock: { value: number }, centre: { value: THREE.Vector2 }) {
  const count = 130
  const geometry = new THREE.InstancedBufferGeometry()
  // Two halves with a fold along the middle.
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -1, 0.5, 0.18, 0, 0, 0, 1, -0.5, 0.18, 0], 3),
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  const seeds = new Float32Array(count * 4),
    tones = new Float32Array(count * 3),
    tint = new THREE.Color()
  for (let i = 0; i < count; i++) {
    seeds.set([random() * 30, random() * 30, random(), random()], i * 4)
    tint.setHex([0xd8401f, 0xf08a24, 0xffc044, 0x9c2438][i % 4]!).multiplyScalar(0.7 + random() * 0.5)
    tint.toArray(tones, i * 3)
  }
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4))
  geometry.setAttribute('aTone', new THREE.InstancedBufferAttribute(tones, 3))
  geometry.instanceCount = count
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { clock, centre },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec4 aSeed; attribute vec3 aTone;
        uniform float clock; uniform vec2 centre;
        varying vec3 tone;
        void main() {
          float fall = .55 + aSeed.z * .5, life = fract(aSeed.w + clock * fall * .1);
          float y = 8. * (1. - life), t = clock * (1.1 + aSeed.z) + aSeed.w * 40.;
          vec2 p = aSeed.xy + vec2(clock * .75, clock * .28) + vec2(sin(t), cos(t * .8)) * .8;
          p = mod(p - centre + 15., 30.) - 15. + centre;
          float ax = sin(t * 1.3) * 1.1, ay = t * .9;
          vec3 v = position * (.13 + aSeed.z * .08) * smoothstep(0., .06, life) * (1. - smoothstep(.985, 1., life));
          v.yz = mat2(cos(ax), sin(ax), -sin(ax), cos(ax)) * v.yz;
          v.xz = mat2(cos(ay), sin(ay), -sin(ay), cos(ay)) * v.xz;
          tone = aTone * (.62 + .38 * abs(cos(ax)));
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x + v.x, y + v.y + .05, p.y + v.z, 1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 tone;
        void main() {
          gl_FragColor = vec4(tone, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.name = 'Falling leaves'
  mesh.frustumCulled = false
  return mesh
}

/** Six-sided columns of cooled rock, shoulder to shoulder round the hall. */
function basalt(random: Random, radius: number, stone: THREE.Material) {
  const count = 300
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.98, 1, 1, 6).translate(0, 0.5, 0), stone, count)
  const at = new THREE.Object3D(),
    tint = new THREE.Color()
  let n = 0
  for (let row = 0; row < 3; row++) {
    const r = radius + 2.6 + row * 1.7,
      ring = Math.floor((r * tau) / 2.15)
    for (let i = 0; i < ring && n < count; i++) {
      const a = ((i + row * 0.5) / ring) * tau
      if (row === 0 && DOORS.some((d) => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d))) < 0.09)) continue
      at.position.set(Math.sin(a) * r, -0.4, Math.cos(a) * r)
      at.rotation.set((random() - 0.5) * 0.05, random() * 0.3, (random() - 0.5) * 0.05)
      at.scale.set(1.22, (1.6 + row * 1.9) * (0.75 + 0.5 * random()) + 0.9 * Math.sin(a * 7), 1.22)
      at.updateMatrix()
      mesh.setMatrixAt(n, at.matrix)
      mesh.setColorAt(n++, tint.setHex(0x4a4045).multiplyScalar(0.7 + random() * 0.6))
    }
  }
  mesh.count = n
  mesh.name = 'Basalt'
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** Everything on the isle that is not a stone on the ground. `watch` are the layers the ground window may trim. */
export function isleScenery(
  site: Isle,
  random: Random,
  clock: { value: number },
  centre: { value: THREE.Vector2 },
  radius: number,
  cutAway: (material: THREE.Material) => void,
) {
  const group = new THREE.Group()
  group.name = 'isle'
  const fires: Flame[] = [],
    rays: Shaft[] = [],
    trimmed: THREE.InstancedMesh[] = []
  if (site === 'witchwood') {
    const [x, z] = PYRE
    for (const [dx, dz, size] of [
      [0, 0, 4.4],
      [0.5, 0.35, 3.1],
      [-0.55, 0.2, 2.8],
      [0.1, -0.5, 3.4],
    ] as const)
      fires.push({ x: x + dx, y: 0.35, z: z + dz, size, tint: 0xff7a24 })
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = 6 + i * 2.2
      rays.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, tall: 9, wide: 1.5 + random() * 1.2, tint: 0x3d4f80 })
    }
    group.add(leafFall(random, clock, centre), shafts(rays, clock, -0.42))
  } else if (site === 'abbey') {
    for (const { x, z, h, side } of pillars()) {
      if (h < 5) continue
      for (let k = 0; k < 3; k++)
        fires.push({
          x: x - side * (1.25 + 0.2 * k),
          y: 0.72 + 0.12 * (k % 2),
          z: z + (k - 1) * 0.34,
          size: 0.42,
          tint: 0x62ffe6,
        })
    }
    for (let i = -3; i <= 3; i++) fires.push({ x: i * 0.42, y: 1.52, z: -20.6, size: 0.55, tint: 0xffb45a })
    for (let i = 0; i < 13; i++)
      rays.push({
        x: (random() - 0.5) * 44,
        z: (i / 12 - 0.5) * 56,
        tall: 10,
        wide: 1.2 + random() * 1.5,
        tint: [0x1c6f7c, 0x175f80, 0x2a8a80][i % 3]!,
      })
    // The window sends its own colours up through the water.
    for (const [i, tint] of [0x8c2436, 0x224f9c, 0x8a6a24, 0x1f7a52].entries())
      rays.push({ x: Math.cos(i * 1.57 + 0.5) * 3.2, z: Math.sin(i * 1.57 + 0.5) * 3.2, tall: 6.5, wide: 1.5, tint })
    group.add(inlay('Rose window', 6.2, clock, ROSE), shafts(rays, clock, 0.34))
  } else {
    for (const [i, { a }] of places().entries()) {
      if (i % 3 === 0)
        fires.push({ x: Math.sin(a) * TABLE_AT, y: 1.5, z: Math.cos(a) * TABLE_AT, size: 0.62, tint: 0xffa23c })
    }
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      fires.push({ x: Math.sin(a) * 7.72, y: 0.3, z: Math.cos(a) * 7.72, size: 0.46, tint: 0xff7a2c })
    }
    const stone = matte(new THREE.MeshStandardMaterial({ roughness: 0.94, flatShading: true }))
    cutAway(stone)
    const walls = basalt(random, radius, weathered(stone, { map: 'rock', span: 2.4, settles: false }))
    trimmed.push(walls)
    group.add(inlay('Black sun', 7.4, clock, SUN), walls)
  }
  if (fires.length) {
    const mesh = flames(fires, clock)
    if (fires.length > 12) mesh.userData.wide = true
    group.add(mesh)
  }
  return { group, trimmed }
}

// ---------------------------------------------------------------- low things on the ground
type Layer = (
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  capacity: number,
  fill: (dummy: THREE.Object3D, color: THREE.Color, index: number) => boolean,
) => THREE.InstancedMesh

/**
 * The stone maze on the island is real: seven rounds of beach pebbles that sailors walked for wind. Every wall is a
 * ring with one opening, and the openings lie on opposite sides.
 */
function maze(random: Random) {
  const spots: { x: number; z: number; s: number }[] = []
  for (let ring = 0; ring < 5; ring++) {
    const r = 3.5 + ring * 0.86,
      gate = ring % 2 ? 0 : Math.PI,
      n = Math.floor((r * tau) / 0.42)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * tau
      if (Math.abs(Math.atan2(Math.sin(a - gate), Math.cos(a - gate))) < 0.5 / r) continue
      const w = r + (random() - 0.5) * 0.09
      spots.push({ x: Math.sin(a) * w, z: Math.cos(a) * w, s: 0.17 + random() * 0.08 })
    }
    // A short wall sends the walker the long way round.
    if (ring < 4)
      for (let k = 1; k < 3; k++) {
        const a = gate + 0.62 / r + 0.13
        spots.push({ x: Math.sin(a) * (r + k * 0.29), z: Math.cos(a) * (r + k * 0.29), s: 0.19 })
      }
  }
  return spots
}

function ribbon(random: Random) {
  const at: number[] = [],
    hues: number[] = [],
    index: number[] = []
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7,
      x = Math.sin(a) * 0.1,
      z = Math.cos(a) * 0.1,
      tall = 0.7 + random() * 0.5,
      wide = 0.05
    const j = at.length / 3
    for (let k = 0; k < 4; k++) {
      const t = k / 3,
        w = wide * (k === 3 ? 0.15 : 1 - 0.3 * t),
        out = 0.05 + 0.2 * t * t
      const cx = x + Math.sin(a) * out,
        cz = z + Math.cos(a) * out
      at.push(
        cx - Math.cos(a) * w,
        tall * t,
        cz + Math.sin(a) * w,
        cx + Math.cos(a) * w,
        tall * t,
        cz - Math.sin(a) * w,
      )
      for (let s = 0; s < 2; s++) hues.push(0.16 + 0.84 * t, 0.3 + 0.7 * t, 0.3 + 0.7 * t)
      if (k < 3) index.push(j + k * 2, j + k * 2 + 1, j + k * 2 + 2, j + k * 2 + 2, j + k * 2 + 1, j + k * 2 + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(hues, 3))
  g.computeVertexNormals()
  return g
}

function toadstool() {
  const paint = (g: THREE.BufferGeometry, hex: number) => {
    const c = new THREE.Color(hex),
      n = g.getAttribute('position').count
    g.deleteAttribute('uv')
    g.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3),
    )
    return g.index ? g.toNonIndexed() : g
  }
  const cap = new THREE.LatheGeometry(
    [
      [0.02, 0.62],
      [0.46, 0.55],
      [0.5, 0.62],
      [0.36, 0.86],
      [0, 0.98],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    9,
  )
  const parts = [
    paint(new THREE.CylinderGeometry(0.1, 0.15, 0.64, 6).translate(0, 0.32, 0), 0xe8dfcf),
    paint(cap, 0xffffff),
  ]
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      r = i ? 0.3 : 0.05
    parts.push(
      paint(
        new THREE.OctahedronGeometry(0.065)
          .scale(1, 0.5, 1)
          .translate(Math.cos(a) * r, 0.96 - r * r * 1.5, Math.sin(a) * r),
        0xfff6e6,
      ),
    )
  }
  return mergeGeometries(parts)!
}

export function isleDressing(site: Isle, random: Random, height: Height, layer: Layer) {
  const spot = (inner: number, outer: number) => {
    const a = random() * tau,
      r = inner + Math.sqrt(random()) * (outer - inner)
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  }
  const rock = () =>
    weathered(matte(new THREE.MeshStandardMaterial({ roughness: 0.93, vertexColors: true })), {
      map: 'rock',
      span: 1.7,
    })
  const pebble = (seed: number, flat: number) =>
    unitStone(seed, 1, flat, 0.85, { round: 0.75, steps: 3 }).scale(2, 2, 2)
  if (site === 'witchwood') {
    const stones = maze(random)
    const walls = layer('Stone maze', pebble(53, 0.8), rock(), stones.length, (dummy, color, i) => {
      const s = stones[i]
      if (!s) return false
      dummy.position.set(s.x, 0.02, s.z)
      dummy.rotation.y = random() * tau
      dummy.scale.set(s.s * 1.15, s.s, s.s)
      color.setHex(0xb9aca6).multiplyScalar(0.72 + random() * 0.45)
      return true
    })
    let cx = 0,
      cz = 0,
      left = 0
    const caps = layer(
      'Toadstools',
      toadstool(),
      new THREE.MeshLambertMaterial({ vertexColors: true }),
      260,
      (dummy, color) => {
        if (left-- <= 0) {
          ;[cx, cz] = spot(8.6, 42)
          left = 2 + Math.floor(random() * 5)
        }
        const x = cx + (random() - 0.5) * 1.3,
          z = cz + (random() - 0.5) * 1.3
        dummy.position.set(x, height(x, z) - 0.03, z)
        dummy.rotation.set((random() - 0.5) * 0.4, random() * tau, 0)
        dummy.scale.setScalar(0.22 + random() ** 2 * 0.4)
        color.setHex(0xc0301c).multiplyScalar(0.8 + random() * 0.4)
        return true
      },
    )
    return { meshes: [walls, caps] }
  }
  if (site === 'abbey') {
    const weed = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
    const tones = [0x1f7f6a, 0x2f9c86, 0x7a4d8f, 0x38b8a6]
    const kelp = layer('Sea grass', ribbon(random), weed, 2300, (dummy, color, i) => {
      const [x, z] = spot(7, 44)
      // It has taken the aisles and left the middle of the church alone.
      const aisle = Math.abs(Math.abs(x) - NAVE) < 2.6 || Math.abs(x) > 18
      if (random() > (aisle ? 0.95 : 0.1)) return false
      const patch = Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 0.6 - x * 0.3)
      if (patch < -0.35) return false
      dummy.position.set(x, height(x, z) - 0.03, z)
      dummy.rotation.y = random() * tau
      dummy.scale.setScalar((0.7 + random() * 0.9) * (0.8 + Math.max(0, patch) * 0.6))
      color.setHex(tones[i % 4]!).multiplyScalar(0.9 + random() * 0.6)
      return true
    })
    const chips = layer('Fallen masonry', pebble(59, 0.6), rock(), 330, (dummy, color) => {
      const [x, z] = spot(6.8, 42)
      const s = 0.08 + random() ** 2.3 * 0.42
      dummy.position.set(x, height(x, z) - s * 0.12, z)
      dummy.rotation.set((random() - 0.5) * 0.3, random() * tau, 0)
      dummy.scale.set(s * (1 + random()), s * 0.6, s)
      color.setHex(0x9fb5ac).multiplyScalar(0.6 + random() * 0.45)
      return true
    })
    return { meshes: [kelp, chips], sway: weed }
  }
  const slag = layer('Slag', pebble(67, 0.62), rock(), 420, (dummy, color) => {
    const [x, z] = spot(8.4, 42)
    const s = 0.08 + random() ** 2.4 * 0.44
    dummy.position.set(x, height(x, z) - s * 0.1, z)
    dummy.rotation.set((random() - 0.5) * 0.5, random() * tau, 0)
    dummy.scale.set(s * (1 + random() * 0.8), s * (0.6 + random() * 0.4), s)
    color.setHex(0x5a4d52).multiplyScalar(0.6 + random() * 0.55)
    return true
  })
  // Sinners' candles: every one was lit for somebody.
  const candles = layer(
    'Candles',
    new THREE.CylinderGeometry(0.5, 0.56, 1, 7).translate(0, 0.5, 0),
    new THREE.MeshLambertMaterial(),
    24,
    (dummy, color, i) => {
      const a = (i * tau) / 24
      if (i >= 24) return false
      dummy.position.set(Math.sin(a) * 7.72, 0, Math.cos(a) * 7.72)
      dummy.scale.set(0.2, 0.32, 0.2)
      color.setHex(WAX)
      return true
    },
  )
  return { meshes: [slag, candles] }
}

// ---------------------------------------------------------------- the ground itself
let cracks: THREE.DataTexture | undefined
/** How far every spot of nine metres of cooled lava is from the nearest crack. Worked out once, wraps at the edges. */
export function crackMap() {
  if (cracks) return cracks
  const size = 256,
    cells = 7
  // The pattern repeats after seven cells: forty-nine seeds, each asked for thousands of times.
  const seeds = new Float64Array(cells * cells * 4)
  for (let y = 0; y < cells; y++)
    for (let x = 0; x < cells; x++)
      for (let k = 1; k < 4; k++) {
        const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453
        seeds[(y * cells + x) * 4 + k] = s - Math.floor(s)
      }
  const seedOf = (x: number, y: number, k: number) =>
    seeds[(((y + cells) % cells) * cells + ((x + cells) % cells)) * 4 + k]!
  const bytes = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i / size) * cells,
        v = (j / size) * cells,
        cu = Math.floor(u),
        cv = Math.floor(v)
      let one = 9,
        two = 9,
        mine = 0
      for (let y = -1; y <= 1; y++)
        for (let x = -1; x <= 1; x++) {
          const px = cu + x + 0.12 + 0.76 * seedOf(cu + x, cv + y, 1),
            py = cv + y + 0.12 + 0.76 * seedOf(cu + x, cv + y, 2)
          const d = Math.hypot(px - u, py - v)
          if (d < one) {
            two = one
            one = d
            mine = seedOf(cu + x, cv + y, 3)
          } else if (d < two) two = d
        }
      bytes.set([Math.min(255, (two - one) * 320), mine * 255, Math.min(255, one * 200), 255], (j * size + i) * 4)
    }
  cracks = new THREE.DataTexture(bytes, size, size)
  cracks.name = 'cracks'
  cracks.wrapS = cracks.wrapT = THREE.RepeatWrapping
  cracks.magFilter = THREE.LinearFilter
  cracks.minFilter = THREE.LinearMipmapLinearFilter
  cracks.generateMipmaps = true
  cracks.userData.shared = true
  cracks.needsUpdate = true
  return cracks
}

/** Colour of the three grounds. `trodden` is the field of turf.ts, `hollow` and `grain` come from terrain.ts. */
export const ISLE_GROUND = {
  leaf: /* glsl */ `diffuseColor.rgb*=mix(.66,1.24,lightPatch);
    float litter=.62+.2*hollow-.75*trodden.z;
    for(int k=0;k<2;k++){
      vec2 q=groundAt*(k==0?2.7:3.9)+float(k)*7.31,id=floor(q);
      vec3 h=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453);
      if(h.z>litter)continue;
      vec2 at=fract(q)-.5-(h.xy-.5)*.36;
      float t=h.z*41.;at=mat2(cos(t),sin(t),-sin(t),cos(t))*at;
      float blade=.15*(1.-at.x*at.x*9.)-abs(at.y);
      float leaf=smoothstep(0.,.035,blade);
      vec3 tone=mix(vec3(.31,.045,.025),vec3(.62,.27,.055),h.x*h.x)*(.55+.6*h.y)*mix(.72,1.12,lightPatch);
      tone*=1.-.35*(1.-smoothstep(.0,.02,abs(at.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*smoothstep(-.09,0.,blade)),tone,leaf*.92);
    }`,
  flood: /* glsl */ `float t=seasonTime*.7;
    vec2 p=groundAt*2.05+trodden.xy*.8;
    float q1=sin(p.x*1.9+sin(p.y*1.3+t)*1.4+t*.7),q2=sin(p.y*2.1+sin(p.x*1.1-t*.8)*1.5),q3=sin((p.x+p.y)*1.5+q1*.9-t);
    float web=1.-abs(q1*.42+q2*.36+q3*.36);web*=web;web*=web;web*=.55+.45*web;
    float deep=smoothstep(-1.1,.9,hollow);
    diffuseColor.rgb*=mix(vec3(.62,.86,.86),vec3(.24,.5,.55),deep);
    // Small lives in the water that shine when something moves them.
    vec2 cell=floor(groundAt*9.);float spark=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    vec2 inCell=fract(groundAt*9.)-.5;
    float star=smoothstep(.2,.0,length(inCell))*step(.62,spark)*(.55+.45*sin(seasonTime*3.+spark*40.));
    float stir=clamp(trodden.z*1.1+length(trodden.xy)*.55,0.,1.);
    vec3 alive=vec3(.05,.72,.66)*stir*stir*(.42+.5*web)+vec3(.35,1.,.9)*star*(stir*1.5+.05*deep)
      +vec3(.022,.15,.155)*web*(.2+.8*lightPatch)*(.35+.65*deep);`,
  ember: /* glsl */ `diffuseColor.rgb*=mix(.72,1.16,lightPatch);
    vec4 c1=texture2D(crackMap,groundAt*.111),c2=texture2D(crackMap,groundAt.yx*.043+.37);
    diffuseColor.rgb*=.72+.5*c1.g;
    float vein=min(c1.r+.02,c2.r*1.5);
    // The rock is thin in some places and thick in others.
    float thin=smoothstep(.1,2.1,hollow*.7+sin(groundAt.x*.17+1.3)*sin(groundAt.y*.13)*1.3);
    float stir=clamp(trodden.z*.8+length(trodden.xy)*.5,0.,1.);
    float beat=.72+.28*sin(seasonTime*.9+c2.g*9.+groundAt.x*.3);
    float wide=mix(.045,.12,thin)*(1.+stir*1.6);
    float melt=1.-smoothstep(wide*.35,wide,vein),haze=exp(-vein*mix(16.,7.,thin));
    float heat=(melt*1.05+haze*.34*thin)*beat*mix(.1,.9,thin)+stir*haze*.8;
    diffuseColor.rgb*=1.-.8*melt;
    vec3 alive=mix(vec3(.62,.05,.01),vec3(1.5,.5,.09),clamp(heat*.9,0.,1.))*heat+vec3(1.4,.75,.3)*melt*melt*thin*beat*.35
      +vec3(.9,.16,.03)*smoothstep(.5,1.,trodden.w)*(.35+.4*haze);`,
} as const
