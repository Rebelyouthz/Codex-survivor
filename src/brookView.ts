import * as THREE from 'three'
import { bankZ, BROOK, FALL } from './campBrook.ts'

/** One continuous strip, with the same cross sections used for walking. */
export function brookSurface() {
  const geo = new THREE.PlaneGeometry(1, 1, 128, 1)
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    const x = THREE.MathUtils.lerp(BROOK.west, BROOK.east, uv.getX(i))
    position.setXYZ(i, x, BROOK.level, bankZ(x, 1 - 2 * uv.getY(i)))
  }
  return geo
}

/** Equal flight times. The sheet curves over the lip and spreads at impact. */
export function fallSurface() {
  const geo = new THREE.PlaneGeometry(1, 1, 16, 16)
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    const lateral = uv.getX(i) - 0.5, t = 1 - uv.getY(i)
    position.setXYZ(i, FALL.x + lateral * (1.29 + 0.2 * t),
      FALL.height * (1 - t * t), FALL.z + FALL.reach * t + 0.036 * Math.cos(27 * lateral))
  }
  return geo
}

/** One 4 KiB R8 tile shared by all three surfaces. A smooth wave uses a
 * single hardware interpolation instead of hashing four corners per pixel.
 * Wrap in both axes so foam can travel indefinitely in either direction. */
let current: THREE.DataTexture | undefined
export function currentMap() {
  if (current) return current
  const side = 64
  const texels = new Uint8Array(side * side)
  let seed = 0x7d119a5
  for (let i = 0; i < texels.length; ++i) {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    texels[i] = seed >>> 24
  }
  current = new THREE.DataTexture(texels, side, side, THREE.RedFormat)
  current.name = 'spring-current'
  current.wrapS = current.wrapT = THREE.RepeatWrapping
  current.magFilter = current.minFilter = THREE.LinearFilter
  current.userData.shared = true
  current.needsUpdate = true
  return current
}

/** The sheet's UV runs in equal flight times, so a strand accelerates
 * naturally. This is the reciprocal of its drop time in seconds. */
export const spillRate = Math.sqrt(9.81 / (2 * FALL.height))
