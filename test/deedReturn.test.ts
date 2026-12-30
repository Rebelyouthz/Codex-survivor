import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, SEAL_SECONDS } from '../src/combat.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const start = (p: Progression) => new CombatSim({ ...heroKit(p), stage: 1, route: true, seed: 103 })

test('deeds begin at rank 1, use complete seconds through a level surge and stop at the choice', () => {
  const s = start(new Progression({ deeds: { seconds: 719 } }))
  assert.equal(s.tally.level, 1)
  for (let i = 0; i < 58; i++) s.step(idle)
  s.xp = s.xpRequired
  s.step(idle)
  assert.equal(s.status, 'surge')
  assert.equal(s.tally.seconds, 0)
  s.step(idle)
  assert.equal(s.tally.seconds, 1)
  assert.ok(s.unsealed.includes('mire'))
  for (let i = 0; i < 150; i++) s.step(idle)
  assert.equal(s.tally.seconds, 1)
  assert.equal(s.tally.level, 2)
  assert.equal(s.unsealed.filter(id => id === 'mire').length, 1)
})

test('the run that reaches level 15 earns Long Road before a withdrawal at its card table', () => {
  const p = new Progression()
  const s = start(p)
  s.level = 14
  s.xp = s.xpRequired
  for (let i = 0; i < 55; i++) s.step(idle)
  assert.equal(s.level, 15)
  assert.equal(s.tally.level, 15)
  assert.ok(s.unsealed.includes('momentum'))
  assert.ok(p.finishRun({ id: 'rank15', outcome: 'extract', xp: 0, tally: s.tally, unsealed: s.unsealed }))
  const loaded = new Progression(p.state)
  assert.equal(loaded.state.deeds.level, 15)
  assert.ok(loaded.state.vault.some(card => card.id === 'momentum'))
})

test('an earned purse counts once on an immediate death, extraction and safe first return', () => {
  for (const [mode, burst] of [['death', true], ['extract', true], ['safe', false]] as const) {
    const p = new Progression({ deeds: { coins: 299 } })
    const s = start(p)
    s.dropChest(2, 0, 'king', 5, burst ? 'burst' : undefined)
    s['openChest'](s.chests[0]!)
    if (burst) assert.equal(s.tally.coins, 0)
    s.collectParcels()
    s.collectParcels()
    assert.ok(s.spoils.coins > 0)
    assert.equal(s.tally.coins, s.spoils.coins)
    assert.equal(s.unsealed.filter(id => id === 'magnet-pill').length, 1)
    const time = mode === 'safe' ? SEAL_SECONDS : 1
    const receipt: RunResult = {
      id: mode, stage: 1, outcome: mode === 'death' ? 'death' : 'extract', xp: 0,
      safeReturn: mode === 'safe', fieldGoal: mode === 'safe', activity: { seconds: time, contact: true },
      run: { mode: 'map1', time, score: 1, depth: 0, kills: 1, level: s.level },
      tally: s.tally, unsealed: s.unsealed, spoils: s.spoils,
    }
    assert.ok(p.finishRun(receipt))
    const loaded = new Progression(JSON.parse(JSON.stringify(p.state)))
    assert.equal(loaded.finishRun(receipt), false)
    assert.equal(loaded.state.deeds.coins, 299 + s.spoils.coins)
    assert.equal(loaded.state.vault.filter(card => card.id === 'magnet-pill').length, 1)
  }
})

test('a full pickup pool, a scene change and a later clock edge do not lose or duplicate coins', () => {
  for (const full of [false, true]) {
    const s = start(new Progression({ deeds: { coins: 599 } }))
    if (full) s['pickupFree'].length = 0
    s.dropChest(2, 0, 'king', 5, 'burst')
    s['openChest'](s.chests[0]!)
    if (!full) s['clearFlights']()
    assert.ok(s.spoils.coins > 0)
    assert.equal(s.tally.coins, s.spoils.coins)
    assert.equal(s.unsealed.filter(id => id === 'tooth').length, 1)
    for (let i = 0; i < 63; i++) s.step(idle)
    assert.equal(s.tally.coins, s.spoils.coins)
    assert.equal(s.unsealed.filter(id => id === 'tooth').length, 1)
  }
})


test('a loose coin can unlock Magnet Pill on contact, including the fifth Scavenger pickup', () => {
  const s = start(new Progression({ deeds: { coins: 294 } }))
  s['pathRanks'].scavenger = { p3: 1 }
  for (let i = 1; i <= 5; i++) {
    s['spawnPickup'](s.player.x, s.player.y, 'coin', 1)
    s['activePickups'].at(-1)!.landed = true
    s['updatePickups']()
    assert.equal(s.tally.coins, i === 5 ? 6 : i)
  }
  assert.equal(s.spoils.coins, 6)
  assert.ok(s.unsealed.includes('magnet-pill'))
})
