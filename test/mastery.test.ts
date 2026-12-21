import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { CombatSim } from '../src/combat.ts'
test('the two mastery branches need their parent and persist without spending points twice', () => {
  const p = new Progression({ buildings: { home: 4 }, hero: { skillPoints: 20, attributePoints: 2 } })
  assert.equal(p.learnSkill('afterimage'), false)
  assert.ok(p.learnSkill('dash'))
  assert.ok(p.learnSkill('afterimage'))
  // Riposte builds on Raise Guard, the Defence root.
  assert.equal(p.learnSkill('counter'), false)
  assert.ok(p.learnSkill('block'))
  assert.ok(p.learnSkill('counter'))
  assert.ok(p.learnSkill('siphon'))
  assert.ok(p.spendAttribute('reach'))
  assert.ok(p.spendAttribute('resonance'))
  const saved = new Progression(p.state)
  assert.equal(saved.state.hero.attributes.reach, 1)
  assert.equal(saved.state.hero.attributes.resonance, 1)
  assert.equal(saved.state.hero.skillPoints, 13)
  assert.equal(saved.learnSkill('siphon'), false)
  assert.equal(saved.state.hero.skillPoints, 13)
  assert.equal(saved.questReady('mastery'), true)
  assert.ok(saved.claimQuest('mastery'))
  assert.equal(saved.claimQuest('mastery'), false)
})
test('new combat skills change dash recovery and grant health every sixth defeat', () => {
  const s = new CombatSim({ skills: ['afterimage', 'siphon'], resonance: 2, reach: 3 })
  const idle = { moveX: 1, moveY: 0, aimX: 1, aimY: 0, attack: false }
  s.step({ ...idle, dash: true })
  assert.ok(s.player.dashCooldown > 0 && s.player.dashCooldown < 0.82)
  assert.equal(s.attractRadius, 3.5)
  for (let j = 0; j < 20; j++) s.step({ ...idle, moveX: 0 })
  s.player.invulnerable = 60
  s.player.health = 40
  s.xpRequired = 9999
  for (let i = 0; i < 6; i++) {
    s['spawnEnemy']('grunt', 1)
    const enemy = s.enemies.find((e) => e.active)!
    enemy.x = s.player.x + 1
    enemy.y = s.player.y
    enemy.health = 1
    for (let j = 0; j < 40 && enemy.active; j++) s.step({ ...idle, moveX: 0, attack: true })
  }
  assert.ok(s.kills >= 6)
  assert.ok(s.charge >= 6.48 - 1e-5)
  assert.ok(s.player.health >= 43)
})
test('the echo contract requires each distinct map, and saved memories survive another expedition', () => {
  const p = new Progression()
  for (const key of ['a1-shard', 'a1-shard', 'a3-shard']) p.remember(key)
  assert.equal(p.questReady('echoes'), false)
  p.finishRun({ xp: 4, outcome: 'death' })
  const q = new Progression(p.state)
  q.remember('a2-shard')
  assert.equal(q.questReady('echoes'), true)
  assert.ok(q.claimQuest('echoes'))
  assert.equal(q.state.coins, p.state.coins + 24)
})
test('delayed fire damage remembers its original source when the player switches', () => {
  const s = new CombatSim({ primary: 'katana' })
  s['spawnEnemy']('grunt', 2)
  const e = s.enemies.find((e) => e.active)!
  s['hit'](e, 1, 'sun', 'fire', 1, 0, 'core', 'hit')
  e.health = 0.01
  s.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false })
  assert.equal(s.events.find((event) => event.type === 'kill')?.weapon, 'sun')
})
