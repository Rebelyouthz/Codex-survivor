import assert from 'node:assert/strict'
import test from 'node:test'
import { campNotice, campSections, directory } from '../src/directory.ts'
import { Progression } from '../src/progression.ts'
import { utcDay } from '../src/coffer.ts'
import { homeQuote } from '../src/homestead.ts'
import { steps } from '../src/coach.ts'

const buildings = { home: 4, hearth: 3, forge: 4, stash: 3, ripperdoc: 4, hatchery: 6 }
const workshop = { chapter: 2, sorties: 5, calibrated: true, parts: 4, couplings: 2 }
const supplies = { scrap: 12, essence: 3, wood: 12, stone: 14, ore: 8 }
const item = (id: string, kind: string, rarity = 'Common') => ({ id, kind, rarity, level: 1, tier: 1, mods: {} })
const kit = [item('k','katana'), item('p','pistol'), item('s','optic')]
const inventory = { equipped: { melee: 'k', ranged: 'p' }, items: kit }

test('a first return has one immediate building, while tracking and out-of-order legacy sites stay visible', () => {
  const fresh = new Progression()
  const pending = campSections(fresh)
  assert.deepEqual(pending.now.map(row => row.site), ['hearth'])
  assert.equal(pending.future.length, 8)
  assert.ok(pending.future.every(row => row.state === 'locked' && !row.waiting))
  const old = new Progression({ buildings: { hearth: 3, forge: 4, questboard: 3 } })
  const before = JSON.stringify(old.state)
  const { now, future } = campSections(old, 'observatory')
  assert.deepEqual(now.map(row => row.site), ['hearth', 'home', 'forge', 'questboard', 'observatory'])
  assert.equal(now.at(-1)?.state, 'locked')
  assert.equal(new Set([...now, ...future].map(row => row.site)).size, directory(old).length)
  assert.equal(JSON.stringify(old.state), before)
})

test('practice is banked until the Forge opens, then its notice distinguishes mastery and workbench', () => {
  const disciplines = { weapons: { katana: { practice: 6, learned: [] } } }
  assert.equal(campNotice(new Progression({ disciplines }), 'forge'), undefined)
  const game = new Progression({ buildings, workshop, inventory, resources: supplies, disciplines })
  assert.equal(campNotice(game, 'forge')?.target?.tab, 'mastery')
  const after = new Progression({ ...game.state, disciplines: { weapons: { katana: { practice: 6, learned: ['grip'] } } } })
  assert.deepEqual(campNotice(after, 'forge')?.target, { tab: 'improve', item: 'k' })
  const trio = new Progression({ ...after.state, inventory: { ...inventory, items: [...kit, item('a','pistol'), item('b','pistol')] } })
  assert.deepEqual(campNotice(trio, 'forge')?.target, { tab: 'improve', item: 'p' })
})

test('a ready project links to an affordable room even when a different room supplies the active bonus', () => {
  const home = { nights: 5, ranks: { oven: 2 }, active: 'oven' }
  const game = new Progression({ buildings, workshop, homestead: home, resources: supplies })
  const first = campNotice(game, 'home')?.target
  assert.ok(first?.tab === 'homestead' && first.room !== 'oven')
  assert.ok(homeQuote(game.state, first.room, (_, site) => game.buildInfo(site).completed)?.ready)
  assert.equal(game.state.homestead.active, 'oven')
  const skill = new Progression({ ...game.state, hero: { skillPoints: 1 } })
  assert.equal(campNotice(skill, 'home')?.target?.tab, 'skills')
})

test('a first Grip Wrap before an unrelated comparison, then click straight to a compatible part', () => {
  const items = [...kit, item('w','wrap'), item('a','pistol','Rare')]
  const game = new Progression({ buildings, inventory: { ...inventory, items }, workshop: { ...workshop, calibrated: false } })
  assert.equal(campNotice(game, 'stash')?.label, 'Fit Grip Wrap')
  const better = new Progression({ buildings, workshop, inventory: { ...inventory, items } })
  assert.deepEqual(campNotice(better, 'stash')?.target, { tab: 'arsenal', item: 'a' })
  const fitted = new Progression({ buildings, workshop, inventory })
  assert.deepEqual(campNotice(fitted, 'stash')?.target, { tab: 'mods', base: 'p', item: 's' })
  assert.ok(fitted.attachMod('p', 'sight', 's'))
  assert.equal(campNotice(fitted, 'stash'), undefined)
})

test('the Hearth notice follows the live reward and never claims it on a read', () => {
  const game = new Progression({ buildings, workshop, claimed: ['hearth', 'home', 'forge', 'questboard'] })
  const before = JSON.stringify(game.state)
  assert.deepEqual(campNotice(game, 'hearth')?.target, { tab: 'coffer', first: 'daily' })
  assert.equal(JSON.stringify(game.state), before)
  assert.ok(game.claimSupply())
  assert.deepEqual(campNotice(game, 'hearth')?.target, { tab: 'coffer', first: 'wheel' })
  assert.ok(game.spinDaily(utcDay(), 0))
  assert.deepEqual(campNotice(game, 'hearth')?.target, { tab: 'coffer', first: 'shelf' })
  assert.match(steps(game.state, 'hearth', new Set())[1]!.text, /Camp plan/)
})

test('the right resident and installed implant are selected for an actionable care or upgrade', () => {
  const game = new Progression({ buildings, workshop, resources: supplies,
    hero: { implants: ['hydraulic-legs'] }, clinic: { ranks: { 'hydraulic-legs': 3 }, wire: 7, cores: 3 },
    pets: [{ id:'s', species:'corbie', stage:'adult' }, { id:'y', species:'sparkwing', stage:'egg' }] })
  assert.deepEqual(campNotice(game, 'hatchery')?.target, { tab: 'pets', item: 'y' })
  assert.deepEqual(campNotice(game, 'ripperdoc')?.target, { tab: 'character', implant: 'hydraulic-legs' })
})
