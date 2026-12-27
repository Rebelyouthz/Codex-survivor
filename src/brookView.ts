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
    uv.setY(i, 1 - t * t)
  }
  return geo
}
