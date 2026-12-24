// Adapted from the owner's Godot tt_games_ident. All times are in milliseconds.
//
// The studio's name is on screen from the first moment, straight out of index.html. The game itself is fetched and
// built behind it, so the logo costs nobody a second: the menu opens when both are done.

/** How long the logo plays, how long it takes to leave, and how long it waits for its own picture. */
export const PLAYS = 5100
export const LEAVES = 700
const PICTURE = 1800
/** After this long without a game to show, it says that it is loading. */
const SAYS = 900

type Host = { panel: HTMLElement; menu: HTMLElement }
let host: Host | undefined
let played = false
let built = false
let hurried = false
let left = false
const clips: HTMLAudioElement[] = []
const timers: number[] = []
const later = (ms: number, work: () => void) => timers.push(window.setTimeout(work, ms))

/** Sound is on unless she turned it off. The settings themselves arrive with the game. */
function wantsSound() {
  try {
    const kept = JSON.parse(localStorage.getItem('noll.settings') ?? 'null') as { sound?: unknown } | null
    return kept?.sound !== false
  } catch {
    return true
  }
}

function sing(key: string, volume: number) {
  const data = (window as Window & { nollAudio?: Record<string, string> }).nollAudio
  const clip = new Audio(data?.[key] ?? './audio/' + key + '.mp3')
  clip.volume = volume
  clips.push(clip)
  void clip.play().catch(() => {}) // A first visit may require user activation.
}

/**
 * Let the logo fall once its picture is here. The promise is kept as soon as it moves: building the game holds the
 * page still for a moment, and what has begun by then goes on without it.
 */
export function playIdent(panel: HTMLElement, menu: HTMLElement) {
  host = { panel, menu }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let resolve = () => {}
  const promise = new Promise<void>((done) => (resolve = done))
  let begun = false
  const begin = () => {
    if (begun || left) return
    begun = true
    panel.classList.add('on')
    // Two pictures later the animation is in the hands of the compositor.
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    // A page in the background gets no pictures.
    later(120, resolve)
    if (!reduced && !hurried && wantsSound()) {
      sing('tt-studio_ident', 0.49)
      for (let i = 0; i < 3; i++)
        later(2100 + 730 * i, () => sing('tt-paint_drop_0' + ((i % 2) + 1), i % 2 ? 0.41 : 0.72))
    }
    later(reduced ? 850 : PLAYS, () => {
      played = true
      settle()
    })
  }
  const art = /url\("?(.*?)"?\)/.exec(getComputedStyle(panel.firstElementChild!).backgroundImage)?.[1]
  if (art) {
    const picture = new Image()
    picture.src = art
    void picture.decode().then(begin, begin)
    later(PICTURE, begin)
  } else begin()
  panel.addEventListener('click', hurry)
  window.addEventListener('keydown', key, true)
  return promise
}

function key(e: KeyboardEvent) {
  if (!['Enter', 'Space', 'Escape'].includes(e.code) || e.target instanceof HTMLAnchorElement) return
  e.preventDefault()
  e.stopImmediatePropagation()
  hurry()
}

/** Skipped: the logo is over, but a menu that is not there yet cannot be opened. */
function hurry() {
  if (hurried || left) return
  hurried = played = true
  host?.panel.classList.add('skipped')
  clips.forEach((clip) => clip.pause())
  settle()
}

function settle() {
  if (!host || left || !played) return
  if (!built) {
    later(hurried ? 0 : SAYS, () => host?.panel.classList.toggle('waiting', !built))
    return
  }
  const { panel, menu } = host
  left = true
  panel.classList.remove('waiting')
  panel.classList.add('over')
  window.removeEventListener('keydown', key, true)
  const close = () => {
    timers.forEach(clearTimeout)
    clips.forEach((clip) => clip.pause())
    panel.remove()
  }
  menu.inert = false
  menu.removeAttribute('aria-busy')
  if (hurried || matchMedia('(prefers-reduced-motion: reduce)').matches) close()
  else window.setTimeout(close, LEAVES)
}

/** The game is built and the menu works. */
export function menuReady() {
  built = true
  settle()
}

/** There will be no menu: take the logo away so that the reason can be read. */
export function endIdent() {
  left = true
  timers.forEach(clearTimeout)
  clips.forEach((clip) => clip.pause())
  window.removeEventListener('keydown', key, true)
  host?.panel.remove()
}

/** The game could not be fetched. */
export function identFailed() {
  if (!host || left) return
  hurried = true
  timers.forEach(clearTimeout)
  clips.forEach((clip) => clip.pause())
  window.removeEventListener('keydown', key, true)
  const { panel } = host
  panel.className = 'studio-ident on skipped failed'
  panel.querySelector('p')!.textContent = 'The game could not be loaded.'
  const again = panel.querySelector('button')!
  again.textContent = 'Try again'
  again.onclick = () => location.reload()
}
