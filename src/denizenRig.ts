import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mediaFile } from './media.ts'
import type { Stagehand } from './creatures.ts'
import { denizens, type Denizen, type Burrow } from './burrow.ts'
import type { CombatEvent, Enemy } from './combat.ts'

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const { sin, cos, PI } = Math
const metal = 0xffa464
const blue = 0x4ab3ff

/** Joint anchors in the downloaded bind coordinates, base to head. The
 * beetle has six legs rather than a scaled humanoid walking cycle. */
const spine = {
  worm: [[0,-.41,-.44],[0,-.345,-.15],[0,-.229,.045],[0,-.059,.208],[0,.106,.315],[0,.225,.396],[0,.31,.423]],
  snake: [[0,-.46,0],[-.18,-.34,-.16],[-.15,-.219,-.21],[-.068,-.084,-.175],
    [-.04,.059,-.112],[-.122,.186,-.041],[-.186,.322,.036],[-.184,.399,.148]],
}

export function bindDenizen(type: Denizen, geometry: T.BufferGeometry, surface: T.MeshStandardMaterial) {
  const pos = geometry.getAttribute('position')
  const joints = new Uint16Array(pos.count * 4)
  const weights = new Float32Array(pos.count * 4)
  const bones: T.Bone[] = []
  function bone(point: number[], parent?: number) {
    const b = new T.Bone()
    b.position.fromArray(point)
    if (parent !== undefined) bones[parent].add(b)
    bones.push(b)
    return bones.length - 1
  }
  if (type === 'scarab') {
    bone([0,0,0])
    for (const sign of [-1, 1]) for (const line of [-1,0,1]) {
      const hip = bone([sign*.145,-.038,.052+line*.16],0)
      bone([sign*.17,.012,line*.118],hip)
    }
    for (let i=0;i<pos.count;i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), w=Math.abs(x)
      const row = z > .15 ? 2 : z > -.071 ? 1 : 0
      const hip = 1 + (x < 0 ? 0 : 6) + row*2
      const leg = smooth((w-.15)/.084) * smooth((.042-y)/.085)
      const knee = smooth((w-.254)/.088)
      joints.set([0, hip, hip+1],4*i)
      weights.set([1-leg, leg*(1-knee), leg*knee],4*i)
    }
  } else {
    const line = spine[type]
    for (let j=0;j<line.length;j++) bone(line[j].map((x,k)=>x-(line[j-1]?.[k] ?? 0)), j ? j-1 : undefined)
    for (let i=0;i<pos.count;i++) {
      const y=pos.getY(i)
      let j=0
      while (j < line.length-2 && y>line[j+1][1]) j++
      const v=smooth((y-line[j][1])/(line[j+1][1]-line[j][1]))
      joints.set([j,j+1],i*4)
      weights.set([1-v,v],i*4)
    }
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const body = new T.SkinnedMesh(geometry,surface)
  body.add(bones[0])
  body.bind(new T.Skeleton(bones))
  body.frustumCulled=false
  body.castShadow=body.receiveShadow=true
  body.visible=false
  body.name=denizens[type].name
  const size=denizens[type].size
  body.scale.setScalar(size)
  surface.roughness=type==='scarab' ? .41 : .67
  surface.metalness=type==='scarab' ? .28 : .02
  surface.color.setScalar(1.19)
  return body
}

type Body = ReturnType<typeof bindDenizen>
function dispose(body: Body) {
  body.removeFromParent()
  body.geometry.dispose()
  body.skeleton.dispose()
  body.material.map?.dispose()
  body.material.dispose()
}

export function poseDenizen(body: Body, type: Denizen, age: number, stride: number, wind: number, snap: number, recoil: number, fall: number) {
  const bones=body.skeleton.bones
  if(type==='scarab') {
    // Alternating tripods. Feet lift only on the return stroke.
    for(let i=0;i<6;i++) {
      const side=i<3?-1:1, step=stride+(i%2)*PI
      const lift=Math.max(0,sin(step))*(1-fall)
      const fore=i%3===2
      bones[i*2+1].rotation.set(0,side*(.29*cos(step)-.24*fall),side*(.31*lift+(fore?.65*wind-.43*snap:0)-fall))
      bones[i*2+2].rotation.set(0,side*.18*sin(step),side*(-.54*lift+1.26*fall))
    }
    bones[0].rotation.set(.08*sin(stride*2)-.18*wind+.23*snap-.18*recoil,0,.048*cos(stride)+PI*fall)
    return
  }
  for(let i=1;i<bones.length;i++) {
    const t=i/(bones.length-1)
    if(type==='snake') {
      const hood=i>=bones.length-2
      const sway=sin(age*2.7-t*1.7)+.6*sin(stride-t*4.4)
      bones[i].rotation.set(
        (hood?-.27:.19)*snap-.078*wind-.082*recoil+(i<=3?.46:0)*fall,
        .059*sway, .054*sway*(1-snap)+.09*recoil-.1*fall)
    } else {
      bones[i].rotation.set(
        (i<3?-.155:.097)*sin(age*3.1+t*2)+.129*snap-.082*wind-.064*recoil+.095*fall,
        .047*sin(stride+t*5),.041*sin(age*4-t*5)+.058*recoil)
    }
  }
}

