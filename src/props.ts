import { upload, uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import { GRADES } from './deal.ts'
import { mediaFile } from './media.ts'

/**
 * Things that are looked at from close by: the war chest, the Reliquary and the plaque a find arrives on.
 * They are made in Blender with bevelled edges and baked shade, and wear the metal of their grade.
 */
export type PropName = 'chest' | 'hoard' | 'lid' | 'crest' | 'plaque' | 'machine' | 'lever' | 'lamp' | 'drum'
type Head = {
  lamps: [number, number, number][]
  parts: Record<
    PropName,
    { n: number; t: number; lo: number[]; hi: number[]; at: number; normal: number; color: number; index: number }
  >
}
export type PropSet = { geometry: Record<PropName, THREE.BufferGeometry>; lamps: THREE.Vector3[] }

/** Reads the file of scripts: a head in JSON, then positions, normals, colours and indices of every part. */
export function readProps(data: ArrayBuffer): PropSet {
  const view = new DataView(data)
  if (view.getUint32(0, false) !== 0x50524f50) throw new Error('Not a props file')
  const size = view.getUint32(4, true)
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, size))) as Head
  const base = 8 + size
  const geometry = {} as PropSet['geometry']
  for (const [name, part] of Object.entries(head.parts) as [PropName, Head['parts'][PropName]][]) {
    const packed = new Uint16Array(data, base + part.at, part.n * 3)
    const at = new Float32Array(part.n * 3)
    for (let i = 0; i < at.length; i++) {
      const k = i % 3
      at[i] = part.lo[k]! + (packed[i]! / 65535) * (part.hi[k]! - part.lo[k]!)
    }
    const out = new THREE.BufferGeometry()
    out.setAttribute('position', new THREE.BufferAttribute(at, 3))
    // The fourth byte of a normal says what the thing is made of. The colour carries it, where the shader can read it.
    const normal = new Int8Array(data.slice(base + part.normal, base + part.normal + part.n * 4))
    const color = new Uint8Array(data.slice(base + part.color, base + part.color + part.n * 4))
    for (let i = 0; i < part.n; i++) color[i * 4 + 3] = normal[i * 4 + 3]! * 16
    out.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true))
    out.setAttribute('color', new THREE.BufferAttribute(color, 4, true))
    out.setIndex(
      new THREE.BufferAttribute(new Uint16Array(data.slice(base + part.index, base + part.index + part.t * 6)), 1),
    )
    out.computeBoundingSphere()
    geometry[name] = out
  }
  return { geometry, lamps: head.lamps.map((l) => new THREE.Vector3(...l)) }
}
let request: Promise<PropSet> | undefined
export function loadProps() {
  return (request ??= fetch(mediaFile('props.bin'))
    .then((answer) => answer.arrayBuffer())
    .then(readProps))
}

/** Metal and wood of every grade, Common to Mythical. */
const METAL = ['#8b9094', '#8fa08a', '#8fb4d6', '#b79ae0', '#f0b04a', '#ff9a6a']
const WOOD = ['#ffffff', '#c8dcb4', '#a9c0e0', '#c0a2dc', '#ffd9a8', '#c86a62']
const tones = (list: readonly string[]) => list.map((hex) => new THREE.Color(hex))

type Pictures = { atlas: { value: THREE.Texture | null }; columns: number; rows: number; drum?: boolean }
/** Pictures that fit round a drum, and how many there are before they start again. */
export const ROUND = 7
const cell = ({ columns, rows }: Pictures, at: string, spot: string) =>
  `texture2D(atlas, vec2((${at}.x + ${spot}.x) / ${columns.toFixed(1)}, 1. - (${at}.y + 1. - ${spot}.y) / ${rows.toFixed(1)}))`
/** The front of a plaque: black glass until its light is on, and then the picture in the middle of its cell. */
const plaqueInk = (p: Pictures) => `
  vec2 spot = vSpot.xy / .62 + .5;
  ink = ${cell(p, 'vFace', 'clamp(spot, .01, .99)')};
  ink *= step(0., spot.x) * step(spot.x, 1.) * step(0., spot.y) * step(spot.y, 1.);
  diffuseColor.rgb = mix(vec3(.012, .016, .022), vTint.rgb * .10, smoothstep(.5, .0, length(vSpot.xy)) * .8);`
