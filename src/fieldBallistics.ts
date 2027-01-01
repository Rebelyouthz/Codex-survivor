import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, type InstancedMesh, type Material } from 'three'
import type { AmmoId, WeaponId } from './combat.ts'

// Nose at local zero. The hull extends along -Z so even the long arrowhead
// and the front edge of a hot tracer end at the collision sample.
type Point = [number, number, number]
type Station = [back: number, radius: number, paint: number]
const pewter = 0x7d93a9, silver = 0xd7e9f4, glint = 0xfff9df, dark = 0x303743
const bronze = 0xba6a31, brass = 0xffc674, fire = 0xff7926, oxide = 0x8c3323

class Hull {
  pos: number[] = []
  rgb: number[] = []
  index: number[] = []
  private tint = new Color()

  vertex(x: number, y: number, z: number, paint: number, shade = 1) {
    const light = this.tint.setHex(paint)
    this.rgb.push(light.r * shade, light.g * shade, light.b * shade)
    this.pos.push(x,y,z)
    return this.pos.length/3-1
  }

  // Baked highlight down one side of the jacket rotates with the rifling.
  // No per-pixel lighting or extra material slots for the collars and seams.
  turned(n: number, profile: Station[]) {
    for (let j=0; j<profile.length; j++) {
      const [back,radius,paint] = profile[j]
      const start = this.pos.length/3
      for (let i=0; i<n; i++) {
        const theta = 2*Math.PI*i/n
        const hi = Math.max(0, Math.sin(theta+.55))
        const rim = Math.max(0,-Math.cos(theta-.41))
        this.vertex(Math.cos(theta)*radius,Math.sin(theta)*radius,-back,paint,.32+.61*hi+.98*hi**10+.33*rim**9)
        if (!j) continue
        const a = start + i, b = start + (i+1)%n
        if (profile[j-1][1]) this.index.push(a-n,a,b-n)
        if (radius) this.index.push(a,b,b-n)
      }
    }
    return this
  }

  // A thin swept fin with a light leading edge and a darker root.
  vanes(count: number, upper: Station, lower: Station, heel: Station, toe: Station) {
    for (let i=0; i<count; i++) {
      const angle = 2*Math.PI*i/count
      const base = this.pos.length/3
      for (const [back,width,color] of [upper,lower,heel,toe])
        this.vertex(Math.cos(angle)*width, Math.sin(angle)*width, -back, color, i%2 ? .77 : 1)
      this.index.push(base,base+1,base+2,base,base+2,base+3)
    }
    return this
  }

  finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new Float32BufferAttribute(this.rgb,3))
    geo.setIndex(this.index)
    return geo
  }
}

function arrow(head: 'field'|'barbed'|'broad'|'bodkin'|'lance') {
  const lance = head === 'lance'
  const pin = head === 'bodkin'
  const back = pin ? .3 : lance ? .27 : .19
  const neck = lance ? .66 : .39
  const h = new Hull()
  h.turned(6, [[0,0,glint],[back*.57,pin ? .44 : .79,silver],[back,neck,pewter],
    [back+.025,neck+.14,brass],[back+.048,neck,bronze],[.72,neck,lance?pewter:0xc78740],
    [.76,neck+.05,glint],[.80,neck,dark],[.96,neck,lance?brass:0xbd733a],[1,neck,glint],[1,0,dark]])
  if (!pin) {
    const tip = head === 'broad' ? 2.45 : head === 'field' ? 1.22 : 2.06
    const barb = head === 'barbed' || lance
    h.vanes(2,[.012,.07,glint],[.093,tip*.58,glint],
      [barb ? back+.112 : back-.032,tip,barb?bronze:silver],[back-.01,.18,pewter])
    if (barb) h.vanes(2,[.115,.2,pewter],[.165,1.08,silver],[back+.034,1.19,oxide],[.189,.23,dark])
  }
  // Opposed cutting edges and three feathers give different profiles end-on.
  h.vanes(3,[.705,neck*.92,brass],[.847,lance?1.13:1.55,glint],
    [.975,lance?1.31:1.84,lance?pewter:0xf4efe7],[.938,neck*.88,lance?dark:oxide])
  if (!lance)
    h.vanes(3, [.825,.22,dark],[.868,1.64,oxide],[.901,1.72,oxide],[.865,.21,dark])
  return h.finish()
}

