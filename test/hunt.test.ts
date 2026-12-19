import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function hunt() {
  const s = new CombatSim({
    route: true,
    expedition: true,
    profileLevel: 4,
    skills: ['execution'],
    autoPowers: { aura: 0, meteor: 0 },
    maxHealth: 500,
  })
  s.tick = 2100
  s['spawnTimer'] = 500
  s['spawnEnemy']('ram', 4)
  const e = s.enemies.find((e) => e.active)!
  return { s, e }
}
test('only one Skinwalker hunts at a time and a reused enemy slot loses its identity', () => {
  const { s, e } = hunt()
  assert.ok(e.hunter)
  s['spawnEnemy']('ram', 4)
  assert.equal(s.enemies.filter((e) => e.active && e.hunter).length, 1)
  e.x = 1.5
  e.y = 0
  e.health = 5
  s.step({ ...aim, special: true })
  assert.ok(s.events.some((e) => e.type === 'kill' && e.hunter))
  assert.ok(s.pickups.some((p) => p.active && p.kind === 'xp' && p.rarity === 4))
  s['spawnEnemy']('grunt', 2)
  assert.equal(e.hunter, false)
})
test('missing a hunter rush generates one committed return telegraph, not an infinite charge', () => {
  const { s, e } = hunt()
  Object.assign(e, { x: 4, y: 3, chargeX: -1, chargeY: 0, chargeTime: 0.46, returnPounce: true })
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.ok(e.telegraph > 0 && !e.returnPounce)
  const heading = e.chargeX
  s.player.y = -4
  for (let i = 0; i < 30; i++) s.step(aim)
  assert.equal(e.chargeX, heading)
  assert.ok(e.chargeTime)
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.equal(e.telegraph, 0)
})
