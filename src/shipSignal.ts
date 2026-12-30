// Nine's call is the continuous SOS prosign. The reply is the rhythm
// the player learned at the last landing, three taps and two from shore.
export type ShipKey = 'short' | 'long' | 'deck' | 'shore'
export const distress = ['short','short','short','long','long','long','short','short','short'] as const
export const allClear = ['deck','deck','deck','shore','shore'] as const
export const keySeconds = { short: .094, long: .282, deck: .11, shore: .27 } as const

/** Milliseconds to the following contact. A gap separates ship from shore. */
export function keyInterval(key: ShipKey, next?: ShipKey) {
  if (key === 'deck') return next === 'shore' ? 630 : 260
  if (key === 'shore') return 460
  return Math.round((keySeconds[key] + keySeconds.short) * 1000)
}

/** A receiver on the kitchen table. Each segment stays lit until the
 * message ends so the whole pattern is readable even without sound. */
export function receiverKey(answer: boolean) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'lh-receiver'
  button.dataset.receiver = answer ? 'reply' : 'call'
  button.dataset.campAction = answer ? 'receiver-reply' : 'receiver-call'
  button.setAttribute('aria-pressed', 'false')
  button.setAttribute('aria-label', answer
    ? 'Play or stop the all-clear. Three taps, two back.'
    : 'Play or stop the distress signal. Three short, three long, three short.')
  const symbols = answer ? allClear : distress
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 42 42" fill="none">' +
    '<circle cx="21" cy="21" r="20" fill="#16292a" stroke="#997548"/>' +
    '<path d="M3 20A18 18 0 0 1 36 11M29 36A17 17 0 0 1 7 30" stroke="#ffe2a1" stroke-width="2"/>' +
    '<path d="M6 22A15 15 0 0 1 36 20M7 25l4-1m0-14 3 4m7-8v5m10 0-3 3m8 7-5-1" stroke="#95805a"/>' +
    '<circle cx="21" cy="21" r="12" fill="#091216" stroke="#ce9d5a"/>' +
    '<path class="play" fill="#ffda96" d="M18 15v12l9-6Z"/>' +
    '<path class="stop" fill="#f3ce8f" d="M16 16h10v10H16z"/></svg>' +
    '<span>' + (answer ? 'Play the reply' : 'Play SOS') + '</span>' +
    '<span class="lh-receiver-code" aria-hidden="true">' +
    symbols.map(key => '<i class="' + key + '"></i>').join('') + '</span>'
  return button
}

type ReceiverState = { stop: () => void }
const playing = new WeakMap<HTMLButtonElement, ReceiverState>()

/** Only schedule the next knock. Closing the Cabin or hiding the tab must
 * never leave a queue of sounds to play over another scene. */
export function toggleReceiver(button: HTMLButtonElement, send: (key: ShipKey, seconds: number) => void) {
  const active = playing.get(button)
  if (active) return active.stop()
  const symbols = button.dataset.receiver === 'reply' ? allClear : distress
  const bulbs = button.querySelectorAll('i')
  const label = button.querySelector('span')
  if (!label || bulbs.length !== symbols.length) return
  const caption = label.textContent
  let index = 0, timer: ReturnType<typeof setTimeout>
  const stop = () => {
    clearTimeout(timer)
    playing.delete(button)
    document.removeEventListener('visibilitychange', stop)
    label.textContent = caption
    button.setAttribute('aria-pressed', 'false')
    for (const bulb of bulbs) bulb.classList.remove('lit')
  }
  const step = () => {
    if (index >= symbols.length || document.hidden || !button.isConnected ||
        button.closest('[hidden],[inert]')) return stop()
    const key = symbols[index]
    bulbs[index++].classList.add('lit')
    timer = setTimeout(step, index === symbols.length ? 650 : keyInterval(key, symbols[index]))
    send(key, keySeconds[key])
  }
  playing.set(button, {stop})
  document.addEventListener('visibilitychange', stop, {once:true})
  button.setAttribute('aria-pressed','true')
  label.textContent = 'Stop'
  step()
}
