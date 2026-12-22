import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { audioClips } from '../src/audioIndex.ts'
import { WEAPON_SPECS, type CombatEvent } from '../src/combat.ts'
import { TAKES, combatSound } from '../src/sound.ts'
import { effectClip } from '../src/audioAssets.ts'
import { statSync } from 'node:fs'

const takes = (key: string) => Array.from({ length: TAKES[key] ?? 1 }, (_, i) => (i ? key + '-' + (i + 1) : key))
const event = (type: CombatEvent['type'], weapon: string, message?: string) =>
  ({
    type,
    weapon,
    message,
    x: 0,
    y: 0,
    z: 0,
    power: 1,
    dx: 0,
    dy: 0,
    element: 'physical',
    zone: 'core',
  }) as CombatEvent

test('every weapon fires, reloads and loads with recorded clips that ship with the game', () => {
  for (const weapon of Object.keys(WEAPON_SPECS)) {
    const kinds = weapon === 'katana' ? (['attack'] as const) : (['attack', 'reload', 'loaded'] as const)
    for (const type of kinds) {
      const key = combatSound(event(type, weapon))
      assert.ok(key, weapon + ' ' + type)
      for (const clip of takes(key)) {
        assert.ok(audioClips.includes(clip), clip + ' is listed')
        assert.ok(existsSync('public/audio/' + clip + '.mp3'), clip + ' exists')
      }
    }
  }
  for (const clip of [...takes('casings'), ...takes('katana-rise'), ...takes('katana-stab')])
    assert.ok(existsSync('public/audio/' + clip + '.mp3'), clip)
})

test('every listed clip has a file', () => {
  for (const clip of audioClips) assert.ok(existsSync('public/audio/' + clip + '.mp3'), clip)
})

test('long music leaves the decoded cache again, while short effects stay ready', () => {
  for (const clip of audioClips) {
    const size = statSync('public/audio/' + clip + '.mp3').size
    if (size > 250_000)
      assert.equal(effectClip(clip), false, clip + ' is ' + (size >> 10) + ' kB and must not stay resident')
  }
  for (const clip of ['pistol', 'katana', 'harpoon', 'viper', 'shard', 'hit']) assert.ok(effectClip(clip), clip)
})
