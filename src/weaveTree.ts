import * as T from 'three'
import { SKILL_SPOT, SKILL_TREE } from './campLayout.ts'
import { BRANCHES, type Skill } from './talents.ts'
import { cutAway } from './visibility.ts'

export function atWeave(p: { x: number; y: number }) {
  return Math.hypot(p.x - SKILL_SPOT.x, p.y - SKILL_SPOT.y) <= SKILL_SPOT.reach
}

/** On the porch beside the bridge. Approaching the middle of the steps always opens Skills. */
export function atSera(p: { x: number; y: number }) {
  return Math.hypot(p.x - SKILL_TREE.x - 1.27, p.y - SKILL_TREE.z - 1.04) < 0.76 && !atWeave(p)
}

// Each step adds a prefix to one indexed mesh. No rebuilding when the Cabin
// advances, no extra overlay models and no hidden roofs still casting shadows.
class Inlay {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  readonly cuts: number[] = []
  mark() {
    this.cuts.push(this.indices.length)
  }
  add(g: T.BufferGeometry, color: number) {
    const base = this.positions.length / 3
    const rgb = new T.Color(color)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i))
      this.colors.push(rgb.r, rgb.g, rgb.b)
    }
    const index = g.index
    for (let i = 0; i < (index?.count ?? p.count); i++) this.indices.push(base + (index ? index.getX(i) : i))
    g.dispose()
  }
  block(x: number, y: number, z: number, w: number, h: number, d: number, colour: number, angle = 0) {
    this.add(new T.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), colour)
  }
  finish() {
    const g = new T.BufferGeometry()
    g.setIndex(this.indices)
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.computeVertexNormals()
    return g
  }
}

// Sera at the porch desk. Silver braid, oversized coat, scarf, a folded
// survey and the two cups from the first return. Part of the same caster.
function surveyor(house: Inlay, light: Inlay) {
  const box = house.block.bind(house)
  const oval = (x: number,y: number,z: number,w: number,h: number,d: number,tint: number) =>
    house.add(new T.IcosahedronGeometry(1).scale(w,h,d).translate(x,y,z), tint)
  const coat = 0x29495b, face = 0xcf8862, silver = 0xe9ddd2, scarf = 0x9d372b
  const x = .79, z = .15
  box(x,.49,z,.55,.49,.35,0x563321)
  for (const side of [-1,1]) {
    const leg = x + side*.113
    box(leg,.52,z+.25,.153,.48,.16,0x352929)
    box(leg,.29,z+.32,.16,.13,.28,0x251d1d)
    box(leg,.72,z+.174,.18,.16,.32,0x28313c)
    oval(x + side*.204,1.091,z+.055,.118,.24,.135,coat)
    oval(x + side*.19,.972,z+.225,.101,.112,.207,0x3e6475)
  }
  house.add(new T.CylinderGeometry(.217,.25,.49,9).scale(1,.99,.75).translate(x,1,z),coat)
  house.add(new T.CylinderGeometry(.215,.24,.122,10).scale(1,.98,.89).translate(x,1.27,z),scarf)
  box(x-.094,1.124,z+.168,.097,.284,.037,scarf,-.32)
  oval(x-.016,1.459,z+.05,.177,.214,.175,face)
  oval(x,1.55,z-.021,.228,.2,.205,silver)
  oval(x-.117,1.565,z+.107,.11,.095,.124,0xf3e9d8)
  for (const side of [-1,1]) {
    oval(x+side*.151,1.47,z,.057,.14,.12,0xc3b9b1)
    box(x-.035+side*.051,1.466,z+.19,.027,.014,.017,0x392b2f,-.1)
  }
  for (let i=0; i<7; i++)
    oval(x+.18+.018*Math.cos(i*3),1.417-.068*i,z+.04*i,.059,.069,.058,i%2 ? 0xb1a598 : silver)
  // Two parchment pages meet on the stitch. Her fingers rest on the edges.
  for (const side of [-1,1]) {
    const page = x+.113*side
    box(page,.938,z+.366,.236,.043,.298,0x663223,side*.18)
    box(page,.965,z+.366,.217,.024,.274,0xe5c188,side*.18)
    for (let i=0; i<3; i++)
      box(page,.979,z+.29+i*.05,.115,.005,.012,0x735640,side*.18)
    oval(x+.224*side,.99,z+.355,.055,.047,.085,face)
  }
  box(-.17,.807,.132,.99,.11,.528,0x9a5d34)
  for (const side of [-1,1]) {
    box(-.17+side*.37,.492,.14,.096,.52,.396,0x572f23)
    const cup = -.17+side*.19
    house.add(new T.CylinderGeometry(.087,.071,.138,9).translate(cup,.932,.204),0x226261)
    house.add(new T.CylinderGeometry(.074,.074,.012,9).translate(cup,1.003,.204),0x522714)
    house.add(new T.TorusGeometry(.045,.012,4,8).translate(cup+side*.088,.941,.204),0xd99e55)
  }
  // Hanging lamp in a cage attached to the outboard upright.
  box(-.642,1.67,.17,.041,.046,.276,0x583926)
  for (const y of [1.32,1.59]) box(-.642,y,.266,.21,.062,.197,0x815129)
  box(-.642,1.648,.266,.034,.071,.034,0xbe813e)
  light.block(-.642,1.451,.266,.159,.222,.155,0xffc15d)
}

