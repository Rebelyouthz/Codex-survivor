import type { CombatSim } from './combat.ts'
import { openAtlas } from './pathAtlas.ts'
import { lootIcon } from './rewards.ts'
import { narration } from './voiceLines.ts'

/** One toolbar for every screen size. A secondary dialog keeps the hand in place. */
export function handTools(
  grid: HTMLElement,
  run: CombatSim,
  redraw: () => void,
  stopSpin: () => void,
  locked: () => boolean,
) {
  const title = grid.parentElement!.querySelector('h2')!
  const hint = document.createElement('small')
  hint.className = 'card-prompt'
  title.parentElement!.append(hint)
  const tools = document.createElement('div')
  tools.className = 'card-voice-controls'
  const tool = (icon: string, text: string, use: () => void) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = lootIcon(icon)
    button.append(text)
    button.onclick = () => {
      if (locked()) return
      if (grid.querySelector('.spinning')) return stopSpin()
      use()
    }
    tools.append(button)
    return button
  }
  function arm(mode: 'listen' | 'banish' | '') {
    grid.dataset.mode = mode
    title.textContent = mode === 'listen' ? 'Listen' : mode === 'banish' ? 'Banish' : 'Level up'
    hint.textContent = mode === 'listen' ? 'Pick a card to hear' : mode === 'banish' ? 'Remove a new card' : 'Flip to preview'
    listen.setAttribute('aria-pressed', String(mode === 'listen'))
    more.lastChild!.textContent = mode ? 'Cancel' : 'More'
    more.toggleAttribute('data-cancel-hand', !!mode)
    more.setAttribute('aria-haspopup', mode ? 'false' : 'dialog')
    if (mode) grid.querySelector('button')?.focus({ preventScroll: true })
  }
  tool('orbit', 'Fusions', () => openAtlas(run)).className = 'open-atlas'
  const listen = tool('surge', 'Listen', () => arm(grid.dataset.mode === 'listen' ? '' : 'listen'))
  const more = tool('second-look', 'More', () => {
    if (grid.dataset.mode) return arm('')
    const index = run.cardChoices.length === 4 ? 'IV' : 'III'
    const dialog = handDialog('Hand tools', narration.cards)
    const add = (title: string, available: boolean, action: () => void) => {
      const button = document.createElement('button')
      button.textContent = title
      button.disabled = !available
      button.onclick = () => {
        if (locked() || !dialog.open) return
        dialog.close()
        action()
      }
      dialog.querySelector('footer')!.before(button)
    }
    add('Flip ' + index, !!run.mirrorBack, () => {
      if (run.flipFourth()) redraw()
    })
    add('Redraw · ' + run.rerolls, run.rerolls > 0, () => {
      if (run.redraw()) redraw()
    })
    add('Banish · ' + run.banishes, run.banishes > 0, () => arm('banish'))
    dialog.showModal()
  })
  arm('')
  grid.after(tools)
}

function handDialog(title: string, message: string) {
  const dialog = document.createElement('dialog')
  dialog.className = 'hand-tools'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = '<h2></h2><p></p><footer><button autofocus>Back to cards</button></footer>'
  dialog.querySelector('h2')!.textContent = title
  dialog.querySelector('p')!.textContent = message
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.onkeydown = (event) => event.stopPropagation()
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  return dialog
}

export function handError(message: string) {
  handDialog('Cannot banish', message).showModal()
}
