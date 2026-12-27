import { MathUtils } from 'three'
import { beats } from './ringbreaker.ts'
import type { CombatSim } from './combat.ts'
import './ring.css'

const s = MathUtils.smoothstep

/** The same input works for every Warden, even if Salisbury was never loaded. */
export class FinishCue {
  private key = document.createElement('button')
  private control = document.createElement('b')
  private title = document.createElement('span')
  private titleCard = document.createElement('div')
  private pressed = false
  private coarse = matchMedia('(pointer:coarse)')
  private degrees = -1
  constructor() {
    this.key.id = 'finishing-blow'
    this.key.type = 'button'
    this.key.hidden = this.titleCard.hidden = true
    this.key.append(this.control, this.title)
    // Take the down edge in the live window even if the finger lifts later.
    this.key.onpointerdown = (event) => {
      if (!this.key.hidden && event.isPrimary && event.button === 0) this.pressed = true
    }
    this.key.onclick = (event) => {
      if (!this.key.hidden && (!event.detail || !window.PointerEvent)) this.pressed = true
    }
    this.titleCard.id = 'ring-title'
    this.titleCard.innerHTML = '<small>Keeper of the circle</small>Ringbreaker'
    document.body.append(this.key, this.titleCard)
  }
  takePress() {
    const tap = this.pressed
    this.pressed = false
    return tap
  }
  sync(sim: CombatSim | undefined, live: boolean, pad: boolean) {
    const d = sim?.guardian
    const show = !!sim && !!d && sim.phase === 1
    const cinematic = show && d.cinematic && live
    const finale = sim?.finale
    document.body.classList.toggle('last-strike', cinematic || (!!finale && live))
    document.body.classList.toggle('ring-fight', show && !!d.foe && !d.cinematic && live)
    const banner = cinematic && d.mode === 'rise' && d.age >= 127
    if (this.titleCard.hidden === banner) this.titleCard.hidden = !banner
    if (banner) this.titleCard.style.opacity = String(s(d.age, 127, 153) * (1 - s(d.age, 224, 246)))
    const prompt = finale ?? d
    const visible = (cinematic || (!!finale && live)) && !!prompt?.waiting
    if (this.key.hidden === visible) this.key.hidden = !visible
    if (visible && prompt) {
      const label = pad ? 'R3' : this.coarse.matches ? 'TAP' : 'F'
      const name = finale ? finale.title : beats[prompt.phase].title
      if (this.title.textContent !== name) this.title.textContent = name
      const step = finale ? (finale.phase ? '02 / 02' : '01 / 02') : '0' + (prompt.phase + 1) + ' / 04'
      const phase = prompt.misses ? 'RETRY  ·  ' + step : step
      if (this.title.dataset.phase !== phase) this.title.dataset.phase = phase
      if (this.control.textContent !== label) this.control.textContent = label
      const degrees = Math.round(prompt.remaining * 360)
      if (degrees !== this.degrees) {
        this.degrees = degrees
        this.control.style.setProperty('--time', degrees + 'deg')
      }
      this.key.classList.toggle('urgent', prompt.remaining < 0.28)
    } else this.pressed = false
  }
}
