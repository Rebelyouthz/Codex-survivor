import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, SEAL_SECONDS } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { FieldWork } from '../src/field.ts'
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function level(s: CombatSim) {
  s.xp = s.xpRequired
  for (let i = 0; i < 55; i++) s.step(idle)
  assert.equal(s.cardChoices.length, 3)
  assert.equal(new Set(s.cardChoices.map((c) => c.id)).size, 3)
  return s.cardChoices
}
test('first trip gives the pistol, no locked manual cards leak through', () => {
  const s = new CombatSim({ route: true, expedition: true, unlockedManuals: [], maxHealth: 10000 })
  assert.deepEqual(s.loadout, ['katana'])
  assert.equal(level(s)[0].id, 'pistol')
  assert.ok(s.chooseCard('pistol'))
  for (let i = 0; i < 7; i++) {
    const c = level(s)
    assert.ok(!c.some((x) => x.kind === 'manual'))
    assert.ok(s.chooseCard(c[0].id))
  }
})
test('first return adds a permanent sidearm once, crafting unlocks the selected start and the deck', () => {
  const p = new Progression({
    workshop: { parts: 100, sorties: 12 },
    buildings: { forge: 4, hearth: 3 },
    resources: { wood: 40, ore: 40, scrap: 40, essence: 40 },
  })
  p.findBlade()
  p.finishRun({ outcome: 'death', xp: 10 })
  p.finishRun({ outcome: 'death', xp: 10 })
  assert.equal(p.state.inventory.items.filter((i) => i.kind === 'pistol').length, 1)
  assert.equal(p.state.inventory.items.find((i) => i.id === p.state.inventory.equipped.ranged)?.kind, 'pistol')
  assert.ok(p.forge('sun'))
  assert.ok(p.forge('storm'))
  assert.deepEqual(new Progression(p.state).state.blueprints, ['pistol', 'sun', 'storm'])
  const s = new CombatSim({
    expedition: true,
    route: true,
    starter: 'sun',
    unlockedManuals: ['pistol', 'sun', 'storm'],
  })
  assert.deepEqual(s.loadout, ['katana', 'sun'])
  assert.equal(s.currentWeapon, 'katana')
  assert.equal(level(s)[0].id, 'storm')
})
test('sectors need passage and objective interaction in sequence, by walking there', () => {
  for (let stage = 1; stage <= 3; stage++) {
    const s = new CombatSim({ stage, expedition: true, route: true, maxHealth: 20000 })
    assert.equal(s.arenaRadius, 39)
    for (const kind of ['rune', 'passage', 'ore', 'passage', 'relay']) {
      const t = s.activeObjective!
      assert.equal(t.kind, kind)
      assert.equal(s.interact(), false)
      Object.assign(s.player, { x: t.x, y: t.y })
      if (kind === 'passage') {
        // A passage stays sealed until the sector's wardens have fallen.
        assert.ok(s.sealRemaining(t) > 0)
        s.step({ ...idle, interact: true })
        assert.equal(t.progress, 0)
        s.kills = s.passageGoal(t)
        assert.equal(s.sealRemaining(t), 0)
      }
      s.step(idle)
      assert.equal(t.progress, 1)
      s.player.x += 3
      s.step(idle)
      assert.equal(t.progress, 1)
      s.player.x = t.x
      for (let i = 1; i < t.target; i++) s.step(idle)
      assert.ok(t.complete)
    }
    assert.equal(s.phase, 3)
    assert.ok(!s.activeObjective)
    assert.equal(s.securedLoot.ore, 8)
  }
})
test('disc returns and storm hits chain, including after reuse', () => {
  const s = new CombatSim({ loadout: ['sun'], primary: 'sun' })
  s.step({ ...idle, attack: true })
  for (let i = 0; i < 32; i++) s.step(idle)
  assert.ok(s.projectiles.some((p) => p.active && p.returning && p.vx < 0))
  const t = new CombatSim({ loadout: ['storm'], primary: 'storm' })
  t.step({ ...idle, attack: true })
  assert.ok(t.projectiles.some((p) => p.active && p.element === 'electric'))
})
test('campaign fields scatter limited materials across the outer paths', () => {
  for (let phase = 1; phase <= 3; phase++) {
    const field = new FieldWork(false, phase)
    assert.ok(field.nodes.length < 20)
    assert.equal(new Set(field.nodes.map((n) => n.kind)).size, 5)
    assert.ok(field.nodes.some((n) => Math.hypot(n.x, n.y) > 25))
  }
})

