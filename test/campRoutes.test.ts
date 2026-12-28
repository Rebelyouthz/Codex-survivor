import test from 'node:test'
import assert from 'node:assert/strict'
import { CampBearing } from '../src/campBearing.ts'
import { PLOTS, SPAWN, keepOut, SKILL_SPOT, TRADE_POST, RELIQUARY_SPOT } from '../src/campLayout.ts'
import { CAMP_GROUND } from '../src/campFinds.ts'
import { campGoal, FieldWork, sites } from '../src/field.ts'
import { Progression } from '../src/progression.ts'
import { CombatSim } from '../src/combat.ts'
import { SurveyBook } from '../src/expeditionMap.ts'
import { DEPARTURE } from '../src/campDeparture.ts'

const occupied = Object.fromEntries([...Object.keys(PLOTS), 'hearth'].map(k => [k, 4]))
const bearing = new CampBearing()

test('a clear line goes straight across the clearing even when there is a closer paved corner', () => {
  const door = { x: sites.home[0], y: sites.home[1] }
  bearing.layout(occupied, true)
  assert.deepEqual(bearing.route(SPAWN, door), [door])
  const goal = { x: -4, y: 17 }
  assert.deepEqual(bearing.route(SPAWN, goal), [goal])
  const behind = { x: -12.8, y: -0.5 }
  const from = { x: -4, y: 0 }
  bearing.layout({}, false)
  assert.deepEqual(bearing.route(from, behind), [behind])
  bearing.layout({ shop: 1 }, false)
  assert.ok(bearing.range(from, behind) > 9)
  assert.notEqual(bearing.route(from, behind)[0], behind)
  assert.equal(bearing.route({x:-11.5, y:-1}, behind)[0], behind)
})

test('the arrow connects the woods in both directions, including after the boundary and through the bridge', () => {
  const locations = [SPAWN, DEPARTURE, SKILL_SPOT, RELIQUARY_SPOT, TRADE_POST,
    ...Object.values(sites).map(([x,y]) => ({x,y})), ...CAMP_GROUND.map(([,x,y]) => ({x,y}))]
  for (const stage of [0,4]) {
    bearing.layout(stage ? occupied : {}, !!stage)
    for (const from of locations) for (const to of locations) {
      const p = { ...from }
      const distance = () => Math.hypot(p.x - to.x, p.y - to.y)
      bearing.clear()
      for (let i=0; i<540 && distance() > 0.74; i++) {
        const a = bearing.steer(p, to, 1/30)
        p.x += Math.sin(a) * 0.14
        p.y -= Math.cos(a) * 0.14
        keepOut(p, () => stage, !!stage)
      }
      assert.ok(distance() <= 0.74, JSON.stringify({stage, from, to, p}))
    }
  }
})

test('a tracked forge ingredient stays pinned across survey refreshes until depleted', () => {
  const book = new SurveyBook()
  const profile = new Progression({ buildings: { forge: 4 }, workshop: { parts: 10, sorties: 12 } })
  const field = new FieldWork(true), sim = new CombatSim({ perimeter: true, expedition: true })
  book.track('pistol')
  const read = () => book.read(sim,field,profile).recipe?.node
  const first = read()!
  const other = field.nodes.find(n => n.kind === first.kind && n !== first)!
  sim.player.x = other.x
  sim.player.y = other.y
  assert.equal(read(),first)
  first.cooldown = Infinity
  assert.equal(read(),other)
})

test('a completed camp points to the expedition dial when the gold vein is gone', () => {
  const profile = new Progression({ buildings: occupied, claimed: ['hearth','home','forge','questboard'],
    workshop:{chapter:5}, memories:['trader'] })
  const field = new FieldWork(true)
  const vein = field.nodes.find(n => n.kind === 'goldOre')!
  assert.equal(campGoal(profile, field, SPAWN).node,vein)
  vein.cooldown = Infinity
  const next = campGoal(profile, field, SPAWN)
  assert.equal(next.chapter,'NEXT EXPEDITION')
  assert.equal(next.node,undefined)
})
