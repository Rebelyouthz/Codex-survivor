import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { HEROES, campaignFrom, chapterCount } from '../src/campaign.ts'
import { Progression } from '../src/progression.ts'
import { sites } from '../src/voyageSites.ts'
import { page } from '../src/voyage.ts'

const css = registerHooks({
  load: (url, context, next) => /\/(?:campaignPicker|voyagePicker|paths)\.css$/.test(url)
    ? { format: 'module', source: '', shortCircuit: true }
    : next(url, context),
})
const { previewRoute } = await import('../src/campaignPicker.ts')
const { pathLinks } = await import('../src/pathView.ts')
const { journalText } = await import('../src/fieldJournal.ts')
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

test('switching stories or reloading never hides a stone or sealed find that was already earned', () => {
  const p = new Progression({ memories: ['a4-won'], campaign: { log: log(8) } })
  assert.ok(p.claimGiza(1))
  assert.ok(p.saveFinding('ledger'))
  for (const step of [1, 2, 3]) assert.ok(p.archiveStep(step, 1))
  assert.ok(p.sealCache(1, 'tunnel'))
  assert.ok(p.beginPath(1, 'chalk'))
  for (const room of [0, 1, 2]) assert.ok(p.bankRoom('chalk', room))
  assert.ok(p.chooseVoyage('eclipse', 'inez'))
  const saved = new Progression(p.state)
  const manifest = saved.state.campaign.log
  assert.match(journalText('Quests', saved), /Giza · Side trails.*Nine Lives · Eclipse and choose Original/)
  assert.doesNotMatch(journalText('Quests', saved), /Camp atlas/)
  const links = pathLinks(saved)
  assert.match(links, /data-path="vault-cache"/)
  assert.match(links, /data-path="claim"/)
  assert.doesNotMatch(links, /data-trail=/)
  assert.ok(saved.takeStone('chalk', 1))
  assert.doesNotMatch(pathLinks(saved), /data-path="claim"|data-trail=/)
  const claim = new Progression(saved.state)
  assert.match(pathLinks(claim), /data-path="vault-cache"/)
  assert.ok(claim.takeCache('tunnel', 'part'))
  assert.equal(pathLinks(claim), '')
  assert.equal(claim.takeStone('chalk', 1), false)
  assert.equal(claim.takeCache('tunnel', 'part'), false)
  assert.deepEqual(claim.state.campaign.log, manifest)
  assert.ok(claim.chooseCampaign('liv', false))
  assert.match(pathLinks(claim), /data-trail="1"/)
  assert.ok(claim.hasFinding('ledger'))
  assert.equal(claim.claimGiza(1), false)
  assert.ok(claim.claimGiza(2))
  assert.ok(claim.chooseVoyage('eclipse', 'liv'))
  const again = new Progression(claim.state)
  assert.deepEqual(again.state.campaign.log, manifest)
  assert.equal(again.claimGiza(2), false)
  assert.ok(again.atlasOpen)
  assert.match(journalText('Quests', again), /Giza · Camp atlas · Side trails/)
})