/** A drum: the picture is laid by the angle to the window, so far more of them pass than fit round it. */
const drumInk = (p: Pictures) => `
  float up = atan(vSpot.y, vSpot.z), s = vFace.z + up * ${(ROUND / (Math.PI * 2)).toFixed(5)};
  float at = floor(s + .5), v = s - at + .5, id = mod(at, 15.);
  vec2 place = vec2(mod(id, ${p.columns.toFixed(1)}), floor(id / ${p.columns.toFixed(1)}));
  vec2 spot = vec2((vColor.r - .5) * 1.3, (v - .5) * 1.06) + .5;
  for (int i = 0; i < 5; i++) {
    vec2 q = spot + vec2(0., (float(i) - 2.) * .16 * vFace.y);
    vec4 part = ${cell(p, 'place', 'clamp(q, .01, .99)')};
    ink += part * step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.) * .2;
  }
  ink.rgb /= max(.001, ink.a);
  float line = smoothstep(.035, .012, min(v, 1. - v)) * (1. - vFace.y);
  float bend = pow(max(0., cos(up)), .8), centre = step(abs(at - vFace.z), .5) * vFace.w;
  paper = mix(vec3(.20, .125, .06), vec3(.055, .032, .018), smoothstep(.1, .75, length(spot - .5)));
  paper = mix(paper + vTint.rgb * centre * .22, vec3(.62, .40, .14), line) * bend;
  ink.a *= bend;
  diffuseColor.rgb = paper * .4;`

/** The colour of the light (times its strength) and the grade of each piece come as vec4 aTint. */
export function propMaterial(pictures?: Pictures, chest = false) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0,
    side: THREE.DoubleSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.metalOf = { value: tones(METAL) }
    shader.uniforms.woodOf = { value: tones(WOOD) }
    if (pictures) shader.uniforms.atlas = pictures.atlas
    shader.vertexShader =
      `attribute vec4 aTint; ${pictures ? 'attribute vec4 aFace; varying vec4 vFace; varying vec3 vSpot;' : ''}
      varying vec4 vTint; varying float vKind;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vTint = aTint; vKind = floor(color.a * 255. / 16. + .5);
        ${pictures ? 'vFace = aFace; vSpot = ' + (pictures.drum ? 'mat3(instanceMatrix) * position;' : 'position;') : ''}`,
      )
    shader.fragmentShader =
      `uniform vec3 metalOf[${GRADES.length}]; uniform vec3 woodOf[${GRADES.length}];
      varying vec4 vTint; varying float vKind;
      ${pictures ? 'uniform sampler2D atlas; varying vec4 vFace; varying vec3 vSpot;' : ''}\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `// The file holds its colours as a screen shows them.
          diffuseColor.rgb *= pow(vColor.rgb, vec3(2.2));
          int grade = int(vTint.w + .5);
          bool metal = vKind > .5 && vKind < 1.5, stone = vKind > 1.5 && vKind < 2.5, gold = vKind > 2.5 && vKind < 3.5, face = vKind > 5.5;
          if (metal) diffuseColor.rgb *= metalOf[grade];
          else if (gold) diffuseColor.rgb *= vec3(1., .78, .42);
          else if (vKind < .5) diffuseColor.rgb *= woodOf[grade];
          else if (stone) diffuseColor.rgb = vTint.rgb * .25;
          ${chest ? `if (grade == 0 && vKind < .5) {
            diffuseColor.rgb = vec3(.82, .91, 1.) * dot(diffuseColor.rgb, vec3(.299, .587, .114));
          }` : ''}
          ${
            pictures
              ? `vec4 ink = vec4(0.); vec3 paper = vec3(0.);
          if (face) {${pictures.drum ? drumInk(pictures) : plaqueInk(pictures)}
          }`
              : ''
          }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor = metal || gold ? .36 : face ? .22 : vKind < .5 ? .78 : .6;',
        )
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal || gold ? .32 : 0.;')
        .replace(
          '#include <emissivemap_fragment>',
          `vec3 toEye = normalize(vViewPosition);
          float rim = 1. - clamp(dot(normal, toEye), 0., 1.);
          if (metal || gold) {
            // No room to mirror, so the metal brings its own: a bright strip of sky, and the floor's light from below.
            vec3 r = reflect(-toEye, normal);
            float strip = smoothstep(.05, .42, r.y) * (1. - smoothstep(.55, .92, r.y)) * (gold ? .3 : .5);
            float low = smoothstep(-.1, -.6, r.y);
            totalEmissiveRadiance += diffuseColor.rgb * (strip + rim * rim * .35) + vTint.rgb * diffuseColor.rgb * low * .22;
          } else if (stone) {
            // Cut glass: light gathers where two faces lean differently to the eye.
            totalEmissiveRadiance += vTint.rgb * (.42 + .58 * pow(1. - rim, 2.)) + vec3(1.) * pow(1. - rim, 9.) * .1 * dot(vTint.rgb, vec3(.33));
          }
          ${
            !pictures
              ? ''
              : pictures.drum
                ? 'if (face) totalEmissiveRadiance += mix(paper, ink.rgb, ink.a) * vFace.x;'
                : `if (face) totalEmissiveRadiance += ink.rgb * ink.a * vFace.z * 1.02 + vTint.rgb * (1. - vFace.z) * ink.a * .02
              + vTint.rgb * pow(rim, 2.) * .5;`
          }`,
        )
  }
  material.customProgramCacheKey = () => chest ? 'prop-chest' : 'prop' + (pictures ? (pictures.drum ? '-drum' : '-plaque') : '')
  return material
}

