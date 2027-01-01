import * as THREE from 'three'

/**
 * One vertex and fragment patch for every creature. Each drawn body owns a run
 * of texels in a shared float texture: a header, one matrix per joint and, for
 * a body in pieces, one matrix per segment. Nothing is uploaded per vertex.
 *
 * Three issues one texSubImage2D per dirty row. The WebGL 2 minimum
 * texture limit fits four former rows at the same RGBA32F footprint.
 * Keep a power-of-two width for cell() in both shadow and colour passes.
 */
export const PALETTE_WIDTH = 2048
export const PALETTE_ROWS = 18
/** Texels before the first joint matrix. */
export const HEADER = 24
export const FIELD = {
  /** Visible stretch of each limb: starts 0-3, ends 0-3, then starts 4-5 and ends 4-5. */
  from: 0,
  to: 1,
  legs: 2,
  /** Cutting plane in the standing pose. */
  plane: 3,
  /** Finish, roughness of the edge, charring, seed. */
  edge: 4,
  /** Flash, frost, shock (negative for a round at a wound), venom. */
  state: 5,
  /** Tint and eye brightness. */
  tone: 6,
  /** Dissolve, kind of insides, side of the plane, in pieces plus remaining heat. */
  body: 7,
  wounds: 8,
  /** Centre and radius, then direction, of the open end of each limb. */
  caps: 12,
} as const

const cells = /* glsl */ `
uniform highp sampler2D palette;
vec4 cell(int i){ return texelFetch(palette, ivec2(i & ${PALETTE_WIDTH - 1}, i >> ${Math.log2(PALETTE_WIDTH)}), 0); }
`
const vertexPars = /* glsl */ `
${cells}
uniform int joints;
attribute float aBase;
attribute vec4 aJoint;
attribute vec4 aWeight;
attribute vec4 aPart;
flat varying int vBase;
flat varying float vLimb;
flat varying vec4 vTrim;
varying float vAlong;
varying vec3 vBind;
varying vec3 vWorld;
vec4 k0, k1, k2;
void gather(){
  int base = int(aBase + .5);
  vBase = base;
  k0 = k1 = k2 = vec4(0.);
  #ifdef BROKEN
  if (cell(base + ${FIELD.body}).w >= 1.) {
    int f = base + ${HEADER} + (joints + int(aPart.y + .5)) * 3;
    k0 = cell(f); k1 = cell(f + 1); k2 = cell(f + 2);
  }
  if (dot(k0.xyz, k0.xyz) + dot(k1.xyz, k1.xyz) < 1e-9) {
  #endif
  k0 = k1 = k2 = vec4(0.);
  float all = 1. / max(1e-4, dot(aWeight, vec4(1.)));
  for (int i = 0; i < 4; i++) {
    float w = aWeight[i] * all;
    if (w <= 0.) continue;
    int j = base + ${HEADER} + int(aJoint[i] + .5) * 3;
    k0 += w * cell(j); k1 += w * cell(j + 1); k2 += w * cell(j + 2);
  }
  #ifdef BROKEN
  }
  #endif
  vLimb = aPart.x;
  // RGB444, high nibble selects the finish. Base meshes reserve zero.
  uvec4 bits = (uvec4(uint(aPart.w)) >> uvec4(8u, 4u, 0u, 12u)) & uvec4(15u);
  vec3 trim = vec3(bits.rgb) / 15.;
  vTrim = vec4(trim * trim, float(bits.a));
  vAlong = aPart.z / 65535.;
  vBind = position;
}
`
const place = /* glsl */ `
vec4 held = vec4(position, 1.);
vec3 transformed = vec3(dot(k0, held), dot(k1, held), dot(k2, held));
vWorld = transformed;
`

