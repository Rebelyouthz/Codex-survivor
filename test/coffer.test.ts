import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import {
  attunement,
  artifacts,
  attuned,
  drawArtifact,
  familyOf,
  gradeOf,
  placesAt,
  type Attuned,
} from '../src/coffer.ts'
import { CombatSim } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { rewardsSince } from '../src/story.ts'
import { lootIcon } from '../src/rewards.ts'
const base = { buildings: { hearth: 3, forge: 4 }, hero: { level: 4 }, resources: { scrap: 150, essence: 120 } }
test('seven deliveries survive reloads, missed days and duplicate or backwards clock claims', () => {
  assert.equal(new Progression().claimSupply(1), false)
  let p = new Progression(base)
  for (let i = 1; i <= 7; i++) {
    assert.ok(p.claimSupply(i * 2))
    p = new Progression(p.state)
    assert.equal(p.claimSupply(i * 2), false)
    assert.equal(p.claimSupply(i * 2 - 1), false)
  }
  assert.deepEqual(p.state.coffer.chests, [1, 2, 2, 1, 1, 0])
  assert.equal(p.state.coffer.keys, 7)
  assert.ok(p.claimSupply(18))
  assert.equal(p.state.coffer.chests[0], 2)
})
test('artifact drops can bind, combine in pairs, temper and ascend to Mythical', () => {
  const p = new Progression({ ...base, coffer: { keys: 4, chests: [4] } })
  const start = p.bonuses()
  for (const roll of [0, 0.08, 0.15]) assert.ok(p.openChest(0, roll))
  assert.ok(p.equipArtifact(0))
  assert.ok(p.bonuses().health < start.health && p.bonuses().damage > start.damage)
  assert.ok(p.equipArtifact(1))
  assert.equal(attunement(p.state.coffer).pair, 0)
  assert.equal(p.equipArtifact(2), false)
  for (let i = 1; i < 24; i++) assert.ok(p.temperArtifact(0))
  assert.equal(gradeOf(p.state.coffer.ranks[0]), 5)
  assert.equal(p.temperArtifact(0), false)
  assert.deepEqual(new Progression(p.state).state.coffer, p.state.coffer)
  assert.ok(p.equipArtifact(1))
  assert.equal(attunement(p.state.coffer).pair, -1)
  assert.equal(new Set(artifacts.map((_, i) => lootIcon('artifact-' + i))).size, 18)
})
test('three equal chests merge, invalid rolls never burn a key, rewards include new artifacts', () => {
  const p = new Progression({ ...base, coffer: { keys: 3, chests: [3] } })
  assert.ok(p.mergeChests(0))
  assert.equal(p.mergeChests(0), false)
  assert.equal(p.openChest(1, 1), false)
  assert.equal(p.openChest(1, NaN), false)
  const before = p.state
  assert.ok(p.openChest(1, 0.15))
  assert.equal(p.state.coffer.keys, 2)
  assert.ok(rewardsSince(before, p.state).some((r) => r.key === 'artifact-2' && r.rarity === 'Uncommon'))
  assert.equal(p.openChest(1, 0), false)
})
test('no artifacts before level 4, profile and milestones grant once even after reload', () => {
  const p = new Progression({ buildings: base.buildings })
  p.claimSupply(1)
  assert.ok(p.openChest(0, 0))
  assert.ok(!p.state.coffer.ranks.some(Boolean))
  assert.ok(p.finishRun({ outcome: 'death', id: 'aa', xp: 1000 }))
  assert.equal(p.state.coffer.chests[2], 1)
  assert.ok(p.awardMilestone(15))
  const q = new Progression(p.state)
  assert.equal(q.awardMilestone(15), false)
  assert.equal(q.finishRun({ outcome: 'death', id: 'aa', xp: 1000 }), false)
  assert.equal(q.state.coffer.keys, 2)
})

