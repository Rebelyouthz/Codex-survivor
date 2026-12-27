import { formFor, points, spent, type Allocation } from './forms.ts'
import type { CardChoice } from './combat.ts'

// Work on a copy. Escaping the dialog never changes the run.
export function formPanel(root: HTMLElement, card: CardChoice, draft: Allocation, onChange?: () => void) {
  const pattern = formFor(card.id)!
  const initial = { ...draft }
  const budget = points(card.nextLevel)
  draft.force += budget - spent(draft)
  root.innerHTML = `<div class="pattern-head"><small>WEAPON TUNING</small><output aria-live="polite"></output></div>
    <button class="pattern-mode" type="button" aria-pressed="false" ${budget < 2 ? 'disabled' : ''}>
    <strong>${pattern.title}</strong><b></b><span>${pattern.effect}</span></button>
    <div class="pattern-stats"><button type="button" data-stat="force"></button><button type="button" data-stat="tempo"></button></div>
    <p></p>`
  const mode = root.querySelector('button')!
  const force = root.querySelector<HTMLButtonElement>('[data-stat=force]')!
  const tempo = root.querySelector<HTMLButtonElement>('[data-stat=tempo]')!
  let savedTempo = draft.tempo
  const draw = () => {
    onChange?.()
    mode.setAttribute('aria-pressed', String(draft.form))
    mode.querySelector('b')!.textContent = budget < 2 ? 'Rank 4' : draft.form ? '✓ Active · 2 pts' : 'Enable · 2 pts'
    root.querySelector('output')!.textContent = budget + ' / 4 pts'
    root.querySelector('p')!.textContent =
      (draft.form && budget === 2
        ? 'Both points are in this form. Tap it to switch back.'
        : 'Tap a stat to move 3%. Gain points at ranks 2, 4, 6 and 8.') + ' Choose a path to confirm.'
    const preview = (label: string, from: number, to: number, invert = false) => {
      const percent = (n: number) => (n ? invert ? '−' : '+' : '') + 3 * n + '%'
      const change = from === to ? '' :
        ' <b class="' + (to > from ? 'better' : 'worse') + '">→ ' + percent(to) + '</b>'
      return label + ' ' + percent(from) + change
    }
    force.innerHTML = preview('Damage', initial.force, draft.force)
    const power = card.kind === 'power'
    tempo.innerHTML = preview(power ? 'Cooldown' : 'Rate', initial.tempo, draft.tempo, power)
    force.disabled = !draft.tempo
    tempo.disabled = !draft.force
  }
  mode.onclick = () => {
    draft.form = !draft.form
    if (draft.form) {
      savedTempo = draft.tempo
      draft.force = Math.min(draft.force, budget - 2)
      draft.tempo = budget - 2 - draft.force
    } else {
      draft.tempo = Math.max(draft.tempo, savedTempo)
      draft.force = budget - draft.tempo
    }
    draw()
  }
  force.onclick = () => {
    draft.force++
    draft.tempo--
    draw()
  }
  tempo.onclick = () => {
    draft.force--
    draft.tempo++
    draw()
  }
  draw()
}
