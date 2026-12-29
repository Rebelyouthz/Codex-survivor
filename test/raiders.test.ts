import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { arrival } from '../src/bestiary.ts'
import { RAIDERS, RAIDER_FIRST, RAIDER_GAP, THORN_HEIGHT, THORN_SPEED, needleLanes, raiderAt, type Raider } from '../src/raiders.ts'

function field(options: CombatOptions = {}) {
  const sim = new CombatSim({ seed: 17, route: true, stage: 2, expedition: true, profileLevel: 4, ...options })
  Object.assign(sim.player, { x: 0, y: 0, health: 500, maxHealth: 500, invulnerable: 0 })
  return sim
}

function spawn(sim: CombatSim, role: Raider, pack = false) {
  const { kind } = RAIDERS[role]
  sim.tick = Math.max(sim.tick, 180 * 60)
  const until = sim.tick + 60
  while (sim.tick < until && raiderAt(kind, sim.tick, 17, sim.realm) !== role) sim.tick++
  assert.ok(sim.tick < until)
  assert.ok(sim['spawnEnemy'](kind, 5, pack ? 1 : undefined))
  const e = sim['activeEnemies'].at(-1)!
  sim['dressRaider'](e)
  return e
}

test('ordinary wave slots, spawn RNG, health and hitboxes are unchanged over four minutes', () => {
  function run(enabled: boolean) {
    const sim = field()
    if (!enabled) sim['nextRaider'] = Infinity
    const waves: number[][] = [], roles: Raider[] = []
    let last = -Infinity
    while (sim.tick < 240 * 60) {
      sim.tick++
      sim['updatePacing']()
      for (let i = sim.enemyCount - 1; i >= 0; i--) {
        const foe = sim['activeEnemies'][i]!
        waves.push([sim.tick, foe.x, foe.y, foe.maxHealth, foe.radius])
        if (foe.raider) {
          assert.ok(!foe.temper && !foe.swarm && !foe.denizen)
          assert.ok(sim.tick >= RAIDER_FIRST && sim.tick >= arrival(foe.breed!, sim.realm) * 60)
          assert.ok(sim.tick - last >= RAIDER_GAP)
          last = sim.tick
          roles.push(foe.raider)
        }
        sim['releaseEnemy'](foe)
      }
    }
    return { waves, roles }
  }
  const enabled = run(true)
  assert.deepEqual(enabled.waves, run(false).waves)
  assert.deepEqual(new Set(enabled.roles), new Set(['fencer', 'thornbinder']))
  assert.ok(enabled.roles.length < enabled.waves.length * .05)
})

test('no raiders before the rig is due, when it is unavailable, in packs or in training', () => {
  for (let tick = 0; tick < arrival('grey', 1) * 60; tick++) {
    assert.equal(raiderAt('shooter', tick, 6, 1), undefined)
    if (tick < RAIDER_FIRST) assert.equal(raiderAt('grunt', tick, 6, 1), undefined)
  }
  for (const role of ['fencer', 'thornbinder'] as const) {
    assert.equal(spawn(field({ creatureReady: (_body, exact) => !exact }), role).raider, undefined)
    assert.equal(spawn(field({ trainingOpening: true }), role).raider, undefined)
  }
  assert.equal(spawn(field(), 'fencer', true).raider, undefined)
})

test('a variant keeps its slot’s original rune roll and only announces its name once', () => {
  for (const role of ['fencer', 'thornbinder'] as const) {
    function drop(enabled: boolean) {
      const sim = field({ creatureReady: (_body, exact) => !exact || enabled })
      const foe = spawn(sim, role)
      if (enabled) {
        assert.equal(foe.breed, RAIDERS[role].body)
        assert.equal(foe.guise, undefined)
        assert.equal(sim.events.find(e => e.source === role)?.message, RAIDERS[role].name)
      }
      sim['kill'](foe, 'pistol', 'physical', 1, 0, 'core')
      const xp = sim.pickups.find(p => p.active && p.kind === 'xp')!
      assert.ok(xp)
      sim.events.length = 0
      sim.tick += RAIDER_GAP
      assert.equal(spawn(sim, role).raider, enabled ? role : undefined)
      assert.ok(!sim.events.some(e => e.source === role))
      return [xp.value, xp.rarity]
    }
    assert.deepEqual(drop(true), drop(false))
  }
})