import { campGoal } from '../src/field.ts'
import { scenes } from '../src/story.ts'
test('mentor scenes and next affordable craft are available through the first five deaths', () => {
  const camp = new FieldWork(true),
    pos = { x: 0, y: 0 }
  const p = new Progression({
    stats: { deaths: 2 },
    claimed: ['hearth', 'home', 'forge'],
    workshop: { chapter: 1, visited: ['stash'], parts: 3, sorties: 2 },
    memories: ['trader'],
    buildings: { hearth: 3, home: 4, stash: 4, forge: 4 },
  })
  for (let i = 2; i <= 5; i++) assert.ok(scenes['return-' + i])
  assert.equal(campGoal(p, camp, pos).node?.kind, 'wood')
  p.gather('wood', 3)
  p.gather('ore', 3)
  assert.equal(campGoal(p, camp, pos).node?.kind, 'scrap')
  p.gather('scrap', 3)
  assert.equal(campGoal(p, camp, pos).node?.kind, 'forge')
  assert.ok(p.forge('smg'))
  assert.match(campGoal(p, camp, pos).title, /scrap/)
  p.gather('scrap', 2)
  assert.ok(p.findBlade())
  assert.ok(p.forge('wrap'))
  assert.equal(campGoal(p, camp, pos).node?.kind, 'stash')
  assert.ok(p.attachMod(p.state.inventory.equipped.melee!, 'wrap', p.state.inventory.items.at(-1)!.id))
  assert.match(campGoal(p, camp, pos).title, /Deploy/)
  assert.ok(p.claimQuest('apprentice'))
  assert.equal(p.claimQuest('apprentice'), false)
})
test('new enemies spawn, lock a charge and cast an electric fan', () => {
  const s = new CombatSim({ route: true, expedition: true, maxHealth: 200000, seed: 1891 })
  const seen = new Set<string>()
  for (let i = 0; i < 6400; i++) {
    s.step(idle)
    for (const e of s.enemies)
      if (e.active) {
        if (e.kind === 'ram' && e.chargeTime) seen.add('ram')
        if (e.kind === 'seer' && e.telegraph) seen.add('seer')
      }
    if (s.projectiles.some((p) => p.active && !p.friendly && p.element === 'electric')) seen.add('fan')
    if (seen.size === 3) break
  }
  assert.deepEqual([...seen].sort(), ['fan', 'ram', 'seer'])
})

test('a sealed passage also opens on its own when the sector clock runs out', () => {
  const s = new CombatSim({ expedition: true, route: true, maxHealth: 1e9, seed: 3 })
  const rune = s.activeObjective!
  Object.assign(s.player, { x: rune.x, y: rune.y })
  for (let i = 0; i < rune.target; i++) s.step({ ...idle, interact: true })
  const door = s.activeObjective!
  assert.equal(door.kind, 'passage')
  assert.ok(s.kills < s.passageGoal(door))
  for (let i = 0; i < SEAL_SECONDS * 60 && s.sealRemaining(door) > 0; i++) s.step(idle)
  assert.equal(s.sealRemaining(door), 0)
  assert.ok(s.elapsed <= SEAL_SECONDS + 1)
})

test('the campaign map is a few minutes of fighting, not a sprint between markers', async () => {
  const { pilotStep } = await import('../scripts/pilot.ts')
  const lengths: number[] = []
  for (let seed = 101; seed < 105; seed++) {
    // A long-run clock needs the sidearm available on the first prepared trip.
    // The starter blade alone can now run out of damage before the second sector.
    const starter = 'pistol'
    const s = new CombatSim({ seed, route: true, expedition: true, maxHealth: 400, starter, unlockedManuals: [starter] })
    const step = pilotStep(s, seed, 'expert', { starter })
    let second = 0
    for (let i = 0; i < 60 * 905 && !['dead', 'victory'].includes(s.status); i++) {
      step(i)
      if (!second && s.phase >= 2) second = s.elapsed
    }
    assert.ok(second > 90, 'sector 2 opened after ' + second + ' s')
    assert.ok(s.level >= 8 && s.level <= 20, 'level ' + s.level)
    lengths.push(s.elapsed)
  }
  const median = lengths.sort((a, b) => a - b)[2]
  assert.ok(median > 5 * 60 && median < 12 * 60, 'median run ' + median + ' s')
})
