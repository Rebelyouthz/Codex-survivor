import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, MANUALS, VAULT, type Projectile, type CombatOptions } from '../src/combat.ts'
import { Weaver, reflect, pinTogether } from '../src/solar.ts'
import { Progression, VAULT_CARDS } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { buildGun } from '../src/gunModels.ts'
const aim = { attack: true, aimX: 1, aimY: 0, moveX: 0, moveY: 0 }
const idle = { ...aim, attack: false }
function foe(s: CombatSim, x: number, y: number) {
  s['spawnEnemy']('grunt', 8)
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e, { x, y, health: 9000, maxHealth: 9000, attackTimer: 999, z: 0 })
  return e
}
function fly(sim: CombatSim, n = 1) {
  for (let i = 0; i < n; i++) {
    sim.tick++
    sim['updateProjectiles']()
  }
}
for (const id of ['sunspike', 'foldbow', 'glassgun'] as const) {
  test(id + ' is drawn from saved discoveries, can rank up, and has a distinct model and illustration', () => {
    const game = new Progression({ coins: 60, buildings: { questboard: 3 } })
    const ix = VAULT_CARDS.indexOf(id)
    assert.ok(ix >= 0 && game.drawCard(0.99, (ix + 0.5) / VAULT_CARDS.length))
    const save = new Progression(game.state)
    assert.equal(save.state.vault[0].id, id)
    assert.ok(VAULT.some((c) => c.id === id))
    const s = new CombatSim({
      expedition: true,
      profileLevel: 2,
      seed: 9,
      unlockedManuals: [],
      discoveries: save.state.vault,
    })
    s.level = 4
    for (let i = 0; i < 350 && !s.cardChoices.some((c) => c.id === id); i++) s['drawCards']()
    const card = s.cardChoices.find((c) => c.id === id)!
    assert.equal(card.kind, 'manual')
    assert.ok(s.tabletFacts(card).length >= 4)
    s.status = 'cards'
    assert.ok(s.chooseCard(id))
    assert.ok(s.loadout.includes(id))
    assert.ok(s.optionsFor({ ...card, level: 4, nextLevel: 5 }, true).length >= 5)
    assert.equal(MANUALS.filter((c) => c.id === id).length, 1)
    assert.notEqual(lootIcon(id), lootIcon('unknown'))
    const { model } = buildGun(id, 1, 0.12)
    assert.equal(model.children.length, 3)
    for (const group of model.children) assert.ok(group.children.length > 0)
  })
}
test('tap buffers a full cast, holds the spear in a moving target, then hits on recall', () => {
  const s = new CombatSim({ seed: 2, primary: 'sunspike' })
  s.step(aim)
  assert.equal(s.player.magazine, 4)
  for (let i = 0; i < 12; i++) s.step(idle)
  assert.equal(s.player.magazine, 3)
  const p = s['activeProjectiles'].find((p) => p.weapon === 'sunspike')!
  assert.ok(p)
  const e = foe(s, 3, 0)
  fly(s, 7)
  assert.ok(p.lockedUntil)
  const first = e.health
  assert.ok(first < 9000)
  e.y = 1
  fly(s)
  assert.equal(p.y, 1)
  assert.equal(e.health, first)
  fly(s, 24)
  assert.ok(!p.active && e.health < first)
})
test('paired spear pulls light foes and staggers heavies without dragging them', () => {
  const s = new CombatSim(),
    a = foe(s, 4, 0),
    b = foe(s, 6, 0)
  b.kind = 'brute'
  pinTogether(a, b)
  assert.ok(a.knockX > 0 && b.stagger! > 0)
  assert.equal(b.knockX, 0)
})
test('two actual arrows leave a wire even after both projectiles are released', () => {
  const s = new CombatSim({ primary: 'foldbow' })
  for (const angle of [-0.32, 0.32]) {
    s['fireFriendly'](angle, 30, 'foldbow', 'physical')
    fly(s, 20)
  }
  assert.equal(s.weaver.wires[0].size, 2)
  const e = foe(s, 8.5, 0)
  s.weaver.step(s.tick, s['activeEnemies'], s['wireCut'])
  assert.ok(e.health < 9000)
  const left = e.health
  s.weaver.step(s.tick + 1, s['activeEnemies'], s['wireCut'])
  assert.equal(e.health, left)
  s['clearForms']()
  assert.equal(s.weaver.wires[0].size, 0)
})
test('side arrows are free of anchors, the loom closes and cannot double hit at a vertex', () => {
  const w = new Weaver(),
    s = new CombatSim()
  const q = { x: 1, y: 0, weapon: 'foldbow', damage: 100, mainForm: true, sideStrength: 0.4 } as Projectile
  w.anchor(q, 0, false, false)
  assert.equal(w.count, 0)
  q.sideStrength = 1
  for (const [x, y] of [
    [1, 0],
    [4, 3],
    [7, 0],
  ])
    w.anchor({ ...q, x, y }, 1, false, false)
  const e = foe(s, 1, 0),
    hits: number[] = []
  for (let i = 1; i <= 73; i++) w.step(i, [e], (_, d) => hits.push(d))
  assert.deepEqual(hits, [96])
  assert.equal(w.wires[0].edge[0].x, 2.5)
  w.step(145, [], () => {})
  assert.equal(w.wires[0].size, 0)
})
const wall: NonNullable<CombatOptions['traceScenery']> = (x, y, u, v, power, n) => {
  if (x >= 3 || u < 3) return
  if (n) {
    n.x = -1
    n.y = 0
  }
  return (3 - x) / (u - x)
}
test('sight is a powerless trace. Actual beam and bank use the same surface normal', () => {
  const powers: number[] = []
  const s = new CombatSim({
    primary: 'glassgun',
    traceScenery: (x, y, u, v, p, n) => {
      powers.push(p)
      return wall(x, y, u, v, p, n)
    },
  })
  s.player.aimX = 1
  s.player.aimY = 0
  s['updateBankSight']()
  assert.deepEqual(powers, [0])
  assert.equal(s.bankSight.x, 3)
  const ray = s['fireFriendly'](0, 40, 'glassgun', 'electric')!
  fly(s, 4)
  assert.ok(ray.active && ray.vx < 0 && s.bankSight.dx < 0)
  assert.equal(ray.damage, 20)
  assert.equal(ray.bounces, 0)
  const r = reflect({ x: 2, y: 0 }, { x: -1, y: 1 }, { x: 0, y: 0 })
  assert.deepEqual(r, { x: 0, y: 2 })
})
test('Kaleidoscope uses one reflection, three fractional rays and ten extra heat, then cools', () => {
  const s = new CombatSim({ primary: 'glassgun', traceScenery: wall })
  s['allocations'].glassgun = { form: true, tempo: 0, force: 0 }
  s.glassHeat = 70
  s.player.aimX = 1
  s.player.aimY = 0
  s['attack']()
  const damage = s['activeProjectiles'][0].damage
  fly(s, 4)
  assert.equal(s.glassHeat, 100)
  const rays = s['activeProjectiles']
  assert.equal(rays.length, 3)
  assert.ok(rays.every((r) => r.bounces === 0 && Math.abs(r.damage - damage * 0.2) < 1e-6 && r.vx < 0))
  for (let i = 0; i < 124; i++) s.step(idle)
  assert.equal(s.glassHeat, 0)
})
test('a heavy target snaps the wire, and expired arrows cannot form a new one', () => {
  const w = new Weaver(),
    s = new CombatSim()
  const q = { x: 1, y: 0, weapon: 'foldbow', damage: 100, sideStrength: 1 } as Projectile
  w.anchor(q, 0, false, false)
  w.anchor({ ...q, x: 3 }, 300, false, false)
  assert.equal(w.count, 1)
  w.anchor({ ...q, x: 5 }, 305, true, true)
  const e = foe(s, 4, 0)
  e.kind = 'brute'
  const hits: number[] = []
  w.step(305, [e], (_, d) => hits.push(d))
  w.step(306, [e], (_, d) => hits.push(d))
  assert.deepEqual(hits, [105])
  assert.equal(w.wires[0].size, 0)
})
test('new enemies recycling a pierced slot cannot drag an old spear with them', () => {
  const s = new CombatSim({ primary: 'sunspike' })
  const e = foe(s, 2, 0),
    p = s['fireFriendly'](0, 40, 'sunspike', 'fire')!
  fly(s, 5)
  assert.ok(p.lockedUntil)
  e.generation++
  e.x = 11
  fly(s)
  assert.ok(p.x < 3)
})
test('a reflected main beam and its two fragments never split recursively', () => {
  const s = new CombatSim({ primary: 'glassgun' })
  const p = s['fireFriendly'](0, 60, 'glassgun', 'electric')!
  p.splitGlass = true
  p.bounces = 2
  assert.ok(s['bank'](p, 2, 0))
  const children = s['activeProjectiles']
  for (const shot of children) assert.ok(!s['bank'](shot, 0, 0))
  assert.equal(children.length, 3)
  assert.equal(
    children.reduce((sum, c) => sum + c.damage, 0),
    36,
  )
})

