import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { DevilBats } from '../src/devilBat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { wingMark } from '../src/devilBatWounds.ts'

const shot:CombatEvent = {
  weapon:'pistol', source:'pistol', type:'hit', element:'physical', zone:'arm',
  x:0,y:0,z:1,dx:1,dy:0,power:12,limbPoint:.62,eccentricity:1,responseVariant:2,
}
function mark(e:CombatEvent, previous=0) {
  const hit = new ContactMotion()
  hit.read(e,0,1,1)
  return wingMark(e,hit,previous)
}
const size = (word:number) => (word>>>8) & 255

test('wing punctures follow ammunition, range, the actual payload and repeated contact',()=>{
  const shell:CombatEvent={...shot,weapon:'shotgun',source:'shotgun',pelletTravel:1}
  const bolt:CombatEvent={...shot,weapon:'thornjack',source:'thornjack'}
  const edge:CombatEvent={...shot,weapon:'katana',source:'katana'}
  assert.equal(new Set([shell,bolt,edge,shot].map(e=>mark(e)&7)).size,4)
  assert.ok(size(mark(shell))>size(mark({...shell,pelletTravel:8})))
  assert.ok(size(mark({...shot,rank:8}))>size(mark(shot)))
  assert.ok(size(mark({...shot,priorPasses:2,perforated:true}))<size(mark(shot)))
  assert.ok(size(mark({...bolt,openedPayload:true}))>size(mark(bolt)))
  const first = mark(shot), second=mark({...shot,limbPoint:.63},first)
  assert.equal(first>>>16,second>>>16)
  assert.ok(size(second)>size(first))
  assert.equal(mark({...shot,lingering:true}),0)
  assert.equal(mark({...shot,source:'round-arc',element:'electric'}),0)
  assert.equal(mark({...shot,zone:'head'}),0)
})

test('all three wing spans actually intersect a web triangle on both Sable Devil models',()=>{
  for (const suffix of ['', '.small']) {
    const b = readFileSync(new URL('../public/media/sable-devil'+suffix+'.glb',import.meta.url))
    const n=b.readUInt32LE(12), file=JSON.parse(b.subarray(20,20+n).toString())
    const mesh=file.meshes[0].primitives[0]
    const offset=(i:number)=>b.byteOffset+n+28+(file.bufferViews[file.accessors[i].bufferView].byteOffset??0)+(file.accessors[i].byteOffset??0)
    const floats=(i:number,stride:number)=>new Float32Array(b.buffer,offset(i),file.accessors[i].count*stride)
    const pos=floats(mesh.attributes.POSITION,3), skin=floats(mesh.attributes._BAT,4)
    const indices=new Uint16Array(b.buffer,offset(mesh.indices),file.accessors[mesh.indices].count)
    function covers(x:number,z:number, dorsal=false) {
      for(let i=0;i<indices.length;i+=3) {
        const a=indices[i], c=indices[i+1], d=indices[i+2]
        if(skin[4*a]!==1) continue
        const ax=pos[3*a],az=pos[3*a+2]
        const cx=pos[3*c]-ax,cz=pos[3*c+2]-az,dx=pos[3*d]-ax,dz=pos[3*d+2]-az
        const area=cx*dz-cz*dx
        if(!area) continue
        const p=((x-ax)*dz-(z-az)*dx)/area, q=((z-az)*cx-(x-ax)*cz)/area
        if(p>=0 && q>=0 && p+q<=1 && (!dorsal || area<0)) return true
      }
      return false
    }
    // Both wrist seams used to have rectangular holes even on an unhurt bat.
    // Test the upper surface, so the folded lower skin cannot mask a hole.
    for (const [cx,cz] of [[1.716,-.057],[-1.774,.003]]) {
      for (const dx of [-.033,0,.033]) for (const dz of [-.022,0,.022])
        assert.ok(covers(cx+dx,cz+dz,true),JSON.stringify({suffix,cx,cz,dx,dz}))
    }
    for (const side of [-1,1]) for(const limbPoint of [.34,.62,.9]) for(const responseVariant of [0,2,4]) {
      const packed=mark({...shot,limbPoint,responseVariant})
      const x=side*(packed>>>24)/64, z=(((packed>>>16)&255)-128)/64
      assert.ok(covers(x,z),JSON.stringify({suffix,side,limbPoint,responseVariant,x,z}))
    }
  }
})

