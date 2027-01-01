import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { audioClips } from '../src/audioIndex.ts'
import { Narrator } from '../src/narrator.ts'
import { crewGuide, firstGuide, voiceAsset } from '../src/voiceLines.ts'
import { familyTitle } from '../src/tablet.ts'

test('the 13 original camp guides belong to Robert, separate from the Elias dialogue', () => {
  const credits = JSON.parse(readFileSync('docs/narrator-audio.json', 'utf8'))
  const elias = JSON.parse(readFileSync('docs/elias-audio.json', 'utf8'))
  assert.equal(credits.voice_id, '7jdbVhj8rpQolvH3UmBW')
  assert.notEqual(credits.voice_id, elias.Elias)
  assert.equal(credits.model, 'eleven_flash_v2_5')
  const ids = Object.values(crewGuide).map(text => voiceAsset('Narrator', text))
  assert.equal(new Set(ids).size, 13)
  for (const id of ids) {
    assert.ok(credits.guides[id], id)
    assert.equal(audioClips.filter(key => key === id).length, 1)
  }
})

test('interrupted recordings retry, completed starts play once, a caption alone never counts as a recording', () => {
  const guide = Object.create(Narrator.prototype) as Narrator
  const heard = new Set<string>()
  let duration = 0
  Object.assign(guide, { enabled: true, heard,
    say: (_text: string, _person: string, _caption: boolean, start: (seconds: number) => void) => start(duration) })
  assert.ok(guide.once(crewGuide.path))
  assert.equal(heard.size, 0)
  duration = 2
  assert.ok(guide.once(crewGuide.path))
  assert.equal(guide.once(crewGuide.path), false)
  const hint = 'A written test hint'
  duration = 0
  assert.equal(guide.once(hint, 'Narrator', false), false)
  assert.ok(guide.once(hint))
  assert.equal(guide.once(hint), false)
  assert.ok(!heard.has(voiceAsset('Narrator', hint)))
  guide.enabled = false
  assert.equal(guide.once(crewGuide.next), false)
})

test('the active slot is clearly labelled on the same frame used by hand-operated weapons', () => {
  for (const id of ['earthdrum', 'nightglass', 'greenward']) assert.equal(familyTitle({ id, kind:'stat' }), 'Active')
  for (const id of ['flaregun', 'slugger', 'needler']) assert.equal(familyTitle({ id, kind:'manual' }), 'Manual')
  for (const id of ['windboot','luckycoin','ironheart']) assert.equal(familyTitle({ id, kind:'stat' }), 'Passive skill')
})

test('the seven first visits resolve to new, distinct recordings under the original narrator', () => {
  const credits = JSON.parse(readFileSync('docs/narrator-audio.json', 'utf8'))
  const names = ['skills','fit','core','profile','gear','egg','flight'] as const
  const lines = names.map(k => voiceAsset('Narrator', firstGuide[k]))
  assert.deepEqual(Object.keys(credits.firstVisit.guides).sort(), [...lines].sort())
  assert.equal(new Set(Object.values(credits.firstVisit.guides)).size, names.length)
  for (const id of lines) {
    assert.equal(credits.guides[id], undefined)
    assert.equal(audioClips.filter(key => key === id).length, 1)
    assert.ok(readFileSync('public/audio/' + id + '.mp3').length > 16000, id)
  }
})
