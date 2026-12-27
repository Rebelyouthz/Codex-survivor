import type { GameSound } from './sound.ts'

const key = 'noll.opening.meridian'
let consumed = false

/** Cue points in the finished 30 fps master. The map legend lives in the
 * margins on taller phones so the footage itself can fill the safe width. */
const landings = [
  [0, 'Meridian Camp'],
  [180, 'Stonehenge'],
  [288, 'Göbekli Tepe'],
  [393, 'Giza'],
] as const

/** Watching or skipping belongs to this device. It never writes a game save. */
function firstVisit() {
  if (consumed || matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return false
  try { return !localStorage.getItem(key) } catch { return true }
}

/** Start the decoder inside the original tap so WebKit can play inline with sound.
 * A failed load, cancellation and natural end all release the same menu lock. */
export function bindOpening(menu: HTMLElement, audio: GameSound) {
  const replay = menu.querySelector<HTMLButtonElement>('.watch-opening')!
  if (typeof HTMLDialogElement === 'undefined' || !('showModal' in HTMLDialogElement.prototype)) return
  replay.hidden = false
  let showing = false
  menu.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button') : null
    if (!button || button.disabled || menu.inert || showing) return
    const launch = button.dataset.action === 'start'
    if (button !== replay && !(launch && firstVisit())) return
    event.preventDefault()
    event.stopImmediatePropagation()
    const dialog = document.createElement('dialog')
    dialog.className = 'meridian-film'
    dialog.setAttribute('aria-label', 'TT Games presents Zero Point: Recalled')
    dialog.innerHTML = `
      <svg class="reel-route" viewBox="0 0 310 64" aria-hidden="true" fill="none" stroke="currentColor"
        stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
        <path stroke="#bfa47188" d="M56 32h42m36 0h42m36 0h42"/>
        <g transform="translate(38 32)">
          <path d="M-16 5 0-13 16 5M-12 1v9h24V1M-3 10V1h6v9M-14 14h28M7-5v-6h4v11"/>
        </g>
        <g transform="translate(116 32)">
          <path d="M-14-12h28v6h-28zM-11-6l-1 18h7l1-18M4-6l1 18h7L11-6M-16 13h32"/>
        </g>
        <g transform="translate(194 32)">
          <path d="M-14-10H1v5h-5v16h-5V-5h-5zM4-14h12v5h-3V9H8V-9H4zM-16 7Q0 21 16 7"/>
        </g>
        <g transform="translate(272 32)">
          <path d="M-17 10-3-12 12 10zM-3-12-6 10M5 0l6-8 7 15M-14 14h29"/>
        </g>
      </svg>
      <video playsinline disablepictureinpicture aria-label="TT Games presents Zero Point: Recalled"></video>
      <div class="reel-location" aria-hidden="true"></div>
      <span class="reel-status" role="status">Opening…</span>
      <div class="reel-controls">
        <button type="button" class="reel-audio" aria-label="Sound"></button>
        <span class="reel-time" aria-hidden="true"><i></i></span>
        <button type="button" class="reel-skip" autofocus>Skip <span aria-hidden="true">›</span></button>
      </div>`
    const film = dialog.querySelector('video')!
    const label = dialog.querySelector<HTMLElement>('.reel-status')!
    const mute = dialog.querySelector<HTMLButtonElement>('.reel-audio')!
    const skip = dialog.querySelector<HTMLButtonElement>('.reel-skip')!
    const bar = dialog.querySelector('i')!
    const sites = dialog.querySelectorAll('.reel-route g')
    const location = dialog.querySelector<HTMLElement>('.reel-location')!
    let scene = -1
    function markSite() {
      const frame = Math.floor(film.currentTime * 30)
      const next = landings.reduce<number>((current, [start], i) => frame >= start ? i : current, 0)
      if (next === scene) return
      sites[scene]?.classList.remove('here')
      scene = next
      sites[scene].classList.add('here')
      location.textContent = landings[scene][1]
    }
    markSite()
    const events = new AbortController()
    const opts = { signal: events.signal }
    let timer = 0
    let progress = 0
    let done = false
    const origin = button
    function finish(remember: boolean) {
      if (done) return
      done = consumed = true
      if (remember) {
        try { localStorage.setItem(key, '1') } catch { /* private browsing */ }
      }
      clearTimeout(timer)
      events.abort()
      film.pause()
      film.removeAttribute('src')
      film.load()
      if (dialog.open) dialog.close()
      dialog.remove()
      showing = menu.inert = false
      if (!document.hidden) audio.resume()
      origin.focus({ preventScroll: true })
      if (launch && !origin.disabled && origin.isConnected) origin.click()
    }

    function watch() {
      clearTimeout(timer)
      if (!document.hidden && !done) timer = window.setTimeout(() => finish(false), 6500)
    }
    function sound(muted: boolean) {
      film.muted = muted
      mute.setAttribute('aria-pressed', String(!muted))
      mute.textContent = muted ? 'Sound off' : 'Sound on'
    }
    function play() {
      watch()
      void film.play().catch(error => {
        if (done || document.hidden) return
        if (!film.muted && error.name === 'NotAllowedError') {
          sound(true)
          play()
        } else finish(false)
      })
    }
    film.addEventListener('error', () => finish(false), opts)
    film.addEventListener('ended', () => finish(true), opts)
    film.addEventListener('timeupdate', () => {
      if (film.currentTime <= progress) return
      progress = film.currentTime
      markSite()
      if (progress > 0) label.hidden = true
      if (film.duration) bar.style.transform = 'scaleX(' + progress / film.duration + ')'
      watch()
    }, opts)
    dialog.addEventListener('cancel', e => { e.preventDefault(); finish(true) }, opts)
    dialog.addEventListener('close', () => finish(true), opts)
    dialog.addEventListener('click', e => e.stopPropagation(), opts)
    dialog.addEventListener('keydown', e => e.stopPropagation(), opts)
    mute.onclick = () => sound(!film.muted)
    skip.onclick = () => finish(true)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(timer)
        film.pause()
      } else {
        // The game can also resume audio when a hidden tab becomes visible.
        queueMicrotask(() => { if (!done) audio.suspend() })
        play()
      }
    }, opts)

    document.body.append(dialog)
    showing = menu.inert = true
    try {
      dialog.showModal()
      sound(!audio.enabled)
      if (launch) audio.start()
      audio.suspend()
      film.src = './meridian-dawn.mp4'
      play()
    } catch { finish(false) }
  }, true)
}
