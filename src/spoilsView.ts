import { contactLight } from './impactLight.ts'
import { upload, uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mediaFile } from './media.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { SHRINE_REACH, SHRINE_TICKS } from './shrines.ts'
import { CACHE_TICKS, ROCKFALL, TRAP } from './spoils.ts'
import { SHATTER } from './urns.ts'
import type { CombatSim, Enemy, Pickup } from './combat.ts'
import type { Omens } from './omens.ts'
import { ALTAR, CHEST_TICKS, TEMPERS, outsideFlame, secondFlame, trialSite, type WarChest } from './champions.ts'
import { loadProps, PropBatch, propMaterial } from './props.ts'
import { RUNE_COLORS } from './runes.ts'
import { hewnStone, weathered } from './nature.ts'
import { GOODS, isGood, type Good } from './goods.ts'
import { SPECIES } from './bestiary.ts'

/**
 * Caches, traps and the parts that lie on the ground share one material. Each vertex carries
 * its own colour and lit vertices take the light of the instance. The one escaping scarab
 * wears the textured body from the desert chapter, gilded for the hunt.
 */
const TAU = Math.PI * 2
const SEEN = 21
/** Pillars of light and flames that can stand at once. */
const LIGHTS = 36

type Paint = (x: number, y: number, z: number) => THREE.ColorRepresentation
const ink = new THREE.Color()

/** Give a piece its colours. `lit` marks the vertices that glow in the colour of the instance. */
export function paint(geometry: THREE.BufferGeometry, tone: Paint | THREE.ColorRepresentation, lit = 0) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  flat.deleteAttribute('uv')
  flat.computeVertexNormals()
  const at = flat.getAttribute('position')
  const colors = new Float32Array(at.count * 3)
  // One colour per face keeps the facets clean.
  for (let i = 0; i < at.count; i += 3) {
    const x = (at.getX(i) + at.getX(i + 1) + at.getX(i + 2)) / 3,
      y = (at.getY(i) + at.getY(i + 1) + at.getY(i + 2)) / 3,
      z = (at.getZ(i) + at.getZ(i + 1) + at.getZ(i + 2)) / 3
    ink.set(typeof tone === 'function' ? tone(x, y, z) : tone)
    for (let k = 0; k < 3; k++) ink.toArray(colors, (i + k) * 3)
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  flat.setAttribute('aLit', new THREE.BufferAttribute(new Float32Array(at.count).fill(lit), 1))
  return flat
}
export const cube = (w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y, z)
/** A steady stream for shapes, so every visit sees the same stones. */
function shaper(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Field stone for the foot of things, low in corners since it is painted face by face. */
const hewn = (seed: number, w: number, h: number, d: number, steps = 3) => {
  const g = hewnStone(seed, w, h, d, { round: 0.7, cuts: 7, steps })
  g.deleteAttribute('color')
  return g
}

/** An iron cauldron of burning pitch on three stones. Whoever set it here meant to come back for it. */
export function bloomGeometry() {
  const parts: THREE.BufferGeometry[] = []
  const line = (points: [number, number][]) => points.map(([x, y]) => new THREE.Vector2(x, y))
  const pot = new THREE.LatheGeometry(
    line([
      [0.02, 0.16],
      [0.26, 0.18],
      [0.41, 0.31],
      [0.45, 0.47],
      [0.4, 0.62],
      [0.35, 0.68],
      [0.41, 0.72],
      [0.43, 0.77],
      [0.38, 0.78],
      [0.32, 0.7],
    ]),
    12,
  )
  parts.push(
    paint(pot, (x, y, z) => (y > 0.7 ? '#6a625c' : Math.sin(x * 21 + z * 17 + y * 9) > 0.55 ? '#4d382c' : '#2c2b31')),
  )
  // The pitch, crusted over and cracked, glows from below.
  parts.push(
    paint(
      new THREE.LatheGeometry(
        line([
          [0.36, 0.69],
          [0.24, 0.735],
          [0.1, 0.76],
          [0, 0.765],
        ]).reverse(),
        10,
      ),
      '#401204',
      1,
    ),
  )
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      r = 0.08 + 0.035 * i
    parts.push(
      paint(
        new THREE.IcosahedronGeometry(0.08, 0).scale(1.3, 0.5, 1).translate(Math.cos(a) * r, 0.752, Math.sin(a) * r),
        '#1b1513',
        0.12,
      ),
    )
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.4
    parts.push(
      paint(
        new THREE.CylinderGeometry(0.035, 0.05, 0.26, 4).rotateX(0.24).translate(0, 0.14, 0.34).rotateY(a),
        '#25242a',
      ),
      paint(
        hewn(211 + i, 0.34, 0.2, 0.28, 2)
          .translate(0, 0.05, 0.43)
          .rotateY(a),
        '#6c675f',
      ),
    )
  }
  for (const side of [-1, 1])
    parts.push(
      paint(new THREE.TorusGeometry(0.09, 0.022, 3, 6).rotateY(Math.PI / 2).translate(side * 0.46, 0.57, 0), '#55504d'),
    )
  // Charred logs under it, still red along their edges.
  for (let i = 0; i < 4; i++) {
    const a = i * 1.62 + 0.2
    parts.push(
      paint(
        new THREE.CylinderGeometry(0.045, 0.055, 0.62, 4, 1, true)
          .rotateZ(Math.PI / 2 - 0.22)
          .translate(0.2, 0.09, 0)
          .rotateY(a),
        '#231b18',
      ),
      paint(
        new THREE.OctahedronGeometry(0.055).translate(Math.cos(a) * 0.16, 0.06, Math.sin(a) * 0.16),
        '#3a0f04',
        0.9,
      ),
    )
  }
  return mergeGeometries(parts)!
}

export function stoneGeometry() {
  const parts: THREE.BufferGeometry[] = []
  const menhir = new THREE.CylinderGeometry(0.21, 0.42, 2.1, 9, 9).translate(0, 1.05, 0)
  const at = menhir.getAttribute('position')
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i)
    const twist = y * 0.26
    const x = at.getX(i),
      z = at.getZ(i)
    const swell = 1 + 0.1 * Math.sin(y * 5.1)
    at.setXYZ(
      i,
      (x * Math.cos(twist) - z * Math.sin(twist)) * swell,
      y,
      (x * Math.sin(twist) + z * Math.cos(twist)) * swell * 0.8,
    )
  }
  parts.push(paint(menhir, (_x, y) => (y > 1.7 ? '#8b93a6' : y > 0.8 ? '#646d84' : '#454d62')))
  // Copper bands, a crown of prongs and the spark they hold between them.
  for (const [y, r] of [
    [0.52, 0.42],
    [1.5, 0.31],
  ] as const)
    parts.push(paint(new THREE.TorusGeometry(r, 0.035, 5, 14).rotateX(Math.PI / 2).translate(0, y, 0), '#b06c35'))
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.4
    parts.push(
      paint(new THREE.ConeGeometry(0.045, 0.55, 4).rotateX(-0.3).translate(0, 2.3, 0.21).rotateY(a), (_x, y) =>
        y > 2.4 ? '#ffc48a' : '#a4622f',
      ),
    )
  }
  parts.push(paint(new THREE.OctahedronGeometry(0.15).scale(1, 1.4, 1).translate(0, 2.46, 0), '#1a3a58', 1.5))
  // Runes cut into the faces.
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.62
    for (let k = 0; k < 3; k++) {
      const y = 0.82 + k * 0.26
      parts.push(
        paint(cube(0.035, 0.17, 0.02, 0, y, 0.31 - y * 0.045).rotateY(a), '#17304a', 1),
        paint(
          new THREE.BoxGeometry(0.025, 0.11, 0.02)
            .rotateZ(k % 2 ? 0.8 : -0.8)
            .translate(0.036, y + 0.03, 0.31 - y * 0.045)
            .rotateY(a),
          '#17304a',
          1,
        ),
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.13
    parts.push(
      paint(hewn(230 + i, 0.32, 0.2, 0.26, 2).translate(Math.cos(a) * 0.48, 0.05, Math.sin(a) * 0.48), '#565c6c'),
    )
  }
  return mergeGeometries(parts)!
}

