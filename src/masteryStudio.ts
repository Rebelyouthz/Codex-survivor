import * as T from 'three'
import type { Actors } from './actors.ts'
import type { GameSound } from './sound.ts'
import type { WeaponId } from './combat.ts'
import { echoes, schools, type Disciplines } from './discipline.ts'
import { MasteryDrill, drillPlan, endTick, type Specimen, type Trigger } from './masteryDrill.ts'
import { fusionNames } from './pathAtlas.ts'
import { TrainingFloor } from './trainingFloor.ts'
import { TargetRack } from './targetRack.ts'
import './masteryStudio.css'

const modes = { stock: 'Base', techniques: 'Trained', pair: 'Paired' }
const score = (d: number) => (Math.round(d * 10) / 10).toLocaleString('en-US', {maximumFractionDigits: 1})
const write = (target: HTMLElement, text: string) => {
  if (target.textContent !== text) target.textContent = text
}

/** One camera, the existing renderer and a temporary, unsaved CombatSim. */
export class MasteryStudio {
  private readonly origin: HTMLButtonElement
  private readonly pegs: HTMLElement[] = []
  private readonly plate = new T.Vector3()
  private readonly refresh = () => { this.reframe = true }
  private readonly arm: WeaponId
  private readonly book: Disciplines
  private readonly actors: Actors
  private readonly audio: GameSound
  private readonly box = document.createElement('dialog')
  private readonly floor = new TrainingFloor()
  private readonly rack = new TargetRack(this.floor.scene)
  private readonly camera = new T.PerspectiveCamera(39,1,.1,65)
  private readonly detach: () => void
  private readonly fit: ResizeObserver
  private readonly field: HTMLElement
  private readonly sum: HTMLElement
  private readonly count: HTMLElement
  private readonly meter: HTMLElement
  private readonly detail: HTMLElement
  private readonly step: HTMLElement
  private readonly distance: HTMLButtonElement
  private readonly speed: HTMLButtonElement
  private readonly choices: HTMLButtonElement[] = []
  private readonly shots: HTMLButtonElement[] = []
  private trial: MasteryDrill
  private far = false
  private slow = false
  private warm = false
  private reframe = true
  private aspect = -1
  private final = false
  private lastSound = -10
  private readonly totals: Partial<Record<Specimen, number>> = {}

