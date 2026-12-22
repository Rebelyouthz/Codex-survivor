import assert from 'node:assert/strict'
import test from 'node:test'
import { chestArt, occasions, riteArt, WHEEL, wheelAngle, wheelTicks, type Occasion } from '../src/ceremony.ts'
import { grades } from '../src/coffer.ts'
import { Progression } from '../src/progression.ts'

test('the wheel only ever slows down, passes its card by a hair and settles on it exactly', () => {
  assert.equal(wheelAngle(0), 0)
  assert.equal(wheelAngle(1) % 360, 0)
  let last = 0,
    peak = 0
  for (let i = 1; i <= 900; i++) {
    const at = wheelAngle(i / 1000)
    assert.ok(at >= last, String(i))
    last = at
    peak = Math.max(peak, at)
  }
  assert.ok(peak - wheelAngle(1) > 0 && peak - wheelAngle(1) < 360 / WHEEL / 3)
  const ticks = wheelTicks()
  assert.equal(ticks.length, 3 * WHEEL)
  for (let i = 2; i < ticks.length; i++) assert.ok(ticks[i]! > ticks[i - 1]!)
  assert.ok(ticks.at(-1)! - ticks.at(-2)! > 5 * (ticks[2]! - ticks[1]!))
})

test('every occasion has a line of its own and, if it opens, art to open with', () => {
  const names = Object.keys(occasions) as Occasion[]
  assert.equal(new Set(names.map((k) => occasions[k].line)).size, names.length)
  const art = names.filter((k) => occasions[k].length && k !== 'draw').map((k) => riteArt(k, 'Rare'))
  assert.equal(new Set(art).size, art.length)
  for (const piece of art) assert.match(piece, /^<svg class="rite rite-[a-z]+".*<\/svg>$/s)
  assert.equal(new Set(grades.map(chestArt)).size, grades.length)
  for (const name of names) assert.ok(occasions[name].length <= 3400)
})

test('a draw remembers its card for the screen, and a refused draw leaves nothing behind', () => {
  const poor = new Progression({ buildings: { hearth: 2, questboard: 3 } })
  assert.equal(poor.drawCard(0.5, 0.5), false)
  assert.equal(poor.drawn, undefined)
  const rich = new Progression({ buildings: { hearth: 4, forge: 4, questboard: 4 }, coins: 500 })
  if (!rich.drawCard(0.5, 0.5)) return assert.fail('the vault should be open')
  assert.ok(rich.state.vault.some((c) => c.id === rich.drawn))
})
