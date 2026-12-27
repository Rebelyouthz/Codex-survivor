/** Called by rig-breed.py. Both distances index the same original surface
 * samples so that a wound continues across the LOD boundary. */
import { readFileSync, writeFileSync } from 'node:fs'
import meshopt from 'meshoptimizer'
const {MeshoptSimplifier: simplify, MeshoptEncoder: encode} = meshopt
await Promise.all([simplify.ready, encode.ready])
const [dir, skinCount] = process.argv.slice(2)
function read(name, T) {
  const b = readFileSync(dir+'/'+name)
  return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
}
const positions = read('p', Float32Array)
const indices = read('i', Uint32Array)
// The attached prop is appended as a rigid submesh. Keep its silhouette
// intact even when the simplifier would collapse the slender grip or blade.
const boundary = indices.findIndex(i => i >= Number(skinCount))
const body = boundary < 0 ? indices : indices.subarray(0, boundary)
const prop = indices.subarray(body.length)
const layout = [
  ['position',8], ['normal',4], ['uv',4], ['joints',4], ['weights',4], ['part',8],
].map(([name,stride])=>[name,stride,read(name,Uint8Array)])
// Do this after reduction so the simplifier cannot stitch fracture seams back
// together. A loose triangle must travel with exactly one fragment. Reuse its
// original bind weights on both sides so the unbroken skin stays watertight.
const parts = read('part',Uint16Array)
const cell = i => parts[i*4+1]
function splitSeams(lod) {
  const source=[], owner=[], ids=new Map()
  for (let t=0;t<lod.length;t+=3) {
    const b=lod[t+1], c=lod[t+2]
    const pivot=cell(b)===cell(c) ? b : lod[t]
    for (let k=t;k<t+3;k++) {
      const v=lod[k], key=v*65536+cell(pivot)
      let out=ids.get(key)
      if (out===undefined) {
        out=source.length
        ids.set(key,out)
        source.push(v)
        owner.push(pivot)
      }
      lod[k]=out
    }
  }
  return {source, owner}
}
const meta = []
for(const [name,target,error] of [['near',14000,.006], ['far',3200,.035]]) {
  const budget = target * 3 - prop.length
  const [skin] = budget < body.length
    ? simplify.simplify(body,positions,3,budget,error)
    : [body]
  const lod = new Uint32Array(skin.length + prop.length)
  lod.set(skin)
  lod.set(prop, skin.length)
  const {source,owner}=splitSeams(lod)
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
    for (let i=0;i<map.length;i++) if (map[i]<count) {
      const v=source[i]
      reordered.set(bytes.subarray(v*stride,(v+1)*stride),map[i]*stride)
      if (id==='part') {
        const p=owner[i]*stride
        const n=parts[4*v]===parts[4*owner[i]] ? 4 : 6
        reordered.set(bytes.subarray(p,p+n),map[i]*stride)
      }
    }
    emit(id,reordered,count,stride,'ATTRIBUTES')
  }
  meta.push(rows)
  console.log(name, count, 'vertices', lod.length/3, 'triangles')
}
writeFileSync(dir+'/layout.json',JSON.stringify(meta))
