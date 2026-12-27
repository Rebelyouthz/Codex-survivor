import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial, type Object3D } from 'three'

// Repoussé plates and enamel inlays share one vertex-colour draw. Build in
// bind space, then attach to Spine2 so the entire relief follows the rib cage.
export function sunMantle(chest: Object3D) {
  const pos: number[] = [], rgb: number[] = []
  const gold = new Color(0xe4a039), light = new Color(0xffdb76), edge = new Color(0x653616)
  const blue = new Color(0x123870), lapis = new Color(0x237bb4), turquoise = new Color(0x35d3ca)
  type Point = [number, number, number]
  function face(a: Point, b: Point, c: Point, color: Color) {
    pos.push(...a, ...b, ...c)
    for (let i=0; i<3; i++) rgb.push(color.r, color.g, color.b)
  }
  function ring(x: number, y: number, z: number, radius: number, width: number, color: Color) {
    const point = (r: number, t: number): Point => [x+r*Math.cos(t),y+r*Math.sin(t),z]
    for (let i=0; i<36; i++) {
      const t = Math.PI*i/18, end = Math.PI*(i+1)/18
      const a = point(radius,t), b = point(radius,end)
      face(a,b,point(radius-width,t),color)
      if (radius>width) face(point(radius-width,t),b,point(radius-width,end),color)
    }
  }
  for (const sign of [-1,1]) {
    // Sweep the longer feathers back to clear the hammer during the wind-up.
    for (let layer=0; layer<3; layer++) {
      const count = 14-layer*2
      for (let i=0; i<count; i++) {
        const f = i/(count-1), angle = .62-1.42*f
        const reach = 2.32-.55*layer-.48*f
        const point = (u: number,v: number,h=0): Point => {
          const along = reach*u, across = (.075+.08*u-.014*layer)*v
          return [sign*(.16+along*Math.cos(angle)-across*Math.sin(angle)),
            2.61+along*Math.sin(angle)+across*Math.cos(angle)+.11*Math.sin(u*Math.PI),
            -.43-.46*u-.58*along+.081*layer-.006*i+h]
        }
        const ink = layer===2 ? turquoise : (i+layer)%2 ? blue : lapis
        for (const side of [-1,1]) {
          const a = point(0,0), b = point(.79,side), c = point(1,0), d = point(.78,0,.043)
          const e = point(.77,.85*side,.012), tip = point(.91,0,.026)
          face(a,b,e,edge)
          face(e,b,c,gold)
          face(e,c,tip,light)
          face(a,e,d,side===1 ? ink : ink.clone().multiplyScalar(.64))
          face(e,tip,d,ink)
          face(a,d,point(.78,.07*side,.045),light)
        }
      }
    }
  }
  // The seven interlocking circles are visible from the front and back.
  for (const sign of [-1,1]) {
    const front = sign===1, r = front ? .182 : .37
    const base = front ? .365 : -.56
    const y = front ? 2.55 : 2.67
    ring(0,y,base,r,r,blue)
    ring(0,y,base+sign*.003,r,.08*r,gold)
    ring(0,y,base+sign*.004,r*.86,.019*r,light)
    for (let i=0;i<7;i++) {
      const a = i*Math.PI/3, shift = i===6 ? 0 : r*.41
      ring(Math.sin(a)*shift,y+Math.cos(a)*shift,base+sign*.007,.41*r,.045*r,light)
    }
    ring(0,y,base+sign*.009,r*.11,r*.11,turquoise)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mesh = new Mesh(geo,new MeshStandardMaterial({vertexColors:true,metalness:.47,roughness:.43,side:DoubleSide}))
  mesh.name = 'Seven circles'
  mesh.castShadow = true
  chest.attach(mesh)
  return mesh
}
