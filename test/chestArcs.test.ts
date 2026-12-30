import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import type { Gift } from '../src/champions.ts'
import { giftWorth } from '../src/giftWorth.ts'
import { cardMetric } from '../src/presentation.ts'

test('the first Electric Rounds receipt matches the draft and the outgoing shot', () => {
  for (const id of ['pistol', 'prism', 'storm', 'rocket'] as const) {
    const s = new CombatSim({ seed: 103, profileLevel: 4, expedition: true, starter: id, unlockedManuals: [id] })
    s.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false, swap: true })
    const card = s['offer'](s['deck']().passive.find(c => c.id === 'electric-shot')!)
    const preview = cardMetric(card, {}, s)
    const gift: Gift = { id: card.id, title: card.title, from: card.level, to: card.nextLevel,
      grade: card.rarity as Gift['grade'], quality: 0, card }
    s['take'](card, undefined, true)
    const receipt = giftWorth(gift, s, {}).replace(/<\/?b>/g, '')
    const shot = s['fireFriendly'](0, 100, id, s.attackElement)!
    assert.equal(receipt, 'New · ' + preview, id)
    assert.equal(/jump/.test(receipt), (shot.jumps ?? 0) > 0, id)
    assert.ok(Math.abs(shot.damage - 100 - parseFloat(preview)) < 0.01, id)
  }
})
