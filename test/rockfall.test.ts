import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { ROCKFALL } from '../src/spoils.ts'
import { SpoilsView } from '../src/spoilsView.ts'
import { planDemise } from '../src/demise.ts'
import { SPECIES } from '../src/bestiary.ts'
import { Omens } from '../src/omens.ts'

function tunnel() {
  const s = new CombatSim({ route: true, stage: 1, expedition: true, profileLevel: 3, seed: 12,
    blastBlocked: (x, y, u) => u < x - 1 })
  s.phase = 2
  const post = s.traps.find((t) => t.phase === 2 && t.kind === 'stone')!
  assert.ok(post.rockfall)
  assert.equal(s.traps.filter((t) => t.rockfall).length, 1)
  s.player.x = post.x
  s.player.y = post.y
  function foe(dx: number) {
    assert.ok(s['spawnEnemy']('grunt', 4))
    return Object.assign(s['activeEnemies'].at(-1)!, { x: post.x + dx, y: post.y, health: 28, maxHealth: 28 })
  }
  return { s, post, foe }
}

test('cutting the pillar gives time to escape, then crushes exposed targets once without harming Liv', () => {
  const { s, post, foe } = tunnel()
  const centre = foe(0), blocked = foe(-2), escaped = foe(1), late = foe(6)
  const hp = s.player.health
  s['strikeTraps'](post.x - 1, post.y, 1.5, 1, 0, 0.8)
  assert.equal(post.litAt, s.tick + ROCKFALL.fuse)
  s.tick = post.litAt - 1
  s['updateTraps']()
  assert.ok(centre.active)
  escaped.x += 6
  late.x = post.x + 1
  s.tick++
  s['updateTraps']()
  assert.ok(!centre.active && !late.active)
  assert.equal(blocked.health, 28)
  assert.equal(escaped.health, 28)
  assert.equal(s.trapKills, 2)
  const kill = s.events.find((e) => e.type === 'kill' && e.source === 'rockfall')!
  assert.equal(planDemise(kill, SPECIES.hollow, 12, 4).crush, 1)
  assert.equal(s.player.health, hp)
  s.tick += 99999
  s['spring'](post)
  s['updateTraps']()
  assert.equal(s.events.filter((e) => e.type === 'explosion' && e.source === 'rockfall').length, 1)
  assert.equal(post.litAt, 0)
})

test('shooting breaks the fastening, the stones accelerate and leave rubble in the existing batch', () => {
  const { s, post } = tunnel()
  const view = new SpoilsView(), omens = new Omens()
  function draw() {
    view.begin(s.elapsed)
    view.field(s, omens)
    view.finish()
    return view['goods'].stone.mesh.instanceMatrix.array[13]
  }
  const height = draw()
  s['spawnProjectile'](post.x - 0.6, post.y, 1, 1, 0, 30, 8, true, 'pistol', 'physical', 0.12, 1, 1)
  s['updateProjectiles']()
  assert.equal(post.litAt, ROCKFALL.fuse)
  s.tick = ROCKFALL.fuse / 2
  const half = draw()
  assert.ok(half < height && half > height * 0.65)
  s.tick = ROCKFALL.fuse - 1
  assert.ok(draw() < half * 0.4)
  s.tick++
  s['updateTraps']()
  draw()
  assert.equal(view['goods'].stone.mesh.count, 3)
  assert.equal(view['stone'].mesh.count, 0)
  view.dispose()
  omens.dispose()
})
