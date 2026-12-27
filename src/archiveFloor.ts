import * as THREE from 'three'
import { seals, type Passage } from './paths.ts'

// The walkable vault slab is at −.035. Inlay, contact shadow and bezel have
// separate elevations, all below a boot heel except for the carved lip.
const TAU = 2 * Math.PI
const inlay = -0.026
const shadow = -0.015
const vertex = /* glsl */ `
  varying vec2 floorAt;
  #ifdef SEAL
    attribute vec4 signet;
    varying vec4 state;
  #endif
  void main() {
    floorAt = vec2(position.x, -position.z);
    vec4 p = vec4(position,1.);
    #ifdef SEAL
      state = signet;
      #ifdef APRON
        // Only a live target needs a wide warning band. Keep the passive
        // contact shadow tight and avoid shading the empty floor outside it.
        if (dot(floorAt,floorAt)>2.) {
          float reach=max(1.46,signet.z+.32);
          floorAt*=reach/2.4;
          p.xz*=reach/2.4;
        }
      #endif
      p = instanceMatrix*p;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*p;
  }
`
const engraving = /* glsl */ `
  varying vec2 floorAt;
  const float tau=6.28318530718;
  float edge;
  float line(float d,float w){return 1.-smoothstep(w-edge,w+edge,abs(d));}
  float hash(vec2 p) {
    vec3 n=fract(vec3(p.xyx)*.1031);
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  float patina(vec2 p) {
    // Fade tool marks before they alias at the overhead camera distance.
    float fine=1.-smoothstep(.006,.021,edge);
    return .925+.21*(hash(floor(p*64.))-.5)*fine+.08*sin(p.y*18.+sin(p.x*24.))+.09*hash(floor(p*17.));
  }
  vec3 brass(float a) {
    float gleam=pow(abs(cos(a-.94)),7.);
    return mix(vec3(.29,.108,.028),vec3(.98,.68,.266),.23+.61*gleam+.14*sin(5.*a));
  }
  float repeatArc(float angle, float count) {
    return (fract(angle*count/tau+.5)-.5)*tau/count;
  }
`
const finish = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

// Two narrow strips instead of a full-screen decal. The joint between every
// other pair of stones has a brass lozenge with a glass centre.
export function archiveInlay() {
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader:
      engraving +
      /* glsl */ `
    void main() {
      vec2 p=floorAt;
      float r=length(p);
      float angle=atan(p.x,p.y);
      bool outer=r>7.5;
      float d=(r-(outer?9.2:6.16))*(outer?1.:1.38);
      float x=abs(repeatArc(angle,outer?36.:24.)*r);
      float t=abs(repeatArc(angle,outer?18.:12.)*r);
      edge=max(.006,.56*fwidth(d));
      float side=abs(d);
      vec3 gold=brass(angle);
      vec3 c=vec3(.029,.044,.052)*(.66+.26*cos(d*14.)+.17*cos(angle*12.));
      c*=1.-line(x,.019)*.84;
      c=mix(c,vec3(.004,.006,.008),line(side-.166,.058));
      c=mix(c,gold*.85,line(side-.174,.024));
      c+=gold*.74*line(side-.192,.011);
      float braid=abs(d)-.076*abs(sin(t*3.93));
      c=mix(c,gold*.56,line(braid,.014));
      float diamond=abs(d)+t*.78;
      c=mix(c,vec3(.014,.019,.021),1.-smoothstep(.18,.22,diamond));
      c=mix(c,gold,line(diamond-.174,.021));
      // Taper both ends into gold caps at the foot of the arch.
      if (outer) {
        float cap=(abs(angle)-.32)*r;
        c=mix(c,gold,line(cap-.035,.039));
      }
      c*=patina(p);
      c+=vec3(.077,.366,.291)*line(diamond,.088);
      c+=vec3(.18,.76,.58)*line(diamond,.041);
      c+=vec3(.025,.088,.071)*exp(-9.*diamond);
      // A soft recess transition into the existing mottled stone.
      gl_FragColor=vec4(c,1.-smoothstep(.207,.314,side));
    ` +
      finish,
    transparent: true,
    depthWrite: false,
  })
  const group = new THREE.Group()
  group.name = 'Archive • inlaid ambulatory'
  for (const [radius, half, gap] of [
    [9.2, 0.33, 0.32],
    [6.16, 0.239, 0],
  ]) {
    const arc = new THREE.RingGeometry(radius - half, radius + half, 180, 1, Math.PI / 2 + gap, TAU - 2 * gap)
    arc.rotateX(-Math.PI / 2)
    const ring = new THREE.Mesh(arc, material)
    ring.position.y = inlay
    group.add(ring)
  }
  return group
}