/** Many of one prop in a single draw. */
export class PropBatch {
  readonly mesh: THREE.InstancedMesh
  private readonly tint: THREE.InstancedBufferAttribute
  readonly face?: THREE.InstancedBufferAttribute
  ready = false
  constructor(name: string, material: THREE.Material, size: number, shadow = true, faces = false) {
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(size * 4), 4).setUsage(THREE.DynamicDrawUsage)
    if (faces)
      this.face = new THREE.InstancedBufferAttribute(new Float32Array(size * 4), 4).setUsage(THREE.DynamicDrawUsage)
    // Until the file is here, a speck of nothing with the same attributes: its shader can be built at once.
    const speck = new THREE.BufferGeometry()
    speck.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3))
    speck.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true))
    speck.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(12), 4, true))
    this.mesh = new THREE.InstancedMesh(this.dress(speck), material, size)
    this.mesh.name = name
    this.mesh.count = 0
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = shadow
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }
  private dress(geometry: THREE.BufferGeometry) {
    geometry.setAttribute('aTint', this.tint)
    if (this.face) geometry.setAttribute('aFace', this.face)
    return geometry
  }
  wear(shape: THREE.BufferGeometry) {
    this.mesh.geometry.dispose()
    // A clone that shares the numbers: two batches may show the same prop.
    const own = new THREE.BufferGeometry()
    for (const name of ['position', 'normal', 'color']) own.setAttribute(name, shape.getAttribute(name))
    own.setIndex(shape.getIndex())
    this.mesh.geometry = this.dress(own)
    this.ready = true
  }
  add(matrix: THREE.Matrix4, light: THREE.Color, strength: number, grade: number) {
    const { mesh } = this
    if (!this.ready || mesh.count === mesh.instanceMatrix.count) return -1
    mesh.setMatrixAt(mesh.count, matrix)
    this.tint.setXYZW(mesh.count, light.r * strength, light.g * strength, light.b * strength, grade)
    return mesh.count++
  }
  finish() {
    const { mesh } = this
    if (!mesh.count) return
    uploadBatch(mesh)
    upload(this.tint, 0, mesh.count)
    if (this.face) upload(this.face, 0, mesh.count)
  }
  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.dispose()
  }
}
