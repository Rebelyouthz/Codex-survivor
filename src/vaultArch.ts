import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { weathered } from './nature.ts'

// All dimensions are local to the passage gate. The character crosses the
// trigger 1.6 m before the centre, on the lowest of the three stone treads.
const spring = 2.03, radius = 1.23
const sides = [-1, 1]
const pi = Math.PI
const vertexShader = `
varying vec2 v;
void main(){
  v=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`

// Two layers of smoke move independently, with clear edges inside the arch.
const threshold = `
varying vec2 v;
uniform float time, open;
void main(){
  vec2 p=vec2((v.x-.5)*2.46,v.y*3.26);
  float inset=1.23-length(vec2(p.x,max(0.,p.y-2.03)));
  if(inset<0.) discard;
  float stream=sin(14.*p.x+sin(5.*p.y-time*2.)*1.6+time);
  float fold=cos(9.*p.x+1.6*cos(p.y*3.+time*1.4));
  float fog=(.78+.12*stream+.1*fold)*exp(-1.6*p.y);
  float rim=exp(-6.*inset);
  vec3 colour=vec3(.002,.01,.024)+vec3(.03,.26,.23)*(rim+.045);
  colour+=vec3(.22,.96,.78)*(fog+rim*.43)+vec3(.8,1.,.9)*fog*fog*fog;
  gl_FragColor=vec4(colour*open,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const torch = `
