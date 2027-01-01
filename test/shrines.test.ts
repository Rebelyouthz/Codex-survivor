import { test } from 'node:test'
import assert from 'node:assert/strict'
import { swordPeriod, swordTicks } from '../src/swordChain.ts'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { Progression } from '../src/progression.ts'
import { SurveyBook } from '../src/expeditionMap.ts'
import { SHRINE_REACH, SHRINE_TICKS } from '../src/shrines.ts'
import { furnish } from '../src/spoils.ts'
import { SpoilsView } from '../src/spoilsView.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
function run(opts: CombatOptions = {}) {
  const sim = new CombatSim({ expedition: true, route: true, profileLevel: 8, seed: 11, ...opts })
  sim['spawnTimer'] = sim['nextBeast'] = sim['nextScarab'] = 1e9
  return sim
}
function stand(sim: CombatSim, ticks = SHRINE_TICKS) {
  const site = sim.activeShrine!
  sim.player.x = site.x
  sim.player.y = site.y
  for (let i = 0; i < ticks; i++) sim.step(idle)
  return site
}

test('shrines roll 2–7% without letting terrain reroll the grade or moving a shrine onto a quest', () => {
  const approach = { x: -7, y: -5 }
  const quest = { x: 9, y: 4, clear: 3.6 }
  const sites = new Set<number>()
  for (let seed = 1; seed <= 256; seed++) {
    const plain = furnish(seed, 1, 1, 28, [quest], undefined, approach)
    const east = furnish(seed, 1, 1, 28, [quest], (x, _, r) => x > r, approach)
    const s = east.shrine!
    assert.ok(s.x > SHRINE_REACH)
    assert.equal(s.grade, plain.shrine!.grade)
    assert.equal(s.percent, 2 + s.grade)
    sites.add(s.percent)
    assert.ok(Math.hypot(s.x, s.y) > 5 + SHRINE_REACH)
    assert.ok(Math.hypot(s.x - quest.x, s.y - quest.y) > quest.clear + SHRINE_REACH)
    for (const p of [...east.traps, east.cache, east.altar])
      assert.ok(Math.hypot(s.x - p.x, s.y - p.y) > SHRINE_REACH + 1)
  }
  assert.deepEqual([...sites].sort(), [2, 3, 4, 5, 6, 7])
  assert.equal(furnish(1, 1, 1, 28, [], () => false, approach).shrine, undefined)
})

test('leaving loses charge, the final tick lights once, rebuilding cannot pay again', () => {
  const sim = run()
  const rate = sim['tabletWeapon']('pistol').rate
  const site = stand(sim, SHRINE_TICKS - 1)
  assert.equal(sim['tabletWeapon']('pistol').rate, rate)
  sim.player.x += SHRINE_REACH + 0.1
  sim.step(idle)
  assert.equal(site.worked, SHRINE_TICKS - 3)
  stand(sim, 3)
  assert.equal(site.lit, sim.tick)
  assert.equal(sim.activeShrine, undefined)
  const expected = rate * (1 + site.percent / 100)
  assert.ok(Math.abs(sim['tabletWeapon']('pistol').rate - expected) < 1e-8)
  assert.deepEqual(sim.events.filter(e => e.source === 'shrine').map(e => e.power), [site.grade])
  sim.furnish(1, x => x > 0)
  assert.equal(sim.activeShrine, undefined)
  for (let i = 0; i < SHRINE_TICKS; i++) sim.step(idle)
  assert.ok(Math.abs(sim['tabletWeapon']('pistol').rate - expected) < 1e-8)
  sim.player.x = sim.vaultSite.x
  sim.player.y = sim.vaultSite.y
  const vault = sim.enterArchive(true)!
  assert.equal(vault.activeShrine, undefined)
  assert.equal(vault['tabletWeapon']('pistol').rate, rate)
  vault.passage!.crossed = true
  assert.ok(sim.leaveArchive(vault))
  assert.ok(Math.abs(sim['tabletWeapon']('pistol').rate - expected) < 1e-8)
  assert.equal(run()['tabletWeapon']('pistol').rate, rate)
})

