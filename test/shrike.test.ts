import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { dive } from '../src/shrike.ts'
import { Foes } from '../src/foes.ts'
import { CameraRecoil, impactBeat } from '../src/reaction.ts'

function flight() {
  const sim = new CombatSim({
    route: true,
    expedition: true,
    profileLevel: 4,
    maxHealth: 200,
    autoPowers: { aura: 0, meteor: 0 },
  })
  sim.tick = 2400
  sim['spawnEnemy']('wing', 6)
  const bird = sim.enemies.find((e) => e.active)!
  assert.ok(bird.shrike)
  Object.assign(bird, { x: -6, y: 0, attackTimer: 0 })
  function step(ticks = 1) {
    for (let i = 0; i < ticks; i++) sim['updateEnemies']()
  }
  step()
  return { sim, bird, step }
}
test('gold lanes stay locked and a missed dive exposes the flyer for a counter', () => {
  const { sim, bird, step } = flight()
  assert.equal(bird.telegraph, dive.warning)
  assert.equal(sim.events.at(-1)?.message, 'Shrike')
  sim.player.y = 3
  step(48)
  assert.ok(bird.chargeTime)
  step(36)
  assert.ok(Math.abs(bird.x - (dive.reach - 6)) < 1e-6)
  assert.equal(bird.y, 0)
  assert.equal(sim.player.health, 200)
  assert.equal(bird.attackTimer, dive.cooldown)
  const hp = bird.health
  sim['hit'](bird, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.equal(hp - bird.health, 15)
})
test('a dive hits once and a timely guard brings the flyer down', () => {
  for (const block of [false, true]) {
    const { sim, bird, step } = flight()
    step(48)
    sim.player.blocking = block
    sim.player.aimX = -1
    sim['parryTimer'] = block ? 0.1 : 0
    step(36)
    if (block) {
      assert.ok(bird.crippled)
      assert.equal(bird.chargeTime, 0)
      assert.equal(sim.player.health, 200)
      assert.equal(sim.events.filter((e) => e.type === 'parry').length, 1)
    } else {
      assert.equal(sim.events.filter((e) => e.type === 'hurt').length, 1)
      assert.ok(sim.player.health < 200)
    }
  }
})
test('a wing shot cancels the dive and the next creature in the pool is an ordinary flyer', () => {
  const { sim, bird, step } = flight()
  step(54)
  assert.ok(bird.chargeTime)
  sim['hit'](bird, 2, 'rifle', 'physical', -1, 0, 'arm', 'rifle')
  assert.equal(bird.chargeTime, 0)
  assert.ok(bird.crippled)
  step(75)
  assert.equal(bird.z, 0)
  sim['releaseEnemy'](bird)
  sim['spawnEnemy']('wing', 4)
  assert.ok(bird.active)
  assert.equal(bird.shrike, false)
  assert.equal(bird.crippled, 0)
  assert.equal(bird.grazed, false)
})
test('induction follows posed bones briefly and reuses a fixed mesh during crowded hits', () => {
  const { bird } = flight()
  const foes = new Foes(256, 32)
  const bones = foes.batches.find((m) => m.name === 'foe-induction')!
  const blades = foes.batches.find((m) => m.name === 'foe-shrike-1')!
  foes.live(bird, 1, 1, 1 / 60)
  assert.equal(blades.count, 1)
  assert.equal(bones.count, 0)
  bird.statusElement = 'electric'
  bird.statusTime = 2.2
  foes.live(bird, 1, 1, 1 / 60)
  assert.ok(bones.count > 10)
  for (let i = 0; i < 100; i++) foes.live({ ...bird, id: i, kind: 'grunt', shrike: false }, 1, 2, 1 / 60)
  assert.equal(bones.count, bones.instanceMatrix.count)
  assert.ok(bones.instanceMatrix.array.every(Number.isFinite))
  assert.ok(bones instanceof THREE.InstancedMesh)
  foes.clear()
  bird.statusTime = 1
  foes.live(bird, 1, 2, 1 / 60)
  assert.equal(bones.count, 0)
  foes.dispose()
})
test('one finishing melee impulse wins over a crowd of normal hits without camera kick for misses', () => {
  const hit: CombatEvent = {
    type: 'hit',
    x: 0,
    y: 0,
    z: 0,
    power: 10,
    dx: 1,
    dy: 0,
    weapon: 'katana',
    element: 'physical',
    zone: 'core',
    source: 'katana',
  }
  const kill: CombatEvent = { ...hit, type: 'kill' }
  const beat = impactBeat([hit, hit, kill, hit])
  assert.equal(beat, kill)
  assert.equal(impactBeat([{ ...hit, type: 'attack' }]), undefined)
  assert.equal(impactBeat([kill, { ...hit, type: 'attack', message: 'execution' }]), undefined)
  const cam = new CameraRecoil()
  cam.blade(beat!)
  cam.advance(1 / 30)
  assert.ok(cam.x > 0.12 && cam.x < 0.22)
  cam.advance(0.5)
  assert.ok(Math.abs(cam.x) < 0.0001)
})
