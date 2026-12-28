import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, RUNE_GRADE, RUNE_XP, type Pickup } from '../src/combat.ts'

// Drive only the drop physics, with the hero far away unless a test moves him.
function lab(seed = 3) {
  const sim = new CombatSim({ seed }) as unknown as {
    player: { x: number; y: number }
    pickups: Pickup[]
    spawnPickup: (
      x: number,
      y: number,
      kind: Pickup['kind'],
      value: number,
      dx?: number,
      dy?: number,
      force?: number,
      rarity?: number,
    ) => void
    updatePickups: () => void
    xp: number
  }
  sim.player.x = 30
  sim.player.y = 0
  return sim
}

function flight(force: number, seed = 3) {
  const sim = lab(seed)
  sim.spawnPickup(0, 0, 'xp', 8, 1, 0, force, 0)
  const rune = sim.pickups.find((item) => item.active)!
  const spins = { x: false, y: false, z: false }
  let peak = 0
  let ticks = 0
  while (!rune.landed && ticks < 600) {
    const before = [rune.rx, rune.ry, rune.rz]
    sim.updatePickups()
    if (rune.rx !== before[0]) spins.x = true
    if (rune.ry !== before[1]) spins.y = true
    if (rune.rz !== before[2]) spins.z = true
    peak = Math.max(peak, rune.z)
    ticks++
  }
  for (let settle = 0; settle < 60; settle++) sim.updatePickups()
  return { rune, distance: Math.hypot(rune.x, rune.y), spins, peak, ticks }
}

test('every foe drops a rune of its own grade, and rarer runes are worth more', () => {
  assert.deepEqual(RUNE_GRADE, { grunt: 0, shooter: 1, wing: 1, seer: 2, ram: 2, brute: 3, boss: 4 })
  for (let grade = 1; grade < RUNE_XP.length; grade++) assert.ok(RUNE_XP[grade]! > RUNE_XP[grade - 1]!)
})

test('a killing blow throws its rune 0.1 to 2.5 m along the blow, farther the harder it lands', () => {
  let last = 0
  for (const force of [0, 0.25, 0.5, 0.75, 1]) {
    const throws = [3, 4, 5, 6, 7, 8].map((seed) => flight(force, seed))
    for (const { rune, distance } of throws) {
      assert.ok(distance >= 0.1 && distance <= 2.5, `force ${force} landed ${distance.toFixed(2)} m away`)
      assert.ok(rune.x > -0.05, 'the rune leaves along the blow, not back towards the hero')
    }
    const mean = throws.reduce((sum, entry) => sum + entry.distance, 0) / throws.length
    assert.ok(mean > last, `force ${force} should throw farther than the softer blow`)
    last = mean
  }
  assert.ok(last > 1.6, 'the hardest blows reach most of the way to 2.5 m')
})

test('a rune flips and spins on every axis in flight, bounces, then lies flat on the ground', () => {
  const { rune, spins, peak, ticks } = flight(0.8)
  assert.deepEqual(spins, { x: true, y: true, z: true })
  assert.ok(peak > 1, 'it pops up out of the foe before it falls')
  assert.ok(ticks > 30 && ticks < 120, 'gravity brings it down in well under two seconds')
  assert.ok(rune.bounces >= 2, 'it bounces at least once before it rests')
  assert.equal(rune.z, 0)
  const tilt = (angle: number) => Math.abs(Math.sin(angle))
  assert.ok(tilt(rune.rx) < 0.02 && tilt(rune.rz) < 0.02, 'it settles onto one of its flat faces')
})

test('runes are collected only once they touch down, and fly home to the hero who earned them', () => {
  const sim = lab()
  sim.player.x = 1
  sim.player.y = 0
  sim.spawnPickup(0, 0, 'xp', 8, 1, 0, 1, 0)
  const rune = sim.pickups.find((item) => item.active)!
  assert.equal(rune.claimed, true)
  let ticks = 0
  while (rune.active && rune.bounces === 0) {
    sim.updatePickups()
    assert.equal(sim.xp, 0, 'nothing is collected in mid-air')
    ticks++
  }
  // The hero walks away, yet the rune he earned still finds him.
  sim.player.x = 6
  for (let step = 0; step < 240 && rune.active; step++) sim.updatePickups()
  assert.equal(rune.active, false)
  assert.equal(sim.xp, 8)
})

test('a rune left behind waits on the ground until the hero comes for it', () => {
  const sim = lab()
  sim.spawnPickup(0, 0, 'xp', 12, 0, 1, 0.5, 1)
  const rune = sim.pickups.find((item) => item.active)!
  assert.equal(rune.claimed, false)
  for (let step = 0; step < 240; step++) sim.updatePickups()
  assert.ok(rune.active && rune.landed)
  sim.player.x = rune.x + 1
  sim.player.y = rune.y
  for (let step = 0; step < 120 && rune.active; step++) sim.updatePickups()
  assert.equal(rune.active, false)
  assert.equal(sim.xp, 12)
})

test('soft and heavy kills give one and two visible hops, one clink and a stationary final pose', () => {
  for (const force of [0, 1]) {
    const sim = new CombatSim({ seed: 3, profileLevel: 1 })
    const rune = sim['spawnPickup'](7, 3, 'xp', 8, 1, 0, force)!
    const crests = [0, 0, 0, 0]
    for (let i = 0; i < 150; i++) {
      sim['updatePickups']()
      crests[rune.bounces] = Math.max(crests[rune.bounces], rune.z)
    }
    assert.equal(rune.landed, true)
    assert.equal(rune.bounces, 2 + force, 'one final contact after all hops')
    assert.ok(crests[1] > 0.18 && crests[1] < crests[0])
    if (force) assert.ok(crests[2] > 0.04 && crests[2] < crests[1])
    assert.equal(sim.events.filter(e => e.type === 'rune').length, 1)
    const settled = { ...rune }
    sim['updatePickups']()
    assert.deepEqual(rune, settled)
  }
})

test('tempering a common foe upgrades its rune shell without changing awarded XP or launch rolls', () => {
  function drop(crowned: boolean) {
    const sim = new CombatSim({ seed: 3, profileLevel: 1 })
    sim['spawnEnemy']('grunt', 7)
    const foe = sim.enemies.find(enemy => enemy.active)!
    if (crowned) sim['crown'](foe, 'gale')
    sim['kill'](foe, 'katana', 'physical', 1, 0, 'core')
    const rune = sim.pickups.find(item => item.active && item.kind === 'xp')!
    return { rarity: rune.rarity, value: rune.value, spin: [rune.spinX, rune.spinY, rune.spinZ] }
  }
  const ordinary = drop(false)
  assert.equal(ordinary.rarity, 0)
  assert.deepEqual(drop(true), { ...ordinary, rarity: 3 })
})