test('the wound travels on its torn wing through a same-frame kill and the next bat starts clean',t=>{
  const sim=new CombatSim({seed:71})
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e=sim.enemies.find(v=>v.active)!
  const view=new DevilBats()
  t.after(()=>view.dispose())
  const web=view.mesh.geometry.getAttribute('membrane')
  const frame=(gore:number)=>{
    view.begin()
    view.live(e,0,1/60,true,gore)
    view.finish(1/60,undefined,gore)
  }
  for(const gore of [1,0])for(const side of [-1,1]) {
    e.generation++
    view.clear()
    frame(gore)
    assert.equal(web.getX(0)+web.getY(0)+web.getZ(0)+web.getW(0),0)
    const event={...shot,targetId:e.id,targetGeneration:e.generation,x:e.x+side*.4,y:e.y}
    view.hit(event)
    view.fell({...event,type:'kill'},2,gore)
    view.begin()
    view.finish(1/60,undefined,gore)
    if(!gore) {
      assert.equal(view.mesh.count,1)
      assert.equal(web.getY(0)+web.getW(0),0)
      continue
    }
    assert.equal(view.mesh.count,2)
    assert.equal(view.mesh.geometry.getAttribute('temper').getW(1),side*2)
    const at=(i:number)=>side<0 ? web.getX(i)<<16|web.getY(i) : web.getZ(i)<<16|web.getW(i)
    assert.equal(size(at(1)),size(mark(event)))
    const before=at(1)
    view.begin()
    view.finish(.103,undefined,gore)
    assert.equal(at(1),before)
  }
})

test('infused rings scorch or fracture the web where a normal aura cuts it',()=>{
  const ring: CombatEvent = {...shot,powerId:'aura',source:'aura',edge:'ring'}
  assert.equal(mark(ring)&7,3)
  assert.equal(mark({...ring,element:'fire'})&7,5)
  assert.equal(mark({...ring,element:'ice'})&7,6)
  assert.equal(mark({...ring,element:'fire',lingering:true}),0)
})

test('rifle damage stays on the actual severed side until gore is disabled',t=>{
  const sim = new CombatSim({seed:414,primary:'rifle',loadout:['rifle','pistol']})
  sim['spawnEnemy']('wing',2,0)
  const e=sim.enemies.find(v=>v.active)!
  e.health=e.maxHealth=100
  const view=new DevilBats()
  t.after(()=>view.dispose())
  const web=view.mesh.geometry.getAttribute('membrane')
  const draw=(gore:number)=>{
    view.begin()
    view.live(e,0,1/60,true,gore)
    view.finish(1/60,undefined,gore)
  }
  draw(1)
  sim['equip']('rifle')
  const bullet=sim['fireFriendly'](0,12,'rifle','physical')!
  bullet.y=e.y+e.radius*.95
  sim['equip']('pistol')
  for(let n=0;n<12&&e.crippled===0;n++)sim['updateProjectiles']()
  assert.ok(e.crippled)
  view.hit(sim.events.find(x=>x.type==='hit')!)
  draw(1)
  assert.equal(view.mesh.count,2)
  assert.equal(view.mesh.geometry.getAttribute('temper').getW(1),2*e.crippled)
  assert.equal((e.crippled<0?web.getY(1):web.getW(1))&7,1)
  draw(0)
  assert.equal(view.mesh.count,1)
  assert.equal(web.getY(0)+web.getW(0),0)
})