const settings = /* glsl */ `
  varying vec4 state;
  uniform float clock;
  vec3 glow() {
    if (state.y<.5) return vec3(1.,.049,.016);
    if (state.y<1.5) return vec3(.064,.879,.732);
    if (state.y<2.5) return vec3(1.,.57,.1);
    return vec3(.86,.548,.158);
  }
`
const glyph = /* glsl */ `
  float stroke(vec2 p,vec2 a,vec2 b){
    vec2 v=b-a;
    return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
  }
  // Antler, lantern, thorn. Mirrored cuts give each seal a different silhouette.
  float rune(vec2 p){
    p.x=abs(p.x);
    if (state.x<.5) {
      return min(stroke(p,vec2(0.,-.41),vec2(0.,.414)),
        min(stroke(p,vec2(0.,-.07),vec2(.31,.211)),stroke(p,vec2(.31,.211),vec2(.31,.34))));
    }
    if (state.x<1.5) {
      return min(stroke(vec2(p.x,abs(p.y)),vec2(0.,.424),vec2(.29,0.)),
        stroke(p,vec2(0.,-.088),vec2(0.,.088)));
    }
    return min(stroke(p,vec2(0.,.42),vec2(.337,-.207)),
      min(stroke(p,vec2(0.,-.009),vec2(.313,.287)),stroke(p,vec2(0.,-.36),vec2(.15,-.174))));
  }
  void main(){
    vec2 p=floorAt;
    float r=length(p);
    edge=max(.003,.55*fwidth(r));
    float a=atan(p.x,p.y);
    float seam=abs(repeatArc(a,12.));
    float panel=abs(repeatArc(a,6.));
    float dust=patina(p);
    vec3 gold=brass(a);
    vec3 stone=vec3(.053,.081,.099)*(.81+.26*cos(12.*a));
    vec3 c=mix(vec3(.008,.015,.022),stone,smoothstep(.57,.74,r));
    c*=1.-line(seam,.023)*.79;
    // Cast brass mouldings over stepped basalt. Dark grooves at either side.
    float bezel=min(abs(r-.648),abs(r-.987));
    c=mix(c,vec3(.007,.004,.002),line(bezel,.078));
    c=mix(c,gold*(.51+.35*cos(bezel*62.)),line(bezel,.055));
    c+=gold*.68*line(bezel-.031,.009);
    c+=gold*.52*line(r-1.08,.014);
    float stud=abs(r-.817)+panel*.68;
    c=mix(c,gold,line(stud-.114,.016));
    c+=gold*.82*line(stud,.052);
    c+=gold*.55*line(abs(r-.813)-.078,.011)*(1.-line(panel,.16));
    c*=dust;
    vec3 jewel=glow();
    float breathe=.95+.074*sin(clock*2.7+state.x*1.6);
    // In a cleared room the six fasteners pick up the arch light.
    if (state.y>2.5) c+=vec3(.04,.62,.47)*line(stud,.052);
    if (state.z>1.) c+=gold*line(abs(r-.813)-.078,.027)*(.53+.33*sin(clock*5.));
    float d=rune(p);
    bool broken=state.y<.5;
    float split=0.;
    if (broken) {
      split=abs(p.x+p.y*.47+.059*sin(p.y*21.)+.037*sin(p.y*38.));
      d=max(d,.116-split);
    }
    // Gold incised channel with a coloured glass core and a diffuse spill.
    c*=1.-line(d,.096);
    c+=gold*.79*line(d-.071,.014);
    c+=jewel*(1.09*line(d,.047)+.36*exp(-14.*d))*breathe;
    c+=vec3(.39,.46,.43)*line(d,.018);
    c+=jewel*(line(r-.555,.014)+.39*line(stud,.033));
    if (broken && r<.98) {
      c=mix(c,vec3(.017,.002,.001),line(split,.041));
      c+=jewel*(line(split,.013)+.28*exp(-18.*split));
    }
    // Chalk repairs fill on the seal. The two timed objectives instead
    // show time on the boundary, where the character cannot obscure it.
    if(broken && state.w>0.) c+=vec3(.17,1.,.72)*line(r-.876,.045)*step(fract(a/tau+1.),state.w);
    gl_FragColor=vec4(c,1.);
  `
