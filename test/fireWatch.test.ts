import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, SEAL_SECONDS } from '../src/combat.ts'
import { FireWatch } from '../src/fireWatch.ts'
import { FieldWork } from '../src/field.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { SpoilsView } from '../src/spoilsView.ts'
import { Omens } from '../src/omens.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function ice(stage = 3) {
  const s = new CombatSim({ route: true, stage, expedition: true, profileLevel: 4, seed: 4 })
  s.phase = 2
  s.objectives[0].complete = s.objectives[3].complete = true
  return s
}
const mine = (s: CombatSim) => {
  s.objectives[1].complete = true
  return s.fireWatch
}
function stand(s: CombatSim, point: { x: number; y: number }, ticks: number) {
  s.player.x = point.x
  s.player.y = point.y
  s['spawnTimer'] = 1e6
  for (let i = 0; i < ticks; i++) s.step(still)
}

test('the shortcut belongs to the ice shaft after mining, with all four stations on the map', () => {
  for (const stage of [1, 2, 4]) assert.equal(mine(ice(stage)), undefined)
  const s = ice()
  assert.equal(s.fireWatch, undefined)
  const watch = mine(s)!
  const pins = () => fieldPins(s, new FieldWork(false, 3)).filter((p) => p.number)
  assert.deepEqual(pins().map((p) => p.type), ['fire', 'cold', 'cold', 'cold'])
  assert.deepEqual(pins().map((p) => p.anchor), watch.sites)
  const view = new SpoilsView(), omens = new Omens()
  stand(s, watch.current, watch.ignition)
  assert.equal(watch.heat, watch.fuel)
  view.begin(s.elapsed)
  view.field(s, omens)
  view.finish()
  assert.ok(omens.count > 0)
  assert.ok(view['altar'].mesh.count > 0)
  assert.ok(Array.from(view['tones'].array).some((n, i) => i % 4 === 3 && n < 0))
  view.dispose()
  omens.dispose()
})

test('crossing the core interrupts ignition, pressure drains once per tick, relighting keeps earned kills', () => {
  const watch = new FireWatch()
  const core = watch.current
  const rim = { x: core.x + watch.radius, y: core.y }
  const out = { x: rim.x + 0.01, y: core.y }
  for (let i = 0; i < watch.ignition - 1; i++) watch.step(core, [])
  watch.step(core, [core])
  assert.equal(watch.lighting, 0)
  assert.equal(watch.heat, 0)
  watch.defend(core, core)
  for (let i = 0; i < watch.ignition; i++) watch.step(core, [])
  watch.defend(out, core)
  watch.defend(core, out)
  watch.defend(rim, rim)
  assert.equal(watch.kills, 1)
  for (let i = 0; i < watch.fuel - 1; i++) watch.step(core, [core, core, core])
  assert.equal(watch.heat, 1)
  watch.step(core, [rim])
  assert.equal(watch.heat, 2)
  watch.step(out, [])
  watch.step(core, [core])
  assert.ok(watch.extinguished)
  for (let i = 0; i < watch.ignition; i++) watch.step(core, [])
  assert.equal(watch.current.kills, 1)
  assert.equal(watch.heat, watch.fuel)
  assert.ok(!watch.extinguished)
})

test('70 actual ring kills secure the four fires without fabricating kills or skipping door interaction', () => {
  const s = ice(), fires = mine(s)!, door = s.activeObjective!
  const oldGoal = s.passageGoal(door)
  assert.deepEqual(fires.sites.map((p) => p.needed), [10, 15, 20, 25])
  for (const post of fires.sites) {
    assert.equal(fires.current, post)
    assert.ok(s.sealRemaining(door) > 0)
    for (let i = 0; i < fires.ignition; i++) fires.step(post, [])
    s.player.x = post.x
    s.player.y = post.y
    for (let i = 0; i < post.needed; i++) {
      assert.ok(s['spawnEnemy']('grunt', 3))
      const enemy = s['activeEnemies'].at(-1)!
      enemy.x = post.x + 2
      enemy.y = post.y
      s['kill'](enemy, 'katana', 'physical', 1, 0, 'core')
    }
    assert.equal(post.kills, post.needed)
    assert.equal(fires.heat, 0)
  }
  assert.equal(s.kills, 70)
  assert.equal(fires.total, 70)
  assert.equal(s.passageGoal(door), oldGoal)
  assert.equal(s.sealRemaining(door), 0)
  assert.equal(s.fireWatch, undefined)
  assert.equal(s.securedFires, fires)
  assert.equal(door.complete, false)
  assert.equal(s.phase, 2)
  stand(s, door, door.target)
  assert.equal(s.phase, 3)
  assert.equal(s.activeObjective?.id, 'relay')
  assert.equal(s.securedFires, undefined)
})

test('kills, clock or blocked placement still allow the old route, with no change to cache grade', () => {
  const s = ice()
  assert.ok(mine(s))
  s.kills = s.passageGoal(s.activeObjective!)
  assert.equal(s.fireWatch, undefined)
  assert.equal(s.sealRemaining(s.activeObjective), 0)
  const clock = ice()
  assert.ok(mine(clock))
  clock.tick = SEAL_SECONDS * 60
  assert.equal(clock.fireWatch, undefined)
  assert.equal(clock.sealRemaining(clock.activeObjective), 0)
  const blocked = ice()
  blocked.furnish(2, () => false)
  assert.equal(mine(blocked), undefined)
  blocked.tick = SEAL_SECONDS * 60
  assert.equal(blocked.sealRemaining(blocked.activeObjective), 0)
  const moved = ice()
  const grades = moved.caches.map((c) => c.grade)
  moved.furnish(2, () => true)
  assert.deepEqual(moved.caches.map((c) => c.grade), grades)
  const watch = mine(moved)!
  for (const a of watch.sites) {
    for (const b of watch.sites) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 2 * watch.radius)
    const altar = moved.altars.find((a) => a.phase === 2)!
    assert.ok(Math.hypot(a.x - altar.x, a.y - altar.y) > watch.radius + watch.core)
  }
})
