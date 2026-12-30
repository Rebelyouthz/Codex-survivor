import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BufferGeometry, BufferAttribute } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { BREEDS, SPECIES, type Breed } from '../src/bestiary.ts'
import { type CombatEvent } from '../src/combat.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { selectMeshyAction } from '../src/meshyAction.ts'
import { MotionLibrary, Pose, Skeleton } from '../src/motion.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { sectionOf } from '../src/anatomy.ts'

await MeshoptDecoder.ready
const file = (name:string) => readFileSync(new URL('../public/media/' + name, import.meta.url))
const data = (id:string) => Uint8Array.from(file('meshy/' + id + '.bin')).buffer
const refs = JSON.parse(readFileSync(new URL('../docs/meshy/bindings.json', import.meta.url),'utf8'))
const reactions = new MotionLibrary(data('reactions'))
const breeds = BREEDS.filter(b=>b!=='mothman')
function source(name:string) {
  const b=file(name+'.glb')
  const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())
  const counts=g.meshes.map((m:{primitives:{attributes:{POSITION:number}}[]})=>g.accessors[m.primitives[0].attributes.POSITION].count)
  return {counts,joints:g.scenes[0].extras.parents.length}
}
function surface(n:number) {
  return new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(n*3),3))
}
const bank=(name:Breed)=>new MeshyMotionBank(name,reactions,data(name))

test('every shipping ground mesh has its own compatible Meshy rig on both LODs and both texture sizes', () => {
  assert.deepEqual(Object.keys(refs).sort(),[...breeds].sort())
  const ids=new Set<string>()
  for (const id of breeds) {
    const b=bank(id)
    assert.equal(b.task,refs[id].rig)
    ids.add(b.task)
    const shape=source(id)
    assert.deepEqual(source(id+'.small'),shape)
    assert.equal(shape.counts.length,2)
    const near=surface(shape.counts[0]), far=surface(shape.counts[1])
    b.dress(near,far)
    for (const g of [near,far]) {
      const weights=g.getAttribute('aWeight'), joints=g.getAttribute('aJoint')
      for(let i=0;i<weights.count;i++) {
        const sum=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)
        if(Math.abs(sum-1)>1e-6) assert.fail(id+' unweighted vertex '+i)
        for(let k=0;k<4;k++) if(weights.getComponent(i,k) && joints.getComponent(i,k)>=shape.joints)
          assert.fail(id+' references a missing joint at '+i)
      }
      g.dispose()
    }
    assert.ok(b.joints[9][2]<0 && b.joints[14][2]>0, id+' hand alignment')
    for (const [upper,lower] of [[7,8],[12,13]]) {
      const arm=b.joints[upper].map((x,i)=>x-b.joints[lower][i])
      assert.ok(Math.hypot(...arm)<.25, id+' shoulder pivot must not follow wing')
    }
  }
  assert.equal(ids.size,breeds.length)
  assert.throws(()=>new MeshyMotionBank('bones',reactions,data('king')), /Incorrect Meshy skin/)
  assert.throws(()=>bank('bones').dress(surface(1),surface(1)), /Mismatched Meshy LOD/)
})

test('personal approaches and attack contacts differ and all imported takes interpolate at 60 Hz',()=>{
  const attacks=new Set<string>(), walks=new Set<string>()
  for (const id of breeds) {
    const b=bank(id)
    const first=SPECIES[id].strikes[0]
    const attack=selectMeshyAction(b.takes,{body:id,action:'attack',move:first.clip,strike:first})!
    assert.equal(attack.clip,'signature',id)
    assert.ok(attack.contact>0 && attack.contact<attack.seconds)
    attacks.add(b.sample(attack,attack.contact,new Pose()).q.join(','))
    walks.add(b.sample(b.walk,.07,new Pose()).q.join(','))
    for(const track of [b.walk,b.run,attack]) {
      const a=new Pose(),z=new Pose()
      b.sample(track,0,a)
      for(let i=1;i<=Math.ceil(track.seconds*60);i++) {
        b.sample(track,i/60,z)
        assert.ok(Number.isFinite(z.y+z.low) && z.low>=0)
        for(let j=0;j<96;j+=4) {
          const dot=a.q[j]*z.q[j]+a.q[j+1]*z.q[j+1]+a.q[j+2]*z.q[j+2]+a.q[j+3]*z.q[j+3]
          if(!(Math.abs(dot)>.975))assert.fail(id+'/'+track.clip+' discontinuity at '+i+' joint '+j/4)
        }
        a.copy(z)
      }
    }
  }
  assert.equal(attacks.size,breeds.length)
  assert.equal(walks.size,breeds.length)
})

test('loaded reactions distinguish ranged impacts, discharge, impalement, cuts and knee vulnerability',()=>{
  const b=bank('bockfot')
  const pick=(action:'death'|'hit',event:Partial<CombatEvent>,previous?:string)=>
    selectMeshyAction(b.takes,{body:'bockfot',action,event,previous})!.clip
  assert.equal(selectMeshyAction(b.takes,{body:'bockfot',action:'attack',move:'dieKnees'})?.clip,'kneel')
  const near:Partial<CombatEvent>={weapon:'shotgun',pelletTravel:2}
  const far={...near,pelletTravel:12}
  for (const action of ['hit','death'] as const) {
    assert.notEqual(pick(action,near),pick(action,far))
    assert.notEqual(pick(action,near),pick(action,near,pick(action,near)))
    const lightning=pick(action,{powerId:'lightning',weapon:'katana'})
    assert.equal(lightning,action==='death'?'electric':'shock')
    assert.notEqual(lightning,pick(action,{weapon:'katana',bladeCut:'stab'}))
    assert.notEqual(pick(action,{weapon:'rifle',zone:'head'}),pick(action,{weapon:'crossbow'}))
  }
  assert.ok(['spine','fallFront'].includes(pick('death',{weapon:'rifle',perforated:true})))
  assert.ok(['headfall','fallBack'].includes(pick('death',{weapon:'pistol',zone:'head'})))
})