import { Scene } from 'three'
import { Actors } from '../src/actors.ts'
test('the three weapons can fire, move and reload on the live rig without adding render batches mid-fight', () => {
  const scene = new Scene()
  const actors = new Actors(scene)
  for (const primary of ['sunspike', 'foldbow', 'glassgun'] as const) {
    const sim = new CombatSim({ primary, seed: 17, traceScenery: wall })
    let fired = 0
    actors.prepareLoadout(sim.loadout)
    const mesh = actors['hero'].guns.get(primary)!
    const rackSize = actors['hero'].guns.size
    assert.ok(mesh && !mesh.model.visible)
    const batches = actors['batches'].length
    for (let i = 0; i < 180; i++) {
      sim.step({ ...aim, aimY: Math.sin(i * 0.05), reload: i === 110, attack: i < 110 })
      actors.sync(sim, 1 / 60)
      if (sim.events.some((e) => e.type === 'attack' && e.weapon === primary)) fired++
      assert.equal(actors['hero'].guns.size,rackSize)
      assert.ok(mesh.model.visible)
      assert.ok(mesh.action.matrixWorld.elements.every(Number.isFinite))
      assert.equal(actors['batches'].length, batches)
    }
    assert.ok(fired >= 2, primary)
  }
  actors.dispose()
})
