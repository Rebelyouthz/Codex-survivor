// The narrator speaks a guiding line once per profile, and every spoken line
// gets a live caption: words light up as they are said, then the bubble fades.
// Lines the player asks for (a Listen button) always play.
import type { GameSound } from './sound.ts'
import { audioClips } from './audioIndex.ts'
import { voiceAsset, type Speaker } from './voiceLines.ts'

const HEARD = 'noll.heard'
const recordings = new Set(audioClips)
/** Words per second when the line has no voice to time it (sound off, or no recording). */
const READING = 2.6
const HOLD = 1.4

export class Narrator {
  enabled = true
  private readonly heard: Set<string>
  private readonly bubble: HTMLElement
  private readonly who: HTMLElement
  private readonly said: HTMLElement
  private readonly unsaid: HTMLElement
  private line = ''
  private started = 0
  private duration = 0
  private frame = 0
  private hideTimer = 0
  private request = 0
  private ticks = 0
  private readonly range = typeof document !== 'undefined' ? document.createRange() : undefined
  private spaced?: HTMLElement
  private anchor?: () => HTMLElement | null

  private readonly audio: GameSound

  constructor(audio: GameSound, host: HTMLElement) {
    this.audio = audio
    this.heard = new Set(read())
    this.bubble = document.createElement('div')
    this.bubble.id = 'caption'
    this.bubble.className = 'caption'
    this.bubble.hidden = true
    this.bubble.setAttribute('role', 'status')
    this.bubble.setAttribute('aria-live', 'polite')
    this.who = document.createElement('span')
    this.who.className = 'caption-who'
    const line = document.createElement('p')
    line.className = 'caption-line'
    this.said = document.createElement('span')
    this.said.className = 'said'
    this.unsaid = document.createElement('span')
    this.unsaid.className = 'unsaid'
    line.append(this.said, this.unsaid)
    this.bubble.append(this.who, line)
    host.append(this.bubble)
    audio.onVoiceStop = () => this.hide()
    // A hidden caption must never reserve space in a newly opened menu.
    addEventListener('resize', () => {
      if (this.bubble.classList.contains('shown')) this.place()
    })
  }

  /**
   * Speak a guiding line only the first time this profile meets it. Leave the
   * caption off when the same words are already on screen.
   */
  once(line: string, speaker: Speaker = 'Narrator', caption = true) {
    if (speaker === 'Narrator' && !this.enabled) return false
    const asset = voiceAsset(speaker, line)
    const recorded = recordings.has(asset)
    // A written cue must never consume the first playback of a future take.
    const key = recorded ? asset : 'caption/' + asset
    if (this.heard.has(key) || !line.trim()) return false
    if (!recorded && !caption) return false
    this.say(line, speaker, caption, (seconds) => {
      if (recorded && seconds <= 0) return
      this.heard.add(key)
      write(this.heard)
    })
    return true
  }

  /** Speak a line now, whether or not it was heard before. */
  say(line: string, speaker: Speaker = 'Narrator', caption = true, started?: (seconds: number) => void) {
    if (speaker === 'Narrator' && !this.enabled) return
    if (!caption) {
      this.hide()
      this.audio.voice(speaker, line, started)
      return
    }
    const request = ++this.request
    this.line = line
    this.who.textContent = speaker === 'Narrator' ? 'Narrator' : speaker
    this.duration = 0
    this.render(0)
    this.show()
    const begin = (seconds: number) => {
      if (request !== this.request) return
      started?.(seconds)
      this.started = performance.now()
      this.duration = seconds > 0 ? seconds : Math.max(2.2, words(line) / READING)
      this.tick()
    }
    // A caption with no take is text only. Never let a device TTS engine
    // read Liv's story or change the voice in the middle of a tutorial.
    if (!recordings.has(voiceAsset(speaker, line))) begin(0)
    else this.audio.voice(speaker, line, begin)
  }

  /** Where the bubble sits: beside this element when it has room, else above the HUD. */
  follow(anchor?: () => HTMLElement | null) {
    this.anchor = anchor
    if (!this.bubble.hidden) this.place()
  }

  /** Forget which lines were heard, for a fresh profile. */
  reset() {
    this.heard.clear()
    write(this.heard)
  }

  hide() {
    this.request++
    cancelAnimationFrame(this.frame)
    clearTimeout(this.hideTimer)
    if (this.bubble.hidden) return
    this.bubble.classList.remove('shown')
    this.unspace()
    this.hideTimer = window.setTimeout(() => (this.bubble.hidden = true), 260)
  }

  private show() {
    cancelAnimationFrame(this.frame)
    clearTimeout(this.hideTimer)
    this.bubble.hidden = false
    this.place()
    // The panel may still be filling in this frame; settle the spot before fading in.
    const request = this.request
    requestAnimationFrame(() => {
      if (request !== this.request) return
      this.place()
      this.bubble.classList.add('shown')
    })
  }