/** Bodies are loaded one chapter at a time. A single visitor can be active
 * and its skeleton doubles as the corpse, without a second live mesh. */
export class DenizenRig {
  readonly root=new T.Group()
  private body?: Body
  private loading?: Denizen
  private closed=false
  private retry=0
  private death=0
  private push=0
  private vx=0
  private vz=0
  private impact=0
  private origin=0
  private lastStride=0

  ready(type: Denizen) { return this.loading===type && !!this.body }

  async prepare(type: Denizen, crew?: Stagehand) {
    if (!type || this.closed || this.loading===type || performance.now()<this.retry) return
    this.loading=type
    if(this.body) dispose(this.body)
    this.body=undefined
    this.clear()
    let actor: Body | undefined
    try {
      const file=await new GLTFLoader().loadAsync(mediaFile('wild-'+type+'.glb'))
      const skin=file.scene.getObjectByProperty('isMesh',true) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
      actor=bindDenizen(type,skin.geometry,skin.material)
      if (crew && !this.closed && this.loading===type) {
        await frame()
        if(actor.material.map) crew.picture(actor.material.map)
        await frame()
        actor.visible=true
        crew.shaders(actor)
        await frame()
        crew.shadows(actor)
        await crew.settled()
      }
      if(this.closed || this.loading!==type) { dispose(actor); return }
      actor.visible=false
      this.root.add(actor)
      this.body=actor
    } catch (e) {
      if(actor) dispose(actor)
      if(this.loading===type) {
        this.loading=undefined
        this.retry=performance.now()+30000
      }
      console.warn('Denizen unavailable',type,e)
    }
  }

  clear() {
    this.death=this.impact=this.lastStride=0
    if(this.body)this.body.visible=false
  }
  dispose() {
    this.closed=true
    if(this.body) dispose(this.body)
    this.body=undefined
  }
  hit(e: CombatEvent,killed: boolean) {
    if(!this.body || e.denizen!==this.loading)return
    this.impact=Math.min(1.3,.45+Math.sqrt(Math.max(0,e.power))*.066)
    if(!killed)return
    this.death=.001
    this.push=e.weapon==='shotgun'||e.powerId==='meteor'?1.04:e.weapon==='katana'?.52:.27
    this.vx=e.dx*this.push
    this.vz=e.dy*this.push
    this.body.position.x=e.x
    this.body.position.z=e.y
    this.origin=this.body.position.y || denizens[this.loading!].size*(this.loading==='snake'?.46:this.loading==='scarab'?.184:.31)
  }
  begin(dt:number) {
    const body=this.body,type=this.loading
    if (!body||!type) return
    body.visible=false
    this.impact=Math.max(0,this.impact-4.1*dt)
    if(!this.death)return
    this.death+=dt
    if (this.death>1.16) { this.clear(); return }
    body.visible=true
    const fall=smooth(this.death/.51)
    body.position.x+=this.vx*dt*4*(1-fall)
    body.position.z+=this.vz*dt*4*(1-fall)
    body.position.y=this.origin+(type==='worm'?-1.27:type==='snake'?-.33:.08)*fall+
      this.push*.32*sin(PI*fall)-1.9*smooth((this.death-.72)/.44)
    body.rotation.z=type==='scarab'?0:.27*fall
    body.material.emissiveIntensity=Math.max(0,body.material.emissiveIntensity-1.6*dt)
    poseDenizen(body,type,this.death,this.lastStride,0,0,this.impact,fall)
  }
  live(e:Enemy,h:Burrow) {
    const body=this.body,type=e.denizen
    if(!body||!type||this.loading!==type)return
    this.death=0
    body.visible=true
    const wind=e.telegraph>0?1-e.telegraph/denizens[type].wind:0
    const strike=h.strike?(.61-h.strike):1
    const snap=sin(Math.min(1,(strike+.035)/.31)*PI)
    const size=denizens[type].size
    const bottom=type==='worm'?.31-1.03*(1-smooth(h.age/.35)):type==='snake'?.46:.184
    const offset=type==='worm'?.635:type==='snake'?.02:0
    body.position.set(e.x-offset*sin(h.bearing),e.z+size*bottom,e.y-offset*cos(h.bearing))
    body.rotation.set(0,h.bearing+(h.strike||e.telegraph?0:h.sweep*.55),0)
    const status=e.statusTime>0
    body.material.emissive.setHex(e.flash>0?0xffd18a:e.statusElement==='fire'?metal:e.statusElement==='poison'?0x7fbb22:blue)
    body.material.emissiveIntensity=e.flash>0?e.flash*4:status?(e.held?.48:.16):0
    this.lastStride=h.stride
    poseDenizen(body,type,h.age,h.stride,wind,snap,this.impact,0)
  }
}