function round(head: 'jacket'|'ap'|'hollow'|'soft') {
  // Steel penetrator, recessed hollow point, exposed lead and jacketed
  // ogive. A rolled groove separates the bearing surface and the hot base.
  const nose: Station[] = head === 'ap' ? [[0,0,silver],[.33,.68,pewter],[.51,.91,dark]]
    : head === 'hollow' ? [[.18,0,0x151218],[0,.53,oxide],[0,.78,glint],[.25,1,bronze]]
    : head === 'soft' ? [[0,0,pewter],[.045,.65,silver],[.19,.86,dark],[.33,1,oxide]]
    : [[0,0,glint],[.084,.51,brass],[.38,.98,bronze]]
  return new Hull().turned(7,[...nose,[.63,1,0xf5a559],[.7,.9,0x602718],[.755,1,brass],
    [.91,1,bronze],[1,.79,oxide],[1,0,glint]]).finish()
}

function rocket() {
  return new Hull().turned(8,[[0,0,silver],[.105,.48,pewter],[.29,.89,0x61715f],
    [.35,.93,oxide],[.42,.96,0x535f49],[.68,.96,0x899476],
    [.77,.56,pewter],[.89,.52,dark],[1,.67,bronze],[1,.49,fire],[.97,0,glint]])
    .vanes(4,[.66,.6,pewter],[.81,1.42,glint],[.975,1.46,pewter],[.93,.43,dark]).finish()
}

function crystal(ice: boolean) {
  const h = new Hull()
  const n = ice ? 5 : 6
  const bands = ice
    ? [0x589cc3,0xe8ffff,0x32779a,0xaccfea,0xefffff]
    : [0x7d59cb,0xe6fcff,0x65efde,0x255e95,0xa882f6,0xc0e5ff]
  // Uneven bevels and broken spurs on ice. Polished gems have regular
  // six-sided bevels with a midline that catches the light as they turn.
  const tip = h.vertex(0,0,0,0xffffff)
  const heel = h.vertex(0,0,-1,bands[0])
  for (let i=0;i<n;i++) {
    const a=2*Math.PI*i/n
    const width=ice && i%2 ? .77 : 1
    const x=width*Math.cos(a), y=width*Math.sin(a)
    const k=h.vertex(x,y,ice ? -.58+.12*(i%2) : -.36,bands[i])
    h.vertex(x*.83,y*.83,-.75,bands[(i+2)%n])
    const next=i===n-1 ? 2 : k+2
    h.index.push(tip,k,next,k,k+1,next,next,k+1,next+1,heel,next+1,k+1)
  }
  if (ice) h.vanes(3,[.34,.42,glint],[.59,.78,0xc1f7ff],[.93,1.36,0xe6fbff],[.73,.46,0x28598a])
  return h.finish()
}

function chakram() {
  const h = new Hull()
  for (let i=0; i<24; i++) {
    const angle = Math.PI*i/12
    const c = Math.cos(angle), s = Math.sin(angle)
    const outer = i%3===0 ? 1 : .9
    const shade = .76+.45*Math.sin(angle*2)
    const k = h.vertex(.55*c,-.048,.55*s,brass)
    h.vertex(.69*c,.11,.69*s,i%3 ? pewter : brass,shade)
    h.vertex(outer*c,0,outer*s,glint,shade)
    const next = ((i+1)%24)*3
    for (let j=0;j<3;j++) {
      const l = (j+1)%3
      h.index.push(k+j,next+j,k+l,k+l,next+j,next+l)
    }
  }
  return h.finish()
}

