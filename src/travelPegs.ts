import { emblem } from './cabinMarks.ts'
import type { Room } from './homestead.ts'
import './travelPegs.css'
import { currentPack, packLimit, packStamp, pegCount, pegs, samePack, type PackNote, type Peg } from './packNotes.ts'
import type { Progression } from './progression.ts'
import { techniqueMedal } from './disciplineArt.ts'
import { lootIcon } from './rewards.ts'
import { cardLabels, numerals, planLines, travelSlip } from './travelSlip.ts'

function tap(id: string, text: string, style = '', disabled = false) {
  return '<button type="button" class="' + style + '" data-peg-act="' + id + '"' +
    (disabled ? ' disabled' : '') + '>' + text + '</button>'
}

const enamel: Record<Room, [string,string]> = {
  oven: ['#772c1b','#ffbc66'], garden: ['#14534c','#c1ef9c'],
  loft: ['#413367','#deccff'], beacon: ['#183662','#8ae2ff'],
}

function roomSeal(room: Room) {
  const [stone, glow] = enamel[room]
  return `<svg viewBox="0 0 42 42" aria-hidden="true">
    <circle cx="21" cy="21" r="20" fill="#171c22" stroke="#ad7343" stroke-width="1.5"/>
    <path d="M2 21A19 19 0 0 1 40 21" fill="none" stroke="#ffdc95" stroke-width="1.5"/>
    <circle cx="21" cy="21" r="16.5" fill="${stone}" stroke="#db975d"/>
    <path d="M21 5a16 16 0 0 1 16 16Q17 31 5 21A16 16 0 0 1 21 5" fill="#ffffff" opacity=".09"/>
    <path d="M21 1l2.4 2L21 6l-2.4-3ZM1 21l2-2.5L6 21l-3 2.5Zm40 0-2 2.5-3-2.5 3-2.5ZM21 41l-2.4-2 2.4-3 2.4 3Z" fill="#ffe5ae"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">
      <path d="${emblem[room]}" transform="translate(9 10)" stroke="#0c121f"/>
      <path d="${emblem[room]}" transform="translate(9 9)" stroke="${glow}"/>
    </g></svg>`
}

function symbol(plan: PackNote, i: number) {
  if (i === 0) return typeof plan.home === 'number' ? lootIcon('plate-' + plan.home) : roomSeal(plan.home)
  if (i === 1 && plan.souvenir !== undefined) return lootIcon((plan.lesson ? 'crew-' : 'voyage-') + plan.souvenir)
  if (i === 2 && plan.opener) return lootIcon(plan.opener)
  return techniqueMedal('fuse')
}

