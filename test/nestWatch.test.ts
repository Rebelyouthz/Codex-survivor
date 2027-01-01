import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { lanes, NestWatch, nextNight, towers, type Night } from '../src/nestWatch.ts'

const win = { trips: 1, signals: 3, kills: 60, level: 8, time: 231 }
function game(care: number, pages = 3, firewatch?: number) {
  return new Progression({ memories: ['a4-won'], campaign: { voyage: 'aerie',
    log: { pages: [], aerie: Array(pages).fill(win), care, firewatch } } })
}
function round(night: Night, guide = true, fps = 60) {
  const watch = new NestWatch(night)
  for (const i of lanes) watch.plan(i, towers[i])
  for (let frame = 0; frame < 60 * fps; frame++) {
    if (watch.phase === 'plan') assert.ok(watch.start())
    if (watch.phase !== 'rush') break
    if (guide && frame % (fps / 5) === 0) {
      const first = [...watch.guests].filter(g => g.t > .23 && g.hp > 0).sort((a,b) => b.t - a.t)[0]
      if (first) watch.breathe(first.lane)
    }
    watch.step(1 / fps)
  }
  return watch
}

test('the watch follows actual clears and care, not just Liv or a forged receipt', () => {
  assert.equal(nextNight(new Progression().state.campaign), undefined)
  assert.equal(nextNight(game(1).state.campaign), undefined)
  assert.equal(nextNight(game(2, 1, 1).state.campaign), undefined)
  assert.equal(nextNight(game(2, 2).state.campaign), 1)
  assert.equal(nextNight(game(3, 3).state.campaign), 1)
  assert.equal(nextNight(game(3, 3, 1).state.campaign), 2)
  assert.equal(game(2, 2, 2).state.campaign.log?.firewatch, undefined)
})
test('building, staggered attacks, directed flame, cooldown and a choice between repairs and damage', () => {
  const watch = new NestWatch(1)
  for (const i of lanes) {
    assert.equal(watch.start(), false)
    watch.plan(i, towers[i])
  }
  assert.ok(watch.start())
  watch.plan(0, 'frost')
  assert.equal(watch.posts[0], 'bolt')
  watch.step(.02)
  assert.equal(watch.breathe(2), false)
  assert.ok(watch.breathe(0))
  assert.equal(watch.stopped, 1)
  assert.equal(watch.blaze, 204)
  for (let i=0; i<70; i++) watch.step(1/60)
  assert.equal(watch.breathe(2), false)
  assert.ok(watch.guests.some(g => g.lane === 2))
  for (let i=0; i<160; i++) watch.step(.1)
  assert.equal(watch.phase, 'plan')
  assert.equal(watch.wave, 1)
  const before = watch.heart
  watch.plan(1, 'frost')
  assert.ok(watch.start())
  assert.deepEqual(watch.tiers, [1,2,1])
  assert.equal(watch.heart, before)
})
test('both nights run at the same pace at 30 and 60 Hz. Neglect loses the second watch', () => {
  for (const n of [1, 2] as const) {
    const normal = round(n)
    const slow = round(n, true, 30)
    assert.ok(normal.complete && slow.complete)
    assert.equal(slow.heart, normal.heart)
    assert.equal(slow.stopped, normal.stopped)
    assert.equal(slow.stopped + slow.leaks, n === 1 ? 47 : 60)
  }
  assert.equal(round(2, false).phase, 'lost')
})
test('a completed night pays exactly once, in order, even after reloading or switching to the longer watch', () => {
  const first = round(1), last = round(2), early = game(2, 2), late = game(3)
  assert.equal(game(1).secureNest(first), false)
  assert.equal(early.secureNest(first), true)
  assert.equal(early.secureNest(last), false)
  const before = late.state.resources
  assert.equal(late.secureNest(last), false)
  assert.equal(late.secureNest(new NestWatch(1)), false)
  assert.ok(late.secureNest(first))
  assert.equal(late.state.resources.essence, before.essence + 2)
  assert.equal(late.state.resources.scrap, before.scrap + 5)
  const restored = new Progression(late.state)
  assert.equal(restored.secureNest(first), false)
  assert.equal(restored.secureNest(round(2, false)), false)
  assert.ok(restored.secureNest(last))
  assert.equal(restored.state.resources.essence, before.essence + 6)
  assert.equal(restored.state.resources.ore, before.ore + 6)
  assert.equal(new Progression(restored.state).secureNest(last), false)
})
test('a rejected write leaves the same first prize available without mutating stock', () => {
  const prior = game(3).state
  let reject = true
  const p = new Progression(prior, () => {
    if (reject) throw new Error('test store closed')
  })
  const held = round(1)
  assert.throws(() => p.secureNest(held), /store closed/)
  assert.equal(p.state.campaign.log?.firewatch, undefined)
  assert.equal(p.state.resources.scrap, prior.resources.scrap)
  reject = false
  assert.ok(p.secureNest(held))
  assert.equal(p.state.resources.scrap, prior.resources.scrap + 5)
  assert.equal(p.secureNest(held), false)
})
