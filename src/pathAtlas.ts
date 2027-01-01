import { echoes, fusionReady, isManual, schools } from './discipline.ts'
import { trialGuns, trialEngines } from './trialArms.ts'
import { fieldArmNames } from './fieldArms.ts'
import { fieldNames } from './fieldWeapons.ts'
import { SEALED } from './arsenal.ts'
import { ceiling, completion, fused, twinPowers, unisons } from './mastery.ts'
import type { CombatSim, CardChoice } from './combat.ts'
import { paintPortrait } from './cardPortrait.ts'

export const fusionNames: Record<string, string> = {
  ...Object.fromEntries(SEALED.map((card) => [card.id, card.title])),
  sunspike: 'Sun Spear',
  ...fieldNames,
  ...fieldArmNames,
  ...trialGuns,
  ...trialEngines,
  foldbow: 'Foldbow',
  glassgun: 'Glass Rifle',
  harpoon: 'Coil Harpoon',
  viper: 'Viper',
  shard: 'Shardcaster',
  quake: 'Fault Hammer',
  pyre: 'Cinder Trail',
  orbit: 'Twin Moons',
  blades: 'Spinning Blades',
  lodestar: 'Lodestar',
  sandclock: 'Sand Clock',
  sunbee: 'Sun Bee',
  scythe: 'Reaper’s Scythe',
  linger: 'Deep Wounds',
  span: 'Wide Reach',
  dodge: 'Ghost Step',
  stride: 'Light Step',
  opener: 'First Light',
  'reserve-core': 'Flux Core',
  horizon: 'Longshot',
  lightning: 'Chain Lightning',
  waterfall: 'Waterfall',
  meteor: 'Meteor Shower',
  rift: 'Gravity Well',
  aura: 'Rune Guard',
  nova: 'North Star',
  pistol: 'Warden Pistol',
  rifle: 'Assault Rifle',
  shotgun: 'Shotgun',
  rocket: 'Rocket Launcher',
  smg: 'SMG',
  machineGun: 'Machine Gun',
  prism: 'Prism Lance',
  frost: 'Rime',
  sun: 'Solar Disc',
  storm: 'Stormspire',
  katana: 'Red Knot',
  edge: 'Keen Edge',
}

export function pairOutcome(id: string) {
  return twinPowers.some(([key]) => key === id) ? 'Automatic fusion · Frees one slot' : 'Pair bonus · Slots unchanged'
}

// A power can point back to a weapon only after learning its Synergy.
export function cardSchool(run: CombatSim, id: string) {
  const skill = run.study
  if (!skill) return
  const arm = isManual(id) ? id : skill.partners[id as keyof typeof skill.partners]
  if (!arm) return
  const flags = skill.skills[arm]
  if (flags) return { arm, flags }
}

// Use the rank on the offer rather than reading the old rank from the run.
// The same card is read before the flip and again after the pick. Research
// and training can start a discovery as high as R5, crossing both thresholds.
export function schoolNotice(run: CombatSim, card: Pick<CardChoice, 'id' | 'nextLevel'> & Partial<Pick<CardChoice, 'level'>>) {
  const school = cardSchool(run, card.id)
  if (!school) return
  const { arm, flags } = school
  const { name, effect, union, partner } = schools[arm]
  const next = card.nextLevel
  const previous = card.level ?? next - 1
  const other = arm === card.id ? partner : arm
  if (flags.fuse && next >= ceiling(card.id) && run.cardLevels[other] >= ceiling(other))
    return { title: name, kind: 'Weapon fusion', text: echoes[effect].title + ' → ' + echoes[union].title + ' after 0.2 s' }
  const links = flags.link && previous === 0 && (card.id === arm ? run.cardLevels[partner] > 0 : run.loadout.includes(arm))
  if (flags.evolve && card.id === arm && previous < 3 && next >= 3)
    return {
      title: name, kind: links ? 'Evolution + synergy' : 'Evolution',
      text: echoes[effect].detail + ' on hit · ' + echoes[effect].delay + ' s cooldown' +
        (links ? ' · +6% each with ' + fusionNames[partner] : ''),
    }
  if (links)
    return { title: name, kind: 'Synergy', text: fusionNames[arm] + ' + ' + fusionNames[partner] + ' · +6% damage' }
}

export function linkHint(run: CombatSim, card: CardChoice) {
  const news = schoolNotice(run, card)
  if (news) return news.kind + ' · ' + news.text
  const tracked = run.trackedSchool
  if (tracked && (card.id === tracked || card.id === schools[tracked].partner)) {
    const other = card.id === tracked ? schools[tracked].partner : tracked
    return schools[tracked].name + ' · ' + (run.study?.skills[tracked]?.fuse
      ? fusionNames[other] + ' ' + (run.cardLevels[other] ?? 0) + '/' + ceiling(other)
      : 'Pair with ' + fusionNames[other])
  }
  const pair = unisons.find(([a, b]) => card.id === a || card.id === b)
  if (!pair) return 'Gain the rank and one bonus for this run.'
  if (completion(run.cardLevels, card.id, card.nextLevel)) return pair[2] + ' · Ready to fuse'
  const other = card.id === pair[0] ? pair[1] : pair[0]
  return (
    pair[2] +
    ' · ' +
    card.nextLevel +
    '/' +
    ceiling(card.id) +
    ' + ' +
    fusionNames[other] +
    ' ' +
    (run.cardLevels[other] ?? 0) +
    '/' +
    ceiling(other)
  )
}