function aim(role: Raider, distance: number, options?: CombatOptions) {
  const sim = field(options)
  const foe = spawn(sim, role)
  Object.assign(foe, { x: 0, y: 0, attackTimer: 0 })
  sim.player.x = distance
  sim['updateEnemies']()
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      sim.tick++
      sim['updateEnemies']()
    }
  }
  return { sim, foe, step }
}

test('a Fencer commits to a low straight dash, never tracks an early sidestep or hits twice', () => {
  for (const sidestep of [false, true]) {
    const { sim, foe, step } = aim('fencer', 3)
    const end = foe.strikeReach!
    assert.equal(foe.strike, 0)
    assert.ok(foe.telegraph > .9)
    if (sidestep) sim.player.y = 1.5
    let contacts = 0, highest = 0
    for (let t = 0; t < 63; t++) {
      const hp = sim.player.health
      sim.player.invulnerable = 0
      step(1)
      if (sim.player.health < hp) contacts++
      highest = Math.max(highest, foe.z)
    }
    assert.equal(contacts, sidestep ? 0 : 1)
    assert.ok(highest > .1 && highest <= .14)
    assert.ok(Math.abs(foe.x - end) < 1e-6 && foe.y === 0 && foe.z === 0)
  }
})

test('close range uses a short blade fan instead, both blades can be parried', () => {
  for (const distance of [1, 3]) {
    const { sim, foe, step } = aim('fencer', distance)
    assert.equal(foe.strike, distance === 1 ? 1 : 0)
    Object.assign(sim.player, { blocking: true, aimX: -1, aimY: 0 })
    sim['parryTimer'] = .18
    step(60)
    assert.equal(sim.player.health, 500)
    assert.ok(foe.stagger! > 0 && foe.health < foe.maxHealth)
    assert.equal(foe.strike, undefined)
  }
})

test('the two darts are real travelling shots on the original crossing lines, not instant damage', () => {
  for (const sidestep of [false, true]) {
    const { sim, foe, step } = aim('thornbinder', 6)
    const lanes = foe.needles!
    assert.equal(lanes.length, 2)
    assert.ok(lanes[0].y * lanes[1].y < 0 && foe.telegraph > 1)
    if (sidestep) sim.player.y = 2
    step(61)
    assert.equal(sim['activeProjectiles'].length, 0)
    step(1)
    assert.equal(sim.player.health, 500)
    assert.equal(foe.needles, undefined)
    const shots = sim['activeProjectiles']
    assert.equal(shots.length, 2)
    for (const [i, p] of shots.entries()) {
      const lane = lanes[i]
      assert.deepEqual([p.x, p.y, p.z, p.vx, p.vy], [lane.x, lane.y, THORN_HEIGHT, lane.dx * THORN_SPEED, lane.dy * THORN_SPEED])
      assert.equal(p.element, 'poison')
      assert.equal(sim['killingBlow'](undefined, p), RAIDERS.thornbinder.name)
      assert.ok(Math.abs((6 - p.x) * p.vy + p.y * p.vx) < 1e-6)
      assert.ok(Math.abs(THORN_SPEED * p.life + p.radius - RAIDERS.thornbinder.strikes[0].reach) < 1e-6)
    }
    for (let i = 0; i < 80; i++) {
      sim.tick++
      sim['updateProjectiles']()
    }
    assert.equal(shots.length, 0)
    assert.equal(sim.player.health < 500, !sidestep)
  }
})

test('cover blocks only the obstructed dart and interrupted casts cannot leak out of a recycled slot', () => {
  const one = aim('thornbinder', 6, { blastBlocked: (_x, _y, _u, v) => v > 0 })
  assert.equal(one.foe.needles?.length, 1)
  one.step(63)
  assert.equal(one.sim['activeProjectiles'].length, 1)
  const interrupted = aim('thornbinder', 6)
  interrupted.sim['hit'](interrupted.foe, 37, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.equal(interrupted.foe.strike, undefined)
  interrupted.step(65)
  assert.ok(interrupted.foe.active)
  assert.equal(interrupted.sim['activeProjectiles'].length, 0)
  const { sim, foe } = aim('thornbinder', 6)
  sim['releaseEnemy'](foe)
  sim['spawnEnemy']('grunt', 4)
  assert.equal(sim['activeEnemies'][0], foe)
  assert.ok(!foe.raider && !foe.needles && !foe.breed)
  for (const lane of needleLanes(foe, foe))
    assert.ok(Math.abs(Math.hypot(lane.dx, lane.dy) - 1) < 1e-6)
})
