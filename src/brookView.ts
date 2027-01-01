import * as THREE from 'three'
import { bankZ, BROOK, FALL } from './campBrook.ts'

// Both horizontal sheets share one vertex program with the falling sheet.
// Bake wave damping and contact with immersed stones once, in two bytes
// per vertex. No depth pass or per-frame bank queries.
function sheet(width: number, height: number, columns: number, rows: number) {
  const geo = new THREE.PlaneGeometry(width, height, columns, rows)
  const bed = new THREE.Uint8BufferAttribute(geo.attributes.position.count * 2, 2, true)
  geo.setAttribute('bed', bed)
  return geo
}

export function lakeSurface(radius: number) {
  const geo = sheet(10.5, 4.35, 16, 7).rotateX(-Math.PI / 2).translate(0.2, 0.073, -radius - 1.51)
  const { uv, bed } = geo.attributes
  for (let i = 0; i < uv.count; i++) {
    const bank = Math.hypot(2 * uv.getX(i) - 1, 2 * uv.getY(i) - 1)
    bed.setX(i, 1 - THREE.MathUtils.smoothstep(bank, 0.53, 0.94))
  }
  return geo
}

/** One continuous strip. The same two banks delimit walking and water. */
export function brookSurface() {
  const geo = sheet(1, 1, 64, 6)
  const { position, uv, bed } = geo.attributes
  for (let i = 0; i < position.count; i++) {
    const x = THREE.MathUtils.lerp(BROOK.west, BROOK.east, uv.getX(i))
    const north = bankZ(x, -1), south = bankZ(x, 1)
    const z = THREE.MathUtils.lerp(south, north, uv.getY(i))
    position.setXYZ(i, x, BROOK.level, z)
    const inset = Math.min(x - BROOK.west, BROOK.east - x) - 0.2
    bed.setX(i, THREE.MathUtils.smoothstep(Math.min(z - north, south - z, inset), 0, 0.46))
  }
  return geo
}

/** Project the real river stones and slate onto the strip. Only visit
 * columns within a handspan of each stone, skipping housings and foliage. */
export function imprintStones(geo: THREE.PlaneGeometry, banks: THREE.Object3D) {
  const { position, bed } = geo.attributes
  const columns = geo.parameters.widthSegments
  const column = columns / (BROOK.east - BROOK.west)
  const matrix = new THREE.Matrix4(), centre = new THREE.Vector3(), size = new THREE.Vector3()
  for (const piece of banks.children) {
    if (!(piece instanceof THREE.InstancedMesh) || piece.geometry.type !== 'BufferGeometry') continue
    for (let j = 0; j < piece.count; j++) {
      piece.getMatrixAt(j, matrix)
      centre.setFromMatrixPosition(matrix)
      size.setFromMatrixScale(matrix)
      if (Math.abs(centre.y - BROOK.level) > 0.5 * size.y) continue
      const radius = 0.48 * Math.max(size.x, size.z)
      const left = Math.max(0, Math.ceil((centre.x - BROOK.west - radius - 0.24) * column))
      const right = Math.min(columns, Math.floor((centre.x - BROOK.west + radius + 0.24) * column))
      for (let x = left; x <= right; x++) {
        for (let i = x; i < position.count; i += columns + 1) {
          const d = Math.hypot(position.getX(i) - centre.x, position.getZ(i) - centre.z)
          const contact = 1 - THREE.MathUtils.smoothstep(d - radius, -0.035, 0.24)
          if (contact > bed.getY(i)) bed.setY(i, contact)
        }
      }
    }
  }
}

/** Equal flight times. The sheet curves over the lip and spreads at impact. */
export function fallSurface() {
  const geo = sheet(1, 1, 16, 16)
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

// Two Gerstner waves. Finch, GPU Gems ch. 1: sample long waves on geometry,
// reserve fine detail for the fragment shader. 11 mm maximum displacement
// keeps the pond below the trout rings. Sum of Q*k*A stays below 0.02.
export const swell = { wavelengths: [3.28, 2.68], amplitudes: [0.007, 0.004], steepness: 0.6 } as const
export const waterVertex = `
  uniform float time, fall;
  uniform vec3 sun;
  attribute vec2 bed;
  varying vec2 uvSurface, surfaceXZ;
  varying vec4 flow;
  void main() {
    uvSurface = uv;
    vec3 pos = position;
    flow = vec4(0.);
    if (fall < .5) {
      const vec2 d1 = vec2(.96,.28), d2 = vec2(.6,-.8);
      const vec2 k = 6.2831853/vec2(${swell.wavelengths.join(',')});
      const float q = ${swell.steepness};
      vec2 phase = k*vec2(dot(position.xz,d1),dot(position.xz,d2)) - sqrt(9.81*k)*time;
      vec2 a = vec2(${swell.amplitudes.join(',')})*bed.x*(1.-bed.y);
      vec2 height = a*sin(phase), orbit = a*cos(phase);
      pos.y += height.x+height.y;
      pos.xz += q*(d1*orbit.x+d2*orbit.y);
      vec2 slope = (d1*(orbit.x*k.x)+d2*(orbit.y*k.y))/(1.-q*dot(k,height));
      // Interpolate the slow terms. A highlight occurs where the perturbed
      // normal bisects the eye and sun vectors, so only a slope residual
      // and the small-scale ripples are needed in the pixel shader.
      vec3 eye = normalize(cameraPosition-pos);
      vec3 n = normalize(vec3(-slope.x,1.,-slope.y));
      float g = 1.-clamp(dot(n,eye),0.,1.);
      float fresnel = .02037+.97963*g*g*g*g*g;
      vec3 bisector = eye+sun;
      flow = vec4(slope+bisector.xz/max(.1,bisector.y),fresnel,bed.y);
    }
    surfaceXZ = pos.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
  }`

// Sky and canopy are local colour proxies, not a second render of the scene.
// The sun glint and Fresnel term follow the actual camera and sun.
// The caustic pattern in the shallows reuses the two ripple samples.
export const waterOptics = `
  uniform bool fineWater;
  varying vec4 flow;
  vec3 surfaceLight(vec3 tint, vec2 ripples, float shallows, float canopy) {
    vec2 miss = flow.xy+(ripples-.5)*vec2(.13,.21);
    float specular = 1.-smoothstep(.0,.015,dot(miss,miss));
    vec3 sky = mix(vec3(.48,.74,.9),vec3(.018,.075,.066),canopy);
    float focus = abs(ripples.x+.58*ripples.y-.79);
    float caustic = 1.-smoothstep(.0,.115,focus);
    tint += vec3(.094,.112,.057)*caustic*shallows*day;
    tint = mix(tint,sky,flow.z);
    return tint + vec3(1.,.80,.54)*day*(1.-canopy)*specular*specular*.47;
  }`