export function teethGeometry() {
  const random = shaper(97)
  const parts: THREE.BufferGeometry[] = []
  // Broken ground, not a plate: slabs of dark earth pushed up by what grows beneath.
  for (let i = 0; i < 10; i++) {
    const a = i * 2.39996,
      r = 0.36 * Math.sqrt(i)
    parts.push(
      paint(
        hewn(240 + i, 0.86, 0.17, 0.66)
          .rotateY(a)
          .rotateZ((random() - 0.5) * 0.3)
          .translate(Math.cos(a) * r, 0.02, Math.sin(a) * r),
        (_x, y) => (y > 0.06 ? '#5a4236' : '#37291f'),
      ),
    )
  }
  for (let i = 0; i < 12; i++) {
    const r = i ? 0.42 + 0.66 * Math.sqrt((i - 0.5) / 11) : 0,
      a = i * 2.39996,
      tall = (1.24 - r * 0.42) * (0.82 + 0.36 * random()),
      girth = 0.145 + 0.045 * random()
    const fang = new THREE.ConeGeometry(girth, tall, 7, 4).translate(0, tall / 2, 0)
    const at = fang.getAttribute('position')
    // Every fang curls inward: what lands here does not slide off.
    for (let v = 0; v < at.count; v++) at.setX(v, at.getX(v) - 0.3 * (at.getY(v) / tall) ** 2 * tall)
    parts.push(
      paint(fang, (_x, y) =>
        y > tall * 0.8 ? '#fff3d6' : y > tall * 0.55 ? '#dcc59c' : y > tall * 0.2 ? '#b08c5f' : '#6e4d34',
      )
        .rotateZ(-0.12 - 0.3 * r)
        .rotateY(-a)
        .translate(Math.cos(a) * r, 0, Math.sin(a) * r),
    )
    // A thin vein down each fang fills when the bed has fed.
    const vein = cube(0.03, tall * 0.5, 0.03, girth * 0.72, tall * 0.26, 0)
    parts.push(
      paint(vein, '#5e120e', 0.9)
        .rotateZ(-0.12 - 0.3 * r)
        .rotateY(-a)
        .translate(Math.cos(a) * r, 0, Math.sin(a) * r),
    )
  }
  for (let i = 0; i < 11; i++) {
    const a = (i * TAU) / 11 + random() * 0.3
    parts.push(
      paint(
        hewn(260 + i, 0.28 + 0.16 * random(), 0.2, 0.26, 2)
          .rotateY(-a)
          .translate(Math.cos(a) * (1.22 + random() * 0.16), 0.04, Math.sin(a) * (1.22 + random() * 0.16)),
        i % 3 ? '#6b5a4c' : '#86705a',
      ),
    )
  }
  return mergeGeometries(parts)!
}

const GILT = '#f09a35',
  DEEP = '#8c4a1a',
  OAK = '#4a2a20'
export function chestGeometry() {
  const parts = [
    paint(cube(1.12, 0.46, 0.7, 0, 0.31, 0), (_x, y) => (y > 0.5 ? '#6b4030' : OAK)),
    paint(cube(1.2, 0.09, 0.78, 0, 0.09, 0), DEEP),
    paint(cube(1.19, 0.07, 0.77, 0, 0.53, 0), GILT),
    // The lock, set with the stone that tells its worth.
    paint(cube(0.24, 0.26, 0.06, 0, 0.43, 0.38), GILT),
    paint(new THREE.OctahedronGeometry(0.085).scale(1, 1.25, 0.7).translate(0, 0.43, 0.425), '#20303a', 1.6),
    // What shows when the lid is up.
    paint(cube(0.98, 0.02, 0.56, 0, 0.555, 0), '#3a2a12', 1.15),
  ]
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      parts.push(paint(cube(0.13, 0.46, 0.13, x * 0.54, 0.31, z * 0.33), (_x, y) => (y > 0.44 ? '#ffd27a' : GILT)))
      parts.push(paint(new THREE.DodecahedronGeometry(0.1).translate(x * 0.54, 0.06, z * 0.33), DEEP))
    }
    parts.push(paint(cube(0.035, 0.03, 0.56, x * 0.565, 0.32, 0), '#24343d', 0.8))
    parts.push(paint(cube(0.07, 0.4, 0.745, x * 0.27, 0.31, 0), DEEP))
  }
  return mergeGeometries(parts)!
}
/** The lid turns about its back edge, which lies on the axis. */
export function lidGeometry() {
  const vault = new THREE.CylinderGeometry(0.36, 0.36, 1.12, 10, 1, false, 0, Math.PI)
    .rotateZ(Math.PI / 2)
    .rotateX(-Math.PI / 2)
  const at = vault.getAttribute('position')
  // The half barrel can come out on either side: sit it on the rim.
  for (let i = 0; i < at.count; i++) at.setY(i, Math.abs(at.getY(i)) * 0.78)
  const parts = [paint(vault.translate(0, 0, 0.36), (_x, y) => (y > 0.2 ? '#7a4a34' : OAK))]
  for (const x of [-0.54, -0.27, 0.27, 0.54]) {
    const rib = new THREE.TorusGeometry(0.365, x * x > 0.2 ? 0.05 : 0.032, 5, 10, Math.PI)
      .rotateY(Math.PI / 2)
      .scale(1, 0.8, 1)
    parts.push(paint(rib.translate(x, 0, 0.36), x * x > 0.2 ? GILT : DEEP))
  }
  parts.push(paint(cube(0.15, 0.16, 0.07, 0, 0.04, 0.74), '#ffd27a'))
  parts.push(paint(cube(0.3, 0.03, 0.03, 0, 0.295, 0.36), '#24343d', 0.9))
  return mergeGeometries(parts)!
}

/** A trial stone: a round floor of old slabs, a ring of cut runes and three teeth of rock that lean inward. */
export function altarGeometry() {
  const parts: THREE.BufferGeometry[] = [
    paint(new THREE.CylinderGeometry(1.3, 1.44, 0.16, 9).translate(0, 0.08, 0), (_x, y) =>
      y > 0.13 ? '#626a72' : '#3c434c',
    ),
    paint(new THREE.CylinderGeometry(0.98, 1.06, 0.1, 9).rotateY(0.35).translate(0, 0.2, 0), (_x, y) =>
      y > 0.23 ? '#7c848a' : '#4a525b',
    ),
    paint(new THREE.CylinderGeometry(0.34, 0.42, 0.12, 6).translate(0, 0.29, 0), '#8f8a78'),
    paint(new THREE.TorusGeometry(0.74, 0.022, 4, 27).rotateX(Math.PI / 2).translate(0, 0.262, 0), '#1c3440', 1.1),
  ]
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9
    parts.push(
      paint(cube(0.03, 0.02, 0.2, 0, 0.258, 0.86).rotateY(a), '#1c3440', 1.2),
      paint(
        new THREE.BoxGeometry(0.026, 0.02, 0.11)
          .rotateY(i % 2 ? 0.8 : -0.8)
          .translate(0.035, 0.258, 0.86)
          .rotateY(a),
        '#1c3440',
        1.2,
      ),
    )
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.5
    parts.push(
      paint(new THREE.CylinderGeometry(0.09, 0.21, 0.94, 5).rotateX(-0.2).translate(0, 0.5, 1.2).rotateY(a), (_x, y) =>
        y > 0.75 ? '#959ba0' : y > 0.35 ? '#6a7279' : '#474e57',
      ),
      paint(cube(0.05, 0.36, 0.03, 0, 0.5, 1.02).rotateX(-0.03).rotateY(a), '#1c3440', 1),
    )
  }
  return mergeGeometries(parts)!
}
/** A light to be touched, the heart of a trial stone and the mark over a champion's head. */
export function markGeometry() {
  const parts = [
    paint(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.35, 0.8), '#2a3f44', 1.7),
    paint(new THREE.TorusGeometry(0.33, 0.026, 4, 6), GILT, 0.3),
  ]
  for (let i = 0; i < 3; i++)
    parts.push(
      paint(new THREE.ConeGeometry(0.05, 0.17, 4).translate(0, 0.43, 0).rotateZ((i * TAU) / 3), '#ffd98c', 0.4),
    )
  return mergeGeometries(parts)!
}

