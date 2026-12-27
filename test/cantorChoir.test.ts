import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { BREEDS, SPECIES, type Breed } from '../src/bestiary.ts'
import { SpoilsView } from '../src/spoilsView.ts'
import { Omens } from '../src/omens.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function group() {
  let wall = false
  const s = new CombatSim({
    stage: 4, profileLevel: 4, route: true, expedition: true, seed: 12, blastBlocked: () => wall,
  })
  s['spawnTimer'] = s['nextBeast'] = 1e6
  const enter = (breed: Breed, gap = 1) => {
    assert.ok(s['spawnEnemy'](SPECIES[breed].kind, 6, 0, breed))
    const e = s['activeEnemies'].at(-1)!
    return Object.assign(e, {
      x: s.player.x + 6, y: s.player.y + gap, health: 40, maxHealth: 100,
      attackTimer: 0, held: breed === 'cantor' ? 0 : 6,
    })
  }
  const leader = enter('cantor', 0)
  const pulse = () => {
    for (let i = 0; i < 80; i++) {
      s.step(idle)
      if (s.events.some((e) => e.type === 'attack' && e.breed === 'cantor')) return
    }
    assert.fail('Cantor did not finish its volley')
  }
  return { s, leader, enter, pulse, cover: () => { wall = true } }
}

test('the Cantor telegraphs up to three cult links, heals exactly once on release and never overheals', () => {
  const { s, leader, enter, pulse } = group()
  const plain = enter('hollow')
  const near = enter('veil'), grazed = enter('acolyte', 2), rim = enter('veil', 6.5), spare = enter('veil', 4)
  grazed.health = 96
  s.step(idle)
  assert.deepEqual(s.choir?.members, [near, grazed, rim])
  assert.equal(near.health, 40)
  const view = new SpoilsView(), omens = new Omens()
  view.begin(s.elapsed)
  view.field(s, omens)
  view.finish()
  assert.ok(view['mark'].mesh.count >= 3)
  view.dispose()
  omens.dispose()
  pulse()
  assert.equal(s.choir, undefined)
  assert.deepEqual([leader, plain, near, grazed, rim, spare].map((e) => e.health), [40, 40, 55, 100, 55, 40])
  for (let i = 0; i < 12; i++) s.step(idle)
  assert.equal(near.health, 55)
  assert.equal(s.projectiles.filter((p) => p.active && p.weapon === 'enemy').length, 5)
})

test('dragging a cultist away, breaking sight and reusing a dead slot all deny the pending heal', () => {
  for (const action of ['distance', 'cover', 'recycle']) {
    const { s, leader, enter, pulse, cover } = group()
    const member = enter('veil')
    s.step(idle)
    assert.equal(s.choir?.members[0], member)
    if (action === 'distance') member.y = leader.y + 6.51
    if (action === 'cover') cover()
    if (action === 'recycle') {
      s['releaseEnemy'](member)
      assert.equal(enter('veil'), member)
    }
    pulse()
    assert.equal(member.health, 40, action)
  }
})

test('killing the Cantor before release cancels every link and prevents the volley', () => {
  const { s, leader, enter } = group()
  const member = enter('veil')
  s.step(idle)
  assert.ok(s.choir)
  s['kill'](leader, 'katana', 'physical', 1, 0, 'core')
  assert.equal(s.choir, undefined)
  for (let i = 0; i < 90; i++) s.step(idle)
  assert.equal(member.health, 40)
  assert.equal(s.projectiles.some((p) => p.active && p.weapon === 'enemy'), false)
})

test('the campaign Cantor joins the existing procession without summoning any extra bodies', () => {
  const s = new CombatSim({ stage: 4, profileLevel: 4, route: true, expedition: true, seed: 91 })
  s.tick = 100 * 60
  s['nextKing'] = 1e5
  s['met'] = ~(1 << BREEDS.indexOf('cantor'))
  assert.ok(s['spawnEnemy']('grunt', 6.7, Math.PI / 2, 'veil'))
  const escort = s['activeEnemies'][0]
  assert.ok(s['unleash']())
  const leader = s['activeEnemies'][1]
  assert.equal(leader.breed, 'cantor')
  assert.equal(s.enemyCount, 2)
  assert.ok(Math.hypot(leader.x - escort.x, leader.y - escort.y) < 3)
})