test('artifacts come in five families with three field alternatives, and places open with the profile level', () => {
  const families = [0, 1, 2, 3, 4].map((f) => artifacts.filter((_, i) => familyOf(i) === f))
  families.forEach((family, f) => {
    assert.equal(family.length, [3, 4, 3, 4, 4][f])
    assert.equal(new Set(family.map((a) => a[1])).size, 1)
  })
  assert.deepEqual([1, 4, 7, 8, 13, 14].map(placesAt), [0, 2, 2, 3, 3, 4])
  const box = { ranks: artifacts.map(() => 1), equipped: [], keys: 0, chests: [] }
  const p = new Progression({ ...base, hero: { level: 8, xp: 80 * 7 * 8 }, coffer: box })
  assert.ok(p.state.hero.level >= 8 && p.state.hero.level < 14)
  for (const id of [0, 1, 10]) assert.ok(p.equipArtifact(id))
  assert.equal(p.equipArtifact(2), false, 'three places at level 8')
  assert.equal(heroKit(p).attuned, 'ember')
  assert.ok(p.equipArtifact(1))
  assert.equal(heroKit(p).attuned, undefined)
  assert.deepEqual(new Progression(p.state).state.coffer.equipped, p.state.coffer.equipped)
})
const duel = (power?: Attuned) => {
  const s = new CombatSim({ seed: 3, stage: 1, attuned: power }) as any
  s.player.maxHealth = s.player.health = 1000
  const foe = (x: number, y: number) => {
    s.spawnEnemy('grunt', 4)
    const e = s.activeEnemies.at(-1)
    Object.assign(e, { x: s.player.x + x, y: s.player.y + y, maxHealth: 5000, health: 5000 })
    return e
  }
  return { s, foe }
}
const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
test('Wildfire burns around every tenth body, Overcast answers every sixteenth hit', () => {
  const { s, foe } = duel('ember')
  const near = foe(3, 0)
  for (let i = 0; i < 10; i++) {
    const e = foe(3, 0.6)
    s.kill(e, 'pistol', 'physical', 1, 0, 'core')
  }
  assert.equal(near.health, 5000)
  s.step(still)
  assert.ok(near.health < 5000)
  const sky = duel('sky')
  const target = sky.foe(3, 0)
  const other = sky.foe(4.5, 0.4)
  for (let i = 0; i < 16; i++) sky.s.hit(target, 1, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.equal(other.health, 5000)
  sky.s.step(still)
  assert.ok(other.health < 5000)
})
test('Undertow takes one blow, Bedrock softens them at low health, Ninth Second readies the dash', () => {
  const tide = duel('tide').s
  tide.hurt(50, false)
  assert.equal(tide.player.health, 1000)
  tide.player.invulnerable = 0
  tide.hurt(50, false)
  assert.ok(tide.player.health < 1000)
  const loss = (power?: Attuned) => {
    const { s } = duel(power)
    s.player.health = 300
    s.hurt(50, false)
    return 300 - s.player.health
  }
  assert.ok(Math.abs(loss('chalk') / loss() - 0.7) < 1e-6)
  const time = duel('time').s
  const before = time.damageScale
  time.player.dashCooldown = 0.8
  time.dodgeWindow = 4
  time.evade()
  assert.equal(time.player.dashCooldown, 0)
  assert.ok(time.damageScale > before)
  const clock = { phase: 'steady', left: 0, total: 1 }
  assert.equal(time.readClock('attuned', clock).phase, 'active')
  assert.equal(attuned.length, 5)
})

test('better chests bring what is missing, and Epic ones finish a family', () => {
  const ranks = artifacts.map((_, id) => Number([4, 5, 0].includes(id)))
  const box = { day: 0, visits: 0, keys: 0, tokens: 0, dark: 0, chests: [], ranks, equipped: [] }
  for (const roll of [0, 0.3, 0.99]) {
    assert.equal(drawArtifact(box, 3, roll), 12, 'the last of Sky')
    assert.equal(ranks[drawArtifact(box, 2, roll)], 0)
  }
  assert.equal(drawArtifact(box, 0, 0), 0)
  assert.equal(drawArtifact({ ...box, ranks: ranks.map(() => 1) }, 5, 0.99), 17)
})

test('all four campaign wardens pay a usable chest at all thirteen threat levels', () => {
  let p = new Progression({ buildings: { hearth: 3, forge: 4 } })
  for (let stage = 1; stage <= 4; stage++)
    for (let threat = 0; threat <= 12; threat++) {
      const result = { id: 'test-' + stage + '-' + threat, outcome: 'victory' as const, stage, threat, xp: 0 }
      const grade = Math.min(stage + 2, 5)
      const before = p.state
      assert.ok(p.finishRun(result))
      p = new Progression(p.state)
      assert.ok(!p.finishRun(result))
      assert.equal(p.state.coffer.chests.length, 6)
      assert.equal(p.state.coffer.chests[grade], before.coffer.chests[grade] + 1)
      assert.equal(p.state.coffer.keys, before.coffer.keys + 1)
      assert.equal(p.state.coffer.tokens, before.coffer.tokens + 1)
      assert.ok(p.openChest(grade, 0.75))
      assert.equal(p.state.coffer.keys, before.coffer.keys)
    }
})

test('the two Giza seals cannot be farmed by restarting or reloading', () => {
  const p = new Progression({ ...base, unlockedStage: 4 })
  assert.ok(!p.gizaUnlocked && !p.claimGiza(1))
  assert.ok(p.finishRun({ stage: 4, xp: 0, outcome: 'victory' }))
  const before = p.state.coffer
  assert.ok(p.gizaUnlocked)
  assert.ok(p.claimGiza(1))
  assert.ok(p.claimGiza(2))
  const saved = new Progression(p.state)
  assert.ok(!saved.claimGiza(1) && !saved.claimGiza(2))
  assert.deepEqual(
    saved.state.coffer.chests.map((x, i) => x - before.chests[i]),
    [0, 0, 1, 1, 0, 0],
  )
  assert.equal(saved.state.coffer.tokens, before.tokens + 1)
  assert.equal(saved.state.coffer.keys, before.keys + 2)
})

test('arriving at map four or losing there cannot open Giza, even after reloading', () => {
  const p = new Progression({ ...base, unlockedStage: 4 })
  for (const outcome of ['extract', 'death'] as const) {
    assert.ok(
      p.finishRun({
        stage: 4,
        xp: 4,
        outcome,
        run: { mode: 'map4', time: 411, score: 300, kills: 100, depth: 3, level: 8 },
      }),
    )
    assert.equal(new Progression(p.state).gizaUnlocked, false)
  }
  assert.ok(
    p.finishRun({
      stage: 4,
      xp: 4,
      outcome: 'victory',
      run: { mode: 'map4', time: 517, score: 400, kills: 150, depth: 3, level: 9 },
    }),
  )
  assert.ok(new Progression({ ...p.state, threat: [0, 0, 0, 0] }).gizaUnlocked)
})

test('survey relics survive equip and load, then consume one overheal without stacking', () => {
  const p = new Progression({
    ...base,
    hero: { level: 14 },
    coffer: { ranks: artifacts.map(() => 1), equipped: [15, 16, 17] },
  })
  const kit = heroKit(new Progression(p.state))
  assert.deepEqual([kit.band, kit.plummet, kit.needle], [true, true, true])
  const s = new CombatSim({ ...kit, seed: 42 })
  s['takeHealth'](12)
  s['takeHealth'](22)
  assert.equal(s.storedHealth, 12)
  const old = s.player.health
  s['hurt'](5, false)
  assert.equal(s.storedHealth, 0)
  assert.equal(s.player.health, old)
  s['takeHealth'](34)
  assert.equal(s.storedHealth, 18)
})
test('needle marks the right chapter and wakes two sentries only once, without solving a lock', () => {
  const sim = new CombatSim({ seed: 17, route: true, stage: 1, expedition: true, needle: true })
  assert.ok(sim.needleActive)
  Object.assign(sim.player, sim.vaultSite)
  const n = sim.enemyCount
  sim['wakeSurveyors']()
  sim['wakeSurveyors']()
  assert.equal(sim.enemyCount, n + 2)
  assert.equal(sim.enterArchive(false), undefined)
  assert.ok(sim.needleActive)
})