/** The joint that seats a part: a toothed ring with a bright bore. */
export function couplingGeometry() {
  const parts = [
    paint(new THREE.TorusGeometry(0.2, 0.062, 6, 16), (_x, _y, z) => (z > 0 ? '#ffce73' : GILT)),
    paint(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6).rotateX(Math.PI / 2), '#17343c', 1.3),
  ]
  for (let i = 0; i < 8; i++)
    parts.push(paint(cube(0.075, 0.085, 0.1, 0, 0.275, 0).rotateZ((i * TAU) / 8), i % 2 ? '#ffdc93' : GILT))
  return mergeGeometries(parts)!
}
/** A field case with a weapon part inside. */
export function caseGeometry() {
  const parts = [
    paint(cube(0.5, 0.2, 0.34), (_x, y) => (y > 0.05 ? '#59636f' : '#2d343d')),
    paint(cube(0.515, 0.032, 0.355), '#1a2a33', 1.4),
    paint(cube(0.16, 0.045, 0.05, 0, 0.12, 0), GILT),
  ]
  for (const x of [-1, 1])
    for (const z of [-1, 1]) parts.push(paint(cube(0.09, 0.23, 0.09, x * 0.22, 0, z * 0.14), GILT))
  for (const x of [-0.11, 0.11]) parts.push(paint(cube(0.03, 0.012, 0.22, x, 0.104, 0), '#1a2a33', 1.1))
  return mergeGeometries(parts)!
}
export function coinGeometry() {
  return mergeGeometries([
    paint(new THREE.CylinderGeometry(0.13, 0.13, 0.032, 12), (_x, y) => (Math.abs(y) > 0.012 ? '#ffcf5e' : '#b8782a')),
    paint(new THREE.CylinderGeometry(0.066, 0.066, 0.044, 4), '#ffe9a6', 0.2),
  ])!
}