// Three crossed strips have a visible centre from any camera pitch. Their
// alpha tapers both along and across the streak. One instance replaces the
// rigid lines and trailing sphere formerly used for each bullet.
export function tracerGeometry() {
  const g = new BufferGeometry(), pos:number[] = [], rgb:number[] = [], index:number[] = []
  for (let i=0;i<3;i++) {
    const theta = Math.PI*i/3
    // The white-hot ridge hugs the jacket. After it passes, the glow
    // drops off much faster than the remaining streak length.
    for (const [back, width, alpha, light] of [[.035,.36,.25,1],[.22,.84,.96,1.34],[.48,.57,.37,.79],[1,.055,0,.32]]) {
      const k = pos.length/3
      for (let j=-1;j<=1;j++) {
        pos.push(width*j*Math.cos(theta),width*j*Math.sin(theta),-back)
        rgb.push(light,light,light,j===0 ? alpha : 0)
      }
      if (back>.035) for (let n=k;n<=k+1;n++) index.push(n-3,n-2,n,n,n-2,n+1)
    }
  }
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,4))
  g.setIndex(index)
  return g
}

// Like the other shells these are baked once and use a single instanced
// material. The cutter's leading edge and the fangs end at the hit sample.
function cutter() {
  const h = new Hull()
  for (let j = 0; j <= 12; j++) {
    const u = (j - 6) / 6, curve = u*u
    const bevel = (j & 1 ? .13 : 0) + .8 * curve
    const rear = .36 + .64 * curve
    h.vertex(u,0,-bevel,glint)
    h.vertex(u,.127,-(.22 + .69*curve),silver)
    h.vertex(u,0,-rear,0xca223c)
    h.vertex(u,-.127,-(.22 + .69*curve),pewter)
    if (!j) continue
    for (let k=0;k<4;k++) {
      const current = j*4 + k, next = j*4 + (k+1)%4
      h.index.push(current-4,next-4,current,next-4,next,current)
    }
  }
  return h.finish()
}

function fang() {
  return new Hull().turned(7, [[0,0,glint],[.32,.62,glint],[.45,.84,0xc6204a],
    [.70,.52,0xff3764],[.88,.7,brass],[1,.38,dark],[1,0,oxide]])
    .vanes(2,[.13,.14,glint],[.29,.81,glint],[.69,1.42,0xbc1734],[.42,.3,bronze]).finish()
}

function pressureJet() {
  return new Hull().turned(8, [[0,0,silver],[.08,.66,0xe6ffff],[.17,.86,0x68fff9],
    [.25,.96,0x25c1c5],[.32,.59,0x65ecee],[.51,.49,0x14ada8],[.87,.31,0xc5fcff],[1,0,0x238eb4]])
    .vanes(3,[.15,.54,0xc5ffff],[.25,.84,0x2dceb2],[.93,1.12,0x66ceff],[.44,.44,0x51e9ec]).finish()
}

function spectreOrb() {
  return new Hull().turned(9, [[0,0,0xffdfff],[.07,.42,0xd18dff],[.19,.7,0x3c1261],
    [.41,.86,0x120925],[.56,.86,0x5a177d],[.76,.7,0x200f3a],[.93,.36,0xc98bff],[1,0,0x4d1673]])
    .vanes(5,[.13,.43,0x9062d4],[.32,1.24,0xffe6ff],[.69,1.1,0xa84afd],[.88,.23,0x261139]).finish()
}

function coal() {
  return new Hull().turned(5, [[0,0,glint],[.29,.82,oxide],[.35,.96,fire],[.48,1,0x421111],
    [.59,.93,0xffce4c],[.84,.77,0x612315],[1,0,fire]]).finish()
}

