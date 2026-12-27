import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { planDemise, LIMB } from '../src/demise.ts'
import { fallStyle } from '../src/reaction.ts'
import { SPECIES } from '../src/bestiary.ts'
import type { Cut } from '../src/techniques.ts'

function contact(cut: Cut, step: number) {
  const sim = new CombatSim({ seed: 820 })
  assert.ok(sim['spawnEnemy']('grunt', 1, 0))
  Object.assign(sim['activeEnemies'][0], { x: sim.player.x + 1, y: sim.player.y, health: 1 })
  sim['swing'](70, false, false, 1, 0, cut, step)
  for (const type of ['hit', 'kill']) {
    const event = sim.events.find(e => e.type === type)
    assert.ok(event)
    assert.equal(event.bladeCut, cut)
    assert.equal(event.bladeStep, step)
  }
  return sim.events.find(e => e.type === 'kill')!
}

test('the exact sword gesture reaches both contact and death, without forcing a cut on thrusts', () => {
  const stab = contact('stab', 5)
  const spin = contact('spin', 2)
  const draw = contact('draw', 1)
  const cross = contact('crosscut', 2)
  const names = new Set<string>()
  for (let seed = 0; seed < 80; seed++) {
    const perform = (e: CombatEvent) => planDemise(e, SPECIES.werewolf, seed, 1)
    const jab = perform(stab)
    assert.ok(!jab.cuts.length && !jab.slice)
    names.add(jab.name)
    const turn = perform(spin)
    const first = perform(draw)
    const second = perform(cross)
    assert.ok(turn.slice && first.slice && second.slice)
    assert.ok(Math.abs(turn.slice.z) < 0.3 && turn.slice.delay < first.slice.delay)
    assert.ok(Math.abs(second.slice.z) > 0.6 && second.cuts[0].delay < second.slice.delay)
    assert.ok(Math.abs(turn.spin) > Math.abs(first.spin))
    assert.ok(first.cuts.some(c => c.limb === LIMB.armL || c.limb === LIMB.armR))
    assert.deepEqual(second, perform(cross))
  }
  assert.equal(names.size, 2)
})

test('angle mirrors the return stroke, status and propulsion remain independent', () => {
  const cut = contact('crosscut', 2)
  const pose = (eccentricity: number) => planDemise(
    { ...cut, element: 'fire', eccentricity }, SPECIES.rake, 20, 1)
  assert.ok(pose(0.7).slice!.z > 0 && pose(-0.7).slice!.z < 0)
  assert.equal(pose(0.7).finish, 'seared')
  assert.notEqual(pose(0.7).cuts[0].limb, pose(-0.7).cuts[0].limb)
  const air = planDemise({ ...cut, source: 'air' }, SPECIES.rake, 20, 1)
  assert.ok(air.crush || air.slice?.y !== 1)
})

test('legacy bodies keep species-specific thrust reactions and separate by the swing plane', () => {
  const stab = contact('stab', 5)
  for (const enemyKind of ['wing', 'ram', 'brute', 'shooter', 'grunt', 'seer', 'boss'] as const) {
    const reactions = new Set(Array.from({ length: 20 }, (_, i) => fallStyle({ ...stab, enemyKind }, true, i)))
    assert.ok(reactions.size > 1)
    for (const pose of reactions) assert.ok(!['cleave', 'behead', 'split', 'sever'].includes(pose))
  }
  assert.equal(fallStyle(contact('spin', 2), true, 0), 'split')
  assert.equal(fallStyle(contact('draw', 1), true, 1), 'sever')
  assert.equal(fallStyle(contact('crosscut', 2), true, 0), 'cleave')
})