/** What Liv builds with, each a thing one can tell from above at a glance. */
export function goodGeometry(good: Good) {
  const parts: THREE.BufferGeometry[] = []
  const random = shaper(211 + GOODS.indexOf(good) * 37)
  if (good === 'wood') {
    // Three split logs, tied with cord.
    for (const [y, z, r] of [
      [0, -0.095, 0.1],
      [0, 0.1, 0.092],
      [0.155, 0, 0.088],
    ] as const) {
      const log = new THREE.CylinderGeometry(r, r * 1.08, 0.56, 8).rotateZ(Math.PI / 2).translate(0, y, z)
      parts.push(paint(log, (x) => (Math.abs(x) > 0.275 ? '#f0c98a' : random() < 0.4 ? '#8a5a33' : '#6d4326')))
      for (const x of [-0.283, 0.283])
        parts.push(
          paint(
            new THREE.CylinderGeometry(r * 0.52, r * 0.52, 0.012, 7).rotateZ(Math.PI / 2).translate(x, y, z),
            '#c98f51',
          ),
        )
    }
    parts.push(
      paint(new THREE.TorusGeometry(0.2, 0.022, 4, 12).rotateY(Math.PI / 2).translate(0.06, 0.055, 0), '#e2d2a4'),
    )
  } else if (good === 'stone') {
    // Dressed blocks, one leaning on the other.
    for (const [x, y, z, w, a] of [
      [-0.09, 0, 0, 0.3, 0.25],
      [0.17, -0.02, 0.07, 0.23, -0.5],
      [-0.02, 0.17, 0.02, 0.21, 0.9],
    ] as const)
      parts.push(
        paint(new THREE.BoxGeometry(w, w * 0.62, w * 0.78, 2, 1, 1).rotateY(a).translate(x, y, z), (_x, top) =>
          top > y + w * 0.28 ? '#f1ecd9' : random() < 0.5 ? '#c3beab' : '#a9a695',
        ),
      )
  } else if (good === 'ore' || good === 'goldOre') {
    const gold = good === 'goldOre'
    // Two broken lumps, and the metal that stands out of the break in one thick seam.
    for (const [x, y, z, w, a] of [
      [-0.05, 0, 0, 0.21, 0.4],
      [0.15, -0.05, 0.06, 0.13, 1.7],
    ] as const) {
      const lump = new THREE.DodecahedronGeometry(w).scale(1.15, 0.8, 0.95).rotateY(a).translate(x, y, z)
      parts.push(paint(lump, (_x, top) => (top > y + w * 0.4 ? '#6a5d58' : random() < 0.5 ? '#4b4240' : '#38302f')))
    }
    const metal = gold ? ['#ffd95e', '#f0a92c', '#fff0ab'] : ['#c96f36', '#e89a5a', '#8d4a26']
    for (let i = 0; i < 6; i++) {
      const t = i / 5
      const nugget = new THREE.DodecahedronGeometry((gold ? 0.085 : 0.07) * (1 - Math.abs(t - 0.45) * 0.7))
        .scale(1.25, 0.8, 1)
        .rotateY(i * 1.3)
        .translate(-0.22 + t * 0.36, 0.09 + 0.07 * Math.sin(t * Math.PI), -0.07 + t * 0.15)
      parts.push(paint(nugget, metal[i % 3]!, gold ? 0.3 : 0))
    }
  } else if (good === 'scrap') {
    // A bent plate, a cog and a bolt.
    parts.push(paint(cube(0.36, 0.035, 0.26, 0, -0.05, 0).rotateZ(0.12), (x) => (x > 0.02 ? '#a65a34' : '#6f7f88')))
    parts.push(
      paint(new THREE.TorusGeometry(0.105, 0.042, 5, 10).rotateX(Math.PI / 2).translate(-0.03, 0.04, 0.01), '#9fb4bf'),
    )
    for (let i = 0; i < 7; i++)
      parts.push(
        paint(
          cube(0.05, 0.06, 0.05, 0.155, 0, 0)
            .rotateY((i * TAU) / 7)
            .translate(-0.03, 0.04, 0.01),
          '#c8d8df',
        ),
      )
    parts.push(
      paint(
        new THREE.CylinderGeometry(0.03, 0.03, 0.26, 6).rotateX(1.3).rotateY(0.7).translate(0.13, 0.05, 0.03),
        '#e0a86a',
      ),
    )
  } else {
    // A drop of what was, in a flask with a gold collar.
    const flask = new THREE.LatheGeometry(
      [
        [0, -0.17],
        [0.09, -0.165],
        [0.15, -0.09],
        [0.155, -0.02],
        [0.1, 0.07],
        [0.052, 0.11],
        [0.05, 0.15],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      10,
    )
    parts.push(paint(flask, (_x, y) => (y > 0.03 ? '#b9a5dc' : y > -0.03 ? '#8a55e0' : '#5b2bb0'), 0.55))
    parts.push(paint(new THREE.CylinderGeometry(0.066, 0.066, 0.034, 9).translate(0, 0.125, 0), '#e9bd5c'))
    parts.push(paint(new THREE.CylinderGeometry(0.042, 0.05, 0.06, 7).translate(0, 0.17, 0), '#7a4b2a'))
  }
  return mergeGeometries(parts)!
}

/** Meshy's desert beetle faces +z. Keep the grooves, eyes and highlights in its original
 * colour map, with amber in the hollows and pale gold along the raised shell. */
export function gildedScarab(scene: THREE.Group) {
  const mesh = scene.getObjectByProperty('isMesh', true) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  const shell = mesh.material
  if (!shell.map || !mesh.geometry.hasAttribute('uv')) throw new Error('Missing scarab surface')
  shell.metalness = .36
  shell.roughness = .34
  shell.emissive.set(1, .61, .14)
  shell.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float relief = sqrt(dot(diffuseColor.rgb, vec3(.32, .46, .22)));
      float rim = max(diffuseColor.r - diffuseColor.b, 0.);
      vec3 gold = mix(vec3(.048,.011,.002), vec3(.88,.365,.037), smoothstep(.042,.35,relief));
      diffuseColor.rgb = mix(gold, vec3(1.,.815,.32), smoothstep(.025,.19,rim) + .1 * relief);
      totalEmissiveRadiance *= diffuseColor.rgb;
    `)
  }
  mesh.name = 'Golden scarab'
  mesh.castShadow = mesh.receiveShadow = true
  mesh.visible = false
  mesh.matrixAutoUpdate = false
  return mesh
}
function releaseScarab(mesh: ReturnType<typeof gildedScarab>) {
  mesh.removeFromParent()
  mesh.geometry.dispose()
  mesh.material.map?.dispose()
  mesh.material.dispose()
}

export const beamVertex = /* glsl */ `
varying vec2 vUv;
varying vec4 vTone;
attribute vec4 aTone;
void main() {
  vUv = uv;
  vTone = aTone;
  // A card that turns with the camera about its own foot.
  vec4 foot = viewMatrix * modelMatrix * instanceMatrix * vec4(0., position.y, 0., 1.);
  float wide = length(instanceMatrix[0].xyz);
  foot.x += position.x * wide;
  gl_Position = projectionMatrix * foot;
}`
export const beamFragment = /* glsl */ `
uniform float clock;
varying vec2 vUv;
varying vec4 vTone;
float speck(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float lump(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(speck(i), speck(i + vec2(1., 0.)), f.x), mix(speck(i + vec2(0., 1.)), speck(i + vec2(1., 1.)), f.x), f.y);
}
void main() {
  float side = abs(vUv.x - .5) * 2.;
  float core = exp(-side * side * 26.), veil = exp(-side * side * 3.6) * (1. - side);
  float rise = pow(1. - vUv.y, 1.7) * smoothstep(0., .05, vUv.y);
  float mote = smoothstep(.93, 1., sin(vUv.y * 34. - clock * 3.1 + side * 5.) * .5 + .5) * (1. - side);
  vec3 lit = vTone.rgb * vTone.a * rise * (core * .75 + veil * .34 + mote * .4);
  if (vTone.a < 0.) {
    // Fire. Two sheets of noise climb at different speeds and gnaw at a teardrop.
    float t = clock * 1.6 - vTone.a * 7.;
    vec2 p = vec2((vUv.x - .5) * 2., vUv.y);
    p.x += (sin(p.y * 6. - t * 5.) * .16 + sin(p.y * 13. - t * 8.3 + 1.7) * .07) * p.y;
    float gnaw = lump(vec2(p.x * 2.6, p.y * 2.4 - t * 2.1)) * .62 + lump(vec2(p.x * 5.3 + 4., p.y * 5. - t * 3.7)) * .38;
    float body = 1. - length(vec2(p.x * (1.15 + p.y * 1.5), (p.y - .3) * (p.y > .3 ? 1.32 : 2.9)));
    float heat = clamp(body * 1.9 - gnaw * (.55 + p.y * 1.1), 0., 1.);
    vec3 hot = mix(vTone.rgb, vec3(1., .94, .8), smoothstep(.45, 1., heat));
    lit = hot * smoothstep(.02, .3, heat) * (.55 + 1.5 * heat) * abs(vTone.a) * smoothstep(0., .07, vUv.y);
  }
  gl_FragColor = vec4(lit, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** An instanced batch whose light can be set per copy. */
export class Batch {
  readonly mesh: THREE.InstancedMesh
  private readonly tint: THREE.InstancedBufferAttribute
  constructor(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, size: number, shadow = true) {
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(size * 3), 3).setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('aTint', this.tint)
    this.mesh = new THREE.InstancedMesh(geometry, material, size)
    this.mesh.name = name
    this.mesh.count = 0
    this.mesh.frustumCulled = false
    this.mesh.castShadow = shadow
    this.mesh.receiveShadow = shadow
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }
  add(matrix: THREE.Matrix4, light: THREE.Color, strength: number) {
    const { mesh } = this
    if (mesh.count === mesh.instanceMatrix.count) return
    mesh.setMatrixAt(mesh.count, matrix)
    this.tint.setXYZ(mesh.count, light.r * strength, light.g * strength, light.b * strength)
    mesh.count++
  }
  finish() {
    const { mesh } = this
    if (!mesh.count) return
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
    mesh.instanceMatrix.needsUpdate = true
    this.tint.clearUpdateRanges()
    this.tint.addUpdateRange(0, mesh.count * 3)
    this.tint.needsUpdate = true
  }
}

export const EMBER = new THREE.Color(1, 0.36, 0.08)
export const RIME = new THREE.Color(0.3, 0.78, 1)
const STORM = new THREE.Color(0.08, 0.38, 1)
const GORE = new THREE.Color(1, 0.1, 0.06)
export const GOLD = new THREE.Color(1, 0.72, 0.24)
const MINT = new THREE.Color(0.35, 1, 0.82)
const ECHO = new THREE.Color(0.68, 0.36, 1)
const TEMPER_LIGHT = new Map(TEMPERS.map((t) => [t.id, new THREE.Color(t.tint)]))

export class SpoilsView {
  readonly root = new THREE.Group()
  readonly solid: THREE.MeshStandardMaterial
  private readonly bloom: Batch
  private readonly stone: Batch
  private readonly teeth: Batch
  private readonly chest: Batch
  private readonly lid: Batch
  /** The chest as it was made in Blender. Until its file is here, the two above stand in for it. */
  private readonly fine: Record<'chest' | 'lid' | 'hoard' | 'crest', PropBatch>
  /** The chest that is being shown from close by, and what it looks like this moment. */
  shown?: {
    chest?: WarChest
    /** One that belongs to no fight. */
    guest?: { x: number; y: number; yaw: number; size: number }
    look: { grade: number; swing: number; glow: number; sway: number; squash: number; lift: number; grow: number }
  }
  private readonly seen = new WeakSet<WarChest>()
  private readonly altar: Batch
  private readonly mark: Batch
  private readonly coupling: Batch
  private readonly crate: Batch
  private readonly coin: Batch
  private readonly goods: Record<Good, Batch>
  private body?: ReturnType<typeof gildedScarab>
  private scarabLoading = false
  private closed = false
  private loadScarabAt = 12
  private wing?: Batch
  private readonly batches: Batch[]
  private readonly beams: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly tones: THREE.InstancedBufferAttribute
  private readonly matrix = new THREE.Matrix4()
  private readonly local = new THREE.Matrix4()
  private readonly at = new THREE.Vector3()
  private readonly size = new THREE.Vector3()
  private readonly turn = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()

  constructor() {
    this.root.name = 'Spoils and traps'
    const solid = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.52,
      metalness: 0.18,
      side: THREE.DoubleSide,
    })
    solid.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute float aLit; attribute vec3 aTint; varying vec3 vLight;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLight = aLit * aTint;')
      shader.fragmentShader =
        'varying vec3 vLight;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vLight + vColor * 0.2;',
        )
    }
    weathered(solid, { map: 'rock', span: 1.15, settles: false, own: true, grain: 0.42, relief: 0.5 })
    this.solid = solid
    this.bloom = new Batch('Blooms', bloomGeometry(), solid, 9)
    this.stone = new Batch('Storm stones', stoneGeometry(), solid, 4)
    this.teeth = new Batch('Warden teeth', teethGeometry(), solid, 6)
    this.chest = new Batch('Caches', chestGeometry(), solid, 12)
    this.lid = new Batch('Cache lids', lidGeometry(), solid, 12)
    const made = propMaterial(undefined, true)
    this.fine = {
      chest: new PropBatch('Chests', made, 12),
      lid: new PropBatch('Chest lids', made, 12),
      hoard: new PropBatch('Chest coins', made, 6, false),
      crest: new PropBatch('Chest crests', made, 12),
    }
    if (typeof window !== 'undefined')
      void loadProps()
        .then(({ geometry }) => {
          for (const [name, batch] of Object.entries(this.fine)) batch.wear(geometry[name as keyof typeof this.fine])
        })
        .catch(() => undefined)
    this.altar = new Batch('Trial stones', altarGeometry(), solid, 6)
    this.mark = new Batch('Trial lights', markGeometry(), solid, 20)
    this.coupling = new Batch('Couplings', couplingGeometry(), solid, 16)
    this.crate = new Batch('Part cases', caseGeometry(), solid, 12)
    this.coin = new Batch('Coins', coinGeometry(), solid, 48)
    this.goods = Object.fromEntries(
      GOODS.map((good) => [
        good,
        new Batch('Goods: ' + good, goodGeometry(good), solid, good === 'scrap' ? 64 : good === 'stone' ? 35 : 32, false),
      ]),
    ) as Record<Good, Batch>
    this.batches = [
      this.bloom,
      this.stone,
      this.teeth,
      this.chest,
      this.lid,
      this.altar,
      this.mark,
      this.coupling,
      this.crate,
      this.coin,
      ...GOODS.map((good) => this.goods[good]),
    ]
    const card = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)
    this.tones = new THREE.InstancedBufferAttribute(new Float32Array(LIGHTS * 4), 4).setUsage(THREE.DynamicDrawUsage)
    card.setAttribute('aTone', this.tones)
    this.beams = new THREE.InstancedMesh(
      card,
      new THREE.ShaderMaterial({
        uniforms: { clock: { value: 0 } },
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      LIGHTS,
    )
    this.beams.name = 'Light over finds'
    this.beams.count = 0
    this.beams.frustumCulled = false
    this.beams.renderOrder = 2
    this.beams.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.root.add(...this.batches.map((b) => b.mesh), ...Object.values(this.fine).map((b) => b.mesh), this.beams)
  }

  /** The source fly owns the texture. Only the small wing buffer belongs to this view. */
  mountWings(asset?: { wing: THREE.BufferGeometry; map: THREE.Texture }) {
    if (!asset) return
    if (this.closed || this.wing) return asset.wing.dispose()
    const shell = new THREE.MeshStandardMaterial({
      map: asset.map, emissiveMap: asset.map, emissive: 0xffae41, emissiveIntensity: .46,
      color: 0xffd379, side: THREE.DoubleSide, metalness: .12, roughness: .32,
    })
    this.wing = new Batch('Scarab wings', asset.wing, shell, 2, false)
    this.root.add(this.wing.mesh)
  }

  get scarabReady() {
    return !!this.body && !!this.wing && !this.closed
  }

  // The first scarab cannot arrive before 65 s. Keep it off the launch path.
  private async prepareScarab() {
    this.scarabLoading = true
    try {
      const file = await new GLTFLoader().loadAsync(mediaFile('wild-scarab.glb'))
      const body = gildedScarab(file.scene)
      if (this.closed) return releaseScarab(body)
      this.body = body
      this.root.add(body)
    } catch (error) {
      console.warn('Golden scarab unavailable', error)
    } finally {
      this.scarabLoading = false
    }
  }

  begin(elapsed: number) {
    if (this.wing) this.wing.mesh.count = 0
    if (this.body) this.body.visible = false
    else if (!this.scarabLoading && !this.closed && elapsed >= this.loadScarabAt && typeof window !== 'undefined') {
      this.loadScarabAt = elapsed + 15
      void this.prepareScarab()
    }
    for (const batch of this.batches) batch.mesh.count = 0
    for (const name in this.fine) this.fine[name as 'chest'].mesh.count = 0
    this.beams.count = 0
    this.beams.material.uniforms.clock!.value = elapsed % 1000
  }

  private pose(x: number, y: number, z: number, yaw: number, size: number, tall = size, pitch = 0, roll = 0) {
    this.turn.setFromEuler(this.euler.set(pitch, yaw, roll, 'YXZ'))
    return this.matrix.compose(this.at.set(x, y, z), this.turn, this.size.set(size, tall, size))
  }

  /** A flame that stands on something. */
  flame(x: number, foot: number, y: number, height: number, width: number, light: THREE.Color, strength: number) {
    this.beam(x, y, height, width, light, -strength, foot)
  }
  beam(x: number, y: number, height: number, width: number, light: THREE.Color, strength: number, foot = 0.02) {
    const i = this.beams.count
    if (i === this.beams.instanceMatrix.count) return
    this.beams.setMatrixAt(
      i,
      this.matrix.compose(this.at.set(x, foot, y), this.turn.identity(), this.size.set(width, height, 1)),
    )
    this.tones.setXYZW(i, light.r, light.g, light.b, strength)
    this.beams.count++
  }

  /** Everything that stands in the sector, and the warnings it paints on the ground. */
  field(sim: CombatSim, omens: Omens) {
    const { x: hx, y: hy } = sim.player
    const t = sim.elapsed
    const heat = sim.stage === 3 ? RIME : EMBER
    const deadfall = sim.trial?.id === 'snare'
    for (const urn of sim.urns) {
      if (urn.phase !== sim.phase) continue
      if (urn.burstAt) {
        const p = 1 - Math.min(1, (urn.burstAt - sim.tick) / SHATTER.ticks)
        omens.add('disc', urn.x, urn.y, 0, 1, 0, SHATTER.reach, 1 - (1 - p) ** 2, GOLD, 0.78)
      } else if (deadfall && urn.brokenAt < 0 && (urn.x - hx) ** 2 + (urn.y - hy) ** 2 < 100) {
        this.beam(urn.x, urn.y, 3.4, 0.95, MINT, 0.8)
      }
    }
    for (const trap of sim.traps) {
      const { x, y } = trap
      if (trap.phase !== sim.phase || Math.abs(x - hx) > SEEN || Math.abs(y - hy) > SEEN) continue
      const since = (sim.tick - trap.usedAt) / 60
      const yaw = x * 1.7 + y
      if (trap.rockfall) {
        if (trap.usedAt >= 0) {
          // Three groups of fallen chalk settle once, then stay for the rest of the sector.
          const p = Math.min(1, since * 2.8)
          for (let i = 0; i < 3; i++) {
            const a = yaw + i * TAU / 3, r = (0.32 + i * 0.29) * (1 - (1 - p) ** 2)
            this.goods.stone.add(this.pose(x + Math.cos(a) * r, 0.1 + (0.8 - i * 0.18) * p * (1 - p),
              y + Math.sin(a) * r, a + p, 2.25 - i * 0.47, 1.2, 0.25 * p), GOLD, 0)
          }
          continue
        }
        const p = trap.litAt ? 1 - (trap.litAt - sim.tick) / ROCKFALL.fuse : 0
        const fall = p * p
        const height = 0.34 + 2.4 * (1 - fall)
        this.stone.add(this.pose(x, 0, y, yaw, 1, 1 - fall, 0, p * 0.42), GOLD, trap.litAt ? 3 * (1 - p) : 1 + 0.25 * Math.sin(t * 4))
        this.goods.stone.add(this.pose(x, height, y, yaw + 0.16 * p, 3.9, 3.1, -0.07 * p, 0.19 * p), GOLD, 0)
        if (!trap.litAt) this.coupling.add(this.pose(x, 1.16, y, yaw, 2.15, 2.15, Math.PI / 2), GOLD, 2.2)
        if (trap.litAt || deadfall || (hx - x) ** 2 + (hy - y) ** 2 < 36)
          omens.add('disc', x, y, 0, 1, 0, ROCKFALL.reach, p, GOLD, trap.litAt ? 0.95 : 0.42)
        continue
      }
      if (deadfall && !trap.litAt && sim.tick >= trap.readyAt) {
        this.beam(x, y, 4.2, 1.1, MINT, 0.8 + 0.12 * Math.sin(t * 3 + x))
        if (trap.kind !== 'stone') {
          const reach = trap.kind === 'bloom' ? TRAP.bloom.reach : TRAP.teeth.radius
          omens.add('disc', x, y, 0, 1, 0, reach, 1, MINT, 0.38)
        }
      }
      if (trap.kind === 'bloom') {
        if (trap.litAt) {
          const p = 1 - (trap.litAt - sim.tick) / TRAP.bloom.fuse
          const shake = 0.05 * p * Math.sin(sim.tick * 2.3)
          this.bloom.add(
            this.pose(x + shake, 0, y - shake, yaw, 1 + 0.34 * p * p, 1 + 0.5 * p * p),
            heat,
            1.1 + 5 * p * p,
          )
          this.flame(x, 0.6, y, 1.5 + 2.6 * p, 1.1 + 1.1 * p, heat, 1.1 + 1.3 * p)
          omens.add('disc', x, y, 0, 1, 0, TRAP.bloom.reach, p, heat, 0.75)
          continue
        }
        // It grows back over the last seconds of its rest.
        const left = (trap.readyAt - sim.tick) / 60
        if (left > 5) continue
        const grown = 1 - Math.max(0, left) / 5
        const size = grown * grown * (3 - 2 * grown) * (1 + 0.025 * Math.sin(t * 2.4 + x))
        this.bloom.add(
          this.pose(x, 0, y, yaw, Math.max(0.05, size)),
          heat,
          (0.75 + 0.35 * Math.sin(t * 2.4 + x)) * grown,
        )
        if (grown > 0.4)
          this.flame(x, 0.6 * size, y, 1.5 * grown, 1.05 * grown, heat, 0.72 + 0.09 * Math.sin(t * 9 + x * 3))
      } else if (trap.kind === 'stone') {
        const rest = Math.max(0, (trap.readyAt - sim.tick) / TRAP.stone.rest)
        const flash = since < 0.5 ? (1 - since * 2) ** 2 * 6 : 0
        const charge = rest ? 0.05 + 0.3 * (1 - rest) ** 3 : 0.8 + 0.3 * Math.sin(t * 5 + x) * Math.sin(t * 3.3)
        this.stone.add(this.pose(x, 0, y, yaw, 1), STORM, charge + flash)
      } else {
        const fed = since < 3.5 ? (1 - since / 3.5) ** 2 : 0
        const jab = since < 0.3 ? 0.22 * Math.sin((since / 0.3) * Math.PI) : 0
        this.teeth.add(this.pose(x, 0, y, yaw, 1, 1 + jab), GORE, 0.1 + 1.5 * fed)
      }
    }
    for (const cache of sim.caches) {
      const { x, y } = cache
      const grade = cache.openedAt < 0 ? 0 : cache.grade
      if (cache.phase !== sim.phase) continue
      const light = RUNE_COLORS[Math.min(5, grade)]!
      const open = cache.openedAt >= 0 ? (sim.tick - cache.openedAt) / 60 : -1
      const far = Math.abs(x - hx) > SEEN || Math.abs(y - hy) > SEEN
      if (open < 0 && !far) this.beam(x, y, 4.6, 1.15, light, 0.62 + 0.12 * Math.sin(t * 2 + x))
      if (far || open > 9) continue
      // Opened: the lid swings past its stop and settles, light stands up out of the box, and later it sinks away.
      const sink = open > 7.5 ? ((open - 7.5) / 1.5) * 0.9 : 0
      const swing = open < 0 ? 0 : 1.95 * (1 - Math.exp(-open * 9) * Math.cos(open * 13))
      const work = Math.min(1, cache.worked / CACHE_TICKS)
      const shake = open < 0 && work ? Math.sin(sim.tick * 1.9) * 0.02 * work : 0
      const yaw = Math.atan2(-x, -y) * 0.35
      const glow = open < 0 ? 0.55 + 0.2 * Math.sin(t * 3) + 2.4 * work : 0.4 + 3.2 * Math.exp(-open * 1.6)
      this.box(this.pose(x + shake, -sink, y, yaw, 1), swing, light, glow, Math.min(5, grade))
      if (open >= 0 && open < 2.4) this.beam(x, y, 3.6, 1.7, light, 1.5 * (1 - open / 2.4) ** 2)
      if (open < 0 && work) omens.add('disc', x, y, 0, 1, 0, 1.25, work, light, 0.8)
    }
    this.chests(sim, omens)
    this.trials(sim, omens)
  }

  /** One chest: the box, what lies in it once it is open, the lid on its hinge and the horns of the better ones. */
  private box(matrix: THREE.Matrix4, swing: number, light: THREE.Color, glow: number, grade: number) {
    const { fine } = this
    const good = fine.chest.ready
    if (good) {
      fine.chest.add(matrix, light, glow, grade)
      if (swing > 0.12) fine.hoard.add(matrix, light, glow, grade)
    } else this.chest.add(matrix, light, glow)
    this.local.makeRotationX(-swing).setPosition(0, 0.56, -0.36)
    matrix.multiply(this.local)
    if (!good) return this.lid.add(matrix, light, glow)
    fine.lid.add(matrix, light, glow, grade)
    if (grade >= 3) fine.crest.add(matrix, light, glow, grade)
  }

  /** Which way a war chest faces, and how large it is. */
  static stance({ x, y }: { x: number; y: number }) {
    return { yaw: Math.atan2(-x, -y) * 0.35 + 0.2, size: 1.2 }
  }

  /** The one the camera is close to, as the showpiece plays it. */
  private show(
    { x, y, yaw, size }: { x: number; y: number; yaw: number; size: number },
    look: NonNullable<SpoilsView['shown']>['look'],
  ) {
    const wide = size * look.grow
    if (wide < 0.01) return
    this.turn.setFromEuler(this.euler.set(0, yaw, look.sway * 1.6, 'YXZ'))
    this.at.set(x + look.sway, look.lift, y)
    this.matrix.compose(this.at, this.turn, this.size.set(wide, wide * look.squash, wide))
    this.box(this.matrix, look.swing, RUNE_COLORS[look.grade]!, look.glow, look.grade)
  }

  /** A sealed chest always has the same silhouette and grey light, including while it falls. */
  private chests(sim: CombatSim, omens: Omens) {
    const t = sim.elapsed
    for (const chest of sim.chests) {
      const { x, y } = chest
      const grade = chest.openedAt < 0 || sim.haul?.chest === chest ? 0 : chest.grade
      if (chest.phase !== sim.phase) continue
      const { yaw, size } = SpoilsView.stance(chest)
      if (this.shown?.chest === chest) {
        this.seen.add(chest)
        this.show({ x, y, yaw, size }, this.shown.look)
        continue
      }
      const light = RUNE_COLORS[Math.min(5, grade)]!
      const age = (sim.tick - chest.droppedAt) / 60
      // One that was opened before her eyes does not open again.
      const open = chest.openedAt >= 0 ? (sim.tick - chest.openedAt) / 60 + (this.seen.has(chest) ? 1.6 : 0) : -1
      if (Math.abs(x - sim.player.x) > SEEN || Math.abs(y - sim.player.y) > SEEN || open > 6) continue
      // It drops for 0.42 s, bounces once and settles.
      const fall =
        age < 0.42 ? 7 * (1 - (age / 0.42) ** 2) : age < 0.72 ? 0.42 * Math.sin(((age - 0.42) / 0.3) * Math.PI) : 0
      const squash = age > 0.42 && age < 0.9 ? 1 - 0.2 * Math.exp(-(age - 0.42) * 9) * Math.cos((age - 0.42) * 26) : 1
      const sink = open > 4.8 ? ((open - 4.8) / 1.2) * 1.1 : 0
      const work = Math.min(1, chest.worked / CHEST_TICKS)
      const swing = open < 0 ? 0 : 1.95 * (1 - Math.exp(-open * 9) * Math.cos(open * 13))
      const glow = open < 0 ? 0.9 + 0.35 * Math.sin(t * 4) + 2.6 * work : 0.3 + 3 * Math.exp(-open * 1.6)
      this.box(this.pose(x, fall - sink, y, yaw, size, size * squash), swing, light, glow, Math.min(5, grade))
      if (open >= 0) {
        if (open < 2.4) this.beam(x, y, 4.4, 2, light, 1.6 * (1 - open / 2.4) ** 2)
        continue
      }
      if (chest.burst) continue // No use prompt or channel ring for a falling elite chest.
      this.beam(x, y, 6, 1.3, light, 0.85 + 0.2 * Math.sin(t * 3 + x))
      omens.add('disc', x, y, 0, 1, 0, 1.35, work, light, 0.55 + 0.35 * work)
    }
  }

  private trials(sim: CombatSim, omens: Omens) {
    const t = sim.elapsed
    const { x: hx, y: hy } = sim.player
    // A low dais with a gold astrolabe. Its moons spiral inward as Liv
    // charges it. Reuse the two trial batches, including the closing motion.
    const shrine = sim.shrines[sim.phase - 1]
    if (shrine && Math.abs(shrine.x - hx) <= SEEN && Math.abs(shrine.y - hy) <= SEEN) {
      const { x, y, grade, worked, lit } = shrine
      const spent = lit === undefined ? 0 : (sim.tick - lit) / 42
      if (spent < 1 && (sim.activeShrine || lit !== undefined)) {
        const light = RUNE_COLORS[grade]!
        const work = worked / SHRINE_TICKS, pulse = Math.sin(t * 2.2)
        const glow = (0.85 + 0.15 * pulse + work * 1.8) * (1 - spent)
        this.altar.add(this.pose(x, -0.8 * spent * spent, y, 0.55, 1.12, 0.64), light, glow)
        if (lit === undefined) {
          const lift = 1.06 + 0.07 * pulse + work * 0.22
          this.mark.add(this.pose(x, lift, y, 0, 1.55, 1.55, -0.77, t * 0.4 + work), light, glow)
          for (let i = 0; i < 2; i++) {
            const a = t * 1.55 + i * Math.PI + work * 2, r = 1.1 - work * 0.89
            this.mark.add(this.pose(x + r * Math.cos(a), lift, y + r * Math.sin(a), a, 0.52), light, glow)
          }
          if (worked) omens.add('disc', x, y, 0, 1, 0, SHRINE_REACH, work, light, 0.82)
        }
      }
    }
    for (const altar of sim.altars) {
      const { x, y } = altar
      if (altar.phase !== sim.phase || Math.abs(x - hx) > SEEN || Math.abs(y - hy) > SEEN) continue
      const running = altar.state === 'running'
      const rests = altar.state === 'won' || sim.tick < altar.readyAt || sim.bossSpawned ||
        !!sim.guardian?.foe?.active || !!sim.sounding?.choiceTitle
      const work = Math.min(1, altar.worked / ALTAR.accept)
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.6)
      const dye = altar.trial === 'twin' || (running && sim.trial && outsideFlame(sim.trial)) ? GOLD : MINT
      this.altar.add(this.pose(x, 0, y, x + y * 2, 1), dye,
        rests ? 0.05 : running ? 2.4 : 0.7 + 0.35 * pulse + 2 * work)
      if (rests) continue
      if (!(running && altar.trial === 'twin')) {
        this.mark.add(
          this.pose(x, 1.35 + 0.09 * Math.sin(t * 2.1) + work * 0.35, y, t * (running ? 5 : 1.3 + work * 5), 1.15),
          dye, 1 + pulse * 0.4 + work * 2)
      }
      if (!running) this.beam(x, y, 5, 1.2, dye, 0.6 + 0.15 * pulse)
      if (work) omens.add('disc', x, y, 0, 1, 0, ALTAR.reach, work, dye, 0.8)
    }
    // The trial stones, light shafts and hazard rings already have instanced passes.
    const fires = sim.fireWatch ?? sim.securedFires
    if (fires) {
      for (let i = 0; i < fires.sites.length; i++) {
        const { x, y } = fires.sites[i]
        if (Math.abs(x - hx) > SEEN || Math.abs(y - hy) > SEEN) continue
        const current = i === fires.index
        const warmth = i < fires.index ? 1 : current ? fires.heat / fires.fuel : 0
        const glow = warmth || (current ? 0.3 + 0.1 * Math.sin(t * 4) : 0.05)
        this.altar.add(this.pose(x, 0, y, x + y, 0.67, 0.83), warmth ? EMBER : GOLD, 2 * glow)
        if (warmth) this.flame(x, 0.2, y, 0.55 + 1.65 * warmth, 1.35, EMBER, 0.55 + 0.8 * warmth)
        if (!current) continue
        if (!warmth) this.beam(x, y, 3.8, 1.25, GOLD, 0.7)
        else omens.add('disc', x, y, 0, 1, 0, fires.radius, warmth, GOLD, 0.67)
        if (!warmth || fires.breached)
          omens.add('disc', x, y, 0, 1, 0, fires.core, fires.lighting / fires.ignition, fires.breached ? EMBER : GOLD, 0.85)
      }
    }
    const { trial } = sim
    if (trial?.id === 'twin' && trial.altar.beacon) {
      // Both flames use the existing stone and fire passes. The unlit
      // second plinth rises only when the first is secured.
      const second = secondFlame(trial)
      const { x, y } = trialSite(trial)
      const heat = (trial.progress / trial.goal * 2) - Number(second)
      if (second) {
        this.flame(trial.altar.x, .28, trial.altar.y, 1.15, 1.05, EMBER, .87)
        this.altar.add(this.pose(x, 0, y, x + y, .83, .67), GOLD, 1.4 + heat)
      }
      this.flame(x, .18, y, .6 + heat * 1.8, 1.35, EMBER, .85 + heat * .6)
      this.mark.add(this.pose(x, 1.5 + .8 * heat, y, t * 1.85, .96), GOLD, 2)
      omens.add('disc', x, y, 0, 1, 0, ALTAR.flame, heat, GOLD, .77)
    } else if (trial?.id === 'watch' || trial?.id === 'backdraft') {
      const { x, y } = trial.altar
      const outer = outsideFlame(trial)
      const light = outer ? GOLD : MINT
      const radius = trial.id === 'watch' ? ALTAR.circle : outer ? ALTAR.outer : ALTAR.inner
      if (outer) {
        omens.add('disc', x, y, 0, 1, 0, ALTAR.fringe, 0, GOLD, .55)
        // Moving studs sit *between* the two rims, where a kill counts.
        const mid = (ALTAR.fringe + ALTAR.outer) / 2
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6 + t * .19
          this.mark.add(this.pose(x + Math.sin(a) * mid, .18, y + Math.cos(a) * mid, a, .51), GOLD, 1.65)
        }
      }
      omens.add('disc', x, y, 0, 1, 0, radius, trial.progress / trial.goal, light, .7)
      // Eight sockets in the stone. Each scored kill sets one in place.
      for (let i = 0; i < trial.progress; i++) {
        const a = i * TAU / trial.goal
        this.mark.add(this.pose(x + Math.sin(a) * .79, .44, y + Math.cos(a) * .79, a, .51), light, 1.75)
      }
    } else if (trial?.id === 'circle')
      omens.add(
        'disc',
        trial.altar.x,
        trial.altar.y,
        0,
        1,
        0,
        ALTAR.circle,
        Math.min(1, trial.progress / trial.goal),
        MINT,
        0.85,
      )
    if (trial?.carrying) {
      const { x, y } = trial.altar
      const lift = sim.player.z + 2.25 + 0.1 * Math.sin(t * 4)
      this.mark.add(this.pose(hx, lift, hy, t * 3, 1.25), GOLD, 2)
      this.beam(x, y, 5, 1.5, GOLD, 1.1)
      omens.add('disc', x, y, 0, 1, 0, ALTAR.reach, (t * 0.8) % 1, GOLD, 0.9)
      // Three sparks point back to the altar even when it leaves the view.
      for (let i = 0; i < 3; i++) {
        const p = ((t * 0.75 + i / 3) % 1)
        const f = p * Math.min(1, 7 / Math.max(1, Math.hypot(x - hx, y - hy)))
        const size = 0.48 * Math.sin(p * Math.PI)
        this.mark.add(this.pose(hx + (x - hx) * f, 0.4 + (1 - p) ** 2 * lift,
          hy + (y - hy) * f, t * 5, size), GOLD, 1.8)
      }
    } else if (trial)
      for (const [i, light] of trial.lights.entries()) {
        if (light.taken) continue
        this.mark.add(this.pose(light.x, 0.95 + 0.12 * Math.sin(t * 3 + i), light.y, t * 2.2 + i, 1.2), MINT, 1.8)
        this.beam(light.x, light.y, 3.4, 1, MINT, 0.95)
      }
    const choir = sim.choir
    if (choir && choir.leader.telegraph > 0) {
      const { leader, members, windup } = choir
      const p = 1 - leader.telegraph / windup
      for (const ally of members) {
        const x = leader.x + (ally.x - leader.x) * p
        const y = leader.y + (ally.y - leader.y) * p
        if (Math.abs(x - hx) > SEEN || Math.abs(y - hy) > SEEN) continue
        this.mark.add(this.pose(x, 2.45 - p + 0.65 * Math.sin(Math.PI * p), y, 5 * t, 0.68), ECHO, 2.1)
      }
    }
    // Marks that will burst, and the sign over every champion.
    for (const blast of sim.blasts) {
      if (!blast.at) continue
      const share = 1 - (blast.at - sim.tick) / (blast.at - blast.from)
      omens.add('disc', blast.x, blast.y, 0, 1, 0, blast.radius, share, blast.element === 'ice' ? RIME : EMBER, 1)
    }
    for (const foe of sim.champions) {
      if (!foe.active) continue
      const tint = TEMPER_LIGHT.get(foe.temper!)!
      // A shove can move the caster off screen. Its locked warning stays
      // exactly where the hit will land and advances only on combat ticks.
      const cast = foe.captainCast
      if (cast) for (const m of cast.marks) {
        if (cast.age >= m.at) continue
        omens.add(m.reach ? 'line' : 'disc', m.x, m.y, m.dx, m.dy, m.reach, m.radius, cast.age / m.at, tint, 1, true)
      }
      if (Math.abs(foe.x - hx) > SEEN || Math.abs(foe.y - hy) > SEEN) continue
      const body = foe.breed ?? foe.guise
      const tall = body ? SPECIES[body].height * (foe.bulk ?? 1) : foe.radius * 5.2
      this.mark.add(this.pose(foe.x, foe.z + tall + 0.45 + 0.06 * Math.sin(t * 3), foe.y, t * 1.9, 0.92), tint, 1.7)
      this.beam(foe.x, foe.y, tall + 2.2, 1.5, tint, 0.42)
    }
  }

  /** Draws what the runes do not. Returns false for a kind it does not know. */
  drop(item: Pickup, elapsed: number) {
    const rest = item.landed ? 1 : 0
    const bob = rest * (0.2 + 0.06 * Math.sin(elapsed * 3.4 + item.id))
    if (item.kind === 'coin') {
      const lie = rest ? 0.03 : 0.12
      this.turn.setFromEuler(this.euler.set(item.rx, item.ry, item.rz))
      this.coin.add(
        this.matrix.compose(this.at.set(item.x, item.z + lie, item.y), this.turn, this.size.setScalar(1.15)),
        GOLD,
        1,
      )
      return true
    }
    if (isGood(item.kind)) {
      this.goods[item.kind].add(
        this.pose(
          item.x,
          item.z + 0.17 + bob * 0.45,
          item.y,
          rest ? elapsed * 0.9 + item.id : item.ry,
          0.92 + 0.05 * Math.min(4, item.value),
          undefined,
          rest ? 0.12 : item.rx,
          rest ? 0 : item.rz,
        ),
        item.kind === 'goldOre' ? GOLD : ECHO,
        rest ? 1 + 0.2 * Math.sin(elapsed * 4 + item.id) : 1.3,
      )
      return true
    }
    if (item.kind !== 'coupling' && item.kind !== 'find') return false
    const find = item.kind === 'find'
    const light = find ? RUNE_COLORS[Math.min(5, item.rarity)]! : MINT
    const yaw = rest ? elapsed * 1.4 + item.id : item.ry
    const pulse = 1 + 0.25 * Math.sin(elapsed * 4 + item.id)
    const matrix = this.pose(
      item.x,
      item.z + bob + 0.24,
      item.y,
      yaw,
      find ? 1.05 : 1.12,
      undefined,
      rest ? (find ? 0.22 : 0.1) : item.rx,
      rest ? 0 : item.rz,
    )
    ;(find ? this.crate : this.coupling).add(matrix, light, pulse)
    if (rest) this.beam(item.x, item.y, find ? 3.2 : 2, find ? 0.8 : 0.55, light, find ? 0.8 : 0.55)
    return true
  }

  scarab(foe: Enemy, elapsed: number) {
    const vx = foe.chargeX ?? 0,
      vy = foe.chargeY ?? 1
    const yaw = Math.atan2(vx, vy)
    const flinch = foe.flash > 0 ? foe.flash * 7 : 0
    const matrix = this.pose(
      foe.x,
      foe.z + 0.35,
      foe.y,
      yaw,
      1.18,
      undefined,
      -0.18 + flinch * 0.6,
      Math.sin(elapsed * 2.3) * 0.2 + flinch * 0.3,
    )
    if (!this.body) return this.beam(foe.x, foe.y, foe.z + 1.5, 1, GOLD, 0.34)
    this.body.visible = true
    this.body.matrix.copy(matrix)
    this.body.matrixWorldNeedsUpdate = true
    this.body.material.emissiveIntensity = 1.1 + .3 * Math.sin(elapsed * 7) + .17 * contactLight(foe.flash)
    const beat = 0.35 + Math.sin(elapsed * 58) * 0.75
    if (this.wing) for (const side of [1, -1]) {
      this.local.makeRotationZ(side * beat)
      if (side < 0) this.local.scale(this.size.set(-1, 1, 1))
      this.local.setPosition(side * 0.1, 0.16, 0.1)
      this.wing.add(this.local.premultiply(matrix), GOLD, 0.9)
    }
    this.beam(foe.x, foe.y, foe.z + 1.5, 1, GOLD, 0.34)
  }

  finish() {
    if (this.shown?.guest) this.show(this.shown.guest, this.shown.look)
    this.wing?.finish()
    for (const batch of this.batches) batch.finish()
    for (const name in this.fine) this.fine[name as 'chest'].finish()
    if (!this.beams.count) return
    uploadBatch(this.beams)
    upload(this.tones, 0, this.beams.count)
  }

  dispose() {
    this.closed = true
    if (this.body) releaseScarab(this.body)
    if (this.wing) {
      const { mesh } = this.wing
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
      mesh.dispose()
    }
    for (const { mesh } of this.batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    ;(this.fine.chest.mesh.material as THREE.Material).dispose()
    for (const name in this.fine) this.fine[name as 'chest'].dispose()
    this.solid.dispose()
    this.beams.geometry.dispose()
    this.beams.material.dispose()
    this.beams.dispose()
  }
}
