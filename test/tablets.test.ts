import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { FLIGHT } from '../src/flies.ts'
import { trayEntries } from '../src/tray.ts'

test('the wheel pays once per UTC day, including after reload, and milestones require deliveries', () => {
  let game = new Progression({ buildings: { hearth: 3 } })
  const tokens = game.state.coffer.tokens
  assert.ok(game.spinDaily(18, 0.52))
  game = new Progression(game.state)
  assert.equal(game.spinDaily(18, 0.5), false)
  assert.equal(game.spinDaily(17, 0.5), false)
  assert.equal(game.state.coffer.tokens, tokens + 1)
  assert.equal(game.spinDaily(19, 1), false)
  const coins = game.state.coins
  for (let day = 18; day < 25; day++) assert.ok(game.claimSupply(day))
  assert.equal(game.state.coins, coins + 8)
  assert.equal(game.state.coffer.tokens, tokens + 2)
})

test('the rack cycles before reloading, spends each reserve and starts with the first gun', () => {
  const s = new CombatSim({ primary: 'pistol', secondary: 'rifle', loadout: ['pistol', 'rifle'], skills: ['carousel'] })
  s['magazines'].pistol = 0
  s['syncWeapon']()
  assert.ok(s['cycleGuns']())
  assert.equal(s.player.weapon, 'rifle')
  s['magazines'].rifle = 0
  s['reserves'].pistol = 3
  s['reserves'].rifle = 4
  s['syncWeapon']()
  assert.ok(s['cycleGuns']())
  assert.equal(s.player.weapon, 'pistol')
  assert.ok(s.player.reloadTimer > 0)
  for (let i = 0; i < 130; i++) s.step({ moveX: 0, moveY: 0, attack: false, aimX: 1, aimY: 0 })
  assert.deepEqual([s['magazines'].pistol, s['magazines'].rifle], [3, 4])
  assert.deepEqual([s['reserves'].pistol, s['reserves'].rifle], [0, 0])
})

test('fresh magnet is near contact, and thrown runes turn and settle after one or two rebounds', () => {
  const s = new CombatSim({ profileLevel: 1 })
  assert.equal(s.attractRadius, 0.58)
  const upgraded = new CombatSim({ profileLevel: 1, skills: ['gather', 'lodestone'] })
  assert.equal(upgraded.attractRadius, 2.73)
  for (let i = 0; i < 20; i++) {
    s['spawnPickup'](4, 1, 'xp', 1, 1, 0, i / 19)
    const p = s['activePickups'].at(-1)!
    const start = [p.rx, p.ry]
    for (let j = 0; j < 180 && !p.landed; j++) s['flyPickup'](p)
    assert.ok(p.landed && p.bounces >= 2 && p.bounces <= 3)
    assert.ok(start[0] !== p.rx && start[1] !== p.ry)
    assert.ok(Math.hypot(p.x - 4, p.y - 1) <= 2.8)
  }
})

test('a wing graze puts a surviving sweep fly into fall, struggle and crawl', () => {
  const s = new CombatSim()
  const e = s['hatch']('gorefly', 6, 0)!
  e.health = e.maxHealth = 10
  e.z = 1.1
  s['hit'](e, 16, 'pistol', 'physical', 1, 0, 'arm', 'pistol')
  assert.equal(s.flies.state[e.id], FLIGHT.fall)
  const hive = s['openHive']()
  for (let i = 0; i < 55; i++) s.flies.fly(e, hive)
  assert.equal(s.flies.state[e.id], FLIGHT.flail)
  for (let i = 0; i < 78; i++) s.flies.fly(e, hive)
  assert.equal(s.flies.state[e.id], FLIGHT.walk)
})

test('Singularity is one tray entry and fires a travelling combined hit', () => {
  const s = new CombatSim({ profileLevel: 3, expedition: true })
  for (const enemy of [...s['activeEnemies']]) s['releaseEnemy'](enemy)
  s.cardLevels.rift = s['activePowerLevels'].rift = 8
  s.cardLevels.meteor = s['activePowerLevels'].meteor = 8
  assert.equal(trayEntries(s, false).filter((e) => e.kind === 'auto' && e.title.startsWith('Singularity')).length, 1)
  s['spawnEnemy']('grunt', 6)
  const foe = s['activeEnemies'][0]!
  foe.health = foe.maxHealth = 999
  s['updateFusions']()
  assert.ok(s.fusionOrbs[1]!.remaining > 0)
  assert.equal(foe.health, 999)
  for (let i = 0; i < 60; i++) s['updateFusions']()
  assert.ok(Math.abs((999 - foe.health) - (103 + 40) * 1.12 * 0.78) < 1e-6)
})
