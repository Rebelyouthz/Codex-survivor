/**
 * node scripts/pack-flies.mjs /path/to/exports [output.glb]
 * Requires Pillow and the project's meshoptimizer. Keep the two original Meshy shells, UVs,
 * legs and membranes together. Each triangle belongs to a single breakable part. The contact
 * strip along a cut is pinned so the existing flight shader can flex a continuous surface.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import meshopt from 'meshoptimizer'

const { MeshoptEncoder: encoder, MeshoptSimplifier: simplify } = meshopt
await Promise.all([encoder.ready, simplify.ready])
const [source, target = 'public/media/flies.glb'] = process.argv.slice(2)
const extensions = ['KHR_mesh_quantization', 'EXT_meshopt_compression', 'EXT_texture_webp']
const gltf = {
  asset: { version: '2.0', generator: 'Zero Point · pack-flies' },
  extensionsUsed: extensions, extensionsRequired: extensions,
  scene: 0, scenes: [{ nodes: [0, 1] }], nodes: [], meshes: [], materials: [],
  textures: [], images: [], accessors: [], bufferViews: [],
}
const blocks = []
let offset = 0, reserved = 0
function append(bytes) {
  const block = { buffer: 0, byteOffset: offset, byteLength: bytes.byteLength }
  const pad = (4 - (bytes.byteLength % 4)) % 4
  blocks.push(bytes, Buffer.alloc(pad))
  offset += block.byteLength + pad
  return block
}
function attribute(data, components, componentType, type, extra = {}) {
  const index = type === 'SCALAR'
  const stride = data.BYTES_PER_ELEMENT * components, count = data.length / components
  const mode = index ? 'TRIANGLES' : 'ATTRIBUTES'
  const encoded = encoder.encodeGltfBuffer(new Uint8Array(data.buffer), count, stride, mode)
  const bufferView = gltf.bufferViews.length
  gltf.bufferViews.push({
    buffer: 1, byteOffset: reserved, byteLength: data.byteLength,
    target: index ? 34963 : 34962, ...(!index && { byteStride: stride }),
    extensions: { EXT_meshopt_compression: { ...append(encoded), byteStride: stride, count, mode } },
  })
  reserved += (data.byteLength + 3) & ~3
  return gltf.accessors.push({ bufferView, count, componentType, type, ...extra }) - 1
}
function read(file) {
  const data = readFileSync(file), header = data.readUInt32LE(12)
  const meta = JSON.parse(data.toString('utf8', 20, header + 20))
  const primitive = meta.meshes[0].primitives[0], attr = primitive.attributes
  if (meta.meshes.length !== 1 || meta.skins?.length || meta.meshes[0].primitives.length !== 1)
    throw Error('Expected one unrigged Meshy surface')
  function view(i) {
    const v = meta.bufferViews[i], start = 28 + header + (v.byteOffset ?? 0)
    if (v.byteStride) throw Error('Expected planar accessors')
    return data.subarray(start, start + v.byteLength)
  }
  function array(i, Type) {
    const a = meta.accessors[i], v = view(a.bufferView)
    if (a.componentType !== (Type === Float32Array ? 5126 : 5125)) throw Error('Unexpected attribute format')
    return new Type(v.buffer, v.byteOffset + (a.byteOffset ?? 0), v.length / Type.BYTES_PER_ELEMENT)
  }
  const texture = meta.materials[primitive.material].pbrMetallicRoughness.baseColorTexture.index
  const image = view(meta.images[meta.textures[texture].source].bufferView)
  const webp = execFileSync('python3', ['-c', `
from PIL import Image
import sys
texture = Image.open(sys.stdin.buffer)
texture.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
texture.save(sys.stdout.buffer, 'WEBP', quality=91, method=6)
`], { input: image })
  return { positions: array(attr.POSITION, Float32Array), normals: array(attr.NORMAL, Float32Array),
    uv: array(attr.TEXCOORD_0, Float32Array), indices: array(primitive.indices, Uint32Array), webp }
}

// Both exports face +Z with folded feet beneath the thorax. Each has one wing per side.
function region(x, y, z, big) {
  const right = x > 0
  x = Math.abs(x)
  if (x > (big ? .10 : .074) && y > .018 && z < .044 && z > -.63 * x + .012) return right ? 16 : 15
  if (z > (big ? .149 : .144) && (x < .084 || z > .315 && x < .113)) return 2
  if (z < (big ? -.077 : -.072) && x < (big ? .113 : .073)) return 1
  if (x <= (big ? .099 : .073)) return 0
  return (right ? 6 : 3) + (z > .09 + Math.max(0, x-.095)*.42 ? 0 : z > -.025 ? 1 : 2)
}

function pack(name, id, big) {
  const { positions: v, normals, uv, indices, webp } = read(join(source, name + '.glb'))
  // Bound surface error rather than discarding small disconnected features to hit a budget.
  const [faces, error] = simplify.simplify(indices, v, 3, 3 * (big ? 4500 : 2950), .006)
  const thorax = big ? .10 : .073, root = big ? .097 : .072
  const feet = [[thorax,-.036,.123], [thorax,-.045,.04], [thorax,-.034,-.057]]
  const knees = [[.165,.028,.181], [.2,.03,.067], [.16,.024,-.15]]
  const both = group => [-1,1].flatMap(sign => group.map(([x,y,z]) => [sign*x,y,z]))
  const hinges = [[0,0,0], [0,0,big ? -.077 : -.072], [0,.013,.147],
    ...both(feet), ...both(knees), ...both([[root,big ? .035 : .032,.019]])]
  // UV islands may have several copies of a point. Every copy touching two regions must
  // have exactly zero flex, including the copies that no longer share an index.
  const key = Array.from({length: v.length / 3}, (_,i) => v.subarray(3*i, 3*i+3).join())
  const seams = new Map(), cuts = new Map(), original = [], owners = []
  for (let t=0; t<faces.length; t+=3) {
    const a = faces[t]*3, b = faces[t+1]*3, c = faces[t+2]*3
    const centre = k => (v[a+k]+v[b+k]+v[c+k])/3
    const part = region(centre(0), centre(1), centre(2), big)
    for (let j=t; j<t+3; j++) {
      const i = faces[j], position = key[i]
      seams.set(position, seams.has(position) && seams.get(position) !== part ? -1 : part)
      const unique = i*32 + part
      if (!cuts.has(unique)) {
        cuts.set(unique, original.length)
        original.push(i)
        owners.push(part)
      }
      faces[j] = cuts.get(unique)
    }
  }
  const [remap, count] = encoder.reorderMesh(faces, true, true)
  const xyz = new Float32Array(count*3), normal = new Int8Array(count*4)
  const tex = new Uint16Array(count*2), piece = new Uint16Array(count*2)
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity]
  for (let i=0; i<count; i++) {
    const to = remap[i], from = original[i], part = owners[i]
    for (let k=0; k<3; k++) {
      const n = Math.round(v[from*3+k]*32768)/32768
      xyz[to*3+k] = n
      min[k] = Math.min(min[k], n)
      max[k] = Math.max(max[k], n)
      normal[to*4+k] = Math.round(normals[from*3+k]*127)
    }
    for (let k=0; k<2; k++) tex[to*2+k] = Math.round(uv[from*2+k]*65535)
    const at = part <= 2 ? Math.abs(v[from*3+2]-hinges[part][2]) : Math.abs(v[from*3])-Math.abs(hinges[part][0])
    const flex = Math.min(1, Math.max(0, at/(part >= 15 ? .043 : .061)))
    piece[to*2] = part
    piece[to*2+1] = seams.get(key[from]) === -1 ? 0 : Math.round(255*flex*flex*(3-2*flex))
  }
  const attributes = {
    POSITION: attribute(xyz, 3, 5126, 'VEC3', { min, max }),
    NORMAL: attribute(normal, 4, 5120, 'VEC3', { normalized: true }),
    TEXCOORD_0: attribute(tex, 2, 5123, 'VEC2', { normalized: true }),
    _PIECE: attribute(piece, 2, 5123, 'VEC2'),
  }
  const material = gltf.materials.length
  gltf.images.push({ mimeType:'image/webp', bufferView:gltf.bufferViews.push(append(webp))-1 })
  gltf.textures.push({ extensions: { EXT_texture_webp:{ source:material } } })
  gltf.materials.push({ name, pbrMetallicRoughness:{ baseColorTexture:{index:material}, metallicFactor:.1, roughnessFactor:.4 } })
  gltf.nodes.push({ name, mesh: material, extras: { hinges, meshyTask: id } })
  gltf.meshes.push({ name, primitives:[{ attributes, material, indices:attribute(new Uint16Array(faces),1,5123,'SCALAR') }] })
  console.log(name, count, 'vertices', faces.length/3, 'triangles', error, 'error', webp.length, 'texture bytes')
}

pack('gorefly', '01a2c054-69ae-7086-b845-d0e7dcffaa10', false)
pack('spitter', '01a2c054-7103-719c-8d69-3402ec62649c', true)
gltf.buffers = [{ byteLength:offset }, { byteLength:reserved, extensions:{ EXT_meshopt_compression:{fallback:true} } }]
const text = JSON.stringify(gltf)
const header = Buffer.from(text+' '.repeat((-Buffer.byteLength(text))&3))
const words = (...values) => Buffer.from(Uint32Array.from(values).buffer)
writeFileSync(target, Buffer.concat([words(0x46546c67,2,28+header.length+offset,header.length,0x4e4f534a),
  header,words(offset,0x004e4942),...blocks]))
console.log(target, 28+header.length+offset, 'bytes')
