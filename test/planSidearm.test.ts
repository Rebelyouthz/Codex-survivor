import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { schoolStamp } from '../src/discipline.ts'
import { heroKit } from '../src/heroKit.ts'
import { packStamp } from '../src/packNotes.ts'
import { Progression } from '../src/progression.ts'

const idle = { moveX:0, moveY:0, aimX:1, aimY:0, attack:false }
function run(track?: 'school' | 'pair', seed = 107) {
  const camp = new Progression({
    buildings:{hearth:3,home:4,forge:4,observatory:4}, hero:{skills:['keen','harness']},
    blueprints:['pistol','rifle','smg','shotgun'], inventory:{
      items:[{id:'p',kind:'pistol',level:1,tier:1,mods:{}}], equipped:{ranged:'p'},
    },
    workshop:{sorties:1}, homestead:{nights:1,ranks:{oven:1},active:'oven'},
    disciplines:{weapons:{pistol:{practice:28,learned:['grip','link']}}},
  })
  const id = track ? 'rifle' : 'pistol'
  assert.ok(camp.stowRanged() && camp.chooseOpener(id))
  if (track === 'school') assert.ok(camp.trainWeapon({weapon:'pistol',change:'focus',
    expected:schoolStamp(camp.state.disciplines,'pistol')}))
  if (track === 'pair') assert.ok(camp.setFusion('pistol'))
  assert.ok(camp.packNote({peg:0,action:'save',expected:packStamp(camp.state)}))
  assert.ok(camp.chooseOpener(null,id) && camp.setFusion('lightning'))
  const p = new Progression(JSON.parse(JSON.stringify(camp.state)))
  assert.ok(p.packNote({peg:0,action:'use',expected:packStamp(p.state)}))
  return new CombatSim({ ...heroKit(p), seed, route:true })
}
function draw(sim: CombatSim) {
  sim.xp = sim.xpRequired
  for (let i=0; i<100 && sim.status!=='cards'; ++i) sim.step(idle)
  assert.equal(sim.status,'cards')
  return sim.cardChoices.map(card => card.id)
}

for (const pin of ['school','pair'] as const) test('a Rifle opener keeps a stowed Pistol eligible for its ' + pin, () => {
  const s = run(pin)
  assert.deepEqual(s.loadout,['katana'])
  assert.ok(draw(s).includes('rifle') && s.chooseCard('rifle'))
  assert.equal(s.manualSlots - s.loadout.length,1)
  assert.ok(draw(s).includes('pistol'))
  assert.ok(s.banish('pistol'))
  assert.equal(s.fusionPool().ingredient('pistol').reason,'Banished this run')
})

test('an automatic chest gift cannot displace the promised pistol before the first hand', () => {
  const s = run(undefined,103)
  s.dropChest(s.player.x,s.player.y,'trial',4)
  for (let i=0; i<137 && s.status==='active'; ++i) s.step({...idle,interact:true})
  assert.equal(s.status,'chest')
  assert.equal(s.level,1)
  assert.ok(s.loadout.includes('rifle'))
  assert.ok(s.closeHaul())
  assert.ok(draw(s).includes('pistol'))
  assert.ok(s.loadout.length <= s.manualSlots)
})

test('the sidearm exception cannot bypass a full row or a gun packed before departure', () => {
  const full = run('school')
  draw(full)
  assert.ok(full.chooseCard('rifle'))
  full['manualSlots'] = full.loadout.length
  assert.ok(!draw(full).includes('pistol'))
  for (const settings of [{starter:'rifle'}, {reserveWeapon:'rifle'}] as const) {
    const s = new CombatSim({ ...settings, expedition:true, route:true, profileLevel:9,
      unlockedManuals:['rifle','pistol'], skills:['harness'], favorite:'pistol', trackedPair:'pistol' })
    assert.deepEqual(s.loadout,['katana','rifle'])
    assert.ok(!draw(s).includes('pistol'))
  }
})
