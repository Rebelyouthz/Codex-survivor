import test from 'node:test'
import assert from 'node:assert/strict'
import { archiveShelf } from '../src/archiveShelf.ts'
import { journalText } from '../src/fieldJournal.ts'
import { giftsBetween, levelGifts, nextUnlock } from '../src/levelPath.ts'
import { visibleGoal } from '../src/medallions.ts'
import { Progression, type ProgressionState } from '../src/progression.ts'
import { rewardsSince } from '../src/story.ts'

const sites = (before: ProgressionState, after: ProgressionState) =>
  rewardsSince(before, after).filter(r => r.label.startsWith('New site')).map(r => r.key)

test('learning Moon Edge ends the first homecoming without advertising the next two plots', () => {
  const camp = new Progression({
    buildings: { hearth:3, home:4 }, claimed:['hearth'], hero:{ skillPoints:1 },
    workshop:{ visited:['hearth','home'], homecoming:{ through:2, trained:[] } }
  })
  const before = camp.state
  assert.equal(camp.nextDuty, 'home')
  assert.ok(camp.learnSkill('keen'))
  const taught = camp.state
  assert.equal(camp.nextDuty, undefined)
  assert.ok(camp.buildInfo('stash').lock)
  assert.deepEqual(sites(before, taught), [])
  assert.ok(rewardsSince(before, taught).some(r => r.key === 'keen'))
  assert.ok(camp.finishRun({
    id:'second', stage:1, outcome:'death', xp:12, activity:{seconds:70,contact:true},
    run:{mode:'map1', time:70, kills:12, score:60, depth:1, level:2},
  }))
  assert.deepEqual(sites(taught, camp.state), ['stash'])
  assert.deepEqual(sites(camp.state, new Progression(camp.state).state), [])
})

test('an early clear catches up in order, never announces both queued workshops', () => {
  const p = new Progression({ buildings:{hearth:3,home:4}, claimed:['hearth'], hero:{skillPoints:1},
    workshop:{visited:['hearth','home'],homecoming:{through:4,trained:[]}} })
  const before = p.state
  assert.ok(p.learnSkill('keen'))
  assert.equal(p.nextDuty, 'stash')
  assert.deepEqual(sites(before, p.state), ['stash'])
  assert.ok(p.buildInfo('forge').lock)
})

test('the journal keeps field objectives, seals and trials while incomplete houses have no actions', () => {
  const p = new Progression({ buildings:{ hearth:2, home:3, questboard:2, shop:1 },
    deeds:{cuts:89},ledger:{tracked:'red-saw'} })
  const before = structuredClone(p.state)
  const quests = journalText('Quests', p)
  assert.match(quests, /Field signals/)
  assert.doesNotMatch(quests, /Claim at the hearth|Craft a new ranged|Skill Tree/)
  const challenges = journalText('Challenges', p)
  assert.match(challenges, /Altar trials/)
  assert.doesNotMatch(challenges, /data-track-goal|Claim prizes|Challenge Board/)
  const badges = journalText('Achievements', p)
  assert.match(badges, /Card unlocks/)
  assert.doesNotMatch(badges, /data-find-goal/)
  assert.equal(visibleGoal(p.state, 'red-saw'), false)
  const book = archiveShelf(p.state)
  assert.ok(book.some(e => e.c.id === 'pistol'))
  assert.ok(!book.some(e => e.goal || /forge|spell school|skill tree|card vault/i.test(e.route)))
  assert.deepEqual(p.state, before)
  const reopened = new Progression({ ...p.state, buildings:{ ...p.state.buildings, questboard:3 } })
  assert.match(journalText('Challenges', reopened), /data-track-goal="red-saw" aria-pressed="true"/)
  assert.equal(archiveShelf(reopened.state).find(e => e.c.id === 'sawthorn')?.meter?.text, '89 / 90')
  assert.equal(visibleGoal(reopened.state, 'mask'), false)
  assert.equal(visibleGoal(reopened.state, 'book'), false)
})

test('the return receipt shows every reward and real stat, without asking the player to use a closed room', () => {
  const before = new Progression().state
  const after = structuredClone(before)
  after.inventory.items.push({ id:'s', kind:'mork-iris', rarity:'Epic', tier:1, level:1, mods:{} })
  after.pets.push({ id:'n', species:'sparkwing', stage:'egg', assignment:'home', rarity:'Rare', level:1, xp:0, traits:['keen'] })
  after.disciplines.weapons.pistol = { practice:72, learned:[] }
  const rewards = rewardsSince(before, after)
  const pet = rewards.find(r => r.section === 'Pets')!
  assert.match(pet.guide!, /Arc .*Saved for the Hatchery/)
  assert.doesNotMatch(pet.guide!, /Hatch for/)
  assert.match(rewards.find(r => r.key === 'mork-iris')!.guide!, /9% hit power.*Saved for Gear/)
  assert.equal(rewards.find(r => r.key === 'school-point')!.amount, 3)
  after.buildings.stash = after.buildings.hatchery = 3
  const open = rewardsSince(before, after)
  const tally = (rows: typeof rewards) => rows.map(({key, amount, rarity, label}) => [key, amount, rarity, label])
  assert.deepEqual(tally(open), tally(rewards))
  assert.match(open.find(r => r.section === 'Pets')!.guide!, /Hatch for 1 essence/)
  assert.deepEqual(giftsBetween(1,8,before).map(g=>g.label), giftsBetween(1,8).map(g=>g.label))
  assert.ok(giftsBetween(1,8,before).every(g=>!/Bind two|raise.*home/i.test(g.detail)))
  assert.equal(nextUnlock(3,before), undefined)
  assert.ok(!levelGifts(4,before).some(g => g.unlock))
  after.buildings.hearth = 3
  assert.equal(nextUnlock(3,after)?.gift.icon, 'relic-case')
})
