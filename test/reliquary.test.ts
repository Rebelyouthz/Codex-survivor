import { test } from 'node:test'
import assert from 'node:assert/strict'
import { artifacts, normalizeCoffer } from '../src/coffer.ts'
import { CombatSim } from '../src/combat.ts'
import { FEATS } from '../src/feats.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression } from '../src/progression.ts'
import {
  alike,
  best,
  LAMPS,
  prizeGrade,
  relicPower,
  relicPowers,
  rollSpin,
  SPIN_ODDS,
  spinGrade,
  type Spin,
} from '../src/reliquary.ts'

const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const base = { buildings: { hearth: 3, forge: 4 }, hero: { level: 8, xp: 80 * 7 * 8 } }
const with_ = (coffer: object) => new Progression({ ...base, coffer })

test('every turn pays, a turn costs one token, and nothing turns without one', () => {
  const p = with_({ tokens: 2 })
  assert.equal(p.state.coffer.tokens, 2)
  assert.ok(p.spinReliquary(dice(5)))
  assert.equal(p.state.coffer.tokens, 1)
  assert.equal(p.spinReliquary(dice(5)), false, 'the last turn must be settled first')
  const spin = p.state.coffer.spin!
  assert.ok(p.keepReliquary(1))
  assert.equal(p.state.coffer.ranks[spin.reels[1]], prizeGrade(spin, 1) * 4 + 1)
  assert.equal(p.state.coffer.spin, undefined)
  assert.equal(p.keepReliquary(1), false)
  assert.ok(p.spinReliquary(dice(9)))
  assert.ok(p.keepReliquary(0))
  assert.equal(p.spinReliquary(dice(5)), false)
  assert.equal(new Progression({ coffer: { tokens: 3 } }).spinReliquary(), false, 'not before level 4')
})
test('a paid turn outlives a closed window, one push and all', () => {
  const p = with_({ tokens: 1 })
  assert.ok(p.spinReliquary(dice(31)))
  const q = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.deepEqual(q.state.coffer.spin, p.state.coffer.spin)
  assert.equal(q.pushReliquary(3), false)
  assert.ok(q.pushReliquary(2, dice(4)))
  assert.deepEqual(q.state.coffer.spin!.reels.slice(0, 2), p.state.coffer.spin!.reels.slice(0, 2))
  assert.equal(q.pushReliquary(1, dice(4)), false, 'one push for a turn')
  assert.ok(q.keepReliquary(2))
  assert.equal(normalizeCoffer({ spin: { reels: [0, 99, 1], grade: 2 } }).spin, undefined)
  assert.equal(normalizeCoffer({ spin: { reels: [0, 1], grade: 2 } }).spin, undefined)
})
test('two alike raise the grade by one, three by two, never past Mythical', () => {
  const spin: Spin = { reels: [4, 7, 4], grade: 1, pushed: false }
  assert.deepEqual(
    [0, 1, 2].map((i) => alike(spin, i)),
    [2, 1, 2],
  )
  assert.deepEqual(
    [0, 1, 2].map((i) => prizeGrade(spin, i)),
    [2, 1, 2],
  )
  assert.equal(prizeGrade({ reels: [4, 4, 4], grade: 1, pushed: false }, 0), 3)
  assert.equal(prizeGrade({ reels: [4, 4, 4], grade: 5, pushed: false }, 0), 5)
})
test('the odds are the ones on the plate, and the tenth lamp is a promise', () => {
  assert.equal(
    SPIN_ODDS.reduce((a, b) => a + b),
    100,
  )
  const random = dice(77)
  const count = { grade: [0, 0, 0, 0, 0, 0], alike: [0, 0, 0, 0] }
  const box = normalizeCoffer({ ranks: artifacts.map(() => 1) })
  for (let i = 0; i < 20000; i++) {
    const spin = rollSpin(box, random)
    count.grade[spin.grade]!++
    count.alike[best(spin)]!++
  }
  SPIN_ODDS.forEach((odds, i) => assert.ok(Math.abs(count.grade[i]! / 200 - odds) < 1.2, String(count.grade)))
  assert.ok(Math.abs(count.alike[3]! / 200 - 6) < 1)
  assert.ok(Math.abs(count.alike[2]! / 200 - 34) < 1.5)
  box.dark = LAMPS - 1
  for (let i = 0; i < 50; i++) assert.equal(best(rollSpin(box, random)), 3)
  assert.equal(spinGrade(0), 0)
  assert.equal(spinGrade(0.99999), 5)
})
test('the lamps light turn by turn and go out at three alike', () => {
  const p = with_({ tokens: 200 })
  const random = dice(12)
  let dark = 0,
    triples = 0
  for (let i = 0; i < 200; i++) {
    assert.ok(p.spinReliquary(random))
    const three = best(p.state.coffer.spin!) === 3
    if (dark === LAMPS - 1) assert.ok(three)
    assert.ok(p.keepReliquary(0))
    dark = three ? 0 : dark + 1
    triples += Number(three)
    assert.equal(p.state.coffer.dark, dark)
  }
  assert.ok(triples >= 20)
  assert.ok(
    p.state.coffer.ranks.every((rank) => rank > 0),
    'two hundred turns complete the collection',
  )
})
test('a won map and every milestone from the fourth minute pay a token; old saves find some waiting', () => {
  const p = with_({ tokens: 0 })
  assert.ok(p.finishRun({ outcome: 'victory', id: 'a', stage: 1, xp: 10 } as never))
  assert.equal(p.state.coffer.tokens, 1)
  assert.ok(p.awardMilestone(1))
  assert.equal(p.state.coffer.tokens, 1)
  assert.ok(p.awardMilestone(5))
  assert.ok(p.awardMilestone(10))
  assert.equal(p.state.coffer.tokens, 3)
  assert.equal(p.awardMilestone(10), false)
  assert.equal(p.state.coffer.tokens, 3)
  assert.equal(new Progression({ ...base, unlockedStage: 3 }).state.coffer.tokens, 3)
  assert.equal(new Progression().state.coffer.tokens, 0)
  const young = new Progression()
  young.finishRun({ outcome: 'death', id: 'b', xp: 1000 })
  assert.equal(young.state.coffer.tokens, 1, 'the first token comes with the first artifact')
})
test('the artifact in the first socket lends its power, and can change places', () => {
  const p = with_({ ranks: artifacts.map(() => 5) })
  assert.equal(heroKit(p).relic, undefined)
  p.equipArtifact(8)
  p.equipArtifact(2)
  assert.equal(heroKit(p).relic!.feat, 'stoppedclock')
  assert.equal(p.leadArtifact(8), false)
  assert.equal(p.leadArtifact(5), false)
  assert.ok(p.leadArtifact(2))
  assert.deepEqual(p.state.coffer.equipped, [2, 8])
  assert.equal(heroKit(p).relic!.feat, 'flood')
  const sim = new CombatSim({ ...heroKit(p), seed: 1, stage: 1 })
  assert.equal(sim.relicPower!.feat, 'flood')
  assert.equal(sim.relicCharge, 0.5)
})
test('a family, a higher grade and three tempers all shape the power', () => {
  const box = (equipped: number[], rank = 1) => normalizeCoffer({ ranks: artifacts.map(() => rank), equipped })
  assert.equal(relicPower(box([])), undefined)
  for (const [family, { feat, text }] of relicPowers.entries()) {
    const power = relicPower(box([family * 2]))!
    assert.equal(power.feat, feat)
    assert.ok(FEATS[feat] && text.length > 20)
  }
  const [fierce, swift, wide] = [0, 1, 10].map((id) => relicPower(box([id]))!)
  assert.ok(fierce!.might > wide!.might && swift!.haste > fierce!.haste && wide!.area > swift!.area)
  assert.ok(relicPower(box([0, 1]))!.haste > fierce!.haste)
  assert.ok(relicPower(box([0, 1, 10]))!.might > fierce!.might)
  assert.ok(relicPower(box([0], 24))!.might > fierce!.might * 1.9)
  assert.equal(fierce!.ready, false)
  assert.equal(relicPower(box([0], 17))!.ready, true)
})
