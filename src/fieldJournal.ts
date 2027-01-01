import { isStation, stationFor, giftAt } from './farStations.ts'
import { folios, stars } from './stars.ts'
import { shelves } from './challenges.ts'
import { contractMark, contractSuffix, pairMark, sealedMark, supplyPrize, trialMark } from './honours.ts'
import { achievements, goalValue, medallion, readyGoals, trackedProgress, visibleContract, visibleGoal } from './medallions.ts'
import { CHALLENGES, ITEMS, contracts, isComplete, type Contract, type Progression } from './progression.ts'
import { deckCard, type CombatSim } from './combat.ts'
import { BREEDS, SPECIES } from './bestiary.ts'
import { describeAttack } from './lessonAttack.ts'
import { legSpeed } from './weaverDamage.ts'
import { endingOptions, scenes } from './story.ts'
import { TRIALS, TRIAL_IDS, trialGuide } from './champions.ts'
import { deedProgress, shelfOrder } from './deeds.ts'
import { missions } from './session.ts'
import { wardenNames } from './wardens.ts'
import { campaignLabel, chapterCount, storyNames } from './campaign.ts'
import { lootIcon } from './rewards.ts'
import { sites, crossingAt } from './voyageSites.ts'
import { jettyGuide } from './crewGuide.ts'
import { afterWarden } from './afterWardens.ts'
import { carried, keepsakes, offsetFor } from './voyage.ts'
import { crewLessons, taught } from './crewLessons.ts'
import { bearings, fieldNote } from './signalChoice.ts'
import { chartSign, voyageAction } from './afterworldChart.ts'

export const pages = ['Map', 'Storyline', 'Quests', 'Challenges', 'Achievements', 'Codex'] as const
export type JournalPage = (typeof pages)[number]
const row = (title: string, line: string, badge = '', art = '') =>
  `<article>${art ? '<i>' + art + '</i>' : ''}<div><b>${title}</b><p>${line}</p></div><small>${badge}</small></article>`
/** A voyage reuses the four chapter numbers. Only consecutive pages in the
 * selected book decide what can appear, never the main campaign's unlocks. */
function voyageLog(profile: Progression, sim: CombatSim | undefined, quests: boolean) {
  const c = profile.state.campaign
  if (!c.voyage || (sim?.route && sim.afterIndex === undefined)) return
  const offset = offsetFor(c.voyage)
  const count = chapterCount(c)
  const current = sim?.sounding && sim.status !== 'dead' && sim.status !== 'victory' ? sim : undefined
  const extra = count === 4 ? stationFor(c.voyage) : undefined
  const unfinished = extra && !c.log?.stations?.[extra]?.time ? extra : undefined
  const sky = c.voyage === 'aerie'
  const index = current?.afterIndex ?? unfinished ?? (offset + Math.min(count, sky ? 2 : 3))
  const site = crossingAt(index)
  const action = current && voyageAction(current)
  const receiver = current?.sounding
  const record = sky ? c.log?.aerie?.[index - offset] : isStation(index) ? c.log?.stations?.[index] : c.log?.pages[index]
  const n = receiver?.signals ?? record?.signals ?? 0
  const recovered = !!record?.time
  let text = '<h3>' + campaignLabel(c) + ' · ' + count + (sky ? '/3</h3>' : '/4</h3>')
  if (action) text += row(action.title, action.hint, current?.onBoard ? 'Boarding' : 'Now')
  if (receiver && receiver.signals < 3 && (receiver.choiceTitle || receiver.course))
    text += row(bearings[index]!.name, fieldNote(receiver.course, index))
  if (quests) {
    text += '<h3>' + site.location + '</h3>'
    text += site.signals.map(([title], i) => {
      const completed = n > i
      const step = completed ? '✓' : i === n ? 'Next' : 'Later'
      const status = current?.phase === i + 1 && !completed ? 'Here' : step
      return row(site.places[i], title + ' · ' + chartSign(index, i + 1), status)
    }).join('')
    const last = index === 7
    const keeper = current?.wardenName ?? afterWarden(index)!.name
    const won = current ? current.onBoard : recovered
    text += row(keeper, won ? 'Keeper defeated.' : 'Answer all three signals, then defeat the Keeper.',
      won ? '✓' : n + '/3')
    if (last) text += row('Rescue Nine', 'After the fight, stand on the white step below the orange hull.',
      current?.onBoard ? 'Here' : !current && recovered ? '✓' : 'Final task')
    if (!current && !recovered && n) text += '<p>Best signal count shown. Each crossing starts at the first signal.</p>'
  } else {
    text += row(site.title, site.lead, site.coordinate)
    if (current) text += row(site.location, site.places[current.phase - 1], recovered ? 'Replay' : 'Here')
    const souvenir = current ? current.souvenir : carried(c)
    if (souvenir !== undefined) {
      // The expedition keeps what was packed at departure, even after a profile change.
      const lesson = current ? current.crewLesson === souvenir : taught(c, souvenir)
      const [name, effect] = keepsakes[souvenir]
      const [technique, learned] = crewLessons[souvenir]
      text += row(name, lesson ? technique + ' · ' + learned : effect, 'Carried')
    }
  }
  if (extra && !current) {
    const side = crossingAt(extra)
    text += row('05 · ' + side.title, unfinished
      ? 'Optional voyage · Expedition → ' + side.location + '. Bring home the ' + giftAt(extra).toLowerCase() + '.'
      : giftAt(extra) + ' · Cabin → Home → Go inside.', unfinished ? 'New' : '✓')
  }
  if (sky && count === 3) {
    text += row('The Open Sky', 'Camp → Nest · ' + (c.log?.care ?? 0) + '/3 bonds. Complete them to take Kindle on an expedition.', '3/3')
  } else if (count === 4) {
    text += row('Log complete', c.voyage === 'soundings'
      ? 'Nine Lives is open at Expedition. You can also replay these four crossings.'
      : 'The crew is home. ' + jettyGuide(c), '4/4')
  } else if (!current || recovered) {
    const next = crossingAt(offset + count)
    text += row(next.location, next.title + ' · ' + next.signals[0][0], current ? 'Next voyage' : 'Next')
  }
  if (quests && !current && profile.gizaUnlocked)
    text += row(profile.atlasOpen ? 'Giza · Camp atlas · Side trails' : 'Giza · Side trails',
      'At Expedition, tap ' + campaignLabel(c) + ' and choose Original. Your log and keepsakes stay with you.', 'Original')
  return text
}

