import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { audioClips } from '../src/audioIndex.ts'
import { BUILDINGS, Progression, type Building } from '../src/progression.ts'
import { buildingRewards, scenes } from '../src/story.ts'
import { voiceAsset } from '../src/voiceLines.ts'

const houses = Object.keys(BUILDINGS) as Building[]

function finish(site: Building) {
  const buildings = Object.fromEntries(houses.map(id => [id, BUILDINGS[id].phases.length - Number(site === id)]))
  const game = new Progression({ buildings, resources: { wood: 30, stone: 30, ore: 30, scrap: 30, essence: 30 } })
  const before = game.state
  const stats = game.bonuses()
  assert.equal(game.build(site), true, site)
  const after = game.state
  assert.equal(game.build(site), false, site)
  const [house, bonus] = buildingRewards(site)
  assert.equal(house.key, site)
  assert.equal(house.label, BUILDINGS[site].label)
  return { game, before, after, stats, house, bonus }
}

test('the six lasting receipts measure the actual change and use a matching icon', () => {
  for (const site of houses) {
    const { game, stats, bonus } = finish(site)
    const next = game.bonuses()
    const delta = (n: keyof Pick<typeof stats, 'health' | 'speed' | 'damage'>) => next[n] - stats[n]
    if (delta('health')) {
      assert.equal(bonus.key, 'heart')
      assert.ok(bonus.detail?.startsWith('+' + delta('health') + ' base HP'), site)
    } else if (delta('damage')) {
      assert.equal(bonus.key, 'strength')
      assert.ok(bonus.detail?.startsWith('+' + Math.round(100 * delta('damage')) + '% damage'), site)
    } else if (delta('speed')) {
      assert.equal(bonus.key, 'agility')
      assert.ok(bonus.detail?.startsWith('+' + delta('speed') + ' speed'), site)
    } else assert.equal(bonus, undefined, site)
  }
})

test('construction grants include fitting kits, Cabin points and enough essence to decode a card', () => {
  const forge = finish('forge')
  for (const [stock, label] of [['parts', 'precision parts'], ['couplings', 'fitting kits'],
    ['weave', 'Anchor silk'], ['alloy', 'Star alloy']] as const) {
    const n = forge.after.workshop[stock] - forge.before.workshop[stock]
    assert.ok(n > 0 && forge.house.detail?.includes(n + ' ' + label), stock)
  }
  const cabin = finish('home')
  assert.equal(cabin.after.hero.skillPoints - cabin.before.hero.skillPoints, 1)
  assert.match(cabin.house.detail!, /\+1 skill point.*Skills.*Home/)
  const mission = finish('questboard')
  const essence = mission.after.resources.essence - mission.before.resources.essence
  assert.ok(mission.house.detail?.includes(essence + ' essence'))
  assert.ok(mission.game.research(0))
  assert.equal(mission.game.state.resources.essence, mission.before.resources.essence)
})

test('first fire works for a safe extraction too, and replay uses the shortened recordings', () => {
  const game = new Progression()
  assert.ok(game.findBlade())
  assert.ok(game.finishRun({
    id: 'relay', outcome: 'extract', xp: 20, safeReturn: true, stage: 1, fieldGoal: true,
    activity: { seconds: 240, contact: true },
    run: { mode: 'map1', time: 240, score: 650, depth: 1, kills: 30, level: 2 },
  }))
  assert.equal(game.state.echoes, 0)
  assert.equal(game.state.hero.skillPoints, 1)
  assert.match(scenes.hearth.lines[2][1], /If you bring a death echo/)
  for (const id of ['hearth', 'home', 'stash', 'forge', 'questboard']) {
    assert.doesNotMatch(scenes[id].action, /the (fire|hearth)/i)
    for (const [, line] of scenes[id].lines) assert.doesNotMatch(line, /more health|extra health|on the next run/i)
  }
  for (const id of ['home', 'stash', 'questboard']) {
    for (const [speaker, line] of scenes[id].lines) {
      const key = voiceAsset(speaker, line)
      assert.ok(audioClips.includes(key), key)
      assert.ok(existsSync(new URL('../public/audio/' + key + '.mp3', import.meta.url)), key)
    }
  }
})