function study() {
  const house = new Inlay(), light = new Inlay()
  const box = house.block.bind(house)
  const buds: T.Vector3[] = []
  const oak = 0x643822, honey = 0xbc7544, brass = 0xe3aa54, x = .19
  // The stake tops become the cornerstones. Keep the route visible at zero cost.
  for (const s of [-1,1]) for (const back of [0,1]) {
    const end = x+s*.887, z = .153 - back*1.41
    box(end,.078,z,.164,.278,.165,0x695748)
    box(end,.209,z,.181,.045,.182,brass)
  }
  house.mark()
  for (let i=0; i<5; i++) {
    box(x+(i-2)*.376,.043,-.42,.368,.22,1.81,[0x777065,0x847b70,0x757675][i%3])
    box(x+(i-2)*.362,.037,.569,.351,.135,.272,0x88816a)
  }
  house.mark()
  for (let i=0; i<11; i++) box(x+(i-5)*.165,.192,-.378,.159,.082,1.704,i%2 ? 0xa96434 : 0x835031)
  for (const side of [-1,1]) {
    const post = x+side*.82
    for (const z of [-1.208,.037]) {
      box(post,1.025,z,.131,1.644,.137,oak)
      for (const y of [.3,1.723]) box(post,y,z,.163,.077,.16,brass)
      box(post-side*.15,1.661,z,.09,.46,.106,honey,side*.78)
    }
    for (let j=0; j<8; j++) box(post,.334+j*.197,-.565,.11,.19,1.19,j%2 ? 0x8c4f30 : oak)
  }
  for (let i=0; i<9; i++) box(x+(i-4)*.17,1.028,-1.207,.162,1.63,.092,i%2 ? 0x6a3924 : 0x46281d)
  for (const z of [-1.22,.047]) box(x,1.85,z,1.873,.13,.142,oak)
  for (const post of [-.82,.82]) box(x+post,1.85,-.588,.13,.13,1.141,honey)
  house.mark()
  // Hand-laid slate courses with a linen-coloured bargeboard, contrasting
  // step flashing, an exposed timber truss and a copper ridge.
  const pitch=.659, ridge=2.635
  for (const side of [-1,1]) {
    const cx=x+.53*side, cy=ridge-.53*Math.tan(pitch), angle=-side*pitch
    box(cx,cy,-.587,1.36,.108,1.544,oak,angle)
    box(cx,cy,.194,1.38,.118,.112,honey,angle)
    box(cx,cy+.014,.254,1.362,.033,.02,brass,angle)
    for(let i=0;i<5;i++) for(let j=0;j<7;j++){
      const offset=(i+.52)*.215
      const tint=[0x235052,0x2d6865,0x29605e,0x34716a][(j+3*i+(i*j)%3)%4]
      box(x+side*offset,ridge-offset*Math.tan(pitch)+.086,-1.245+j*.215,.282,.073,.207,tint,angle+side*.077)
    }
    box(x+side*1.069,1.806,-.598,.07,.124,1.609,brass)
  }
  box(x,2.733,-.594,.151,.117,1.658,0x966134)
  for (const z of [-1.351,-.796,-.246,.16]) box(x,2.739,z,.169,.138,.059,brass)
  box(x,2.153,.038,.112,.571,.116,honey)
  const flue=x-.762
  for(let i=0; i<5;i++) box(flue,2.26+i*.121,-.981,.226,.117,.274,i%2 ? 0x804332 : 0xa46342)
  box(flue,2.817,-.981,.289,.08,.314,0x453b36)
  box(flue,2.861,-.981,.154,.009,.181,0x1d2121)
  house.mark()
  // A branch for each discipline, inlaid on both roof slopes where the
  // overhead camera can read them. At rest the gems do not require uploads.
  for (let i=0;i<BRANCHES.length;i++) {
    const side = i%2 ? 1 : -1
    const offset=.441, y=ridge-offset*Math.tan(pitch)+.171
    const x0=x+side*offset, z=.065-Math.floor(i/2)*.181
    box(x0,y-.02,z,.166,.057,.136,0x18272a,-side*pitch)
    box(x0,y,z,.127,.047,.115,brass,-side*pitch)
    buds.push(new T.Vector3(x0,y+.045,z))
  }
  house.add(new T.CylinderGeometry(.285,.285,.063,12).rotateX(Math.PI/2).translate(x,2.084,.2),0x143336)
  house.add(new T.TorusGeometry(.267,.028,5,20).translate(x,2.084,.229),brass)
  light.add(new T.OctahedronGeometry(1).scale(.113,.184,.076).translate(x,2.084,.262),0x84ffdb)
  for (const side of [-1,1]) {
    const end = x+side*.824
    box(end,1.53,.129,.135,.043,.066,brass)
    box(end,.449,.129,.135,.043,.066,brass)
    box(end,1.0,.13,.024,.91,.022,honey)
  }
  for (let i=0;i<6;i++) {
    const z=-.767+i*.13
    box(-.471,.336,z,.373,.21,.123,0x623b2a)
    box(-.447,.381,z,.29,.135,.08,0xceb685)
  }
  surveyor(house, light)
  house.mark()
  return { wood: house.finish(), veins: light.finish(), buds, cuts: house.cuts }
}