/** Keep a replay's local objective separate from the next campaign destination. */
function itinerary(profile: Progression, sim?: CombatSim) {
  const s = profile.state
  const mission = sim?.route ? missions[sim.stage - 1] : undefined
  let text = ''
  if (mission && sim && sim.status !== 'victory' && sim.status !== 'dead') {
    const next = sim.activeObjective
    const action = sim.guardian?.foe ? 'Ringbreaker' : next?.label ?? wardenNames[sim.stage - 1]
    text += row(mission.places[sim.phase - 1] ?? mission.title, action, 'Here')
  }
  if (s.campaign.hero !== 'liv' || s.campaign.hard) {
    const n = chapterCount(s.campaign)
    text += row(storyNames[s.campaign.hero], n === 4 ? 'All four chapters complete. Replay any expedition.'
      : 'Next · ' + missions[n].location + '. Defeat ' + wardenNames[n] + ' to continue.',
      campaignLabel(s.campaign) + ' · ' + n + '/4')
  }
  if (!profile.gizaUnlocked) {
    const notes = [
      'Trace the Runestone to the chalk tunnels. Defeat the Ring Warden to recover the first plate.',
      'The first plate points to Göbekli Tepe. Activate the Prism Stone and follow the ridge to The Prism.',
      'Follow the signal below the station. Find the Anchor Relay and confront The Curator.',
      'Find the bell bronze below the waves. At the long table, count four knocks and look for the open door.',
    ]
    text += row(missions[s.unlockedStage - 1].location, notes[s.unlockedStage - 1], 'Main story')
  } else {
    const goal = !profile.atlasOpen
      ? 'Enter the pyramid and face the Namekeeper in the chamber.'
      : !s.epilogue
        ? 'Open the camp atlas at Expedition. Preview both pages before choosing one.'
        : s.epilogue === 'names'
          ? 'The names are bound in brass. Read the plates in the camp atlas.'
          : 'Open the camp atlas to read the letters. ' + s.unsentLetters.length + ' of 4 collected.'
    text += row('Giza', goal, s.epilogue ? 'Epilogue' : 'Main story')
    if (s.completedRuns.includes('giza-seal-1'))
      text += row('Nadir', profile.hasFinding('nadir') ? 'Home at the chart table.' :
        profile.hasFinding('ledger') ? 'Return to Giza and bring Nadir home.' : 'Find the ledger in Giza.', 'Optional')
  }
  if (s.unlockedStage >= 3) {
    const missing = missions.slice(0, 3).filter((_, i) => !s.memories.includes('a' + (i + 1) + '-shard'))
    text += row('The three notes', endingOptions(s.memories).length === 3
      ? 'Play the three notes is available after The Curator.'
      : 'Recover the missing songs for another choice after The Curator. ' + missing.map(m => m.places[1]).join(' · '),
      (3 - missing.length) + ' / 3')
  }
  return text
}

