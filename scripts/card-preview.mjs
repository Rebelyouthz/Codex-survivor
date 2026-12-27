// Run with Node 24 to refresh the isolated design study from the combat rules.
import { writeFileSync } from 'node:fs'
import { CARDS, EXTRAS, MANUALS, ARMS, CombatSim } from '../src/combat.ts'
import { worth } from '../src/deal.ts'
import { cardMetric } from '../src/presentation.ts'

const all = [...CARDS, ...EXTRAS, ...MANUALS, ...ARMS]
const run = new CombatSim({ seed: 321, profileLevel: 9 })
const hand = [
  ['pistol', 2, 'Rare', ['focus', 'rapid', 'reserve', 'fork']],
  ['lightning', 3, 'Epic', ['signature', 'technique', 'echo', 'cycle']],
  ['meteor', 3, 'Legendary', ['signature', 'technique', 'echo', 'focus']],
  ['vital', 1, 'Uncommon', ['p1', 'p2', 'p3', 'p5']],
]
const cards = hand.map(([id, level, rarity, featured]) => {
  const card = { ...all.find(d => d.id === id), level, nextLevel: level + 1, rarity }
  run.cardLevels[id] = level
  card.worth = worth(card)
  const paths = run.optionsFor(card, true)
  const ordered = [...new Set([...featured, ...paths.map(p => p.id)])]
  return {
    id, title: card.title, level, rarity,
    before: cardMetric(card, {}, run, true), after: cardMetric(card, {}, run),
    options: ordered.map(key => {
      const path = paths.find(p => p.id === key)
      if (!path) throw new Error('Missing path ' + id + '/' + key)
      return [path.title, run.tabletPath(card, path), path.cap]
    }),
  }
})
writeFileSync(new URL('../public/kort/cards.json', import.meta.url), JSON.stringify(cards, null, 2) + '\n')
