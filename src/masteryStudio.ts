import * as T from 'three'
import type { Actors } from './actors.ts'
import type { GameSound } from './sound.ts'
import type { CombatOptions, WeaponId } from './combat.ts'
import { echoes, schools, techniques, type Disciplines } from './discipline.ts'
import { MasteryDrill, drillPlan, stripWeapon, type Specimen, type Trigger } from './masteryDrill.ts'
import { labels, lessons, postProof, type Lesson } from './postProof.ts'
import { fusionNames } from './pathAtlas.ts'
import { swordBeats } from './swordChain.ts'
import { arrowName, isArchery } from './fieldWeapons.ts'
import { TrainingFloor } from './trainingFloor.ts'
import { TargetRack } from './targetRack.ts'
import './masteryStudio.css'

const modes = { stock: 'Base', techniques: 'Trained', pair: 'Paired' }
const score = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format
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
  private readonly grade: HTMLButtonElement
  private readonly fitting: HTMLButtonElement
  private readonly proof: HTMLButtonElement
  private readonly learned: Lesson[]
  private readonly kit?: CombatOptions
  private readonly plain?: CombatOptions
  private readonly preview: number
  private readonly measured = new Map<string,string>()
  private check?: ReturnType<typeof postProof>
  private skill = 0
  private bare = false
  private opening = false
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
    actors: Actors, audio: GameSound, exit: () => void, kit?: CombatOptions) {
    this.origin = origin
    this.arm = arm
    this.book = book
    this.audio = audio
    this.actors = actors
    this.kit = kit
    this.plain = kit && stripWeapon(kit, arm)
    const plan = drillPlan(arm, book, false, kit)
    this.preview = plan.rank
    this.learned = lessons.filter(m => book.weapons[arm]?.learned.includes(m) &&
      (specialOpen || !['special','power'].includes(schools[arm][m])))
    this.skill = Math.max(0, this.learned.findIndex(m => m === origin.dataset.lesson))
    const menu = plan.modes.filter(mode => mode !== 'pair' || partnerOpen)
    this.trial = new MasteryDrill(arm, book, false, menu.at(-1)!, arm === 'katana' ? 'cycle' : 'burst', kit)
    const box = this.box
    box.className = 'mr-studio'
    box.setAttribute('aria-labelledby','mr-weapon')
    box.innerHTML = `<header>
      <h2 id="mr-weapon"><button type="button" class="mr-grade"><small></small><span></span></button></h2>
      <button type="button" class="mr-kit" aria-pressed="true">My kit</button>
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
      <button type="button" class="mr-proof" hidden>
        <span><b></b><small></small></span><span><small>Lesson alone</small><strong></strong></span><i aria-hidden="true"></i>
      </button>
      <div class="mr-compare" role="group" aria-label="Same rank and equipment, with or without training"></div>
      <div class="mr-controls">
        <button type="button" class="mr-distance"></button>
        <button type="button" class="mr-speed" aria-pressed="false">Slow</button>
      </div>
      <p class="mr-hint"></p>
      <span class="mr-result" role="status"></span>
    </section>`
    const el = (sel: string) => box.querySelector<HTMLElement>(sel)!
    el('.mr-grade span').textContent = fusionNames[arm]
    this.grade = box.querySelector<HTMLButtonElement>('.mr-grade')!
    this.grade.disabled = plan.rank === plan.start
    this.grade.onclick = () => {
      this.opening = !this.opening
      this.start(this.trial.mode, this.trial.trigger)
    }
    this.fitting = box.querySelector<HTMLButtonElement>('.mr-kit')!
    this.fitting.hidden = !this.plain
    this.fitting.onclick = () => {
      this.bare = !this.bare
      this.start(this.trial.mode, this.trial.trigger)
    }
    this.proof = box.querySelector<HTMLButtonElement>('.mr-proof')!
    this.proof.hidden = this.learned.length === 0
    this.proof.disabled = this.learned.length < 2
    this.proof.onclick = () => {
      this.skill = (this.skill + 1) % this.learned.length
      this.inspect()
    }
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
    for (const trigger of ['burst','cycle','special'] as const) {
      if (trigger === 'special' && !specialOpen) continue
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.trigger = trigger
      const cast = arm === 'chakram' || arm === 'sunspike'
      const one = arm === 'katana' ? 'Slice' : arm === 'censer' ? 'Swing' : cast ? 'Cast' : 'Fire'
      const series = arm === 'katana' ? 'Combo' : isArchery(arm) ? 'Quiver' :
        cast || arm === 'glassgun' || arm === 'censer' || arm === 'foldbow' ? 'Cycle' : 'Full mag'
      btn.textContent = trigger === 'special' ? 'Special II' : trigger === 'cycle' ? series : one
      if (trigger === 'cycle') btn.title = arm !== 'katana' ? 'Shoot until the first reload and let it finish' :
        this.trial.chainLength === 3 ? 'Play the three-hit combo twice' : 'Play all ' + this.trial.chainLength + ' cuts'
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
    this.shots.find(btn => btn.dataset.trigger === this.trial.trigger)!.focus({preventScroll:true})
  }

  private start(mode: Specimen, trigger: Trigger) {
    const next = new MasteryDrill(this.arm, this.book, this.far, mode, trigger, this.bare ? this.plain : this.kit, this.opening)
    // Only keep comparisons on the same line, with identical ammunition and charge.
    if (trigger !== this.trial.trigger || next.metres !== this.trial.metres ||
        next.rank !== this.trial.rank || this.fitting.getAttribute('aria-pressed') !== String(!this.bare))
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
    const preview = d.rank > d.start
    this.grade.querySelector('small')!.textContent = this.grade.disabled ? 'FORGE · R' + d.rank :
      preview ? 'Trial R' + d.rank + ' ⇄ Start R' + d.start : 'Start R' + d.start + ' ⇄ Trial R' + this.preview
    if (!this.grade.disabled) this.grade.title = preview ? 'Try your opening rank' : 'Try the learned rank'
    this.fitting.setAttribute('aria-pressed',String(!this.bare))
    this.fitting.textContent = this.bare ? 'Bare' : 'My kit'
    this.fitting.title = this.bare ? 'Use your own weapon and ammo' : 'Try a bare weapon with your same stats'
    const shot = d.sim.ammo !== 'standard' && d.sim.attackElement === 'physical' ? d.sim.ammo : d.sim.attackElement
    const ammo = isArchery(this.arm) ? arrowName(this.arm, shot) :
      shot === 'armor' ? 'AP' : shot === 'hollow' ? 'Hollow point' : shot
    const worn = this.arm === 'katana' || Object.hasOwn(this.kit?.weaponAmmo ?? {}, this.arm)
    const source = this.bare ? 'Bare' : !this.kit ? 'Bench' : !worn ? 'Loan' : this.plain ? 'Fitted' : 'Equipped'
    this.box.querySelector('.mr-hint')!.textContent = source + ' · ' + ammo + ' · No autos, marks or cost'
    this.inspect()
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
      button.textContent = modes[mode] + (amount === undefined ? '' : '\n' + score(amount))
      button.title = mode === 'stock' ? 'Same setup without school techniques' :
        mode === 'techniques' ? 'Only your learned techniques' : 'Add the linked partner without its own casts'
      button.setAttribute('aria-pressed',String(mode === this.trial.mode))
    }
  }
  private get sampleKey() {
    return this.skill + '/' + this.trial.rank + '/' + this.bare
  }
  // These readings isolate the chosen lesson. Switching between Base,
  // Trained and Paired only changes the live three-post total above.
  private inspect() {
    const mark = this.learned[this.skill]
    if (!mark) return
    const type = schools[this.arm][mark]
    const [name, cue] = techniques[type]
    const [what] = labels[type]
    const found = this.measured.get(this.sampleKey)
    const result = found ?? '…'
    this.proof.querySelector('b')!.textContent = name
    this.proof.querySelector('small')!.textContent = what
    this.proof.querySelector('strong')!.textContent = result
    this.proof.querySelector('i')!.textContent = this.proof.disabled ? '' : (this.skill + 1) + '/' + this.learned.length + ' ›'
    this.proof.title = 'One lesson alone · ' + cue
    this.proof.setAttribute('aria-label','One lesson alone. ' + name + '. ' + what + ', ' + result + '. ' + cue +
      (this.proof.disabled ? '' : ' Press to inspect the next lesson.'))
    this.check = found ? undefined : postProof(this.arm, this.book, mark, this.trial.rank, this.bare ? this.plain : this.kit)
  }
  private readGauge() {
    if (!this.check) return
    const step = this.check.next()
    if (!step.done) return
    this.measured.set(this.sampleKey, step.value?.reading ?? 'No sample')
    this.inspect()
  }
  private update() {
    const d = this.trial
    const family = schools[this.arm]
    const paired = d.mode === 'pair'
    write(this.sum, score(d.total))
    write(this.count, String(d.hits))
    write(this.step, d.fusion > 0 ? family.name : d.evolution > 0 ? echoes[family.effect].title :
      paired ? 'Synergy · +6%' : d.mode === 'stock' ? 'No school skills' : 'Trained')
    const reply = echoes[family.effect].title + ' → ' + echoes[family.union].title + ' · 0.2 s'
    const blade = this.arm === 'katana'
    const stroke = blade && d.bladeStep ? d.bladeStep + '/' + d.chainLength + ' · ' + swordBeats[d.bladeStep - 1].name : ''
    const cycle = d.trigger !== 'cycle' ? '' : d.filledAt ? d.volleys + ' volleys · ready ' + score(d.filledAt / 60) + ' s' :
      blade ? d.done ? d.volleys + ' cuts · ' + d.rate.toFixed(2) + '/s' : stroke || 'Ready' :
      d.sim.player.reloadTimer ? 'Reload · ' + d.reload.toFixed(2) + ' s' :
      d.sim.player.magazine + ' loaded · ' + d.stock + ' spare'
    write(this.detail, d.done && !d.hits ? 'Miss · try the closer line' :
      d.trigger === 'cycle' ? cycle :
      d.fusion > 0 ? reply : paired ? fusionNames[family.partner] + ' · R' + (d.rank === 8 ? 8 : 1) :
      d.trigger === 'special' ? 'Special · Tier II' : blade ? 'Cuts · ' + d.rate.toFixed(2) + '/s' :
        d.sim.player.magazine + '/' + d.sim.player.reserve + ' · ' + d.rate.toFixed(2) + '/s')
    this.meter.style.transform = 'scaleX(' + d.progress + ')'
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
    this.readGauge()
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
    this.check = undefined
    this.detach()
    this.rack.dispose()
    this.floor.dispose()
    this.box.onclose = null
    this.box.close()
    this.box.remove()
    this.origin.focus({ preventScroll:true })
  }
}
