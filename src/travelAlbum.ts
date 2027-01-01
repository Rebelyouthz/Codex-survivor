import { stampedStation } from './farStations.ts'
import { atlasSize, travelPages, type Postcard } from './albumEntries.ts'
import { mapStamp } from './logStamps.ts'
import type { ProgressionState } from './progression.ts'
import { formatTime, missions } from './session.ts'
import './travelAlbum.css'

const book = `<svg aria-hidden="true" focusable="false" viewBox="0 0 42 38">
  <path fill="#122329" stroke="#dc9851" stroke-width="1.5" d="M2 5Q15 3 21 9Q29 3 40 5V31Q29 30 21 35Q13 30 2 31Z"/>
  <path fill="#f3cf86" d="M4 3Q13 1 20 7V31Q13 25 4 27M38 3Q28 1 22 7V31Q28 25 38 27"/>
  <path fill="none" stroke="#926143" stroke-width="1.5" d="M7 9Q12 8 17 12M7 14Q12 13 17 17M7 19Q12 18 17 22"/>
  <path fill="#a63726" d="M26 5V34L29 31 32 33V4"/>
  <circle cx="31" cy="16" r="8" fill="#18454b" stroke="#744528"/>
  <path fill="#ffefb9" d="M31 9L33 14 38 16 33 18 31 23 29 18 24 16 29 14Z"/>
</svg>`

const signature = `<svg class="folio-signature" aria-hidden="true" viewBox="0 0 86 31" fill="none"
  stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 16C22 23 40-3 31 3S21 25 10 25C2 25 12 20 21 22S36 27 47 23M37 18C47 10 47 10 42 18S43 27 54 15Q52 32 66 14C69 8 62 15 68 17Q71 18 77 13M46 7l1-2"/>
  <path stroke-width="1.2" d="M24 29Q44 24 80 22"/>
</svg>`

function landscape(host: HTMLElement, stamp: number) {
  // Use the same story strip and build-relative URL as the mission selector.
  if (stamp < missions.length) {
    host.dataset.place = String(stamp + 1)
    return
  }
  // Each selection has its own new mount. An old import can never overwrite it.
  const picture = stamp === 12 ? import('./sunPostcard.ts').then(m => m.gizaVista()) :
    import('./afterVistas.ts').then(m => m.afterVista(stamp >= atlasSize ? 18 + stamp - atlasSize : stampedStation(stamp) ?? stamp - missions.length))
  void picture.then(image => {
    if (host.isConnected) host.innerHTML = image
  }).catch(() => {
    if (host.isConnected) host.textContent = 'Illustration offline'
  })
}

function leaf(entry: Postcard) {
  const page = document.createElement('article')
  page.className = 'folio-leaf'
  const { place, region, latitude, stamp, note, fastest, most } = entry
  page.innerHTML = `
    <figure>
      <div class="folio-photo"><div aria-hidden="true"></div></div>
      <figcaption><h3>${place}</h3><span>${region} · ${latitude}</span></figcaption>
    </figure>
    <div class="folio-letter">
      <div class="folio-ink"><p>${note}</p>${signature}</div>
      ${fastest || most ? `<dl>
        ${fastest ? '<div><dt>Fastest clear</dt><dd>' + formatTime(fastest) + '</dd></div>' : ''}
        ${most ? '<div><dt>Most kills</dt><dd>' + most.toLocaleString('en-US') + '</dd></div>' : ''}
      </dl>` : ''}
    </div>`
  landscape(page.querySelector<HTMLElement>('.folio-photo > div')!, stamp)
  return page
}

