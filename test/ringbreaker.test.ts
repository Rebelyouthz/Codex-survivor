import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
function duel() {
  const s = new CombatSim({
    route: true,
    ringbreaker: true,
    profileLevel: 4,
    expedition: true,
    ownedKinds: ['wrap', 'pistol'],
    fieldGuns: [
      { kind: 'pistol', label: 'Pistol' },
      { kind: 'shotgun', label: 'Shotgun' },
    ],
  })
  s.player.invulnerable = 60
  s.objectives[0].complete = true
  s.kills = s.passageGoal(s.objectives[3])
  const door = s.objectives[3]
  s.player.x = door.x
  s.player.y = door.y
  s.step(idle)
  return s
}
test('Only the first expedition has a Ringbreaker. The gate holds until the fourth strike.', () => {
  assert.equal(new CombatSim({ route: true, stage: 2, ringbreaker: true }).guardian, undefined)
  const s = duel(),
    d = s.guardian!,
    e = d.foe!
  assert.equal(d.mode, 'rise')
  for (let i = 0; i < 139; i++) s.step(idle)
  assert.equal(s.phase, 1)
  assert.equal(s.objectives[3].progress, 0)
  e.health = e.maxHealth * 0.051
  s.step(idle)
  assert.ok(!d.finishing)
  e.health = e.maxHealth * 0.05
  s.step(idle)
  const before = s.tick
  assert.ok(d.finishing)
  for (let i = 0; i < 200; i++) s.step(idle)
  assert.equal(d.misses, 1)
  assert.equal(d.phase, 0)
  assert.equal(s.tick, before)
  for (let phase = 0; phase < 4; phase++) {
    for (let i = 0; i < 60 && !d.waiting; i++) s.step(idle)
    assert.equal(d.phase, phase)
    assert.ok(d.waiting)
    assert.equal(s.chests.length, 0)
    s.step({ ...idle, finish: true })
    for (let i = 0; i < 130 && d.moving; i++) s.step(idle)
  }
  assert.equal(d.foe, undefined)
  assert.equal(e.active, false)
  assert.equal(s.chests.length, 1)
  assert.equal(s.chests[0].source, 'ringbreaker')
  assert.ok(s.chests[0].grade >= 3)
  for (let i = 0; i < 66; i++) s.step(idle)
  assert.equal(s.phase, 2)
  assert.equal(s.chests.length, 1)
})
test('Six actual throws remove the stones before fist attacks, overkill still leads to the prompt', () => {
  const s = duel(),
    d = s.guardian!
  s.player.y += 8
  let throws = 0
  for (let i = 0; i < 1800; i++) {
    s.player.y = d.foe!.y + 6
    s.step(idle)
    if (d.mode === 'hurl' && d.age === 1) throws++
    if (d.fallen.length === 6) break
  }
  assert.equal(throws, 6)
  assert.equal(d.intact, undefined)
  const hit = s as unknown as { hit: (...args: unknown[]) => void }
  hit.hit(d.foe, 50000, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.ok(d.finishing)
  assert.ok(d.foe!.active && d.foe!.health > 0)
  assert.equal(s.chests.length, 0)
})
test('Hoard prefers an absent weapon and an understocked mod, with one permanent token and run upgrades', () => {
  const s = duel()
  s.dropChest(0, 0, 'ringbreaker', 3)
  const loot = s as unknown as { openChest: (c: unknown) => void }
  loot.openChest(s.chests[0])
  assert.equal(s.spoils.tokens, 1)
  assert.ok(s.haul?.gifts.some((g) => g.gun && g.id === 'shotgun'))
  assert.ok(s.haul?.gifts.some((g) => g.gear))
  assert.ok(s.haul?.gifts.some((g) => g.part && g.id !== 'wrap'))
  assert.ok(s.haul?.gifts.some((g) => g.card))
})
