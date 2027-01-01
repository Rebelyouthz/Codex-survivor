import { isTrialManual, type TrialManual } from './trialArms.ts'
import { buildFieldWeapon } from './fieldModels.ts'
import { isFieldWeapon, type FieldWeapon } from './fieldWeapons.ts'
// Detailed firearm models. Each gun is built from many small machined parts
// (bevelled receivers, slides with serrations, trigger guards, sights, vents,
// screws and glowing accent seams), then merged into one mesh per material so
// a held gun still costs only a handful of draw calls.
//
// Frame: the grip sits at the origin, the gun points along +Z, the bore runs
// along y = 0.088 and the muzzle ends at z = length. The moving slide or bolt
// lives in a child named "action" and the magazine in one named "magazine".
import * as THREE from 'three'
import { THREAD_LENGTH } from './mount.ts'
import { MODEL, type ModelId } from './makers.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// A gun stays attached when holstered. The renderer walks even invisible objects
// to refresh their transforms, including every sight, magazine and spare fitting.
// Only rigid equipment belongs here. Explicit socket queries still use Three's
// updateWorldMatrix, including when a hidden weapon is being previewed.
export class WeaponGroup extends THREE.Group {
  override updateMatrixWorld(force?: boolean) {
    if (!this.visible) {
      this.matrixWorldNeedsUpdate = true
      return
    }
    super.updateMatrixWorld(force)
  }
}

export type GunId =
  | TrialManual
  | FieldWeapon
  | 'sunspike'
  | 'foldbow'
  | 'glassgun'
  | 'harpoon'
  | 'viper'
  | 'shard'
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'shotgun'
  | 'machineGun'
  | 'rocket'
  | 'prism'
  | 'frost'
  | 'flame'
  | 'nailer'
  | 'mortar'
  | 'lantern'
  | 'censer'

const BORE = 0.088

export const GUN_MATERIALS = {
  metal: new THREE.MeshStandardMaterial({ color: 0x3a424a, metalness: 0.88, roughness: 0.33 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x15191d, metalness: 0.7, roughness: 0.48 }),
  polymer: new THREE.MeshStandardMaterial({ color: 0x252b2e, metalness: 0.05, roughness: 0.82 }),
  bright: new THREE.MeshStandardMaterial({ color: 0xc8cdd0, metalness: 1, roughness: 0.2 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd4a65e, metalness: 0.95, roughness: 0.28 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x6e4529, metalness: 0, roughness: 0.62 }),
  glow: new THREE.MeshBasicMaterial({ color: 0x7affe8 }),
  ember: new THREE.MeshBasicMaterial({ color: 0xff8a57 }),
  violet: new THREE.MeshBasicMaterial({ color: 0xd28cff }),
  ice: new THREE.MeshBasicMaterial({ color: 0x74ecff }),
  enamel: new THREE.MeshStandardMaterial({ color: 0x9e2522, metalness: 0.43, roughness: 0.31 }),
  garnet: new THREE.MeshBasicMaterial({ color: 0xff2454 }),
}
type Material = keyof typeof GUN_MATERIALS

let lit = false
/**
 * Give the gun metals something to reflect: a soft studio room, prefiltered once.
 * Without it, metal in a scene without an environment map reads as flat black.
 */
export function lightGuns(renderer: THREE.WebGLRenderer, compact = false) {
  if (lit) return
  lit = true
  const generator = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  // Keep cool skylight and warm side highlights distinct even on a tiny
  // polished barrel. The reflection map is baked just once for all guns.
  for (const light of room.children)
    if (light instanceof THREE.Mesh && light.material instanceof THREE.MeshBasicMaterial)
      light.material.color.multiply(
        new THREE.Color(light.position.y > 16 ? 0xd4eaff : light.position.x < 0 ? 0xffdda8 : 0xa3e9ff),
      )
  // The smallest roughness is 0.20. Even the polished brass samples a filtered mip.
  const texture = generator.fromScene(room, 0.04, 0.1, 100, { size: compact ? 128 : 256 }).texture
  for (const material of Object.values(GUN_MATERIALS))
    if (material instanceof THREE.MeshStandardMaterial) {
      material.envMap = texture
      material.envMapIntensity = material === GUN_MATERIALS.polymer || material === GUN_MATERIALS.wood ? 0.35 : 0.9
      material.needsUpdate = true
    }
  room.dispose()
  generator.dispose()
}

// RoundedBoxGeometry expands a BoxGeometry grid into triangle soup before
// bending the edges. Recover that grid, keeping all six faces independent.
// Never weld by proximity: coincident vertices can have different normals.
const bevelSegments = 2
const steps = 2 * bevelSegments + 1
const boxOrder = new THREE.BoxGeometry(1, 1, 1, steps, steps, steps).index!
const boxCorners = new Uint16Array(6 * (steps + 1) ** 2)
for (let i = 0; i < boxOrder.count; ++i) boxCorners[boxOrder.getX(i)] = i

function bare(source: THREE.BufferGeometry) {
  const copy = new THREE.BufferGeometry()
  const bevel =
    source instanceof RoundedBoxGeometry && !source.index && source.attributes.position.count === boxOrder.count
  if (bevel) copy.setIndex(boxOrder)
  else if (source.index) copy.setIndex(source.index)
  for (const name of ['position', 'normal'] as const) {
    const from = source.attributes[name] as THREE.BufferAttribute
    if (!bevel) copy.setAttribute(name, from.clone())
    else {
      const values = new Float32Array(boxCorners.length * 3)
      for (let j = 0; j < boxCorners.length; j++) {
        const i = boxCorners[j] * 3
        values[j * 3] = from.array[i]
        values[j * 3 + 1] = from.array[i + 1]
        values[j * 3 + 2] = from.array[i + 2]
      }
      copy.setAttribute(name, new THREE.BufferAttribute(values, 3))
    }
  }
  return copy
}

