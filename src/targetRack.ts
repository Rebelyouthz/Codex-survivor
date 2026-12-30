import * as T from 'three'
import { Surface } from './fittings.ts'
import type { MasteryDrill } from './masteryDrill.ts'

// A spring-mounted oak buck, bound in flax with a beaten copper face plate.
// Feet sit still. The whole upper assembly swings on a pin above the shoe.
function shape() {
  const feet = new Surface(), buck = new Surface()
  const drum = new T.CylinderGeometry(.5,.5,1,16), tube = new T.CylinderGeometry(.5,.5,1,10)
  const rim = new T.TorusGeometry(.472,.028,5,20)
  const straw = new T.CylinderGeometry(.5,.54,1,13)
  const steel = 0x243b42, brass = 0xd99144, light = 0xfdd88a, oak = 0x78442b, flax = 0xca9457, pitch = 0x44291d
  const fire = 0xbf3e27, indigo = 0x214350, hide = 0x865032
  const face = (colour: number, x: number, y: number, z: number, radius: number, depth: number) =>
    buck.piece(drum, colour, x, y, z, radius*2, depth, radius*2, Math.PI/2)
  feet.piece(drum,steel,0,.041,0,.68,.08,.68)
  feet.piece(drum,brass,0,.085,0,.58,.028,.58)
  feet.piece(drum,pitch,0,.108,0,.55,.036,.55)
  for(const x of [-1,1]) {
    feet.box(steel,x*.096,.186,0,.069,.17,.21)
    feet.piece(tube,brass,x*.13,.21,0,.107,.04,.107,0,Math.PI/2)
    for(const z of [-1,1]) feet.piece(tube,brass,.162*x,.129,z*.162,.049,.024,.049)
  }
  buck.box(oak,0,.721,0,.115,1.43,.123)
  for(const y of [.056,.341,.51]) buck.box(steel,0,y,0,.149,.063,.149)
  for(let i=0;i<5;i++)buck.box(i%2?hide:brass,0,.17+.018*i,0,.13,.017,.142,0,0,.02*i)
  buck.box(oak,0,1.087,0,1.17,.109,.115)
  buck.piece(straw,flax,0,.92,0,.517,.564,.34)
  for(const i of [-1,1]) {
    buck.box(pitch,i*.285,1.08,0,.422,.151,.149,.08,0,-.05*i)
    buck.box(hide,i*.452,1.045,0,.105,.18,.18)
    buck.box(steel,i*.55,1.09,0,.1,.152,.151)
    buck.box(brass,i*.575,1.09,0,.023,.163,.158)
    buck.box(indigo,i*.23,1.12,0,.123,.23,.365,0,0,.32*i)
    buck.box(brass,i*.277,1.12,0,.031,.236,.371,0,0,.32*i)
    buck.box(hide,i*.065,1.24,0,.13,.14,.164)
    for(let n=0;n<6;n++) {
      const t=n/5
      buck.box(n%2?flax:light,i*(.03+.179*t),.599-.012*Math.cos(n*27),.067,.041,.117+.023*Math.sin(n*17),.099,0,i*(.095+.26*t))
    }
  }
  for(const y of [.649,.68,.711]) buck.piece(drum,y===.68?brass:hide,0,y,0,.566,.033,.382)
  buck.piece(straw,flax,0,1.41,0,.301,.277,.306)
  buck.piece(tube,steel,0,1.52,0,.359,.081,.357)
  buck.piece(tube,brass,0,1.481,0,.377,.032,.372)
  buck.piece(tube,pitch,0,1.325,0,.324,.028,.321)
  for(let i=-1;i<=1;i++)buck.box(steel,i*.05,1.42,.15,.025,.076,.026)
  buck.box(brass,0,1.51,.163,.068,.115,.033,0,Math.PI/4)
  // Layer edges have actual depth so the boss catches the light on the backswing.
  face(pitch,0,.952,.17,.317,.062)
  face(brass,0,.952,.206,.307,.022)
  face(indigo,0,.952,.22,.28,.019)
  buck.piece(rim,light,0,.952,.236,.464,.464,.34)
  face(fire,0,.952,.234,.201,.02)
  face(pitch,0,.952,.25,.125,.02)
  face(light,0,.952,.265,.09,.028)
  face(fire,0,.952,.282,.064,.016)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    buck.box(light,.259*Math.sin(a),.952+.259*Math.cos(a),.23,.032,.032,.025,0,Math.PI/4-a)
  }
  for(const piece of [drum,tube,rim,straw])piece.dispose()
  return { feet:feet.geometry(), buck:buck.geometry() }
}

export class TargetRack {
  private readonly pad: T.InstancedMesh
  private readonly rack: T.InstancedMesh
  private readonly hinge = new T.Object3D()
  private readonly tint = new T.Color()
  private readonly angles = new Float32Array(3)
  private readonly rates = new Float32Array(3)
  private readonly glow = new Float32Array(3)
  private readonly material = new T.MeshStandardMaterial({ vertexColors:true, roughness:.67, metalness:.16 })
  constructor(field: T.Scene) {
    const {feet, buck} = shape()
    this.pad = new T.InstancedMesh(feet,this.material,3)
    this.rack = new T.InstancedMesh(buck,this.material,3)
    for(const row of [this.pad,this.rack]){
      row.frustumCulled = false
      row.castShadow = row.receiveShadow = true
      field.add(row)
    }
    this.rack.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  reset(run: MasteryDrill) {
    this.angles.fill(0)
    this.rates.fill(0)
    this.glow.fill(0)
    this.pose(run,true)
  }
  advance(run: MasteryDrill) {
    for(let n=0;n<run.posts.length;n++){
      const p=run.posts[n]
      if(p.last===run.sim.tick){
        this.rates[n]=Math.min(3.1,this.rates[n]+.77+.173*Math.sqrt(p.force))
        this.glow[n]=1
      }
      this.rates[n] -= (145*this.angles[n] + 7.3*this.rates[n])/60
      this.angles[n] += this.rates[n]/60
      this.glow[n] *= .83
    }
  }
  pose(run: MasteryDrill, reset=false) {
    const obj=this.hinge
    for(let i=0;i<run.posts.length;i++) {
      const p=run.posts[i]
      const yaw=-.95 - .14*p.y
      if(reset){
        obj.position.set(p.x,0,p.y)
        obj.rotation.set(0,yaw,0)
        obj.updateMatrix()
        this.pad.setMatrixAt(i,obj.matrix)
      }
      obj.position.set(p.x,.21,p.y)
      obj.rotation.set(-this.angles[i],yaw,.045*Math.sin(p.y),'YXZ')
      obj.updateMatrix()
      this.rack.setMatrixAt(i,obj.matrix)
      const g = this.glow[i]
      this.rack.setColorAt(i,this.tint.setRGB(1+.9*g,1+.39*g,1+.11*g))
    }
    if(reset)this.pad.instanceMatrix.needsUpdate=true
    this.rack.instanceMatrix.needsUpdate=true
    if(this.rack.instanceColor)this.rack.instanceColor.needsUpdate=true
  }
  dispose() {
    for(const row of [this.pad,this.rack]){
      row.removeFromParent()
      row.dispose()
      row.geometry.dispose()
    }
    this.material.dispose()
  }
}
