/** The same passing cloud travels over the soil, stems and spruce crowns.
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
