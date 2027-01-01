import * as T from 'three'
import { BatSurface } from './devilBatMesh.ts'
import { upload, uploadBatch } from './instanceUpload.ts'
import { contactShadow } from './contactShadow.ts'
import type { AerieView } from './aerieView.ts'
import { lanes, type Lane, type NestWatch, type Signal } from './nestWatch.ts'

const { sin, cos, PI } = Math
const dark = 0x352a29, copper = 0x996040, gold = 0xd79c49, lamp = 0xffc566, ice = 0x67efff
const gate = -3.27, nest = 2.45
const trackX = (i: number, t: number) => (i - 1) * (2.66 - t*t*2.35 + sin(t*PI)*.22)
const trackZ = (t: number) => gate + (nest - gate) * t
const scaleToFit = (box: DOMRect) => Math.max(1,Math.min(box.width/9.72,box.height/8.64))
const columnX = [-3.27, -.81, 3.27], columnZ = [.24, -.35, .24]
const channel = () => new T.InstancedBufferAttribute(new Float32Array(4*32), 4).setUsage(T.DynamicDrawUsage)

/** All the masonry, wood, pines and grass are fixed once. Each shape
 * reserves just the end of its instance buffer for moving pieces. */
class Pieces {
  readonly mesh: T.InstancedMesh
  private readonly model = new T.Object3D()
  private readonly tone = new T.Color()
  private fixed = 0
  private changed = false
  constructor(parent: T.Scene, surface: T.BufferGeometry, mat: T.Material, capacity: number) {
    this.mesh = new T.InstancedMesh(surface, mat, capacity)
    this.mesh.count = 0
    this.mesh.frustumCulled = false
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.setColorAt(0, this.tone)
    parent.add(this.mesh)
  }
  place(x:number,y:number,z:number, w:number,h:number,d:number, tone:number, yaw=0, pitch=0, roll=0) {
    const k = this.mesh.count
    if (k >= this.mesh.instanceMatrix.count) return
    this.model.position.set(x,y,z)
    this.model.scale.set(w,h,d)
    this.model.rotation.set(pitch,yaw,roll,'YXZ')
    this.model.updateMatrix()
    this.mesh.setMatrixAt(k,this.model.matrix)
    this.tone.set(tone)
    // Bake warm nest light and a cooler far bank into instance colours. The
    // handful of moving pieces sample it too, without another scene light.
    if (this.mesh.material instanceof T.MeshStandardMaterial) {
      const warmth = 1 / (1.2 + x*x + (z-nest)*(z-nest))
      this.tone.r *= .79 + z*.054 + warmth*2.7
      this.tone.g *= .91 + warmth*.64
      this.tone.b *= 1.24 - z*.083
    }
    this.mesh.setColorAt(k,this.tone)
    this.mesh.count++
    this.changed=true
  }
  keep() { this.fixed=this.mesh.count; this.flush(0) }
  reset() { this.mesh.count=this.fixed }
  flush(start=this.fixed) {
    if (!this.changed) return
    upload(this.mesh.instanceMatrix,start,this.mesh.count)
    upload(this.mesh.instanceColor!,start,this.mesh.count)
    this.changed=false
  }
  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.dispose()
  }
}

type Flash = Signal & { age: number }
type Kit = ReturnType<AerieView['watchKit']>

/** A tactical close-up in the spirit of Liv’s camp. We borrow the real
 * skinned dragon, cradle and fire shader. No second renderer or combat sim. */
