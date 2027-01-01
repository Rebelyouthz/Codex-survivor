import * as T from 'three'
import { SOCOTRA, DANAKIL, TIANMEN, SKY_TICKS } from './aerie.ts'
import { nestX, nestZ, overBrook, wingSeconds } from './aeriePatrol.ts'
import { AerieHoops } from './aerieHoops.ts'
import type { Letters } from './aeriePost.ts'
import { contactShadow } from './contactShadow.ts'
import { createDragonBody } from './dragonBody.ts'
import { createAerieEgg, crackEgg, createCradle } from './dragonEgg.ts'
import type { CombatSim } from './combat.ts'
import type { LivRig } from './livRig.ts'
import type { GameSound } from './sound.ts'

const smooth = T.MathUtils.smoothstep

// One surface with advected turbulence in its own coordinates. No light,
// particles or second bloom pass. The 4 KiB field is shared by all breaths.
function emberField() {
  const values = new Uint8Array(64*64)
  let seed = 0x7d113d
  for (let i=0;i<values.length;i++) {
    seed ^= seed<<13
    seed ^= seed>>>17
    seed ^= seed<<5
    values[i] = seed>>>24
  }
  const map = new T.DataTexture(values,64,64,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
function kindleFire() {
  const shape = new T.CylinderGeometry(.034,1,1,24,16,true)
  shape.rotateX(-Math.PI/2)
  shape.translate(0,0,.5)
  const material = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ beat:{value:0}, coal:{value:emberField()} },
    vertexShader:`
      uniform float beat;
      varying vec3 plume;
      varying float front;
      void main(){
        vec3 p = position;
        float z = p.z;
        float a = uv.x * 6.283185;
        float flow = z*17. - beat*23.;
        float flare = sin(a*3.+flow)*.124 + sin(a*7.+flow*1.35)*.12 + cos(flow*1.7+a)*.11;
        p.xy *= (1.24 + flare - .25*z)*(.59 + beat*.61);
        p.xy += vec2(.05*sin(flow),.21+.047*cos(flow)) * sin(z*3.14159);
        vec4 mv = modelViewMatrix * vec4(p,1.);
        vec3 n = normalize(normalMatrix * normal);
        front = abs(dot(n,-normalize(mv.xyz)));
        plume = p;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader:`
      uniform sampler2D coal;
      uniform float beat;
      varying vec3 plume;
      varying float front;
      float turbulence(vec2 p){return texture2D(coal,p/64.).r;}
      void main(){
        float z = plume.z;
        vec2 p = vec2(plume.x*3.7+plume.y*3.25, z*8. - beat*13.);
        float roll = turbulence(p+vec2(0.,beat*2.));
        vec2 curl = p*2.65 + vec2(roll*1.7,roll);
        float heat = roll*.41 + .33*turbulence(curl) + .19*turbulence(curl*2.8) + .07*turbulence(curl*5.7);
        float shaft = smoothstep(.05,.81,front);
        float tail = smoothstep(.50,1.,z);
        float fuel = heat*1.52 + .46*shaft - tail*.88 - .46*z - .34 - .74*smoothstep(.42,1.,beat);
        float fade = smoothstep(.095,.33,fuel) * (1.-tail) * (1.-smoothstep(.72,1.,beat));
        vec3 ember = mix(vec3(.89,.018,.002),vec3(1.6,.15,.002),smoothstep(.15,.55,fuel));
        vec3 fire = mix(ember,vec3(4.,2.,.38),smoothstep(.53,1.08,fuel));
        fire = mix(fire,vec3(3.2,2.4,1.52),1.-smoothstep(0.,.24,z));
        gl_FragColor = vec4(fire,fade*(.51+.48*shaft));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const cone = new T.Mesh(shape,material)
  cone.name = 'Kindle · breath'
  cone.visible=false
  return cone
}
export class AerieView {
  private lap = 0
  private hoops?: AerieHoops
  private hem = 0
  private coat?: number[]
  private replyAt = -10
  private readonly body = createDragonBody()
  private readonly shade = new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2), contactShadow())
  private readonly bed = createCradle()
  private readonly egg = createAerieEgg()
  private readonly fire = kindleFire()
  readonly root = new T.Group()
  private readonly seat = new T.Vector3()
  private readonly target = new T.Vector3()
  private elapsed = 0
  private lastFlight = -1
  private previous: CombatSim | undefined
  private clock = 0
  private wake = -10
  private bond = 0
  private focus = 0
  constructor(parent:T.Scene){
    this.root.name = 'Kindle · family'
    this.root.add(this.egg,this.body.root,this.fire,this.shade,this.bed)
    this.root.visible=false
    parent.add(this.root)
  }
  /** The watch borrows these objects while the camp is paused. Their next
   * ordinary camp pose resets position, scale and visibility on return. */
  watchKit() {
    return { body: this.body, bed: this.bed, fire: this.fire, home: this.root }
  }
  answer(care:number){
    this.bond=care
    this.wake=this.clock
  }

  /** Stitch the three scraps into the existing rim. Retain the original
   * fold shading and restore it if a different save opens on this device. */
  private stitch(letters: Letters | undefined, greet: boolean) {
    const mask = (letters?.[SOCOTRA] === 'read' ? 1 : 0) |
      (letters?.[DANAKIL] === 'read' ? 2 : 0) | (letters?.[TIANMEN] === 'read' ? 4 : 0)
    if (mask === this.hem) return
    if (greet && (mask & ~this.hem)) this.replyAt = this.clock
    this.hem = mask
    const positions = this.bed.geometry.getAttribute('position')
    const colours = this.bed.geometry.getAttribute('color')
    this.coat ??= Array.from(colours.array)
    colours.array.set(this.coat)
    const thread = new T.Color()
    for (let i=0;i<positions.count;i++) {
      const z=positions.getZ(i)
      if (z < .15 || positions.getY(i) < .058) continue
      const angle=Math.atan2(positions.getX(i),z)
      const part=Math.round(angle/.76)
      const edge=Math.abs(angle-.76*part)
      if (edge>.28 || Math.abs(part)>1 || !(mask & (1 << (part+1)))) continue
      thread.set(edge>.2 ? 0xffdc92 : part===-1 ? 0xf79440 : part===0 ? 0x65ece0 : 0xb097ff)
      thread.multiplyScalar(.52 + .45*colours.getX(i))
      colours.setXYZ(i,thread.r,thread.g,thread.b)
    }
    colours.needsUpdate = true
  }

  update(s:CombatSim | undefined, camera:T.PerspectiveCamera, dt:number,
      open:boolean, nest:number, care:number, calm:boolean, sound:GameSound, letters?:Letters, patrol=false){
    const changed = s !== this.previous
    const inCamp = !!s?.inCamp && nest > 0
    const age = s?.flightAge ?? -1
    const chapter = s?.afterIndex
    const landmark = !!s && !!chapter && (chapter===SOCOTRA || chapter===DANAKIL || chapter===TIANMEN)
      && s.phase === 3 && !s.bossSpawned && !s.finale && s.status !== 'dead'
    this.previous = s
    if (!inCamp || changed || !patrol || open || calm) this.lap=0
    if (changed) {
      this.lastFlight=-1
      this.wake=-10
      this.replyAt=-10
      this.focus=0
    }
    const line = s?.windLine
    if (line && !this.hoops) {
      this.hoops = new AerieHoops()
      this.root.parent?.add(this.hoops.mesh)
    }
    this.hoops?.show(line,s?.tick ?? 0,calm,sound)
    const show = !!s && (inCamp || landmark || age>=0)
    this.root.visible=show
    if (!show || !s) {
      if (s && this.lastFlight > 0 && age<0 && !s.finale) sound.sky('alight')
      this.lastFlight=-1
      this.focus=0
      return
    }
    const body = this.body, dragon = body.root, shell = this.egg, flame = this.fire
    this.shade.visible = age<0
    this.bed.visible=false
    flame.visible = false
    this.clock+=Math.min(.06,dt)
    if (age>=0) {
      this.focus=0
      this.ride(s,age,sound)
      return
    }
    this.lastFlight=-1
    const c = inCamp ? care : chapter===TIANMEN ? 2 : 1
    const ageAtHome = this.clock-this.wake
    const waking = ageAtHome < 2.2 && c===this.bond
    const cracked = c>=2 ? !calm && waking && c===2 ? smooth(ageAtHome,0,1.02) : 1 : 0
    const grown = c===3 ? !calm && waking ? smooth(ageAtHome,0,1.48) : 1 : 0
    const goal = s.objectives[2]
    const x = inCamp ? nestX : goal.x + 1.66, z = inCamp ? nestZ : goal.y - 3.64
    if (inCamp && c>0) {
      this.stitch(letters,open && !changed)
      const lining = waking && !calm && c===1 ? smooth(ageAtHome,0,.68) : 1
      this.bed.position.set(x,.006,z)
      this.bed.scale.set(1+.47*grown,lining,1+.32*grown)
      this.bed.visible=true
    }
    this.shade.position.set(x,.023,z)
    this.shade.scale.set(.8+grown,.99,.68+grown*.5)
    shell.visible = cracked<1 || c<2
    dragon.visible = cracked>.02
    if(shell.visible) {
      const rocking = calm ? 0 : .04*Math.sin(this.clock*9)*Math.max(0,Math.sin(this.clock*2))**8
      shell.position.set(x,.04,z)
      shell.rotation.set(0,.29,rocking)
      shell.scale.setScalar((inCamp ? 1.16 : 1.32)*(1-.99*smooth(cracked,.7,1)))
      crackEgg(shell,cracked)
    }
    if(dragon.visible) {
      if (inCamp && c===3 && patrol && !calm && !open && !waking) {
        const before=this.lap
        this.lap=(this.lap+Math.min(.06,dt))%33
        const elapsed=this.lap-1.8
        if (elapsed>=0 && elapsed<wingSeconds) {
          if (before<1.8) sound.sky('wing')
          const u=elapsed/wingSeconds
          const t=u*u*(3-2*u)
          overBrook(dragon.position,t)
          const look=overBrook(this.target,t+.018)
          const behind=overBrook(this.seat,t-.018)
          const heading=Math.atan2(look.x-behind.x,look.z-behind.z)
          const bank=Math.atan2(look.x-dragon.position.x,look.z-dragon.position.z)-heading
          const blend=smooth(u,0,.12)*(1-smooth(u,.87,1))
          const turn=heading-.97
          dragon.rotation.set(0,.97+Math.atan2(Math.sin(turn),Math.cos(turn))*blend,
            -.36*blend*Math.sin(bank*2),'YXZ')
          dragon.scale.setScalar(.66-.11*blend)
          body.pose(this.clock,1,'fly')
          this.shade.position.set(dragon.position.x,.023+.11*blend,dragon.position.z)
          this.shade.scale.set(1.8-.64*blend,1,1.18-.48*blend)
          return
        }
        if (before<1.8+wingSeconds && elapsed>=wingSeconds) sound.sky('alight')
      }
      const rest = !open && inCamp && Math.hypot(s.player.x-x,s.player.y-z)>4.4
      dragon.position.set(x,.04,z)
      dragon.rotation.set(0,.97,0)
      dragon.scale.setScalar((1-.34*grown)*smooth(cracked,.02,.78))
      const greeting = waking || (inCamp && this.clock-this.replyAt < 1.65)
      body.pose(this.clock,grown,greeting && !calm ? 'call' : rest ? 'sleep' : 'rest')
    }
    if (!inCamp) return
    // Reuse the camp camera and its ordinary render. Only the optional
    // close-up needs a moving lens. Never keep tracking after dismissal.
    this.focus = !open ? 0 : calm ? 1 : T.MathUtils.damp(this.focus,1,8,dt)
    if (!this.focus) return
    const eye = camera.position, view=this.target
    const height=.56+grown*.48
    const distance = (2.65 + 3.45*grown) * Math.max(1,.75/camera.aspect)
    const wide = camera.aspect > 1.18
    view.set(x+(wide ? distance*Math.min(.67,camera.aspect*.23) : 0),height-(wide ? 0 : distance*.225),z)
    eye.lerp(this.seat.set(view.x+.03*distance, height+distance*.43, z+distance),this.focus)
    camera.lookAt(view)
  }

  // Seat Liv after her leg pose and before the hand sockets, muzzle flashes
  // and sword trail are sampled. A paused frame must not displace her twice.
  seatRider(s:CombatSim, rig:LivRig, heading:number) {
    const age=s.flightAge, up=s.flightLift
    if (age<0) return
    const body=this.body, dragon=body.root, p=s.player
    const onset = Math.min(1,age/19,(SKY_TICKS-age)/30)
    if (s.flameAge>=0 && s.flameAge<19) {
      const turn=Math.atan2(s.wingX,s.wingY)-heading
      heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-smooth(s.flameAge,4,19))
    }
    const f=smooth(onset,0,1)
    this.egg.visible=false
    dragon.visible=age>0
    dragon.position.set(p.x, .14+up*.82, p.y)
    dragon.scale.setScalar(.68*f)
    this.elapsed=age/60
    dragon.rotation.set(0,heading,0)
    body.pose(this.elapsed,1,'fly')
    body.saddle.getWorldPosition(this.seat)
    rig.root.position.y += (this.seat.y - rig.seatHeight - rig.root.position.y)*up
    rig.root.position.x += (this.seat.x-rig.root.position.x)*up
    rig.root.position.z += (this.seat.z-rig.root.position.z)*up
  }

  private ride(s:CombatSim, age:number, sound:GameSound) {
    const body=this.body, p=s.player, tick=s.flameAge
    if (age>=0 && age<20 && this.lastFlight<0) sound.sky('lift')
    if (age>0 && this.lastFlight>=0) {
      if (Math.floor((age-48)/64) > Math.floor((this.lastFlight-48)/64) && tick<9) sound.sky('fire')
      else if (Math.floor(age/32)>Math.floor(this.lastFlight/32) && age<209) sound.sky('wing')
    }
    this.lastFlight=age
    if (tick<0 || tick>=19) return
    const beat = tick / 19
    body.openJaw(Math.sin(beat*Math.PI))
    const flame=this.fire
    flame.visible=true
    const point = this.target.set(p.x+s.wingReach*s.wingX,.14,p.y+s.wingReach*s.wingY)
    body.muzzle.getWorldPosition(flame.position)
    flame.lookAt(point)
    const width=T.MathUtils.clamp(s.wingReach/6.2,.22,1)
    flame.scale.set(2*width,1.68*width,flame.position.distanceTo(point)*(.91+.14*smooth(beat,0,.25)))
    flame.material.uniforms.beat.value=beat
  }

  dispose() {
    this.root.removeFromParent()
    this.body.dispose()
    this.egg.traverse(o=>{
      if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
    })
    this.bed.geometry.dispose()
    this.bed.material.dispose()
    this.shade.geometry.dispose()
    this.shade.material.dispose()
    this.fire.geometry.dispose()
    this.fire.material.uniforms.coal.value.dispose()
    this.fire.material.dispose()
  }
}
