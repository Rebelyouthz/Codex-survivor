import assert from 'node:assert/strict'
import test from 'node:test'
import { WEAPON_SPECS, type SurvivorPowerId } from '../src/combat.ts'
import { weapons } from '../src/equipment.ts'
import { AMMUNITION } from '../src/hideout.ts'
import { glyph } from '../src/icons.ts'
import { BUILDINGS, IMPLANTS, ITEMS, SKILLS, normalizeSave } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'

const powers: Record<SurvivorPowerId, true> = {
  stormheron:true, saltspire:true,
  knifeflight:true, stormlash:true, fusepot:true, skyaxe:true, ghostbow:true,
  ramshead:true, glassharp:true, stonehail:true, dustdevil:true, waspnest:true,
  razorwing:true, soulfang:true, tidefork:true, voidloom:true, cindercoil:true,
  bloodmill:true, redtithe:true, floodgate:true, nightveil:true, blightpool:true,
  emberkite:true, hailwheel:true, thornshot:true, voltlance:true, gravechoir:true,
  firefault:true, glacialrift:true, briarwell:true, thunderhead:true, twinfall:true,
  sunwheel: true, bonefan: true, frostchain: true, scarab: true, prismray: true,
  bramble: true, geyser: true, sundial: true, mire: true, avalanche: true,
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
  'hawkeye',
  'scarlet-thread', 'hollow-heart', 'rimeheart', 'drowned-pearl', 'witch-oath',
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

test('weapon drops and combat rewards share one distinct, self-contained logo per weapon', () => {
  for (const [drop, weapon] of Object.entries(weapons)) {
    assert.equal(lootIcon(drop), lootIcon(weapon), drop)
  }
  const ids = Object.keys(WEAPON_SPECS)
  assert.equal(new Set(ids.map(glyph)).size, ids.length)
  const shapes = new Set<string>()
  for (const key of ['unknown', 'essence', 'fragments', ...ids]) {
    // The live chest decodes the same SVG as a standalone image, without page styles.
    const svg = lootIcon(key)
    assert.match(svg, /^<svg .*viewBox="0 0 64 64".*<path.*<\/svg>$/s, key)
    assert.doesNotMatch(svg, /currentColor|data-art=|\sid=|href=|url\(|<image|<foreignObject|undefined|NaN/, key)
    const shape = svg.replace(/#[0-9a-f]{6}/gi, '')
    assert.ok(!shapes.has(shape), key + ' reuses another silhouette')
    shapes.add(shape)
  }
})