export class NestWatchBoard {
  private readonly scene = new T.Scene()
  private readonly camera = new T.OrthographicCamera(-5,5,5,-5,.1,65)
  private readonly paint = new T.MeshStandardMaterial({ roughness:.84 })
  private readonly bright = new T.MeshBasicMaterial({toneMapped:false})
  private readonly shade = contactShadow()
  private readonly box = new Pieces(this.scene,new T.BoxGeometry(),this.paint,560)
  private readonly rock = new Pieces(this.scene,new T.DodecahedronGeometry(.5),this.paint,650)
  private readonly cone = new Pieces(this.scene,new T.ConeGeometry(.5,1,8),this.paint,400)
  private readonly post = new Pieces(this.scene,new T.CylinderGeometry(.5,.53,1,10),this.paint,300)
  private readonly metal = new Pieces(this.scene,new T.CylinderGeometry(.5,.5,1,64),this.paint,12)
  private readonly gem = new Pieces(this.scene,new T.OctahedronGeometry(.5),this.bright,260)
  private readonly glow = new Pieces(this.scene,new T.BoxGeometry(),this.bright,390)
  private readonly ring = new Pieces(this.scene,new T.TorusGeometry(.5,.014,4,36).rotateX(-PI/2),this.bright,64)
  private readonly shadow = new Pieces(this.scene,new T.CircleGeometry(.5,14).rotateX(-PI/2),this.shade,180)
  private readonly groups = [this.box,this.rock,this.cone,this.post,this.metal,this.gem,this.glow,this.ring,this.shadow]
  private readonly bats = new BatSurface(false,32)
  private readonly hinges=channel()
  private readonly temper=channel()
  private readonly motion=channel()
  private readonly wing = new T.Object3D()
  private readonly breath = new T.Vector3()
  private readonly flashes: Flash[] = []
  private clock = 0
  private yaw = PI
  private flash?: Flash
  private height = 0
  private width = 0
  private resize = true
  private readonly observer: ResizeObserver
  private readonly board: HTMLElement
  private readonly kit: Kit
  constructor(board: HTMLElement, kindle: AerieView) {
    this.board = board
    this.scene.background=new T.Color(0x071419)
    this.camera.position.set(0,12,8.7)
    this.camera.lookAt(0,0,0)
    const sun = new T.DirectionalLight(0xffdfae,2.1), rim = new T.DirectionalLight(0x9bdcff,1.9)
    sun.position.set(-5,7,3)
    rim.position.set(2,3,-4)
    this.scene.add(sun,rim,new T.HemisphereLight(0xdefaff,0x927966,1.28))
    const {mesh}=this.bats
    mesh.geometry.setAttribute('hinges',this.hinges)
    mesh.geometry.setAttribute('temper',this.temper)
    mesh.geometry.setAttribute('motion',this.motion)
    mesh.count=0
    mesh.name='Sable Devil · time raid'
    this.scene.add(mesh)
    void this.bats.prepare()
    this.carve()
    this.observer = new ResizeObserver(()=>{this.resize=true})
    this.observer.observe(board)
    this.kit = kindle.watchKit()
    const {body,bed,fire} = this.kit
    this.scene.add(body.root,bed,fire)
    bed.visible=body.root.visible=true
    bed.position.set(0,.035,nest)
    bed.scale.set(1.37,1,1.28)
    body.root.position.set(0,.13,nest)
    fire.visible=false
  }
  private carve() {
    const {metal,ring,rock,post,box,cone,gem,glow,shadow}=this
    let seed=21701
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    // A brass bound model of the clearing. Dark soil under each broken trail.
    metal.place(0,-.39,0,10.05,.47,10.05,0x412e25)
    metal.place(0,-.17,0,10.09,.088,10.09,0xaa7941)
    metal.place(0,-.084,0,9.96,.167,9.96,0x203e38)
    ring.place(0,.01,0,9.88,.18,9.88,0x9d7642)
    ring.place(0,.013,0,9.22,.13,9.22,0x715031)
    // The edge is inlaid like a clock, marking the stolen time from the pass.
    for (let j=0;j<12;j++) {
      const a=j*PI/6
      gem.place(4.79*sin(a),.045,4.79*cos(a),.17,.08,.23,j%3?0xb88144:0x9ce1d4,a)
    }
    for (let j=0;j<100;j++) {
      const a=2.4*j, r=5.44+random()*3.97
      const size=.018+random()*.041
      gem.place(r*sin(a),-.3,r*cos(a),size,size,size,j%6?0x365450:0xd5a058,a)
    }
    for (let i=0;i<88;i++) {
      const a=i/88*PI*2
      const x=sin(a)*4.76,z=cos(a)*4.76
      glow.place(x,.018,z,.025,.02,i%11?.095:.25,i%11?0x926b3f:lamp,a)
    }
    for (let i=0;i<145;i++) {
      const a=random()*PI*2,r=Math.sqrt(random())*4.38
      rock.place(sin(a)*r,-.024,cos(a)*r,.18+random()*.81,.077,.31+random()*.78,
        [0x234039,0x294637,0x394c36,0x1d3430][i%4],a)
    }
    for (const i of lanes) {
      // Stepping stones narrow towards the nest, the same curves used for hits.
      for (let k=0;k<34;k++) {
        const t=k/34,x=trackX(i,t),z=trackZ(t)
        const yaw=Math.atan2(trackX(i,t+.01)-x,.01*(nest-gate))
        rock.place(x,.008,z,.92-.26*t,.07,.63,0x594330,yaw)
        box.place(x,.05,z,.46+random()*.1,.049,.166+random()*.045,
          [0x917349,0x705238,0x7d6948][k%3],yaw+.16*(random()-.5))
        if (k%4===0) glow.place(x,.08,z,.07,.008,.025,0xf5c874,yaw)
      }
      const x=trackX(i,0)
      for (const side of [-1,1]) {
        const l=x+side*.39
        post.place(l,.38,gate,.17,.76,.17,dark)
        post.place(l,.72,gate,.25,.13,.25,gold)
        gem.place(l,.94,gate,.2,.39,.2,lamp)
      }
      shadow.place(x,.056,gate,1.3,1,.62,0xffffff)
      const u=columnX[i],v=columnZ[i]
      shadow.place(u,.077,v,1.65,1,1.32,0xffffff)
      post.place(u,.091,v,.94,.18,.94,0x5c5142)
      post.place(u,.185,v,.81,.047,.81,gold)
      post.place(u,.21,v,.69,.077,.69,0x2d312c)
      ring.place(u,.253,v,.53,.42,.53,0x9d693a)
    }
    // Older, taller pines in the hollows. A dry stone wall near the brook.
    for(let n=0;n<45;n++) {
      const a=(n/45)*PI*2, r=3.78+random()*.72, x=sin(a)*r,z=cos(a)*r
      if (z<-2 && (Math.abs(x)<.95 || Math.abs(Math.abs(x)-2.66)<.72)) continue
      if (z<1.6 && z>-1.2 && Math.abs(x)<4.03) continue
      const h=(.78+random()*1.23)*(z>1.3?.53:1)
      shadow.place(x,.035,z,1.15,1,1,0xffffff)
      post.place(x,.23*h,z,.16,.46*h,.16,0x4e3121)
      for (let j=0;j<4;j++) {
        const w=(.65-j*.105)*h
        cone.place(x,h*(.45+j*.16),z,w,.58*h,w,[0x104336,0x195441,0x2a684d,0x3c8153][j],a)
      }
    }
    for (const side of [-1,1]) {
      for(let j=0;j<16;j++) {
        const x=side*(1.59+j*.135),z=3.04-j*.088
        rock.place(x,.09,z,.48,.22+random()*.36,.47,0x5f6150,random())
        if(j%4===0) {
          post.place(x,.4,z,.15,.78,.15,copper)
          post.place(x,.76,z,.27,.112,.27,dark)
          gem.place(x,.94,z,.21,.37,.21,lamp,0,side*.18)
        }
      }
      const x=side*1.35,z=2.36
      post.place(x,.53,z,.126,1.1,.126,gold)
      box.place(x+side*.22,.79,z,.48,.5,.04,0x9b3733)
      glow.place(x+side*.23,.81,z+.022,.16,.16,.017,lamp,0,0,PI/4)
    }
    for(let n=0;n<220;n++) {
      const a=random()*PI*2, r=Math.sqrt(random())*4.42
      const x=sin(a)*r,z=cos(a)*r,t=(z-gate)/(nest-gate)
      if(t>=0 && t<=1.17 && lanes.some(i=>Math.abs(x-trackX(i,t))<.55))continue
      const h=.085+random()*.16
      cone.place(x,h/2,z,.085,h,.084,n%3?0x67934c:0x9c8845,a,.38)
      if(n%7===0) gem.place(x,h,z,.064,.069,.064,0xffd385)
    }
    shadow.place(0,.077,nest,2.72,1,1.84,0xffffff)
    for (const group of this.groups) group.keep()
  }
  reset() {
    this.flashes.length = 0
    this.flash = undefined
    this.yaw = PI
    if (!this.bats.ready) void this.bats.prepare()
  }
  cue(event: Signal) {
    const f = { ...event, age: 0 }
    if (event.type === 'fire' || event.type === 'claw' && (!this.flash || this.flash.age > .42)) this.flash=f
    this.flashes.push(f)
  }
  /** The board is height-constrained on wide screens. Align touch zones
   * to the projected gates, so both outer lanterns stay tappable. */
  trailAt(clientX: number): Lane {
    const box = this.board.getBoundingClientRect()
    const x = (clientX - box.left - box.width / 2) / scaleToFit(box)
    const edge = trackX(2, 0) * .5
    return x < -edge ? 0 : x > edge ? 2 : 1
  }
  private lens(w:number,h:number) {
    if (!this.resize && w===this.width && h===this.height) return
    this.width=w
    this.height=h
    this.resize=false
    const box=this.board.getBoundingClientRect()
    const scale=scaleToFit(box)
    const x=box.left+box.width*.5,y=box.top+box.height*.505
    Object.assign(this.camera,{ left:-x/scale, right:(w-x)/scale, top:y/scale, bottom:(y-h)/scale })
    this.camera.updateProjectionMatrix()
  }
  private tower(game:NestWatch, i:Lane) {
    const x=columnX[i],z=columnZ[i],n=game.tiers[i]
    const {box,post,glow,gem}=this
    const kind=game.posts[i]
    if(!kind) {
      glow.place(x,.268,z,.33,.02,.075,lamp)
      glow.place(x,.268,z,.075,.02,.33,lamp)
      return
    }
    const h=.68+.12*n
    post.place(x,.37,z,.58,.35,.58,0x6a4830)
    for (let j=0;j<7;j++){
      const a=j*PI*2/7
      post.place(x+.19*sin(a),h*.6,z+.19*cos(a),.12,h*.75,.12,j%2?dark:copper)
    }
    post.place(x,h,z,.69,.19,.69,0x815430)
    for (let j=0;j<n;j++)
      post.place(x,.4+.145*j,z,.632,.058,.632,gold)
    const shot=game.cool[i]
    if(kind==='bolt'){
      const a=(i-1)*.49
      const recoil=.13*Math.max(0,(shot-43)/10)
      box.place(x,h+.19,z,.155,.14,.83,copper,a)
      box.place(x-.16*sin(a),h+.19,z-.16*cos(a),.83,.112,.12,gold,a)
      glow.place(x+recoil*sin(a),h+.26,z+recoil*cos(a),.04,.042,.75,lamp,a)
      post.place(x,h+.26,z,.124,.082,.124,dark)
    }else if(kind==='frost'){
      gem.place(x,h+.43+.034*sin(this.clock*4),z,.46,.91,.46,ice,this.clock)
      this.ring.place(x,h+.33,z,.75,.66,.75,0x58abdc,this.clock,.46)
    }else{
      for(const r of [-1,1])box.place(x+r*.27,h+.39,z,.083,.73,.11,dark)
      box.place(x,h+.74,z,.83,.089,.12,copper)
      this.cone.place(x,h+.45,z,.57,.53,.57,gold,0,0,shot>64?.34*sin(shot*.61):0)
      post.place(x,h+.18,z,.56,.11,.56,copper)
      gem.place(x,h+.14,z,.18,.18,.18,lamp)
    }
    if(game.phase==='plan' && game.wave>0 && game.improve===i)
      this.ring.place(x,.08,z,1.21,.8,1.21,lamp)
  }
  /** A stationary chevron identifies the next gate even with reduced motion. */
  private beacon(game: NestWatch, lane: Lane, calm: boolean) {
    const x = trackX(lane, 0)
    const lit = game.lit(lane), next = lane === game.target && game.phase !== 'lost'
    const rise = calm || !next ? 0 : .055 * sin(this.clock * 4)
    this.box.place(x,.71,gate,.8,.08,.08,copper)
    this.gem.place(x,1.08+rise,gate,.46,.64,.27,lit ? lamp : next ? ice : 0x746550)
    if (lit || next) {
      this.ring.place(x,1.08+rise,gate,.82,.9,.82,lit ? lamp : ice,0,PI*.32)
      if (next) {
        for (const sign of [-1,1])
          this.glow.place(x+sign*.083,1.71+rise,gate,.067,.25,.07,0xc0fbff,0,0,-sign*.82)
      }
    }
  }
  private intruders(game:NestWatch) {
    const {mesh}=this.bats
    mesh.count=0
    for(const g of game.guests){
      if(g.hp<=0)continue
      const x=trackX(g.lane,g.t),z=trackZ(g.t), beat=this.clock*17+g.serial*2.7
      const y=g.type==='bat'?.63+.045*sin(beat):g.type==='spark'?.34:.32
      this.shadow.place(x,.084,z,.89,1,.54,0xffffff)
      if(g.type==='bat' && this.bats.ready){
        const index=mesh.count++, lift=sin(beat-.18*cos(beat))
        this.hinges.setXYZW(index,.19+.625*lift,-.106+.436*sin(beat-1.21),.06+.31*Math.max(0,cos(beat-.45)),.15)
        this.temper.setXYZW(index,0,g.struck*.014,g.frost>0?2:0,0)
        this.motion.setXYZW(index,beat,.04*cos(beat*.13),0,0)
        const angle=Math.atan2(trackX(g.lane,g.t+.01)-x,.01*(nest-gate))
        this.wing.position.set(x,y,z)
        this.wing.rotation.set(-.12,angle,.18*sin(beat*.12),'YXZ')
        this.wing.scale.setScalar(.207)
        this.wing.updateMatrix()
        mesh.setMatrixAt(index,this.wing.matrix)
      } else if (g.type==='salt') {
        this.rock.place(x,y,z,.69,.72,.69,0xcfbfa1,g.serial,g.t*17)
        this.ring.place(x,y,z,.68,1,.68,0xff9254,g.t*14,PI/2)
        this.gem.place(x,y+.31,z,.24,.39,.24,0xff924e,this.clock)
      } else {
        // A visible time spark leads the flock until its shared Meshy coat arrives.
        const hot=g.type==='spark'?0xf56442:0xc082f0
        this.gem.place(x,y,z,.4,.4,.61,g.frost?ice:hot,0,0,beat)
        this.gem.place(x,y+.096,z,.17,.22,.46,0xffdf83)
        for(let i=1;i<=3;i++)
          this.gem.place(x+.047*sin(beat-i),y,z-.11*i,.124/i,.1,.23,hot)
      }
      const top=y+.44
      const f=g.hp/g.max
      this.glow.place(x,top,z,.66,.055,.05,0x271a19)
      this.glow.place(x-.31*(1-f),top+.015,z+.022,.62*f,.038,.045,g.frost?ice:g.type==='salt'?lamp:0xfb785e)
    }
    mesh.visible=this.bats.ready && mesh.count>0
    if(mesh.visible) {
      for (const attr of [this.hinges,this.temper,this.motion]) upload(attr,0,mesh.count)
      uploadBatch(mesh)
    }
  }
  private effects(dt:number, calm:boolean) {
    for(let i=this.flashes.length-1;i>=0;i--){
      const f=this.flashes[i], lane=f.lane, x=trackX(lane,f.t), z=trackZ(f.t)
      const u=(f.age+=dt)/.48
      if(u>=1){ this.flashes.splice(i,1); continue }
      const y=f.peril==='bat'?.63:.36
      if(f.type==='bolt' && u<.42){
        const dx=x-columnX[lane],dz=z-columnZ[lane],advance=u/.42
        this.glow.place(columnX[lane]+dx*advance,1+(y-1)*advance,columnZ[lane]+dz*advance,
          .048,.048,.58,0xffdd76,Math.atan2(dx,dz),Math.atan2(1-y,Math.hypot(dx,dz)))
      }else if (f.type==='frost' || f.type==='ram' || f.type==='breach'){
        const r=.33+(1-(1-u)*(1-u))*1.18
        this.ring.place(x,.13,z,r,1-u,r,f.type==='frost'?ice:f.type==='ram'?lamp:0xf54b29)
      }else if(f.type==='fall' && !calm){
        for(let n=0;n<6;n++){
          const a=n*2.4, size=.14*(1-u)
          this.gem.place(x+u*.48*sin(a),y+u*(1-u)*.74-.25*u,z+u*.5*cos(a),
            size,size*.68,size*1.52,n%2?lamp:0xae5032,a,u*4)
        }
      }
    }
  }
  draw(renderer:T.WebGLRenderer, game:NestWatch, dt:number, calm:boolean) {
    this.lens(innerWidth,innerHeight)
    this.clock+=dt
    for(const g of this.groups) g.reset()
    for (const lane of lanes) {
      this.tower(game,lane)
      if (game.call) this.beacon(game,lane,calm)
    }
    this.intruders(game)
    this.effects(dt,calm)
    const {body,fire} = this.kit
    const firing=this.flash && this.flash.age<.47 ? this.flash : undefined
    const grown=game.night>1
    body.root.scale.setScalar(grown ? .54 : 1.16)
    const gaze=firing ? PI-Math.atan2(trackX(firing.lane,firing.t),nest-trackZ(firing.t)) : PI
    this.yaw=T.MathUtils.damp(this.yaw,gaze,firing?38:4,dt)
    body.root.rotation.set(0,this.yaw,0)
    body.pose(this.clock,grown?1:0,firing?'call':game.phase==='lost'?'sleep':'rest')
    fire.visible=!!firing
    if(firing){
      const f=firing, beat=f.age/.48
      body.openJaw(sin(beat*PI))
      body.muzzle.getWorldPosition(fire.position)
      this.breath.set(trackX(f.lane,f.t),.32,trackZ(f.t))
      fire.lookAt(this.breath)
      const size=f.type==='claw'?.38:.94
      fire.scale.set(size,size*.85,Math.max(.05,fire.position.distanceTo(this.breath))*Math.min(1,beat*5))
      fire.material.uniforms.beat.value=beat
    }
    for(const group of this.groups) group.flush()
    renderer.render(this.scene,this.camera)
  }
  dispose() {
    this.observer.disconnect()
    const {home,body,bed,fire}=this.kit
    home.add(body.root,bed,fire)
    fire.visible=false
    this.bats.dispose()
    for(const g of this.groups)g.dispose()
    this.paint.dispose()
    this.bright.dispose()
    this.shade.dispose()
    this.scene.clear()
  }
}
