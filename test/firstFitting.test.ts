import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { campNotice, directory } from '../src/directory.ts'
import { readinessLines } from '../src/fieldNotes.ts'
import { buildAdvice, campGoal, FieldWork } from '../src/field.ts'
import { SPAWN } from '../src/campLayout.ts'
import { gripBlade, looseWrap } from '../src/coach.ts'

function novice(parts = 1, couplings = 2, claimed = true) {
  return new Progression({
    preparation: { hero: true, weapon: false },
    buildings: { hearth:3, home:4, stash:3, forge:4 },
    resources: { wood:1, scrap:2 },
    claimed: claimed ? ['hearth','home','forge'] : ['hearth','home'],
    workshop: { chapter:1, visited:['hearth','home','stash','forge'], sorties:2, parts, couplings },
    inventory: { equipped: { melee:'blade' }, items:[{ id:'blade', kind:'katana' }] },
    disciplines: { weapons: { katana: { practice:24, learned:[] } } },
  })
}
const house = (p:Progression) => campGoal(p,new FieldWork(true),SPAWN,'questboard').node?.kind
const reload = (p:Progression) => new Progression(JSON.parse(JSON.stringify(p.state)))

test('the first Forge badge and the locked Mission House lead to the same part with a Mastery point in reserve', () => {
  const p = novice()
  const before = JSON.stringify(p.state)
  assert.equal(house(p),'forge')
  assert.match(readinessLines(p)[1],/Forge.*Grip Wrap.*Gear/)
  assert.match(directory(p).find(e=>e.site==='forge')!.waiting!,/Craft Grip Wrap/)
  assert.equal(campNotice(p,'forge')?.target,undefined)
  assert.equal(JSON.stringify(p.state),before)
  assert.ok(p.forge('wrap'))
  const gear = reload(p)
  assert.equal(house(gear),'stash')
  assert.match(readinessLines(gear)[1],/^Gear.*Fit Grip Wrap/)
  assert.match(buildAdvice(gear,'questboard').lock,/^Gear.*Fit Grip Wrap/)
  assert.equal(campNotice(gear,'stash')?.label,'Fit Grip Wrap')
  assert.ok(gear.attachMod('blade','wrap',looseWrap(gear.state)!.id))
  const ready = reload(gear)
  assert.ok(ready.state.preparation.weapon)
  assert.ok(ready.state.workshop.calibrated)
  assert.equal(ready.state.workshop.couplings,1)
  assert.equal(ready.state.workshop.parts,0)
  assert.equal(campNotice(ready,'forge')?.target?.tab,'mastery')
  assert.doesNotMatch(buildAdvice(ready,'questboard').lock,/Grip Wrap/)
})

test('an unpaid part points to the Hearth and a stranded part to the free repair even after reloading', () => {
  const p = novice(0,0,false)
  assert.equal(house(p),'hearth')
  assert.match(readinessLines(p)[1],/Hearth.*Borrow My Hammer/)
  assert.ok(p.claimQuest('forge'))
  assert.ok(p.forge('wrap'))
  const g = reload(p)
  assert.ok(g.gripRepair)
  assert.equal(house(g),'forge')
  assert.match(campNotice(g,'forge')!.label,/Free repair/)
  assert.match(buildAdvice(g,'shop').lock,/Free repair/)
  assert.equal(campNotice(g,'forge')!.target,undefined)
  assert.ok(g.repairGrip())
  assert.equal(g.repairGrip(),false)
  assert.equal(campNotice(g,'forge')?.target?.tab,'mastery')
})

test('a shortfall does not promise a craft or hide an available Mastery point', () => {
  const p = novice(0)
  assert.equal(campNotice(p,'forge')?.target?.tab,'mastery')
  assert.match(readinessLines(p)[1],/expedition.*precision part/i)
  const missing = new Progression({...novice().state,resources:{wood:1,scrap:1}})
  assert.equal(campNotice(missing,'forge')?.target?.tab,'mastery')
  assert.match(readinessLines(missing)[1],/1\/2 scrap/)
  assert.equal(house(missing),'scrap')
})

test('the first preview uses the equipped blade when a second katana dropped', () => {
  const p = new Progression({...novice().state, inventory: {
    equipped: { melee:'second' },
    items: [{ id:'starter',kind:'katana' },{ id:'second',kind:'katana',rarity:'Rare' }],
  }})
  assert.ok(p.forge('wrap'))
  const blade = gripBlade(p.state.inventory)
  assert.equal(blade?.id,'second')
  assert.ok(p.attachMod(blade!.id,'wrap',looseWrap(p.state)!.id))
  const items = reload(p).state.inventory.items
  assert.ok(items.find(i=>i.id==='second')?.mods.wrap)
  assert.equal(items.find(i=>i.id==='starter')?.mods.wrap,undefined)
})
