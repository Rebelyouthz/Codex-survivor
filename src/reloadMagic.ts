import { lessons, spellCooldown, type SpellId } from './spells.ts'

// Readable as silhouettes at HUD size. The same marks identify the lessons in camp.
const marks = {
  fire: '<path fill="currentColor" fill-rule="evenodd" d="M11 1c1 6-5 7-5 11Q4 10 5 7C-2 17 6 23 12 23s13-7 7-16q0 4-2 5c1-5-3-9-6-11Zm1 10c0 3-4 4-4 7a4 4 0 1 0 8 0c0-3-3-5-4-7Z"/>',
  ice: '<path stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none" d="M12 1v22M8 3l4 4 4-4M8 21l4-4 4 4M2 6l20 12M2 11l5-2-1-5M22 13l-5 2 1 5M2 18 22 6M2 13l5 2-1 5M22 11l-5-2 1-5"/>',
  electric: '<path fill="currentColor" d="M12 1h9L13 10h8L5 24l5-11H3Z"/>',
}

export function lessonMark(id: SpellId) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + marks[id] + '</svg>'
}

/** Round up so the last simulation tick never reads 0.0 s. */
export function spellTenths(ticks: number) {
  return Math.max(0, Math.min(spellCooldown * 10, Math.ceil(ticks / 6)))
}

/** Non-interactive readout attached to the weapon, separate from the active relic dial. */
export function reloadMagic(button: HTMLButtonElement) {
  const meter = document.createElement('div')
  meter.className = 'reload-magic'
  meter.id = 'reload-magic'
  meter.hidden = true
  meter.setAttribute('role', 'img')
  const mark = document.createElement('i')
  const name = document.createElement('span')
  const timer = document.createElement('strong')
  meter.append(mark, name, timer)
  button.after(meter)
  let previous: SpellId | undefined
  let shown = -1
  return (spell: SpellId | undefined, ticks: number) => {
    if (previous !== spell) {
      previous = spell
      shown = -1
      meter.hidden = !spell
      if (spell) {
        meter.dataset.spell = spell
        name.textContent = lessons[spell].name
        mark.innerHTML = lessonMark(spell)
        button.setAttribute('aria-describedby', meter.id)
      } else {
        button.removeAttribute('aria-describedby')
      }
    }
    if (!spell) return
    const tenths = spellTenths(ticks)
    if (shown === tenths) return
    const ready = tenths === 0
    if (shown < 0 || ready !== (shown === 0)) meter.toggleAttribute('data-ready', ready)
    const value = ready ? 'READY' : (tenths / 10).toFixed(1) + 's'
    timer.textContent = value
    meter.setAttribute('aria-label', lessons[spell].name + (ready ? ' ready on reload' : ' recharging · ' + value))
    shown = tenths
  }
}
