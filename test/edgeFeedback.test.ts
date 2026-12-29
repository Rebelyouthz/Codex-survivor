import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { CombatEvent } from '../src/combat.ts'
import { LIMB, planDemise } from '../src/demise.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { reactionClip } from '../src/meshImpacts.ts'

test('low edges keep the same shin, depth and five support failures on each rig bank', () => {
  for (const edge of ['ring','saw'] as const) for (const side of [-1,1]) {
    const clips = new Set(), falls = new Set(), hits = new Set(), takes = new Set()
    for (let responseVariant=0; responseVariant<5; responseVariant++) {
      const powerId = edge === 'ring' ? 'aura' : 'bloodmill'
      const e: CombatEvent = { type:'kill', power:18, weapon:'katana', powerId, source:powerId, edge,
        dx:0, dy:1, x:1, y:1, z:.34, zone:'leg', section:'shin', limbPoint:.72,
        eccentricity:side, element:'electric', responseVariant }
      const m = new ContactMotion()
      m.read(e,1,0,1)
      assert.equal(m.node, side > 0 ? 14 : 11)
      assert.equal(m.load,'edge')
      assert.equal(m.reflex,'arc')
      const d = planDemise(e, {height:1.9, inside:'blood'}, 7, 1)
      assert.deepEqual(d.cuts,[{limb:side>0?LIMB.legR:LIMB.legL, at:.72*.77, delay:0}])
      assert.ok(d.shock > 0)
      clips.add(d.clip)
      falls.add(d.forward)
      hits.add(reactionClip('field','hit',e))
      takes.add(reactionClip('temple','death',e))
    }
    for (const group of [clips,falls,hits,takes]) assert.equal(group.size,5)
  }
})
