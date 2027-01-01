import { Float32BufferAttribute, Vector3, type BufferGeometry } from 'three'

/** The same passing cloud travels over exposed surfaces and spruce crowns.
 * Place this in the vertex stage so the fragments only interpolate colour. */
export const cloudBand = `float cloudBand(vec2 p, float t) {
  return sin(dot(p,vec2(.4,.23))+t*.37) + sin(dot(p,vec2(-.21,.64))+t*.22);
}
`

// A cross breeze turns the tips as the larger front passes. The two
// components share the slow waves that dim the sun, even on the trees.
export const canopyWind = cloudBand + `vec3 canopyWind(vec2 p, float t) {
  float cloud = cloudBand(p, t);
  float sweep = sin(dot(p,vec2(.85,1.34))+t*2.2);
  return vec3(.34*sweep + .11*cloud, .11*sweep - .083*cloud,
              smoothstep(-1.28,1.63,cloud));
}
`

/** A blade has pairs of vertices at its foot and each fold, then a single
 * tip. Record the centreline relative to its own root. Both sides of a
 * fold must move together. This is shared geometry, not per-instance data. */
export function grassStems(geometry: BufferGeometry, starts: readonly number[]) {
  const { position } = geometry.attributes
  const stem = new Float32BufferAttribute(new Float32Array(position.count * 4), 4)
  for (let i = 0; i < starts.length; ++i) {
    const root = starts[i], tip = (starts[i + 1] ?? position.count) - 1
    const x = .5 * (position.getX(root) + position.getX(root + 1))
    const z = .5 * (position.getZ(root) + position.getZ(root + 1))
    const phase = (i * .618034) % 1
    for (let k = root; k <= tip; k += 2) {
      const end = Math.min(tip, k + 1)
      const dx = .5 * (position.getX(k) + position.getX(end)) - x
      const dz = .5 * (position.getZ(k) + position.getZ(end)) - z
      const rise = position.getY(k) / position.getY(tip)
      stem.setXYZW(k, dx, dz, rise, phase)
      if (end !== k) stem.setXYZW(end, dx, dz, rise, phase)
    }
  }
  geometry.setAttribute('stem', stem)
  geometry.computeVertexNormals()
  // Thin, translucent leaves catch skylight from both sides. Tilt the
  // normals upward, retaining the ridge and twist across each blade.
  const normal = geometry.attributes.normal, n = new Vector3()
  for (let k = 0; k < normal.count; k++) {
    n.fromBufferAttribute(normal, k)
    n.y = .48 + .72 * Math.abs(n.y)
    n.normalize()
    normal.setXYZ(k, n.x, n.y, n.z)
  }
}

// Land plants spend most of their time at rest. No travelling sine front:
// every tuft gets its own sheltered interval and a fixed exposure to the
// wind. Two vertices on a fold share the same gust and tip flutter.
export const grassWind = /* glsl */ `
vec2 grassWind(vec2 p, float t, float blade) {
  vec3 h = fract(p.xyx * vec3(.1031, .11369, .13787));
  h += dot(h, h.yzx + 19.19);
  vec2 seed = fract((h.xx + h.yz) * h.zy);
  float phase = fract(seed.x + t * (.109 + .127 * seed.y));
  float breath = max(0., 1. - abs(phase - .5) * 5.);
  breath = breath * breath * (3. - 2. * breath);
  float spring = fract(seed.x * 17. + blade);
  float flick = sin(t * (3.1 + spring * 2.2) + 6.283 * fract(seed.y + blade));
  float draft = (.016 + .068 * seed.y) * breath * (.45 + .55 * spring);
  float twitch = flick * (.0025 + .012 * breath) * spring;
  return vec2(draft + twitch, draft * (.3 - .5 * seed.x) - twitch);
}
`
