import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, deckCard } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression, RARITIES, TRAINABLE, discoveriesFor } from '../src/progression.ts'
import { discoveryRank, openingRank } from '../src/etching.ts'
import { unisons } from '../src/mastery.ts'
import { fusionNames } from '../src/pathAtlas.ts'

const buildings = { home: 4, questboard: 3, observatory: 4 }
test('the Observatory keeps exactly one recipe, rejects forged keys and never affects a tutorial', () => {
  const camp = new Progression({ buildings })
  const locked = new Progression({ buildings: { observatory: 3 }, workshop: { fusion: 'aura' } })
  assert.equal(locked.state.workshop.fusion, undefined)
  assert.equal(locked.setFusion('lightning'), false)
  assert.equal(new Progression({ buildings, workshop: { fusion: 'missing' } }).state.workshop.fusion, undefined)
  for (const [a, b] of unisons) {
    assert.ok(fusionNames[a] && fusionNames[b])
    assert.ok(camp.setFusion(a))
    assert.equal(new Progression(camp.state).state.workshop.fusion, a)
    assert.equal(camp.setFusion(b), false)
  }
  assert.ok(camp.setFusion('lightning'))
  const kit = heroKit(new Progression(camp.state))
  assert.equal(new CombatSim({ ...kit, trainingOpening: true }).trackedPair, undefined)
  assert.equal(new CombatSim({ ...kit, perimeter: true }).trackedPair, undefined)
  const run = new CombatSim({ ...kit, endless: true })
  assert.equal(run.trackedPair, 'lightning')
  run.level = 3
  run['drawCards']()
  assert.equal(run.cardChoices[1].id, 'lightning')
  run.trackedPair = 'aura'
  assert.equal(heroKit(camp).trackedPair, 'lightning')
  assert.ok(camp.setFusion())
  assert.equal(heroKit(new Progression(camp.state)).trackedPair, undefined)
})

test('focus never grants a locked weapon, even to a returning hero', () => {
  const game = new Progression({ buildings })
  assert.ok(game.setFusion('viper'))
  const run = new CombatSim({ ...heroKit(game), route: true })
  for (let i = 3; i < 22; i++) {
    run.level = i
    run['drawCards']()
    assert.ok(!run.cardChoices.some((c) => c.id === 'viper'))
  }
})

test('all trainable cards project first rank from the stronger saved grade, with the combat cap', () => {
  const game = new Progression({
    buildings,
    research: [{ id: 'rift', rarity: 'Legendary' }],
    vault: [{ id: 'rift', rarity: 'Rare', level: 2, mod: 'prime' }],
  })
  const card = discoveriesFor(game.state).find((d) => d.id === 'rift')!
  assert.equal(card.rarity, 'Legendary')
  assert.equal(card.mod, 'prime')
  const s = new CombatSim(heroKit(game))
  assert.equal(s['offer'](deckCard('rift')!).nextLevel, 4)
  for (const id of TRAINABLE) {
    const definition = deckCard(id)!
    assert.ok(definition, id)
    for (const [rank, rarity] of RARITIES.entries())
      for (const level of [1, 2, 3]) {
        s['discoveries'].splice(0, s['discoveries'].length, { id, rarity, level })
        const expected = Math.min(5, level + Math.floor(rank / 2))
        assert.equal(openingRank(id, discoveryRank(rarity), level, []), expected)
        assert.equal(s['offer'](definition).nextLevel, expected, id)
      }
  }
  assert.equal(openingRank('meteor', 0, 1, ['ignition']), 2)
  assert.equal(openingRank('aura', 6, 3, ['aurora']), 5)
})