const fragmentPars = /* glsl */ `
${cells}
uniform float clock;
uniform vec3 glow;
uniform float edging;
flat varying int vBase;
flat varying float vLimb;
flat varying vec4 vTrim;
varying float vAlong;
varying vec3 vBind;
varying vec3 vWorld;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
#ifdef BROKEN
/** Distance to the nearest open edge. Negative means this part is gone. */
float remains(){
  int limb = int(vLimb + .5);
  vec4 edge = cell(vBase + ${FIELD.edge}), legs = cell(vBase + ${FIELD.legs}), body = cell(vBase + ${FIELD.body});
  float a = limb < 4 ? cell(vBase + ${FIELD.from})[limb] : legs[limb - 4];
  float b = limb < 4 ? cell(vBase + ${FIELD.to})[limb] : legs[limb - 2];
  float grit = (n3(vBind * 52. + edge.w) + .5 * n3(vBind * 131.) - .75) * edge.y;
  float left = 1.;
  if (a > 0.) left = min(left, vAlong - a - grit);
  if (b < 1.) left = min(left, b + grit - vAlong);
  vec4 plane = cell(vBase + ${FIELD.plane});
  if (limb < 2 && dot(plane.xyz, plane.xyz) > .01) left = min(left, 2.4 * body.z * (dot(plane.xyz, vBind) - plane.w + grit * .35));
  return left;
}
#endif
`

const cutaway = /* glsl */ `
#ifdef BROKEN
float left = remains();
if (left < 0.) discard;
float melt = cell(vBase + ${FIELD.body}).x, ash = 1.;
if (melt > 0.) {
  ash = n3(vBind * 34.) * .72 + n3(vBind * 95.) * .28 - melt * 1.06;
  if (ash < 0.) discard;
}
#endif
`