test('the three sectors affect real weapon cadence, automatic casts and active skills independently', () => {
  const sim = run()
  const gun = sim['tabletWeapon']('pistol').rate
  const blade = sim['tabletWeapon']('katana').rate
  const opening = stand(sim)
  const speed = 1 + opening.percent / 100
  assert.ok(Math.abs(sim['tabletWeapon']('pistol').rate - gun * speed) < 1e-8)
  sim['attack']()
  const newRate = sim['tabletWeapon']('katana').rate
  assert.ok(Math.abs(newRate - blade * speed) < 1e-8)
  assert.ok(Math.abs(60 * sim['attackTimer'] - swordPeriod(1, 3, swordTicks(speed))) < 1e-8)
  assert.equal(sim['powerRecovery']('meteor', 1), 1)

  sim.phase = 2
  const recovery = 1 - stand(sim).percent / 100
  assert.equal(sim['powerRecovery']('meteor', 1), recovery)
  sim['activePowerLevels'].meteor = sim['activePowerLevels'].aura = 1
  sim['spawnEnemy']('grunt', 4)
  Object.assign(sim['activeEnemies'][0]!, { x: sim.player.x + 3, y: sim.player.y, health: 500 })
  sim['updatePowers']()
  assert.equal(sim['nextPowerTick'].meteor - sim.tick, Math.round(279 * recovery))
  assert.equal(sim['nextPowerTick'].aura - sim.tick, Math.round(77 * recovery))

  sim.phase = 3
  const skill = 1 - stand(sim).percent / 100
  sim.action = 'flareguard'
  sim.cardLevels.flareguard = 1
  sim.relicCharge = 0
  sim['stepAction'](idle)
  assert.ok(Math.abs(1 / (sim.relicCharge * 60) - skill * 10) < 1e-8)
  assert.ok(sim.tabletMetric('flareguard', 1, 0)!.includes(String(Number((skill * 10).toFixed(2)))))
  assert.ok(Math.abs(sim['tabletWeapon']('pistol').rate - gun * speed) < 1e-8)
  assert.equal(sim['powerRecovery']('meteor', 1), recovery)
})

test('only the active campaign sector offers a shrine, never a trial, vault or boss', () => {
  for (const opts of [{ passage: 'archive' }, { passage: 'trail' }, { perimeter: true }, { trainingOpening: true },
    { endless: true }, { pursuit: true }, { route: false }] as const) assert.equal(run(opts).activeShrine, undefined)
  const sim = run()
  const site = stand(sim, 20)
  sim['beginTrial'](sim.altars.find(a => a.phase === 1)!)
  assert.equal(sim.activeShrine, undefined)
  sim['updateTrials']()
  assert.equal(site.worked, 20)
  sim['endTrial'](false)
  sim.bossSpawned = true
  assert.equal(sim.activeShrine, undefined)
  sim['updateTrials']()
  assert.equal(site.worked, 20)
})

test('rarity pin, world meter, waypoint and pooled marks retire when the shrine is spent', () => {
  const sim = run()
  const book = new SurveyBook(), field = new FieldWork(false, 1), profile = new Progression()
  const chart = () => book.read(sim, field, profile)
  const site = stand(sim, 42)
  const pin = chart().pins.find(a => a.anchor === site)!
  assert.match(pin.tint!, /^#[\da-f]{6}$/i)
  assert.ok(pin.label.includes(site.benefit))
  book.follow(pin)
  assert.equal(chart().pin?.anchor, site)
  const view = new SpoilsView()
  const draw = () => {
    const marks: unknown[][] = []
    view.begin(sim.elapsed)
    view.field(sim, { add: (...args: unknown[]) => marks.push(args) } as never)
    view.finish()
    return marks.filter(a => a[0] === 'disc' && a[1] === site.x && a[2] === site.y)
  }
  try {
    assert.equal(draw()[0]![7], 0.5)
    const lights = view['mark'].mesh.count
    stand(sim, 42)
    assert.equal(draw().length, 0)
    assert.equal(view['mark'].mesh.count, lights - 3)
    assert.equal(chart().pin, undefined)
    assert.ok(!book.tracking)
  } finally {
    view.dispose()
  }
})
