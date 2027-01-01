import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { Passage, gate, seals } from '../src/paths.ts'
import { HouseLock, StarLock, matched, EchoGuard } from '../src/vaults.ts'
import { SunRack } from '../src/sunCombat.ts'
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function campaign() {
  const p = new Progression()
  p.findBlade()
  for (let stage = 1; stage <= 4; stage++) assert.ok(p.finishRun({ stage, xp: 99, outcome: 'victory' }))
  return p
}
test('vaults require ordered progress, carry over independently and never grant a second gun', () => {
  const p = campaign()
  assert.equal(p.archiveStep(1, 5), false)
  assert.ok(p.claimGiza(2))
  for (const n of [3, 4, 5]) {
    assert.equal(p.archiveStep(3, n), false)
    for (const step of [1, 2, 3]) assert.ok(p.archiveStep(step, n))
    assert.equal(p.archiveStep(3, n), false)
  }
  const saved = new Progression(p.state)
  assert.equal(saved.state.inventory.items.filter((i) => i.kind === 'smg').length, 1)
  const hero = new CombatSim(heroKit(saved))
  assert.ok(hero.countercall && hero.afterice && !hero.mirrorStitch)
  assert.equal(hero.prestige.rank, 1)
  assert.equal(saved.setPrestige('split'), false)
  const a = hero.prestige
  a.empty('smg')
  a.empty('smg')
  assert.equal(a.rank, 1)
  a.empty('rifle')
  assert.equal(a.rank, 2)
  a.contact(false, 1, 1)
  a.contact(true, 1, 1)
  a.contact(false, 2, 2.1)
  assert.equal(a.rank, 2)
  a.contact(true, 3, 2.3)
  assert.equal(a.rank, 3)
  assert.ok(saved.setPrestige('split'))
  a.perfect()
  a.perfect()
  const next = new Progression(saved.state)
  const b = new CombatSim(heroKit(next)).prestige
  assert.ok(b.split)
  b.perfect()
  assert.equal(next.state.paths.prestige, 4)
  assert.equal(next.state.paths.locks, 3)
})
test('signal, knocks and fixed stars reject incomplete answers', () => {
  assert.ok(matched([1, 3, 4]))
  assert.equal(matched([0, 3, 4]), false)
  const h = new HouseLock()
  assert.equal(h.tap(3), false)
  assert.equal(h.tap(1), false)
  assert.equal(h.tap(3), false)
  assert.ok(h.tap(3))
  const stars = new StarLock()
  stars.press(0)
  stars.press(1)
  assert.equal(stars.check(), false)
  for (let i = 0; i < 4; i++) stars.turn()
  assert.ok(stars.check())
  stars.press(2)
  assert.equal(stars.check(), false)
})
test('echo follows with 1.2 seconds delay at different frame rates, both beams required', () => {
  for (const hz of [30, 60, 144]) {
    const echo = new EchoGuard()
    for (let i = 0; i < hz; i++) echo.step(1 / hz, -4, -2)
    assert.ok(!echo.caught[0])
    for (let i = 0; i < hz; i++) echo.step(1 / hz, 4, -2)
    assert.ok(echo.caught[0] && !echo.open)
    for (let i = 0; i < hz; i++) echo.step(1 / hz, 4, -2)
    assert.ok(echo.open)
  }
})
test('ice sentries alone cannot unlock the arch, the three timed shelters must be reached', () => {
  const p = new Passage(3, true)
  for (let i = 0; i < 1700; i++) p.step(gate, 0, 0, () => true)
  assert.equal(p.wave, 1)
  assert.equal(p.shelters, 0)
  for (let i = 0; i < 3500 && !p.clear; i++) p.step(seals[p.target] ?? gate, 0, 0, () => true)
  assert.ok(p.clear)
  assert.equal(p.shelters, 3)
})
test('each kitchen guest clears only its own copies and returns to a paused surface', () => {
  const sim = new CombatSim({ stage: 4, route: true, maxHealth: 20000 })
  sim.phase = 2
  Object.assign(sim.player, sim.vaultSite)
  const inside = sim.enterArchive(true)!
  let count = 0
  for (let i = 0; i < 3000 && !inside.passage!.clear; i++) {
    inside.step(idle)
    if (inside.witness?.active) {
      count++
      inside['releaseEnemy'](inside.witness)
    }
  }
  assert.equal(count, 3)
  assert.ok(inside.passage!.clear)
  Object.assign(inside.player, gate)
  inside.step(idle)
  assert.ok(sim.leaveArchive(inside))
  assert.ok(sim.countercall && !sim.chalkFracture)
  assert.equal(sim.tick, 0)
})
test('last-card mirror is reversible, unique, and excludes the calling hand', () => {
  const sim = new CombatSim({ ...heroKit(campaign()), countercall: true })
  sim.status = 'cards'
  sim.level = 5
  sim['drawCards']()
  const first = sim.cardChoices.slice()
  assert.ok(sim.flipFourth())
  assert.ok(!first.find((f) => f.id === sim.cardChoices.at(-1)!.id))
  assert.ok(sim.flipFourth())
  assert.deepEqual(sim.cardChoices, first)
  sim.level = 15
  sim['drawCards']()
  assert.equal(sim.flipFourth(), false)
})
test('dual SMG consumes pairs, arcs once every six volleys and never fabricates a last round', () => {
  const sim = new CombatSim({ primary: 'smg', prestige: 1 })
  for (let i = 1; i <= 6; i++) {
    sim['attackTimer'] = 0
    sim['attack']()
    assert.equal(sim.player.magazine, 24 - 2 * i)
    const shots = sim['activeProjectiles'].slice(-2)
    assert.equal(shots[0].offHand, true)
    assert.equal(!!shots[1].arc, i === 6)
  }
  sim['magazines'].smg = 1
  sim['syncWeapon']()
  sim['attackTimer'] = 0
  sim['attack']()
  assert.equal(sim.player.magazine, 0)
  assert.equal(sim['activeProjectiles'].length, 13)
})
test('Giza reload completes before transferring ammo, bypasses dry guns and keeps the last single round', () => {
  const rack = new SunRack({ starter: 'smg', prestige: 1, skills: ['harness'], reserveWeapon: 'rifle' })
  rack.active.ammo = 1
  assert.equal(rack.fire()!.left, 0)
  rack.step(1 / 60)
  assert.equal(rack.active.gun, 'rifle')
  rack.active.ammo = 1
  rack.active.reserve = 0
  rack.fire()
  rack.step(1 / 60)
  assert.ok(rack.reload)
  assert.equal(rack.active.ammo, 0)
  rack.step(1)
  assert.equal(rack.active.ammo, 24)
  assert.equal(rack.active.reserve, 168)
  assert.equal(rack.slots[1].ammo, 0)
})
test('a blocked inscription relocates to free ground and remains available on returning to that sector', () => {
  const run = new CombatSim({ ...heroKit(campaign()), route: true, stage: 3 })
  const site = run.vaultSite
  const clear = (x: number, y: number) => Math.hypot(x - site.x, y - site.y) > 2
  run.furnish(1, clear)
  assert.ok(clear(run.vaultSite.x, run.vaultSite.y))
  const fresh = run.vaultSite
  run.furnish(1, clear)
  assert.deepEqual(run.vaultSite, fresh)
  Object.assign(run.player, fresh)
  assert.ok(run.atArchive)
})
test('actual rack reload transfers on completion only, credits one perfect hold, and runs dry to the blade', () => {
  const sim = new CombatSim({ primary: 'pistol', loadout: ['pistol', 'smg', 'katana'], prestige: 3, locks: 2 })
  sim['magazines'].pistol = sim['magazines'].smg = 0
  sim['syncWeapon']()
  const stock = sim['reserves'].smg
  sim.step(idle)
  assert.ok(sim['reloadRack'])
  for (let i = 0; i < 100 && sim.reloadPhase !== 'gold'; i++) sim.step(idle)
  assert.equal(sim.reloadPhase, 'gold')
  sim.step({ ...idle, reload: true })
  assert.equal(sim['reserves'].smg, stock)
  for (let i = 0; i < 100 && sim.player.reloadTimer; i++) sim.step(idle)
  assert.equal(sim['reserves'].smg, stock - 24)
  assert.equal(sim.prestige.rank, 4)
  assert.equal(sim['steady'], true)
  sim['equip']('smg')
  assert.equal(sim['steadyUntil'] - sim.tick, 24)
  assert.equal(sim['steady'], false)
  sim['magazines'].pistol = sim['magazines'].smg = sim['reserves'].smg = sim['reserves'].pistol = 0
  sim['syncWeapon']()
  sim.step(idle)
  assert.equal(sim.currentWeapon, 'katana')
})
test('afterice limits circles to two, does not stack and wears off. Countercall queues one response per cooldown', () => {
  const sim = new CombatSim({ afterice: true, countercall: true })
  // A random frost card can kill a new wave and correctly renew the ice during this timer check.
  sim['spawnTimer'] = Infinity
  function enemy() {
    sim['spawnEnemy']('grunt', 2)
    const e = sim['activeEnemies'].at(-1)!
    Object.assign(e, { x: 1, y: 0, attackTimer: 999 })
    return e
  }
  for (let i = 0; i < 3; i++) sim['hit'](enemy(), 9999, 'frost', 'ice', 1, 0, 'core', 'frost')
  assert.equal(sim.frostFields.length, 2)
  const e = enemy()
  e.health = e.maxHealth = 10000
  assert.equal(sim['drag'](e), 0.78)
  sim['answer'](50)
  sim['answer'](200)
  assert.equal(sim['answerPower'], 20)
  sim.step(idle)
  assert.ok(e.health < 10000)
  for (let i = 1; i < 120; i++) {
    if (sim.tick === 119) assert.equal(sim.frostFields.length, 2)
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    sim.step(idle)
  }
  assert.equal(sim.tick, 120)
  assert.equal(sim.frostFields.length, 0)
})

test('a later ice kill replaces just the oldest circle and gets its own two seconds', () => {
  const sim = new CombatSim({ afterice: true })
  sim['spawnTimer'] = Infinity
  function freeze(x: number) {
    assert.ok(sim['spawnEnemy']('grunt', 4))
    const foe = sim['activeEnemies'].at(-1)!
    Object.assign(foe, { x, y: 0 })
    sim['hit'](foe, 9999, 'frost', 'ice', 1, 0, 'core', 'frost')
  }
  function waitUntil(tick: number) {
    for (let i = sim.tick; i < tick; i++) {
      if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
      assert.equal(sim.status, 'active')
      sim.step(idle)
    }
    assert.equal(sim.tick, tick)
  }
  freeze(8)
  freeze(9)
  waitUntil(46)
  freeze(10)
  assert.deepEqual(sim.frostFields.map(f => f.x), [9, 10])
  waitUntil(120)
  assert.deepEqual(sim.frostFields.map(f => f.x), [10])
  waitUntil(165)
  assert.equal(sim.frostFields.length, 1)
  waitUntil(166)
  assert.equal(sim.frostFields.length, 0)
})