// Assemble directly into the final typed arrays. A prism or a diamond can
// still supply unindexed triangles alongside the curved, indexed parts.
function joinParts(parts: THREE.BufferGeometry[]) {
  let vertices = 0,
    corners = 0
  for (const part of parts) {
    vertices += part.attributes.position.count
    corners += part.index?.count ?? part.attributes.position.count
  }
  const positions = new Float32Array(vertices * 3),
    normals = new Float32Array(vertices * 3)
  const indices = vertices > 65535 ? new Uint32Array(corners) : new Uint16Array(corners)
  let base = 0,
    out = 0
  for (const part of parts) {
    const n = part.attributes.position.count
    positions.set(part.attributes.position.array, base * 3)
    normals.set(part.attributes.normal.array, base * 3)
    const order = part.index?.array
    if (order) for (let i = 0; i < order.length; i++) indices[out++] = base + order[i]
    else for (let i = 0; i < n; i++) indices[out++] = base + i
    base += n
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  return geometry
}

/** Collects parts, then bakes them into one mesh per material. */
export class Kit {
  private readonly parts = new Map<Material, THREE.BufferGeometry[]>()
  private readonly matrix = new THREE.Matrix4()
  private readonly rotation = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()

  add(geometry: THREE.BufferGeometry, material: Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
    this.rotation.setFromEuler(this.euler.set(rx, ry, rz))
    this.matrix.compose(new THREE.Vector3(x, y, z), this.rotation, new THREE.Vector3(1, 1, 1))
    const copy = bare(geometry).applyMatrix4(this.matrix)
    const list = this.parts.get(material) ?? []
    list.push(copy)
    this.parts.set(material, list)
    return this
  }

  box(
    material: Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.008,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    return this.add(rounded(w, h, d, r), material, x, y, z, rx, ry, rz)
  }

  /** A cylinder along Z. */
  tube(material: Material, radius: number, length: number, x: number, y: number, z: number, sides = 14, end = radius) {
    return this.add(cylinder(radius, end, length, sides), material, x, y, z)
  }

  bake(name: string) {
    const group = new THREE.Group()
    group.name = name
    for (const [material, list] of this.parts) {
      const geometry = joinParts(list)
      const mesh = new THREE.Mesh(geometry, GUN_MATERIALS[material])
      mesh.castShadow = true
      group.add(mesh)
    }
    this.parts.clear()
    return group
  }
}

const roundedCache = new Map<string, THREE.BufferGeometry>()
function rounded(w: number, h: number, d: number, r: number) {
  const key = [w, h, d, r].map((v) => v.toFixed(4)).join()
  let geometry = roundedCache.get(key)
  if (!geometry) {
    const radius = Math.min(r, w / 2.05, h / 2.05, d / 2.05)
    geometry = radius > 0.0015 ? new RoundedBoxGeometry(w, h, d, bevelSegments, radius) : new THREE.BoxGeometry(w, h, d)
    roundedCache.set(key, geometry)
  }
  return geometry
}
function cylinder(radius: number, end: number, length: number, sides: number) {
  return new THREE.CylinderGeometry(end, radius, length, sides).rotateX(Math.PI / 2)
}
function ring(radius: number, tube: number, arc: number) {
  // A trigger guard: an arc in the YZ plane, open at the top.
  return new THREE.TorusGeometry(radius, tube, 6, 18, arc).rotateY(Math.PI / 2).rotateX(Math.PI)
}

// Shared fixtures.
function grip(kit: Kit, material: Material, z: number, height: number, rake = 0.2, width = 0.072) {
  // Points along the raked grip: `along` is the distance down from the top.
  const at = (along: number): [number, number] => [0.035 - along * Math.cos(rake), z - along * Math.sin(rake)]
  const [cy, cz] = at(height / 2)
  kit.box(material, width, height, 0.095, 0, cy, cz, 0.022, rake)
  // Textured side panels with grooves, and a flared base.
  for (const side of [-1, 1]) {
    const [py, pz] = at(height * 0.52)
    kit.box('dark', 0.004, height * 0.72, 0.07, side * (width / 2 + 0.001), py, pz, 0.002, rake)
    for (let i = 0; i < 6; i++) {
      const [gy, gz] = at(height * (0.22 + i * 0.12))
      kit.box(material, 0.006, 0.006, 0.072, side * (width / 2 + 0.003), gy, gz, 0.002, rake)
    }
  }
  const [by, bz] = at(height - 0.008)
  kit.box('dark', width + 0.006, 0.02, 0.104, 0, by, bz, 0.006, rake)
}
function triggerGroup(kit: Kit, z: number, y = 0.02) {
  kit.add(ring(0.036, 0.0065, Math.PI), 'dark', 0, y + 0.004, z + 0.034)
  kit.box('bright', 0.012, 0.034, 0.011, 0, y + 0.005, z + 0.026, 0.004, -0.35)
}
function screws(kit: Kit, points: [number, number, number][]) {
  for (const [x, y, z] of points) {
    kit.add(cylinder(0.008, 0.008, 0.004, 8).rotateY(Math.PI / 2), 'brass', x, y, z)
  }
}
function seam(kit: Kit, color: Material, y: number, from: number, to: number, x = 0, w = 0.006, h = 0.005) {
  kit.box(color, w, h, Math.max(0.01, to - from), x, y, (from + to) / 2, 0.002)
}
function rail(kit: Kit, y: number, from: number, to: number, width = 0.04) {
  kit.box('dark', width, 0.012, to - from, 0, y, (from + to) / 2, 0.003)
  for (let z = from + 0.012; z < to - 0.008; z += 0.024)
    kit.box('dark', width + 0.012, 0.01, 0.01, 0, y + 0.009, z, 0.002)
}
function muzzleCrown(kit: Kit, radius: number, z: number) {
  kit.tube('bright', radius, 0.024, 0, BORE, z - 0.012, 16)
  kit.tube('dark', radius * 0.45, 0.026, 0, BORE, z - 0.011, 10)
}
function ventedShroud(kit: Kit, radius: number, from: number, to: number, holes: number) {
  kit.tube('metal', radius, to - from, 0, BORE, (from + to) / 2, 12)
  for (let i = 0; i < holes; i++) {
    const z = from + ((i + 0.5) / holes) * (to - from)
    for (const side of [-1, 1]) kit.box('dark', 0.006, radius * 0.9, 0.022, side * radius * 0.98, BORE, z, 0.003)
  }
}

/** Forged and engraved plates. The bevel follows the actual silhouette,
 * including the negative space between the hooks. */
function plate(outline: THREE.Shape, depth: number) {
  return new THREE.ExtrudeGeometry(outline, {
    depth, steps: 1, curveSegments: 7, bevelSegments: 1, bevelSize: .0018, bevelThickness: .0016,
  }).translate(0, 0, -depth / 2)
}

function reliquary(
  id: 'sawthorn' | 'veindrinker' | 'tidecoil' | 'wraithbell' | 'cindermaw',
  body: Kit, action: Kit, mag: Kit, length: number, width: number,
) {
  const L = length, w = width * .83, pistol = id === 'veindrinker'
  const patina = id === 'tidecoil', dragon = id === 'cindermaw', bell = id === 'wraithbell'
  const stone = patina ? 'glow' : dragon ? 'ember' : bell ? 'violet' : 'garnet'
  const trim = id === 'sawthorn' || pistol ? 'bright' : 'brass'
  grip(body, pistol ? 'dark' : 'wood', 0, .19, pistol ? .29 : .17)
  triggerGroup(body, .04)
  body.box('metal', w, .102, L * .49, 0, BORE - .014, L * .119, .016)
  body.tube(trim, .046, .044, 0, BORE, -.123 * L, 12)
  if (!pistol) {
    // Raked comb, heel and inlaid tang. The three moving subassemblies
    // share Liv's existing grip, bolt travel and magazine seat.
    body.box(bell || id==='sawthorn' ? 'wood' : 'dark', .082,.102,.286, 0,BORE-.043,-.19, .021,-.245)
    body.box(trim,.086,.137,.021, 0,BORE-.081,-.32,.006,-.245)
    body.box('metal',.076,.144,.034, 0,BORE-.084,-.346,.009,-.245)
    for (const sign of [-1, 1])
      body.box(trim,.005,.009,.165, sign*.041,BORE-.05,-.212,.001,-.245)
    if (bell || patina) {
      action.tube('dark',.049,.35*L,0,BORE+.029,.099*L,12)
      for (const z of [-.033,.25]) action.tube('brass',.052,.014,0,BORE+.029,z*L,12)
    } else {
      action.box('dark',w+.008,.058,.31*L,0,BORE+.051,.099*L,.01)
      action.box(stone,.024,.009,.098,0,BORE+.081,.132*L,.003)
    }
    for (const sign of [-1, 1]) {
      if (!bell && !patina) for (let k=0;k<4;k++)
        action.box(trim,.006,.034,.009,sign*(w/2+.005),BORE+.054,.008+k*.024,.001,-.45)
      body.tube(trim,.008,.28*L,sign*w*.49,BORE-.024,.15*L,8)
    }
    if (dragon) {
      for (const side of [-1,0,1]) {
        mag.add(cylinder(.028,.028,.14,10),'metal', side*.051, -.034,.21*L,Math.PI/2)
        mag.add(cylinder(.031,.031,.026,10),'brass', side*.051,-.099,.21*L,Math.PI/2)
        mag.add(cylinder(.022,.022,.028,10),'ember', side*.051,-.101,.21*L,Math.PI/2)
      }
    } else {
      mag.box('metal',w*.73,.171,.098,0,BORE-.129,.21*L,.014,-.12)
      for (const sign of [-1,1]) {
        mag.box(stone,.008,.097,.022,sign*w*.363,BORE-.137,.21*L,.003,-.12)
        mag.box(trim,.009,.01,.054,sign*w*.373,BORE-.17,.21*L,.002,-.12)
      }
      mag.box(trim,w*.87,.027,.107,0,BORE-.209,.21*L+.009,.005,-.12)
    }
  }
  if (id === 'sawthorn') {
    // The magazine feeds a single serrated cutter up between the rails.
    for (const sign of [-1,1]) {
      body.tube('dark',.031,.64*L,sign*.039,BORE,.668*L,10)
      body.tube('bright',.034,.035,sign*.039,BORE,.963*L,10)
      body.tube('metal',.019,.008,sign*.039,BORE,.984*L,10)
      body.box('garnet',.008,.01,.403*L,sign*.069,BORE,.71*L,.002)
      const thorns = Array.from({length:36},(_,i) =>
        new THREE.Vector3(sign*(.039+.034*Math.cos(i*.42)),.034*Math.sin(i*.42),L*(.35+.40*i/35)))
      body.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thorns),41,.005,6,false),'garnet',0,BORE,0)
    }
    const edge = new THREE.Shape()
    edge.moveTo(-.212,0)
    edge.quadraticCurveTo(.04,-.105,.194,-.049)
    edge.lineTo(.194,-.113)
    for (let i=0;i<7;i++) {
      const u=.194-i*.051
      const v=-.113+i*i*.00088
      edge.quadraticCurveTo(u-.017,v+.023,u-.045,v-.027)
      edge.lineTo(u-.051,-.113+(i+1)*(i+1)*.00088)
    }
    edge.closePath()
    action.add(plate(edge,.018),'bright',0,BORE-.023,.704*L,0,Math.PI/2)
    action.box('metal',.053,.091,.081,0,BORE-.052,.487*L,.006)
    action.add(cylinder(.033,.033,.066,12),'bright',0,BORE-.061,.49*L,0,Math.PI/2)
    action.add(cylinder(.019,.019,.071,8),'garnet',0,BORE-.061,.49*L,0,Math.PI/2)
    body.box('metal',.104,.051,.127,0,BORE-.029,.408*L,.012)
  } else if (pistol) {
    // A six-fluted, hand-fed cylinder and a ruby reservoir under the bore.
    body.tube('dark',.044,.63*L,0,BORE,.68*L,8)
    for (const z of [.54,.84,.965]) body.tube('bright',.048,.022,0,BORE,L*z,8)
    body.tube('dark',.024,.018,0,BORE,L-.008,14)
    action.tube('dark',.075,.127,0,BORE,.205*L,18)
    for (let k=0;k<6;k++) {
      const a = k*Math.PI/3
      action.tube('metal',.016,.112,.066*Math.cos(a),BORE+.066*Math.sin(a),.205*L,8)
    }
    action.tube('bright',.079,.012,0,BORE,.047,18)
    action.box('bright',.021,.067,.034,0,BORE+.052,-.025,.006,-.45)
    action.add(cylinder(.025,.025,.096,10),'bright',0,BORE+.007,-.021,0,Math.PI/2)
    action.add(cylinder(.014,.014,.1,10),'garnet',0,BORE+.007,-.021,0,Math.PI/2)
    mag.box('dark',.086,.075,.096,0,-.021,.123,.012)
    mag.tube('garnet',.027,.179,0,BORE-.064,.277,12)
    for (const z of [.184,.369]) mag.tube('bright',.031,.023,0,BORE-.064,z,12)
    const fang = new THREE.Shape()
    fang.moveTo(-.016,0)
    fang.quadraticCurveTo(-.011,-.062,.037,-.102)
    fang.quadraticCurveTo(.017,-.052,.016,0)
    for (const side of [-1,1]) {
      const z = .31+side*.063
      mag.add(plate(fang,.019),'bright',0,BORE-.102,z,0,Math.PI/2)
      mag.add(cylinder(.022,.02,.027,10),'bright',0,BORE-.096,z,Math.PI/2)
      body.tube('garnet',.006,.178,side*.039,BORE+.017,.296,7)
      body.add(new THREE.OctahedronGeometry(.021).scale(.48,1.5,1),'garnet',side*.045,-.104,-.041,.29)
    }
    body.box('bright',.014,.028,.03,0,BORE+.053,L*.9,.004)
  } else if (patina) {
    body.tube('brass',.063,.55*L,0,BORE,L*.595,16)
    body.tube('glow',.066,.35*L,0,BORE,L*.611,16)
    const spiral = Array.from({length:61},(_,i) =>
      new THREE.Vector3(.07*Math.cos(i*.25),.07*Math.sin(i*.25),L*(.434+.36*i/60)))
    body.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral),52,.009,7,false),'bright',0,BORE,0)
    const hose = [[.38,-.048],[.42,-.124],[.56,-.152],[.72,-.119],[.82,-.048]].map(
      ([z,y])=>new THREE.Vector3(0,y,z*L))
    body.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose),22,.015,8,false),'brass',0,BORE,0)
    body.add(cylinder(.017,.017,.106,10),'brass',0,BORE+.105,.401*L,Math.PI/2)
    body.add(new THREE.TorusGeometry(.056,.007,6,16),'brass',0,BORE+.154,.401*L,Math.PI/2)
    for (let i=0;i<3;i++) body.add(cylinder(.005,.005,.112,6),'brass',0,BORE+.154,.401*L,0,i*Math.PI/3)
    for (const pos of [.401,.826]) body.tube('brass',.089,.046,0,BORE,L*pos,16)
    for (let k=-1;k<=1;k++) {
      const x = .054*k
      body.tube('dark',.027,.128*L,x,BORE,.927*L,12)
      body.tube('bright',.026,.018,x,BORE,.982*L,12)
      body.tube('glow',.014,.021,x,BORE,.983*L,12)
    }
    action.tube('brass',.043,.084,0,BORE+.084,.307*L,12)
    action.tube('glow',.032,.04,0,BORE+.084,.273*L,12)
  } else if (bell) {
    body.tube('dark',.035,.49*L,0,BORE,L*.563,12)
    body.tube('metal',.045,.172*L,0,BORE,L*.861,16,.092)
    body.tube('brass',.092,.039*L,0,BORE,L*.971,16,.125)
    body.tube('dark',.11,.013,0,BORE,L-.009,16)
    body.tube('violet',.059,.024,0,BORE,L-.012,12)
    for (const z of [.36,.422,.662,.746]) body.tube('brass',.046,.023,0,BORE,L*z,12)
    for (let k=0;k<4;k++) {
      const a = k*Math.PI/2
      body.add(new THREE.OctahedronGeometry(.034).scale(.63,.63,2.69),'violet',
        .051*Math.cos(a),BORE+.051*Math.sin(a),.542*L)
      body.box('brass',.013,.018,.157*L,.065*Math.cos(a),BORE+.065*Math.sin(a),.864*L,.004,0,.26,a)
    }
    action.add(new THREE.TorusGeometry(.049,.009,6,16),'brass',0,BORE+.103,.04)
    action.add(new THREE.OctahedronGeometry(.033),'violet',0,BORE+.103,.04)
    for (const sign of [-1,1]) {
      body.add(new THREE.TorusGeometry(.056,.009,6,16),'brass',sign*.053,BORE+.012,.117,0,Math.PI/2)
      body.add(new THREE.IcosahedronGeometry(.047,1),'violet',sign*.041,BORE+.012,.117)
      for (let i=0;i<3;i++)
        body.add(new THREE.ConeGeometry(.012,.065,5),'brass',sign*.049,BORE+.068,.066+i*.045,-.66)
    }
  } else {
    const cheek=new THREE.Shape()
    cheek.moveTo(-.141,-.032)
    cheek.lineTo(-.118,.023)
    cheek.lineTo(-.021,.061)
    cheek.lineTo(.131,.128)
    cheek.lineTo(.074,.061)
    cheek.lineTo(.157,.071)
    cheek.lineTo(.108,.025)
    cheek.lineTo(.168,-.06)
    cheek.lineTo(.082,-.042)
    cheek.quadraticCurveTo(.011,-.151,-.123,-.115)
    cheek.quadraticCurveTo(.063,-.008,-.141,-.032)
    for (const side of [-1,1]) {
      const y = BORE+side*.051
      body.tube('metal',.051,L*.665,0,y,L*.66,14)
      body.tube('brass',.052,L*.053,0,y,L*.966,14)
      body.tube('ember',.046,.014,0,y,L-.009,14)
      body.tube('dark',.039,.014,0,y,L-.007,14)
      body.add(plate(cheek,.024),'metal',side*.056,BORE+.048,L*.57,0,Math.PI/2)
      body.add(new THREE.OctahedronGeometry(.023).scale(.73,.65,1.72),'ember',side*.071,BORE+.066,L*.585,.31)
      for (let k=0;k<3;k++) {
        body.add(new THREE.ConeGeometry(.012,.035,5),'bright',side*.056,BORE+.012,L*(.667+.042*k),Math.PI-.16)
        body.add(new THREE.ConeGeometry(.009,.028,5),'bright',side*.056,BORE-.041,L*(.648+.042*k),.16)
        body.tube(k===1?'ember':'brass',.052,.016,0,y,L*(.365+.053*k),10)
      }
      body.add(new THREE.ConeGeometry(.025,.143,6),'brass',side*.054,BORE+.125,L*.46,-1.03)
    }
    body.box('dark',.092,.044,.21*L,0,BORE-.043,.63*L,.008)
    action.box('brass',.026,.035,.137,0,BORE+.089,.136,.004)
  }
}

