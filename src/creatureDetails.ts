import * as THREE from 'three'
import type { Breed } from './bestiary.ts'

// Bind coordinates in body heights. X points forward, Z to the wearer's right.
// The fourth lane of _PART is reserved in the original GLBs. RGB444 and a
// finish fit there, so all detail can share the body, depth and fracture passes.
const bone = 0x1edb, ebony = 0x1323, gilt = 0x2fb5, bronze = 0x2954, gem = 0x3f23
type Point = [x: number, y: number, z: number]
type Knot = [...Point, radius: number]
type Fragment = { c: number[]; b: number; l: number }
const sides = [-1, 1] as const
const tau = Math.PI * 2
/** Compiled once as each rig loads. No independent scene objects or per-frame updates. */
class Detail {
  readonly positions: number[] = []
  readonly joints: number[] = []
  readonly weights: number[] = []
  readonly parts: number[] = []
  readonly triangles: number[] = []
  readonly far: boolean
  readonly fragments: Fragment[]
  constructor(fragments: Fragment[], far: boolean) {
    this.far = far
    this.fragments = fragments
  }

  // Match a fracture cell once per piece. A horn must leave with the skull,
  // even where its tip extends past the shoulder or into another limb.
  private bind(joint: number, [x, y, z]: number[]) {
    const limb = joint === 5 ? 1 : joint >= 11 && joint <= 15 ? 3 : joint >= 6 && joint <= 10 ? 2 : 0
    let best = Infinity, part = 0
    for (let i = 0; i < this.fragments.length; i++) {
      const { b, l, c } = this.fragments[i]
      if (l !== limb) continue
      const d = (c[0]-x)**2 + (c[1]-y)**2 + (c[2]-z)**2 + (b === joint ? 0 : .01)
      if (d < best) { best = d; part = i }
    }
    const along = limb === 1 ? .75 : limb ? (joint % 5 === 2 ? .14 : .7) : .83
    return [limb, part, Math.round(65535 * along)]
  }

  private vertex(x: number, y: number, z: number, tone: number, joint: number, part: number[]) {
    this.positions.push(x,y,z)
    this.joints.push(joint, 0, 0, 0)
    this.weights.push(255, 0, 0, 0)
    this.parts.push(part[0], part[1], part[2], tone)
  }

  private bridge(start: number, count: number) {
    for (let i = 0; i < count; i++) {
      const a = start + i, b = start + (i+1) % count
      this.triangles.push(a,b,a+count, b,b+count,a+count)
    }
  }

  /** Parallel transport keeps a coiling horn from twisting at vertical tangents. */
  tube(joint: number, tone: number, knots: Knot[], facets = 7) {
    const count = this.far ? Math.max(3, facets >> 1) : facets
    const part = this.bind(joint, knots[0])
    const u = new THREE.Vector3(), v = new THREE.Vector3(), t = new THREE.Vector3()
    const first = this.positions.length / 3
    for (let i = 0; i < knots.length; i++) {
      const [x,y,z,r] = knots[i], a = knots[Math.max(0,i-1)], b = knots[Math.min(knots.length-1,i+1)]
      t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
      if (!i) u.set(Math.abs(t.x) > .85 ? 0 : 1, Math.abs(t.x) > .85 ? 1 : 0, 0)
      v.crossVectors(t,u).normalize()
      u.crossVectors(v,t)
      for (let k = 0; k < count; k++) {
        const c = Math.cos(k*tau/count)*r, s = Math.sin(k*tau/count)*r
        this.vertex(x+u.x*c+v.x*s, y+u.y*c+v.y*s, z+u.z*c+v.z*s, tone, joint, part)
      }
      if (i) this.bridge(first + (i-1)*count, count)
    }
    const last = first + (knots.length-1)*count
    for (let i = 1; i < count-1; i++) this.triangles.push(first,first+i+1,first+i,last,last+i,last+i+1)
  }

  spike(joint: number, tone: number, base: Point, tip: Point, radius: number) {
    const middle = base.map((n,i) => n*.68+tip[i]*.32) as Point
    this.tube(joint, tone, [[...base,radius*.7], [...middle,radius], [...tip,.0007]], 5)
  }

  /** Merge with the existing packed attributes, retaining their precisions. */
  attach(g: THREE.BufferGeometry) {
    const n = this.positions.length / 3, start = g.getAttribute('position').count
    const add = new THREE.BufferGeometry()
    add.setAttribute('position', new THREE.Float32BufferAttribute(this.positions,3))
    add.setIndex(this.triangles)
    add.computeVertexNormals()
    const normals = add.getAttribute('normal').array
    const packed = {
      position: new Float32Array(this.positions),
      normal: Int8Array.from(normals, (v) => Math.round(v*127)),
      uv: new Uint16Array(n*2),
      aWeight: new Uint8Array(this.weights),
      aJoint: new Uint8Array(this.joints),
      aPart: new Uint16Array(this.parts),
    }
    for (const [key, extra] of Object.entries(packed)) {
      const old = g.getAttribute(key)
      const merged = new (extra.constructor as THREE.TypedArrayConstructor)((start+n)*old.itemSize)
      if (old instanceof THREE.InterleavedBufferAttribute) {
        const { array, stride } = old.data
        for (let i=0, j=0; i<start; i++)
          for (let k=0; k<old.itemSize; k++) merged[j++] = array[i*stride+old.offset+k]
      } else merged.set(old.array)
      merged.set(extra,start*old.itemSize)
      g.setAttribute(key, new THREE.BufferAttribute(merged,old.itemSize,old.normalized))
    }
    const base = g.getIndex()!
    const index = new Uint16Array(base.count+this.triangles.length)
    index.set(base.array)
    for (let i=0; i<this.triangles.length; i++) index[base.count+i]=start+this.triangles[i]
    g.setIndex(new THREE.BufferAttribute(index,1))
  }
}

// Two thorn switches bound around the original cloth hood. The ivory mask
// stays visible through the weave, even looking down from the field camera.
function penitent(d: Detail) {
  const segments = d.far ? 12 : 28
  for (const sign of sides) {
    const vine: Knot[] = []
    for (let k=0;k<=segments;k++) {
      const t = tau*k/segments
      const braid = Math.sin(t*5)*sign
      const x = .008+(.069+.003*braid)*Math.cos(t)
      const y = .952+.008*braid+.012*Math.sin(t)
      const z = (.054+.003*braid)*Math.sin(t)
      vine.push([x,y,z,.005])
      if (k%4 === 1 && k<segments)
        d.spike(5,bone,[x,y,z],[x+.024*Math.cos(t),y+.025+sign*.012,z+.025*Math.sin(t)],.006)
    }
    d.tube(5,sign>0 ? bronze : ebony,vine,6)
    d.tube(3,gilt,[[.036,.819,.063*sign,.005],[.069,.779,.053*sign,.004],
      [.085,.735,.036*sign,.004],[.095,.7,0,.005]],6)
    d.tube(3,bone,[[.095,.705,0,.005],[.1,.679,.02*sign,.004],[.097,.654,0,.004]],6)
  }
  d.spike(3,gem,[.099,.692,0],[.104,.666,0],.011)
}

export function fitDetails(breed: Breed, geometry: THREE.BufferGeometry, fragments: Fragment[], far: boolean) {
  if (breed !== 'veil') return
  const d = new Detail(fragments,far)
  penitent(d)
  d.attach(geometry)
}