  private tick = () => {
    const elapsed = (performance.now() - this.started) / 1000
    const progress = reducedMotion() ? 1 : Math.min(1, elapsed / Math.max(0.1, this.duration))
    this.render(progress)
    if (++this.ticks % 20 === 0) this.place()
    if (elapsed < this.duration + HOLD) this.frame = requestAnimationFrame(this.tick)
    else this.hide()
  }

  private render(progress: number) {
    // Reveal whole words so the line never splits mid-word.
    const target = Math.round(this.line.length * progress)
    let cut = progress >= 1 ? this.line.length : this.line.lastIndexOf(' ', target)
    if (cut < 0) cut = 0
    // Once per word, not once per frame.
    const now = this.line.slice(0, cut)
    if (this.said.textContent !== now || this.unsaid.textContent!.length !== this.line.length - cut) {
      this.said.textContent = now
      this.unsaid.textContent = this.line.slice(cut)
    }
    const speaking = progress > 0 && progress < 1
    if (this.bubble.classList.contains('speaking') !== speaking) this.bubble.classList.toggle('speaking', speaking)
  }

  /** Give back the room opened under a heading for a docked caption. */
  private unspace() {
    if (!this.spaced) return
    this.spaced.style.marginBottom = ''
    this.spaced = undefined
  }

  /** On touch screens the caption keeps off the sticks, the buttons and Liv herself. */
  private clearThumbs() {
    if (typeof document === 'undefined') return
    let left = 0,
      right = innerWidth,
      found = false
    for (const control of document.querySelectorAll('.touch-controls :is(.touch-stick, .touch-actions button)')) {
      const box = control.getBoundingClientRect()
      if (!box.width) continue
      found = true
      if (box.left + box.width / 2 < innerWidth / 2) left = Math.max(left, box.right)
      else right = Math.min(right, box.left)
    }
    if (!found) return
    const style = this.bubble.style
    if (innerHeight > innerWidth) {
      // Upright: straight under the objective and the build.
      const readout = document.querySelector('.hud-readout')?.getBoundingClientRect()
      style.bottom = 'auto'
      style.top = (readout?.bottom ?? 100) + 8 + 'px'
      return
    }
    // Sideways: between the thumbs, on top of the life bar.
    const bars = document.querySelector('.hud-bottom')?.getBoundingClientRect()
    style.left = (left + right) / 2 + 'px'
    style.width = Math.min(540, right - left - 24) + 'px'
    style.bottom = innerHeight - (bars?.height ? bars.top : innerHeight - 60) + 8 + 'px'
  }

  private place() {
    const anchor = this.anchor?.()
    const style = this.bubble.style
    style.left = style.top = style.right = style.bottom = style.width = ''
    this.bubble.dataset.place = 'hud'
    if (this.spaced && this.spaced !== anchor) this.unspace()
    if (!anchor || anchor.closest('[hidden]')) return this.clearThumbs()
    const box = anchor.closest<HTMLElement>('.modal-content') ?? anchor
    const frame = box.getBoundingClientRect()
    // Measure the heading's words, not its block, which spans the whole panel.
    let textRight = anchor.getBoundingClientRect().right
    if (this.range) {
      this.range.selectNodeContents(anchor)
      textRight = this.range.getBoundingClientRect().right
    }
    const gap = 22
    const room = frame.right - textRight - gap * 2
    if (room >= 260) {
      // Beside the heading, inside the panel.
      this.bubble.dataset.place = 'beside'
      style.left = textRight + gap + 'px'
      style.width = Math.min(room, 600) + 'px'
      // Keep clear of whatever follows the heading, such as the cards.
      const next = anchor.nextElementSibling?.getBoundingClientRect().top ?? Infinity
      style.top = Math.max(8, Math.min(frame.top + 12, next - this.bubble.offsetHeight - 8)) + 'px'
      return
    }
    // Above the panel when the screen has room there (portrait phones).
    const height = this.bubble.offsetHeight || 84
    if (frame.top - height - 12 >= 8) {
      this.unspace()
      this.bubble.dataset.place = 'above'
      style.left = frame.left + 'px'
      style.width = frame.width + 'px'
      style.top = frame.top - height - 12 + 'px'
      return
    }
    // A panel that fills the screen: open a gap under the heading and dock the caption there,
    // so it never covers the choices below.
    this.bubble.dataset.place = 'docked'
    this.spaced = anchor
    anchor.style.marginBottom = height + 16 + 'px'
    const head = anchor.getBoundingClientRect()
    style.left = frame.left + 10 + 'px'
    style.width = frame.width - 20 + 'px'
    style.top = head.bottom + 6 + 'px'
  }
}

function words(line: string) {
  return line.split(/\s+/).filter(Boolean).length
}

function reducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

function read(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(HEARD) ?? '[]')
    return Array.isArray(value) ? value.filter((entry) => typeof entry === 'string') : []
  } catch {
    return []
  }
}

function write(heard: Set<string>) {
  try {
    localStorage.setItem(HEARD, JSON.stringify([...heard]))
  } catch {
    // Storage may be unavailable (private mode); the line then simply plays again next visit.
  }
}