export function buildGun(id: GunId, length: number, width: number) {
  const body = new Kit()
  const factoryScope = new Kit()
  const action = new Kit()
  const mag = new Kit()
  const L = length
  switch (id) {
    case 'sawthorn': case 'veindrinker': case 'tidecoil': case 'wraithbell': case 'cindermaw':
      reliquary(id,body,action,mag,L,width)
      break
    case 'cinderlock':
    case 'keelbolt':
    case 'hornetgun':
    case 'saltshot':
    case 'glacerifle': {
      // Common grip datum for Liv's hand. Keep each receiver, moving action
      // and reload pack in its own baked kit just like the field weapons.
      const flint = id === 'cinderlock', salt = id === 'saltshot'
      const heavy = id === 'keelbolt', hornet = id === 'hornetgun'
      const hot = flint || salt
      const accent = hot ? 'ember' : heavy ? 'brass' : hornet ? 'glow' : 'ice'
      const w = width * .85
      grip(body, hot ? 'wood' : 'polymer', 0, .195, flint ? .25 : .13)
      triggerGroup(body,.04)
      body.box(hot ? 'wood' : 'metal', w, .102, .52*L, 0, BORE-.02, L*.17, .018)
      action.box('dark',w+.012,.066,.36*L,0,BORE+.041,.124*L,.012)
      for (const sign of [-1,1]) {
        for (let k=0;k<4;k++)
          action.box(accent,.005,.028,.012,sign*(w/2+.006),BORE+.044,L*(.04+k*.047),.002,-.34)
        for (const z of [.04,.34])
          body.add(new THREE.CylinderGeometry(.009,.009,.012,8).rotateZ(Math.PI/2),
            'brass',sign*w/2,BORE-.022,L*z)
      }
      if (!flint) {
        body.box(hot ? 'wood' : 'dark',w*.72,.112,.27,0,BORE-.046,-.2,.018,-.22)
        body.box('dark',w*.8,.158,.036,0,BORE-.084,-.32,.014,-.22)
        body.box('dark',w,.074,.23*L,0,BORE-.058,.48*L,.015)
      }
      if (flint) {
        body.tube('brass',.041,L*.64,0,BORE,L*.67,8)
        body.tube('dark',.023,.022,0,BORE,L-.008,12)
        for (let j=0;j<3;j++) body.tube('dark',.044,.012,0,BORE,L*(.63+j*.14),8)
        action.box('brass',.026,.081,.036,0,BORE+.089,.01,.006,-.4)
        mag.tube('metal',.076,L*.27,0,BORE,L*.31,10)
        mag.tube('ember',.077,.014,0,BORE,L*.33,10)
      } else {
        const bores = hornet || salt ? 2 : 1
        const radius = heavy ? .066 : salt ? .043 : hornet ? .027 : .038
        for (let j=0;j<bores;j++) {
          const bx = (2*j - bores + 1)*(radius+.005)
          body.tube('metal',radius,L*.61,bx,BORE,L*.69,12)
          body.tube('dark',radius*.74,.024,bx,BORE,L-.01,12)
          for (let k=0;k<(heavy ? 6 : 3);k++)
            body.tube(k===1 || k===4 ? accent : 'bright',radius+.006,.021,bx,BORE,L*(.92-k*.081),12)
        }
        mag.box('polymer',w*.76,.164,.109,0,BORE-.122,.21*L,.013,-.1)
        mag.box(accent,w*.77,.021,.111,0,BORE-.162,.21*L+.003,.005,-.1)
        mag.box('metal',w*.91,.033,.122,0,BORE-.204,.21*L+.008,.005,-.1)
        if (heavy) {
          for (const s of [-1,1]) body.box('brass',.025,.022,.47*L,s*.072,BORE,.57*L,.005)
        } else if (hornet) {
          for (const s of [-1,1]) body.tube('glow',.016,.26,s*.057,BORE-.022,L*.49,8)
        } else if (salt) {
          body.tube('wood',.039,.26,0,BORE-.068,.55*L,12)
          body.box('brass',.186,.042,.032,0,BORE,.72*L,.008)
        } else {
          body.box('dark',.047,.062,.105,0,BORE+.094,.238,.008)
          body.tube('metal',.037,.31,0,BORE+.139,.236,12)
          body.tube('ice',.033,.315,0,BORE+.139,.236,12)
          for (const s of [-1,1]) body.box('ice',.016,.018,L*.44,s*.04,BORE,L*.59,.004)
        }
      }
      break
    }
    case 'longbow':
    case 'crossbow':
    case 'revolver':
    case 'blunderbuss':
    case 'chakram':
    case 'railgun':
    case 'flaregun':
    case 'needler':
    case 'arcfork':
    case 'sunjaw':
    case 'thornjack':
    case 'slugger':
    case 'repeater':
      if (id !== 'longbow') {
        grip(body, id === 'railgun' ? 'polymer' : 'wood', 0, .195, .13)
        triggerGroup(body,.045)
      }
      buildFieldWeapon(id,L,body,action,mag)
      break
    case 'pistol': {
      grip(body, 'polymer', -0.005, 0.2, 0.22)
      body.box('polymer', 0.07, 0.05, 0.24, 0, 0.05, 0.11, 0.012)
      triggerGroup(body, 0.035)
      body.tube('bright', 0.017, 0.08, 0, BORE, L - 0.045)
      muzzleCrown(body, 0.018, L)
      rail(body, 0.03, 0.16, 0.24, 0.05)
      screws(body, [
        [0.038, -0.03, 0.0],
        [-0.038, -0.03, 0.0],
      ])
      // The slide: bevelled, with rear serrations, an ejection port and glowing sights.
      action.box('metal', 0.074, 0.066, L + 0.012, 0, 0.118, L / 2 - 0.006, 0.012)
      for (let i = 0; i < 7; i++) action.box('dark', 0.077, 0.05, 0.005, 0, 0.12, 0.004 + i * 0.011, 0.001)
      action.box('dark', 0.006, 0.03, 0.065, 0.037, 0.125, 0.155, 0.002)
      action.box('bright', 0.06, 0.004, L - 0.03, 0, 0.152, L / 2, 0.002)
      action.box('dark', 0.05, 0.016, 0.014, 0, 0.16, 0.012, 0.003)
      action.box('dark', 0.012, 0.018, 0.016, 0, 0.16, L - 0.02, 0.003)
      for (const side of [-1, 1]) action.box('glow', 0.006, 0.006, 0.004, side * 0.012, 0.166, 0.004, 0.001)
      action.box('glow', 0.006, 0.006, 0.004, 0, 0.17, L - 0.03, 0.001)
      seam(action, 'glow', 0.1, 0.03, L - 0.04, 0.0375, 0.002, 0.005)
      seam(action, 'glow', 0.1, 0.03, L - 0.04, -0.0375, 0.002, 0.005)
      mag.box('dark', 0.06, 0.17, 0.075, 0, -0.08, 0.0, 0.006, 0.22)
      mag.box('brass', 0.072, 0.02, 0.098, 0, -0.165, -0.02, 0.006, 0.22)
      break
    }
    case 'smg': {
      grip(body, 'polymer', 0.0, 0.18, 0.12)
      body.box('metal', 0.088, 0.105, L * 0.62, 0, 0.085, L * 0.27, 0.014)
      body.box('dark', 0.092, 0.03, L * 0.5, 0, 0.04, L * 0.3, 0.008)
      triggerGroup(body, 0.03)
      ventedShroud(body, 0.032, L * 0.55, L - 0.02, 5)
      muzzleCrown(body, 0.026, L)
      rail(body, 0.145, 0.02, L * 0.5, 0.048)
      // Folding stock.
      body.box('dark', 0.02, 0.02, 0.22, 0.03, 0.07, -0.14, 0.005)
      body.box('dark', 0.02, 0.02, 0.22, -0.03, 0.07, -0.14, 0.005)
      body.box('polymer', 0.08, 0.09, 0.025, 0, 0.05, -0.25, 0.008)
      seam(body, 'ember', 0.115, 0.02, L * 0.55, 0.045, 0.003, 0.012)
      seam(body, 'ember', 0.115, 0.02, L * 0.55, -0.045, 0.003, 0.012)
      screws(body, [
        [0.045, 0.06, 0.08],
        [0.045, 0.06, 0.22],
        [-0.045, 0.06, 0.08],
        [-0.045, 0.06, 0.22],
      ])
      action.box('bright', 0.02, 0.022, 0.05, 0.05, 0.11, 0.12, 0.004)
      action.box('dark', 0.006, 0.03, 0.07, 0.045, 0.1, 0.16, 0.002)
      mag.box('dark', 0.05, 0.2, 0.06, 0, -0.06, 0.17, 0.006, 0.08)
      for (let i = 0; i < 4; i++)
        mag.box('metal', 0.054, 0.006, 0.064, 0, -0.01 - i * 0.04, 0.17 + i * 0.003, 0.002, 0.08)
      mag.box('brass', 0.04, 0.012, 0.04, 0, 0.04, 0.17, 0.004)
      break
    }
    case 'rifle': {
      grip(body, 'polymer', 0.0, 0.17, 0.25)
      body.box('metal', 0.084, 0.1, 0.44, 0, 0.085, 0.16, 0.014)
      body.box('dark', 0.088, 0.03, 0.36, 0, 0.035, 0.17, 0.008)
      triggerGroup(body, 0.03)
      // Long handguard with vents, a free-floating barrel and a brake.
      ventedShroud(body, 0.04, 0.38, L * 0.78, 7)
      body.tube('bright', 0.016, L * 0.25, 0, BORE, L * 0.86)
      body.box('dark', 0.05, 0.028, 0.06, 0, BORE, L - 0.03, 0.006)
      for (const side of [-1, 1]) body.box('dark', 0.012, 0.016, 0.03, side * 0.027, BORE, L - 0.03, 0.003)
      rail(body, 0.142, 0.0, L * 0.72, 0.046)
      // The factory optic leaves this rail when a separate sight is mounted.
      factoryScope.tube('dark', 0.034, 0.26, 0, 0.2, 0.18, 16)
      factoryScope.tube('metal', 0.042, 0.05, 0, 0.2, 0.33, 16, 0.036)
      factoryScope.tube('metal', 0.038, 0.04, 0, 0.2, 0.04, 16)
      factoryScope.tube('glow', 0.028, 0.004, 0, 0.2, 0.355, 16)
      for (const z of [0.12, 0.25]) factoryScope.box('dark', 0.03, 0.05, 0.02, 0, 0.165, z, 0.004)
      // Stock with cheek rest.
      body.box('polymer', 0.07, 0.11, 0.3, 0, 0.06, -0.2, 0.02)
      body.box('dark', 0.074, 0.03, 0.18, 0, 0.125, -0.17, 0.008)
      body.box('dark', 0.074, 0.13, 0.03, 0, 0.05, -0.355, 0.008)
      seam(body, 'glow', 0.11, 0.03, 0.36, 0.043, 0.003, 0.008)
      seam(body, 'glow', 0.11, 0.03, 0.36, -0.043, 0.003, 0.008)
      screws(body, [
        [0.042, 0.08, 0.06],
        [0.042, 0.08, 0.3],
        [-0.042, 0.08, 0.06],
        [-0.042, 0.08, 0.3],
      ])
      action.box('bright', 0.022, 0.022, 0.06, 0.05, 0.12, 0.1, 0.006)
      action.add(new THREE.SphereGeometry(0.016, 10, 8), 'bright', 0.075, 0.12, 0.08)
      mag.box('dark', 0.05, 0.13, 0.085, 0, -0.03, 0.19, 0.008, 0.12)
      mag.box('brass', 0.056, 0.012, 0.09, 0, -0.095, 0.182, 0.004, 0.12)
      break
    }
    case 'shotgun': {
      grip(body, 'wood', 0.0, 0.16, 0.3, 0.068)
      body.box('metal', 0.09, 0.11, 0.32, 0, 0.08, 0.12, 0.016)
      triggerGroup(body, 0.02)
      // Join both tubes to the receiver and seat the bore on the muzzle axis.
      body.tube('dark', 0.04, L * 0.71, 0, BORE, L * 0.635, 16)
      body.tube('metal', 0.033, L * 0.6, 0, BORE - 0.066, L * 0.58, 14)
      body.tube('brass', 0.035, 0.019, 0, BORE - 0.066, L * 0.88, 14)
      muzzleCrown(body, 0.042, L)
      body.box('brass', 0.016, 0.012, 0.016, 0, BORE + 0.057, L - 0.03, 0.004)
      body.box('dark', 0.03, 0.015, L * 0.68, 0, BORE + 0.045, L * 0.63, 0.003)
      rail(body, 0.139, 0.02, 0.27, 0.053)
      body.box('brass', 0.046, 0.021, 0.074, 0, 0.155, L * 0.18, 0.004)
      for (const z of [0.29, L * 0.83]) {
        body.box('metal', 0.088, 0.154, 0.026, 0, BORE - 0.03, z, 0.012)
        body.tube('brass', 0.044, 0.012, 0, BORE, z + 0.016, 18)
      }
      for (const x of [-1, 1]) {
        body.box('dark', 0.009, 0.056, 0.21, x * 0.044, 0.08, 0.135, 0.004)
        body.box('bright', 0.009, 0.032, 0.1, x * 0.048, 0.08, 0.174, 0.003)
        seam(body, 'brass', 0.045, 0.012, 0.25, x * 0.045)
        seam(body, 'glow', 0.08, 0.042, 0.095, x * 0.049, 0.003, 0.006)
        for (let i = 0; i < 4; i++)
          body.box('brass', 0.006, 0.023, 0.006, x * 0.038, 0.06, -0.23 + i * 0.019, 0.002, 0.4)
      }
      // Wooden stock with a recoil pad.
      body.box('wood', 0.075, 0.12, 0.34, 0, 0.05, -0.23, 0.025, 0.12)
      body.box('dark', 0.08, 0.15, 0.03, 0, 0.02, -0.405, 0.012, 0.12)
      body.box('dark', 0.081, 0.115, 0.058, 0, 0.065, -0.059, 0.012)
      for (const z of [-0.36, -0.111])
        body.box('brass', 0.078, 0.123, 0.016, 0, 0.05 - (z + 0.23) * 0.12, z, 0.008, 0.12)
      screws(body, [
        [0.046, 0.07, 0.04],
        [0.046, 0.07, 0.22],
      ])
      // Pump fore-end, with grip grooves.
      action.box('wood', 0.085, 0.07, 0.24, 0, BORE - 0.055, L * 0.62, 0.02)
      for (let i = 0; i < 6; i++)
        action.box('dark', 0.089, 0.072, 0.008, 0, BORE - 0.055, L * 0.62 - 0.09 + i * 0.036, 0.003)
      mag.box('brass', 0.024, 0.024, 0.06, 0.05, 0.1, 0.12, 0.006)
      break
    }
    case 'machineGun': {
      grip(body, 'polymer', 0.0, 0.18, 0.18)
      body.box('metal', 0.1, 0.13, 0.5, 0, 0.09, 0.15, 0.016)
      body.box('dark', 0.104, 0.04, 0.42, 0, 0.17, 0.12, 0.008)
      triggerGroup(body, 0.03)
      ventedShroud(body, 0.045, 0.4, L - 0.06, 8)
      body.tube('bright', 0.018, 0.1, 0, BORE, L - 0.04)
      muzzleCrown(body, 0.03, L)
      // Carry handle and bipod.
      body.box('dark', 0.02, 0.05, 0.03, 0, 0.21, 0.04, 0.004)
      body.box('dark', 0.02, 0.05, 0.03, 0, 0.21, 0.26, 0.004)
      body.box('metal', 0.022, 0.02, 0.26, 0, 0.24, 0.15, 0.006)
      for (const side of [-1, 1])
        body.box('dark', 0.012, 0.012, 0.2, side * 0.035, -0.01, L - 0.17, 0.004, -0.6, side * 0.25)
      body.box('polymer', 0.08, 0.12, 0.26, 0, 0.05, -0.19, 0.02)
      seam(body, 'glow', 0.12, 0.0, 0.38, 0.052, 0.003, 0.01)
      seam(body, 'glow', 0.12, 0.0, 0.38, -0.052, 0.003, 0.01)
      screws(body, [
        [0.052, 0.07, 0.0],
        [0.052, 0.07, 0.3],
        [-0.052, 0.07, 0.0],
        [-0.052, 0.07, 0.3],
      ])
      action.box('bright', 0.06, 0.03, 0.1, 0.075, 0.12, 0.22, 0.008)
      // Box magazine with a belt of rounds.
      mag.box('dark', 0.11, 0.17, 0.12, 0, -0.06, 0.17, 0.012, 0.1)
      for (let i = 0; i < 5; i++) mag.tube('brass', 0.009, 0.05, 0.065, 0.03 - i * 0.012, 0.13 + i * 0.016, 8)
      mag.box('glow', 0.112, 0.008, 0.06, 0, -0.08, 0.17, 0.002, 0.1)
      break
    }
    case 'rocket': {
      grip(body, 'polymer', 0.0, 0.16, 0.12)
      body.tube('metal', 0.11, L * 0.98, 0, BORE + 0.02, L * 0.47, 20)
      body.tube('dark', 0.125, 0.08, 0, BORE + 0.02, L - 0.04, 20, 0.115)
      body.tube('dark', 0.13, 0.07, 0, BORE + 0.02, -0.03, 20)
      for (const z of [0.12, 0.44, 0.82]) {
        body.tube('dark', 0.118, 0.035, 0, BORE + 0.02, z, 20)
        body.tube('glow', 0.12, 0.006, 0, BORE + 0.02, z + 0.022, 20)
      }
      triggerGroup(body, 0.03)
      body.box('dark', 0.06, 0.12, 0.08, 0, 0.0, 0.32, 0.012)
      body.tube('dark', 0.03, 0.2, -0.13, 0.22, 0.34, 12)
      body.tube('glow', 0.022, 0.006, -0.13, 0.22, 0.44, 12)
      screws(body, [
        [0.11, BORE + 0.02, 0.2],
        [0.11, BORE + 0.02, 0.6],
        [-0.11, BORE + 0.02, 0.2],
        [-0.11, BORE + 0.02, 0.6],
      ])
      action.box('brass', 0.14, 0.05, 0.2, 0, 0.27, 0.33, 0.012)
      mag.tube('dark', 0.1, 0.05, 0, BORE + 0.02, -0.07, 20)
      mag.add(new THREE.OctahedronGeometry(0.06, 1), 'ember', 0, BORE + 0.02, -0.1, Math.PI / 2)
      break
    }
    case 'sunspike': {
      // A three-pronged bronze cradle around the retracting solar lance.
      grip(body, 'wood', 0, 0.12, 0.11)
      body.tube('wood', 0.043, 1.08, 0, BORE, 0.14, 10)
      body.box('wood', 0.064, 0.078, 0.115, 0, 0.041, -0.006, 0.009)
      body.tube('brass', 0.061, 0.12, 0, BORE, -0.4, 8, 0.047)
      body.tube('ember', 0.049, 0.03, 0, BORE, -0.466, 8, 0.021)
      for (let j = 0; j < 7; j++) body.tube('brass', 0.049, 0.017, 0, BORE, -0.36 + j * 0.12, 10)
      for (let j = 0; j < 14; j++) body.tube('wood', 0.052, 0.012, 0, BORE, -0.28 + j * 0.024, 10)
      for (let j = 0; j < 3; j++) {
        body.tube('brass', 0.087 - j * 0.011, 0.028, 0, BORE, 0.37 + j * 0.066, 10)
        body.tube('ember', 0.069 - j * 0.01, 0.011, 0, BORE, 0.404 + j * 0.066, 10)
      }
      for (const side of [-1, 1]) {
        body.box('brass', 0.028, 0.052, 0.56, 0.082 * side, BORE, 0.58, 0.008, 0, side * 0.052)
        body.box('ember', 0.014, 0.028, 0.48, 0.094 * side, BORE, 0.58, 0.001)
        for (let i = 0; i < 5; i++)
          body.box('wood', 0.018, 0.066, 0.019, 0.081 * side, BORE, 0.46 + i * 0.061, 0.001, 0.36)
        action.add(
          new THREE.OctahedronGeometry(0.15).scale(0.35, 0.15, 1.58),
          'bright',
          side * 0.064,
          BORE,
          L - 0.21,
          0,
          -side * 0.27,
        )
        action.add(
          new THREE.OctahedronGeometry(0.15).scale(0.46, 0.19, 1.26),
          'brass',
          side * 0.09,
          BORE,
          L - 0.21,
          0,
          -side * 0.41,
        )
      }
      action.tube('bright', 0.035, L - 0.24, 0, BORE, L * 0.5, 10)
      for (let i = 0; i < 5; i++) action.tube('brass', 0.044, 0.013, 0, BORE, 0.926 + i * 0.02, 10)
      action.add(new THREE.OctahedronGeometry(0.18).scale(0.49, 0.29, 1.64), 'ember', 0, BORE, L - 0.19)
      mag.add(new THREE.TorusGeometry(0.098, 0.021, 7, 18), 'brass', 0, BORE, 0.25)
      break
    }
    case 'foldbow': {
      grip(body, 'wood', 0, 0.13, 0.12)
      triggerGroup(body, 0.04)
      body.box('wood', 0.092, 0.1, 0.88, 0, 0.085, 0.21, 0.017)
      for (let i = 0; i < 4; i++) body.box('brass', 0.1, 0.112, 0.017, 0, 0.085, 0.064 + i * 0.108, 0.004)
      body.add(new THREE.OctahedronGeometry(0.07).scale(0.72, 0.5, 1.72), 'glow', 0, BORE + 0.072, 0.72)
      body.tube('bright', 0.014, L + 0.16, 0, BORE + 0.075, 0.29, 8)
      for (const side of [-1, 1]) {
        body.box('brass', 0.083, 0.062, 0.28, side * 0.094, BORE, 0.54, 0.008, 0, -side * 0.64)
        body.box('wood', 0.52, 0.045, 0.086, side * 0.371, BORE, 0.4, 0.011, 0, side * 0.37)
        body.box('glow', 0.38, 0.011, 0.035, side * 0.363, BORE + 0.026, 0.397, 0.004, 0, side * 0.37)
        body.add(new THREE.CylinderGeometry(0.052, 0.052, 0.08, 12), 'brass', side * 0.613, BORE, 0.31)
        body.add(new THREE.CylinderGeometry(0.035, 0.035, 0.092, 12), 'wood', side * 0.613, BORE, 0.31)
        body.add(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), 'glow', side * 0.613, BORE, 0.31)
        for (let j = 0; j < 6; j++) {
          body.box(
            'brass',
            0.014,
            0.064,
            0.095,
            side * (0.21 + j * 0.056),
            BORE,
            0.46 - j * 0.022,
            0.001,
            0,
            side * 0.37,
          )
        }
        body.box('brass', 0.017, 0.017, 0.54, side * 0.044, 0.145, 0.286, 0.001)
        action.box('ice', 0.693, 0.009, 0.009, side * 0.306, BORE, 0.16, 0.001, 0, -side * 0.456)
      }
      mag.box('brass', 0.107, 0.11, 0.14, 0, 0.04, 0.32)
      mag.box('glow', 0.11, 0.041, 0.092, 0, 0.04, 0.32)
      break
    }
    case 'glassgun': {
      grip(body, 'polymer', 0, 0.15, 0.13)
      triggerGroup(body, 0.035)
      body.box('metal', 0.147, 0.13, 0.48, 0, 0.092, 0.02, 0.018)
      body.box('wood', 0.112, 0.149, 0.27, 0, 0.06, -0.31, 0.027)
      body.box('dark', 0.12, 0.154, 0.038, 0, 0.06, -0.447, 0.006)
      for (const side of [-1, 1]) {
        body.box('brass', 0.011, 0.052, 0.23, side * 0.057, 0.062, -0.298, 0.004)
        body.box('dark', 0.024, 0.096, 0.34, side * 0.071, 0.099, 0.032, 0.006)
        body.box('brass', 0.01, 0.028, 0.29, side * 0.085, 0.119, 0.052, 0.001)
        for (let j = 0; j < 6; j++)
          body.box('ice', 0.009, 0.033, 0.011, side * 0.088, 0.078, 0.014 + j * 0.03, 0.001, 0.25)
      }
      body.box('dark', 0.056, 0.087, 0.092, 0, 0.164, 0.058, 0.006)
      body.tube('metal', 0.044, 0.265, 0, 0.212, 0.04, 10)
      for (const z of [-0.089, 0.154]) body.tube('brass', 0.056, 0.032, 0, 0.212, z, 10)
      body.tube('ice', 0.04, 0.012, 0, 0.212, -0.108, 10)
      body.tube('ice', 0.038, L * 0.84, 0, BORE, L * 0.58, 6)
      body.add(new THREE.OctahedronGeometry(0.09).scale(0.84, 0.84, 1.52), 'violet', 0, BORE, L)
      for (const z of [0.23, 0.33, 0.79, 0.92]) body.tube('brass', 0.102, 0.036, 0, BORE, z, 8)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        const x = Math.cos(a),
          y = Math.sin(a)
        action.box(i % 2 ? 'bright' : 'dark', 0.052, 0.036, 0.48, x * 0.081, y * 0.081, 0.55, 0.009, 0, 0, a)
        for (const z of [0.376, 0.696])
          action.box('brass', 0.064, 0.042, 0.037, x * 0.081, y * 0.081, z, 0.001, 0, 0, a)
        action.box('ice', 0.007, 0.014, 0.231, x * 0.107, y * 0.107, 0.531, 0.001, 0, 0, a)
      }
      mag.tube('ice', 0.043, 0.18, 0, -0.025, 0.2, 6)
      mag.box('metal', 0.112, 0.063, 0.17, 0, -0.063, 0.17, 0.009)
      break
    }
    case 'harpoon':
    case 'viper':
    case 'shard': {
      const heavy = id === 'harpoon',
        fan = id === 'shard',
        light = heavy ? 'ember' : fan ? 'ice' : 'glow'
      grip(body, 'polymer', 0, 0.17, 0.15)
      triggerGroup(body, 0.03)
      body.box('metal', width, 0.13, L * 0.58, 0, 0.09, L * 0.22, 0.016)
      for (let i = fan ? -1 : 0; i <= (fan ? 1 : 0); i++) {
        const x = i * 0.076
        body.tube('dark', heavy ? 0.067 : 0.034, L * 0.72, x, BORE, L * 0.63, 10)
        body.tube(light, heavy ? 0.04 : 0.023, 0.04, x, BORE, L, 8)
        for (let j = 0; j < (heavy ? 6 : 3); j++)
          body.tube(j % 2 ? 'brass' : light, heavy ? 0.079 : 0.042, 0.024, x, BORE, L * (0.44 + j * 0.085), 10)
      }
      if (heavy) {
        for (const side of [-1, 1]) body.box('bright', 0.028, 0.07, 0.45, side * 0.091, BORE, L - 0.21, 0.008)
        body.add(new THREE.OctahedronGeometry(0.068, 0).scale(0.75, 0.75, 2.3), 'brass', 0, BORE, L)
      }
      action.box('brass', width, 0.04, L * 0.22, 0, 0.17, 0.12, 0.008)
      mag.box('polymer', 0.072, 0.2, 0.13, 0, -0.055, L * 0.26, 0.01)
      mag.box(light, 0.078, 0.11, 0.08, 0, -0.07, L * 0.26, 0.01)
      break
    }
    case 'prism':
    case 'frost': {
      const prism = id === 'prism'
      const glow: Material = prism ? 'violet' : 'ice'
      grip(body, 'polymer', 0.0, 0.17, 0.15)
      body.box('metal', width * 1.2, 0.11, L * 0.55, 0, 0.09, L * 0.27, 0.02)
      triggerGroup(body, 0.03)
      // Twin rails carrying a column of focusing crystals.
      for (const side of [-1, 1]) {
        body.box('bright', 0.03, 0.05, L * 0.8, side * (width * 0.75), 0.12, L * 0.6, 0.008)
        seam(body, glow, 0.15, L * 0.22, L * 0.98, side * (width * 0.75), 0.008, 0.006)
      }
      for (let i = 0; i < 5; i++)
        body.add(new THREE.OctahedronGeometry(0.06 + i * 0.008, 0), glow, 0, 0.15, 0.13 + L * i * 0.19, 0.6, i * 0.5)
      body.tube('dark', 0.05, 0.08, 0, BORE, L - 0.02, 12, 0.035)
      body.tube(glow, 0.03, 0.006, 0, BORE, L + 0.02, 12)
      screws(body, [
        [width * 0.6, 0.09, 0.05],
        [-width * 0.6, 0.09, 0.05],
      ])
      action.box('dark', width * 0.9, 0.05, 0.12, 0, 0.17, 0.08, 0.01)
      mag.box('dark', 0.07, 0.07, 0.09, 0, 0.06, -0.08, 0.012)
      mag.add(new THREE.OctahedronGeometry(0.038, 1), glow, 0, 0.06, -0.13)
      break
    }
    case 'flame': {
      // An iron wolf's head on a brass tank. The fire is already in its throat.
      grip(body, 'wood', 0.0, 0.17, 0.12)
      triggerGroup(body, 0.03)
      body.tube('metal', 0.062, L * 0.5, 0, BORE, L * 0.3, 14)
      for (let i = 0; i < 4; i++) body.tube('brass', 0.07, 0.016, 0, BORE, L * (0.12 + i * 0.12), 14)
      ventedShroud(body, 0.052, L * 0.5, L * 0.74, 4)
      body.tube('ember', 0.038, L * 0.26, 0, BORE, L * 0.62, 10)
      // The head: a broad skull, two ears, and jaws standing open round the flame.
      body.box('dark', 0.15, 0.09, 0.17, 0, BORE + 0.045, L * 0.83, 0.03, 0.1)
      body.box('dark', 0.1, 0.045, 0.17, 0, BORE + 0.06, L * 0.97, 0.02, 0.16)
      body.box('dark', 0.092, 0.03, 0.17, 0, BORE - 0.055, L * 0.93, 0.014, -0.3)
      for (const side of [-1, 1]) {
        body.add(
          new THREE.ConeGeometry(0.026, 0.085, 4),
          'dark',
          side * 0.056,
          BORE + 0.125,
          L * 0.77,
          -0.4,
          0,
          side * -0.2,
        )
        body.add(new THREE.OctahedronGeometry(0.014), 'ember', side * 0.052, BORE + 0.09, L * 0.89)
        for (let i = 0; i < 3; i++) {
          body.add(
            new THREE.ConeGeometry(0.009, 0.036, 4),
            'bright',
            side * 0.04,
            BORE + 0.026,
            L * (0.91 + i * 0.045),
            Math.PI,
          )
          body.add(new THREE.ConeGeometry(0.009, 0.032, 4), 'bright', side * 0.036, BORE - 0.036, L * (0.9 + i * 0.045))
        }
      }
      body.tube('ember', 0.03, 0.02, 0, BORE, L * 0.92, 10)
      body.box('wood', 0.07, 0.1, 0.2, 0, 0.055, -0.13, 0.02)
      action.box('brass', 0.03, 0.03, 0.07, 0.066, 0.13, 0.1, 0.006)
      // The tank hangs below, with a sight glass.
      mag.tube('brass', 0.052, 0.24, 0, -0.03, L * 0.36, 14)
      mag.tube('dark', 0.055, 0.02, 0, -0.03, L * 0.36 - 0.11, 14)
      mag.tube('dark', 0.055, 0.02, 0, -0.03, L * 0.36 + 0.11, 14)
      mag.box('ember', 0.108, 0.016, 0.13, 0, -0.03, L * 0.36, 0.004)
      break
    }
    case 'nailer': {
      // Coffin boards, iron bands and a drum of long nails.
      grip(body, 'wood', 0.0, 0.17, 0.2)
      triggerGroup(body, 0.03)
      body.box('wood', 0.1, 0.12, L * 0.6, 0, 0.09, L * 0.26, 0.012)
      for (const z of [0.02, L * 0.28, L * 0.52]) body.box('dark', 0.108, 0.128, 0.022, 0, 0.09, z, 0.005)
      body.box('dark', 0.05, 0.02, L * 0.5, 0, 0.16, L * 0.27, 0.005)
      // A small cross let into each side.
      for (const side of [-1, 1]) {
        body.box('brass', 0.006, 0.07, 0.014, side * 0.051, 0.09, L * 0.4, 0.002)
        body.box('brass', 0.006, 0.014, 0.046, side * 0.051, 0.103, L * 0.4, 0.002)
      }
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4
        body.tube('metal', 0.017, L * 0.46, Math.cos(a) * 0.027, BORE + Math.sin(a) * 0.027, L * 0.77, 8)
      }
      body.tube('dark', 0.052, 0.04, 0, BORE, L * 0.66, 12)
      body.tube('dark', 0.05, 0.03, 0, BORE, L - 0.03, 12)
      body.box('wood', 0.075, 0.13, 0.24, 0, 0.045, -0.17, 0.02, 0.08)
      screws(body, [
        [0.052, 0.12, 0.08],
        [0.052, 0.055, 0.08],
        [-0.052, 0.12, 0.08],
        [-0.052, 0.055, 0.08],
      ])
      action.box('bright', 0.026, 0.03, 0.1, 0.066, 0.115, 0.14, 0.006)
      mag.add(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 18), 'dark', 0, -0.05, L * 0.3, 0, 0, Math.PI / 2)
      mag.add(new THREE.CylinderGeometry(0.07, 0.07, 0.076, 18), 'metal', 0, -0.05, L * 0.3, 0, 0, Math.PI / 2)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        mag.box('bright', 0.084, 0.012, 0.012, 0, -0.05 + Math.sin(a) * 0.088, L * 0.3 + Math.cos(a) * 0.088, 0.003)
      }
      break
    }
    case 'mortar': {
      // A church bell's bronze cast into a short wide barrel. Something green sits in the pan.
      grip(body, 'wood', 0.0, 0.17, 0.16, 0.076)
      triggerGroup(body, 0.03)
      body.tube('brass', 0.1, L * 0.56, 0, BORE + 0.02, L * 0.66, 18, 0.122)
      body.tube('dark', 0.135, 0.05, 0, BORE + 0.02, L - 0.03, 18)
      body.tube('glow', 0.092, 0.01, 0, BORE + 0.02, L - 0.002, 16)
      for (let i = 0; i < 3; i++) body.tube('dark', 0.112 + i * 0.006, 0.018, 0, BORE + 0.02, L * (0.44 + i * 0.16), 18)
      body.tube('dark', 0.112, 0.12, 0, BORE + 0.02, L * 0.34, 18, 0.1)
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 + 0.5
        body.tube('glow', 0.007, L * 0.3, Math.cos(a) * 0.121, BORE + 0.02 + Math.sin(a) * 0.121, L * 0.7, 6)
      }
      body.box('wood', 0.09, 0.09, 0.3, 0, 0.055, 0.02, 0.02)
      body.box('wood', 0.08, 0.14, 0.2, 0, 0.035, -0.2, 0.025, 0.1)
      body.box('dark', 0.09, 0.16, 0.026, 0, 0.026, -0.31, 0.01, 0.1)
      action.add(new THREE.TorusGeometry(0.05, 0.012, 6, 16), 'dark', 0, 0.19, L * 0.3, 0, Math.PI / 2)
      mag.add(new THREE.IcosahedronGeometry(0.068, 1), 'dark', 0, -0.01, L * 0.42)
      mag.box('glow', 0.05, 0.05, 0.012, 0, -0.01, L * 0.42 + 0.062, 0.004)
      mag.box('dark', 0.1, 0.02, 0.15, 0, 0.055, L * 0.42, 0.006)
      break
    }
    case 'lantern': {
      // A wrecker's lantern on a whale rib. The light inside has a face.
      grip(body, 'wood', 0.0, 0.2, 0.06)
      body.tube('bright', 0.024, L * 0.52, 0, BORE - 0.02, L * 0.26, 9, 0.018)
      for (let i = 0; i < 5; i++) body.tube('brass', 0.03, 0.014, 0, BORE - 0.02, L * (0.06 + i * 0.1), 10)
      const z = L * 0.74
      for (const y of [-0.075, 0.23]) {
        body.add(new THREE.CylinderGeometry(0.1, 0.112, 0.03, 8), 'dark', 0, BORE + y, z)
        body.add(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 8), 'brass', 0, BORE + y + (y > 0 ? -0.02 : 0.02), z)
      }
      body.add(new THREE.ConeGeometry(0.1, 0.09, 8), 'dark', 0, BORE + 0.29, z)
      body.add(new THREE.TorusGeometry(0.036, 0.009, 6, 14), 'brass', 0, BORE + 0.36, z)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8
        body.add(
          new THREE.CylinderGeometry(0.008, 0.008, 0.29, 6),
          i % 2 ? 'dark' : 'brass',
          Math.cos(a) * 0.1,
          BORE + 0.078,
          z + Math.sin(a) * 0.1,
        )
      }
      // The flame is the part that moves with the shot.
      action.add(new THREE.OctahedronGeometry(0.06, 2).scale(1, 1.5, 1), 'ice', 0, BORE + 0.075, z)
      action.add(new THREE.ConeGeometry(0.034, 0.11, 8), 'ice', 0, BORE + 0.175, z)
      for (const side of [-1, 1])
        action.add(new THREE.OctahedronGeometry(0.013), 'dark', side * 0.024, BORE + 0.095, z + 0.056)
      mag.tube('brass', 0.04, 0.07, 0, BORE - 0.02, -0.06, 12)
      mag.tube('ice', 0.028, 0.012, 0, BORE - 0.02, -0.1, 10)
      break
    }
    case 'censer': {
      // Only the handle: the chain and the globe hang from its ring and are drawn by the shelf.
      grip(body, 'wood', 0.02, 0.03, 0)
      body.tube('wood', 0.027, L * 0.94, 0, BORE - 0.05, L * 0.36, 10, 0.023)
      for (let i = 0; i < 6; i++) body.tube('dark', 0.031, 0.012, 0, BORE - 0.05, L * (0.02 + i * 0.13), 10)
      body.tube('brass', 0.038, 0.05, 0, BORE - 0.05, L * 0.86, 12, 0.03)
      body.tube('brass', 0.034, 0.04, 0, BORE - 0.05, -L * 0.1, 12)
      body.add(new THREE.TorusGeometry(0.03, 0.009, 6, 14), 'brass', 0, BORE - 0.05, L * 0.95)
      mag.add(new THREE.OctahedronGeometry(0.02), 'ember', 0, BORE - 0.05, -L * 0.15)
      break
    }
  }
  // A glowing status light on top, as on every Meridian gun (the pistol carries it on its sights).
  if (!isFieldWeapon(id) && !isTrialManual(id) && !['pistol', 'lantern', 'censer', 'mortar', 'foldbow', 'glassgun', 'sunspike'].includes(id))
    body.box('glow', 0.03, 0.012, 0.05, 0, 0.17, L * 0.18, 0.004)
  const model = new WeaponGroup()
  model.name = id
  const crossSection = id === 'pistol' ? 0.73 : 0.87
  model.scale.set(crossSection, crossSection, 1)
  const actionGroup = action.bake('action')
  const magazine = mag.bake('magazine')
  const frame = body.bake('frame')
  model.add(frame, actionGroup, magazine)
  if (id === 'rifle') model.add(factoryScope.bake('factory-scope'))
  return { model, action: actionGroup as THREE.Object3D, magazine: magazine as THREE.Object3D }
}

