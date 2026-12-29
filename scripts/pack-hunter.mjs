/**
 * node scripts/pack-hunter.mjs <Meshy export folder> [output folder]
 * Keep a single copy of the quadruped, its 69 original joints and all four original weights.
 * The only tracks discarded are those equal to bind throughout. Raw animated keys are
 * copied verbatim. Floor samples are measured from the deformed surface, never from a proxy.
 * Pillow is used to size the original colour map.
 */
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { AnimationMixer, LoopOnce, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import meshopt from 'meshoptimizer'

const [input, output = 'public/media'] = process.argv.slice(2)
const { MeshoptEncoder: encoder } = meshopt
await encoder.ready
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({}) // floor measurement only
function read(name) {
  const file = readFileSync(join(input, name+'.glb'))
  const end = 20 + file.readUInt32LE(12)
  const json = JSON.parse(file.toString('utf8', 20, end))
  const views = json.bufferViews
  const view = index => {
    const v = views[index], start = end + 8 + (v.byteOffset ?? 0)
    if (v.byteStride || v.buffer) throw Error('Expected contiguous export')
    return file.subarray(start, start + v.byteLength)
  }
  return { file, json, view }
}
async function support(file, name) {
  const {scene,animations:[clip]} = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')
  const mesh = scene.getObjectByProperty('isSkinnedMesh', true)
  const mixer = new AnimationMixer(scene)
  mixer.clipAction(clip).setLoop(LoopOnce,1).play().clampWhenFinished = true
  const root = clip.tracks.find(track => track.name==='root.position')
  const point = new Vector3()
  const floor = Array.from(root.times, time => {
    mixer.setTime(time)
    scene.updateMatrixWorld(true)
    let low = Infinity
    for (let i=0; i<mesh.geometry.attributes.position.count; i++) {
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld)
      low = Math.min(low,point.y)
    }
    const inAir = (name==='lunge' && time>.02 && time<.48) ||
      (name==='pounce' && time>1.16 && time<1.38) || name==='run'
    return inAir ? Math.max(.348,-low) : -low
  })
  // Smooth the move from one support point to the next without slowing a leap.
  return floor.map((v,i) => +(.6*v+.2*(floor[i-1]??v)+.2*(floor[i+1]??v)-.004).toFixed(6))
}
const rig = read('skinwalkerRig'), gltf = rig.json
if (gltf.skins[0].joints.length!==69) throw Error('Expected Meshy quadruped')
const floor = {}, sources = {}
gltf.animations = []
gltf.scenes[0].extras = { floor, sources }
gltf.extensionsUsed = gltf.extensionsRequired = ['EXT_meshopt_compression','EXT_texture_webp']
const blocks = []
let offset = 0, reserved = 0
function append(bytes) {
  const result = {buffer:0,byteOffset:offset,byteLength:bytes.length}
  const pad = (-bytes.length)&3
  blocks.push(bytes,Buffer.alloc(pad))
  offset += bytes.length + pad
  return result
}
const original = gltf.bufferViews
gltf.bufferViews = original.map((v,i) => {
  if (i===gltf.images[0].bufferView) return {}
  const a = gltf.accessors.find(a=>a.bufferView===i)
  const raw = rig.view(i)
  if (a.type==='MAT4') return append(raw)
  const index = a.type==='SCALAR'
  let bytes = new Uint8Array(raw)
  if (index) {
    const order = new Uint32Array(raw.buffer,raw.byteOffset,a.count)
    if (a.componentType!==5125 || order.some(i=>i>65535)) throw Error('Unexpected mesh index')
    bytes = new Uint8Array(Uint16Array.from(order).buffer)
    a.componentType = 5123
  }
  const stride = bytes.byteLength/a.count
  const mode = index ? 'INDICES' : 'ATTRIBUTES'
  const compressed = encoder.encodeGltfBuffer(bytes,a.count,stride,mode)
  const bufferView = {buffer:1,byteOffset:reserved,byteLength:bytes.byteLength,target:index?34963:34962,
    extensions:{EXT_meshopt_compression:{...append(compressed),byteStride:stride,count:a.count,mode}}}
  reserved += (bytes.byteLength+3)&~3
  return bufferView
})
const takes = ['skinwalkerWalk','skinwalkerRun','huntIdle','huntSnarl','huntPounce','huntLunge',
  'huntFlinch','huntBack','huntDeath','huntFall','huntShot']
for (const file of takes) {
  const {file: bytes,json: data,view} = read(file)
  const name = file.replace(/^(skinwalker|hunt)/,'').toLowerCase()
  if (JSON.stringify(data.nodes)!==JSON.stringify(gltf.nodes)) throw Error('Mismatched binding '+name)
  const take = data.animations[0], samplers = [], channels = [], copied = new Map()
  const add = id => {
    if (copied.has(id)) return copied.get(id)
    const a = data.accessors[id], bufferView = gltf.bufferViews.push(append(view(a.bufferView)))-1
    const index = gltf.accessors.push({...a,bufferView})-1
    copied.set(id,index)
    return index
  }
  for (const {target,sampler} of take.channels) {
    const {input,output,interpolation} = take.samplers[sampler]
    const node = data.nodes[target.node]
    const rest = node[target.path] ?? ({rotation:[0,0,0,1],translation:[0,0,0],scale:[1,1,1]})[target.path]
    const a = data.accessors[output], raw = view(a.bufferView)
    const track = new Float32Array(raw.buffer,raw.byteOffset+(a.byteOffset??0),rest.length*a.count)
    if (!track.some((v,i)=>Math.abs(v-rest[i%rest.length])>1e-6)) continue
    channels.push({target,sampler:samplers.length})
    samplers.push({input:add(input),output:add(output),interpolation})
  }
  floor[name] = await support(bytes,name)
  sources[name] = {clip:take.name,sha256:createHash('sha256').update(bytes).digest('hex')}
  gltf.animations.push({name,channels,samplers})
  console.log(name,take.name,channels.length,'tracks',floor[name].length,'root keys')
}
const pic = gltf.images[0], image = rig.view(pic.bufferView)
gltf.textures[0] = {extensions:{EXT_texture_webp:{source:0}}}
pic.mimeType = 'image/webp'
const words = (...v)=>Buffer.from(Uint32Array.from(v).buffer)
for (const [file,size] of [['skinwalker.glb',1536],['skinwalker.small.glb',1024]]) {
  const webp = execFileSync('python3',['-c',`
from PIL import Image
import sys
texture=Image.open(sys.stdin.buffer)
texture.thumbnail((${size},${size}),Image.Resampling.LANCZOS)
texture.save(sys.stdout.buffer,'WEBP',quality=90,method=6)
`],{input:image,maxBuffer:4<<20})
  const base=offset
  gltf.bufferViews[pic.bufferView]=append(webp)
  gltf.buffers = [{byteLength:offset},{byteLength:reserved,extensions:{EXT_meshopt_compression:{fallback:true}}}]
  const json = JSON.stringify(gltf)
  const head = Buffer.from(json+' '.repeat((-Buffer.byteLength(json))&3))
  const dest = join(output,file)
  const glb = Buffer.concat([words(0x46546c67,2,28+head.length+offset,head.length,0x4e4f534a),
    head,words(offset,0x004e4942),...blocks])
  writeFileSync(dest+'.tmp',glb)
  renameSync(dest+'.tmp',dest)
  console.log(file,glb.length)
  offset=base
  blocks.length-=2
}