const halo = /* glsl */ `
  void main(){
    float r=length(floorAt);
    edge=max(.005,.62*fwidth(r));
    float umbra=1.-smoothstep(1.05,1.43,r);
    vec3 tint=glow();
    float light=.105*exp(-abs(r-1.09)*9.);
    if(state.z>1.3) {
      float dist=r-state.z;
      // The centre of the bezel is the tested radius, even as the leading
      // glint rotates. Four cardinal cuts keep the unfilled arc legible.
      float a=atan(floorAt.x,floorAt.y);
      float hand=fract(a/tau+1.);
      float left=step(state.w,hand);
      float notch=line(repeatArc(a,4.),.049);
      float ring=line(dist,.03+.026*notch);
      float glowBand=exp(-abs(dist)*9.);
      light+=(ring+.36*glowBand)*(.59+.61*left);
      float tip=abs(hand-state.w);
      light+=line(min(tip,1.-tip)*tau,.039)*line(dist,.088);
      tint=mix(tint,vec3(1.,.88,.5),left*.52);
    }
    float opacity=clamp(.92*umbra+light,0.,1.);
    gl_FragColor=vec4(tint*light*(.92+.08*sin(clock*4.)),opacity);
  `

function bezel() {
  // Radii progress outwards so the camera never sees the underside.
  const profile = [
    [0, 0.032],
    [0.58, 0.032],
    [0.61, 0.062],
    [0.65, 0.084],
    [0.7, 0.05],
    [0.91, 0.05],
    [0.95, 0.078],
    [1.0, 0.078],
    [1.07, 0.04],
    [1.12, -0.004],
    [1.14, -0.07],
  ]
  return new THREE.LatheGeometry(
    profile.reverse().map(([r, y]) => new THREE.Vector2(r, y)),
    72,
  )
}

export class ArchiveSeals extends THREE.Group {
  private clock = { value: 0 }
  private marks = new THREE.InstancedBufferAttribute(new Float32Array(seals.length * 4), 4)
  constructor() {
    super()
    this.name = 'Archive • wax seals'
    for (const rim of [false, true]) {
      const geometry = rim ? new THREE.RingGeometry(1.085, 2.4, 64).rotateX(-Math.PI / 2) : bezel()
      geometry.setAttribute('signet', this.marks)
      const material = new THREE.ShaderMaterial({
        uniforms: { clock: this.clock },
        defines: rim ? { SEAL: 1, APRON: 1 } : { SEAL: 1 },
        vertexShader: vertex,
        fragmentShader: engraving + settings + (rim ? halo : glyph) + finish,
        transparent: rim,
        depthWrite: !rim,
      })
      const mesh = new THREE.InstancedMesh(geometry, material, seals.length)
      mesh.renderOrder = rim ? 2 : 0
      seals.forEach((s, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(s.x, rim ? shadow : 0, s.y)))
      this.add(mesh)
    }
  }

  sync(room: Passage, dt: number, player: { x: number; y: number }) {
    this.clock.value += dt
    let dirty = false
    for (let i = 0; i < seals.length; i++) {
      const s = seals[i]
      const refuge = room.gust && i === room.target
      const mirror = room.lighting && i === room.mirror
      const broken = !room.wax[i]
      const mode = broken ? 0 : room.clear ? 3 : refuge || mirror ? 2 : 1
      const repairing = broken && Math.hypot(s.x - player.x, s.y - player.y) < 1.6
      const progress = refuge ? room.storm / 270 : mirror ? room.beam / 180 : repairing ? room.repair / 45 : 0
      const radius = Math.fround(refuge ? 2 : mirror ? 1.55 : 0)
      if (this.marks.getX(i) === i && this.marks.getY(i) === mode &&
          this.marks.getZ(i) === radius && this.marks.getW(i) === Math.fround(progress)) continue
      this.marks.setXYZW(i, i, mode, radius, progress)
      dirty = true
    }
    if (dirty) this.marks.needsUpdate = true
  }
}