function collectionSize(pages: Postcard[]) {
  return atlasSize + (pages.some(p => p.stamp >= atlasSize) ? 3 : 0)
}
function openAlbum(opener: HTMLButtonElement, pages: Postcard[]) {
  if (!opener.isConnected || document.querySelector('.travel-folio[open]')) return
  const panel = opener.closest<HTMLElement>('#hideout-panel')
  const top = panel?.scrollTop ?? 0
  const dialog = document.createElement('dialog')
  dialog.className = 'travel-folio'
  dialog.classList.toggle('folio-full', pages.length > 12)
  dialog.setAttribute('aria-label', 'Liv’s travel album')
  dialog.innerHTML = `
    <header>
      <button type="button" class="folio-back" aria-label="Back to Cabin"><span aria-hidden="true">‹</span> Cabin</button>
      <h2>Travel album</h2>
      <small aria-label="${pages.length} of ${collectionSize(pages)} stamps collected">${pages.length} / ${collectionSize(pages)}</small>
    </header>
    <div class="folio-paper" aria-live="polite" aria-atomic="true"></div>
    <footer></footer>`
  const paper = dialog.querySelector<HTMLElement>('.folio-paper')!
  const shelf = dialog.querySelector('footer')!
  let selected = -1
  const stamps: HTMLButtonElement[] = []
  function choose(n: number) {
    if (!pages[n] || n === selected) return
    paper.classList.toggle('backwards', selected > n)
    selected = n
    paper.replaceChildren(leaf(pages[n]))
    stamps.forEach((stamp, i) => stamp.setAttribute('aria-pressed', String(n === i)))
  }
  if (pages.length === 1) {
    shelf.className = 'folio-first'
    shelf.innerHTML = mapStamp(pages[0].stamp) +
      '<div><strong>First stamp</strong><p>Clear a new map to add a page.</p></div>'
  } else {
    // Keep vertical scrolling and pinch zoom native. A long horizontal
    // stroke on the paper turns one leaf, even if it ends outside the book.
    let turn: { id: number; x: number; y: number } | undefined
    paper.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) { turn = undefined; return }
      if (e.pointerType === 'mouse') e.preventDefault()
      turn = { id:e.pointerId, x:e.clientX, y:e.clientY }
      paper.setPointerCapture(e.pointerId)
    }
    paper.onpointercancel = paper.onlostpointercapture = () => { turn = undefined }
    paper.onpointerup = e => {
      if (!turn || turn.id !== e.pointerId) return
      const dx = e.clientX - turn.x, dy = Math.abs(e.clientY - turn.y)
      turn = undefined
      if (Math.abs(dx) >= Math.max(34, dy * 1.65)) choose(selected + (dx > 0 ? -1 : 1))
    }
    shelf.setAttribute('role', 'group')
    shelf.setAttribute('aria-label', 'Open a destination by its stamp')
    for (const [n, page] of pages.entries()) {
      const pick = document.createElement('button')
      pick.type = 'button'
      pick.title = page.place
      pick.setAttribute('aria-label', page.place)
      pick.innerHTML = mapStamp(page.stamp)
      pick.onclick = () => choose(n)
      shelf.append(pick)
      stamps.push(pick)
    }
  }
  // Native dialog semantics also support Escape, gamepad Back and touch.
  dialog.onkeydown = event => {
    event.stopPropagation()
    if (!stamps.length) return
    const n = event.key === 'Home' ? 0 : event.key === 'End' ? pages.length - 1
      : event.key === 'ArrowLeft' ? (selected + pages.length - 1) % pages.length
      : event.key === 'ArrowRight' ? (selected + 1) % pages.length : undefined
    if (n === undefined) return
    event.preventDefault()
    choose(n)
    stamps[n].focus({ preventScroll: true })
  }
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.onclose = () => {
    dialog.remove()
    if (!opener.isConnected) return
    opener.focus({ preventScroll: true })
    if (panel) panel.scrollTop = top
  }
  document.body.append(dialog)
  choose(pages.length - 1)
  dialog.showModal()
}

export function albumLink(state: ProgressionState) {
  const pages = travelPages(state)
  if (!pages.length) return
  const link = document.createElement('button')
  link.type = 'button'
  link.className = 'folio-link'
  link.dataset.campAction = 'home-album'
  link.setAttribute('aria-haspopup', 'dialog')
  link.innerHTML = book + '<b>Travel album</b><span>' + pages.length + ' / ' + collectionSize(pages) +
    '</span><i aria-hidden="true">›</i>'
  link.onclick = () => openAlbum(link, pages)
  return link
}
