import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { Conduction, discharge, electricRound, roundStatus } from '../src/electric.ts'
import { planDemise } from '../src/demise.ts'
import { SPECIES } from '../src/bestiary.ts'
import { Foes } from '../src/foes.ts'

const shot: CombatEvent = {
  type: 'hit', source: 'pistol', weapon: 'pistol', element: 'electric', zone: 'arm', eccentricity: -0.75,
  targetId: 0, targetGeneration: 1, enemyKind: 'grunt', x: 2, y: 1, z: 1, dx: 1, dy: 0, power: 18,
}
const bolt: CombatEvent = { ...shot, source: 'lightning', powerId: 'lightning' }

test('a power, pet or native bolt cannot inherit electric ammunition from the held weapon', () => {
  assert.ok(electricRound(shot))
  for (const e of [bolt, { ...shot, source: 'pet' }, { ...shot, powerId: 'shock' as const },
    { ...shot, weapon: 'storm' as const, source: 'storm' }]) assert.equal(discharge(e), 0)
  assert.ok(discharge({ ...shot, source: 'smg', weapon: 'smg' }) < discharge(shot))
  assert.ok(discharge({ ...shot, source: 'shotgun', weapon: 'shotgun' }) > discharge(shot))
})

test('current tracks the right wound independently of cooling and resets on reuse', () => {
  const charge = new Conduction()
  for (let i = 0; i < 4; i++) {
    charge.strike(bolt)
    charge.strike(shot, i)
    const value = -Math.fround(charge.signal(0))
    assert.equal(Math.floor(value), i)
    assert.ok(value > i)
    charge.step(0.35)
    assert.equal(charge.signal(0), 0)
    assert.ok(charge.scar > 0.6)
    charge.step(1.2)
    assert.equal(charge.scar, 0)
  }
  charge.strike(bolt)
  charge.strike(shot, 3)
  charge.strike({ ...shot, element: 'physical' }, 3)
  assert.equal(charge.current, 0)
  charge.clear()
  assert.equal(charge.scar + charge.current + charge.wound, 0)
})

test('lightning chars a falling creature while an electric shot keeps the gun’s fall', () => {
  for (let seed = 0; seed < 100; seed++) {
    const chain = planDemise(bolt, SPECIES.rake, seed, 3)
    assert.ok(chain.char >= 0.85 && chain.shock > 0)
    for (const weapon of ['shotgun', 'smg', 'pistol', 'rifle'] as const) {
      const hit = { ...shot, weapon, source: weapon }
      const round = planDemise(hit, SPECIES.rake, seed, 3)
      assert.equal(round.shock, 0)
      assert.deepEqual(round, planDemise({ ...hit, element: 'physical' }, SPECIES.rake, seed, 3))
    }
  }
})

test('one local arc per foe, bounded under sustained fire, no full-body flash or stale slots', (t) => {
  const foes = new Foes(128, 1)
  t.after(() => foes.dispose())
  const local = foes.batches.find(m => m.name === 'foe-current')!
  const skeleton = foes.batches.find(m => m.name === 'foe-induction')!
  const chest = foes.batches.find(m => m.name === 'foe-grunt-chest')!
  const enemy = new CombatSim().enemies[0]
  Object.assign(enemy, { generation: 1, kind: 'grunt', radius: 0.4, health: 20, maxHealth: 20,
    statusElement: 'electric', statusWeapon: 'pistol', statusTime: 2.2 })
  assert.ok(roundStatus(enemy))
  for (let id = 0; id < 128; id++) {
    foes.hit({ ...shot, targetId: id })
    foes.live({ ...enemy, id }, 0, 0, 1 / 60)
  }
  assert.equal(local.count, local.instanceMatrix.count)
  assert.ok(local.instanceMatrix.array.every(Number.isFinite))
  assert.equal(skeleton.count, 0)
  for (const mesh of foes.batches) mesh.count = 0
  enemy.statusPower = 'lightning'
  foes.hit(bolt)
  foes.live(enemy, 0, 0.3, 0.3)
  assert.ok(skeleton.count > 10)
  assert.equal(local.count, 0)
  for (const mesh of foes.batches) mesh.count = 0
  enemy.statusTime = 1.8
  foes.live(enemy, 0, 0.4, 0.1)
  assert.equal(skeleton.count, 0)
  assert.ok(chest.instanceColor!.array[0] < -0.5)
  for (const mesh of foes.batches) mesh.count = 0
  enemy.generation++
  enemy.statusTime = 0
  foes.hit(shot)
  foes.live(enemy, 0, 0.5, 0.1)
  assert.equal(chest.instanceColor!.array[0], 0)
  assert.equal(local.count + skeleton.count, 0)
})
