import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SwordInput } from '../src/techniques.ts'
import { CombatSim } from '../src/combat.ts'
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
  for (let i = 0; i < 80; i++) {
    sim.step(aim)
    for (const a of sim.events) if (a.type === 'attack' && a.weapon === 'katana') actions.push(a.message)
  }
  assert.deepEqual(actions, [undefined, undefined, 'rising', undefined, 'stab'])
  for (let i = 0; i < 48; i++) sim.step({ ...aim, attack: false })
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
    const sim = new CombatSim({ profileLevel: 2, expedition: true, route: true, unlockedManuals: [] })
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
