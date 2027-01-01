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

// A gust pushes neighbouring tufts downwind, never to and fro as a sheet.
// The stable world position survives culling and instance-buffer compaction.
// Each leaf has a different stiffness and a quicker, independent tip flutter.
export const grassWind = /* glsl */ `
vec2 grassWind(vec2 p, float t, float blade) {
  vec2 seed = fract(vec2(dot(p, vec2(3.71, 5.37)), dot(p, vec2(-7.23, 2.69))));
  float eddy = sin(dot(p, vec2(.43, -.79)) + t * .43);
  float gust = max(0., sin(t * 1.24 - dot(p, vec2(.62, .28)) + eddy + seed.x * .92));
  gust *= gust;
  float sway = sin(t * (2.2 + 1.37 * seed.x) + 6.283 * (seed.y + .28 * blade) + .38 * gust);
  float flick = sin(t * (4.1 + 2.5 * seed.y + blade) + 6.283 * blade + .45 * sway);
  float push = .062 + .13 * gust + (.066 + .033 * gust) * sway;
  return vec2(push + .032 * flick, .36 * push + .044 * eddy - .049 * flick) * (.83 + .34 * blade);
}
`
