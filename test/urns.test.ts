import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { vessels, type Blessing } from '../src/urns.ts'
const cut = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
const still = { ...cut, attack: false }
function room(kind: Blessing) {
  const s = new CombatSim({ seed: 17, route: true, expedition: true, profileLevel: 2 })
  Object.assign(s.urns[0], { x: s.player.x + 1.4, y: s.player.y, kind })
  return s
}
test('urns are finite, seeded, and have at most one crown and one heal per map', () => {
  let crowns = 0
  for (let seed = 1; seed < 401; seed++) {
    const a = vessels(seed, 1, true)
    assert.deepEqual(a, vessels(seed, 1, true))
    assert.equal(a.length, 12)
    assert.equal(a.filter((v) => v.kind === 'heart').length, 1)
    assert.ok(a.filter((v) => v.kind === 'crown').length <= 1)
    crowns += Number(a.some((v) => v.kind === 'crown'))
    assert.ok(!a.some((v) => v.phase === 1 && v.kind === 'crown'))
  }
  assert.ok(crowns > 110 && crowns < 210)
  assert.equal(new CombatSim({ perimeter: true }).urns.length, 0)
  assert.equal(new CombatSim({ pursuit: true, expedition: true }).urns.length, 0)
})
test('katana must face a pot, boost expires on simulation time and never follows a new run', () => {
  const s = room('wind')
  s.step({ ...cut, aimX: -1 })
  assert.equal(s.urns[0].brokenAt, -1)
  for (let i = 0; i < 50; i++) s.step(cut)
  assert.equal(s.urns[0].brokenAt, -1)
  s.step(cut)
  assert.ok(s.urns[0].brokenAt >= 0)
  assert.equal(s.blessingEnds.wind, s.urns[0].brokenAt + 22 * 60)
  assert.equal(room('wind').blessingEnds.wind, 0)
  assert.equal(s.xp, 0)
})
test('health urns cannot overheal or be harvested twice and crowns play the level-up surge', () => {
  const s = room('heart')
  s.player.health -= 6
  s.step(cut)
  assert.equal(s.player.health, s.player.maxHealth)
  s.player.health -= 20
  for (let t = 0; t < 25; t++) s.step(cut)
  assert.equal(s.player.health, s.player.maxHealth - 20)
  const gift = room('crown')
  gift.step(cut)
  assert.equal(gift.status, 'surge')
  for (let i = 0; i < 120 && gift.status === 'surge'; i++) gift.step(still)
  assert.equal(gift.status, 'cards')
  assert.equal(gift.level, 2)
})
test('a projectile stops at the nearer obstacle and a potion in another sector is untouched', () => {
  for (const wall of [true, false]) {
    const s = new CombatSim({
      expedition: true,
      route: true,
      starter: 'pistol',
      unlockedManuals: ['pistol'],
      traceScenery: () => (wall ? 0.25 : undefined),
    })
    for (const i of [0, 4]) Object.assign(s.urns[i], { x: s.player.x + 2.35, y: s.player.y, kind: 'spark' })
    s.step({ ...still, swap: true })
    for (let i = 0; i < 23; i++) s.step(cut)
    assert.equal(s.urns[0].brokenAt < 0, wall)
    assert.equal(s.urns[4].brokenAt, -1)
    assert.equal(s.xp, wall ? 0 : Math.ceil(s.xpRequired * 0.2))
  }
})
