import type { CombatSim } from './combat.ts'
import type { PathOption } from './refinement.ts'
import { linkHint } from './pathAtlas.ts'
import { lootIcon } from './rewards.ts'
import { rarityColors, oneShot } from './tablet.ts'
import type { Allocation } from './forms.ts'
import { formPanel } from './weaponTuning.ts'
import type { CardChoice } from './combat.ts'

export function refineCard(run: CombatSim, card: CardChoice, draft: Allocation | undefined, confirmSound: () => void) {
  return new Promise<PathOption | undefined>((resolve) => {
    const dlg = document.createElement('dialog')
    dlg.className = 'refine armoury'
    let paths = run.optionsFor(card)
    const suggested = paths.length
    paths = paths.concat(run.optionsFor(card, true).filter((p) => !paths.some((o) => o.id === p.id)))
    dlg.style.setProperty('--tone', rarityColors[card.rarity] ?? rarityColors.Common)
    dlg.setAttribute('aria-label', 'Refine ' + card.title)
    const instant = oneShot(card)
    const calling = card.kind === 'calling'
    const label = calling ? 'CALLING' : instant ? 'ON PICK' : 'RANK ' + card.level + ' → ' + card.nextLevel
    const hint = calling
      ? 'Choose one blessing for this run. Your gift and rite are included.'
      : instant
        ? 'Take the card and choose one extra effect.'
        : linkHint(run, card)
    dlg.innerHTML = `<header>${lootIcon(calling ? 'calling-' + card.id : card.id)}<div><small>${card.rarity.toUpperCase()} / ${label}</small><h2>${card.title}</h2></div></header>
    <p>${hint}</p>
    ${draft ? '<section></section>' : ''}
    ${paths.map((path, i) => `<button ${i >= suggested ? 'hidden data-extra' : ''} style="--path:${path.color};--delay:${i * 60}ms" value="${path.id}">${lootIcon(path.icon)}<strong>${path.title}</strong><span data-path-effect></span><b>${path.picked + 1}/${path.cap}</b></button>`).join('')}
    ${paths.length > suggested ? '<button class="more-paths" aria-expanded="false">All paths · ' + paths.length + '</button>' : ''}
    <button value="back">Back to ${calling ? 'callings' : 'cards'}</button>`
    const effects = dlg.querySelectorAll<HTMLElement>('[data-path-effect]')
    const describe = () => effects.forEach((effect, i) => {
      effect.textContent = run.tabletPath(card, paths[i]!, draft)
    })
    if (draft) formPanel(dlg.querySelector('section')!, card, draft, describe)
    else describe()
    document.body.append(dlg)
    dlg.onkeydown = (e) => e.stopPropagation()
    dlg.onclick = (e) => {
      const b = (e.target as Element).closest('button')
      if (!b || b.disabled) return
      if (b.closest('section')) return
      if (b.classList.contains('more-paths')) {
        const open = b.getAttribute('aria-expanded') !== 'true'
        b.setAttribute('aria-expanded', String(open))
        for (const row of dlg.querySelectorAll<HTMLButtonElement>('[data-extra]')) row.hidden = !open
        b.textContent = open ? 'Show suggested paths' : 'All paths · ' + paths.length
        if (open) dlg.querySelector<HTMLButtonElement>('[data-extra]')?.focus()
        else b.focus()
        return
      }
      if (b.value === 'back') return dlg.close()
      for (const button of dlg.querySelectorAll('button')) button.disabled = true
      confirmSound()
      b.classList.add('bound')
      setTimeout(
        () => {
          if (dlg.open) dlg.close(b.value)
        },
        matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 210,
      )
    }
    dlg.onclose = () => {
      dlg.remove()
      resolve(paths.find((path) => path.id === dlg.returnValue))
    }
    dlg.showModal()
  })
}
