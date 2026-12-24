/** The gallery and the live hand share the same buttons. Browsing never selects or banishes. */
export function tabletFan(grid: HTMLElement, preview = false) {
  const pager = document.createElement('nav')
  pager.className = 'tablet-pager'
  pager.setAttribute('aria-label', preview ? 'Bläddra bland kort' : 'Browse upgrades')
  const control = (name: string, text: string, action: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', name)
    b.textContent = text
    b.onclick = action
    pager.append(b)
    return b
  }
  const compact = () => pager.offsetWidth > 0
  const spread = () => compact() && !grid.classList.contains('compare')
  const cards = () => Array.from(grid.querySelectorAll<HTMLButtonElement>('[data-card]'))
  let active = 0
  const locked = () => !!grid.querySelector(':disabled')
  const show = (index: number) => {
    const all = cards()
    if (!all.length || locked()) return
    const n = all.length
    active = (index + n) % n
    all.forEach((card, i) => {
      const offset = (i - active + n) % n
      card.dataset.side = offset === 0 ? 'center' : offset === 1 ? 'right' : offset === n - 1 ? 'left' : 'far'
    })
    count.textContent = active + 1 + ' / ' + n
    count.setAttribute('aria-label', count.textContent + ' · ' + all[active]!.querySelector('strong')?.textContent)
    pager.hidden = n < 2
  }
  const prev = control(preview ? 'Föregående kort' : 'Previous card', '‹', () => show(active - 1))
  const count = document.createElement('output')
  pager.append(count)
  const next = control(preview ? 'Nästa kort' : 'Next card', '›', () => show(active + 1))
  const compare = control('', '', () => {
    if (locked()) return
    const comparing = grid.classList.toggle('compare')
    update(comparing)
    grid.parentElement!.scrollTop = 0
  })
  const update = (comparing: boolean) => {
    prev.hidden = next.hidden = count.hidden = comparing
    compare.textContent = preview
      ? comparing
        ? 'Visa helkort'
        : 'Jämför alla'
      : comparing
        ? 'Full cards'
        : 'Compare all'
    compare.setAttribute('aria-label', compare.textContent)
    compare.setAttribute('aria-pressed', String(comparing))
  }
  grid.before(pager)
  update(false)
  let start: { x: number; y: number; id: number } | undefined
  let swiped = false
  grid.onpointerdown = (e) => {
    swiped = false
    if (!spread() || !e.isPrimary || e.button !== 0) return
    start = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  grid.onpointercancel = () => {
    start = undefined
  }
  grid.onpointerup = (e) => {
    if (!start || start.id !== e.pointerId) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    start = undefined
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      swiped = true
      show(active + (dx < 0 ? 1 : -1))
    }
  }
  grid.addEventListener(
    'click',
    (e) => {
      if (!spread()) return
      const card = (e.target as Element).closest<HTMLButtonElement>('[data-card]')
      if (!card) return
      if (swiped && e.detail > 0) {
        swiped = false
        e.stopPropagation()
        return
      }
      if (card.dataset.side !== 'center') {
        e.stopPropagation()
        show(cards().indexOf(card))
      }
    },
    true,
  )
  grid.onkeydown = (e) => {
    if (!spread() || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    show(active + (e.key === 'ArrowRight' ? 1 : -1))
    cards()[active]?.focus({ preventScroll: true })
  }
  grid.addEventListener('focusin', (e) => {
    const button = e.target as HTMLButtonElement
    if (spread() && button.matches('[data-card]:focus-visible')) show(cards().indexOf(button))
  })
  return (reset = false) => {
    if (reset) show(Math.floor(cards().length / 2))
    else show(active)
  }
}
