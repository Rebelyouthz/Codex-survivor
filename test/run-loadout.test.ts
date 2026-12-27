import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const veteran = {
  profileLevel: 24,
  expedition: true,
  veteranControls: true,
  maxHealth: 9999,
  unlockedManuals: ['pistol', 'shotgun', 'rifle'],
  starter: 'rifle',
  reserveWeapon: 'shotgun',
  skills: ['harness', 'aurora', 'ignition', 'fuse'],
  tuning: { aura: 3, meteor: 3 },
  discoveries: [{ id: 'meteor', rarity: 'Rare' }],
} as const

test('camp selections carry over in each mode, but no automatic fires before a pick', () => {
  for (const mode of [{ route: true }, { endless: true }, { trainingOpening: true }, { perimeter: true }]) {
    const s = new CombatSim({ ...veteran, ...mode })
    assert.equal(s.currentWeapon, 'katana')
    assert.deepEqual(s.loadout, ['katana', 'rifle', 'shotgun'])
    assert.ok(Object.values(s.powerLevels).every((level) => level === 0))
    assert.equal(s.cardLevels.meteor, undefined)
    assert.equal(s.cardLevels.aura, undefined)
    if (s.perimeter) s.player.x = 16
    s['spawnEnemy']('brute', 3)
    for (let i = 0; i < 330; i++) {
      s.step(idle)
      assert.ok(!s.events.some((e) => e.type === 'power'))
    }
    assert.equal(s.kills, 0)
    assert.equal(s.status, 'active')
  }
})

test('Aura and Meteor talents apply to the chosen card once, then reset between runs', () => {
  for (const power of ['meteor', 'aura'] as const) {
    const s = new CombatSim(veteran)
    function offer() {
      s.xp = s.xpRequired
      for (let i = 0; i < 60 && s.status !== 'cards'; i++) s.step(idle)
      assert.equal(s.status, 'cards')
      for (let i = 0; i < 100 && !s.cardChoices.some((c) => c.id === power); i++) s['drawCards']()
      return s.cardChoices.find((c) => c.id === power)!
    }
    const rank = power === 'meteor' ? 3 : 2
    assert.equal(offer().nextLevel, rank)
    assert.equal(s.powerLevels[power], 0)
    assert.ok(s.chooseCard(power))
    assert.equal(s.powerLevels[power], rank)
    assert.equal(offer().nextLevel, rank + 1)
    assert.ok(s.chooseCard(power))
    assert.equal(s.powerLevels[power], rank + 1)
    s['spawnEnemy']('brute', 2)
    let triggered = false
    for (let i = 0; i < 120 && !triggered; i++) {
      s.step(idle)
      triggered = s.events.some((e) => e.type === 'power' && e.powerId === power)
    }
    assert.ok(triggered)
    const next = new CombatSim(veteran)
    assert.equal(next.powerLevels[power], 0)
    assert.equal(next.cardLevels[power], undefined)
  }
})

test('stowing the earned pistol survives reload and keeps the item and blueprint', () => {
  const profile = new Progression()
  profile.finishRun({ outcome: 'death', xp: 10 })
  const id = profile.state.inventory.equipped.ranged!
  assert.ok(id)
  assert.ok(profile.stowRanged())
  const reloaded = new Progression(profile.state)
  assert.equal(reloaded.state.inventory.equipped.ranged, undefined)
  assert.ok(reloaded.state.inventory.items.some((item) => item.id === id))
  assert.ok(reloaded.state.blueprints.includes('pistol'))
  const s = new CombatSim({ profileLevel: 4, expedition: true, unlockedManuals: ['pistol'] })
  assert.deepEqual(s.loadout, ['katana'])
  assert.ok(reloaded.equip(id))
  assert.equal(reloaded.state.inventory.equipped.ranged, id)
})

test('the whole woodland rejects imported automatic powers and automatic level cards, including rerolls', () => {
  const sim = new CombatSim({ ...veteran, perimeter: true, autoPowers: { aura: 5, meteor: 5 } })
  assert.equal(sim.automaticSlots, 0)
  sim.player.x = 16
  for (let n = 0; n < 12; n++) {
    sim.xp = sim.xpRequired
    for (let i = 0; i < 60 && sim.status !== 'cards'; i++) sim.step(idle)
    assert.equal(sim.status, 'cards')
    for (let i = 0; i < 5; i++) {
      assert.ok(sim.cardChoices.length >= 3)
      assert.ok(sim.cardChoices.every((c) => c.kind !== 'power'))
      sim['drawCards'](true)
    }
    assert.ok(sim.chooseCard(sim.cardChoices[0].id))
  }
  for (let i = 0; i < 600; i++) {
    sim.player.x = i === 280 ? 0 : 16
    sim.step(idle)
    assert.ok(!sim.events.some((e) => e.powerId === 'meteor' || e.powerId === 'aura'))
  }
  assert.equal(sim.enemyCount, 0)
  assert.ok(Object.values(sim.powerLevels).every((n) => n === 0))
})