function challengeShelf(profile: Progression, sim?: CombatSim) {
  const s = profile.state
  if (!isComplete(s, 'questboard')) return ''
  const tracked = visibleGoal(s, s.ledger.tracked) ? trackedProgress(s, sim) : undefined
  const ready = readyGoals(s).filter(g => visibleGoal(s, g.id))
  const groups = shelves.map((name, sheet) => {
    const goals = CHALLENGES.filter(g => g.sheet === sheet && visibleGoal(s, g.id)).map(goal => {
      const owned = s.ledger.claimed.includes(goal.id)
      const value = owned ? goal.target : goalValue(s, goal, sim)
      const rank = owned ? -1 : value / goal.target
      const gift = goal.prize
      const reward = gift.kind === 'arm' ? 'Card · ' + deckCard(gift.id)!.title :
        gift.kind === 'item' ? gift.rarity + ' · ' + ITEMS[gift.id].label :
        supplyPrize(gift).label
      const status = owned ? 'Earned' : ready.includes(goal) ? 'Claim in camp' :
        value === goal.target ? 'On return' : value + ' / ' + goal.target
      const title = `${medallion(goal)}<span><b>${goal.title}</b><span>${goal.task}</span><em>${reward}</em></span>`
      const line = owned || (ready.includes(goal) && goal.id !== tracked?.goal.id)
        ? `<article class="seal-goal" tabindex="-1" data-filed-goal="${goal.id}">${title}<small>${status}</small></article>`
        : `<button type="button" class="seal-goal" data-track-goal="${goal.id}" aria-pressed="${s.ledger.tracked === goal.id}">
             ${title}<small>${status}<span>${s.ledger.tracked === goal.id ? 'Untrack' : 'Track'}</span></small></button>`
      return { owned, rank: goal.id === tracked?.goal.id ? 2 : rank, line }
    }).sort((a,b) => b.rank - a.rank)
    return `<details class="seal-group" ${tracked?.goal.sheet === sheet ? 'open' : ''}>
      <summary>${name}<small>${goals.filter(g => g.owned).length} / ${goals.length}</small></summary>
      ${goals.map(g => g.line).join('')}</details>`
  })
  return `<h3>Challenge Board · ${s.ledger.claimed.length} / ${CHALLENGES.length}</h3>
    <p>Track one goal in the field. Claim prizes in Camp → Challenges.${ready.length ? ' Ready to claim · ' + ready.length : ''}</p>
    <p class="seal-focus" role="status">${tracked ? 'Tracking · ' + tracked.goal.title : ''}</p>${groups.join('')}`
}

/** Toggle only the relevant controls so an open group and its scroll position survive pin changes. */
export function bindJournalGoals(body: Element, profile: Progression, sim?: CombatSim, clue?: string) {
  if (!isComplete(profile.state, 'questboard')) return
  // A pair in the log can point to either half. Reading the requirement
  // never replaces a tracked goal or claims a prize.
  if (clue && CHALLENGES.some(g => g.id === clue)) {
    const row = body.querySelector<HTMLElement>(`[data-track-goal="${clue}"], [data-filed-goal="${clue}"]`)
    const group = row?.closest('details')
    if (row && group) {
      group.open = true
      row.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'center', inline: 'nearest' })
    }
  }
  body.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-track-goal]')
    if (!button) return
    event.stopPropagation()
    const id = button.dataset.trackGoal!
    if (!visibleGoal(profile.state, id)) return
    const status = body.querySelector('.seal-focus')!
    try {
      if (!profile.trackChallenge(profile.state.ledger.tracked === id ? '' : id)) return
    } catch {
      status.textContent = 'Could not save tracking. Check device storage.'
      return
    }
    const tracked = trackedProgress(profile.state, sim)
    status.textContent = tracked ? 'Tracking · ' + tracked.goal.title : ''
    for (const control of body.querySelectorAll<HTMLButtonElement>('[data-track-goal][aria-pressed=true], [data-track-goal="'+id+'"]')) {
      const pinned = tracked?.goal.id === control.dataset.trackGoal
      control.setAttribute('aria-pressed', String(pinned))
      control.querySelector('small span')!.textContent = pinned ? 'Untrack' : 'Track'
    }
  })
}

