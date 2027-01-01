import { heroKit } from '../src/heroKit.ts'
import { Progression } from '../src/progression.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SwordInput } from '../src/techniques.ts'
import { CombatSim } from '../src/combat.ts'
import { swordPeriod, swordTicks } from '../src/swordChain.ts'
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
test('reversals cross the dead zone without accumulating false turns', () => {
  const keys = ['spin', 'crosscut', 'risingcut', 'plunge']
  const s = new SwordInput()
  s.sample(1, 1, 0, keys)
  s.sample(6, -1, 0, keys)
  assert.equal(s.take(7), 'crosscut')
  assert.equal(s.take(8), '')
  s.sample(9, 1, 0, keys)
  s.sample(12, 0, -1, keys)
  assert.equal(s.take(14), 'rising')
  s.sample(16, 1, 0, keys)
  s.sample(18, 0, 1, keys)
  assert.equal(s.take(19), 'plunge')
  for (let i = 0; i < 18; i++) s.sample(50 + i, Math.cos(i * 0.32), Math.sin(i * 0.32), keys)
  assert.equal(s.take(70), 'spin')
})
test('actual katana attacks obey chain unlocks and reset after inactivity', () => {
  const sim = new CombatSim({ skills: ['fourth', 'fifth'] })
  const actions = []
  for (let i = 0; i < 250; i++) {
    sim.step(aim)
    for (const a of sim.events) if (a.type === 'attack' && a.weapon === 'katana') actions.push(a.message)
  }
  assert.deepEqual(actions, [undefined, undefined, 'rising', undefined, 'stab'])
  for (let i = 0; i < 22; i++) sim.step({ ...aim, attack: false })
  sim.step(aim)
  assert.equal(sim['katanaChain'], 1)
})
test('a learned execution requires an explicit press near a weakened elite and preserves charge', () => {
  const sim = new CombatSim({ skills: ['execution'], autoPowers: { aura: 0 } })
  sim['spawnEnemy']('brute', 2)
  const e = sim.enemies.find((e) => e.active)!
  e.health = e.maxHealth * 0.24
  sim.step({ ...aim, attack: false })
  assert.ok(sim.canExecute && e.active)
  sim.step({ ...aim, attack: false, special: true })
  assert.ok(!sim.canExecute && !e.active)
  assert.ok(sim.events.some((e) => e.message === 'execution'))
  assert.ok(sim.player.specialCooldown > 0)
})
test('rounds inherit pass-through, split and reserve upgrades without consuming extra ammo', () => {
  const sim = new CombatSim({ primary: 'pistol', skills: ['piercer', 'sling'] })
  sim.cardLevels.split = 2
  sim.cardLevels.pierce = 2
  const before = sim.player.magazine
  sim.step(aim)
  const live = sim.projectiles.filter((s) => s.active && s.friendly)
  assert.equal(live.length, 3)
  assert.ok(live.every((s) => s.hitsRemaining === 4))
  assert.equal(sim.player.magazine, before - 1)
  assert.ok(sim.player.reserve > new CombatSim({ primary: 'pistol' }).player.reserve)
})
test('repeat picks stack on the selected weapon only', () => {
  function upgrade(branch?: 'focus' | 'rapid') {
    // This seed offers both paths on the second pistol draw.
    const sim = new CombatSim({ seed: 34, profileLevel: 2, expedition: true, route: true, unlockedManuals: [] })
    sim['drawCards']()
    sim.status = 'cards'
    assert.ok(sim.chooseCard('pistol'))
    sim['drawCards']()
    sim.status = 'cards'
    assert.ok(sim.chooseCard('pistol', branch))
    sim.step(aim)
    return sim
  }
  const normal = upgrade(),
    focus = upgrade('focus'),
    rapid = upgrade('rapid')
  assert.ok(focus['weaponScale']('pistol') > normal['weaponScale']('pistol'))
  assert.equal(focus['weaponScale']('katana'), normal['weaponScale']('katana'))
  assert.ok(rapid['attackTimer'] < normal['attackTimer'])
})
test('scenery impact fragments and staggers nearby targets once per cooldown', () => {
  const sim = new CombatSim({
    primary: 'pistol',
    skills: ['splinter', 'quarry'],
    traceScenery: () => 0.1,
    autoPowers: { aura: 0 },
  })
  sim['spawnEnemy']('brute', 2)
  const e = sim.enemies.find((e) => e.active)!
  e.x = 1
  e.y = 1
  sim.step(aim)
  assert.ok(sim.events.some((e) => e.source === 'splinter'))
  assert.ok(e.knockY > 0)
})
test('the last map guardian releases a red mythical rune', () => {
  const sim = new CombatSim({ stage: 3, skills: ['execution'], autoPowers: { aura: 0 } })
  sim['spawnEnemy']('boss', 2)
  const e = sim.enemies.find((e) => e.active)!
  e.health = e.maxHealth * 0.05
  sim.step({ ...aim, special: true, attack: false })
  assert.ok(sim.pickups.some((p) => p.active && p.kind === 'xp' && p.rarity === 5 && p.value === 210))
})