type Batch = (g: BufferGeometry, m: Material, size: number) => InstancedMesh
const factories = {
  field:()=>arrow('field'), broad:()=>arrow('broad'), barbed:()=>arrow('barbed'), bodkin:()=>arrow('bodkin'),
  lance:()=>arrow('lance'), jacket:()=>round('jacket'), ap:()=>round('ap'), hollow:()=>round('hollow'),
  soft:()=>round('soft'), ice:()=>crystal(true), prism:()=>crystal(false), rocket, chakram,
  cutter, fang, pressureJet, spectreOrb, coal,
  arcfork: () => new Hull().turned(6, [[0,0,glint],[.12,.84,0xebffff],[.3,.77,0x24cdff],
    [.54,.37,0x1e6aca],[.7,.58,0xb7ecff],[1,0,0x418cff]])
    .vanes(2,[.01,.22,glint],[.33,1.34,0x84faff],[.91,1.71,0x6ab8fa],[.55,.39,0x3866e7]).finish(),
  sunjaw: () => new Hull().turned(6, [[0,0,glint],[.26,.9,0xffdd9b],[.5,1,0xff6340],[.76,.81,brass],
    [.82,.68,0xff6a00],[1,0,0xbc3112]]).finish(),
  thornjack: () => new Hull().turned(7, [[0,0,glint],[.16,.63,silver],[.22,.42,dark],[.26,.54,brass],
    [.31,.42,0xf02042],[.79,.4,pewter],[.84,.46,brass],[1,.31,dark],[1,0,dark]])
    .vanes(3,[.02,.16,glint],[.18,1.2,silver],[.35,1.52,0xc93232],[.19,.4,dark]).finish(),
  flaregun: () => new Hull().turned(8, [[0,0,glint],[.12,.9,0xffca54],[.46,.96,0xff7025],
    [.49,1,brass],[.72,.92,oxide],[.78,1,glint],[.85,.9,0xff6419],[1,0,0xffcd6f]]).finish(),
  needler: () => new Hull().turned(6, [[0,0,glint],[.35,.43,silver],[.44,.63,brass],
    [.48,.48,0xb5ff35],[.85,.48,0x679c1d],[.9,.61,brass],[1,0,0x98c820]])
    .vanes(3,[.65,.18,brass],[.89,1.1,0xc0f33d],[1,.94,0x609222],[.98,.28,pewter]).finish(),
  slugger: () => new Hull().turned(8, [[0,0,glint],[.04,.67,0xdafbff],[.21,1,0x5dcefd],
    [.27,1,silver],[.53,.92,pewter],[.58,.95,0xb8ffff],[.8,1,0x429ada],[.92,1,silver],[1,0,dark]]).finish(),
}

export function roundShape(id: WeaponId | 'enemy', ammo: AmmoId): keyof typeof factories | undefined {
  switch (id) {
    case 'longbow': case 'crossbow':
      return ammo==='armor' ? 'bodkin' : ammo==='hollow' ? 'broad' : ammo==='dumdum' ? 'barbed' : 'field'
    case 'harpoon': case 'sunspike': return 'lance'
    case 'foldbow': case 'viper': return 'bodkin'
    case 'rocket': case 'chakram': return id
    case 'keelbolt': return 'lance'
    case 'hornetgun': return 'barbed'
    case 'cinderlock': return 'soft'
    case 'glacerifle': return 'ice'
    case 'sawthorn': return 'cutter'
    case 'veindrinker': return 'fang'
    case 'tidecoil': return 'pressureJet'
    case 'wraithbell': return 'spectreOrb'
    case 'cindermaw': return 'coal'
    case 'arcfork': case 'sunjaw': case 'thornjack': return id
    case 'flaregun': case 'needler': case 'slugger': return id
    case 'railgun': return 'ap'
    case 'frost': case 'shard': return 'ice'
    case 'prism': case 'glassgun': return 'prism'
    case 'pistol': case 'revolver': case 'smg': case 'rifle': case 'machineGun': case 'repeater':
      return ammo==='armor' ? 'ap' : ammo==='hollow' ? 'hollow' : ammo==='dumdum' ? 'soft' : 'jacket'
  }
}

export function roundBatches(batch: Batch) {
  const metal = new MeshBasicMaterial({ vertexColors:true, side:DoubleSide, toneMapped:false })
  const meshes = {} as Record<keyof typeof factories,InstancedMesh>
  for (const id of Object.keys(factories) as (keyof typeof factories)[]) {
    const mesh = batch(factories[id](),metal,id==='jacket' ? 384 : 128)
    mesh.name='Flight · '+id
    meshes[id] = mesh
  }
  return meshes
}
