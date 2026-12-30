import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent, type WeaponId } from '../src/combat.ts'
import { schools, type Disciplines } from '../src/discipline.ts'
import { reactionClip } from '../src/meshImpacts.ts'
import { deliveryOf } from '../src/meshyAction.ts'

const idle = { moveX:0, moveY:0, aimX:1, aimY:0, attack:false }
function lane(id: WeaponId, rank: 1|3|8) {
  const book: Disciplines = { weapons:{ [id]:{practice:460, learned:['grip','craft','sight','link','evolve','fuse']} } }
  return CombatSim.masteryLane(id, book, rank, true, id === 'katana' ? 1.55 : 2.7)
}

test('Evolution and Fusion impacts keep the triggering rank, regardless of the borrowed illustration', () => {
  for (const id of ['katana','pistol','shotgun','cinderlock','foldbow'] as const) {
    for (const rank of [3,8] as const) {
      const { sim } = lane(id, rank)
      let direct = false
      const ranks = new Map<number,number>()
      for (let i=0; i<48; i++) {
        sim.step({ ...idle, attack:i===0 })
        for (const e of sim.events) if (e.type==='hit' && e.source==='school') {
          assert.equal(e.weapon,id)
          assert.ok(e.powerId)
          ranks.set(sim.tick,e.rank!)
        }
        if (!direct && sim.events.some(e=>e.type==='hit' && e.source===id)) {
          direct = true
          // The triggering weapon or partner can rank up while its delayed pulse is pending.
          if (rank===3) {
            sim['cardLevels'][id] = 4
            sim['cardLevels'][schools[id].partner] = 2
          }
        }
      }
      assert.ok(direct,id)
      assert.deepEqual([...ranks.values()], rank===8 ? [8,8] : [3],id+' R'+rank)
    }
  }
})

test('lobbed shells, rocket bursts and electric hops use the same release rank as their original shot', () => {
  const observed: number[] = []
  for (const id of ['mortar','rocket','pistol'] as const) {
    const { sim } = lane(id,1)
    if (id==='pistol') sim['cardLevels']['electric-shot'] = 1
    sim.step({...idle,attack:true})
    const fired=sim.projectiles.find(p=>p.active&&p.weapon===id)
    assert.equal(fired?.launchRank,1,id)
    sim['cardLevels'][id]=2
    let hit: CombatEvent | undefined
    while (sim.tick<60 && !hit) {
      sim.step(idle)
      hit=sim.events.find(e=>e.type==='hit' && e.source===(id==='pistol'?'round-arc':'explosion'))
    }
    assert.ok(hit,id)
    observed.push(hit.rank!)
  }
  assert.deepEqual(observed,[1,1,1])
})

test('returning to one wound with a new shot uses clustered captures too', () => {
  const {sim,targets:[body]}=lane('machineGun',1)
  for(const born of [2,8]) sim['hit'](body,5,'machineGun','physical',1,0,'core','machineGun',{born,point:.5})
  const e=sim.events.filter(e=>e.type==='hit').at(-1)!
  assert.deepEqual([e.strikeCount,e.grouping],[1,2])
  const single={...e,grouping:1}
  for (const collection of ['field','temple'] as const) for(const action of ['hit','death'] as const) {
    const row=(sample:CombatEvent)=>[0,1,2,3,4].map(responseVariant=>
      reactionClip(collection,action,{...sample,responseVariant},deliveryOf(sample)))
    assert.notDeepEqual(row(e),row(single))
    assert.deepEqual(row(e),row({...e,strikeCount:2}))
  }
})
