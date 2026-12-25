import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { epilogueEntry, openEpilogue } from '../src/epilogue.ts'

const legacy = { unlockedStage: 4, threat: [1, 1, 1, 1], completedRuns: ['giza-seal-1', 'giza-seal-2'] }
function page(game: Progression, data: DOMStringMap = {}, modal = 'epilogue') {
  let html = ''
  let saves = 0
  openEpilogue(
    game,
    modal,
    data,
    (kind, body) => {
      assert.equal(kind, 'epilogue')
      html = body
    },
    () => saves++,
  )
  assert.equal(saves, Number(!!data.bind && !!html))
  return html
}
function clear(game: Progression, stage: number, run: string) {
  assert.ok(game.beginPath(stage, run))
  for (let i = 0; i < 3; i++) assert.ok(game.bankRoom(run, i))
  assert.ok(game.takeStone(run, 0))
}

test('atlas requires Giza victory, previews are reversible, saved decisions never pay or bind twice', () => {
  const g = new Progression({ ...legacy, completedRuns: ['giza-seal-1'], epilogue: 'names' })
  assert.equal(g.state.epilogue, '')
  assert.equal(epilogueEntry(g), '')
  assert.equal(page(g), '')
  assert.equal(g.bindAtlas('map'), false)
  assert.ok(g.claimGiza(2))
  const before = g.state
  assert.match(epilogueEntry(g), /Camp atlas/)
  assert.match(page(g, {}, 'deploy'), /eighteenth place/)
  assert.match(page(g, { preview: 'names' }), /data-bind="names"/)
  assert.match(page(g, { preview: 'map' }), /permanent/)
  assert.equal(page(g, { bind: 'map' }, 'deploy'), '')
  assert.equal(page(g, { bind: 'bogus' }), '')
  assert.strictEqual(g.state, before)
  assert.match(page(g, { bind: 'names' }), /middle bridge/)
  assert.equal(page(g, { bind: 'map' }), '')
  assert.equal(g.bindAtlas('names'), false)
  assert.deepEqual(g.state, { ...before, epilogue: 'names' })
  assert.equal(new Progression(g.state).state.epilogue, 'names')
  g.reset()
  assert.equal(g.state.epilogue, '')
  assert.equal(epilogueEntry(g), '')
})

test('old winners can decide later and the blank plate fills only after a real rescue', () => {
  const g = new Progression(legacy)
  assert.ok(g.bindAtlas('names'))
  assert.match(page(g), /Blank · Bring Nadir home/)
  assert.doesNotMatch(page(g, { leaf: '5' }), /chipped side/)
  assert.ok(g.saveFinding('ledger'))
  assert.ok(g.saveFinding('nadir'))
  const restored = new Progression(g.state)
  assert.match(page(restored), /finally bring him home/)
  assert.match(page(restored), /waits for the correction/)
  assert.match(page(restored, { leaf: '5' }), /chipped side/)
  assert.equal(new Set(Array.from({ length: 6 }, (_, i) => page(restored, { leaf: String(i) }))).size, 6)
  clear(restored, 1, 'names')
  assert.deepEqual(restored.state.unsentLetters, [])
})

test('the map remembers who drew with Sera and opens one unsent letter per distinct future trail', () => {
  const g = new Progression(legacy)
  clear(g, 1, 'before')
  assert.ok(g.saveFinding('ledger'))
  assert.ok(g.saveFinding('nadir'))
  assert.ok(g.bindAtlas('map'))
  assert.match(page(g), /Nadir leans/)
  assert.match(page(g), /That evening/)
  assert.doesNotMatch(page(g, { leaf: '0' }), /boots by the door/)
  assert.equal(page(g).match(/Finish /g)?.length, 4)
  assert.ok(g.beginPath(2, 'abandon'))
  assert.ok(g.bankRoom('abandon', 0))
  assert.deepEqual(g.state.unsentLetters, [])
  clear(g, 1, 'again')
  clear(g, 1, 'twice')
  const saved = new Progression(g.state)
  assert.match(page(saved, { leaf: '0' }), /boots by the door/)
  assert.deepEqual(saved.state.unsentLetters, [1])
  assert.equal(page(saved).match(/Finish /g)?.length, 3)
  for (const stage of [4, 2, 3]) clear(saved, stage, 'trail' + stage)
  assert.deepEqual(saved.state.unsentLetters, [1, 2, 3, 4])
  assert.match(epilogueEntry(saved), /4\/4 letters/)
  assert.equal(new Set(saved.state.unsentLetters.map((s) => page(saved, { leaf: String(s - 1) }))).size, 4)
  assert.deepEqual(
    new Progression({ ...legacy, epilogue: 'map', unsentLetters: [1, 9], nadirAtTable: true }).state.unsentLetters,
    [],
  )
})

test('an interrupted atlas save leaves both choices open and never plays the ending', () => {
  const g = new Progression(legacy, () => {
    throw Error('storage')
  })
  assert.throws(() => page(g, { bind: 'names' }), /storage/)
  assert.equal(g.state.epilogue, '')
  assert.match(page(g), /data-preview="map"/)
})