export class WeaveTree {
  readonly root = new T.Group()
  private readonly glow = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  private readonly seeds = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ toneMapped: false }), BRANCHES.length)
  private readonly cuts: number[]
  private readonly building: T.BufferGeometry
  private stage = -1
  private readonly buds: T.Vector3[]
  private skills?: readonly Skill[]
  private open = false

  constructor(scene: T.Object3D, groundY = 0) {
    const { wood, veins, buds, cuts } = study()
    this.cuts = cuts
    this.building = wood
    this.buds = buds
    const trunk = new T.Mesh(wood, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82 }))
    trunk.castShadow = trunk.receiveShadow = true
    cutAway(trunk.material)
    cutAway(this.glow)
    cutAway(this.seeds.material)
    this.root.name = 'Memory Weave • study'
    this.root.position.set(SKILL_TREE.x, groundY, SKILL_TREE.z)
    this.root.visible = false
    this.root.add(trunk, new T.Mesh(veins, this.glow), this.seeds)
    scene.add(this.root)
  }

  update(visible: boolean, seconds: number, unlocked: boolean, skills: readonly Skill[], reducedMotion = false, phase = unlocked ? 4 : 0) {
    this.root.visible = visible
    if (!visible) return
    if (phase !== this.stage) {
      this.stage = phase
      this.building.setDrawRange(0, this.cuts[phase])
      this.seeds.visible = this.root.children[1].visible = unlocked
    }
    const pulse = unlocked && !reducedMotion ? 0.13 * Math.sin(seconds * 1.9) : 0
    this.glow.color.setScalar(unlocked ? 0.95 + pulse : 0.38)

    // Progression snapshots are immutable. Never upload instance data
    // during ordinary animation, even if a different save object arrived.
    const old = this.skills
    if (this.open === unlocked && (old === skills || (old?.length === skills.length && skills.every((id, i) => old[i] === id)))) return
    this.skills = skills
    this.open = unlocked
    const transform = new T.Matrix4()
    const color = new T.Color()
    BRANCHES.forEach((branch, i) => {
      const known = unlocked ? branch.ids.filter(id => skills.includes(id)).length : 0
      const radius = known ? 0.06 + 0.022 * known / branch.ids.length : 0.034
      transform.makeScale(radius, radius * 1.6, radius).setPosition(this.buds[i])
      this.seeds.setMatrixAt(i, transform)
      this.seeds.setColorAt(i, color.set(known ? branch.color : unlocked ? '#ffebae' : '#9a896c'))
    })
    this.seeds.instanceMatrix.needsUpdate = true
    this.seeds.instanceColor!.needsUpdate = true
    this.seeds.computeBoundingSphere()
  }
}
