import './cardArt.css'
import './cardArchive.css'
import { archiveShelf } from './archiveShelf.ts'
import { catalogue, previewPaths, type CatalogueEntry } from './cardAccess.ts'
import { portraitMarkup } from './cardPortrait.ts'
import type { CombatSim } from './combat.ts'
import type { DeckDesk } from './deck.ts'
import { formFor } from './forms.ts'
import { unisons } from './mastery.ts'
import { isComplete, type Progression } from './progression.ts'

const pageSize = 12
// Show the starter kit alongside its first goals; keep all pages stable across return visits.
const featured = new Map(['pistol', 'sawthorn', 'aura', 'katana', 'meteor', 'lightning', 'tempo',
  'ravens', 'harpoon', 'emberfan', 'vamp', 'waterfall'].map((id, i) => [id, i]))
const statuses = ['Ready', 'Unlocked', 'Locked', 'Conditional', 'Full rank']
const options = (values: string[]) => values.map(v => `<option>${v}</option>`).join('')
const meter = ({meter}: CatalogueEntry) => meter
  ? `<progress value="${meter.ratio}" max="1" aria-label="Unlock progress"></progress>${meter.text}` : ''
function cover(e: CatalogueEntry) {
  return `<span class="folio-paint">${portraitMarkup(e.c.id)}</span>`
}
function tile(e: CatalogueEntry) {
  return `<button type="button" class="folio-tile" data-card-key="${e.c.id}" data-state="${e.status}">
    ${cover(e)}<small>${e.type}</small><strong>${e.c.title}</strong>
    <span class="folio-status">${e.status}${e.rank ? ' · R' + e.rank : ''}</span>
    ${e.meter && e.status === 'Locked' ? `<span class="folio-meter">${meter(e)}</span>` : ''}
  </button>`
}

function details(e: CatalogueEntry, board: boolean) {
  const { c, held, rank, route, needs, goal, status } = e
  const form = formFor(c.id)
  const paths = previewPaths(c)
  const grade = held ? 'Owned · ' + held.rarity :
    ['Calling', 'Extra slot', 'Reserve'].includes(e.type) ? c.rarity : 'Rolled on draw'
  const pairs = unisons.filter(([a,b]) => a === c.id || b === c.id)
  return `<section class="folio-summary" data-state="${status}">
    <div class="folio-hero">${cover(e)}
      <div><small>${e.type} · ${grade}${rank ? ' · Rank ' + rank : ''}</small>
        <h3>${c.title}</h3></div></div>
    <p>${c.description}</p>
    <div class="folio-gate">
      <strong class="folio-status">${status}</strong>
      <p>${route}</p>${e.meter ? `<div class="folio-meter">${meter(e)}</div>` : ''}
      ${needs ? `<p>${needs}</p>` : ''}
      ${goal && board ? `<button data-archive-board>${status === 'Ready' ? 'Collect at board' : 'View challenge'} →</button>` : ''}
    </div>
    ${form ? `<h4>Weapon form · ${form.title}</h4><p>${form.effect}</p>` : ''}
    ${pairs.map(([a,b,title,detail]) => `<h4>${title} · with ${catalogue.get(a === c.id ? b : a)?.title}</h4>
        <p>Both at rank 8. ${detail}</p>`).join('')}
  </section>
  <section class="folio-paths"><h3>Possible paths</h3><p>First upgrade preview. Each offer shows a selection.</p>
    ${paths.map(p => `<div><strong>${p.title}</strong><p>${p.text}</p></div>`).join('')}
  </section>`
}