export function fusionRoutes(run: CombatSim) {
  const { rows, ingredient } = run.fusionPool()
  const part = (id: string) => {
    const info = ingredient(id)
    const next = run.cardChoices.find((c) => c.id === id)?.nextLevel ?? info.rank
    return { ...info, id, next, offered: next > info.rank }
  }
  const routes = unisons
    .map(([a, b, title, effect]) => {
      const left = part(a),
        right = part(b)
      const active = fused(run.cardLevels, a)
      const ready = !!(completion(run.cardLevels, a, left.next) || completion(run.cardLevels, b, right.next))
      const short = left.row === right.row && left.needsSlot && right.needsSlot && rows[left.row] === 1
      const blocked = !!(left.reason || right.reason || short)
      const state = active
        ? 'Active'
        : ready
          ? 'Ready to fuse'
          : left.offered || right.offered
            ? 'In hand'
            : blocked
              ? 'Requirements'
              : 'In deck'
      const weight =
        (run.trackedPair === a ? 1000 : 0) +
        (ready ? 200 : 0) +
        (left.offered || right.offered ? 100 : 0) +
        (blocked ? 0 : 40) +
        left.rank +
        right.rank
      return { key: a as string, outcome: pairOutcome(a), left, right, state, title: String(title), effect: String(effect), active, weight, short }
    })
  if (run.study) for (const id of Object.keys(run.study.skills)) {
    if (!isManual(id)) continue
    const learned = run.study.skills[id]
    if (!learned?.link) continue
    const plan = schools[id], key = 'study-' + id
    const left = part(id), right = part(plan.partner)
    const active = learned.fuse ? fusionReady(id, run.cardLevels) : run.loadout.includes(id) && right.rank > 0
    const ready = learned.fuse && ((left.offered && left.next === ceiling(id) && right.rank === ceiling(plan.partner)) ||
      (right.offered && right.next === ceiling(plan.partner) && left.rank === ceiling(id)))
    const blocked = !!(left.reason || right.reason)
    const offered = left.offered || right.offered
    const effect = 'Both deal +6% damage while equipped together.' + (learned.fuse
      ? ' At both rank 8, ' + echoes[plan.effect].title + ' triggers ' + echoes[plan.union].detail + ' 0.2 s later.'
      : ' Learn Fusion at Forge → Mastery for a second impact at rank 8.')
    routes.push({
      key, left, right, active, short: false, title: plan.name,
      outcome: learned.fuse ? 'Weapon fusion · One extra auto slot shared across weapons and existing pairs' : 'Weapon synergy',
      effect, state: active ? 'Active' : ready ? 'Ready to fuse' : offered ? 'In hand' : blocked ? 'Requirements' : 'In deck',
      weight: (run.trackedPair === key ? 1000 : 0) + (ready ? 200 : 0) + (offered ? 100 : 0) +
        (blocked ? 0 : 40) + left.rank + right.rank + 1,
    })
  }
  return routes.sort((a, b) => b.weight - a.weight)
}

export function openAtlas(run: CombatSim) {
  const dialog = document.createElement('dialog')
  dialog.className = 'path-atlas'
  dialog.setAttribute('aria-label', 'Fusion recipes')
  const routes = fusionRoutes(run)
  function recipe({ id, row, rank, next, reason }: (typeof routes)[number]['left']) {
    return `<div class="ingredient"><i aria-hidden="true" class="lens-art" data-portrait="${id}"></i><div><small>${row}</small><b>${fusionNames[id]}</b><span>${rank}${next > rank ? ' → ' + next : ''} / ${ceiling(id)}</span><div class="steps">${Array.from({ length: ceiling(id) }, (_, i) => '<i class="' + (i < rank ? 'filled' : i < next ? 'next' : '') + '"></i>').join('')}</div></div>
      ${reason ? '<em>' + reason + '</em>' : ''}</div>`
  }
  dialog.innerHTML = `<header><div><small>LEVEL ${run.level} · MASTERY</small><h2>Fusions</h2></div><button type="button">Back</button></header>
 <section><p>Max both cards to fuse. From level 3, tracking favours the lower eligible rank for this run.${run.cardChoices.length ? ' Gold marks ranks offered now.' : ''}</p>
 ${routes
   .map(({ left, right, state, title, effect, active, short, outcome, key: a }) => {
     return `<article data-state="${state}"><h3>${title}<small>${state}</small></h3><div class="pair">${recipe(left)}${recipe(right)}</div>
     ${short ? '<p class="slot-warning">Both cards need a ' + left.row.toLowerCase() + ' slot. Only one is free.</p>' : ''}
     <p><b>${outcome}</b><br>${effect}</p>${active ? '' : '<button type="button" class="track-pair" data-pair="' + a + '" aria-pressed="' + (run.trackedPair === a) + '">' + (run.trackedPair === a ? 'Tracking · Stop' : 'Track pair') + '</button>'}</article>`
   })
   .join('')}</section>`
  for (const icon of dialog.querySelectorAll<HTMLElement>('[data-portrait]'))
    paintPortrait(icon, icon.dataset.portrait!)
  document.body.append(dialog)
  dialog.onkeydown = (e) => e.stopPropagation()
  dialog.querySelector('button')!.onclick = () => dialog.close()
  for (const button of dialog.querySelectorAll<HTMLButtonElement>('.track-pair'))
    button.onclick = () => {
      run.trackedPair = run.trackedPair === button.dataset.pair ? undefined : button.dataset.pair
      for (const item of dialog.querySelectorAll<HTMLButtonElement>('.track-pair')) {
        const on = item.dataset.pair === run.trackedPair
        item.setAttribute('aria-pressed', String(on))
        item.textContent = on ? 'Tracking · Stop' : 'Track pair'
      }
    }
  dialog.onclose = () => dialog.remove()
  dialog.showModal()
}