  constructor(origin: HTMLButtonElement, arm: WeaponId, book: Disciplines, partnerOpen: boolean, specialOpen: boolean,
    actors: Actors, audio: GameSound, exit: () => void) {
    this.origin = origin
    this.arm = arm
    this.book = book
    this.audio = audio
    this.actors = actors
    const plan = drillPlan(arm, book, false)
    const menu = plan.modes.filter(mode => mode !== 'pair' || partnerOpen)
    this.trial = new MasteryDrill(arm, book, false, menu.at(-1)!, 'burst')
    const box = this.box
    box.className = 'mr-studio'
    box.setAttribute('aria-labelledby','mr-weapon')
    box.innerHTML = `<header>
      <div><small>FORGE &nbsp; ◆ &nbsp; TRAINING POSTS</small>
      <h2 id="mr-weapon"></h2></div>
      <button type="button" class="mr-exit">Back</button>
    </header>
    <div class="mr-field" aria-hidden="true"></div>
    <section>
      <div class="mr-reading">
        <span><small>Damage</small><strong></strong></span>
        <span><small>Hits</small><b></b></span>
        <div><em></em><p></p></div>
      </div>
      <div class="mr-time" aria-hidden="true"><i></i></div>
      <div class="mr-compare" role="group" aria-label="Compare at the same rank"></div>
      <div class="mr-controls">
        <button type="button" class="mr-distance"></button>
        <button type="button" class="mr-speed" aria-pressed="false">Slow</button>
      </div>
      <p class="mr-hint">No auto casts, gear, cost or rewards</p>
      <span class="mr-result" role="status"></span>
    </section>`
    const el = (sel: string) => box.querySelector<HTMLElement>(sel)!
    el('h2').textContent = fusionNames[arm] + ' · R' + plan.rank
    this.field = el('.mr-field')
    for (const _ of this.trial.posts) {
      const pip = document.createElement('span')
      pip.className = 'mr-mark'
      pip.hidden = true
      box.append(pip)
      this.pegs.push(pip)
    }
    this.sum = el('.mr-reading strong')
    this.count = el('.mr-reading b')
    this.detail = el('.mr-reading p')
    this.step = el('em')
    this.meter = el('.mr-time i')
    this.distance = box.querySelector<HTMLButtonElement>('.mr-distance')!
    this.speed = box.querySelector<HTMLButtonElement>('.mr-speed')!
    const controls = el('.mr-controls')
    for (const trigger of ['burst','special'] as const) {
      if (trigger === 'special' && !specialOpen) continue
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.trigger = trigger
      btn.textContent = trigger === 'special' ? 'Special II' : arm === 'katana' ? 'Slice' : 'Fire'
      btn.onclick = () => this.start(this.trial.mode, trigger)
      this.shots.push(btn)
      controls.insertBefore(btn, this.distance)
    }
    const group = el('.mr-compare')
    group.hidden = menu.length < 2
    for (const mode of menu) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.mode = mode
      btn.onclick = () => this.start(mode, this.trial.trigger)
      this.choices.push(btn)
      group.append(btn)
    }
    this.distance.onclick = () => {
      this.far = !this.far
      this.start(this.trial.mode, this.trial.trigger)
    }
    this.speed.onclick = () => {
      this.slow = !this.slow
      this.speed.setAttribute('aria-pressed',String(this.slow))
      if (this.trial.done) this.start(this.trial.mode, this.trial.trigger)
    }
    el('.mr-exit').onclick = exit
    box.oncancel = (e) => { e.preventDefault(); exit() }
    box.onclose = exit
    box.onkeydown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) exit() }
      else if (e.key === ' ' && e.target === box) { e.preventDefault(); if (!e.repeat) this.shots[0].click() }
    }
    this.fit = new ResizeObserver(this.refresh)
    this.fit.observe(this.field)
    document.addEventListener('visibilitychange', this.refresh)
    document.body.append(box)
    box.showModal()
    this.detach = actors.borrowStage(this.floor.scene)
    this.prime()
    this.shots[0].focus({preventScroll:true})
  }

  private start(mode: Specimen, trigger: Trigger) {
    const next = new MasteryDrill(this.arm, this.book, this.far, mode, trigger)
    // Only keep comparisons on the same line, with identical ammunition and charge.
    if (trigger !== this.trial.trigger || next.metres !== this.trial.metres)
      for (const key of this.choices) delete this.totals[key.dataset.mode as Specimen]
    this.trial = next
    this.actors.clear()
    this.prime()
  }
  private prime() {
    this.lastSound = -10
    this.reframe = true
    this.warm = this.final = false
    const d = this.trial
    for (const peg of this.pegs) peg.hidden = true
    this.rack.reset(d)
    for (const btn of this.shots) btn.setAttribute('aria-pressed',String(btn.dataset.trigger === d.trigger))
    this.distance.textContent = d.metres + ' m'
    this.distance.setAttribute('aria-label',(this.far ? 'Move closer' : 'Move further away') + ' · now ' + d.metres + ' metres')
    this.box.querySelector('.mr-result')!.textContent = ''
    this.update()
    this.scores()
  }
  private scores() {
    for (const button of this.choices) {
      const mode = button.dataset.mode as Specimen
      const amount = this.totals[mode]
      button.textContent = modes[mode] + (amount === undefined ? '' : ' · ' + score(amount))
      button.setAttribute('aria-pressed',String(mode === this.trial.mode))
    }
  }
  private update() {
    const d = this.trial
    const family = schools[this.arm]
    const paired = d.mode === 'pair'
    write(this.sum, score(d.total))
    write(this.count, String(d.hits))
    write(this.step, d.fusion > 0 ? family.name : d.evolution > 0 ? echoes[family.effect].title :
      paired ? 'Synergy · +6%' : d.mode === 'stock' ? 'Base weapon' : 'Learned techniques')
    const reply = echoes[family.effect].title + ' → ' + echoes[family.union].title + ' · 0.2 s'
    write(this.detail, d.done && !d.hits ? 'Miss · try the closer line' :
      d.fusion > 0 ? reply : paired ? fusionNames[family.partner] + ' · R' + (d.rank === 8 ? 8 : 1) :
      d.trigger === 'special' ? 'Special · Tier II' : d.sim.currentWeapon === 'katana' ? 'Standing cut' :
        d.sim.player.magazine + ' loaded · ' + d.sim.player.reserve + ' reserve')
    this.meter.style.transform = 'scaleX(' + d.sim.tick/endTick + ')'
    if (d.done && !this.final) {
      this.final = true
      this.totals[d.mode] = d.total
      this.scores()
      this.box.querySelector('.mr-result')!.textContent =
        modes[d.mode] + ', ' + score(d.total) + ' damage in ' + d.hits + ' hits. ' + this.step.textContent
    }
  }
  private position(aspect: number) {
    // Re-centre the camera between the controls. The view offset changes only
    // on rotation, a range change or a real resize, never on a shot.
    const host = this.box.getBoundingClientRect()
    const area = this.field.getBoundingClientRect()
    const w=host.width, h=host.height
    if (!area.width || !area.height) return
    const x = area.x - host.x + area.width/2, y = area.y - host.y + area.height/2
    const tan = Math.tan(this.camera.fov*Math.PI/360)
    const length = this.trial.metres
    const portrait = area.width < 1.27 * area.height
    const width = portrait ? (.406*length + 3.92) : (.67*length + 3.57)
    const height = 3.69 + length * (portrait ? .62 : .48)
    const distance = Math.max(width*h/area.width,height*h/area.height)/(2*tan)
    const off = portrait ? .75 : .65
    const forward = portrait ? .74 : .653
    const up = portrait ? .565 : .484
    this.camera.position.set(off-distance*forward, .9+distance*up, distance*Math.sqrt(1-forward**2-up**2))
    this.camera.lookAt(off,.9,0)
    // Keep the entire firing line clear even when a tall phone puts the camera far back.
    const fog = this.floor.scene.fog as T.FogExp2
    fog.density = Math.min(.035, .24/distance)
    this.camera.setViewOffset(w,h,w/2-x,h/2-y,w,h)
    this.camera.updateProjectionMatrix()
    this.reframe = false
    this.aspect = aspect
  }
  // Once a run settles, place the split above the brass plates. These values
  // include area effects, so a single echo can register on several posts.
  private tally() {
    const rect = this.box.getBoundingClientRect()
    const area = this.field.getBoundingClientRect()
    const left = area.left - rect.left, right = area.right - rect.left
    const top = area.top - rect.top
    const points = this.pegs.map((peg, i) => {
      const p = this.trial.posts[i]
      this.plate.set(p.x,2.01,p.y).project(this.camera)
      peg.textContent = p.damage ? score(p.damage) : '–'
      peg.setAttribute('aria-label','Target '+(i+1)+', '+score(p.damage)+' damage')
      peg.classList.toggle('miss', !p.damage)
      peg.hidden = false
      return {
        peg, x: (1 + this.plate.x)*rect.width/2,
        y: Math.max(top + 26, (1 - this.plate.y)*rect.height/2),
        half: 0,
      }
    })
    for (const point of points) {
      point.half = point.peg.offsetWidth/2 + 2
      point.x = Math.min(right - point.half, Math.max(left + point.half, point.x))
    }
    // Leave the central number over the lead target. Spread the two flank
    // labels outwards only if their ink collides at the current phone scale.
    const [main, back, front] = points
    if (main.y - back.y < 27) back.x = Math.max(left + back.half, Math.min(back.x, main.x - main.half - back.half))
    if (Math.abs(main.y - front.y) < 27) front.x = Math.min(right - front.half, Math.max(front.x, main.x + main.half + front.half))
    for (const { peg,x,y } of points) {
      peg.style.left = x+'px'
      peg.style.top = y+'px'
    }
  }
  get atRest() { return this.warm && this.trial.done && !this.reframe }
  draw(renderer: T.WebGLRenderer, aspect: number, dt: number) {
    const changed = this.reframe || aspect !== this.aspect
    if (this.atRest && !changed) return
    if (changed) this.position(aspect)
    const d = this.trial
    const delta = d.advance(this.warm ? dt : 0, this.slow, sample => {
      this.actors.consume(sample.sim)
      if (sample.sim.events.length) this.audio.play(sample.sim.events)
      if (sample.impact && sample.sim.tick >= this.lastSound+5) {
        this.audio.impact('wood')
        this.lastSound = sample.sim.tick
      }
      this.rack.advance(sample)
    })
    if (!changed && !delta && this.warm && d.sim.tick > 0 && !d.done) return
    this.rack.pose(d)
    this.actors.sync(d.sim, delta)
    renderer.shadowMap.needsUpdate = true
    renderer.render(this.floor.scene,this.camera)
    this.update()
    if (d.done) this.tally()
    this.warm = true
  }
  dispose() {
    document.removeEventListener('visibilitychange', this.refresh)
    this.fit.disconnect()
    this.detach()
    this.rack.dispose()
    this.floor.dispose()
    this.box.onclose = null
    this.box.close()
    this.box.remove()
    this.origin.focus({ preventScroll:true })
  }
}
