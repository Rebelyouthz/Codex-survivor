// Adapted from the owner's Godot tt_games_ident. All times are in seconds.
export function studioIdent(menu: HTMLElement, sound: boolean) {
  const panel = document.createElement('div')
  panel.className = 'studio-ident'
  panel.innerHTML =
    '<div role="img" aria-label="TimmieTooth Games"><i></i><i></i><i></i><i></i><i></i><i></i></div><button type="button">Skip intro ›</button>'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.body.append(panel)
  const clips: HTMLAudioElement[] = []
  const timers: number[] = []
  const play = (key: string, volume: number) => {
    const data = (window as Window & { nollAudio?: Record<string, string> }).nollAudio
    const clip = new Audio(data?.[key] ?? './audio/' + key + '.mp3')
    clip.volume = volume
    clips.push(clip)
    void clip.play().catch(() => {}) // A first visit may require user activation.
  }
  if (sound && !reduced) {
    play('tt-studio_ident', 0.49)
    for (let i = 0; i < 3; i++)
      timers.push(window.setTimeout(() => play('tt-paint_drop_0' + ((i % 2) + 1), i % 2 ? 0.41 : 0.72), 2100 + 730 * i))
  }
  function finish() {
    timers.forEach(clearTimeout)
    clips.forEach((c) => c.pause())
    window.removeEventListener('keydown', key, true)
    panel.remove()
    menu.inert = false
    menu.removeAttribute('aria-busy')
  }
  function key(e: KeyboardEvent) {
    if (!['Enter', 'Space', 'Escape'].includes(e.code)) return
    e.preventDefault()
    e.stopImmediatePropagation()
    finish()
  }
  panel.addEventListener('click', finish)
  window.addEventListener('keydown', key, true)
  timers.push(window.setTimeout(finish, reduced ? 850 : 5800))
}
