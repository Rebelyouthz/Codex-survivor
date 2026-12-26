import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'
import { SPECIES } from '../src/bestiary.ts'
import { WardenFinale, rites } from '../src/wardenFinale.ts'
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function battle(stage: number, threat = 0) {
  const s = new CombatSim({
    seed: 401,
    stage,
    threat,
    route: true,
    expedition: true,
    profileLevel: 9,
    wardenFinales: true,
  })
  s['spawnEnemy']('boss', 4)
  const boss = s.enemies.find((e) => e.active)!
  if (stage === 4) s['receive'](boss)
  s.bossSpawned = true
  return { s, boss }
}
test('four separate performances, one kill and one bonus in each fight, across all threat levels', () => {
  const endings = new Set<string>()
  for (let stage = 1; stage <= 4; stage++)
    for (let threat = 0; threat <= 12; threat++) {
      const { s, boss } = battle(stage, threat)
      assert.equal(boss.guise, rites[stage - 1].body)
      boss.health = 1
      s['hit'](boss, 1000, 'katana', 'physical', 1, 0, 'head', 'katana')
      const f = s.finale!
      assert.ok(f)
      const tick = s.tick
      let kills = 0
      let after = false
      for (let i = 0; i < 600 && s.status === 'active'; i++) {
        const finish = f.waiting && f.age === 34
        s.step({ ...idle, finish })
        assert.equal(s.tick, tick)
        const pose = f.pose()
        assert.ok(Number.isFinite(pose.x + pose.y + pose.height + pose.yaw))
        if (f.waiting) assert.equal(pose.height, 0)
        for (const event of s.events) {
          if (event.type !== 'kill') continue
          const hit = s.events.find((e) => e.type === 'attack' && e.message === 'execution')!
          assert.deepEqual({ x: hit.x, y: hit.y, z: hit.z }, f.contact)
          assert.equal(f.sinceHit, 0)
          assert.equal(event.source, f.rite.source)
          const plan = planDemise(event, SPECIES[f.rite.body], 774, 1)
          endings.add(plan.name)
          kills++
        }
        if (f.struck && s.status === 'active') after = true
      }
      assert.ok(after)
      assert.equal(kills, 1)
      assert.equal(s.status, 'victory')
      assert.equal(s.kills, 1)
      assert.equal(boss.active, false)
      assert.ok(s.spoils.couplings >= 2)
      const loot = JSON.stringify(s.spoils)
      s.step({ ...idle, finish: true })
      assert.equal(JSON.stringify(s.spoils), loot)
    }
  assert.equal(endings.size, 4)
})
test('holding through a nonlethal stagger cannot claim a kill or repeat the opening', () => {
  const { s, boss } = battle(1)
  boss.health = boss.maxHealth * 0.02
  s['hit'](boss, 1, 'pistol', 'physical', 1, 0, 'arm', 'pistol')
  assert.ok(s.finale)
  for (let i = 0; i < 153; i++) s.step({ ...idle, finish: true })
  assert.equal(s.finale, undefined)
  assert.equal(s.status, 'active')
  assert.equal(s.kills, 0)
  s['hit'](boss, 100000, 'pistol', 'physical', 1, 0, 'arm', 'pistol')
  assert.equal(s.status, 'victory')
  assert.equal(s.kills, 1)
})
test('a lethal hit still counts on timeout, with the original weapon and no timed bonus', () => {
  const { s, boss } = battle(3)
  boss.health = 1
  s['hit'](boss, 5000, 'shotgun', 'physical', 1, 0, 'leg', 'shotgun')
  for (let i = 0; i < 153; i++) s.step(idle)
  assert.equal(s.status, 'victory')
  assert.equal(s.events.find((e) => e.type === 'kill')?.weapon, 'shotgun')
  assert.equal(s.spoils.couplings, 1)
})
test('bleeding and burning open the same window and cannot skip a boss', () => {
  for (const fire of [true, false]) {
    const { s, boss } = battle(2)
    boss.health = 0.001
    if (fire) {
      boss.statusElement = 'fire'
      boss.statusTime = 2
    } else boss.wound = 2
    s.step(idle)
    assert.ok(s.finale)
    assert.equal(s.kills, 0)
  }
})
test('training and endless have no campaign finisher', () => {
  for (const mode of [{ trainingOpening: true }, { endless: true }]) {
    const s = new CombatSim({ route: true, wardenFinales: true, ...mode })
    s['spawnEnemy']('boss', 6)
    const e = s.enemies.find((e) => e.active)!
    s['hit'](e, 1e6, 'pistol', 'physical', 1, 0, 'head', 'pistol')
    assert.equal(s.finale, undefined)
  }
})

test('the first press cannot also win the second prompt, and assist extends both', () => {
  const { s, boss } = battle(2)
  boss.health = 1
  s['hit'](boss, 1000, 'katana', 'physical', 1, 0, 'head', 'katana')
  const f = s.finale!
  for (let i = 0; i < 20; i++) s.step(idle)
  for (let i = 0; i < 240 && s.finale; i++) s.step({ ...idle, finish: true })
  assert.equal(f.phase, 2)
  assert.equal(s.spoils.couplings, 1)
  assert.equal(s.status, 'victory')
  const assisted = new WardenFinale(2, boss, s.player, f.blow, true)
  for (let i = 0; i < 170; i++) assert.equal(assisted.tick(false), 'wait')
  assert.equal(assisted.tick(true), 'cue')
  while (!assisted.waiting) assisted.tick(false)
  for (let i = 0; i < 170; i++) assert.equal(assisted.tick(false), 'wait')
  assert.equal(assisted.tick(true), 'cue')
})
