import assert from 'node:assert/strict'
import test from 'node:test'
import { WEAPON_SPECS, type SurvivorPowerId } from '../src/combat.ts'
import { AMMUNITION } from '../src/hideout.ts'
import { glyph } from '../src/icons.ts'
import { BUILDINGS, IMPLANTS, ITEMS, SKILLS, normalizeSave } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'

const powers: Record<SurvivorPowerId, true> = {
  lodestar: true,
  sunbee: true,
  sandclock: true,
  aura: true,
  meteor: true,
  waterfall: true,
  lightning: true,
  rift: true,
  nova: true,
  quake: true,
  orbit: true,
  pyre: true,
  blades: true,
  scythe: true,
  ravens: true,
  hands: true,
  totem: true,
  hexes: true,
  bell: true,
}
const passives = [
  'opener',
  'reserve-core',
  'horizon',
  'vamp',
  'focus',
  'thorns',
  'shock',
  'electric-shot',
  'tempo',
  'stride',
  'vital',
  'field',
  'stock',
  'dodge',
  'span',
  'linger',
  'cornered',
  'splinters',
  'hourglass',
  'tooth',
  'momentum',
]

test('cards, equipment, skills and camp upgrades each have a distinct full-colour illustration', () => {
  const save = normalizeSave({})
  const ids = [
    ...Object.keys(ITEMS),
    ...Object.keys(powers),
    ...passives,
    ...Object.keys(save.hero.attributes),
    ...Object.keys(SKILLS),
    ...Object.keys(IMPLANTS),
    ...Object.keys(BUILDINGS),
    ...Object.keys(AMMUNITION).map((id) => 'ammo-' + id),
    'egg-mossling',
    'egg-sparkwing',
  ]
  const seen = new Map<string, string>()
  for (const id of ids) {
    const svg = lootIcon(id)
    assert.notEqual(svg, lootIcon('unknown'), id)
    assert.ok(!seen.has(svg), id + ' duplicates ' + seen.get(svg))
    seen.set(svg, id)
    assert.doesNotMatch(svg, /currentColor|\sid=|href=|url\(|undefined|NaN/, id)
    assert.ok(new Set(svg.match(/#[0-9a-f]{6}/gi)).size >= 4, id)
  }
})

test('inventory and combat use consistent art, including both new fantasy weapons', () => {
  assert.equal(lootIcon('rocket'), lootIcon('launcher'))
  assert.equal(lootIcon('machineGun'), lootIcon('machinegun'))
  const weapons = new Set([...Object.keys(WEAPON_SPECS), 'sun', 'storm'])
  for (const draw of [glyph, lootIcon]) {
    const drawings = Array.from(weapons, draw)
    assert.equal(new Set(drawings).size, weapons.size)
    assert.ok(!drawings.includes(lootIcon('unknown')))
  }
})
