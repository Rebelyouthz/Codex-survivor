/** Called by rig-breed.py. Both distances index the same original surface
 * samples so that a wound continues across the LOD boundary. */
import { readFileSync, writeFileSync } from 'node:fs'
import meshopt from 'meshoptimizer'
const {MeshoptSimplifier: simplify, MeshoptEncoder: encode} = meshopt
await Promise.all([simplify.ready, encode.ready])
const [dir] = process.argv.slice(2)
function read(name, T) {
  const b = readFileSync(dir+'/'+name)
  return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
}
const positions = read('p', Float32Array)
const indices = read('i', Uint32Array)
const layout = [
  ['position',8], ['normal',4], ['uv',4], ['joints',4], ['weights',4], ['part',8],
].map(([name,stride])=>[name,stride,read(name,Uint8Array)])
const meta = []
for(const [name,target,error] of [['near',14000,.006], ['far',3200,.035]]) {
  const [lod] = target*3<indices.length
    ? simplify.simplify(indices,positions,3,target*3,error)
    : [indices.slice()]
  const [map,count] = encode.reorderMesh(lod,true,true)
  if (count > 65535) throw new Error('Body too large for 16-bit indices')
  const rows = []
  function emit(id,bytes,n,stride,mode) {
    const key = name+'-'+id
    const packed = encode.encodeGltfBuffer(bytes,n,stride,mode)
    writeFileSync(dir+'/'+key,packed)
    rows.push({key,n,stride,mode})
  }
  emit('index',new Uint8Array(new Uint16Array(lod).buffer),lod.length,2,'TRIANGLES')
  for(const [id,stride,bytes] of layout) {
    const reordered = new Uint8Array(count*stride)
    for (let i=0;i<map.length;i++) if (map[i]<count)
      reordered.set(bytes.subarray(i*stride,(i+1)*stride),map[i]*stride)
    emit(id,reordered,count,stride,'ATTRIBUTES')
  }
  meta.push(rows)
  console.log(name, count, 'vertices', lod.length/3, 'triangles')
}
writeFileSync(dir+'/layout.json',JSON.stringify(meta))
