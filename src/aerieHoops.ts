import * as T from 'three'
import { hoopRadius, type WindLetter } from './aeriePost.ts'
import type { GameSound } from './sound.ts'

/** One shared strip of folded ribbon. A dark selvage separates the lit edge
 * from both Danakil's salt and Socotra's wet ground. No decal or post pass. */
function makeRibbon() {
  const pos: number[] = [], rgb: number[] = [], ix: number[] = []
  const tint = new T.Color()
  function point(x: number, y: number, z: number, colour: number) {
    pos.push(x,y,z)
    tint.set(colour)
    rgb.push(tint.r,tint.g,tint.b)
    return pos.length / 3 - 1
  }
  function quad(a:number,b:number,c:number,d:number) { ix.push(a,b,c, a,c,d) }
  const tau = 2 * Math.PI
  // Leave the middle empty for the hero, including at the moment of takeoff.
  for (let arc = 0; arc < 3; arc++) {
    for (let i=0; i<=18; i++) {
      const t = (arc + .025 + i*.95/18)*tau/3
      const x = Math.sin(t), z = Math.cos(t)
      const y = .125 + .038*Math.sin(3*t)
      const r = hoopRadius
      const a = point(x*(r-.079),y,z*(r-.079),0x071623)
      point(x*(r-.046),y+.056,z*(r-.046),i%6 ? 0x80e5ff : 0xffffff)
      point(x*(r+.032),y+.073,z*(r+.032),0xe2fbff)
      point(x*(r+.068),y,z*(r+.068),0x14283c)
      if (i) for(let j=0;j<3;j++) quad(a+j-4,a+j-3,a+j+1,a+j)
    }
  }
  // These two swallowtails point to the following gate. The angle
  // follows the actual bend, so the player can steer by silhouette.
  for (const sign of [-1,1]) {
    const tip = point(0,.27,1.97,0xffffff)
    const outer = point(.57*sign,.20,1.43,0x5691bd)
    const fold = point(.31*sign,.24,1.54,0x3e6681)
    const base = point(0,.22,1.61,0xf6fdff)
    quad(tip,outer,fold,base)
    const seam = point(.15*sign,.15,1.34,0x196581)
    ix.push(base,fold,seam)
    const flank = point(1.34*sign,.19,0,0x256da2)
    const pin = point(1.34*sign,.48,0,0xffffff)
    const foot = point(1.34*sign,.095,-.38,0x3e6578)
    const edge = point(1.51*sign,.13,0,0x64bef5)
    quad(pin,flank,foot,edge)
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.setIndex(ix)
  return shape
}

export class AerieHoops {
  readonly mesh = new T.InstancedMesh(makeRibbon(), new T.MeshBasicMaterial({
    vertexColors:true, side:T.DoubleSide, toneMapped:false,
  }),3)
  private frame = new T.Object3D()
  private tint = new T.Color()
  private line?: WindLetter
  private count = 0
  private lastTick = -1
  private calm = false
  constructor() {
    this.mesh.name = 'Kindle · Sera’s ribbon'
    this.mesh.frustumCulled = false
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.visible = false
  }
  show(line: WindLetter | undefined, tick: number, calm: boolean, sound: GameSound) {
    const mesh = this.mesh
    if (!line || (line.complete && tick-line.last > 28)) {
      mesh.visible = false
      return
    }
    if (line !== this.line) {
      this.count = 0
      this.lastTick = -1
      this.line = line
    }
    mesh.visible = true
    if (tick === this.lastTick && calm === this.calm) return
    this.lastTick = tick
    this.calm = calm
    if (line.passed > this.count) {
      if (line.complete) sound.sky('answer')
      else sound.fitKnock('sight','set',.62)
    }
    this.count = line.passed
    const age = tick - line.last
    mesh.count = 0
    for (let i=0; i<line.hoops.length; i++) {
      const mark = line.hoops[i], next = line.hoops[i+1]
      const done = i < this.count
      if (done && (i < this.count-1 || age >= 28)) continue
      const active = i === this.count
      const yaw = next ? Math.atan2(next.x-mark.x,next.y-mark.y) : line.heading
      const u = calm ? 0 : done ? age/28 : active ? .5 + .5*Math.sin(tick*.076) : 0
      const scale = done ? 1 - u*u : 1
      const f = this.frame
      f.rotation.y = yaw
      f.position.set(mark.x,done ? .94*u : .074*u,mark.y)
      f.scale.set(scale,scale,scale)
      f.updateMatrix()
      this.tint.set(done ? 0xffc364 : active ? 0x92fbff : 0x71899a)
      mesh.setMatrixAt(mesh.count, f.matrix)
      mesh.setColorAt(mesh.count++,this.tint)
    }
    mesh.visible = mesh.count > 0
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
  }
}
