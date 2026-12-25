import { CALLINGS, type CallingId } from './callings.ts'
import { lootIcon } from './rewards.ts'

/**
 * The screen that asks once a run who Liv is to become. Three roads, each with its gift and its rite.
 * A tap only looks at a road; taking it needs the button below, because it cannot be undone.
 */
/** Two circles and the marks between them. Shared by everything that writes a rune ring on a page. */
export const runeRing = (() => {
  const mark = (i: number) => {
    const lean = i % 3 ? (i % 2 ? 'l4 4' : 'l-4 4') : 'l4-3M100 11l-4 3'
    return `<path transform="rotate(${i * 15} 100 100)" d="M100 5V17M100 ${i % 2 ? 9 : 11}${lean}"/>`
  }
  return `<svg class="road-ring" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="100" cy="100" r="98" stroke-width="1.4"/><circle cx="100" cy="100" r="78" stroke-width="1"/>${Array.from({ length: 24 }, (_, i) => mark(i)).join('')}</g></svg>`
})()

export function crossroads(ids: readonly string[]) {
  const roads = ids.map((id, i) => {
    const calling = CALLINGS.find((c) => c.id === id)!
    const row = (kind: string, icon: string, name: string, text: string) =>
      `<span class="road-row" data-kind="${kind}">${lootIcon(icon)}<span><small>${kind}</small><b>${name}</b>${text}</span></span>`
    return `<button type="button" class="road" data-road="${id}" aria-pressed="false" style="--tint:${calling.tint};--turn:${i}">
      <span class="road-art">${runeRing}${lootIcon('calling-' + id)}</span>
      <strong>${calling.name}</strong><em>${calling.line}</em>
      ${row('Gift', calling.id + '-gift', calling.gift, calling.giftText)}
      ${row('Rite', calling.id + '-rite', calling.riteName, calling.riteText)}
    </button>`
  })
  return `<span class="kicker">ONCE IN A RUN</span><h2 id="modal-heading">Choose your calling</h2>
    <div class="roads">${roads.join('')}</div>
    <button type="button" class="primary road-walk" disabled>Look at a road</button>`
}

/** Bring the screen to life. `take` is called once, with the road that was walked. */
export function walkCrossroads(
  root: HTMLElement,
  cue: (what: 'land' | 'look' | 'walk', index: number) => void,
  take: (id: CallingId) => void,
  still: boolean,
  beforeWalk?: (id: CallingId) => Promise<boolean>,
) {
  const roads = [...root.querySelectorAll<HTMLButtonElement>('.road')]
  const walk = root.querySelector<HTMLButtonElement>('.road-walk')!
  let chosen: HTMLButtonElement | undefined
  let taken = false
  for (const [i, road] of roads.entries()) {
    if (still) continue
    road.animate(
      [
        { opacity: 0, transform: 'translateY(46px) scale(.94)' },
        { opacity: 1, transform: 'translateY(-5px) scale(1.012)', offset: 0.7 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, delay: 140 + i * 190, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
    )
    setTimeout(() => root.isConnected && !taken && cue('land', i), 380 + i * 190)
  }
  for (const [i, road] of roads.entries())
    road.addEventListener('click', () => {
      if (taken) return
      // A second tap on the same road means it.
      if (chosen === road) return walk.click()
      chosen = road
      for (const other of roads) other.setAttribute('aria-pressed', String(other === road))
      root.querySelector('.roads')!.classList.add('looking')
      walk.disabled = false
      walk.style.setProperty('--tint', road.style.getPropertyValue('--tint'))
      walk.textContent = 'Become the ' + road.querySelector('strong')!.textContent
      cue('look', i)
    })
  walk.addEventListener('click', async () => {
    if (taken || !chosen) return
    taken = true
    walk.disabled = true
    if (beforeWalk && !(await beforeWalk(chosen.dataset.road as CallingId))) {
      taken = false
      walk.disabled = false
      walk.focus({ preventScroll: true })
      return
    }
    cue('walk', roads.indexOf(chosen))
    if (!still) {
      const leave = roads
        .filter((road) => road !== chosen)
        .map((road) =>
          road.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], {
            duration: 260,
            easing: 'ease-in',
            fill: 'forwards',
          }),
        )
      // The road she takes stands alone for a moment, and then the whole page goes with it.
      const stay = chosen.animate(
        [{ transform: 'none' }, { transform: 'scale(1.045)', offset: 0.45 }, { transform: 'scale(1.03)' }],
        { duration: 430, easing: 'ease-in-out', fill: 'forwards' },
      )
      await Promise.allSettled([stay, ...leave].map((animation) => animation.finished))
      const page = root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 130,
        easing: 'ease-in',
        fill: 'forwards',
      })
      await page.finished.catch(() => {})
      take(chosen.dataset.road as CallingId)
      page.cancel()
      return
    }
    take(chosen.dataset.road as CallingId)
  })
  roads[0]?.focus({ preventScroll: true })
}
