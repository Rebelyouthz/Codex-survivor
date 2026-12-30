import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { schoolStamp } from '../src/discipline.ts'
import { heroKit } from '../src/heroKit.ts'
import { packLimit, packStamp } from '../src/packNotes.ts'
import { Progression } from '../src/progression.ts'

for (const pin of ['school','pair'] as const) test('a holstered rifle pauses a pistol ' + pin + ' until Gear allows it', () => {
  let p = new Progression({
    buildings:{hearth:3,home:4,forge:4,observatory:4}, hero:{skills:['keen','harness']},
    inventory:{items:['pistol','rifle'].map(kind=>({id:kind,kind,level:1,tier:1,mods:{}})),equipped:{ranged:'pistol'}},
    workshop:{sorties:1}, homestead:{nights:1,ranks:{oven:1},active:'oven'},
    disciplines:{weapons:{pistol:{practice:28,learned:['grip','link']}}},
  })
  if (pin === 'pair') assert.ok(p.setFusion('pistol'))
  else assert.ok(p.trainWeapon({weapon:'pistol',change:'focus',expected:schoolStamp(p.state.disciplines,'pistol')}))
  assert.ok(p.packNote({peg:0,action:'save',expected:packStamp(p.state)}))
  assert.ok(p.setFusion('lightning') && p.equip('rifle'))
  p = new Progression(JSON.parse(JSON.stringify(p.state)))
  const note = p.state.homestead.pegs![0]!
  const apply = () => p.packNote({peg:0,action:'use',expected:packStamp(p.state)})
  assert.match(packLimit(p.state,note),/Equip the pistol/)
  assert.equal(apply(),false)
  assert.equal(p.state.workshop.fusion,'lightning')
  const s = new CombatSim({...heroKit(p),route:true})
  assert.match(s.fusionPool().ingredient('pistol').reason,/Equip the pistol/)
  assert.ok(p.reserve('pistol'))
  assert.equal(packLimit(p.state,note),'')
  assert.ok(apply())
  const ready = new CombatSim({...heroKit(p),route:true})
  assert.deepEqual(ready.loadout,['katana','rifle','pistol'])
  assert.equal(ready.fusionPool().ingredient('pistol').reason,'')
})
