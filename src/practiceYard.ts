import * as T from 'three'
import type { Actors } from './actors.ts'
import type { CombatSim } from './combat.ts'
import { GuardPractice } from './guardPractice.ts'
import { isWeaver } from './weaverDamage.ts'
import { describeAttack, type LessonAttack } from './lessonAttack.ts'

import { TrainingFloor } from './trainingFloor.ts'

/** One camera, one WebGL context. The same actors return to the paused camp on exit. */
export class PracticeYard {
  readonly drill: GuardPractice
  private readonly field = new TrainingFloor()
  readonly scene = this.field.scene
  private readonly camera = new T.PerspectiveCamera(42, 1, 0.1, 45)
  private readonly panel = document.createElement('div')
  private readonly release: () => void
  private readonly original: HTMLElement[]
  private readonly actors: Actors
  private readonly button: HTMLButtonElement
  private readonly status: HTMLElement
  private readonly meter: HTMLElement
  private readonly score: HTMLElement
  private readonly exit: () => void
  private readonly play: (s: CombatSim) => void
  private readonly previous: HTMLElement | null
  private warm = false
  private loading = 0
  private spider?: 'loading' | 'failed'
  private readonly span: number
  constructor(host: HTMLElement, actors: Actors, move: LessonAttack, play: (s: CombatSim) => void, exit: () => void, mirror = false) {
    this.play = play
    this.exit = exit
    this.actors = actors
    this.drill = new GuardPractice(move, mirror)
    // A saved charge or claw lesson can be the first encounter after a reload.
    const foe = this.drill.sim.enemies.find(e => e.active)
    if (foe && isWeaver(foe)) {
      this.spider = 'loading'
      void actors.prepareWeavers().then(
        () => { this.spider = undefined },
        () => { this.spider = 'failed' },
      )
    }
    this.span = Math.max(2.5, -this.drill.sim.player.x + 1.25)
    const { name, tell } = describeAttack(move)
    this.panel.className = 'practice-yard'
    this.panel.innerHTML = `<header><small>TRAINING YARD &nbsp; ◆ &nbsp; NO COST OR REWARDS</small><strong></strong><span></span></header>
   <footer><div class="yard-line"><output aria-live="polite"></output><b></b></div>
   <div class="yard-time"><i></i><em></em></div>
   <nav><button type="button" class="secondary" aria-pressed="false">½ speed</button>
   <button type="button" class="primary">Begin</button><button type="button" class="secondary">Back</button></nav>
   <small>Tap once in the gold band · Space / A · ${mirror ? 'Mirror Counter' : 'Guard loaned for practice'}</small></footer>`
    this.panel.querySelector('strong')!.textContent = name
    this.panel.querySelector('header span')!.textContent = tell
    this.score = this.panel.querySelector('b')!
    this.status = this.panel.querySelector('output')!
    this.meter = this.panel.querySelector('i')!
    this.panel.querySelector('em')!.style.width = Math.min(100, (100 * this.drill.guardTicks) / this.drill.contact) + '%'
    const [speed, act, back] = this.panel.querySelectorAll('button')
    this.button = act!
    speed!.onclick = () => {
      this.drill.half = !this.drill.half
      speed!.setAttribute('aria-pressed', String(this.drill.half))
      this.button.focus()
    }
    back!.onclick = exit
    let guardTap = false
    this.button.onpointerdown = (event) => {
      guardTap = this.drill.state === 'playing'
      if (event.button === 0 && this.drill.state === 'playing') this.drill.guard()
    }
    this.button.onclick = (event) => {
      if (guardTap && event.detail > 0) return
      this.act()
    }
    this.previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    this.original = Array.from(host.children) as HTMLElement[]
    for (const node of this.original) node.inert = true
    host.append(this.panel)
    host.closest('#modal')?.classList.add('in-yard')
    this.release = actors.borrowStage(this.scene)
    this.button.focus()
    this.write()
  }
  private write() {
    const d = this.drill
    const phase = d.state === 'playing' ? 'Parry' : d.state === 'ready' ? 'Begin' : 'Try again'
    if (this.button.textContent !== phase) this.button.textContent = phase
    const text = d.state === 'ready' ? 'Read the attack' : d.timing
    if (this.status.textContent !== text) this.status.textContent = text
    const score = d.successes + ' / ' + d.attempts
    if (this.score.textContent !== score) this.score.textContent = score
    this.meter.style.transform = 'scaleX(' + d.fraction + ')'
    this.panel.dataset.result = d.result ?? ''
  }
  act() {
    if (!this.warm) return
    if (this.drill.state === 'playing') {
      this.drill.guard()
      return
    }
    this.actors.clear()
    this.drill.start()
    this.write()
    this.button.focus()
  }
  key(event: KeyboardEvent) {
    if (event.code === 'Tab') {
      event.preventDefault()
      const buttons = Array.from(this.panel.querySelectorAll('button'))
      const i = buttons.findIndex((b) => b === document.activeElement)
      buttons[(i + (event.shiftKey ? 2 : 1)) % 3]?.focus()
    }
    if (event.code === 'Escape' || event.code === 'Space') {
      event.preventDefault()
      if (!event.repeat) event.code === 'Escape' ? this.exit() : this.act()
    }
  }
  draw(renderer: T.WebGLRenderer, aspect: number, dt: number) {
    const d = this.drill
    if (this.warm && d.state !== 'playing' && this.camera.aspect === aspect) return
    if (!this.warm) {
      const enemy = d.sim.enemies.find((e) => e.active)
      const breed = enemy?.breed ?? enemy?.guise
      if (enemy?.hunter) this.actors.hunter.prepare()
      else if (breed) this.actors.creatures.prepare(breed)
      if (this.spider || (enemy?.hunter ? !this.actors.hunter.ready : breed && !this.actors.creatures.ready(breed))) {
        this.loading += dt
        const text = this.spider === 'failed' ? 'Fighter unavailable · Go back and retry'
          : this.loading > 8 ? 'Waiting for the fighter · Check connection or go back' : 'Loading fighter…'
        if (this.status.textContent !== text) this.status.textContent = text
        this.panel.classList.add('loading')
        return
      }
      this.panel.classList.remove('loading')
      dt = 0
    }
    const delta = d.advance(dt, (s) => {
      this.actors.consume(s)
      if (s.events.length) this.play(s)
    })
    this.actors.sync(d.sim, delta)
    this.camera.aspect = aspect
    const distance = Math.max(8.15, (this.span * 2.65) / aspect)
    this.camera.position.set(0.13 * distance, 0.55 * distance + 0.87, 0.84 * distance)
    this.camera.lookAt(0, 1.22, 0)
    this.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate = true
    renderer.render(this.scene, this.camera)
    this.write()
    this.warm = true
  }
  dispose() {
    this.release()
    this.field.dispose()
    this.panel.closest('#modal')?.classList.remove('in-yard')
    this.panel.remove()
    for (const node of this.original) node.inert = false
    this.previous?.focus({ preventScroll: true })
  }
}
