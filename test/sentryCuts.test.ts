import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { OMEN } from '../src/omens.ts'
import { CUT_REST, guards, holdsCut, insideCut } from '../src/sentryCuts.ts'

const breeds = ['acolyte','goblin','hollow','reptile','visitor','draugr'] as const
const close = (x:number,y:number) => assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)

function recruit(opening = false) {
  const sim = new CombatSim({seed:61,stage:1,trainingOpening:opening})
  sim['spawnEnemy']('grunt', .85)
  const [e] = sim['activeEnemies']
  Object.assign(e,{ x:sim.player.x+.85, y:sim.player.y, attackTimer:0, guise:'acolyte' })
  sim['updateEnemies']()
  return {sim,e}
}

test('rolling behind a committed blade avoids damage on the original contact tick', () => {
  for (const behind of [true,false]) {
    const {sim,e} = recruit()
    assert.equal(e.telegraph,.27)
    assert.equal(e.cutAngle,guards.acolyte!.halfAngle)
    if (behind) sim.player.x = e.x + .85
    const hp = sim.player.health
    for (let i=0;i<16;i++) sim['updateEnemies']()
    assert.equal(e.strikeX,-1)
    assert.equal(sim.player.health,hp)
    sim['updateEnemies']()
    assert.equal(e.telegraph,0)
    assert.equal(e.attackTimer,CUT_REST)
    assert.equal(sim.player.health===hp,behind)
    assert.ok(holdsCut(e))
    for (let i=0;i<9;i++) sim['updateEnemies']()
    assert.ok(!holdsCut(e))
    sim['releaseEnemy'](e)
    sim['spawnEnemy']('shooter',5)
    assert.equal(sim['activeEnemies'][0],e)
    assert.equal(e.cutAngle,0)
  }
  const {e} = recruit(true)
  assert.equal(e.telegraph,.48)
  assert.equal(e.cutAngle,0)
})

test('each grip draws the exact safe edge in one pooled footprint, with no view-dependent aim', t => {
  const view = new Actors(new Scene())
  t.after(() => view.dispose())
  const omens = view['omens']
  const geometry = omens.mesh.geometry
  const place = geometry.getAttribute('aPlace'), shape = geometry.getAttribute('aShape')
  const choices = breeds.map(guise => CombatSim.guardLesson({type:'melee',kind:'grunt',guise}))
  omens.begin(.01)
  for (let i=0;i<256;i++) {
    const sim = choices[i%choices.length]
    const [e] = sim['activeEnemies']
    view['drawWarning'](sim,e,0)
    assert.equal(shape.getX(i),OMEN.arc)
    close(place.getZ(i),-1)
    close(place.getW(i),0)
    close(shape.getY(i),sim.player.radius+e.radius+.5)
    const edge = shape.getZ(i)
    for (const sign of [-1,1]) for (const outside of [-1,1]) {
      const t = edge + .001 * outside
      assert.equal(insideCut(e,-Math.cos(t),sign*Math.sin(t),1),outside < 0)
    }
  }
  omens.finish()
  assert.equal(geometry.instanceCount,256)
  assert.equal(geometry.getAttribute('aPlace'),place)
  assert.equal(geometry.getAttribute('aShape'),shape)
})

test('later packs split around one centre line without an extra random draw, speed boost or early flank', () => {
  for (const stage of [1,2]) {
    const sim = new CombatSim({seed:77,stage,route:true})
    for (let i=0;i<3;i++) sim['spawnEnemy']('grunt',4.5,0)
    const p = sim.player
    for (const e of sim['activeEnemies']) Object.assign(e,{x:p.x-4.5,y:p.y})
    const seed = sim['randomState']
    sim['updateEnemies']()
    const sides = new Set<number>()
    const steps = sim['activeEnemies'].map(e => {
      sides.add(Math.sign(e.y-p.y))
      return Math.hypot(e.x-p.x+4.5,e.y-p.y)
    })
    assert.equal(steps.length,3)
    assert.ok(steps[0]>0)
    close(steps[0],steps[1])
    close(steps[1],steps[2])
    assert.equal(sides.size,stage===1 ? 1 : 3)
    assert.equal(sim['randomState'],seed)
  }
})