const paint = /* glsl */ `
#include <map_fragment>
vec4 edge = cell(vBase + ${FIELD.edge}), state = cell(vBase + ${FIELD.state}), tone = cell(vBase + ${FIELD.tone}), body = cell(vBase + ${FIELD.body});
vec3 ember = vec3(0.);
// Whole numbers mark a body in pieces, the fraction is how hot it still is.
float heat = fract(body.w) * 1.02;
float wet = 0., cap = 0., rough = -1., impact = 0.;
vec3 capNormal = vec3(0., 1., 0.);
// The arena is lit for bold colours: lift the photographic skins to the same key.
{
  vec3 c = diffuseColor.rgb;
  float l = dot(c, vec3(.3, .6, .1));
  c = max(vec3(0.), mix(vec3(l), c, 1.3));
  diffuseColor.rgb = c * (1.62 / (1. + .9 * l)) + .012;
}
diffuseColor.rgb *= tone.rgb;
// Ashmaw's teeth are separate projections of the jaw, nearly black in the
// source scan. Use the original bind-space depths, so recoil, LOD and
// detaching the head never move the enamel or the recessed warm bounce.
if (vTrim.w == 6.) {
  float side = abs(vBind.z);
  float mouth = (1. - smoothstep(.019,.032,side)) *
    smoothstep(.841,.855,vBind.y) * (1. - smoothstep(.875,.89,vBind.y));
  float enamel = mouth * smoothstep(.066,.084,vBind.x) *
    (1. - smoothstep(.871,.879,vBind.y - side * .17)) * smoothstep(.85,.859,vBind.y);
  float ash = clamp(diffuseColor.r * 3.8, .0, .45);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.068,.013,.008), mouth * (1. - smoothstep(.05,.074,vBind.x)));
  diffuseColor.rgb += mouth * vec3(.05,.016,.009);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.51,.363,.203) * (.79 + ash), enamel);
  ember += mouth * mix(vec3(.045,.005,.001), vec3(.092,.066,.037), enamel);
}
if (vTrim.w > 0. && vTrim.w < 6.) {
  float grain = n3(vBind * (vTrim.w == 4. ? 132. : 53.));
  diffuseColor.rgb = vTrim.rgb * (.62 + .48 * grain);
  if (vTrim.w == 3.) ember += vTrim.rgb * 1.65 * tone.w;
  if (vTrim.w == 5.) ember += vTrim.rgb * (.15 + .14 * grain);
}
vec3 juice = body.y < .5 ? vec3(.2, .006, .004) : body.y < 1.5 ? vec3(.3, .42, .06) : vec3(.075, .055, .038);
#ifndef FAR
for (int i = 0; i < 4; i++) {
  vec4 w = cell(vBase + ${FIELD.wounds} + i);
  if (w.w == 0.) continue;
  vec3 d = vBind - w.xyz;
  bool splash = w.w > 1.;
  float r = splash ? w.w - 1. : abs(w.w);
  if (dot(d, d) > r * r * 12.) continue;
  if (w.w < 0.) {
    // Reopening a channel can change the radius every pellet. Its cut
    // stays anchored to the same bind-space point as the lip and stain.
    float slant = fract(dot(w.xyz, vec3(19.31, -34.17, 29.03)));
    vec3 axis = normalize(vec3(.12, .7, (slant - .5) * 2.4));
    float t = clamp(dot(d, axis), -r, r);
    d -= axis * t;
    r *= .19 * (1.08 - abs(t) / r);
  }
  float g = (n3(vBind * 110.) - .5) * .7;
  float rim = length(d) / r + g;
  // Only an open cut or a widened channel breaches the surface. Transfer
  // stains and light rounds remain paint on the same material.
  if (!splash && (w.w < 0. || r > .032) && rim < (w.w < 0. ? .15 : .31)) discard;
  float hole = splash ? 0. : 1. - smoothstep(.5, .85, rim);
  if (splash) g *= 2.25;
  // The newest mark opens at the lip before it runs down the skin.
  float fresh = !splash && floor(state.x) == float(i + 1) ? fract(state.x) : 0.;
  vec3 run = d; run.y *= run.y < 0. ? .32 + fresh : 1.3;
  float soak = 1. - smoothstep(.7, 2.7, length(run) / r + g * 1.6);
  diffuseColor.rgb = mix(diffuseColor.rgb, juice, soak * .88);
  float lip = max(0., 1. - 4.5 * abs(rim - .56));
  impact = max(impact, fresh * (soak * .38 + lip));
  diffuseColor.rgb = mix(diffuseColor.rgb, juice * (.12 + lip * 1.35), hole);
  wet = max(wet, soak * (body.y < 1.5 ? 1. : .2));
}
#endif
if (state.w > 0.) {
  float v = smoothstep(.1, .8, state.w * 1.5 - n3(vBind * 11.) * .8);
  diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.5)) * vec3(.42, .72, .2) + vec3(.012, .035, .004), v);
  wet = max(wet, v * .7);
}
#ifdef BROKEN
{
  // Raw matter around every open edge.
  float raw = 1. - smoothstep(0., .045, left);
  if (raw > 0. && left < .9) {
    vec3 rim = edge.x > 2.5 ? vec3(.5, .74, .92) : edge.x > 1.5 ? vec3(.02, .014, .012) : juice;
    diffuseColor.rgb = mix(diffuseColor.rgb, rim, raw * .92);
    wet = max(wet, raw * (edge.x > 1.5 && edge.x < 2.5 ? 0. : 1.));
    if (edge.x > 1.5 && edge.x < 2.5) ember += vec3(3.4, .8, .12) * pow(raw, 3.) * edge.y * 12. * (.6 + .4 * n3(vBind * 60. + clock * 2.));
  }
}
if (!gl_FrontFacing && (vTrim.w == 0. || vTrim.w == 6.)) {
  // The far wall of the opened shell stands in for the cut face: project the
  // view ray onto the plane of the cut and draw its cross-section there.
  int limb = int(vLimb + .5);
  vec4 centre = cell(vBase + ${FIELD.caps} + limb * 2), facing = cell(vBase + ${FIELD.caps + 1} + limb * 2);
  vec3 ray = normalize(vWorld - cameraPosition), at = vWorld;
  cap = 1.;
  float ring = .55, sunk = 0.;
  if (centre.w > 0.) {
    float slope = dot(ray, facing.xyz);
    if (abs(slope) > .05) at = cameraPosition + ray * (dot(centre.xyz - cameraPosition, facing.xyz) / slope);
    ring = length(at - centre.xyz) / centre.w;
    sunk = clamp(length(vWorld - at) / (centre.w * 3.), 0., 1.);
    capNormal = facing.xyz;
  } else capNormal = -ray;
  float a = n3(at * 42. + edge.w), b = n3(at * 120. + edge.w), c = n3(at * 17. - edge.w);
  float r = ring + (a - .5) * .26;
  vec3 meat = mix(vec3(.1, .006, .006), vec3(.27, .03, .024), a * .7 + b * .3), bone = vec3(.62, .53, .4), marrow = vec3(.2, .018, .012), fat = vec3(.4, .25, .16);
  if (body.y > .5 && body.y < 1.5) { meat = mix(vec3(.09, .12, .03), vec3(.32, .4, .1), a); bone = vec3(.42, .52, .44); marrow = vec3(.03, .12, .06); fat = vec3(.24, .36, .26); }
  vec3 face = mix(meat, fat, smoothstep(.86, .93, r) * (1. - smoothstep(1.02, 1.12, r)) * .6);
  bool wide = limb < 1;
  if (wide) {
    // Ribs, spine and hollow organs instead of one round bone.
    float rib = smoothstep(.7, .8, c) * smoothstep(.45, .7, r);
    face = mix(face, bone, rib * .9);
    face = mix(face, meat * .3, smoothstep(.62, .72, n3(at * 24. + 7.)) * (1. - rib));
  } else {
    float shaft = 1. - smoothstep(.27, .33, r);
    face = mix(face, bone * (.75 + .4 * b), shaft);
    face = mix(face, marrow, 1. - smoothstep(.1, .15, r));
  }
  wet = 1.;
  if (body.y > 1.5) {
    face = mix(vec3(.55, .47, .34), vec3(.16, .11, .07), smoothstep(.3, .62, a * .55 + b * .45 + (1. - ring) * .25));
    wet = 0.;
  }
  if (edge.x > 2.5) { face = mix(vec3(.42, .68, .86), vec3(.82, .93, .98), b); if (body.y < .5) face = mix(face, vec3(.5, .05, .06), smoothstep(.45, .7, a) * .75); wet = .6; }
  else if (edge.x > 1.5) {
    face = mix(vec3(.018, .012, .01), vec3(.09, .035, .022), a);
    ember += vec3(4.2, .95, .13) * smoothstep(.5, .85, b * .6 + a * .5) * edge.y * 16.;
    wet = 0.;
  }
  diffuseColor.rgb = face * (1. - .62 * sunk);
  capNormal = normalize(capNormal + (vec3(a, b, c) - .5) * .46);
}
#endif
if (edge.z < 0.) {
  // Char stays on the skin as it flexes. The last blue light retreats
  // into narrow fissures, leaving a matte, soot-black cast.
  float grain = n3(vBind * 17. + edge.w);
  float crust = smoothstep(-.14, .14, -edge.z * 1.18 - grain);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .062 + vec3(.009,.007,.015), crust);
  float hairline = 1. - smoothstep(.005, .045, abs(grain - .52));
  ember += vec3(.27,.18,.92) * hairline * crust * smoothstep(.22,.85,-edge.z) * max(heat, min(1., tone.w));
  rough = max(rough, crust);
  wet *= 1. - crust;
} else if (edge.z > 0.) {
  float n = n3(vBind * 15. + edge.w) * .62 + n3(vBind * 47.) * .38;
  float k = edge.z * 1.2 - n;
  float c = smoothstep(-.06, .1, k);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.01, .008, .008) + diffuseColor.rgb * .07, c * .96);
  // The burning front glows; the crust behind it only cracks open here and there.
  float flicker = .5 + .5 * n3(vBind * 30. + vec3(0., clock * 3., 0.));
  float front = smoothstep(-.05, 0., k) * (1. - smoothstep(0., .045, k));
  float crack = pow(1. - abs(n3(vBind * 27. + 9.) * 2. - 1.), 14.) * smoothstep(.05, .3, k);
  ember += vec3(3., .62, .07) * (front * .7 * heat + crack * 1.3 * smoothstep(.55, .8, n3(vBind * 9. + 4.))) * flicker * heat;
  rough = mix(rough, .96, c);
}
if (state.y > 0.) {
  float n = n3(vBind * 19.) * .6 + n3(vBind * 70.) * .4;
  float f = smoothstep(0., .5, state.y * 1.45 - n * .8);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.34, .58, .78), vec3(.86, .95, 1.), smoothstep(.35, .75, n)) * (.55 + diffuseColor.rgb), f * .84);
  ember += vec3(.05, .16, .24) * f;
  wet = max(wet, f * .82);
}
#ifdef BROKEN
if (melt > 0.) ember += (body.y > 1.5 ? vec3(1.6, .5, .1) : vec3(1.8, .32, .06)) * (1. - smoothstep(0., .07, ash)) * smoothstep(0., .1, melt);
#endif
`

