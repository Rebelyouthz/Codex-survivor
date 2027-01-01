import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { affinityOf } from '../src/anatomy.ts'
import { intrinsicFor, WEAPON_SPECS, type CombatEvent, type PowerEffectId, type WeaponId } from '../src/combat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { Creatures } from '../src/creatures.ts'
import { powerPaths } from '../src/impulsePath.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { MotionLibrary, Pose, Skeleton } from '../src/motion.ts'

await MeshoptDecoder.ready
const blob = (name:string) => Uint8Array.from(readFileSync('public/media/meshy/'+name+'.bin')).buffer
const bank = new MeshyMotionBank('bones',new MotionLibrary(blob('reactions')),blob('bones'))
const model = readFileSync('public/media/bones.glb')
const {parents} = JSON.parse(model.subarray(20,20+model.readUInt32LE(12)).toString()).scenes[0].extras
const rig = new Skeleton(bank.joints,parents,bank.joints)
const body = new Float32Array(6).fill(1)
const hit: CombatEvent = {
  weapon:'pistol', source:'pistol', type:'hit', element:'physical', zone:'core',
  x:0, y:0, z:1, dx:-.8, dy:.6, power:13, eccentricity:.32, responseVariant:0,
}

// Keep the same walk, point and incidence. Measure solved joint positions,
// not IDs, captured takes, timestamps or a hash of the stimulus.
function sample(m: ContactMotion, dying: boolean) {
  const turns = new Float32Array(96), points = new Float32Array(72)
  const pose = new Pose()
  let key = ''
  for (const phase of [.14,.39,.66]) {
    bank.sample(bank.walk,.14,pose)
    m.pose(pose,phase,.86,body,dying,rig)
    rig.solve(pose,turns,points)
    for (let j=0;j<96;j+=4) {
      const length = Math.hypot(turns[j],turns[j+1],turns[j+2],turns[j+3])
      if (!(Math.abs(length-1)<.0001)) assert.fail('Invalid rotation on joint '+j/4)
    }
    key += Array.from(points,v=>Math.round(v*1000)).join(',')+';'
  }
  return key
}

function motion(e: CombatEvent) {
  const m = new ContactMotion()
  m.read(e,e.dx,e.dy,7)
  return m
}

test('every weapon and automatic delivery drives five live and five lethal paths on a loaded ground mesh',()=>{
  const events: CombatEvent[] = []
  for (const weapon of Object.keys(WEAPON_SPECS) as WeaponId[])
    events.push({...hit,weapon,source:weapon,element:intrinsicFor(weapon) ?? 'physical',affinity:affinityOf(weapon)})
  for (const powerId of Object.keys(powerPaths) as PowerEffectId[])
    events.push({...hit,source:powerId,powerId,affinity:affinityOf(powerId)})
  for (const event of events) for (const rank of [1,8]) {
    const paths = new Set<string>()
    for (let responseVariant=0;responseVariant<5;responseVariant++) {
      const m = motion({...event,rank,responseVariant})
      paths.add(sample(m,false))
      paths.add(sample(m,true))
    }
    assert.equal(paths.size,10,event.source+' rank '+rank)
  }
})

test('the cartridge changes the path even after normalizing deposited force',()=>{
  for (const dying of [false,true]) {
    const variants = new Set<string>()
    for (const round of ['standard','armor','hollow','dumdum','ice','fire','poison','electric'] as const) {
      const element = round === 'ice' || round === 'fire' || round === 'poison' || round === 'electric' ? round : 'physical'
      const m = motion({...hit,element,round})
      m.transfer = 1
      variants.add(sample(m,dying))
    }
    assert.equal(variants.size,8)
  }
})

test('an overhead centre and its advancing shock front reach the mover, and a delayed collapse forgets both',t=>{
  const view = new Creatures()
  t.after(()=>view.dispose())
  const mover = view['movers'][0]
  mover.breed = 'bones'
  const event: CombatEvent = {...hit,weapon:'shotgun',source:'meteor',powerId:'meteor',blastRadiusFraction:.04}
  const flinch = () => {
    mover.hitAt = 1
    view['flinch'](mover,event,.8,false,7,1.8,bank)
    return mover.contactMotion
  }
  const centre = flinch()
  assert.equal(centre.path,'overhead')
  assert.equal(mover.hitTake?.clip,'thrown')
  const compact = sample(centre,false)
  event.blastRadiusFraction = .92
  assert.equal(centre.path,'overhead')
  const rim = flinch()
  assert.equal(rim.path,'push')
  assert.equal(mover.hitTake?.clip,'back')
  assert.notEqual(sample(rim,false),compact)
  event.lingering = true
  const spent = flinch()
  assert.equal(spent.path,'local')
  assert.equal(spent.transfer,0)
})
