import { contracts, type Contract, type Progression } from './progression.ts'
import { deckCard, type CombatSim } from './combat.ts'
import { BREEDS, SPECIES } from './bestiary.ts'
import { describeAttack } from './lessonAttack.ts'
import { legSpeed } from './weaverDamage.ts'
import { scenes } from './story.ts'
import { TRIALS } from './champions.ts'
import { shelfOrder } from './deeds.ts'
import { missions } from './session.ts'
import { lootIcon } from './rewards.ts'

export const pages = ['Map', 'Storyline', 'Quests', 'Challenges', 'Achievements', 'Codex'] as const
export type JournalPage = (typeof pages)[number]
const row = (title: string, line: string, badge = '', art = '') =>
  `<article>${art ? '<i>' + art + '</i>' : ''}<div><b>${title}</b><p>${line}</p></div><small>${badge}</small></article>`
export function journalText(page: JournalPage, profile: Progression, sim?: CombatSim) {
  const s = profile.state
  const has = (k: string) => s.memories.includes(k)
  const rescued = has('elias-free')
  switch (page) {
    case 'Storyline': {
      const known = s.memories.filter((k) => Object.hasOwn(scenes, k))
      return (
        '<h3>Memory archive · ' +
        known.length +
        '</h3>' +
        (known
          .map((k) => '<button data-memory="' + k + '">' + scenes[k].title + '<small>Replay ›</small></button>')
          .join('') || '<p>Finish a story scene to save it here.</p>')
      )
    }
    case 'Quests': {
      const task = !rescued
        ? 'Find the sealed capsule in Göbekli Tepe, sector one. Stand by the hatch to free the engineer.'
        : !has('a2-shard')
          ? 'Break the purple Echo Shard in the Glass Desert, sector two. Return to the hearth.'
          : !has('elias-repair')
            ? 'Meet Elias at the hearth in the Hideout.'
            : 'Elias reinforces your suit before every expedition. +5 max HP.'
      const keys = Object.keys(contracts) as Contract[]
      const rank = (k: Contract) => (s.claimed.includes(k) ? 2 : profile.questReady(k) ? 0 : 1)
      return (
        '<h3>Field signals</h3>' +
        row('A second heartbeat', task, has('elias-repair') ? 'Complete' : rescued ? 'Rescued' : 'Map 02') +
        missions
          .map((m, i) =>
            row(m.title, m.location, has('a' + (i + 1) + '-won') ? 'Cleared' : s.unlockedStage > i ? 'Open' : 'Locked'),
          )
          .join('') +
        '<h3>Contracts · Claim at the hearth</h3>' +
        keys
          .sort((a, b) => rank(a) - rank(b))
          .map((k) => row(contracts[k].title, contracts[k].goal, ['Ready', 'Open', 'Claimed'][rank(k)]))
          .join('')
      )
    }
    case 'Challenges': {
      const trial = sim?.trial
      return (
        '<h3>Altar trials</h3>' +
        (trial
          ? row(
              TRIALS[trial.id].name,
              Math.floor(trial.progress) + ' / ' + trial.goal + ' · ' + TRIALS[trial.id].unit,
              Math.ceil(trial.left / 60) + ' s',
            )
          : '<p>Find an altar in a sector to begin a timed trial.</p>') +
        Object.values(TRIALS)
          .map((t) => row(t.name, t.line, t.seconds + ' s'))
          .join('')
      )
    }
    case 'Achievements': {
      const deeds = shelfOrder(s)
      return (
        '<h3>Card unlocks · ' +
        deeds.filter((d) => d.won).length +
        ' / ' +
        deeds.length +
        '</h3>' +
        deeds
          .map(({ deed, won }) =>
            row(
              deckCard(deed.card)!.title,
              deed.text,
              won ? 'Unlocked' : Math.min(s.deeds[deed.count], deed.goal) + ' / ' + deed.goal,
              lootIcon(deed.card),
            ),
          )
          .join('')
      )
    }
    case 'Codex': {
      // Both spiders appear in the first chapter and use plain enemy slots, outside BREEDS.
      const weaver = describeAttack({ type: 'charge', hunter: false })
      const binder = describeAttack({ type: 'melee', kind: 'brute' })
      const penalty = ((1 - legSpeed(1)) * 100).toFixed(1)
      const windup = (seconds: number) => Math.round(seconds * 1000) + ' ms<br>wind-up'
      return (
        `<h3>Field guide · ${s.unlockedStage} ${s.unlockedStage === 1 ? 'map' : 'maps'} open</h3>` +
        row(
          weaver.name,
          'Step across the red lane once it locks. Shoot between the raised hooks to take a foreleg and shorten her rush.',
          windup(weaver.warning),
        ) +
        row(
          binder.name,
          `Slash across his knees. Both spiders lose ${penalty}% of their base speed per leg lost. His hands still strike. Guard as the ivory mask dips.`,
          windup(binder.warning),
        ) +
        BREEDS.filter((b) => SPECIES[b].stage <= s.unlockedStage)
          .map((b) => {
            const e = SPECIES[b]
            return row(e.name, e.hint, e.height + ' m')
          })
          .join('') +
        '<h3>Signals</h3>' +
        row('Echo Shard', 'Break a purple shard in sector two to recover a missing memory.') +
        row(
          'Ringbreaker',
          'The giant guards the first stairs. Evade the six stones. At 5% health click the right stick, press F or tap the ring for each of four strikes.',
        ) +
        row('Passage', 'Complete the active task, then stand inside the gold marker until it fills.') +
        row('Sealed capsule', 'A cyan marker signals a rescue. Stay by the hatch until it opens.')
      )
    }
    default:
      return ''
  }
}