const headMedals = ['eye', 'green-glass'].map(id => CHALLENGES.find(g => g.id === id)!)

function headRecord(profile: Progression, sim?: CombatSim) {
  const saved = profile.state.ledger.hunt
  // Only chapter receipts can bank a hunt. Keep a live run separate from settled progress.
  const live = sim?.route && sim.status !== 'dead' && sim.status !== 'victory' ? sim.hunt : undefined
  const stat = (label: string, key: 'headHits' | 'headKills' | 'head') =>
    `<tr><th scope="row">${label}</th>${live ? `<td>${live[key]}</td>` : ''}<td>${saved[key]}</td></tr>`
  return `<section class="head-record">
    <table aria-label="Head strikes on story maps">
      <thead><tr><th scope="col">Head strikes</th>${live ? '<th scope="col">This run</th>' : ''}<th scope="col">Saved</th></tr></thead>
      <tbody>${stat('Damaging hits', 'headHits')}${stat('Direct kills', 'headKills')}${stat('Manual kills', 'head')}</tbody>
    </table>
    <p>Only manual head kills on story maps count toward ${headMedals.map(g => `<b>${g.title} (${g.target})</b>`).join(' and ')}.${saved.head > saved.headKills ? ' Manual kills include earlier records.' : ''}</p>
  </section>`
}

function insignia(profile: Progression, sim?: CombatSim) {
  const s = profile.state
  const badges = achievements(s)
  return `<h3>Paired medals · ${badges.filter(b => b.earned).length} / ${badges.length}</h3>
    <p>Open a badge to find its two goals. Claim both in Camp → Challenges to earn the badge and 3 Star Gems. Each claimed medal also pays 1 gem.</p>
    ${badges.sort((a,b) => b.count - a.count).map(pair => {
      const { title, goals, count, earned } = pair
      const medals = goals.map(g => {
        const value = goalValue(s,g,sim)
        const state = s.ledger.claimed.includes(g.id) ? 'Claimed' : g.read(s) >= g.target ? 'Claim in camp'
          : value === g.target ? 'On return' : value + ' / ' + g.target
        return `<button type="button" class="seal-goal" data-log="Challenges" data-find-goal="${g.id}">
          ${medallion(g)}<span><b>${g.title}</b><span>${g.task}</span></span><small>${state} ›</small></button>`
      })
      return `<details class="seal-pair ${earned ? 'complete' : ''}">
        <summary>${pairMark(pair)}<span><b>${title}</b><span>${goals.map(g =>
          (s.ledger.claimed.includes(g.id) ? '✓ ' : '') + g.title).join(' + ')}</span></span>
          <small>${earned ? 'Earned' : count + ' / 2'}</small></summary>${medals.join('')}</details>`
    }).join('')}`
}

