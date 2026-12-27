import * as THREE from 'three'
import type { Breed } from './bestiary.ts'

// Bind coordinates in body heights. X points forward, Z to the wearer's right.
// The fourth lane of _PART is reserved in the original GLBs. RGB444 and a
// finish fit there, so all detail can share the body, depth and fracture passes.
const bone = 0x1edb, ivory = 0x1fff, horn = 0x1644, ebony = 0x1323
const gilt = 0x2fb5, bronze = 0x2954, steel = 0x28ad, obsidian = 0x2435
const flame = 0x3f62, eye = 0x3fee, gem = 0x3f23, rune = 0x35ef, amethyst = 0x3f8f
const wine = 0x4724, red = 0x4b23, indigo = 0x4325
const ice = 0x58bd
type Point = [x: number, y: number, z: number]
type Knot = [...Point, radius: number]
type Fragment = { c: number[]; b: number; l: number }
const sides = [-1, 1] as const
const tau = Math.PI * 2
const detailBreeds = ['vampire', 'goatman', 'devil', 'ashguard', 'rimejaw', 'frostseer', 'veil', 'cantor'] as const
export type DetailBreed = (typeof detailBreeds)[number]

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

  private vertex(x: number, y: number, z: number, tone: number, joint: number, part: number[], second = 0, mix = 0) {
    this.positions.push(x,y,z)
    this.joints.push(joint, second, 0, 0)
    const w = Math.round(255 * mix)
    this.weights.push(255-w, w, 0, 0)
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

  /** Shells of elliptical rings from low to high. */
  shell(joint: number, tone: number, z: number, rows: [x:number,y:number,depth:number,width:number][]) {
    const count = this.far ? 7 : 14, part = this.bind(joint, [rows[0][0],rows[0][1],z])
    for (let i = 0; i < rows.length; i++) {
      const [x,y,d,w] = rows[i]
      for (let k = 0; k < count; k++) {
        const a = k*tau/count
        this.vertex(x+d*Math.cos(a),y,z-w*Math.sin(a),tone,joint,part)
      }
      if (i) this.bridge(this.positions.length/3 - 2*count,count)
    }
  }

  /** A fluted mantle with a scalloped edge. The hem follows the loose cloth
   * joint, the shoulder follows the chest, with a continuous blend between. */
  mantle(tone: number, hem: number, width: number, trim: number) {
    const part = this.bind(3, [-.1,.76,0])
    const columns = this.far ? 12 : 32
    const layers = [0,.15,.6,.965,1]
    const first = this.positions.length/3
    for (let i = 0; i < layers.length; i++) {
      const f = layers[i]
      for (let k = 0; k <= columns; k++) {
        const a = k / columns * 2 - 1
        const wave = Math.cos(a * Math.PI * 6)
        const x = -.13 - f*.115 + a*a*(.19-.11*f) + wave*(.009+.013*f)
        const y = .836 - f*(.836-hem) + .043*f*a*a + .012*f*wave
        const z = Math.sin(a*1.35) * (.16 + (width-.16)*f)
        this.vertex(x,y,z,i===4 ? trim : tone,3,part,24,Math.min(1,f*1.45))
        if (!k || !i) continue
        const p = first+i*(columns+1)+k, q=p-columns-1
        this.triangles.push(q-1,p,q,p,q-1,p-1)
      }
    }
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

// A crimson court coat opening into swept, finger-like vanes. Pale cheeks
// frame two lines of red light and the ivory teeth below the lower lip.
function vampire(d: Detail) {
  d.mantle(wine,.18,.29,red)
  d.shell(5,ebony,0,[[.016,.9,.084,.069],[-.016,.967,.094,.084],[-.028,1.008,.072,.062],[-.076,1.027,.007,.01]])
  d.spike(5,gem,[.105,.971,0],[.062,1.036,0],.017)
  d.shell(5,ivory,0,[[.09,.86,.021,.022],[.084,.906,.052,.054],[.06,.955,.058,.068],[.03,.984,.01,.01]])
  d.shell(3,red,0,[[0,.735,.111,.117],[-.015,.818,.135,.182],[-.041,.844,.129,.19]])
  for (const s of sides) {
    d.tube(5,gilt,[[.113,.961,0,.005],[.069,.979,.068*s,.008],[-.027,.996,.087*s,.003]])
    d.spike(5,gem,[.14,.931,.009*s],[.117,.949,.058*s],.012)
    d.spike(5,ivory,[.127,.895,.024*s],[.14,.842,.027*s],.01)
    d.spike(5,ebony,[.02,.92,.058*s],[-.05,1.055,.128*s],.032)
    d.tube(3,wine,[[.013,.775,.124*s,.074],[-.045,.834,.177*s,.047],[-.124,.935,.262*s,.019],[-.15,.975,.31*s,.001]])
    d.tube(3,gilt,[[.106,.788,0,.006],[.085,.823,.096*s,.008],[-.004,.86,.179*s,.007],[-.133,.963,.3*s,.001]])
    if (!d.far) for (let i=0; i<3; i++)
      d.spike(3,red,[-.045,.836,.16*s],[-.16-.046*i,.89-.064*i,(.26+i*.012)*s],.029)
  }
  d.spike(3,gem,[.124,.809,0],[.135,.725,0],.024)
}

function goatman(d: Detail) {
  d.shell(5,bone,0,[[.126,.795,.025,.038],[.105,.87,.084,.066],[.055,.927,.106,.094],[.009,.99,.04,.05]])
  for (const s of sides) {
    const coil: Knot[] = []
    const turns = d.far ? 10 : 24
    for (let i=0; i<=turns; i++) {
      const t = i/turns, a = t*5.56
      const x = .013 - (.153-.061*t)*Math.sin(a), y = .957 + .112*Math.cos(a)-.085*(1-t)**5
      const z = s*(.067+.208*t)
      const r = .001+(.053+.01*Math.cos(a*11))*(1-t*t)
      coil.push([x,y,z,r])
      if (!d.far && [4,10,16].includes(i)) {
        const [px,py,pz] = coil[i-1]
        d.tube(5,gilt,[[px,py,pz,r+.004],[x,y,z,r+.003]])
      }
    }
    d.tube(5,horn,coil,9)
    d.spike(5,flame,[.176,.899,.018*s],[.136,.915,.064*s],.011)
    d.spike(5,ebony,[.12,.813,.023*s],[.087,.686,.015*s],.032)
    d.spike(s<0?7:12,bronze,[-.056,.76,.14*s],[-.13,.887,.234*s],.052)
    if (!d.far) for(let k=0;k<4;k++)
      d.spike(3,horn,[-.115,.755,.062*s],[-.183,.776-.034*k,(.084+.018*k)*s],.027)
  }
}

function devil(d: Detail) {
  // Forked crest and two pairs of swept basalt pinions, rooted on the back.
  for (const s of sides) {
    d.tube(5,obsidian,[[.063,.939,.04*s,.042],[.03,1.011,.092*s,.038],[-.06,1.058,.132*s,.024],[-.101,1.14,.123*s,.002]])
    d.tube(5,flame,[[.101,.932,.05*s,.007],[.062,1.014,.102*s,.007],[-.043,1.073,.143*s,.004],[-.101,1.14,.123*s,.001]])
    d.spike(5,flame,[.134,.941,.042*s],[.045,.965,.078*s],.013)
    for (let i=0;i<4;i++) {
      const z = (.368-.049*i)*s, y = 1.058-.129*i
      d.tube(3,obsidian,[[-.064,.766,.071*s,.049],[-.114,.866-.052*i,.19*s,.052],[-.2,y-.019,z*.89,.024],[-.28,y,z,.001]])
      d.tube(3,i===0?flame:bronze,[[-.053,.791,.115*s,.008],[-.073,.87-.052*i,.209*s,.011],[-.28,y,z,.001]])
    }
    d.spike(5,bone,[.204,.897,.039*s],[.209,.85,.042*s],.01)
    d.tube(26,gem,[[-.327,.243,0,.021],[-.39,.19,.023*s,.019],[-.454,.194,.061*s,.001]])
  }
  d.spike(5,flame,[.132,.959,0],[.119,1.052,0],.024)
}

function ashguard(d: Detail) {
  // Split bronze funerary mask, gilded ribs, and a flanged basalt khopesh.
  d.shell(5,bronze,0,[[0,.79,.073,.064],[0,.91,.108,.103],[-.025,.992,.073,.088],[-.055,1.046,.003,.003]])
  d.shell(5,gilt,0,[[0,.91,.111,.105],[0,.929,.106,.107]])
  d.tube(5,gilt,[[.098,.85,0,.006],[.112,.913,0,.012],[.051,.99,0,.013],[-.055,1.052,0,.007]])
  d.tube(5,flame,[[.122,.912,0,.007],[.055,1.003,0,.009],[-.055,1.059,0,.004]])
  for (const s of sides) {
    d.spike(5,flame,[.103,.871,.005*s],[.069,.892,.088*s],.011)
    d.spike(5,obsidian,[.052,.874,.061*s],[.09,.734,.094*s],.032)
    d.spike(5,gilt,[-.044,.956,.062*s],[-.116,1.1,.14*s],.034)
    const j = s < 0 ? 7 : 12
    d.shell(j,bronze,.135*s,[[-.015,.687,.097,.094],[-.015,.763,.103,.119],[-.027,.822,.04,.049],[-.046,.84,.005,.01]])
    d.shell(j,gilt,.135*s,[[-.015,.7,.103,.106],[-.015,.72,.108,.113]])
    d.tube(j,gilt,[[.086,.714,.136*s,.006],[.076,.775,.135*s,.008],[-.027,.835,.143*s,.008],[-.109,.777,.134*s,.005]])
    d.spike(j,bronze,[-.021,.774,.184*s],[-.097,.896,.262*s],.028)
    for (let i=0;i<3;i++) {
      const y = .71-i*.047
      d.tube(3,i===1?bronze:gilt,[[.076,y-.045,0,.012],[.057,y,.065*s,.016],[-.025,y+.009,.107*s,.013],[-.092,y-.023,.049*s,.005]])
    }
  }
  d.tube(14,bronze,[[-.106,.36,.17,.014],[.12,.372,.17,.014]])
  d.tube(14,obsidian,[[.065,.375,.17,.018],[.19,.401,.17,.019],[.251,.474,.17,.036],[.34,.489,.17,.034],[.437,.42,.17,.001]])
  d.tube(14,flame,[[.17,.423,.17,.004],[.241,.504,.17,.009],[.343,.52,.17,.007],[.437,.42,.17,.001]])
}

function rimejaw(d: Detail) {
  // A drowned predator in a spotted pelt. The two ivory hooks follow the
  // skull even when it opens up the throat for a bite.
  const pelt = 0x49ab, hide = 0x4456
  d.shell(3,hide,0,[[-.097,.55,.04,.06],[-.046,.65,.128,.176],[-.062,.74,.15,.2],[-.052,.83,.116,.156],[-.03,.86,.084,.093]])
  d.shell(5,pelt,0,[[.088,.717,.065,.062],[.07,.786,.133,.123],[.051,.845,.133,.136],[.013,.917,.116,.107],[.008,.945,.062,.07],[.008,.952,.002,.003]])
  d.shell(5,ebony,0,[[.242,.761,.008,.016],[.248,.788,.023,.043],[.233,.801,.022,.035],[.227,.805,.002,.002]])
  for (const s of sides) {
    d.shell(5,0x4cbb,.048*s,[[.183,.703,.023,.022],[.19,.727,.077,.059],[.19,.769,.079,.062],[.17,.791,.048,.042],[.17,.795,.001,.002]])
    d.tube(5,bone,[[.211,.738,.084*s,.031],[.244,.656,.11*s,.028],[.278,.596,.096*s,.015],[.29,.58,.082*s,.001]],8)
    d.tube(5,ebony,[[.169,.81,.04*s,.025],[.158,.839,.085*s,.03],[.092,.866,.119*s,.004]])
    d.spike(5,rune,[.193,.825,.048*s],[.159,.848,.094*s],.012)
    d.tube(5,hide,[[.164,.852,.026*s,.01],[.129,.888,.081*s,.021],[.005,.875,.123*s,.011]])
    d.tube(s<0?7:12,pelt,[[.005,.706,.113*s,.053],[-.011,.722,.168*s,.076],[-.044,.701,.233*s,.038]])
    if (!d.far) {
      for (let k=0;k<4;k++) {
        d.tube(5,bone,[[.245,.722+k*.012,.065*s,.0026],[.269,.71+k*.018,.136*s,.0018],[.25,.68+k*.023,.183*s,.0005]],3)
        d.tube(5,hide,[[.052-.024*k,.932-.005*k,.04*s,.015],[.058-.025*k,.938-.006*k,.055*s,.008]],5)
      }
    }
  }
}

function frostseer(d: Detail) {
  // Lost expedition diver. An enamel pressure hood and bronze viewport
  // silhouette the luminous eye, with a pair of fluted breathing hoses.
  const enamel = 0x2356
  d.mantle(indigo,.34,.206,steel)
  d.shell(5,enamel,0,[[0,.801,.113,.11],[0,.833,.13,.138],[0,.93,.144,.146],[0,1.001,.124,.13],[0,1.055,.084,.089],[0,1.076,.002,.002]])
  d.shell(5,bronze,0,[[0,.799,.15,.159],[0,.817,.152,.162],[0,.844,.128,.128]])
  d.shell(5,obsidian,0,[[0,1.038,.106,.106],[0,1.068,.071,.071],[0,1.078,.003,.003]])
  d.tube(5,bronze,[[.107,.917,0,.112],[.142,.917,0,.114],[.16,.917,0,.108]],16)
  d.tube(5,ebony,[[.16,.917,0,.092],[.18,.917,0,.085]],16)
  d.tube(5,ice,[[.18,.917,0,.076],[.195,.917,0,.062]],14)
  d.tube(5,rune,[[.195,.917,0,.034],[.2,.917,0,.025]],10)
  for(const s of sides) {
    d.tube(5,bronze,[[0,.924,.117*s,.054],[0,.924,.159*s,.059],[0,.924,.167*s,.038]],9)
    d.tube(5,ebony,[[0,.924,.159*s,.035],[.066,.821,.19*s,.029],[.098,.752,.174*s,.025],[.048,.713,.129*s,.023],[0,.711,.068*s,.028]])
    for(let i=1;i<=3;i++)
      d.tube(5,steel,[[.016*i,.924-.025*i,(.159+.007*i)*s,.032],[.016*i+.006,.914-.025*i,(.16+.007*i)*s,.032]],6)
    d.tube(5,bronze,[[.182,.852,.023*s,.006],[.201,.917,.023*s,.005],[.182,.986,.023*s,.006]],5)
    d.tube(3,enamel,[[0,.764,.095*s,.052],[-.02,.779,.15*s,.06],[-.046,.735,.205*s,.05]])
    if (!d.far) for(let k=0;k<5;k++) {
      const t = (k+.5)*Math.PI/5
      const y = .917+.099*Math.cos(t), z=.099*Math.sin(t)*s
      d.tube(5,gilt,[[.155,y,z,.007],[.169,y,z,.006]],5)
    }
  }
  d.tube(9,bronze,[[.14,.554,-.273,.027],[.158,.639,-.273,.042]])
  d.tube(9,rune,[[.158,.639,-.273,.039],[.167,.685,-.273,.029],[.171,.7,-.273,.004]])
}

function hood(d: Detail, leader: boolean) {
  const size = leader ? .137 : .116
  const tone = leader ? indigo : wine, edge = leader ? gilt : bone
  d.mantle(tone,leader ? .105 : .185,leader ? .32 : .25,edge)
  d.shell(5,tone,0,[[.01,.807,.145,size*1.18],[0,.917,.147,size],[0,1.006,.129,size*.83],[-.095,1.104,.01,.017],[-.116,1.097,.001,.002]])
  d.shell(5,ebony,0,[[.147,.833,.014,.025],[.138,.902,.033,.078],[.126,.95,.03,.067],[.119,.99,.017,.007]])
  for (const s of sides) {
    d.tube(5,edge,[[.146,.84,.019*s,.007],[.137,.903,.078*s,.007],[.127,.954,.069*s,.006],[.12,.995,0,.006]])
    d.spike(5,leader?amethyst:gem,[.173,.917,.008*s],[.158,.929,.058*s],.008)
    d.tube(3,tone,[[.078,.776,0,.063],[-.022,.799,.15*s,.078],[-.054,.764,.195*s,.044]])
    d.tube(3,edge,[[.14,.751,0,.007],[.083,.785,.1*s,.007],[-.012,.81,.21*s,.006]])
    d.spike(3,edge,[.075,.792,.109*s],[.143,.656,.077*s],.016)
    d.spike(3,leader?amethyst:gem,[.147,.764,0],[.138,.69,.021*s],.012)
    if (!d.far) {
      // Braided gold cord falling over the back.
      d.tube(3,edge,[[-.137,.786,.118*s,.005],[-.171,.728,.078*s,.005],[-.191,.692,0,.004]])
    }
  }
}

function cantor(d: Detail) {
  hood(d,true)
  // A broken aureole and an offset, five-point mitre identify the sub-boss.
  for (const s of sides) {
    const arc: Knot[] = []
    const steps = d.far ? 8 : 16
    for (let k=0;k<=steps;k++) {
      const t = .19 + 2.05*k/steps
      arc.push([-.134,.942+.226*Math.cos(t),.226*s*Math.sin(t),.011])
    }
    d.tube(5,gilt,arc)
    d.spike(5,amethyst,[-.134,1.159,.05*s],[-.134,1.236,.079*s],.018)
    for (let i=0;i<2;i++)
      d.spike(5,gilt,[.073,.978,(.064+i*.046)*s],[.036,1.156-i*.065,(.093+.101*i)*s],.024)
    d.spike(5,bronze,[.124,.895,.085*s],[.153,.745,.123*s],.027)
    d.spike(3,indigo,[-.033,.815,.139*s],[-.106,.957,.298*s],.054)
    d.tube(3,gilt,[[.039,.829,.138*s,.012],[-.016,.87,.213*s,.009],[-.106,.957,.298*s,.001]])
  }
  d.spike(5,gilt,[.084,.973,0],[.061,1.215,0],.034)
  d.spike(5,amethyst,[.129,.985,0],[.106,1.115,0],.021)
}

export function fitDetails(breed: Breed, geometry: THREE.BufferGeometry, fragments: Fragment[], far: boolean) {
  if (!detailBreeds.some((id: string) => id === breed)) return
  // Pull the borrowed hat brim into the hairline, exposing the eyes and
  // fangs to the high field camera. Only the vampire's own decoded copy changes.
  if (breed === 'vampire') {
    const p = geometry.getAttribute('position'), part = geometry.getAttribute('aPart')
    for (let i=0; i<p.count; i++) {
      if (part.getX(i) !== 1 || p.getY(i) < .946) continue
      p.setXYZ(i, p.getX(i)*.42-.022, p.getY(i), p.getZ(i)*.51)
    }
  }
  const d = new Detail(fragments,far)
  switch (breed as DetailBreed) {
    case 'vampire': vampire(d); break
    case 'goatman': goatman(d); break
    case 'devil': devil(d); break
    case 'ashguard': ashguard(d); break
    case 'rimejaw': rimejaw(d); break
    case 'frostseer': frostseer(d); break
    case 'veil': hood(d,false); break
    case 'cantor': cantor(d); break
  }
  d.attach(geometry)
}
