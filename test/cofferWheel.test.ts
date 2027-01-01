import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wheelArc, wheelPrizes, wheelReceipt, wheelTurn } from '../src/coffer.ts'
import { Progression, VAULT_CARDS } from '../src/progression.ts'

const saved = { buildings: { hearth:3, questboard:4 }, coins:70, coffer:{ keys:1, chests:[1] } }

test('every edge belongs to one slice and the fixed cursor lands on its centre after any previous spin', () => {
  assert.equal(wheelArc, 45)
  for (const [index, prize] of wheelPrizes.entries()) {
    for (const position of [index / 8, (index + 1) / 8 - Number.EPSILON]) {
      const game = new Progression(saved)
      const pre = game.state
      assert.equal(game.spinDaily(2, position), true)
      const post = new Progression(game.state).state
      assert.equal(post.coffer.wheel!.result, index)
      assert.equal(wheelReceipt(post.coffer.wheel!), prize.amount + ' ' + prize.name)
      const deltas = [
        post.coins - pre.coins,
        post.resources.scrap - pre.resources.scrap,
        post.coffer.keys - pre.coffer.keys,
        post.workshop.alloy - pre.workshop.alloy,
        post.coffer.tokens - pre.coffer.tokens,
        post.workshop.parts - pre.workshop.parts,
        post.resources.essence - pre.resources.essence,
        post.coffer.chests[1] - pre.coffer.chests[1],
      ]
      const expected = new Array(8).fill(0)
      expected[index] = [8,3,1,1,1,2,2,1][index]
      if (index === 7) expected[2]++
      assert.deepEqual(deltas, expected)
    }
    for (const previous of [undefined,0,1,2,3,4,5,6,7]) {
      const { from, to } = wheelTurn(index, previous)
      assert.ok(to - from >= 4 * 360 && to - from < 5 * 360)
      assert.equal((to + (index + .5) * wheelArc) % 360, 0)
    }
  }
})

test('old spins retain the receipt without paying the replacement, even across a reload', () => {
  const game = new Progression({ ...saved, coffer:{ wheel:{day:26,result:7} } })
  assert.equal(wheelReceipt(game.state.coffer.wheel!), '8 coins')
  assert.equal(game.spinDaily(26,.999), false)
  assert.equal(game.state.coffer.keys, 0)
  assert.equal(game.spinDaily(27,.999), true)
  const next = new Progression(game.state)
  assert.equal(wheelReceipt(next.state.coffer.wheel!), '1 chest + key')
  assert.equal(next.spinDaily(27,.999), false)
  assert.equal(next.state.coffer.keys, 1)
  assert.equal(next.state.coffer.chests[1], 1)
  assert.equal(new Progression().spinDaily(27,0), false)
})

test('refused saves reveal no winner, debit no coins and leave the sealed chest intact', () => {
  let refuse = true
  const p = new Progression(saved, () => { if (refuse) throw Error('save blocked') })
  const before = p.state
  for (const go of [() => p.spinDaily(3, .999), () => p.openChest(0, .6), () => p.drawCard(.7, .4)]) {
    assert.throws(go, /save blocked/)
    assert.equal(p.drawn, undefined)
    assert.equal(p.state, before)
  }
  refuse = false
  assert.ok(p.openChest(0, .2, .999))
  assert.equal(p.drawn, VAULT_CARDS.at(-1))
  assert.equal(p.state.coffer.keys, 0)
  assert.equal(p.state.vault.find(c => c.id === p.drawn)?.rarity, 'Common')
  assert.ok(p.drawCard(.5, .999))
  assert.equal(p.state.vault.find(c => c.id === p.drawn)?.rarity, 'Uncommon')
  assert.equal(new Progression(p.state).drawn, undefined)
})