test('the actual banks preserve the ammunition and the delivery on subsequent contacts',()=>{
  const b=bank('visitor')
  const fall=(event:Partial<CombatEvent>)=>selectMeshyAction(b.takes,{
    body:'visitor',action:'death',event:{weapon:'rifle',source:'rifle',zone:'core',...event},
  })!.clip
  assert.ok(['blast','thump'].includes(fall({round:'dumdum'})))
  assert.ok(['bleed','collapse'].includes(fall({round:'hollow'})))
  assert.ok(['spine','fallFront'].includes(fall({round:'armor'})))
  assert.ok(['spine','fallFront'].includes(fall({priorPasses:1})))
  const round=fall({round:'electric',element:'electric'})
  const arc=fall({source:'round-arc',element:'electric'})
  const bolt=fall({powerId:'lightning',source:'lightning',element:'electric'})
  assert.notEqual(round,arc)
  assert.notEqual(round,bolt)
  assert.equal(bolt,'electric')
})

const impact: CombatEvent = {
  weapon:'pistol',source:'pistol',type:'hit',x:2,y:0,z:1,dx:-.8,dy:.6,power:14,element:'physical',
  zone:'arm',rank:1,eccentricity:.26,responseVariant:0,grouping:1,trauma:.08,tissue:.08,
}
const intact = new Float32Array(6).fill(1)
function anatomy(id: Breed) {
  const b = bank(id), glb = file(id+'.glb')
  const {parents} = JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).scenes[0].extras
  const rig = new Skeleton(b.joints,parents,b.joints)
  const hit = new ContactMotion(), p = new Pose()
  const turns = new Float32Array(96), points = new Float32Array(72)
  return (e: CombatEvent, t: number, fall = false, limits = intact) => {
    hit.read(e,e.dx,e.dy,5)
    b.sample(b.walk,.14,p)
    hit.pose(p,t,.88,limits,fall,rig)
    rig.solve(p,turns,points)
    for (let j=1; j<24; j++) {
      const o=3*j, a=3*parents[j]
      const length=(v: Float32Array)=>Math.hypot(v[o]-v[a],v[o+1]-v[a+1],v[o+2]-v[a+2])
      if (!(Math.abs(length(points)-length(rig.rest))<.00005)) assert.fail(id+' joint '+j)
    }
    if (e.section === 'knee') {
      const knee = 3*((e.eccentricity ?? 0)>0 ? 21 : 17)
      const shin = points.slice(knee+3,knee+6).map((v,j)=>v-points[knee+j])
      const thigh = points.slice(knee,knee+3).map((v,j)=>v-points[knee-3+j])
      const cosine = shin.reduce((sum,v,j)=>sum+v*thigh[j],0)/(Math.hypot(...thigh)*Math.hypot(...shin))
      assert.ok(cosine>-.87, id+' knee folded beyond 150 degrees')
    }
    return p.q.slice()
  }
}

test('loaded scatter and a collapsing knee share the remaining bend of the same leg',()=>{
  const sample = anatomy('rake')
  for (const eccentricity of [-.4,.4]) for (let i=0;i<=30;i++) {
    sample({...impact,weapon:'saltshot',source:'saltshot',primed:true,zone:'leg',section:'knee',
      responseVariant:2,limbPoint:.5,tissue:.39,rank:8,strikeCount:5,eccentricity},i/30,true)
  }
})

test('the same take folds around the actual section, on a moving body and as the fall begins',()=>{
  for (const id of ['skeleton','devil','mantid','king'] as const) {
    const sample = anatomy(id)
    for (const zone of ['head','arm','leg','core'] as const) for (const fall of [false,true]) {
      const moves = new Set<string>(), sites = new Set<string>()
      for (const limbPoint of [.1,.3,.5,.7,.9]) {
        const section = sectionOf(zone,limbPoint,id)
        if (sites.has(section)) continue
        sites.add(section)
        const e = {...impact,zone,section,limbPoint}
        moves.add([.13,.37,.69].map(t=>Array.from(sample(e,t,fall),n=>Math.round(n*200)).join()).join())
      }
      assert.equal(moves.size,sites.size,id+' '+zone)
    }
  }
})

test('the locked shot carries more local force, without inventing motion beyond a lost wrist',()=>{
  const sample = anatomy('skeleton')
  const hand: CombatEvent = {...impact,section:'hand',limbPoint:.91}
  const shot = {...hand,primed:true}
  const base = sample(hand,.14), strong = sample(shot,.14)
  const dot = (a: Float32Array, b: Float32Array, i: number, j: number) =>
    Math.abs(a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3])
  const atRest = sample(shot,0)
  assert.ok(dot(strong,atRest,56,56)<dot(base,atRest,56,56))
  const cut = intact.slice()
  cut[3] = .57
  const noHand = sample(shot,.14,false,cut)
  // Child follows forearm only. No independent wrist rotation beyond a cut.
  const wrist = (q: Float32Array) => dot(q,q,52,56)
  assert.ok(Math.abs(wrist(noHand)-wrist(atRest))<1e-5)
  assert.ok(Math.abs(wrist(strong)-wrist(atRest))>.01)
  assert.deepEqual(atRest,sample(shot,1))
})
