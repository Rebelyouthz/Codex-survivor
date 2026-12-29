import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { audioClips } from '../src/audioIndex.ts'
import { SPECIES } from '../src/bestiary.ts'
import { CombatSim, deckCard, type CombatEvent } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'
import { roundShape } from '../src/fieldBallistics.ts'
import { GUN_MATERIALS, railModel } from '../src/gunModels.ts'
import { deliveryOf } from '../src/meshyAction.ts'
import { combatSound } from '../src/sound.ts'
import { trialSpecs } from '../src/trialArms.ts'

const controls = {moveX:0, moveY:0, aimX:1, aimY:0, attack:false}
const arms = [
  ['sawthorn','cutter','bleed','blade',2,2,32],
  ['veindrinker','fang','siphon','bullet',3,1,57.4],
  ['tidecoil','pressureJet','water','blunt',5,2,46.8],
  ['wraithbell','spectreOrb','hex','magic',1,2,33.6],
  ['cindermaw','coal',undefined,'scatter',9,1,28],
] as const

function target(sim:CombatSim, distance:number) {
  sim['spawnTimer'] = 999
  assert.ok(sim['spawnEnemy']('grunt',2,0))
  const e = sim['activeEnemies'][0]!
  Object.assign(e,{x:sim.player.x+distance,y:sim.player.y,held:20,health:1000,maxHealth:1000})
  return e
}

test('relic guns keep their own silhouettes in flight and trigger distinct hit and kill responses', t => {
  const view = new Actors(new Scene())
  t.after(() => view.dispose())
  const shots = new Set<string>()
  const deaths = new Set<string>()
  for (const [id,shape,affinity,delivery] of arms) {
    const sim = new CombatSim({primary:id,seed:87,autoPowers:{aura:0}})
    target(sim,2.6)
    sim.step({...controls,attack:true})
    const fired = sim.events.find(e=>e.type==='attack' && e.weapon===id)
    assert.ok(fired,id)
    for (const type of ['attack','reload','loaded','special'] as const) {
      const sound = combatSound({...fired,type})
      assert.ok(sound && audioClips.includes(sound),id + ' ' + type)
      if (type==='attack') shots.add(sound)
    }
    assert.equal(roundShape(id,'standard'),shape)
    view['drawProjectiles'](sim,false)
    assert.equal(view['rounds'][shape].count,trialSpecs[id].pellets,id)
    view.clear()
    let hit:CombatEvent|undefined
    for (let frame=0;frame<10 && !hit;frame++) {
      sim.step(controls)
      hit=sim.events.find(e=>e.source===id && e.type==='hit')
    }
    assert.ok(hit,id)
    assert.equal(hit.affinity,affinity,id)
    assert.equal(deliveryOf(hit),delivery,id)
    if (id==='cindermaw') {
      assert.equal(hit.element,'fire')
      assert.ok(hit.pelletTravel!>0)
    }
    const names = new Set<string>()
    for (let seed=0;seed<32;seed++) {
      const kill = {...hit,type:'kill' as const}
      const fall = planDemise(kill,SPECIES.hollow,seed,2.6)
      names.add(fall.name)
      assert.ok([fall.forward,fall.up,fall.spin,fall.tumble].every(Number.isFinite))
      if (id==='cindermaw') {
        const far = planDemise({...kill,pelletTravel:7},SPECIES.hollow,seed,2.6)
        assert.ok(fall.forward>far.forward)
      }
    }
    assert.ok(names.size>=2,id)
    for (const name of names) {
      assert.ok(!deaths.has(name),name)
      deaths.add(name)
    }
  }
  assert.equal(shots.size,arms.length)
})

test('signature, technique and form combine on a single paid shot, even in the final chamber', () => {
  for (const [id,,,,count,contacts,speed] of arms) {
    const sim = new CombatSim({primary:id,seed:57})
    const paths = sim.optionsFor({...deckCard(id)!,level:1,nextLevel:2},true).map(p=>p.id)
    assert.ok(paths.includes('signature') && paths.includes('technique'),id)
    sim['allocations'][id]={form:true,force:0,tempo:0}
    sim['pathRanks'][id]={signature:1,technique:1}
    sim['magazines'][id]=sim.player.magazine=1
    sim.step({...controls,attack:true})
    assert.equal(sim.player.magazine,0,id)
    assert.equal(sim.projectileCount,count,id)
    for (const p of sim['activeProjectiles']) {
      assert.ok(Math.abs(Math.hypot(p.vx,p.vy)-speed)<1e-8,id)
      assert.equal(p.hitsRemaining,contacts,id)
      if (id==='sawthorn') assert.equal(p.radius,.215)
      if (id==='wraithbell') assert.equal(p.radius,.25)
      if (id==='cindermaw') assert.ok(Math.abs(p.life+1/60-.4)<1e-8)
    }
  }
})

test('one-handed Cindermaw does not waste a shell outside coal range and follows the fuse upgrade', () => {
  const sim = new CombatSim({primary:'cindermaw'})
  const e = target(sim,10)
  assert.equal(sim['autoAim'](),false)
  sim['pathRanks'].cindermaw={technique:1}
  assert.equal(sim['autoAim'](),true)
  e.x=sim.player.x+12
  assert.equal(sim['autoAim'](),false)
})

test('new optics, curved magazines and brakes keep their enamel on both rails and reuse baked meshes', () => {
  for (const [slot,id,accent] of [
    ['sight','lind-swell','glow'], ['magazine','mork-reef','garnet'], ['barrel','svale-echo','violet'],
  ] as const) for (const small of [true,false]) {
    const a=railModel(slot,small ? .38 : .93,small,id)
    const b=railModel(slot,small ? .38 : .93,small,id)
    const mark=(part:typeof a)=>part.children.find(m=>m instanceof Mesh && m.material===GUN_MATERIALS[accent]) as Mesh
    const enamel=mark(a)
    assert.ok(enamel,id)
    assert.equal(enamel.geometry,mark(b).geometry)
    assert.ok(enamel.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(a.children.length<=4)
    if (slot==='magazine') {
      enamel.geometry.computeBoundingBox()
      assert.ok(enamel.geometry.boundingBox!.min.y<-.23)
      assert.ok(enamel.geometry.boundingBox!.max.y>-.14)
    }
  }
})
