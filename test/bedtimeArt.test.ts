import assert from 'node:assert/strict'
import test from 'node:test'
import { sleepingPortrait, visitors } from '../src/bedtimeArt.ts'
import { PET_SPECIES } from '../src/pets.ts'
import { rooms } from '../src/homestead.ts'
import { Progression } from '../src/progression.ts'

test('five distinct sleeping companions can rest in any of four beds with no shared ids or embedded player text', () => {
  const drawings = new Set<string>()
  assert.equal(visitors({}), '')
  for (const species of PET_SPECIES) {
    const portrait = sleepingPortrait(species)
    const figure = portrait.slice(portrait.indexOf('>') + 1, -6)
    assert.ok(figure.includes('<path'))
    drawings.add(figure)
    const pet = new Progression({pets:[{ id:'p', nickname:'<b>Liv</b>', stage:'adult', species }]}).state.pets[0]!
    const together = visitors({ oven:pet, loft:pet, garden:pet, beacon:pet })
    for (const r of rooms) {
      const adult = visitors({ [r]:pet })
      const juvenile = visitors({ [r]:{ ...pet, stage:'juvenile' } })
      assert.notEqual(adult, juvenile)
      assert.ok(adult.includes(figure) && juvenile.includes(figure))
      assert.ok(together.includes(adult) && adult.includes('data-guest="'+r+'"'))
      assert.doesNotMatch(adult + juvenile, /\bid=|NaN|undefined|<b>|Liv|Infinity/)
    }
  }
  assert.equal(drawings.size, 5)
})
