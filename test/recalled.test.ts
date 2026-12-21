import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { voiceAsset } from '../src/voiceLines.ts'
import { fieldLines } from '../src/fieldLines.ts'
import { audioClips } from '../src/audioIndex.ts'
import { scenes } from '../src/story.ts'
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const fresh = { profileLevel: 1, expedition: true, route: true, unlockedManuals: [] }
test('new campaign slots and profile gates have real combat effects', () => {
  const run = new CombatSim(fresh)
  assert.deepEqual(run.loadout, ['katana'])
  assert.ok(Object.values(run.powerLevels).every((rank) => rank === 0))
  run.charge = 12
  run.step({ ...idle, dash: true, special: true, moveX: 1 })
  assert.equal(run.player.dashCooldown, 0)
  assert.equal(run.player.specialCooldown, 0)
  assert.equal(new CombatSim({ ...fresh, profileLevel: 2 }).canDash, true)
  assert.equal(new CombatSim({ ...fresh, profileLevel: 3 }).canSpecial, true)
  run.xp = run.xpRequired
  for (let i = 0; i < 60 && run.status !== 'cards'; i++) run.step(idle)
  assert.equal(run.cardChoices[0]?.id, 'pistol')
  assert.ok(run.cardChoices.some((c) => c.kind === 'power' && c.level === 0))
  assert.deepEqual(run.loadout, ['katana'])
  assert.ok(run.chooseCard('pistol'))
  assert.deepEqual(run.loadout, ['katana', 'pistol'])
  assert.ok(Object.values(run.powerLevels).every((rank) => rank === 0))
})
test('old saves keep actions while a new profile stays gated on reload', () => {
  const old = new Progression({ version: 1, stats: { deaths: 1 }, hero: { xp: 100, skills: ['keen'] } })
  assert.equal(old.state.veteranControls, true)
  const p = new Progression()
  p.finishRun({ xp: 9, outcome: 'death' })
  assert.equal(new Progression(p.state).state.veteranControls, false)
  assert.ok(new CombatSim({ ...fresh, veteranControls: old.state.veteranControls }).canSpecial)
})
test('one-hand mode scales all health, never fires while working and aims without a second stick', () => {
  const manual = new CombatSim(fresh),
    auto = new CombatSim({ ...fresh, oneHand: true })
  for (const kind of ['grunt', 'wing', 'boss'] as const) {
    manual['spawnEnemy'](kind, 6)
    auto['spawnEnemy'](kind, 6)
    const foe = auto.enemies.find((e) => e.active && e.kind === kind)!
    assert.equal(foe.health, 2.5 * manual.enemies.find((e) => e.active && e.kind === kind)!.health)
    if (kind === 'grunt') {
      foe.x = -1
      foe.y = 0
    }
  }
  auto.step({ ...idle, working: true })
  assert.ok(!auto.events.some((e) => e.type === 'attack'))
  auto.step(idle)
  assert.ok(auto.events.some((e) => e.type === 'attack' && e.dx < 0))
})
test('new lines have packaged ElevenLabs recordings', () => {
  for (const [k, v] of Object.entries(fieldLines))
    assert.ok(audioClips.includes(voiceAsset(['go', 'hurt', 'kill', 'finish'].includes(k) ? 'Liv' : 'Narrator', v)), k)
  for (const key of ['wake', 'capsule']) assert.ok(audioClips.includes(voiceAsset(...scenes[key].lines[0])))
})
