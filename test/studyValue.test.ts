import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, VAULT_CARDS, lensStudy, discoveriesFor } from '../src/progression.ts'
import { campSigns, lens } from '../src/campSigns.ts'

const funds = { buildings:{ forge:4, observatory:4, questboard:3 }, coins:200, resources:{essence:20} }

test('a paid final study at rank 5 can finish the brass ring and change future copies into essence', () => {
  const camp = new Progression({ ...funds, vault:[{id:'sun', rarity:'Mythical', level:2}] })
  const before = lensStudy(camp.state, camp.state.vault[0])
  assert.equal(before.current,5)
  assert.equal(before.raised,5)
  assert.ok(before.outerRing && before.copies && before.canRaise)
  assert.ok(camp.etchCard('sun','level'))
  const saved = new Progression(camp.state)
  const after = lensStudy(saved.state, saved.state.vault[0])
  assert.equal(after.canRaise,false)
  assert.equal(after.outerRing,false)
  assert.ok(after.copies && campSigns(saved).observatory! & lens.third)
  assert.equal(saved.state.coins,168)
  assert.equal(saved.state.resources.essence,16)
  assert.equal(saved.etchCard('sun','level'),false)
  assert.ok(saved.drawCard(.04,(VAULT_CARDS.indexOf('sun')+.5)/VAULT_CARDS.length))
  assert.equal(saved.state.resources.essence,24)
})

test('higher research is not a recyclable copy, and a capped study is never charged twice for one outer ring', () => {
  const camp = new Progression({ ...funds, research:[{id:'rift',rarity:'Mythical'}],
    vault:[{id:'rift',rarity:'Rare',level:2}, {id:'ravens',rarity:'Mythical',level:2}] })
  const prior = camp.state.vault.find(c=>c.id==='rift')!
  const view = lensStudy(camp.state,prior)
  assert.equal(view.grade, discoveriesFor(camp.state).find(c=>c.id==='rift')!.rarity)
  assert.equal(view.current,5)
  assert.equal(view.copies,false)
  assert.ok(view.outerRing && view.canRaise)
  assert.ok(camp.etchCard('ravens','level'))
  const final = lensStudy(camp.state,camp.state.vault.find(c=>c.id==='ravens')!)
  assert.equal(final.copies,false)
  assert.equal(lensStudy(camp.state,prior).canRaise,false)
  assert.equal(camp.etchCard('rift','level'),false)
  assert.equal(camp.state.coins,168)
  assert.equal(camp.state.resources.essence,16)
  assert.ok(camp.etchCard('rift','mend'))
})
