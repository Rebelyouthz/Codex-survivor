import { voiceAsset } from '../src/voiceLines.ts'
import { audioClips } from '../src/audioIndex.ts'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { scenes, chapterKey, rewardsSince, endingOptions, introSteps, canReturn } from '../src/story.ts'
test('the first life begins outside camp, then the anchor is permanent', () => {
  const p = new Progression()
  assert.equal(canReturn(p.state), false)
  p.finishRun({ xp: 25, outcome: 'death' })
  assert.equal(canReturn(p.state), true)
  assert.equal(canReturn(new Progression({ buildings: { hearth: 1 } }).state), true)
  assert.deepEqual(
    introSteps.map((x) => x.target),
    ['antenna', 'blade', 'stone', 'capsule'],
  )
})
test('every map has a beginning, phase scenes, discovery, boss and a conclusion. Endings use persistent clues', () => {
  for (let stage = 1; stage <= 3; stage++) {
    for (const beat of ['entry', 'veil', 'vault', 'shard', 'boss', 'won'] as const) {
      assert.ok(scenes[chapterKey(stage, beat)].lines.length > 0)
    }
  }
  assert.equal(endingOptions([]).length, 2)
  assert.equal(endingOptions(['a1-shard', 'a2-shard', 'a3-shard']).length, 3)
  for (const scene of Object.values(scenes)) for (const line of scene.lines) assert.ok(line[1].length <= 280)
})
test('reward display is a delta after saving, and never shows purchases as gains twice', () => {
  const p = new Progression({ buildings: { hearth: 3, forge: 4 } })
  const first = p.state
  p.claimQuest('hearth')
  assert.deepEqual(
    rewardsSince(first, p.state)
      .map((i) => i.key)
      .sort(),
    ['ammo-hollow', 'coins', 'essence', 'scrap'],
  )
  const second = p.state
  p.purchase('timber')
  assert.deepEqual(
    rewardsSince(second, p.state).map((i) => i.key),
    ['wood'],
  )
  assert.deepEqual(rewardsSince(p.state, p.state), [])
})

test('both arrival instructions have playable recordings keyed to their exact subtitles', () => {
  for (const [speaker, line] of scenes.refuge.lines) {
    const key = voiceAsset(speaker, line)
    assert.ok(audioClips.includes(key), key)
    assert.ok(existsSync(new URL('../public/audio/' + key + '.mp3', import.meta.url)), key)
  }
})