varying vec2 v;
uniform float time;
void main(){
  vec2 p=v-.5;
  float haze=max(0.,1.-length(p)*2.);
  float t=time*6.+gl_FragCoord.x*.003;
  float h=(p.y+.16)*3.;
  float x=p.x+.047*sin(t-6.*h)*h+.02*cos(1.7*t-8.*h)*h;
  float tip=1.-.08*sin(t*2.7);
  float fire=1.-smoothstep(.045,.1,abs(x)+pow(abs(h-.35),2.)*.23+.065*h);
  fire*=smoothstep(-.03,.14,h)*(1.-smoothstep(.62,tip,h));
  vec3 c=vec3(1.,.24,.022)*haze*haze*.49+mix(vec3(1.,.61,.14),vec3(1.,.14,.005),h)*fire*1.75;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`

type Batch = T.BufferGeometry[]
// One rounded template serves all stones. Re-size the flat faces while
// preserving a circular bevel of the same radius along each of the edges.
const template = new RoundedBoxGeometry(1,1,1,1,.1)
function block(w: number,h: number,d: number,bevel=.045) {
  const geo = new T.BufferGeometry().copy(template)
  const p = geo.getAttribute('position'), n = geo.getAttribute('normal')
  const r = Math.min(bevel,w*.49,h*.49,d*.49)
  for (let i=0;i<p.count;i++) {
    p.setXYZ(i,
      Math.sign(p.getX(i))*(w*.5-r)+n.getX(i)*r,
      Math.sign(p.getY(i))*(h*.5-r)+n.getY(i)*r,
      Math.sign(p.getZ(i))*(d*.5-r)+n.getZ(i)*r)
  }
  return geo
}
const plate = (w: number,h: number,d: number) => new T.BoxGeometry(w,h,d)
function put(parts: Batch, g: T.BufferGeometry, x: number,y: number,z: number, roll=0, shade=0xffffff) {
  const geo = g.index ? g.toNonIndexed() : g
  geo.rotateZ(roll).translate(x,y,z)
  geo.deleteAttribute('uv')
  const colour = new T.Color(shade)
  const p = geo.getAttribute('position')
  const rgb = new Float32Array(p.count*3)
  // Bake the recesses and the warm reflection from the two fixed braziers.
  // Local coordinates keep both mirrored leaves and their trim symmetrical.
  const n = geo.getAttribute('normal')
  for (let i=0; i<p.count; i++) {
    const dx=Math.abs(p.getX(i))-1.86, dy=p.getY(i)-.98, dz=p.getZ(i)-.8
    const light=Math.max(0,-dx*Math.sign(p.getX(i))*n.getX(i)-dy*n.getY(i)-dz*n.getZ(i))
    const heat=light/((.3+dx*dx+dy*dy+dz*dz)**2)
    const ambient=.85+.15*n.getY(i)+.08*n.getZ(i)
    rgb[i*3]=colour.r*(ambient+.65*heat)
    rgb[i*3+1]=colour.g*(ambient+.2*heat)
    rgb[i*3+2]=colour.b*ambient
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(geo)
}
function bake(parent: T.Group, parts: Batch, material: T.Material, shadows=false) {
  const mesh = new T.Mesh(mergeGeometries(parts),material)
  mesh.castShadow = mesh.receiveShadow = shadows
  parent.add(mesh)
}

// A bevel cut before bending follows both edges of the voussoir. Tiny chips
// vary by location, keeping duplicate corners of adjacent triangles together.
function wedge(from: number,to: number,inner: number,outer: number,depth: number,bevel: number) {
  const geo = block((to-from)*inner,outer-inner,depth,bevel)
  const p = geo.getAttribute('position')
  for (let i=0;i<p.count;i++) {
    const a = (from+to)/2 + p.getX(i)/inner
    const r = (outer+inner)/2 + p.getY(i)
    const wear = bevel*.17*Math.sin(a*50+16*r)*Math.cos(25*r)
    p.setXYZ(i,Math.sin(a)*(r+wear),Math.cos(a)*(r+wear),p.getZ(i)+wear)
  }
  geo.computeVertexNormals()
  return geo
}

export class VaultArch extends T.Group {
  private doors: T.Group[] = []
  private time = { value: 0 }
  private open = { value: 0 }
  private spill: T.Mesh
  private seal = new T.MeshBasicMaterial({ color: 0x9e7547, vertexColors: true })
  private mist = new T.Mesh(new T.PlaneGeometry(2*radius,spring+radius),new T.ShaderMaterial({
    uniforms: { time: this.time, open: this.open }, vertexShader, fragmentShader: threshold,
  }))

  constructor() {
    super()
    this.name = 'Vault threshold'
    const stone = weathered(new T.MeshStandardMaterial({ vertexColors:true, roughness:.88 }), {
      map:'rock', span:2.15, own:true, relief:.66, grain:.8,
    })
    const brass = new T.MeshStandardMaterial({ color:0xf5c071, vertexColors:true, roughness:.42, metalness:.53, emissive:0x432207 })
    const flame = new T.ShaderMaterial({
      uniforms:{ time:this.time }, vertexShader, fragmentShader:torch,
      transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    })
    const masonry: Batch = [], gold: Batch = [], runes: Batch = [], fires: Batch = []
    this.mist.position.set(0,(spring+radius)/2,-.41)
    this.add(this.mist)
    // Project the colour of the opening across the treads. No extra light
    // sources or scene shader variants for an effect limited to this gate.
    const spill = new T.Mesh(new T.PlaneGeometry(3.27,2.24),new T.ShaderMaterial({
      vertexShader, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      uniforms:{ time:this.time, open:this.open },
      fragmentShader:`
        varying vec2 v;
        uniform float time, open;
        void main(){
          float across=1.-smoothstep(.15,.5,abs(v.x-.5));
          float edge=1.-smoothstep(.87,1.,v.y);
          float drift=.82+.18*sin(v.x*34.+1.2*sin(v.y*6.-time));
          float light=across*edge*drift*v.y*v.y*open;
          gl_FragColor=vec4(vec3(.12,.95,.8)*light*.28,1.);
          #include <colorspace_fragment>
        }`,
    }))
    spill.rotation.x=-pi/2+.084
    spill.position.set(0,.204,.72)
    this.spill=spill
    this.add(spill)
    // The widened treads return into the piers. Each joint is staggered.
    for (let i=0;i<3;i++) {
      const z=1.56-i*.565, h=.068+.055*i, w=3.98-.43*i
      const cut=(i%2?.15:-.15)*w
      for (const s of sides) {
        const length=w*.5-s*cut
        put(masonry,block(length-.014,h+.1,.559,.024),cut+s*length*.5,(h-.1)/2,z,0,0x89908d)
        put(gold,plate(.032,.014,.526),s*(w*.5-.19),h,z)
        put(runes,plate(.43,.012,.05).rotateY(-s*.45),s*.19,h+.005,z)
        put(gold,plate(w*.5-.72,.008,.024),s*(w*.25+.1),h+.002,z-.209)
        put(gold,plate(.071,.011,.071).rotateY(pi/4),s*.42,h+.005,z-.209)
      }
    }
    put(masonry,block(3,.3,1.05),0,.05,-.36,0,0x707975)

    for (const s of sides) {
      const x=s*1.635
      put(masonry,block(1.13,.37,1.25),x,.17,0,0,0x586365)
      put(masonry,block(.975,.19,1.04),x,.435,0,0,0x959385)
      put(masonry,block(.82,1.39,.89,.075),x,1.2,0,0,0x677374)
      put(masonry,block(1.04,.21,1.1),x,1.936,0,0,0x9e9a86)
      put(masonry,block(.49,1.11,.1),x,1.18,.45,0,0x323d42)
      for (const h of [.56,1.81,2.035]) put(gold,block(.957,.055,1,.015),x,h,0)
      for (const k of sides) {
        put(gold,plate(.032,1.28,.055),x+k*.283,1.2,.44)
        put(runes,plate(.035,.36,.04),x+k*.103,1.38,.516,k*.63)
        put(runes,plate(.035,.36,.04),x+k*.103,1.1,.516,-k*.63)
      }
      put(runes,plate(.039,.94,.037),x,1.222,.518)
      // Cast bronze fire cups. An additive flame and halo share one quad.
      const bx=s*1.86
      put(masonry,block(.55,.53,.56),bx,.26,.79,0,0x62584c)
      put(gold,new T.CylinderGeometry(.278,.127,.21,10),bx,.62,.795)
      put(gold,new T.TorusGeometry(.273,.028,5,14).rotateX(pi/2),bx,.729,.795)
      fires.push(new T.PlaneGeometry(1.48,1.48).rotateX(-.57).translate(bx,.94,.86))

      // Solid, curved leaves slide into the jambs, taking each half of the seal.
      const leaf = new T.Group()
      this.add(leaf)
      this.doors.push(leaf)
      const face: Batch = [], trim: Batch = []
      const shape = new T.Shape()
      shape.moveTo(.01,0)
      shape.lineTo(1.247,0)
      shape.lineTo(1.247,spring)
      shape.absarc(0,spring,1.247,0,pi/2)
      shape.closePath()
      const door = new T.ExtrudeGeometry(shape,{ depth:.16, bevelEnabled:true, bevelThickness:.027, bevelSize:.024, bevelSegments:2 })
      put(face,door,0,0,-.12,0,0x263542)
      for (let i=0;i<4;i++) {
        const x=.184+i*.291
        const height=spring+Math.sqrt(radius*radius-x*x)-.25
        put(face,block(.252,height,.098),x,height/2+.102,.077,0,i%2?0x354854:0x445861)
      }
      put(trim,plate(.054,3.04,.05),.048,1.61,.14)
      put(trim,new T.TorusGeometry(.635,.056,6,24,pi).rotateZ(-pi/2),0,1.52,.157)
      put(trim,new T.TorusGeometry(.49,.026,6,24,pi).rotateZ(-pi/2),0,1.52,.157)
      for (const k of sides) put(trim,plate(.056,1.42,.065),.55,1.52+.71*k,.138,-k*.69)
      bake(leaf,face,stone,true)
      bake(leaf,trim,brass)
      leaf.scale.x=s
    }
    // Radial stones, a projecting keystone, and a continuous brass archivolt.
    const count=15, span=pi/count
    for (let i=0;i<count;i++) {
      const centre=(i-7)*span, a=centre-span*.49, b=centre+span*.49
      const key=i===7, depth=key ? 1.18 : .92+.036*Math.cos(i*13.7)
      put(masonry,wedge(a,b,key?1.13:radius,key?2.23:2.025,depth,.041),0,spring,0,0,
        key ? 0xb6ab8e : [0x788381,0x89908d,0x6a797b,0x878778][i%4])
      for (const r of [1.31,1.926])
        put(gold,wedge(a,b,r-.025,r+.025,.051,.007),0,spring,depth/2)
      if (key) continue
      const x=Math.sin(centre), y=Math.cos(centre)
      put(gold,plate(.155,.155,.05),1.63*x,spring+1.63*y,depth/2,pi/4-centre)
      put(runes,plate(.098,.098,.035),1.63*x,spring+1.63*y,depth/2+.033,pi/4-centre)
      put(runes,plate(.045,.15,.043),1.826*x,spring+1.826*y,depth/2+.008,-centre)
      put(gold,plate(.06,.099,depth+.045),1.997*x,spring+1.997*y,0,-centre)
    }
    const crown=spring+1.646
    put(masonry,new T.CylinderGeometry(.352,.389,.15,16).rotateX(pi/2),0,crown,.586,0,0x384043)
    put(gold,new T.TorusGeometry(.35,.043,7,28),0,crown,.68)
    put(gold,new T.TorusGeometry(.266,.018,6,24),0,crown,.692)
    // Cut facets stay in the seal batch. Preserve value contrast even when
    // the lock changes from dark brass to luminous glass.
    const jewel=new T.OctahedronGeometry(.237).scale(.65,1.22,.72)
    put(runes,jewel,0,crown,.7)
    const rgb = jewel.getAttribute('color'), normal = jewel.getAttribute('normal')
    for(let i=0; i<rgb.count; i++) {
      const cut=.62-.34*normal.getX(i)+.31*normal.getY(i)
      rgb.setXYZ(i,cut*.93,cut,cut)
    }
    bake(this,fires,flame)
    bake(this,masonry,stone,true)
    bake(this,gold,brass)
    bake(this,runes,this.seal)
    this.sync(0,0)
  }

  sync(progress: number, dt: number) {
    this.time.value=(this.time.value+dt)%600
    const reveal=T.MathUtils.smoothstep(progress,0,1)
    this.open.value=reveal
    this.spill.visible=this.mist.visible=reveal>0
    this.doors.forEach((leaf,i)=>{
      leaf.position.x=sides[i]*reveal*1.35
      leaf.position.z=-.42*T.MathUtils.smoothstep(progress,0,.4)
      leaf.visible=reveal<1
    })
    this.seal.color.setHex(0x9e7547).lerp(unlocked,reveal)
    this.seal.color.multiplyScalar(1+reveal*(.25+.12*Math.sin(this.time.value*3.1)))
  }
}
const unlocked = new T.Color(0x70ffe5)
