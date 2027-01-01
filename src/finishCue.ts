import { MathUtils } from 'three'
import { beats } from './ringbreaker.ts'
import type { CombatSim } from './combat.ts'
import './ring.css'

const s = MathUtils.smoothstep

/** One timed action at a time, whether Liv is fighting a Warden or a Chalk Maw. */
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
    // The other thumb may still own the stick. Count the down edge only,
    // never the delayed click on release during the next prompt.
    this.key.onpointerdown = (event) => {
      if (this.key.hidden || event.button !== 0 || (!event.isPrimary && event.pointerType !== 'touch')) return
      this.pressed = true
    }
    this.key.onclick = (event) => {
      if (!this.key.hidden && (!event.detail || !window.PointerEvent)) this.pressed = true
    }
    this.titleCard.id = 'ring-title'
    this.titleCard.innerHTML = '<small>Keeper of the circle</small>Ringbreaker'
    document.body.append(this.key, this.titleCard)
  }
  // F and R3 already come from a key/button edge. Treat them like a touch,
  // but never bank an attack during a cut for a prompt that is still hidden.
  takePress(actionEdge = false) {
    const tap = this.pressed
    this.pressed = false
    return !this.key.hidden && (tap || actionEdge)
  }
  sync(sim: CombatSim | undefined, live: boolean, pad: boolean) {
    const d = sim?.guardian
    const show = !!sim && !!d && sim.phase === 1
    const cinematic = show && d.cinematic && live
    const finale = sim?.finale
    const grip = sim?.burrow.grip
    const maw = live && grip?.active && !cinematic && !finale ? grip : undefined
    document.body.classList.toggle('last-strike', cinematic || (!!finale && live) || !!maw)
    document.body.classList.toggle('ring-fight', show && !!d.foe && !d.cinematic && live)
    const banner = cinematic && d.mode === 'rise' && d.age >= 127
    if (this.titleCard.hidden === banner) this.titleCard.hidden = !banner
    if (banner) this.titleCard.style.opacity = String(s(d.age, 127, 153) * (1 - s(d.age, 224, 246)))
    const prompt = finale ?? (cinematic ? d : undefined)
    if (maw?.waiting) {
      const shoot = maw.phase === 'aim'
      this.present(
        shoot ? 'Shoot the maw' : 'Tear it off',
        shoot ? '02 / 02' : '01 / 02',
        maw.remaining,
        pad,
        shoot ? 'shot' : 'grip',
      )
    } else if (live && prompt?.waiting) {
      const name = finale ? finale.title : beats[prompt.phase].title
      const step = finale ? (finale.phase ? '02 / 02' : '01 / 02') : '0' + (prompt.phase + 1) + ' / 04'
      const mark = finale
        ? finale.phase === 0 ? 'move' : finale.finisher.weapon === 'katana' ? 'edge' : 'fire'
        : prompt.phase === 3 ? 'fire' : prompt.phase === 2 ? 'edge' : prompt.phase === 1 ? 'break' : 'move'
      if (this.key.dataset.mark !== mark) this.key.dataset.mark = mark
      this.present(name, prompt.retrying ? 'RETRY  ·  ' + step : step, prompt.remaining, pad)
    } else {
      if (!this.key.hidden) this.key.hidden = true
      this.pressed = false
    }
  }
  private present(name: string, phase: string, remaining: number, pad: boolean, maw?: 'grip' | 'shot') {
    if (this.key.hidden) this.key.hidden = false
    if (this.key.dataset.maw !== maw) {
      if (maw) {
        this.key.dataset.maw = maw
        delete this.key.dataset.mark
      }
      else delete this.key.dataset.maw
      this.pressed = false
    }
    const label = pad ? 'R3' : this.coarse.matches ? 'TAP' : 'F'
    if (this.title.textContent !== name || this.title.dataset.phase !== phase || this.control.textContent !== label)
      this.key.ariaLabel = label + ' · ' + name + ' · ' + phase
    if (this.title.textContent !== name) this.title.textContent = name
    if (this.title.dataset.phase !== phase) this.title.dataset.phase = phase
    if (this.control.textContent !== label) this.control.textContent = label
    const degrees = Math.round(remaining * 360)
    if (degrees !== this.degrees) {
      this.degrees = degrees
      this.control.style.setProperty('--time', degrees + 'deg')
    }
    this.key.classList.toggle('urgent', remaining < 0.28)
  }
}