const surface = /* glsl */ `
#include <metalnessmap_fragment>
if (vTrim.w > 0. && vTrim.w < 6.) {
  metalnessFactor = vTrim.w == 2. ? .82 : .02;
  roughnessFactor = vTrim.w == 5. ? .18 : vTrim.w == 2. ? .34 : vTrim.w == 4. ? .89 : .58;
}
if (rough > 0.) roughnessFactor = max(roughnessFactor, rough);
roughnessFactor = mix(max(.16, roughnessFactor), .2, wet * .82);
metalnessFactor = mix(metalnessFactor * .72, 0., max(wet, cap));
if (cap > 0.) roughnessFactor = mix(.86, .36, wet);
`
const bend = /* glsl */ `
#include <normal_fragment_maps>
if (vTrim.w > 0. && vTrim.w < 6.) normal = nonPerturbedNormal;
if (cap > 0.) normal = normalize((viewMatrix * vec4(capNormal, 0.)).xyz);
`
const light = /* glsl */ `
#include <emissivemap_fragment>
{
  float eye = 0.;
  #ifdef USE_ROUGHNESSMAP
  eye = vTrim.w == 0. ? texelRoughness.r * (1. - cap) : 0.;
  #endif
  vec3 toward = normalize(vViewPosition);
  // The unbumped normal keeps the edge a clean line instead of a sparkle.
  float skim = pow(1. - clamp(dot(normalize(mix(nonPerturbedNormal, normal, .25)), toward), 0., 1.), 3.) * (1. - cap);
  totalEmissiveRadiance += ember + glow * smoothstep(.12, .5, eye) * tone.w;
  // A cool edge keeps dark bodies readable against dark ground.
  float lit = .4 + .6 * min(1., dot(diffuseColor.rgb, vec3(2.4)));
  totalEmissiveRadiance += edging * skim * lit * (vec3(.2, .27, .36) + glow * .07) * (1. - .8 * clamp(abs(edge.z) * 1.6, 0., 1.));
  if (state.z < 0.) {
    // Bind-space distance keeps the contact attached through recoil and ragdoll motion.
    int channel = int(-state.z);
    bool coil = channel >= 4;
    vec4 entry = cell(vBase + ${FIELD.wounds} + (channel & 3));
    vec3 offset = vBind - entry.xyz;
    float strength = fract(-state.z);
    float radius = .14 + fract(abs(entry.w)) * 3.2;
    float span = length(offset) / radius;
    // A zero-radius anchor still conducts with blood off. An empty
    // slot or a stain transferred from another body never conducts.
    if (span < 1. && dot(entry, entry) > 0. && entry.w < 1.) {
      float spark = abs(n3(offset * 23. + floor(clock * 27.)) - .5);
      // A paired turquoise discharge follows the near skin. Both tines
      // use the same noise sample as a single electric cartridge.
      if (coil) spark = abs(spark - .17 * smoothstep(.05,.52,span));
      float wire = 1. - smoothstep(.012,.095,spark);
      float core = 1. - smoothstep(.04,.31,span);
      vec3 filament = coil ? vec3(.12,1.52,2.95) : vec3(.04,2.4,2.1);
      totalEmissiveRadiance += strength * (1. - smoothstep(.32,1.,span)) *
        (filament * (wire + .14 + skim) + vec3(2.2,3.8,4.) * core);
    }
  } else if (state.z > 0.) {
    float vein = 1. - abs(n3(vBind * 21. + vec3(0., clock * 7., clock * 3.)) * 2. - 1.);
    if (edge.z < 0.) totalEmissiveRadiance += state.z * (vec3(.52,.38,2.4) * (skim * 3. + .045) + vec3(2.,2.3,4.) * pow(vein, 13.));
    else totalEmissiveRadiance += vec3(.55, .82, 1.9) * state.z * (pow(vein, 9.) * 3.4 + .12 + skim * 1.6) * (.45 + .55 * step(.35, fract(clock * 13.)));
  }
  // Keep the material readable under repeated hits. Catch light at the fresh lip only.
  totalEmissiveRadiance += juice * impact * (1. - .8 * min(1., state.y));
}
`

