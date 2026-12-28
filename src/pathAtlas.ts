import { trialGuns, trialEngines } from './trialArms.ts'
import { fieldNames } from './fieldWeapons.ts'
import { SEALED } from './arsenal.ts'
import { ceiling, completion, fused, twinPowers, unisons } from './mastery.ts'
import type { CombatSim, CardChoice } from './combat.ts'
import { paintPortrait } from './cardPortrait.ts'

export const fusionNames: Record<string, string> = {
  ...Object.fromEntries(SEALED.map((card) => [card.id, card.title])),
  sunspike: 'Sun Spear',
  ...fieldNames,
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

export function linkHint(run: CombatSim, card: CardChoice) {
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
  return unisons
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
      return { left, right, state, title, effect, active, weight, short }
    })
    .sort((a, b) => b.weight - a.weight)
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
   .map(({ left, right, state, title, effect, active, short }) => {
     const a = left.id
     return `<article data-state="${state}"><h3>${title}<small>${state}</small></h3><div class="pair">${recipe(left)}${recipe(right)}</div>
     ${short ? '<p class="slot-warning">Both cards need a ' + left.row.toLowerCase() + ' slot. Only one is free.</p>' : ''}
     <p><b>${pairOutcome(a)}</b><br>${effect}</p>${active ? '' : '<button type="button" class="track-pair" data-pair="' + a + '" aria-pressed="' + (run.trackedPair === a) + '">' + (run.trackedPair === a ? 'Tracking · Stop' : 'Track pair') + '</button>'}</article>`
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
