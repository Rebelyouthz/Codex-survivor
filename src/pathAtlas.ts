import { SEALED } from './arsenal.ts'
import { ceiling, completion, fused, twinPowers, unisons } from './mastery.ts'
import type { CombatSim, CardChoice } from './combat.ts'
import { lootIcon } from './rewards.ts'

export const fusionNames: Record<string, string> = {
  ...Object.fromEntries(SEALED.map((card) => [card.id, card.title])),
  sunspike: 'Sun Spear',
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
  return twinPowers.some(([key]) => key === id)
    ? 'Automatic fusion · Frees one slot'
    : 'Pair bonus · Slots unchanged'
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

export function openAtlas(run: CombatSim) {
  const dialog = document.createElement('dialog')
  dialog.className = 'path-atlas'
  dialog.setAttribute('aria-label', 'Fusion recipes')
  const rank = (id: string) => Math.min(ceiling(id), run.cardLevels[id] ?? 0)
  const offered = (id: string) => run.cardChoices.find((c) => c.id === id)
  function recipe(id: string) {
    const current = rank(id),
      next = offered(id)?.nextLevel ?? current
    return `<div class="ingredient">${lootIcon(id)}<div><b>${fusionNames[id]}</b><span>${current}${next > current ? ' → ' + next : ''} / ${ceiling(id)}</span><div class="steps">${Array.from({ length: ceiling(id) }, (_, i) => '<i class="' + (i < current ? 'filled' : i < next ? 'next' : '') + '"></i>').join('')}</div></div></div>`
  }
  const weight = (id: string) => rank(id) + (offered(id) ? 20 : 0)
  const ordered = [...unisons].sort(([a, b], [c, d]) => weight(c) + weight(d) - weight(a) - weight(b))
  dialog.innerHTML = `<header><div><small>LEVEL ${run.level} · MASTERY</small><h2>Fusions</h2></div><button type="button">Back</button></header>
 <section><p>Evolve at 8. Max both cards to activate their effect. Solar Eclipse takes over both attacks. Other pairs keep their separate attacks. Gold shows your current choices. Track a pair to favour its lower rank next time. Locked cards still need a discovery or a free slot.</p>
 ${ordered
   .map(([a, b, title, effect]) => {
     const active = fused(run.cardLevels, a)
     const ready = run.cardChoices.some((c) => completion(run.cardLevels, c.id, c.nextLevel)?.[0] === a)
     const state = active ? 'Active' : ready ? 'Ready to fuse' : offered(a) || offered(b) ? 'In hand' : ''
     return `<article data-state="${state}"><h3>${title}<small>${state}</small></h3><div class="pair">${recipe(a)}${recipe(b)}</div><p><b>${pairOutcome(a)}</b><br>${effect}</p>${active ? '' : '<button type="button" class="track-pair" data-pair="' + a + '" aria-pressed="' + (run.trackedPair === a) + '">' + (run.trackedPair === a ? 'Tracking · Stop' : 'Track pair') + '</button>'}</article>`
   })
   .join('')}</section>`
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
