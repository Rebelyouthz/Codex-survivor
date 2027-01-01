// Enemy.flash counts down from .105 s. Keep the physical flinch independent
// so a long stagger or a burst doesn't hold the skin lit. No frame timers.
export function contactLight(remaining: number) {
  if (remaining <= .025) return 0
  const t = Math.min(1, (remaining - .025) * 12.5)
  return t * t
}

// The pose palette has four signed wound channels. Reuse state.x instead
// of fetching the contact position again. Channel zero means no local scar.
export function packContact(strength: number, channel: number) {
  return strength <= 0 ? 0 : channel + 1 + Math.min(.5, strength)
}
