import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression, spares } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { gate, paths, roster, handSite, Passage, aligned, gemBonus } from '../src/paths.ts'
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function veteran() {
  const game = new Progression({ buildings: { forge: 9, hearth: 9 } })
  game.findBlade()
  game.finishRun({ stage: 1, xp: 50, outcome: 'victory' })
  return game
}
test('trail rewards require a campaign win, current attempt and ordered rooms, survive a loss and never advance campaign', () => {
  const fresh = new Progression()
  assert.equal(fresh.beginPath(1, 'skip'), false)
  const game = veteran()
  const threat = game.state.threat
  assert.equal(game.beginPath(2, 'early'), false)
  assert.ok(game.beginPath(1, 'first'))
  assert.equal(game.bankRoom('first', 1), false)
  assert.ok(game.bankRoom('first', 0))
  assert.equal(game.bankRoom('first', 0), false)
  assert.ok(game.beginPath(1, 'second'))
  assert.equal(game.bankRoom('first', 1), false)
  for (let i = 0; i < 3; i++) assert.ok(game.bankRoom('second', i))
  const saved = new Progression(game.state)
  assert.equal(saved.beginPath(1, 'third'), false)
  assert.equal(saved.takeStone('second', 3), false)
  assert.ok(saved.takeStone('second', 0))
  assert.equal(saved.takeStone('second', 0), false)
  assert.equal(saved.state.paths.fragments, 4)
  assert.deepEqual(saved.state.threat, threat)
  assert.equal(saved.state.unlockedStage, 2)
  assert.equal(saved.state.stats.victories, 1)
})
test('gem cutting, free removal, mount protection, saved weapon-only bonus and 3:1 fusion', () => {
  const game = veteran()
  const id = game.state.inventory.equipped.melee!
  assert.ok(id)
  assert.equal(game.fitStone(id), false)
  for (let i = 0; i < 3; i++) {
    const run = 'r' + i
    game.beginPath(1, run)
    for (let j = 0; j < 3; j++) game.bankRoom(run, j)
    game.takeStone(run, 0)
  }
  const before = heroKit(game).bonuses
  assert.ok(game.fitStone(id))
  assert.ok(game.fitStone(id, 0))
  const saved = new Progression(game.state)
  const after = heroKit(saved).bonuses
  assert.equal(after.katana.damage, before.katana.damage * 1.03)
  assert.deepEqual(after.pistol, before.pistol)
  assert.equal(saved.cutStone(0), false)
  assert.equal(saved.salvageItem(id), false)
  assert.equal(spares(saved.state, { ...saved.state.inventory.items[0], id: 'copy' }).length, 0)
  assert.ok(saved.fitStone(id))
  assert.equal(saved.state.paths.fragments, 6)
  assert.ok(saved.cutStone(0))
  assert.deepEqual(saved.state.paths.stones.slice(0, 4), [0, 0, 0, 1])
  assert.equal(saved.cutStone(18), false)
  assert.equal(gemBonus(18, true), 4.8)
})
test('twelve room budgets, caps and thresholds including walking away before a gate can open', () => {
  for (let stage = 1; stage <= 4; stage++) {
    const path = new Passage(stage)
    for (let room = 0; room < 3; room++) {
      assert.equal(
        roster(stage, room).reduce((s, u) => s + u.hp, 0),
        Math.round(paths[stage - 1].hp[room] * 0.89),
      )
      const remaining: string[] = []
      for (let frame = 0; frame < 10000 && !path.clear; frame++) {
        path.step(gate, remaining.length, remaining.filter((x) => ['ram', 'brute', 'seer'].includes(x)).length, (u) => {
          remaining.push(u.kind)
          return true
        })
        assert.ok(remaining.length <= 18)
        assert.ok(remaining.filter((x) => ['ram', 'brute', 'seer'].includes(x)).length <= 2)
        if (frame % 36 === 0) remaining.shift()
      }
      assert.equal(path.wave, 3 + room)
      assert.equal(path.sent, 44 + room * 12)
      assert.ok(path.clear && !path.crossed)
      path.step({ x: 0, y: 0 }, 0, 0, () => false)
      path.step(gate, 0, 0, () => false)
      assert.ok(path.crossed)
      assert.equal(path.advance(), room < 2)
    }
  }
})
test('archive freezes the campaign and transfers injuries back, the passage remains locked', () => {
  const sim = new CombatSim({ ...heroKit(veteran()), route: true, ringbreaker: true })
  assert.equal(sim.enterArchive(true), undefined)
  Object.assign(sim.player, handSite)
  assert.equal(sim.enterArchive(false), undefined)
  assert.equal(aligned(1), false)
  const inside = sim.enterArchive(aligned(2))!
  assert.ok(inside)
  assert.equal(sim.leaveArchive(inside), false)
  for (let i = 0; i < 150; i++) {
    inside.step(idle)
    sim.step(idle)
  }
  assert.equal(sim.tick, 0)
  assert.equal(inside.tick, 150)
  inside.player.health = 19
  inside.passage!.wax = [false, false, true]
  assert.ok(sim.leaveArchive(inside))
  assert.equal(sim.chalkFracture, false)
  assert.equal(sim.player.health, 19)
  assert.equal(sim.player.invulnerable, 0.85)
  assert.equal(sim.objectives[3].complete, false)
  assert.equal(sim.enterArchive(true), undefined)
})
test('a live trail can be cleared with normal attack commands and never grants campaign victory', () => {
  const sim = new CombatSim({
    passage: 'trail',
    profileLevel: 4,
    expedition: true,
    maxHealth: 20000,
    damageMultiplier: 12,
    oneHand: true,
    seed: 231,
  })
  assert.ok(sim.passage)
  assert.equal(sim.route, false)
  for (let frame = 0; frame < 23000 && !sim.passage.clear; frame++) {
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    const enemy = sim.enemies.find((e) => e.active)
    const x = (enemy?.x ?? 0) - sim.player.x,
      y = (enemy?.y ?? 0) - sim.player.y
    const r = Math.hypot(x, y) || 1
    sim.step({ ...idle, moveX: x / r, moveY: y / r, attack: true })
  }
  assert.ok(sim.passage.clear, JSON.stringify([sim.passage.sent, sim.kills, sim.status]))
  assert.equal(sim.kills, 44)
  assert.equal(sim.status, 'active')
  assert.equal(sim.advanceRoom(), false)
  Object.assign(sim.player, { x: 0, y: 0 })
  sim.step(idle)
  Object.assign(sim.player, gate)
  sim.step(idle)
  assert.ok(sim.advanceRoom())
  assert.equal(sim.phase, 2)
  assert.equal(sim.passage.wave, 0)
})
test('the two vault locks and rewards persist independently and cannot pay twice', () => {
  const game = veteran()
  assert.equal(game.archiveStep(3, 1), false)
  assert.ok(game.archiveStep(1, 1))
  assert.ok(game.archiveStep(2, 1))
  assert.ok(game.archiveStep(1, 2))
  const saved = new Progression(game.state)
  assert.equal(saved.vaultProgress(1), 2)
  assert.equal(saved.vaultProgress(2), 1)
  const before = new CombatSim(heroKit(saved)).manualSlots
  assert.ok(saved.archiveStep(3))
  assert.equal(saved.archiveStep(3), false)
  assert.ok(saved.archiveStep(2, 2))
  assert.ok(saved.archiveStep(3, 2))
  assert.equal(saved.archiveStep(3, 2), false)
  const sim = new CombatSim(heroKit(new Progression(saved.state)))
  assert.ok(sim.chalkFracture && sim.mirrorStitch)
  assert.equal(sim.manualSlots, before + 1)
  assert.equal(saved.state.unlockedStage, 2)
})
test('glass lift needs both reflections and a walk out, without altering the outer clock, ammo or quest', () => {
  const outer = new CombatSim({ ...heroKit(veteran()), stage: 2, route: true })
  Object.assign(outer.player, outer.vaultSite)
  assert.equal(outer.enterArchive(true), undefined)
  outer.phase = 2
  const before = outer.manualSlots
  const inside = outer.enterArchive(true)!
  assert.ok(inside)
  const a = inside.passage!
  for (let i = 0; i < 1300; i++) a.step(gate, 0, 0, () => true)
  assert.equal(a.wave, 1)
  assert.equal(a.reflected, 0)
  for (let i = 0; i < 3000 && !a.clear; i++) a.step({ x: a.reflected === 0 ? -4 : 4, y: 2 }, 0, 0, () => true)
  assert.ok(a.clear)
  assert.equal(a.reflected, 2)
  assert.equal(outer.leaveArchive(inside), false)
  a.step(gate, 0, 0, () => true)
  assert.ok(outer.leaveArchive(inside))
  assert.equal(outer.tick, 0)
  assert.equal(outer.phase, 2)
  assert.equal(outer.manualSlots, before + 1)
  assert.equal(outer.player.magazine, inside.player.magazine)
  assert.equal(outer.objectives[4].complete, false)
  assert.equal(outer.enterArchive(true), undefined)
})
test('a cracked seal can be repaired in the lull, not while a ram is still alive', () => {
  const path = new Passage(1, true)
  path.wave = 1
  path.sent = path.boundary
  path.wax[0] = false
  for (let i = 0; i < 100; i++) path.step({ x: -4, y: 2 }, 1, 1, () => false)
  assert.equal(path.intact, 2)
  for (let i = 0; i < 45; i++) path.step({ x: -4, y: 2 }, 0, 0, () => false)
  assert.equal(path.intact, 3)
})
test('secondary hits cannot bounce back and pellets share the cooldown', () => {
  const sim = new CombatSim({ passage: 'trail', chalkFracture: true, mirrorStitch: true })
  for (let i = 0; i < 185; i++) sim.step(idle)
  const [a, b, c] = sim.enemies.filter((e) => e.active)
  for (const [i, e] of [a, b, c].entries())
    Object.assign(e, { x: 1 + i, y: 1, health: 10000, maxHealth: 10000, kind: 'grunt' })
  const fire = () => (sim as any).hit(a, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  fire()
  assert.ok(b.health < 10000)
  assert.equal(c.health, 10000)
  const once = b.health
  for (let i = 0; i < 4; i++) fire()
  assert.equal(b.health, once)
  assert.equal(c.health, 10000)
  fire()
  assert.ok(c.health < 10000)
  assert.ok(b.health < once)
})

function openZero() {
  const game = new Progression()
  for (let stage = 1; stage <= 4; stage++) assert.ok(game.finishRun({ stage, xp: 99, outcome: 'victory' }))
  assert.ok(game.claimGiza(2))
  assert.equal(game.kindleSun(), false)
  for (const step of [1, 2, 3]) assert.ok(game.archiveStep(step, 5))
  return game
}
test('Sun Seal survives a loss, binds at the last room and is never spent twice', () => {
  const game = openZero()
  assert.equal(game.kindleSun(), false)
  assert.ok(game.beginPath(4, 'lost'))
  assert.ok(game.bankRoom('lost', 0))
  assert.ok(game.beginPath(1, 'win'))
  for (let i = 0; i < 3; i++) assert.ok(game.bankRoom('win', i))
  const saved = new Progression(game.state)
  assert.equal(saved.stoneGrade, 4)
  assert.equal(saved.takeStone('lost', 0), false)
  assert.equal(saved.kindleSun(), false)
  assert.ok(saved.takeStone('win', 2))
  assert.equal(saved.takeStone('win', 0), false)
  assert.equal(saved.state.paths.stones[14], 1)
  assert.equal(saved.state.paths.sunSeal, null)
  assert.equal(saved.state.paths.fragments, 4)
  assert.equal(saved.claimGiza(2), false)
})
test('later victories cannot reroll an older pending stone and nine earned Legendary stones cut one Mythical', () => {
  let game = openZero()
  const run = (i: number) => {
    assert.ok(game.beginPath(2, 'pass' + i))
    for (let n = 0; n < 3; n++) assert.ok(game.bankRoom('pass' + i, n))
    game = new Progression(game.state)
  }
  run(0)
  assert.ok(game.takeStone('pass0', 1))
  run(1)
  assert.ok(game.kindleSun())
  game = new Progression(game.state)
  assert.equal(game.stoneGrade, 1)
  assert.ok(game.takeStone('pass1', 1))
  assert.equal(game.state.paths.stones[4], 1)
  for (let i = 2; i <= 9; i++) {
    if (i > 2) assert.ok(game.kindleSun())
    assert.equal(game.kindleSun(), false)
    run(i)
    assert.ok(game.takeStone('pass' + i, 1))
  }
  assert.equal(game.state.paths.stones[13], 9)
  for (let i = 0; i < 3; i++) assert.ok(game.cutStone(13))
  assert.ok(game.cutStone(16))
  assert.equal(game.state.paths.stones[19], 1)
  assert.equal(game.state.paths.stones[13], 0)
})
test('a stale or incomplete save cannot grant a Sun Seal or collect a phantom trail', () => {
  const game = new Progression({ paths: { stage: 4, run: 'phantom', rooms: 2, sunSeal: 'ready', zero: 3 } })
  assert.equal(game.state.paths.sunSeal, null)
  assert.equal(game.bankRoom('phantom', 2), false)
  assert.equal(game.takeStone('phantom', 0), false)
})
test('trail sword cuts only incoming shots inside the arc and Glass Pass sends them back once', () => {
  for (const stage of [1, 2, 3, 4]) {
    const s = new CombatSim({ stage, passage: 'trail', starter: 'katana', expedition: true })
    const dart = (x: number, v: number) =>
      s['spawnProjectile'](s.player.x + x, s.player.y, 0.7, v, 0, 6, 9, false, 'enemy', 'fire', 0.15, 2, 1)
    dart(1, -1)
    dart(1, 1)
    dart(-1, 1)
    dart(6, -1)
    const shots = s['activeProjectiles'].slice()
    s['swing'](2, false, false, 1, 0)
    assert.equal(shots[0].active, stage === 2)
    assert.equal(
      shots.slice(1).every((q) => q.active && !q.friendly),
      true,
    )
    if (stage === 2) {
      assert.ok(shots[0].friendly && shots[0].vx > 0)
      assert.equal(shots[0].element, 'ice')
      s['swing'](2, false, false, 1, 0)
      assert.equal(shots[0].damage, 27)
    }
  }
})

test('only a connected third cut grants the longer guard on crossfire trails', () => {
  for (const stage of [1, 2, 3, 4]) {
    const s = new CombatSim({ stage, passage: 'trail', starter: 'katana', expedition: true })
    const slash = (step: number) => s['swing'](1, false, false, 1, 0, '', step)
    slash(3)
    assert.equal(s['risingGuard'], 0)
    assert.ok(s['spawnEnemy']('grunt', 1, 0))
    const foe = s['activeEnemies'][0]!
    foe.swarm = false
    foe.maxHealth = foe.health = 500
    foe.x = s.player.x + 1
    foe.y = s.player.y
    slash(2)
    assert.equal(s['risingGuard'], 0)
    slash(3)
    assert.equal(s['risingGuard'] - s.tick, [24, 48, 24, 42][stage - 1])
  }
})

test('trail rack reloads cost half the additional magazine time in either order and skip dry reserves', () => {
  function rack(first: 'shotgun' | 'smg', passage?: 'trail' | 'archive', ammo = 8, fast = false) {
    const second = first === 'shotgun' ? 'smg' : 'shotgun'
    const s = new CombatSim({ primary: first, secondary: second, loadout: [first, second],
      skills: fast ? ['carousel', 'quick'] : ['carousel'], passage })
    s['magazines'][first] = s['magazines'][second] = 0
    s['reserves'][first] = 5
    s['reserves'][second] = ammo
    s['syncWeapon']()
    assert.ok(s['cycleGuns']())
    assert.equal(s.reloadProgress, 0)
    return s
  }
  for (const first of ['shotgun', 'smg'] as const) {
    const s = rack(first, 'trail')
    assert.ok(Math.abs(s.player.reloadTimer - 1.49) < 1e-8)
    for (let i = 0; i < 89; i++) s.step(idle)
    assert.ok(s.player.reloadTimer > 0)
    s.step(idle)
    assert.equal(s.player.reloadTimer, 0)
    assert.equal(s['magazines'][first], 5)
    assert.equal(s['magazines'][first === 'smg' ? 'shotgun' : 'smg'], first === 'smg' ? 5 : 8)
  }
  assert.ok(Math.abs(rack('shotgun', 'trail', 8, true).player.reloadTimer - 1.49 * 0.85) < 1e-8)
  assert.equal(rack('shotgun', 'trail', 0).player.reloadTimer, 1.15)
  assert.equal(rack('shotgun', 'archive').player.reloadTimer, 1.15)
  assert.equal(rack('shotgun').player.reloadTimer, 1.15)
})

test('all four campaign vaults freeze the surface, share ammo and make death final', () => {
  for (let stage = 1; stage <= 4; stage++) {
    const outer = new CombatSim({ stage, primary: 'pistol', route: true })
    outer.phase = stage % 2 ? 1 : 2
    Object.assign(outer.player, outer.vaultSite)
    outer['attack']()
    const inside = outer.enterArchive(true)!
    assert.equal(inside.player.magazine, outer.player.magazine)
    assert.equal(inside.passage!.units.length, 18)
    assert.equal(inside.passage!.units.reduce((sum, unit) => sum + unit.hp, 0), 1080 * stage)
    inside['attack']()
    assert.equal(inside.player.magazine, outer.player.magazine - 1)
    inside.step(idle)
    outer.step(idle)
    assert.equal(outer.tick, 0)
    inside.player.invulnerable = 0
    inside['hurt'](10000, false)
    assert.equal(inside.status, 'dead')
    assert.ok(outer.leaveArchive(inside))
    assert.equal(outer.player.magazine, inside.player.magazine)
    assert.equal(outer.status, 'dead')
    assert.equal(outer.player.health, 0)
  }
})

test('Glass Pass marks both shot lanes before a sidestep and keeps overlapping attackers apart', () => {
  const s = new CombatSim({ stage: 2, passage: 'trail' })
  for (let i = 0; i < 2; i++) {
    assert.ok(s['spawnEnemy']('shooter', 6, 0))
    Object.assign(s['activeEnemies'][i], { x: s.player.x + 6, y: s.player.y, attackTimer: 0 })
  }
  s.step(idle)
  assert.equal(s['activeEnemies'].filter(e => e.telegraph > 0).length, 1)
  s.player.y += 3
  for (let i = 0; i < 28; i++) s.step(idle)
  const shots = s['activeProjectiles']
  assert.equal(shots.length, 2)
  assert.ok(shots.every(p => p.vx < 0 && Math.abs(Math.abs(p.vy / p.vx) - Math.tan(0.095)) < 1e-6))
  for (let i = 0; i < 17; i++) s.step(idle)
  assert.equal(shots.length, 2)
  s.step(idle)
  assert.equal(shots.length, 4)
  assert.ok(shots.slice(2).every(p => p.vy > 0))
  assert.equal(new CombatSim({ stage: 2, passage: 'archive' }).glassVolley('shooter'), false)
  assert.equal(new CombatSim({ stage: 2, route: true }).glassVolley('shooter'), false)
  assert.equal(new CombatSim({ stage: 4, passage: 'trail' }).glassVolley('shooter'), false)
})

test('vault runes bank on a clean exit once, with the original level threshold and overflow intact', () => {
  for (const won of [false, true]) {
    const sim = new CombatSim({ ...heroKit(veteran()), route: true, ringbreaker: true })
    Object.assign(sim.player, handSite)
    sim.xp = 22
    sim.xpRequired = 80
    const inside = sim.enterArchive(true)!
    assert.equal(inside.vaultBar, 22)
    inside.xp = 148
    inside.step(idle)
    assert.equal(inside.vaultBar, 80)
    assert.equal(sim.xp, 22)
    inside.passage!.crossed = won
    if (!won) inside.passage!.wax.fill(false)
    assert.ok(sim.leaveArchive(inside))
    assert.ok(!sim.leaveArchive(inside))
    assert.equal(sim.xp, won ? 170 : 22)
    sim.step(idle)
    if (won) {
      assert.equal(sim.status, 'surge')
      for (let n = 0; n < 54; n++) sim.step(idle)
    }
    assert.equal(sim.xp, won ? 90 : 22)
    assert.equal(sim.status, won ? 'cards' : 'active')
  }
})