/** Three.js uploads each range as one row of pixels, so a range may never cross to the next row. */
export function uploadRows(texels: number) {
  const rows: [start: number, count: number][] = []
  for (let at = 0; at < texels; at += PALETTE_WIDTH) rows.push([at * 4, Math.min(PALETTE_WIDTH, texels - at) * 4])
  return rows
}

export interface SharedUniforms {
  palette: { value: THREE.DataTexture }
  clock: { value: number }
}

/** Patch a standard material so it reads its pose and wounds from the palette. */
export function creatureMaterial(
  from: THREE.MeshStandardMaterial,
  shared: SharedUniforms,
  joints: number,
  glow: number,
  broken: boolean,
  far: boolean,
  edging = 1,
) {
  const material = new THREE.MeshStandardMaterial({
    map: from.map,
    normalMap: from.normalMap,
    roughnessMap: from.roughnessMap,
    metalnessMap: from.metalnessMap,
    roughness: 1,
    metalness: 1,
    side: broken ? THREE.DoubleSide : THREE.FrontSide,
  })
  material.normalScale.set(1.25, 1.25)
  material.defines = { ...material.defines, ...(broken && { BROKEN: 1 }), ...(far && { FAR: 1 }) }
  const own = { joints: { value: joints }, glow: { value: new THREE.Color(glow).multiplyScalar(2.3) }, edging: { value: edging } }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, own)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + vertexPars)
      .replace(
        '#include <beginnormal_vertex>',
        'gather();\nvec3 objectNormal = normalize(vec3(dot(k0.xyz, normal), dot(k1.xyz, normal), dot(k2.xyz, normal)));',
      )
      .replace('#include <begin_vertex>', place)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + fragmentPars)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + cutaway)
      .replace('#include <map_fragment>', paint)
      .replace('#include <metalnessmap_fragment>', surface)
      .replace('#include <normal_fragment_maps>', bend)
      .replace('#include <emissivemap_fragment>', light)
  }
  material.customProgramCacheKey = () => 'creature' + (broken ? 'B' : 'I') + (far ? 'F' : 'N')
  return material
}

/** The same body, seen from the light. */
export function creatureDepth(shared: SharedUniforms, joints: number, broken: boolean) {
  const material = new THREE.MeshDepthMaterial()
  if (broken) material.defines = { ...material.defines, BROKEN: 1 }
  const own = { joints: { value: joints }, glow: { value: new THREE.Color(0) }, edging: { value: 0 } }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, own)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + vertexPars)
      .replace('#include <begin_vertex>', 'gather();\n' + place)
    if (broken)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + fragmentPars)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + cutaway)
  }
  material.customProgramCacheKey = () => 'creatureDepth' + (broken ? 'B' : 'I')
  return material
}