/**
 * Fitted parts, shown on the gun only when the matching mod is mounted. They
 * sit in the same places as the old sockets, so muzzle flashes and hands line up.
 */
export function modPart(
  kind: 'crown' | 'needle' | 'sight' | 'barrel' | 'muzzle' | 'magazine',
  length: number,
  small: boolean,
) {
  const kit = new Kit()
  const L = length
  if (kind === 'muzzle' || kind === 'crown' || kind === 'needle') {
    // The exposed spigot disappears into the barrel as the collar tightens.
    kit.tube('dark', .014, THREAD_LENGTH + .002, 0, BORE, L - THREAD_LENGTH / 2 + .001, 16)
    for (let i = 0; i < 5; i++)
      kit.tube('brass', .016, .003, 0, BORE, L - THREAD_LENGTH + .004 + .0065 * i, 16)
  }
  switch (kind) {
    case 'sight': {
      // A holographic sight: mount, open frame, glowing reticle and a brass windage knob.
      const z = L * 0.25
      const s = small ? 0.8 : 1
      kit.box('dark', 0.07 * s, 0.03, 0.1 * s, 0, 0.17, z, 0.006)
      for (const side of [-1, 1]) {
        kit.box('metal', .012, small ? .075 : .092, .11 * s, side * .045 * s, small ? .219 : .225, z, .004)
        kit.box('dark', .012, .013, .086 * s, side * .039 * s, .186, z, .003)
        kit.box('glow', .003, .004, .028 * s, side * (.045 * s + .006), .239, z + .018 * s, .001)
        kit.add(cylinder(.012, .012, .009, 12).rotateY(Math.PI / 2), 'brass', side * (.045 * s + .009), .215, z - .012)
        kit.box('dark', .002, .004, .015, side * (.045 * s + .014), .215, z - .012, .0005, .52)
      }
      kit.box('metal', 0.1 * s, 0.014, 0.11 * s, 0, 0.268 * (small ? 0.96 : 1), z, 0.005)
      kit.box('glow', 0.07 * s, 0.05 * s, 0.003, 0, 0.225, z + 0.03, 0.001)
      kit.box('ember', 0.008, 0.008, 0.004, 0, 0.225, z + 0.028, 0.001)
      break
    }
    case 'barrel': {
      // A heavy fluted barrel with brass bands.
      ventedShroud(kit, 0.05, L * 0.58, L * 0.98, 6)
      for (const z of [L * 0.6, L * 0.78, L * 0.96]) kit.tube('brass', 0.054, 0.016, 0, BORE, z, 16)
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        kit.box('dark', 0.008, 0.008, L * 0.34, Math.cos(a) * 0.05, BORE + Math.sin(a) * 0.05, L * 0.78, 0.003)
      }
      break
    }
    case 'crown': {
      kit.tube('dark', 0.041, 0.154, 0, BORE, L + 0.077, 20, 0.062)
      for (const z of [0.018, 0.11]) kit.tube('brass', 0.059, 0.016, 0, BORE, L + z, 20)
      for (let n = 0; n < 8; n++) {
        const a = (n * Math.PI) / 4
        const reach = n % 2 ? 0.078 : 0.106
        kit.box(
          'brass',
          0.022,
          0.024,
          reach,
          0.062 * Math.cos(a),
          BORE + 0.062 * Math.sin(a),
          L + 0.158,
          0.005,
          0,
          0,
          a,
        )
        kit.box(
          'ember',
          0.008,
          0.012,
          reach * 0.58,
          0.074 * Math.cos(a),
          BORE + 0.074 * Math.sin(a),
          L + 0.158,
          0.002,
          0,
          0,
          a,
        )
      }
      kit.tube('glow', 0.044, 0.007, 0, BORE, L + 0.154, 18)
      kit.tube('dark', 0.033, 0.01, 0, BORE, L + 0.157, 18)
      break
    }
    case 'needle': {
      kit.tube('metal', 0.054, 0.2, 0, BORE, L + 0.1, 16, 0.029)
      for (let n = 0; n < 5; n++)
        kit.tube(n === 3 ? 'glow' : 'dark', 0.057 - n * 0.004, 0.016, 0, BORE, L + 0.022 + n * 0.036, 16)
      kit.tube('brass', 0.035, 0.018, 0, BORE, L + 0.198, 18)
      kit.tube('dark', 0.026, 0.012, 0, BORE, L + 0.206, 18)
      break
    }
    case 'muzzle': {
      // Echo suppressor. One offset inlay marks rotation even in silhouette.
      const r = small ? .039 : .048
      kit.tube('dark', r, .173, 0, BORE, L + .1095, 24)
      kit.tube('metal', r * .78, .032, 0, BORE, L + .016, 20, r * 1.05)
      kit.tube('brass', r * 1.06, .009, 0, BORE, L + .032, 24)
      for (const z of [.054, .069, .084]) kit.tube('metal', r * 1.045, .008, 0, BORE, L + z, 24)
      for (let n = 0; n < 12; n++) {
        const a = n * Math.PI / 6
        kit.box(n === 0 ? 'brass' : 'metal', .006, .009, .079,
          r * Math.cos(a), BORE + r * Math.sin(a), L + .137, .002, 0, 0, a)
      }
      kit.box('glow', .007, .01, .037, -r, BORE, L + .152, .002)
      kit.tube('brass', r * 1.01, .006, 0, BORE, L + .187, 24)
      kit.tube('metal', r, .02, 0, BORE, L + .202, 24, r * .84)
      kit.tube('glow', r * .58, .004, 0, BORE, L + .212, 20)
      kit.tube('dark', r * .46, .005, 0, BORE, L + .213, 20)
      break
    }
    case 'magazine': {
      // An extended magazine seated in the well, with a window onto the rounds.
      const rake = small ? 0.22 : 0.08
      const top = small ? -0.02 : 0.03
      const length = small ? 0.27 : 0.25
      const z = small ? -0.005 : 0.185
      const at = (along: number): [number, number] => [top - along * Math.cos(rake), z - along * Math.sin(rake)]
      const [cy, cz] = at(length / 2)
      kit.box('dark', small ? 0.062 : 0.07, length, small ? 0.078 : 0.1, 0, cy, cz, 0.008, rake)
      const [by, bz] = at(length)
      kit.box('brass', small ? 0.074 : 0.084, 0.024, small ? 0.098 : 0.12, 0, by, bz, 0.006, rake)
      const [wy, wz] = at(length * 0.6)
      for (const side of [-1, 1]) {
        const face = side * (small ? .032 : .036)
        kit.box('glow', .004, length * .42, .014, face, wy, wz, .002, rake)
        for (let n = 0; n < 5; n++) {
          const [y, z] = at(length * (.42 + .083 * n))
          kit.box('dark', .008, .005, .029, face, y, z, .001, rake)
        }
        const [y, z] = at(length * .91)
        kit.box('dark', .009, .014, small ? .068 : .084, face, y, z, .002, rake)
      }
      break
    }
  }
  return kit.bake('part-' + kind)
}