export function reviewPack(host: HTMLElement, game: Progression, reward: () => void, flush: () => Promise<boolean>) {
  const opening = currentPack(game.state)
  if (!opening) return
  const slots = pegs.slice(0, pegCount(game.state.homestead))
  const previous = game.state.homestead.pegs
  let peg: Peg = slots.find(i => previous?.[i] && samePack(previous[i], opening)) ??
    slots.find(i => !previous?.[i]) ?? 0
  let confirm: 'clear' | 'save' | undefined

  function paint(status = '', focus?: string) {
    const s = game.state
    const active = currentPack(s)
    if (!active || !host.isConnected) return
    const stamp = packStamp(s)
    const saved = s.homestead.pegs ?? {}
    const held = slots.find(i => saved[i] && samePack(saved[i], active))
    const plan = saved[peg]
    const current = held === peg
    const writing = !plan || confirm === 'save'
    const target = writing ? active : plan
    const idle = current && !confirm
    const numbered = 'plan ' + numerals[peg]
    const after = planLines(s,target)
    const other = planLines(s,writing && plan ? plan : active)
    const stopped = packLimit(s,target)
    const saveWarning = packLimit(s,active)
    const saveOff = !!saveWarning || held !== undefined
    const comparison = cardLabels.map((label,i) => {
      const row = after[i], prior = other[i]
      if (!row && !prior) return ''
      const delta = row?.[0] !== prior?.[0] || row?.[1] !== prior?.[1]
      const text = row ? row[0] : 'None'
      const icon = row ? symbol(target,i) : ''
      return '<div class="tr-row' + (delta ? ' changed' : '') + '"><span aria-hidden="true">' + icon +
        '</span><div><small>' + label + '</small><p>' + (delta ? '<s>' + (prior?.[0] ?? 'None') + '</s> → ' : '') +
        '<b>' + text + '</b></p>' + (row ? '<p>' + row[1] + '</p>' : '') + '</div></div>'
    }).join('')
    const lines = slots.map(i => {
      const note = saved[i]
      const title = note ? planLines(s,note) : undefined
      const line = title?.[2] ? 2 : title?.[1] ? 1 : 0
      const tag = title?.[line]?.[0] ?? 'Empty'
      const token = note ? symbol(note,line) : ''
      return '<button type="button" data-peg="' + i + '" aria-pressed="' + (i === peg) +
        '" aria-label="Plan ' + numerals[i] + (held === i ? ', active' : '') + ' · ' + tag + '">' +
        '<span>' + numerals[i] + (held === i ? ' · Active' : '') + '</span><b>' + tag + '</b>' +
        (token ? '<i aria-hidden="true">' + token + '</i>' : '') + '</button>'
    }).join('')
    const title = confirm === 'clear' ? 'Remove ' + numbered + '?' : confirm ? 'Replace ' + numbered + '?' :
      idle ? 'In your pack' : plan ? 'What would change' : 'Save your choices'
    const warning = confirm === 'clear' ? 'Your current choices stay with you.' :
      stopped || (!plan && held !== undefined ? 'Already saved as plan ' + numerals[held] + '.' : '')
    const advance = confirm === 'save' ? 'Replace' : 'Remove'
    const actions = confirm ? tap('cancel', 'Cancel') + tap(confirm, advance, 'commit', writing && saveOff) :
      !plan ? tap('save', 'Save ' + numbered, 'commit', saveOff) :
      tap('clear','Remove') + (idle ? '' :
        (saveOff ? '' : tap('replace','Replace')) + tap('use', 'Use ' + numbered, 'commit', !!stopped))
    const detail = slots.length === 3 ? '' :
      '<p class="tr-count">Furnish ' + (slots.length === 1 ? 'a second room' : 'all four rooms') + ' for one more plan.</p>'
    host.innerHTML = '<section class="tr-panel" aria-label="Travel plans"><div class="tr-head">' +
      '<b>' + title + '</b>' + tap('back','Done') + '</div><nav aria-label="Choose a plan">' + lines + '</nav>' +
      '<div class="tr-list">' + comparison + '</div>' +
      '<p class="tr-flag" role="status">' + (status || warning) + '</p>' +
      '<div class="tr-actions">' + actions + '</div><p class="tr-hint">Gear and supplies stay as they are.</p>' +
      detail + '</section>'
    host.onclick = async (event) => {
      const b = event.target instanceof Element ? event.target.closest('button') : null
      if (!b || b.disabled) return
      const action = b.dataset.pegAct
      if (action === 'back') {
        host.onclick = null
        host.innerHTML = travelSlip(game.state)
        host.querySelector('button')?.focus()
        return
      }
      if (b.dataset.peg !== undefined) {
        const picked = slots.find(i => String(i) === b.dataset.peg)
        if (picked === undefined) return
        confirm = undefined
        peg = picked
        paint()
        return
      }
      if (action === 'replace' || (action === 'clear' && !confirm)) {
        confirm = action === 'replace' ? 'save' : 'clear'
        paint('', 'cancel')
        return
      }
      if (action === 'cancel') {
        confirm = undefined
        paint()
        return
      }
      if (action !== 'use' && action !== 'save' && action !== 'clear') return
      if ((action === 'save' && !!plan && confirm !== 'save') ||
          (action === 'clear' && confirm !== 'clear')) return
      confirm = undefined
      let ok = false
      try {
        ok = game.packNote({ peg, action, expected: stamp })
      } catch {
        paint('Could not save your plan. Check storage.')
        return
      }
      if (!ok) return paint('Your choices changed. Review them again.')
      // A revision is saved only once the store has checked the transaction.
      // Keep navigation live. A late write must never repaint a newer choice.
      paint('Saving…')
      const flag = host.querySelector('.tr-flag')
      let recorded = false
      try { recorded = await flush() } catch { /* full storage or an unavailable lock */ }
      if (!flag?.isConnected || !host.contains(flag)) return
      if (recorded) {
        flag.textContent = action === 'clear' ? 'Plan removed.' :
          action === 'use' ? 'Ready for your next expedition.' : 'Plan saved.'
        reward()
      } else flag.textContent = 'Save interrupted. Keep this window open.'
    }
    const selected = focus ? '[data-peg-act="' + focus + '"]' : '[data-peg="' + peg + '"]'
    host.querySelector<HTMLButtonElement>(selected)?.focus({ preventScroll: true })
    const viewport = host.closest('#modal-content')
    const short = viewport && host.clientHeight > viewport.clientHeight - 36
    host.scrollIntoView({ block: short ? 'start' : 'nearest' })
  }
  paint()
}
