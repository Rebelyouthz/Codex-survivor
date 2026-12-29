/** Extract just the two shipping surfaces for the Meshy skin transfer.
 * node scripts/mesh-surfaces.mjs /path/to/exports
 * No bind pose, motion or geometry is authored here. */
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs'
import {join} from 'node:path'
import meshopt from 'meshoptimizer'
const {MeshoptDecoder: decoder, MeshoptEncoder: encoder} = meshopt
await Promise.all([decoder.ready, encoder.ready])
const dir = process.argv[2]
const out = join(dir,'work')
mkdirSync(out,{recursive:true})
const list = JSON.parse(readFileSync(join(dir,'bindings.json')))
for(const breed of Object.keys(list)) {
  const b = readFileSync('public/media/'+breed+'.glb')
  const last = 20 + b.readUInt32LE(12)
  const file = JSON.parse(b.subarray(20,last).toString())
  const target=join(out,breed)
  writeFileSync(target+'.json',JSON.stringify(file.scenes[0].extras))
  for(const [i,mesh] of file.meshes.entries()) {
    const attrs = mesh.primitives[0].attributes
    const base=target+i
    for(const key of ['POSITION','JOINTS_0','WEIGHTS_0','_PART']) {
      const ext = file.bufferViews[file.accessors[attrs[key]].bufferView].extensions.EXT_meshopt_compression
      const bytes = new Uint8Array(ext.count*ext.byteStride)
      const start = last+8+ext.byteOffset
      decoder.decodeGltfBuffer(bytes,ext.count,ext.byteStride,b.subarray(start,start+ext.byteLength),ext.mode)
      writeFileSync(base+key,bytes)
    }
    const skin=base+'.skin'
    if (existsSync(skin)) {
      const data=readFileSync(skin)
      writeFileSync(skin+'.opt',encoder.encodeGltfBuffer(new Uint8Array(data),data.length/8,8,'ATTRIBUTES'))
    }
  }
}
