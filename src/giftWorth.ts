import { gains } from './bench.ts'
import type { Gift } from './champions.ts'
import type { CombatSim } from './combat.ts'
import type { PathId } from './refinement.ts'
import { PETS, type PetSpecies } from './pets.ts'
import { cardMetric, gain } from './presentation.ts'
import type { Item, ItemKind, Rarity } from './progression.ts'
import type { Tuning } from './talents.ts'

/** What a find out of a chest does, in one line: the numbers that rose, or what it gives from now on. */
export function giftWorth(
  gift: Gift,
  run: Pick<CombatSim, 'pathRank'> & Partial<Pick<CombatSim, 'steadyTicks' | 'training' | 'roundArcs'>>,
  tuning: Tuning,
) {
  const { card, quality = 0, pathId } = gift
  if (gift.id === 'overdrive') return '<b>+8%</b> damage · <b>+10</b> max HP'
  if (gift.token) return '<b>+1</b> spin'
  if (gift.eggEssence) return '<b>+' + gift.eggEssence + '</b> essence at camp'
  if (gift.egg) return PETS[gift.id.slice(4) as PetSpecies].strike.text
  if (gift.gear || gift.part || gift.gun) {
    const item: Item = {
      id: 'found',
      kind: gift.id as ItemKind,
      rarity: gift.grade as Rarity,
      level: 1,
      tier: 1,
      mods: {},
    }
    return gains({ stats: () => [] }, item, item)
      .slice(0, 2)
      .map((g) => '<b>' + (g.to.startsWith('+') ? '' : '+') + g.to + '</b> ' + g.label)
      .join(' · ')
  }
  if (!card) return ''
  // The path it took counts from now on, and not before.
  const seen = (extra: number) => ({
    steadyTicks: run.steadyTicks,
    training: run.training,
    roundArcs: card.id === 'electric-shot' ? run.roundArcs : undefined,
    quality: { [card.id]: quality },
    pathRank: (id: string, path: PathId) => run.pathRank(id, path) - (id === card.id && path === pathId ? extra : 0),
  })
  const after = cardMetric(card, tuning, seen(0))
  const before = card.level ? cardMetric(card, tuning, seen(1), true) : ''
  const parts = gain(before, after)
  const rose = parts.filter((part) => part.now)
  return (
    (card.level ? '' : 'New · ') +
    (rose.length ? rose : parts)
      .slice(0, 2)
      .map((part) =>
        part.now
          ? part.text + '<s>' + part.was + '</s><b>' + part.now + '</b>' + (part.rest ?? '')
          : // Nothing to compare with, but what it adds is still something that rose.
            part.text.replace(/^\+[\d.,]+( ?%)?/, (sum) => '<b>' + sum.replace(' ', '') + '</b>'),
      )
      .join(' · ')
  )
}
