import type { ProgressionState } from './progression.ts'
import type { Cue } from './rewards.ts'
import { lootIcon } from './rewards.ts'
import { crestMarkup, escapeText } from './regalia.ts'
import { auraLooks, lightAura } from './aura.ts'
import { giftsBetween, nextUnlock } from './levelPath.ts'

/** When the medal strikes for each level, in milliseconds. Many levels go faster, so the scene stays short. */
export function levelScore(levels: number) {
  const first = 1250
  const beat = levels > 1 ? Math.max(170, Math.min(560, 2600 / levels)) : 0
  const strikes = Array.from({ length: Math.max(0, levels) }, (_, i) => Math.round(first + i * beat))
  return { strikes, end: Math.round(first + Math.max(0, levels - 1) * beat + 1150) }
}

const chevrons =
  '<svg class="level-arrow" viewBox="0 0 54 30" aria-hidden="true"><path d="M2 2h9l11 13-11 13H2l11-13zM17 2h9l11 13-11 13h-9l11-13zM32 2h9l11 13-11 13h-9l11-13z"/></svg>'

/** Fill the screen with the new level. A tap first lands the count, the next one moves on. */
export function celebrateLevel(from: number, to: number, cue: (step: Cue) => void, done: () => void, state?: ProgressionState) {
  const dialog = document.createElement('dialog')
  const score = levelScore(to - from)
  const gifts = giftsBetween(from, to, state)
  const next = nextUnlock(to, state)
  dialog.className = 'level-up'
  dialog.setAttribute('aria-labelledby', 'level-up-title')
  dialog.innerHTML = `<i class="level-sky" aria-hidden="true"></i>
    <canvas class="level-aura" aria-hidden="true"></canvas>
    <section class="level-stage">
      <h2 id="level-up-title"><span class="gilt">Level up</span></h2>
      <div class="level-seat" data-tone="gold">${crestMarkup(`<b class="level-number gilt">${from}</b>`)}</div>
      <p class="level-steps">
        <i class="level-runes" aria-hidden="true"></i>
        <span>Level ${from}</span>${chevrons}<strong>Level ${to}</strong>
        <i class="level-runes" aria-hidden="true"></i>
      </p>
      <ul class="level-gifts">${gifts
        .map(
          (gift, i) =>
            `<li style="--i:${i}"${gift.unlock ? ' class="fresh"' : ''}>${gift.unlock ? '<em>New</em>' : ''}<span class="level-gift">${lootIcon(gift.icon)}</span><b>${escapeText(gift.label)}</b><small>${escapeText(gift.detail)}</small></li>`,
        )
        .join('')}</ul>
      ${next ? `<p class="level-ahead">${lootIcon(next.gift.icon)}<span>Level ${next.level} opens <b>${escapeText(next.gift.label)}</b></span></p>` : ''}
    </section>
    <button type="button" class="level-next">Tap to continue</button>`
  document.body.append(dialog)
  dialog.showModal()

  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!
  const number = find('.level-number'),
    medal = find('.medal'),
    seat = find('.crest')
  const aura = lightAura(find<HTMLCanvasElement>('.level-aura'), medal, auraLooks.gold)
  const timers: ReturnType<typeof setTimeout>[] = []
  let shown = from
  let settled = false
  let leaving = false

  function strike(level: number, loud = true) {
    shown = level
    number.textContent = String(level)
    aura.strike()
    seat.classList.remove('struck')
    void seat.offsetWidth
    seat.classList.add('struck')
    if (level === to) dialog.classList.add('landed')
    if (loud) cue(level === to ? 'finish' : 'slam')
  }
  function settle() {
    if (settled) return
    settled = true
    timers.forEach(clearTimeout)
    if (shown !== to) strike(to)
    dialog.classList.add('settled')
  }
  function onVisibility() {
    // Throttled timers would otherwise all fire at once on the way back.
    if (document.hidden) settle()
  }
  function advance() {
    if (!settled) return settle()
    if (leaving) return
    leaving = true
    document.removeEventListener('visibilitychange', onVisibility)
    const leave = () => {
      aura.stop()
      dialog.close()
      dialog.remove()
      done()
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return leave()
    dialog
      .animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.04)' }], {
        duration: 240,
        easing: 'ease-in',
        fill: 'forwards',
      })
      .finished.then(leave, leave)
  }
  document.addEventListener('visibilitychange', onVisibility)
  dialog.onclick = advance
  dialog.oncancel = (event) => {
    event.preventDefault()
    advance()
  }
  dialog.onkeydown = (event) => event.stopPropagation()

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return settle()
  cue('drop')
  score.strikes.forEach((at, i) => timers.push(setTimeout(() => strike(from + i + 1), at)))
  timers.push(setTimeout(settle, score.end))
}
