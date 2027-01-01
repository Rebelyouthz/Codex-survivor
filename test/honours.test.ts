import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DEEDS, TALLIES } from '../src/arsenal.ts'
import { TRIAL_IDS } from '../src/champions.ts'
import { bindJournalGoals, journalText } from '../src/fieldJournal.ts'
import { achievements, medallion } from '../src/medallions.ts'
import { contractMark, contractSuffix, pairMark, sealedMark, supplyPrize, trialMark } from '../src/honours.ts'
import { CHALLENGES, Progression, SKILLS, contracts, type Contract } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'

const contractsInCamp = Object.keys(contracts) as Contract[]
const sheet = readFileSync(new URL('../public/art/challenges/honours.svg', import.meta.url), 'utf8')

test('each die occupies its own reachable cell, including below the Pages base path', () => {
  const p = new Progression()
  const marks: [string,string][] = [
    ...achievements(p.state).map(a => ['pair-' + a.goals[0].id, pairMark(a)] as [string,string]),
    ...contractsInCamp.map(id => ['contract-' + id, contractMark(id)] as [string,string]),
    ...TRIAL_IDS.map(id => ['trial-' + id, trialMark(id)] as [string,string]),
    ...TALLIES.map(id => ['seal-' + id, sealedMark(id)] as [string,string]),
  ]
  const ids = [...sheet.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, ref] of sheet.matchAll(/(?:xlink:href="|url\()#([\w-]+)/g)) assert.ok(ids.includes(ref), ref)
  const cells = [...sheet.matchAll(/<g id="([\w-]+)" transform="translate\((\d+) (\d+)\)"/g)]
  assert.equal(cells.length, marks.length)
  assert.equal(new Set(marks.map(([,html]) => html)).size, cells.length)
  for (const [id, html] of marks) {
    const cell = cells.find(([, key]) => key === id)
    assert.ok(cell, id)
    const style = html.match(/url\(([^)]+)\);background-size:700% 800%;background-position:([.\d]+)% ([.\d]+)%/)
    assert.ok(style, id)
    assert.equal(new URL(style[1], 'https://example.test/Codex-survivor/').pathname, '/Codex-survivor/art/challenges/honours.svg')
    assert.ok(Math.abs(+style[2] * 6 / 100 * 128 + 64 - Number(cell[2])) < .001, id)
    assert.ok(Math.abs(+style[3] * 7 / 100 * 128 + 64 - Number(cell[3])) < .001, id)
  }
  assert.deepEqual(new Set(TALLIES), new Set(DEEDS.map(deed => deed.count)))
})

test('the journal exposes the real contract progress, eight trials and unlock goals without leaking their prizes', () => {
  const p = new Progression({ buildings:{hearth:3, home:4, stash:3, forge:4, questboard:3}, perfectDodges:2, memories:['a1-shard','a3-shard'] })
  const log = journalText('Quests',p)
  for (const key of contractsInCamp) assert.ok(log.includes(contractMark(key)), key)
  assert.equal(contractSuffix(p.state,'timebreak'), ' · 2/3')
  assert.equal(contractSuffix(p.state,'echoes'), ' · 2/3')
  const board = journalText('Challenges',p)
  for (const id of TRIAL_IDS) assert.ok(board.includes(trialMark(id)), id)
  const before = journalText('Achievements',p)
  for (const d of DEEDS) {
    assert.ok(before.includes(sealedMark(d.count)), d.count)
    assert.ok(!before.includes(lootIcon(d.card)), d.card)
    assert.ok(p.unseal(d.card))
  }
  const after = journalText('Achievements',p)
  assert.doesNotMatch(after, /Unopened seal/)
  for (const d of DEEDS) assert.ok(after.includes(lootIcon(d.card)),d.card)
})

test('a badge needs both claims and can locate each requirement without pinning a different goal', () => {
  const p = new Progression({ buildings:{questboard:3}, deeds:{flyers:125} })
  assert.ok(p.trackChallenge('cuts'))
  const pair = () => achievements(p.state).find(a => a.title === 'Skybound')!
  assert.equal(pair().earned,false)
  assert.ok(p.claimChallenge('canopy'))
  assert.equal(pair().count,1)
  const before = structuredClone(p.state)
  const page = journalText('Achievements',p)
  const goals = journalText('Challenges',p)
  for (const award of achievements(p.state)) {
    assert.ok(page.includes(pairMark(award)))
    for (const g of award.goals) {
      assert.ok(page.includes('data-log="Challenges" data-find-goal="'+g.id+'"'))
      assert.ok(goals.includes('data-track-goal="'+g.id+'"') || goals.includes('data-filed-goal="'+g.id+'"'))
    }
  }
  const group = { open:false }
  let scrolled = false, focus = false
  const body = {
    addEventListener() {},
    querySelector(selector: string) {
      assert.ok(selector.includes('[data-filed-goal="red-flight"]'))
      return { closest: () => group, focus: () => {focus = true}, scrollIntoView: () => {scrolled = true} }
    },
  } as unknown as Element
  bindJournalGoals(body,p,undefined,'red-flight')
  assert.ok(group.open && scrolled && focus)
  assert.deepEqual(p.state,before)
  assert.ok(p.claimChallenge('red-flight'))
  assert.ok(pair().earned)
  assert.match(journalText('Achievements',p),/Paired medals · 1 \/ 8/)
})

test('every challenge prize resolves to real art, with the same keys as the receipt', () => {
  const missing = lootIcon('unknown-prize')
  assert.equal(new Set(CHALLENGES.map(medallion)).size,125)
  for (const { id,prize } of CHALLENGES) {
    const key = 'amount' in prize ? supplyPrize(prize).key : prize.id
    assert.notEqual(lootIcon(key), missing, id)
  }
  assert.deepEqual(supplyPrize({kind:'tokens',amount:1}), {key:'token',label:'1 artifact token'})
  assert.deepEqual(supplyPrize({kind:'parts',amount:2}), {key:'precision-parts',label:'2 precision parts'})
  assert.equal(supplyPrize({kind:'couplings',amount:1}).label, '1 fitting kit')
  const p = new Progression({ ledger:{hunt:{kings:1}} })
  const before = p.state.coffer.tokens
  assert.ok(p.claimChallenge('ossuary'))
  assert.equal(p.state.coffer.tokens, before + 1)
  assert.equal(p.claimChallenge('ossuary'), false)
})

test('the Buckshot skill retains its shotgun engraving instead of wearing the memory currency', () => {
  const shot = lootIcon('shotgun').split('>').slice(1).join('>').slice(0,-6)
  assert.ok(lootIcon('fragment').includes(shot))
  assert.notEqual(lootIcon('fragment'), lootIcon('fragments'))
  const missing = lootIcon('unknown-prize')
  const skills = Object.keys(SKILLS).map(lootIcon)
  assert.ok(!skills.includes(missing))
  assert.equal(new Set(skills).size,skills.length)
})