/** Read-only archive. Returning from the board refreshes ownership, never the expedition roll. */
export function openCardArchive(game: Progression, openBoard?: DeckDesk['openBoard'], run?: CombatSim) {
  if (document.querySelector('dialog.card-archive')) return
  const origin = document.activeElement
  const dialog = document.createElement('dialog')
  dialog.className = 'card-archive'
  dialog.setAttribute('aria-labelledby', 'folio-title')
  let rows = archiveShelf(game.state, run)
  let page = 0, scroll = 0
  const families = [...new Set(rows.map(e => e.type))].sort()
  dialog.innerHTML = `<header>
    <button data-archive-back hidden>‹ Back</button>
    <h2 id="folio-title">Level-up cards</h2>
    <button data-archive-close aria-label="Close cards">×</button></header>
    <div class="folio-catalogue">
      <div class="folio-tools">
        <input type="search" autocomplete="off" placeholder="Find card, effect or goal" aria-label="Search cards">
        <select aria-label="Card type"><option value="">All types</option>${options(families)}</select>
        <select aria-label="Unlock status"><option value="">All states</option>${options(statuses.filter(s => run || s !== 'Full rank'))}</select>
      </div>
      <div class="folio-list"></div>
      <footer><button data-archive-prev aria-label="Previous cards">‹</button>
        <span role="status"></span><button data-archive-next aria-label="Next cards">›</button>
      </footer>
    </div>
    <div class="folio-inspect" hidden></div>`
  const book = dialog.querySelector<HTMLElement>('.folio-catalogue')!
  const list = book.querySelector<HTMLElement>('.folio-list')!
  const inspect = dialog.querySelector<HTMLElement>('.folio-inspect')!
  const back = dialog.querySelector<HTMLButtonElement>('[data-archive-back]')!
  const prev = book.querySelector<HTMLButtonElement>('[data-archive-prev]')!
  const next = book.querySelector<HTMLButtonElement>('[data-archive-next]')!
  const search = book.querySelector('input')!
  const [type, status] = book.querySelectorAll('select')
  function render() {
    const terms = search.value.toLowerCase().trim().split(/\s+/)
    const matching = rows.filter(e => (!type.value || e.type === type.value)
      && (!status.value || status.value === e.status) && terms.every(t => e.search.includes(t)))
    matching.sort((a,b) => Number(b.status === 'Ready') - Number(a.status === 'Ready')
      || (featured.get(a.c.id) ?? pageSize) - (featured.get(b.c.id) ?? pageSize))
    page = Math.max(0, Math.min(page, Math.ceil(matching.length / pageSize) - 1))
    const first = page * pageSize
    const shown = matching.slice(first, first + pageSize)
    list.innerHTML = shown.map(tile).join('') || '<button data-archive-reset>No matches · Clear filters</button>'
    list.scrollTop = 0
    prev.disabled = !first
    next.disabled = first + pageSize >= matching.length
    book.querySelector('[role=status]')!.textContent = matching.length
      ? `${first + 1}–${first + shown.length} of ${matching.length} cards` : 'No cards'
  }
  function show(id: string) {
    const row = rows.find(e => e.c.id === id)
    if (!row) { dialog.close(); return }
    book.hidden = true
    inspect.hidden = back.hidden = false
    inspect.innerHTML = details(row, !!openBoard && isComplete(game.state, 'questboard'))
    inspect.scrollTop = 0
    back.focus({ preventScroll:true })
    back.onclick = () => {
      book.hidden = false
      inspect.hidden = back.hidden = true
      render()
      list.scrollTop = scroll
      const target = list.querySelector<HTMLButtonElement>(`[data-card-key="${id}"]`)
      ;(target ?? search).focus({preventScroll:true})
      target?.scrollIntoView({block:'nearest'})
    }
    const challenge = inspect.querySelector<HTMLButtonElement>('[data-archive-board]')
    if (challenge && row.goal && openBoard) {
      challenge.onclick = () => isComplete(game.state, 'questboard') && openBoard(false, row.goal!.id, () => {
        if (!dialog.open) return
        rows = archiveShelf(game.state, run)
        show(id)
        inspect.querySelector<HTMLButtonElement>('[data-archive-board]')?.focus()
      })
    }
  }
  list.onclick = event => {
    const target = (event.target as Element).closest('button')
    if (!target) return
    if (target.dataset.cardKey) {
      scroll = list.scrollTop
      show(target.dataset.cardKey)
    } else {
      type.value = status.value = search.value = ''
      render()
      search.focus()
    }
  }
  search.oninput = type.onchange = status.onchange = () => { page = 0; render() }
  prev.onclick = () => { page--; render() }
  next.onclick = () => { page++; render() }
  dialog.querySelector<HTMLButtonElement>('[data-archive-close]')!.onclick = () => dialog.close()
  dialog.onkeydown = e => e.stopPropagation()
  dialog.onclose = () => {
    dialog.remove()
    if (!origin?.isConnected && !run) document.querySelector<HTMLButtonElement>('.open-card-archive')?.focus()
  }
  render()
  document.body.append(dialog)
  dialog.showModal()
}
