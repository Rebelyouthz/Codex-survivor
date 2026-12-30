import test from 'node:test'
import assert from 'node:assert/strict'
import { ARMS, CARDS, CombatSim, EXTRAS, MANUALS, deckCard, type WeaponId } from '../src/combat.ts'
import { echoes, schoolIds, schools, type Mark } from '../src/discipline.ts'
import { fusionNames, linkHint, schoolNotice } from '../src/pathAtlas.ts'
import { handFit, rankTable, tabletLinks } from '../src/tablet.ts'

const full: Mark[] = ['grip', 'craft', 'sight', 'link', 'evolve', 'fuse']
const cards = [...CARDS, ...EXTRAS, ...ARMS, ...MANUALS]

function expedition(id: WeaponId, learned = full, discoveries: { id: string; rarity: string; level: number }[] = []) {
  return new CombatSim({
    expedition: true, profileLevel: 9, seed: 927, skills: ['keen'], discoveries,
    disciplines: { focus: learned.includes('link') ? id : undefined, weapons: { [id]: { practice: 460, learned } } },
  })
}
function offer(run: CombatSim, id: string) {
  const definition = deckCard(id) ?? cards.find(c => c.id === id) ?? run['deck']().manuals.find(c => c.id === id)
  assert.ok(definition, id)
  return run['offer'](definition)
}

test('every learned school explains evolution and either order of the final weapon pair, including cards with no classic recipe', () => {
  for (const id of schoolIds) {
    const run = expedition(id)
    run.loadout.push(id === 'katana' ? 'pistol' : id)
    const { partner, name, effect, union } = schools[id]
    run.cardLevels[id] = 2
    const evolve = offer(run, id)
    assert.equal(handFit(evolve, run), 'Evolve · ' + echoes[effect].title, id)
    assert.ok(tabletLinks(evolve, run).headline.includes(echoes[effect].detail), id)
    run.cardLevels[id] = 4
    run.cardLevels[partner] = run['activePowerLevels'][partner] = 3
    assert.ok(handFit(offer(run, id), run).includes(fusionNames[partner] + ' 3/8'), id)
    assert.ok(handFit(offer(run, partner), run).includes(fusionNames[id] + ' 4/8'), id)
    for (const last of [id, partner]) {
      run.cardLevels[id] = last === id ? 7 : 8
      run.cardLevels[partner] = run['activePowerLevels'][partner] = last === partner ? 7 : 8
      const card = offer(run, last)
      const { headline, rows } = tabletLinks(card, run)
      assert.ok(handFit(card, run).includes(name), last)
      assert.ok(headline.includes(echoes[effect].title + ' → ' + echoes[union].title), last)
      const detail = new Map(rows).get(name)!
      assert.ok(detail.includes(fusionNames[id] + ' R8 + ' + fusionNames[partner] + ' R8'), last)
      assert.ok(detail.includes(echoes[union].detail), last)
      assert.equal(run.cardLevels[last], 7)
    }
  }
})

test('a trained opening can cross two thresholds together, without repeating either cue on the next rank', () => {
  const run = expedition('pistol', full, [{ id: 'pistol', rarity: 'Epic', level: 3 }])
  run.cardLevels.lightning = run['activePowerLevels'].lightning = 1
  const card = offer(run, 'pistol')
  assert.equal(card.nextLevel, 4)
  assert.equal(handFit(card, run), 'Evolve + Synergy')
  assert.match(tabletLinks(card, run).headline, /Arc.*3 jumps.*\+6% each with Chain Lightning/)
  const before = schoolNotice(run, card)
  run.status = 'cards'
  run.cardChoices = [card]
  assert.ok(run.chooseCard('pistol'))
  assert.deepEqual(schoolNotice(run, card), before)
  assert.equal(schoolNotice(run, offer(run, 'pistol')), undefined)
})

test('a link-only plan requires carrying the pair, even when its first power comes in above R1', () => {
  const run = expedition('pistol', ['sight', 'link'], [{ id: 'lightning', rarity: 'Rare', level: 1 }])
  const pistol = offer(run, 'pistol')
  assert.equal(handFit(pistol, run), 'Pair with Chain Lightning')
  assert.doesNotMatch(linkHint(run, pistol), /\/8/)
  run.loadout.push('pistol')
  run.cardLevels.pistol = 1
  const power = offer(run, 'lightning')
  assert.equal(power.nextLevel, 2)
  assert.equal(handFit(power, run), 'Synergy · +6% each')
  assert.match(tabletLinks(power, run).headline, /Blue Hour.*Warden Pistol/)
  assert.doesNotMatch(new Map(tabletLinks(power, run).rows).get('Blue Hour')!, /R8|Tremor/)
})

test('a classic recipe never inherits an unrelated weapon effect, and an untrained link stays hidden', () => {
  const run = expedition('pistol', ['grip', 'craft', 'evolve'])
  run.loadout.push('pistol')
  run.cardLevels.pistol = 2
  const { rows } = tabletLinks(offer(run, 'pistol'), run)
  assert.match(new Map(rows).get('Evolution')!, /Arc.*3 jumps/)
  const pair = new Map(rows).get('Crossfire')!
  assert.match(pair, /Assault Rifle.*piercing hit/)
  assert.doesNotMatch(pair, /Arc|Lightning|jumps/)
  assert.doesNotMatch(JSON.stringify(rows), /Blue Hour|Chain Lightning/)
  assert.doesNotMatch(JSON.stringify(tabletLinks(offer(run, 'lightning'), run)), /Blue Hour|Warden Pistol/)
})

test('one rank can give Tempest and Blue Hour, but only one automatic slot, matching the actual pick', () => {
  const run = expedition('pistol')
  run.loadout.push('pistol')
  run.cardLevels.pistol = 8
  run.cardLevels.waterfall = run['activePowerLevels'].waterfall = 8
  run.cardLevels.lightning = run['activePowerLevels'].lightning = 7
  const card = offer(run, 'lightning')
  const { headline, rows } = tabletLinks(card, run)
  assert.equal(handFit(card, run), 'Tempest + Blue Hour')
  assert.match(headline, /Tempest \+ Blue Hour.*Arc → Tremor/)
  assert.match(new Map(rows).get('Tempest')!, /Waterfall R8.*storm orb/)
  assert.match(new Map(rows).get('Blue Hour')!, /Warden Pistol R8.*knockback/)
  assert.match(new Map(rows).get('Auto slots')!, /2 → 1/)
  assert.equal(run.automaticCount, 2)
  const [preview] = rankTable(card, run, {})
  run.status = 'cards'
  run.cardChoices = [card]
  assert.ok(run.chooseCard('lightning'))
  assert.equal(run.automaticCount, 1)
  // Rank facts exclude the separately displayed five-second grade bonuses.
  run.tick += 301
  assert.equal(preview, run.tabletMetric('lightning', 8, run.quality.lightning))
})

test('a partner already sharing a classic slot cannot promise another one on the manual', () => {
  const run = expedition('pistol')
  run.loadout.push('pistol')
  run.cardLevels.pistol = 7
  run.cardLevels.lightning = run['activePowerLevels'].lightning = 8
  run.cardLevels.waterfall = run['activePowerLevels'].waterfall = 8
  const card = offer(run, 'pistol')
  assert.match(new Map(tabletLinks(card, run).rows).get('Auto slots')!, /No additional slot/)
  assert.equal(run.automaticCount, 1)
  run.status = 'cards'
  run.cardChoices = [card]
  assert.ok(run.chooseCard('pistol'))
  assert.equal(run.automaticCount, 1)
})
