import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CHALLENGES, Progression, SKILLS } from '../src/progression.ts'
import { earnedArms } from '../src/fieldArms.ts'
import { trialPowers } from '../src/trialArms.ts'
import { BRANCHES, CIRCUITS } from '../src/talents.ts'
import { CombatSim } from '../src/combat.ts'
test('every node is reachable in one of sixteen distinct paths, including migrated skills', () => {
  const p = new Progression({ buildings: { home: 4 }, hero: { skillPoints: 250 } })
  const nodes = BRANCHES.flatMap((b) => b.ids)
  assert.equal(BRANCHES.length, 16)
  assert.equal(new Set(nodes).size, 68)
  assert.deepEqual(new Set(Object.keys(SKILLS)), new Set(nodes))
  for (const id of nodes) {
    assert.ok(p.learnSkill(id), id)
    assert.equal(p.learnSkill(id), false)
  }
  const old = new Progression({ hero: { skills: ['dual-wield', 'siphon'] } })
  assert.ok(old.state.hero.skills.includes('dual-wield'))
  // Profiles that blocked before Raise Guard existed keep the guard.
  assert.ok(old.state.hero.skills.includes('block'))
  assert.ok(new Progression({ hero: { skills: ['counter'] } }).state.hero.skills.includes('block'))
  assert.equal(new Progression({ hero: { skills: ['keen'] } }).state.hero.skills.includes('block'), false)
})
test('one echo per lost life, no repeated training or run payouts', () => {
  const p = new Progression({ buildings: { hearth: 3 } })
  assert.equal(p.train('skill'), false)
  const loss = { id: 'lost', outcome: 'death' as const, xp: 2 }
  assert.ok(p.finishRun(loss))
  assert.equal(p.finishRun(loss), false)
  assert.equal(p.state.echoes, 1)
  assert.ok(p.train('skill'))
  assert.equal(p.train('skill'), false)
  assert.equal(p.state.hero.skillPoints, 1)
  assert.equal(new Progression(p.state).state.echoes, 0)
})
test('power workshop charges only once per upgrade and preserves the tuning', () => {
  const count = Object.keys(CIRCUITS).length
  const p = new Progression({
    buildings: { questboard: 3 },
    unlockedStage: 4,
    deeds: { burned: 150, dead: 1100, trials: 2, wardens: 5, flyers: 125, champions: 16, field: 45, powers: 650 },
    perfectDodges: 15,
    bestChain: 200,
    ledger: { hunt: { shot: 50, electric: 50, spiders: 45, heavy: 75, poison: 70 } },
    workshop: { parts: 3 * count, powers: Object.fromEntries(Object.keys(CIRCUITS).map((id) => [id, 3])) },
    resources: { essence: 6 * count, ore: 3 * count, scrap: 3 * count },
  })
  for (const { id } of earnedArms) {
    assert.equal(p.tune(id, 0), false, id)
    assert.ok(p.unseal(id), id)
    assert.equal(p.tune(id, 1), false, id)
  }
  for (const { id } of trialPowers) {
    // Recorded uses alone must not open either socket on a locked challenge card.
    assert.equal(p.tune(id, 0), false, id)
    const goal = CHALLENGES.find(g => g.prize.kind === 'arm' && g.prize.id === id)!
    assert.ok(p.claimChallenge(goal.id), goal.id)
    assert.equal(p.tune(id, 1), false, id)
  }
  for (const id of Object.keys(CIRCUITS) as (keyof typeof CIRCUITS)[]) {
    assert.ok(p.tune(id, 0), id)
    assert.equal(p.tune(id, 0), false)
    assert.ok(p.tune(id, 1))
    assert.equal(p.state.tuning[id], 3)
  }
  assert.equal(p.state.resources.essence + p.state.resources.ore + p.state.resources.scrap + p.state.workshop.parts, 0)
  const q = new Progression(p.state)
  assert.deepEqual(q.state.tuning, p.state.tuning)
  assert.equal(new Progression().tune('aura', 0), false)
})
test('only an unlocked third slot can carry another distinct unlocked blueprint', () => {
  const options = {
    expedition: true,
    starter: 'pistol',
    reserveWeapon: 'sun',
    unlockedManuals: ['pistol', 'sun'],
  } as const
  assert.deepEqual(new CombatSim(options).loadout, ['katana', 'pistol'])
  assert.deepEqual(new CombatSim({ ...options, skills: ['harness'] }).loadout, ['katana', 'pistol', 'sun'])
  assert.equal(new CombatSim({ ...options, skills: ['harness'], reserveWeapon: 'frost' }).loadout.length, 2)
})
test('last breath can rescue the player once, and dash creates a pulse only with the talent', () => {
  const s = new CombatSim({ skills: ['shelter', 'wake'] })
  s.step({ aimX: 1, aimY: 0, attack: false, moveX: 1, moveY: 0, dash: true })
  assert.ok(s.events.some((e) => e.type === 'surge'))
  s.player.invulnerable = 0
  s['hurt'](1000, false)
  assert.ok(s.player.health > 0)
  s.player.invulnerable = 0
  s['hurt'](1000, false)
  assert.equal(s.status, 'dead')
})
test('meteor upgrades produce two separate impacts with the boosted radius', () => {
  const s = new CombatSim({ autoPowers: { aura: 0, meteor: 1 }, tuning: { meteor: 3 } })
  s['spawnEnemy']('brute', 5)
  let count = 0
  for (let i = 0; i < 80; i++) {
    s.step({ aimX: 1, aimY: 0, attack: false, moveX: 0, moveY: 0 })
    count += s.events.filter((e) => e.powerId === 'meteor' && e.powerPhase === 'impact' && e.power > 3).length
  }
  assert.equal(count, 2)
})
test('the three letters follow construction, persist exactly one answer and grant only that bonus', () => {
  const g = new Progression({ buildings: { hearth: 3, forge: 4, home: 4 } })
  assert.equal(g.readLetter(1, 1), false)
  assert.ok(g.readLetter(0, 0))
  const p = new Progression(g.state)
  assert.equal(p.readLetter(0, 1), false)
  assert.ok(p.readLetter(1, 1))
  assert.ok(p.readLetter(2, 1))
  assert.equal(p.bonuses().health, 25)
  assert.ok(Math.abs(p.bonuses().damage - 0.14) < 1e-8)
  assert.equal(new Progression().readLetter(0, 0), false)
})

