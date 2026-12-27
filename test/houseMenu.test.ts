import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HOUSE_TABS, serviceName } from '../src/hideout.ts'

test('nine houses lead to 24 services with no duplicate bench or vault and at most four tabs', () => {
  const tabs = Object.values(HOUSE_TABS)
  assert.equal(tabs.length, 9)
  assert.equal(tabs.flat().length, 24)
  assert.equal(new Set(tabs.flat()).size, 20)
  for (const list of tabs) assert.ok(list.length && list.length <= 4 && new Set(list).size === list.length)
  assert.deepEqual(tabs.filter(list => list.includes('improve')), [HOUSE_TABS.forge])
  assert.deepEqual(tabs.filter(list => list.includes('coffer')), [HOUSE_TABS.hearth])
  assert.deepEqual(HOUSE_TABS.observatory, ['etch', 'spells'])
  assert.deepEqual(HOUSE_TABS.home, ['character', 'skills', 'station'])
  assert.equal(serviceName('home', 'character'), 'Attributes')
  assert.equal(serviceName('ripperdoc', 'character'), 'Implants')
  assert.equal(serviceName('shop', 'surgery'), 'Clinic supplies')
  assert.equal(new Set((['home', 'forge', 'ripperdoc', 'hatchery'] as const).map(b => serviceName(b, 'station'))).size, 4)
})
