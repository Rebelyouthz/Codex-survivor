import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, VAULT } from '../src/combat.ts'
import { packPaths } from '../src/packPaths.ts'
import { cooldown } from '../src/fieldActions.ts'

const key = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: false, relic: true }
function build(id: string) {
  const s = new CombatSim({ seed: 71, pet: { species: 'grim', traits: [], grade: 1, level: 2 } })
  const def = VAULT.find((c) => c.id === id)!
  s.player.x = s.player.y = s.player.aimY = s.player.invulnerable = 0
  s.player.aimX = 1
  s.player.guard = 0
  for (const [level, branch] of ([undefined, 'p1', 'p2', 'p3', 'p4', 'p5'] as const).entries()) {
    const card = { ...def, level, nextLevel: level + 1 }
    s.status = 'cards'
    s.cardChoices = [card]
    if (level) assert.equal(s.optionsFor(card, true).length, 5, id)
    assert.ok(s.chooseCard(id, branch))
  }
  return s
}
function enemy(s: CombatSim, x: number, y: number) {
  assert.ok(s['spawnEnemy']('grunt', 2, 0))
  const e = s['activeEnemies'].at(-1)!
  e.x = x
  e.y = y
  e.health = e.maxHealth = 1000
  e.attackTimer = 0
  return e
}
test('all nine command, reaction and action cards gain five distinct run choices', () => {
  assert.equal(packPaths.size, 9)
  for (const [id, paths] of packPaths) {
    assert.equal(new Set(paths.map((p) => p[0])).size, 5)
    const s = build(id)
    assert.equal(s.pathRank(id, 'p5'), 1)
  }
})
test('Fetch claims two eligible drops and grants one refund and heal, not one per item', () => {
  const s = build('fetch-find')
  s.player.health -= 10
  s.callCharge = 0
  for (const x of [3, 12, 14]) {
    s['spawnPickup'](x, 0, 'find', 1)
    s['activePickups'].at(-1)!.landed = true
  }
  s['commandPet'](s.pet!)
  assert.deepEqual(
    s['activePickups'].map((p) => p.claimed),
    [true, true, false],
  )
  assert.equal(s.callCharge, 0.05)
  assert.equal(s.player.maxHealth - s.player.health, 7)
})
test('Fell reaches over nine metres and Lead Home clears an extended lane', () => {
  const s = build('fell-joint')
  const foe = enemy(s, 9.3, 0)
  s['commandPet'](s.pet!)
  assert.ok(foe.health < 1000 && foe.knockX > 0)
  assert.equal(foe.chill, 2.4)
  const l = build('lead-home')
  const pushed = enemy(l, 5.9, 1.65)
  l['commandPet'](l.pet!)
  assert.ok(pushed.knockY > 16)
  assert.equal(pushed.chill, 0.6)
  assert.equal(l.player.invulnerable, 0.12)
})
test('sensory perks expire with their warning and wing guard only interrupts a ready dive', () => {
  const s = build('watch-eye')
  enemy(s, 1, 7).telegraph = 0.1
  s['petSense']()
  assert.equal(s.petSignal.kind, 'danger')
  assert.equal(s.petSignal.until - s.tick, 19)
  const t = build('trail-nose')
  t['spawnPickup'](14, 0, 'ore', 1)
  t['activePickups'][0]!.landed = true
  const base = t.attractRadius
  t['petSense']()
  assert.equal(t.attractRadius, base + 0.25)
  t.tick = t.petSignal.until
  assert.equal(t.attractRadius, base)
  const w = build('wing-guard')
  const bird = enemy(w, 5, 0)
  w['flyShrike'](bird)
  assert.equal(w.player.guard, 6)
  assert.ok(bird.knockX > 0 && bird.held >= 0.7)
  const next = enemy(w, 4, 0)
  w['flyShrike'](next)
  assert.ok(next.telegraph > 0)
})
test('Backlight preserves boss immunity and Retrace moves to the position shown by its marker', () => {
  const s = build('flareguard')
  const shot = (boss: boolean) =>
    s['spawnProjectile'](6.4, 0, 1, -1, 0, 10, 8, false, 'enemy', 'physical', 0.1, 3, 1, boss)!
  const normal = shot(false),
    boss = shot(true)
  s['stepAction'](key)
  assert.ok(normal.vx > 11)
  assert.equal(boss.vx, -10)
  assert.equal(s.player.guard, 5)
  assert.equal(s.player.invulnerable, 0.1)
  s['stepAction']({ ...key, relic: false })
  assert.equal(s.relicCharge, 1 / 60 / cooldown('flareguard', 4.2, 1))
  const t = build('backtrace')
  for (let x = 0; x < 70; x++) t['footprints'].record({ x, y: 0 })
  assert.equal(t.returnPoint?.x, 16)
  t.player.dashCooldown = 1
  t['stepAction'](key)
  assert.equal(t.player.x, 16)
  assert.equal(t.player.dashCooldown, 0.8)
  assert.equal(t.player.guard, 6)
})
test('Tuning Fork finds enemies outside the usual search radius, misses refund its charge', () => {
  const s = build('tuningfork')
  s['stepAction'](key)
  assert.equal(s.relicCharge, 1)
  s['stepAction']({ ...key, relic: false })
  const target = enemy(s, 7.6, 0)
  s['stepAction'](key)
  assert.ok(target.health < 1000)
  assert.equal(s.relicCharge, 0)
})