test('the water crest uses the collision extent and pooled events forget the previous width', () => {
  const s = new CombatSim({ tuning: { waterfall: 3 } })
  s['spawnEnemy']('brute', 4)
  const victim = s.enemies.find((e) => e.active)!
  s['waterfallPower'](victim, 1)
  const wave = s.events[0]
  assert.equal(wave.halfWidth, 1.21 * 1.45)
  assert.equal(wave.power, 11.1)
  s.events.length = 0
  s['emit']('dash', 0, 0, 0)
  assert.equal(s.events[0].halfWidth, undefined)
})
test('dual pistols follow the active model and spend one charge for two projectiles', () => {
  const s = new CombatSim({ primary: 'pistol', skills: ['dual-wield'] })
  const start = s.player.magazine
  const input = { aimX: 1, aimY: 0, attack: true, moveX: 0, moveY: 0 }
  assert.equal(s.dualPistols, true)
  s.step(input)
  assert.equal(s.projectiles.filter((p) => p.active && p.friendly).length, 2)
  assert.equal(s.player.magazine, start - 1)
  s.step({ ...input, swap: true, attack: false })
  assert.equal(s.dualPistols, false)
})
test('the guardian locks its second phase before firing and cannot track a last-second dodge', () => {
  const s = new CombatSim({ expedition: true, route: true })
  s['spawnEnemy']('boss', 6)
  const boss = s.enemies.find((e) => e.kind === 'boss' && e.active)!
  boss.attackTimer = 0
  boss.health = boss.maxHealth * 0.45
  boss.x = -6
  boss.y = 0
  const still = { aimX: 1, aimY: 0, attack: false, moveX: 0, moveY: 0 }
  s.step(still)
  assert.ok(boss.telegraph > 0.6)
  s.player.y = 6
  for (let j = 0; j < 44; j++) s.step(still)
  const bolts = s.projectiles.filter((p) => p.active && !p.friendly && p.element === 'electric')
  assert.equal(bolts.length, 9)
  assert.ok(bolts.every((p) => p.vx > 0))
  assert.ok(Math.abs(bolts.reduce((a, p) => a + p.vy, 0)) < 0.001)
})
