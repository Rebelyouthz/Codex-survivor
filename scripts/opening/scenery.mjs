// Bake just the scenery of the title sequence. No Three.js or GLBs in the menu.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { buildStructure } from '../../src/campBuildings.ts'
import { unitStone } from '../../src/nature.ts'
import { Pieces } from '../../src/landmarks.ts'
import { temple } from '../../src/tepe.ts'
const out = process.argv[2]
const vertex = new T.Vector3(), normal = new T.Vector3(), tint = new T.Color(), col = new T.Color()
const model = new T.Matrix4(), matrix = new T.Matrix4(), inv = new T.Matrix3()
function bake(name, root) {
  root.updateMatrixWorld(true)
  let count = 0
  root.traverseVisible(m => {
    if (m.isMesh && m.material.color) count += (m.isInstancedMesh ? m.count : 1) * (m.geometry.index ?? m.geometry.attributes.position).count
  })
  let offset = 0
  const buffer = new Float32Array(count*10)
  root.traverseVisible(m => {
    if (!m.isMesh || !m.material.color) return
    const a = m.geometry.attributes, ix = m.geometry.index
    if (!a.normal) m.geometry.computeVertexNormals()
    const n = m.isInstancedMesh ? m.count : 1
    for (let k=0;k<n;k++) {
      tint.copy(m.material.color)
      matrix.copy(m.matrixWorld)
      if (m.isInstancedMesh) {
        m.getMatrixAt(k, model)
        matrix.multiply(model)
        if (m.instanceColor) m.getColorAt(k, tint)
      }
      inv.getNormalMatrix(matrix)
      for (let i=0;i<(ix??a.position).count;i++){
        const j = ix ? ix.getX(i) : i
        vertex.fromBufferAttribute(a.position,j).applyMatrix4(matrix).toArray(buffer,offset)
        normal.fromBufferAttribute(a.normal,j).applyNormalMatrix(inv).toArray(buffer,offset+3)
        col.copy(tint)
        if (a.color && m.material.vertexColors) col.multiply(new T.Color().fromBufferAttribute(a.color,j))
        col.toArray(buffer,offset+6)
        buffer[offset+9]=m.material.isMeshBasicMaterial ? 2 : 1
        offset+=10
      }
    }
  })
  writeFileSync(out+'/'+name+'.raw',buffer)
  console.log(name,offset/30)
}
for (const name of ['home','forge','shop','stash','questboard','observatory']) bake(name,buildStructure(name,4).group)
const court = new Pieces()
temple(court, new Pieces())
bake('tepe',court.build())
for (let i=0;i<5;i++){
  const g = unitStone(833+i,.9,1,.85,{round:.17,steps:4,cuts:5,bite:.058})
  g.computeBoundingBox()
  g.center()
  const b=g.boundingBox
  g.scale(1/(b.max.x-b.min.x),1/(b.max.y-b.min.y),1/(b.max.z-b.min.z))
  bake('slab'+i,new T.Mesh(g,new T.MeshStandardMaterial({color:0xc9baa1,vertexColors:true})))
}