/** One prototype per distinct rail and finish. Swapping the part replaces
 * the geometry at the socket, so hidden alternatives cost no draw calls. */
const railPrototypes = new Map<string, THREE.Group>()
export function railModel(slot: 'sight' | 'barrel' | 'magazine', length: number, small: boolean, model?: ModelId) {
  const size = slot === 'magazine' ? 0 : length
  const key = [slot, size, small, model].join(':')
  let part = railPrototypes.get(key)
  if (!part) {
    part = model ? buildRail(model, length, small) : modPart(slot, length, small)
    railPrototypes.set(key, part)
  }
  return part.clone()
}

function buildRail(id: ModelId, length: number, small: boolean) {
  const kit = new Kit()
  const { maker, slot } = MODEL[id]
  const enamel = id === 'svale-echo' ? 'violet' : id === 'mork-reef' ? 'garnet' : id === 'lind-swell' ? 'glow'
    : maker === 'Svale' ? 'glow' : maker === 'Lind' ? 'ice' : 'ember'
  if (slot === 'sight') {
    const z = length * .25
    const s = small ? .76 : 1
    kit.box('dark', .082 * s, .034, .13 * s, 0, .17, z, .006)
    for (const sign of [-1, 1]) {
      kit.box('brass', .008, .016, .082 * s, sign * .04 * s, .17, z, .003)
      kit.add(cylinder(.011, .011, .006, 10), 'metal', sign * .046 * s, .17, z, 0, Math.PI / 2)
    }
    if (id === 'lind-swell') {
      // Low eyepiece, steep wave-shaped hood and a larger front lens.
      const y = .178 + .046 * s
      kit.tube('metal',.039*s,.142*s,0,y,z,16,.061*s)
      for (const sign of [-1,1]) {
        const r = (sign < 0 ? .045 : .066) * s
        kit.tube('brass',r,.018*s,0,y,z+sign*.063*s,16)
        kit.tube('dark',r*1.04,.024*s,0,y,z+sign*.08*s,16)
        kit.tube(enamel,r*.86,.011*s,0,y,z+sign*.093*s,16)
        kit.tube('metal',r*.68,.003*s,0,y,z+sign*.099*s,16)
        kit.tube(enamel,r*.3,.004*s,0,y,z+sign*.102*s,12)
        kit.add(cylinder(.028*s,.028*s,.017*s,14),'dark',sign*.05*s,y,z,0,Math.PI/2)
        kit.add(cylinder(.021*s,.021*s,.011*s,14),enamel,sign*.057*s,y,z,0,Math.PI/2)
        kit.add(cylinder(.013*s,.013*s,.009*s,8),'brass',sign*.061*s,y,z,0,Math.PI/2)
      }
      kit.tube(enamel,.055*s,.007*s,0,y,z+.016*s,16)
    } else if (id === 'lind-prism') {
      const y = .18 + .04 * s
      kit.tube('metal', .056*s, .115*s, 0,y,z,6)
      for (const side of [-1,1]) {
        kit.tube('brass', .052*s, .012*s, 0,y,z+side*.059*s,6)
        kit.tube('dark', .044*s, .014*s, 0,y,z+side*.064*s,6)
        kit.tube(enamel, .034*s, .01*s, 0,y,z+side*.071*s,6)
        kit.box('brass', .007, .063*s, .125*s, side*.041*s,y,z,.002)
      }
    } else if (id === 'svale-dot') {
      // Open top with a single floating bead.
      for (const sign of [-1, 1])
        kit.box('metal', .01, .056*s, .045*s, sign*.035*s, .185+.023*s, z, .004, .28)
      kit.box(enamel,.059*s,.004,.004,0,.197,z,.001)
      kit.tube(enamel,.006,.008,0,.215,z,10)
    } else {
      const long = id === 'lind-scope'
      const radius = (long ? .036 : id === 'mork-eclipse' ? .062 : .052) * s
      const half = (long ? .125 : id === 'mork-eclipse' ? .065 : .048) * s
      const y = .18 + radius
      kit.tube('metal',radius,half*2,0,y,z,20)
      for (const sign of [-1, 1]) {
        kit.tube('dark', radius * 1.15,.036*s,0,y,z+sign*half,20)
        kit.tube('brass',radius*1.17,.009*s,0,y,z+sign*(half-.009*s),20)
        kit.tube(enamel,radius*.92,.004,0,y,z+sign*(half+.019*s),20)
        kit.tube('metal',radius*.75,.003,0,y,z+sign*(half+.022*s),20)
        if (id === 'mork-eclipse') {
          kit.tube(enamel,radius*.58,.004,0,y,z+sign*(half+.025*s),20)
          kit.tube('dark',radius*.5,.004,.006*s,y+.003*s,z+sign*(half+.028*s),20)
        } else kit.tube(enamel,radius*.15,.004,0,y,z+sign*(half+.025*s),10)
      }
      kit.add(cylinder(.018,.018,.036,12),'dark',0,y+radius,z,Math.PI/2)
      kit.add(cylinder(.019,.019,.005,12),enamel,0,y+radius+.012,z,Math.PI/2)
    }
  } else if (slot === 'barrel') {
    // All sleeves terminate at the original bore, including on the shortest pistol.
    const short = id === 'svale-short'
    const bull = id === 'mork-bull'
    const r = bull ? .061 : id === 'mork-breaker' ? .064 : id === 'svale-whistle' ? .042 : id === 'svale-echo' ? .062 : .05
    const start = length * (short ? .71 : .56)
    const span = length * .985 - start
    kit.tube('metal',r,span,0,BORE,start+span/2,18)
    for (const t of [.09,.91]) kit.tube('brass',r+.005,span*.13,0,BORE,start+t*span,18)
    for (const t of [.19,.81]) kit.tube(enamel,r+.002,span*.032,0,BORE,start+t*span,18)
    if (id === 'svale-echo') {
      // Three sets of opposed baffles and slanted violet exhaust slots.
      for (const t of [.29,.50,.71]) {
        const z = start + t * span
        kit.tube('dark',r+.006,span*.166,0,BORE,z,12)
        kit.tube('metal',r+.008,span*.048,0,BORE,z+span*.064,12)
        for (const side of [-1,1]) {
          kit.box('metal',.034,.079,span*.145,side*r,BORE,z,.006,.29)
          kit.box('dark',.005,.059,span*.105,side*(r+.017),BORE,z,.001,.29)
          kit.box(enamel,.005,.046,span*.051,side*(r+.02),BORE,z,.001,.29)
        }
        kit.box(enamel,.021,.005,span*.105,0,BORE+r+.006,z,.001)
      }
    } else if (id === 'mork-breaker') {
      for (const side of [-1,1]) for (const t of [.36,.65]) {
        kit.box('metal',.035,.089,span*.22,side*r,BORE,start+t*span,.006)
        kit.box('dark',.01,.048,span*.14,side*(r+.017),BORE,start+t*span,.002)
      }
    } else if (id === 'svale-whistle') {
      for (const side of [-1,1]) for (let i=0;i<4;i++) {
        const t = .31+i*.13
        kit.add(cylinder(.009,.009,.012,8),'dark',side*r,BORE+.013,start+t*span,0,Math.PI/2)
      }
    } else if (bull) {
      for (const t of [.34,.5,.66]) kit.tube('dark',r+.004,span*.10,0,BORE,start+t*span,18)
    } else if (short) {
      for (const sign of [-1,1]) for (const t of [.3,.5,.7])
        kit.box('dark',.005,.03,span*.11,sign*r,BORE,start+t*span,.002,-.16)
    } else {
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4
        kit.box('dark',.006,.012,span*.5,r*Math.cos(a),BORE+r*Math.sin(a),start+span*.5,.002,0,0,a)
      }
    }
  } else {
    const rake = small ? .22 : .08
    const top = small ? -.02 : .03
    const drum = id === 'mork-drum'
    const fast = id === 'svale-spring'
    const len = (small ? .27 : .25) * (drum ? .83 : fast ? .91 : 1.08)
    const at = (t: number): [number, number] =>
      [top-t*len*Math.cos(rake),(small ? -.005 : .185)-t*len*Math.sin(rake)]
    if (id !== 'mork-reef') kit.box('dark', .07,len,small ? .082 : .102,0,...at(.5),.008,rake)
    if (id === 'mork-reef') {
      // One curved feed with inset ruby slats. Draw the side profile once
      // and use the same bend for the spine, ferrule and enamel.
      const radius = .39
      const segment = (from: number, to: number, halfWidth: number, depth: number, material: Material) => {
        const outline = new THREE.Shape()
        for (let i=0;i<18;i++) {
          const angle = len / radius * (from + (to-from)*Math.min(i,17-i)/8) - rake
          const r = radius + (i < 9 ? halfWidth : -halfWidth)
          const x = r*Math.cos(angle) - radius*Math.cos(rake)
          const y = -r*Math.sin(angle) - radius*Math.sin(rake)
          if (i===0) outline.moveTo(x,y)
          else outline.lineTo(x,y)
        }
        outline.closePath()
        kit.add(plate(outline,depth),material,0,top,small ? -.005 : .185,0,Math.PI/2)
      }
      segment(0,1.08,small ? .039 : .05,.082,'dark')
      segment(.28,.92,.035,.086,'metal')
      for (const t of [.34,.50,.66,.82]) segment(t,t+.066,.026,.092,enamel)
      segment(.93,1.04,.055,.1,'brass')
      segment(1.035,1.085,.054,.099,enamel)
    } else if (id === 'svale-twin') {
      for (const side of [-1,1]) {
        kit.box('metal',.043,len*.72,.094,side*.032,...at(.65),.006,rake)
        kit.box(enamel,.045,.02,.10,side*.032,...at(.98),.003,rake)
        kit.box('brass',.006,len*.35,.016,side*.055,...at(.66),.002,rake)
      }
      kit.box('dark',.119,.028,.108,0,...at(.46),.004,rake)
    } else if (id === 'lind-vault') {
      kit.box('metal',.08,len*.56,.129,0,...at(.75),.012,rake)
      kit.box(enamel,.086,.029,.135,0,...at(.99),.003,rake)
      const [y,z] = at(.74)
      for (const side of [-1,1]){
        kit.add(cylinder(.04,.04,.008,10),'brass',side*.042,y,z,0,Math.PI/2)
        kit.add(cylinder(.027,.027,.009,6),enamel,side*.047,y,z,0,Math.PI/2)
      }
    } else if (drum) {
      const [y,z] = at(1)
      const r = small ? .084 : .101
      kit.add(cylinder(r,r,.124,20),'metal',0,y,z,0,Math.PI/2)
      for (const sign of [-1,1]) {
        const plate = (t:number, size:number, material:Material) =>
          kit.add(cylinder(r*size,r*size,.008,20),material,sign*t,y,z,0,Math.PI/2)
        plate(.063,.96,'dark')
        plate(.068,.84,'brass')
        plate(.073,.76,'metal')
        plate(.078,.42,enamel)
        plate(.083,.31,'dark')
        for (let i=0;i<8;i++) {
          const a=i*Math.PI/4
          kit.add(cylinder(.007,.007,.006,8),'dark',sign*.078,y+r*.6*Math.sin(a),z+r*.6*Math.cos(a),0,Math.PI/2)
        }
      }
    } else {
      kit.box('metal',.084,.034,.115,0,...at(1),.006,rake)
      kit.box(enamel,.087,.009,.118,0,...at(1),.002,rake)
      for (const side of [-1,1]) {
        if (fast) {
          kit.box('dark',.012,.05,.034,side*.032,...at(1.11),.004,rake)
          kit.box(enamel,.005,.028,.012,side*.038,...at(1.11),.002,rake)
        } else {
          kit.box('metal',.006,.145,.036,side*.036,...at(.62),.003,rake)
          for (const t of [.5,.61,.72,.83]) kit.box(enamel,.004,.012,.02,side*.04,...at(t),.002,rake)
        }
      }
    }
  }
  return kit.bake('part-' + id)
}
