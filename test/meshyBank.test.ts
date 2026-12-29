import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BufferGeometry, BufferAttribute } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { BREEDS, SPECIES, type Breed } from '../src/bestiary.ts'
import { type CombatEvent } from '../src/combat.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { selectMeshyAction } from '../src/meshyAction.ts'
import { MotionLibrary, Pose } from '../src/motion.ts'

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
