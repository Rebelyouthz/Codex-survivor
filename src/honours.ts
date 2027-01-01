import type { Contract, ProgressionState } from './progression.ts'
import type { TallyId } from './arsenal.ts'
import type { TrialId } from './champions.ts'
import type { Prize } from './challenges.ts'
import type { achievements } from './medallions.ts'

// One same-origin sheet for the journal and the camp counters. No asset
// request while the player is on the title screen or fighting in the field.
function mark(index: number) {
  const x = (index % 7) * 100 / 6, y = Math.floor(index / 7) * 100 / 7
  return `<span aria-hidden="true" class="quest-medal" style="background-image:url(art/challenges/honours.svg);background-size:700% 800%;background-position:${x}% ${y}%"></span>`
}
const contracts: Record<Contract, number> = {
  timebreak:8, streak:9, mastery:10, echoes:11, apprentice:12, tuning:13, archive:14, passage:15, hearth:16,
  rescue:17, cache:18, deadeye:19, timber:20, hunt:21, merchant:22, forge:23, survey:24, questboard:25, home:26,
}
const trials: Record<TrialId, number> = {
  toll:27, steel:28, unscathed:29, circle:30, marked:31, lights:32, ferry:33, snare:34,
  watch:51, twin:52, backdraft:53,
}
// Locked seals convey the objective alone. Neither a card key nor its
// illustration appears in the DOM before it actually enters the vault.
const objectives: Record<TallyId, number> = {
  bullets:35, cuts:36, burned:37, field:38, dead:39, trials:40, flyers:41, champions:42,
  powers:43, slips:44, wardens:45, chain:46, chests:47, seconds:48, coins:49, level:50,
}

export const pairMark = (pair: ReturnType<typeof achievements>[number]) => mark(pair.stamp)
export const contractMark = (id: Contract) => mark(contracts[id])
export const trialMark = (id: TrialId) => mark(trials[id])
export const sealedMark = (id: TallyId) => mark(objectives[id])

// Same checkpoint in the field and at the hearth. Claiming is final even
// if Liv later trades the equipment or reassigns her skill points.
export function contractSuffix(s: ProgressionState, id: Contract) {
  const progress = (value: number, target: number) => ' · ' +
    (s.claimed.includes(id) ? target : Math.min(value, target)) + '/' + target
  switch (id) {
    case 'timebreak': return progress(s.perfectDodges, 3)
    case 'streak': return progress(s.bestChain, 55)
    case 'mastery': return progress(s.hero.skills.length, 4)
    case 'echoes': return progress([1, 2, 3].filter(i => s.memories.includes('a' + i + '-shard')).length, 3)
    case 'deadeye': return progress(s.perfectReloads, 5)
    case 'timber': return progress(s.timberHits, 3)
    case 'hunt': return progress(s.wings, 5)
    default: return ''
  }
}

const units = { coins:'coins', tokens:'artifact tokens', parts:'precision parts', weave:'weave',
  alloy:'alloy', couplings:'fitting kits', essence:'essence' }
export function supplyPrize({ kind, amount }: Extract<Prize, { amount: number }>) {
  const label = units[kind]
  return {
    key: kind === 'tokens' ? 'token' : kind === 'parts' ? 'precision-parts' : kind,
    label: amount + ' ' + (amount === 1 ? label.replace(/s$/, '') : label),
  }
}