export function journalText(page: JournalPage, profile: Progression, sim?: CombatSim) {
  const s = profile.state
  const has = (k: string) => s.memories.includes(k)
  const rescued = has('elias-free')
  switch (page) {
    case 'Storyline': {
      const known = s.memories.filter((k) => Object.hasOwn(scenes, k))
      return (
        (voyageLog(profile, sim, false) ?? itinerary(profile, sim)) +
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
        : !has('elias-home')
          ? 'Talk to Elias on the east bench by the fire. Use Camp to find him.'
          : !has('a2-shard')
            ? 'Break the purple Echo Shard in the Glass Desert, sector two. Return to the hearth.'
            : !has('elias-repair')
              ? 'Give Elias the signal at the hearth in the Hideout.'
              : 'Elias reinforces your suit before every expedition. +5 max HP.'
      const voyage = voyageLog(profile, sim, true)
      const keys = (Object.keys(contracts) as Contract[]).filter(k => visibleContract(profile, k))
      const rank = (k: Contract) => (s.claimed.includes(k) ? 2 : profile.questReady(k) ? 0 : 1)
      return (
        (voyage ?? (itinerary(profile, sim) +
        '<h3>Field signals</h3>' +
        (s.unlockedStage >= 2 || rescued ? row('A second heartbeat', task, has('elias-repair') ? 'Complete' : 'Optional') : '') +
        missions
          .map((m, i) =>
            row(m.title, m.location, (i < 3 ? s.unlockedStage > i + 1 : profile.gizaUnlocked) || has('a' + (i + 1) + '-won') ? 'Cleared' : s.unlockedStage > i ? 'Open' : 'Locked'),
          )
          .join(''))) +
        (!isComplete(s, 'hearth') ? '' :
        (voyage ? '<details class="seal-group"><summary>Camp contracts<small>All campaigns</small></summary>' : '') +
        '<h3>Contracts · Claim at the hearth</h3>' +
        keys
          .sort((a, b) => rank(a) - rank(b))
          .map((k) => row(contracts[k].title, (voyage && k === 'echoes'
            ? 'Original campaign · Recover the notes in sector two.'
            : contracts[k].goal) + contractSuffix(s, k), ['Ready', 'Open', 'Claimed'][rank(k)], contractMark(k)))
          .join('') + (voyage ? '</details>' : ''))
      )
    }
    case 'Challenges': {
      const trial = sim?.trial
      return (
        challengeShelf(profile, sim) +
        '<h3>Altar trials</h3>' +
        (trial
          ? row(
              TRIALS[trial.id].name,
              TRIALS[trial.id].line + ' ' + (trialGuide(trial) ?? Math.floor(trial.progress) + ' / ' + trial.goal + ' · ' + TRIALS[trial.id].unit),
              Math.ceil(trial.left / 60) + ' s', trialMark(trial.id),
            )
          : '<p>Stand on a trial stone for 0.9 s. A win grants a Rare or better chest. Finish with over 40% of the clock left for Epic or better. Unscathed runs the entire clock.</p>') +
        TRIAL_IDS.filter(id => id !== trial?.id)
          .map(id => row(TRIALS[id].name, TRIALS[id].line, TRIALS[id].seconds + ' s', trialMark(id)))
          .join('')
      )
    }
    case 'Achievements': {
      const deeds = shelfOrder(s)
      return (
        headRecord(profile, sim) +
        (isComplete(s, 'questboard') ? insignia(profile, sim) : '') +
        '<h3>Card unlocks · ' +
        deeds.filter((d) => d.won).length +
        ' / ' +
        deeds.length +
        '</h3><p>These seals open cards automatically when you meet their goals.</p>' +
        deeds
          .map(({ deed, won }) =>
            row(
              won ? deckCard(deed.card)!.title : 'Unopened seal',
              deed.text,
              won ? 'Unlocked' : deedProgress(deed, s.deeds[deed.count]).value,
              won ? lootIcon(deed.card) : sealedMark(deed.count),
            ),
          )
          .join('')
      )
    }
    case 'Codex': {
      // Both spiders appear in the first chapter and use plain enemy slots, outside BREEDS.
      const wallet = stars(s)
      const entries = folios.map(([id,label],i) => {
        const kills = s.ledger.hunt[id]
        if (!kills) return ''
        return `<div><span class="beast-ink" style="--bx:${i % 5 * 25}%;--by:${Math.floor(i / 5)*100/3}%"></span><b>${label}</b><span>${kills} · ✓ +1</span></div>`
      }).join('')
      const weaver = describeAttack({ type: 'charge', hunter: false })
      const binder = describeAttack({ type: 'melee', kind: 'brute' })
      const penalty = ((1 - legSpeed(1)) * 100).toFixed(1)
      const windup = (seconds: number) => Math.round(seconds * 1000) + ' ms<br>wind-up'
      return (
        `<div class="star-wallet"><span>${lootIcon('star-gem')}</span><div><b>${wallet.balance} Star Gems</b><p>${wallet.codex} / ${folios.length} families recorded · ${wallet.hunts} gems from bosses</p></div></div>
        <p>Defeat a new family on a story map for 1 gem on return. A first map clear pays 18. Later boss victories pay 3.${isComplete(s,'shop') ? ' Visit the Trading Post to spend gems.' : ''}</p>
        ${entries ? '<details class="star-album" open><summary>Field portraits · Kills and rewards</summary><div>'+entries+'</div></details>' : ''}` +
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
        (sim?.sounding ? row('Receiver', 'Follow the gold marker and watch its instruction. The receiver can move as you work.') +
          row('Crossing', 'Answer the signal, then reach the arch. Kills break its seal early. Stand on the crossing once it opens.') +
          row(sim.wardenName, sim.keeper!.hints[0], 'Keeper') :
        row('Echo Shard', 'Break a purple shard in sector two to recover a missing memory.') +
        row(
          'Ringbreaker',
          'The giant guards the first stairs. Evade the six stones. At 5% health click the right stick, press F or tap the ring for each of four strikes.',
          '', '<span class="beast-ink" style="--bx:100%;--by:100%"></span>',
        ) +
        row('Passage', 'Complete the active task, then stand inside the gold marker until it fills.') +
        row('Sealed capsule', 'A cyan marker signals a rescue. Stay by the hatch until it opens.'))
      )
    }
    default:
      return ''
  }
}