test('all chain lengths preserve opening cuts, rate and wrapping, even with attack speed upgrades', () => {
  for (const len of [3, 4, 5, 6, 7])
    for (const speed of [1, 1.8, 2.4]) {
      const sim = new CombatSim({ attackSpeed: speed, skills: ['fourth', 'fifth', 'crosscut', 'spin'].slice(0, len - 3) })
      const steps = []
      const contact = (n: number) => {
        let ticks = 0
        for (let i = 0; i < n; i++) ticks += swordPeriod(i % len + 1, len, swordTicks(speed))
        return Math.max(0, Math.ceil(ticks - 1e-8))
      }
      for (let i = 0; i < contact(len + 1); i++) {
        sim.step(aim)
        const evt = sim.events.find((a) => a.type === 'attack' && a.weapon === 'katana')
        if (evt) {
          assert.equal(i, contact(steps.length))
          assert.equal(evt.bladePeriod, (contact(steps.length + 1) - i) / 60)
          steps.push(evt.bladeStep)
          assert.equal(sim.nextBladeStep, (steps.length % len) + 1)
        }
      }
      assert.deepEqual(steps, [...Array.from({ length: len }, (_, i) => i + 1), 1])
      sim.step({ ...aim, attack: false })
      assert.equal(sim.nextBladeStep, 0)
    }
})

test('Salisbury needs two short chains at first and four cuts with a honed blade. Runners need a follow-through', () => {
  const game = new Progression()
  assert.ok(game.findBlade())
  const fresh = { ...heroKit(game), expedition: true, route: true }
  for (const [opts, cuts] of [[{ pursuit: true }, 3], [fresh, 6], [{ ...fresh, skills: ['keen'] }, 5],
    [{ ...fresh, skills: ['keen'], bonuses: { katana: { damage: 1.18, speed: 1, precision: 1, magazine: 0 } } }, 4]] as const) {
    const s = new CombatSim(opts)
    s['spawnEnemy']('grunt', 1)
    const e = s.enemies.find((e) => e.active)!
    Object.assign(e, { x: 1.2, y: 0 })
    if (cuts > 3) {
      assert.equal(e.maxHealth, 56)
      assert.equal(s.player.maxHealth, 76)
    }
    const beats = [0, 51, 95, 150, 201, 245]
    for (let t = 0; t < beats[cuts - 1]; t++) s.step(aim)
    assert.ok(e.active && e.health < e.maxHealth)
    s.step(aim)
    assert.ok(!e.active)
  }
  const s = new CombatSim(fresh)
  s.tick = 2300
  s['spawnEnemy']('wing', 1.5)
  const wing = s.enemies.find((e) => e.shrike)!
  Object.assign(wing, { health: 10, x: 1.5, y: 0, chargeTime: 0.3, chargeX: -1, chargeY: 0 })
  s.step(aim)
  const kill = s.events.find((e) => e.type === 'kill' && e.enemyKind === 'wing')
  assert.ok(kill)
  assert.equal(kill.diveX, -1)
  assert.equal(kill.defeatedRadius, 0.41)
  assert.ok(!wing.active || wing.generation !== kill.targetGeneration)
  const pack = new CombatSim({ ...fresh, seed: 1234 })
  pack.tick = 1100
  for (let t = 0; t < 500 && !pack.enemies.some((e) => e.swarm); t++) pack.step({ ...aim, attack: false })
  const runners = pack.enemies.filter((e) => e.swarm)
  assert.equal(runners.length, 3)
  for (const [i, e] of runners.entries()) Object.assign(e, { x: 1.6, y: (i - 1) * 0.45 })
  pack.step(aim)
  assert.ok(runners.every((e) => e.active && e.health < e.maxHealth))
  for (let t = 0; t < 51; t++) pack.step(aim)
  assert.ok(runners.every((e) => e.active && e.health < 5))
  for (let t = 0; t < 44; t++) pack.step(aim)
  assert.ok(runners.every((e) => !e.active))
  pack['spawnEnemy']('grunt', 3)
  assert.ok(runners.some((e) => e.active && !e.swarm && e.radius === 0.45))
})

test('Crescendo still fires after every three regular cuts when the chain has five steps', () => {
  const s = new CombatSim({ expedition: true, skills: ['crescendo', 'fourth', 'fifth'] })
  const beats = []
  let swings = 0
  for (let i = 0; i < 50 * 10; i++) {
    s.step(aim)
    for (const e of s.events) {
      if (e.type === 'attack' && e.bladeStep) swings++
      if (e.type === 'power' && e.powerId === 'nova') beats.push(swings)
    }
  }
  assert.deepEqual(beats, [3, 6, 9])
})
