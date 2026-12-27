import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import type { Ground } from '../src/arsenal.ts'
import { ArsenalView } from '../src/arsenalView.ts'
import { cardType } from '../src/cardPortrait.ts'
import { powerMetric } from '../src/cardMetrics.ts'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { TerrainPowerView } from '../src/terrainPowerView.ts'
import { TerrainPowers, TERRAIN_CARDS, type TerrainId } from '../src/terrainPowers.ts'

function arena(id: TerrainId, form = false, paired = false) {
  const foes: Enemy[] = [], hits: { key: number; tick: number; damage: number }[] = []
  function add(x: number, y = 0, kind: Enemy['kind'] = 'grunt') {
    const e = { x, y, z: 0, id: foes.length, active: true, kind, generation: 1, radius: 0.3,
      knockX: 0, knockY: 0, liftSpeed: 0, chill: 0, held: 0 } as Enemy
    foes.push(e)
    return e
  }
  const main = add(3)
  const g = {
    player: { x: 0, y: 0 }, live: true, tick: 0, area: 1, foes,
    path: () => 0, form: () => form, fused: () => paired, free: () => true,
    tuned: () => false, sign() {}, strike(e, damage) { hits.push({ key: e.id, tick: g.tick, damage }) },
  } satisfies Ground
  const fields = new TerrainPowers()
  assert.ok(fields.cast(id, 1, g))
  function advance(end = 200) {
    while (g.tick <= end) {
      fields.step(g)
      g.tick++
    }
  }
  return { fields, add, main, hits, advance, g }
}

test('terrain cards use the automatic slot, environmental frame and actual clock and damage of CombatSim', () => {
  for (const card of TERRAIN_CARDS) {
    const { id } = card
    assert.equal(card.kind, 'power')
    assert.equal(cardType(card), 'environment')
    for (const rank of [1, 4, 8]) {
      const sim = new CombatSim({ seed: 5, autoPowers: { [id]: rank } })
      sim['spawnTimer'] = 1e9
      for (const f of [...sim['activeEnemies']]) sim['releaseEnemy'](f)
      assert.ok(sim['spawnEnemy']('grunt', 6))
      const target = sim['activeEnemies'][0]
      target.health = target.maxHealth = 10000
      target.x = sim.player.x + 3
      target.y = sim.player.y
      target.held = 4
      let hits = 0, casts = 0, impacts = 0
      for (let i = 0; i < 114; i++) {
        sim.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false })
        for (const e of sim.events) {
          if (e.powerId !== id) continue
          if (e.type === 'hit') hits++
          if (e.type === 'power' && e.powerPhase === 'cast') casts++
          if (e.type === 'power' && e.powerPhase === 'impact') impacts++
        }
        if (sim.terrainPowers.active.length && casts === 1) {
          const p = sim.terrainPowers.active[0].p
          const metric = powerMetric(id, rank, {
            levels: {}, path: () => 0, area: sim['area'], multiplier: 1, recovery: 1, form: false, mask: 0,
          })
          assert.equal(p.damage, metric.damage)
          assert.equal(sim['powerWait'][id], p.wait)
        }
      }
      assert.equal(casts, 1, id)
      assert.equal(impacts, 1, id)
      assert.ok(hits > 0 && target.health < 10000, id)
    }
  }
})

test('Thornwake catches late ground crossings once per body generation, with boss immunity and Winter Briar chill', () => {
  const { main, hits, add, advance } = arena('bramble', false, true)
  const boss = add(3, 1, 'boss')
  const flyer = add(3, -1)
  flyer.z = 2
  advance(15)
  assert.ok(main.held && main.chill)
  assert.equal(boss.held, 0)
  assert.equal(flyer.held, 0)
  main.generation++
  flyer.z = 0
  advance()
  assert.deepEqual(hits.map(hit => hit.key), [1, 0, 2, 0])
})

test('Boiling Vent telegraphs at a fixed point, launches and then bursts again for 45%', () => {
  const { main, hits, add, advance } = arena('geyser', true)
  const boss = add(3, 1, 'boss')
  main.x = 8
  advance(19)
  assert.equal(hits.length, 0)
  advance(21)
  assert.equal(boss.liftSpeed, 0)
  assert.equal(main.liftSpeed, 0)
  main.x = 3
  advance()
  assert.ok(main.liftSpeed > 0)
  assert.equal(hits[1].damage, hits[0].damage * 0.45)
})

test('Meridian Ray only hits once in each sweep and cannot reach foes behind it', () => {
  const { hits, add, advance } = arena('sundial', true)
  add(-3)
  advance()
  assert.deepEqual(hits.map(h => h.key), [0, 0])
  assert.ok(hits[0].damage > hits[1].damage)
})

test('Fen Breath drags, slows and pulses three times. Glacier Run covers extra lanes without stacked hits', () => {
  const bog = arena('mire', true)
  const stray = bog.add(4)
  bog.advance()
  assert.ok(stray.slowed && stray.knockX < 0)
  assert.deepEqual(bog.hits.filter(h => h.key === 1).map(h => h.tick), [4, 30, 56])
  const fall = arena('avalanche', true)
  fall.add(5.5, 2.8)
  fall.advance()
  assert.deepEqual(fall.hits.map(h => h.key), [0, 1])
})

test('terrain batches follow the combat clock, stay finite and disappear on room transition', () => {
  const solid = new THREE.MeshStandardMaterial(), shelf = new ArsenalView(solid)
  const view = new TerrainPowerView(solid, shelf)
  for (const { id } of TERRAIN_CARDS) {
    const { fields, advance } = arena(id, true)
    let visible = 0
    for (let t = 0; t < 142; t++) {
      advance(t)
      shelf.begin()
      view.field(fields.active, t)
      if (!view.root.visible) continue
      for (const mesh of view.root.children as THREE.InstancedMesh[]) {
        if (!mesh.visible) continue
        assert.ok(mesh.instanceMatrix.array.subarray(0, mesh.count * 16).every(Number.isFinite))
        visible++
      }
    }
    assert.ok(visible > 0, id)
    fields.clear()
    view.field(fields.active, 0)
    assert.equal(view.root.visible, false)
  }
  view.dispose()
  shelf.dispose()
  solid.dispose()
})
