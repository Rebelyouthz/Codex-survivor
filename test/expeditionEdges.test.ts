import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, SEAL_KILLS, SEAL_SECONDS, type CardChoice } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { SunRack } from '../src/sunCombat.ts'

test('recycling a bullet clears its contact history, exit wounds and spent piercing budget', () => {
  const sim = new CombatSim({ primary: 'pistol', seed: 11 })
  const ids: number[] = []
  for (let i = 0; i < 3; i++) {
    sim['spawnEnemy']('grunt', 6, 0)
    const enemy = sim['activeEnemies'].at(-1)!
    Object.assign(enemy, { x: 1.6 + i * 1.35, y: 0, health: 900, maxHealth: 900 })
    ids.push(enemy.id)
  }
  function shot(rank: number) {
    sim.cardLevels.pierce = rank
    sim.events.length = 0
    const bullet = sim['fireFriendly'](0, 100, 'pistol', 'physical')!
    for (let i = 0; i < 48 && bullet.active; i++) sim['updateProjectiles']()
    assert.ok(!bullet.active)
    const hits = sim.events.filter((e) => e.type === 'hit')
    assert.deepEqual(hits.map((e) => e.targetId), ids.slice(0, rank + 1))
    assert.deepEqual(hits.map((e) => e.exitX !== undefined), hits.map((_, i) => i < rank))
    return bullet
  }
  const first = shot(2)
  assert.equal(shot(0), first)
  assert.equal(shot(1), first)
})

test('rejected tuning leaves the hand intact and the committed build controls actual shot damage and cadence', () => {
  function tuned(force: number) {
    const sim = new CombatSim({ primary: 'pistol', seed: 4 })
    const choice: CardChoice = {
      id: 'pistol', title: 'Pistol', description: '', rarity: 'Rare', kind: 'manual', level: 3, nextLevel: 4,
    }
    sim.status = 'cards'
    sim.cardChoices = [choice]
    const before = sim.allocation('pistol')
    assert.ok(!sim.chooseCard('pistol', 'focus', { form: true, force: 1, tempo: 0 }))
    assert.deepEqual(sim.allocation('pistol'), before)
    assert.equal(sim.status, 'cards')
    assert.equal(sim.cardChoices[0], choice)
    const draft = { form: false, force, tempo: 2 - force }
    assert.ok(sim.chooseCard('pistol', 'focus', draft))
    draft.tempo = 100
    assert.deepEqual(sim.allocation('pistol'), { form: false, force, tempo: 2 - force })
    sim.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true })
    return { damage: sim['activeProjectiles'][0].damage, delay: sim['attackDuration'] }
  }
  const power = tuned(1), rapid = tuned(0)
  assert.ok(power.damage > rapid.damage)
  assert.ok(power.delay > rapid.delay)
})

test('each passage starts a fresh timeout but retains cumulative kills and accepts at most one action per tick', () => {
  const sim = new CombatSim({ stage: 4, expedition: true, route: true })
  function approach() {
    const obj = sim.activeObjective!
    Object.assign(sim.player, { x: obj.x, y: obj.y })
    return obj
  }
  function complete() {
    const obj = approach()
    for (let i = 0; i < obj.target; i++) {
      sim.tick++
      assert.ok(sim.interact())
      assert.ok(!sim.interact())
    }
    assert.ok(obj.complete)
  }
  complete() // rune
  const first = approach()
  sim.tick = SEAL_SECONDS * 60 - 1
  sim.kills = sim.passageGoal(first) - 1
  assert.ok(!sim.interact())
  complete() // first action exactly at the timeout
  const entry = sim.tick
  complete() // ore
  const second = approach()
  assert.equal(sim.passageGoal(second), Math.round(SEAL_KILLS[1] * 1.36))
  sim.tick = entry + SEAL_SECONDS * 60 - 1
  sim.kills = sim.passageGoal(second) - 1
  assert.ok(!sim.interact())
  assert.equal(second.progress, 0)
  sim.kills++
  assert.ok(sim.interact())
  assert.equal(second.progress, 1)
})

test('the last side room can be retried after a refused save without duplicating rewards or advancing early', () => {
  const start = new Progression()
  start.findBlade()
  start.finishRun({ stage: 1, xp: 50, outcome: 'victory' })
  assert.ok(start.beginPath(1, 'trail'))
  assert.ok(start.bankRoom('trail', 0))
  assert.ok(start.bankRoom('trail', 1))
  let denied = true
  const game = new Progression(start.state, () => {
    if (denied) throw Error('write refused')
  })
  const before = game.state
  assert.throws(() => game.bankRoom('trail', 2), /write refused/)
  assert.equal(game.state, before)
  assert.ok(!game.takeStone('trail', 0))
  denied = false
  assert.ok(game.bankRoom('trail', 2))
  const restored = new Progression(game.state)
  assert.ok(!restored.bankRoom('trail', 2))
  assert.equal(restored.state.paths.fragments, before.paths.fragments + 1)
  assert.equal(restored.state.paths.dies, before.paths.dies + 1)
  assert.equal(restored.state.broodPins, before.broodPins + 1)
  assert.ok(!restored.beginPath(1, 'next', 1))
  assert.ok(restored.takeStone('trail', 0))
  assert.ok(!restored.takeStone('trail', 0))
  assert.ok(restored.beginPath(1, 'next', 1))
})

test('Sun Gate keeps ammo, elements and penetration on the correct weapon through an automatic swap and shared reload', () => {
  const rack = new SunRack({
    starter: 'crossbow', skills: ['harness'], reserveWeapon: 'longbow',
    weaponAmmo: { crossbow: 'armor', longbow: 'fire' }, patterns: { crossbow: { barrel: true } },
  })
  function profile() {
    const { gun, round, element, carry } = rack.active
    return [gun, round, element, carry.length]
  }
  const bolt = ['crossbow', 'armor', 'physical', 4]
  assert.deepEqual(profile(), bolt)
  for (const slot of rack.slots) slot.ammo = 1
  assert.ok(rack.fire())
  rack.step(1 / 60)
  assert.deepEqual(profile(), ['longbow', 'fire', 'fire', 0])
  assert.ok(rack.fire())
  rack.step(1 / 60)
  assert.ok(rack.reload > 0)
  assert.ok(!rack.fire())
  rack.step(rack.reload)
  assert.deepEqual(profile(), bolt)
  for (const slot of rack.slots) assert.equal(slot.ammo, slot.max)
  assert.ok(rack.fire())
})
