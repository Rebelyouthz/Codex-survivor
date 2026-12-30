import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { HEROES, campaignFrom, chapterCount } from '../src/campaign.ts'
import { Progression } from '../src/progression.ts'
import { sites } from '../src/voyageSites.ts'
import { page } from '../src/voyage.ts'

const css = registerHooks({
  load: (url, context, next) => /\/(?:campaignPicker|voyagePicker)\.css$/.test(url)
    ? { format: 'module', source: '', shortCircuit: true }
    : next(url, context),
})
const { previewRoute } = await import('../src/campaignPicker.ts')
css.deregister()

const crossed = () => ({ ...page(), signals: 3, trips: 1, time: 184, level: 8, kills: 16 })
const log = (n: number) => ({ pages: Array.from({ length: n }, crossed) })

test('the picker only previews earned books and the next consecutive crossing', () => {
  const unknown = campaignFrom({ voyage: 'eclipse', log: log(8) }, 3)
  assert.equal(previewRoute(unknown, 'sera', false, 'soundings'), undefined)
  assert.equal(previewRoute(unknown, 'inez', true, 'eclipse'), undefined)
  const raw = log(7)
  raw.pages[2].signals = 2
  const gap = campaignFrom({ log: raw }, 4)
  assert.equal(previewRoute(gap, 'liv', true, 'soundings')?.title, sites[2].title)
  assert.equal(previewRoute(gap, 'liv', true, 'eclipse'), undefined)
  for (let won = 0; won <= 8; won++) {
    const active = campaignFrom({ log: log(won) }, 4)
    for (const hero of HEROES) {
      const first = previewRoute(active, hero, false, 'soundings')!
      assert.equal(first.title, sites[Math.min(won, 3)].title)
      assert.equal(first.done, Math.min(4, won))
      assert.equal(first.label, 'The Lost Hours · Hard')
      const second = previewRoute(active, hero, false, 'eclipse')
      if (won < 4) assert.equal(second, undefined)
      else {
        assert.equal(second!.index, Math.min(won, 7))
        assert.equal(second!.title, sites[Math.min(won, 7)].title)
        assert.equal(second!.done, won - 4)
        assert.equal(second!.label, 'Nine Lives · Eclipse')
      }
    }
  }
})

test('browsing never changes a legacy hero, difficulty or save, and confirming survives reload', () => {
  const saves: unknown[] = []
  const p = new Progression({
    memories: ['a4-won'],
    campaign: { hero: 'inez', hard: true, hardCleared: { inez: 1 }, cleared: { inez: 2 } },
  }, state => saves.push(state))
  const original = p.state.campaign
  assert.equal(previewRoute(original, 'inez', true)?.current, true)
  assert.equal(previewRoute(original, 'inez', false)?.stage, 3)
  assert.equal(previewRoute(original, 'inez', true, 'soundings')?.current, false)
  assert.equal(previewRoute(original, 'sera', false, 'soundings')?.stage, 1)
  assert.equal(p.state.campaign, original)
  assert.equal(saves.length, 0)
  assert.ok(p.chooseVoyage('soundings', 'inez'))
  const again = new Progression(saves[0])
  assert.equal(previewRoute(again.state.campaign, 'inez', false, 'soundings')?.current, true)
  assert.equal(previewRoute(again.state.campaign, 'inez', true)?.current, false)
  assert.equal(previewRoute(again.state.campaign, 'inez', true)?.label, 'Inez · Hard')
  assert.ok(again.chooseCampaign('inez', true))
  assert.equal(chapterCount(again.state.campaign), 1)
  assert.equal(again.state.campaign.voyage, undefined)
  assert.equal(previewRoute(again.state.campaign, 'inez', false)?.stage, 3)
})
