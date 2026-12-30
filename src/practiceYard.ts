import * as T from 'three'
import type { Actors } from './actors.ts'
import type { CombatSim } from './combat.ts'
import { GuardPractice } from './guardPractice.ts'
import { isWeaver } from './weaverDamage.ts'
import { describeAttack, type LessonAttack } from './lessonAttack.ts'

/** Painted once on entering. The registration marks and light falloff stay on the stone. */
function floor() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  let seed = 407
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  ctx.translate(512, 512)
  ctx.fillStyle = '#182127'
  ctx.fillRect(-512, -512, 1024, 1024)
  const tau = 2 * Math.PI
  for (let band = 0; band < 7; band++) {
    const n = band === 0 ? 1 : band * 6
    const phase = rand() * tau
    for (let i = 0; i < n; i++) {
      const a = phase + (i * tau) / n,
        end = a + tau / n
      ctx.beginPath()
      ctx.arc(0, 0, (band + 1) * 78, a, end)
      ctx.arc(0, 0, band * 78, end, a, true)
      ctx.closePath()
      ctx.fillStyle = 'hsl(' + (186 + rand() * 22) + ' 12% ' + (27 + rand() * 10) + '%)'
      ctx.fill()
      ctx.strokeStyle = '#121d20'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.strokeStyle = '#b9cac759'
      ctx.lineWidth = 0.85
      ctx.stroke()
    }
  }
  for (const r of [72, 82, 227, 235, 300, 306, 373, 382, 388]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, tau)
    ctx.strokeStyle = '#201d19'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.lineWidth = r === 306 ? 3 : 1.6
    ctx.strokeStyle = '#e7b577'
    ctx.stroke()
  }
  for (let i = 0; i < 64; i++) {
    ctx.rotate(tau / 64)
    ctx.beginPath()
    ctx.moveTo(0, 311)
    ctx.lineTo(-6, 323)
    ctx.lineTo(0, i % 8 === 0 ? 367 : 335)
    ctx.lineTo(6, 323)
    ctx.closePath()
    ctx.fillStyle = i % 8 ? '#283c3c' : '#f1bd76'
    ctx.fill()
    ctx.strokeStyle = '#c39855'
    ctx.stroke()
    if (i % 8 === 0) {
      ctx.beginPath()
      ctx.moveTo(-9, 55)
      ctx.lineTo(0, 19)
      ctx.lineTo(9, 55)
      ctx.lineTo(0, 46)
      ctx.closePath()
      ctx.fillStyle = '#b99561'
      ctx.fill()
    }
  }
  for (let j = 0; j < 6000; j++) {
    const x = rand() * 1024 - 512,
      y = rand() * 1024 - 512
    ctx.fillStyle = j % 3 ? '#131a1c33' : '#fff3d922'
    ctx.fillRect(x, y, rand() * 4, rand() * 2)
  }
  const pixels = ctx.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const k = (rand() - 0.5) * 31
    for (let j = 0; j < 3; j++) pixels.data[i + j]! += k
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = new T.Mesh(
    new T.CircleGeometry(7.5, 96),
    new T.MeshStandardMaterial({ map, roughness: 0.83, metalness: 0.18, bumpMap: map, bumpScale: 0.14 }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  return mesh
}

/** One camera, one WebGL context. The same actors return to the paused camp on exit. */
export class PracticeYard {
  readonly drill: GuardPractice
  readonly scene = new T.Scene()
  private readonly camera = new T.PerspectiveCamera(42, 1, 0.1, 45)
  private readonly sunlight = new T.DirectionalLight(0xffdfae, 3.8)
  private readonly panel = document.createElement('div')
  private readonly stone = floor()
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
    this.scene.background = new T.Color(0x07141d)
    this.scene.fog = new T.FogExp2(0x09212c, 0.055)
    this.sunlight.position.set(-5, 9, 3)
    this.sunlight.castShadow = true
    this.sunlight.shadow.mapSize.set(1024, 1024)
    this.sunlight.shadow.normalBias = 0.018
    this.sunlight.shadow.bias = -0.0002
    const rim = new T.DirectionalLight(0x93deff, 3.5)
    rim.position.set(1, 3, -4)
    this.scene.add(this.sunlight, rim, new T.HemisphereLight(0xb7e6ff, 0xd39872, 1.15), this.stone)
    // Repeated bronze-banded boundary stones, one draw for each material.
    const rock = new T.InstancedMesh(
      new T.CylinderGeometry(0.24, 0.34, 1, 7),
      new T.MeshStandardMaterial({ color: 0x435155, roughness: 0.95 }),
      40,
    )
    const band = new T.InstancedMesh(
      new T.CylinderGeometry(0.29, 0.3, 0.072, 7),
      new T.MeshStandardMaterial({ color: 0xb18543, metalness: 0.48, roughness: 0.48 }),
      80,
    )
    const lamp = new T.InstancedMesh(new T.OctahedronGeometry(0.15), new T.MeshBasicMaterial({ color: 0xffe6a1 }), 10)
    const pose = new T.Object3D()
    for (let i = 0; i < 40; i++) {
      const a = (2 * Math.PI * i) / 40,
        x = 6.55 * Math.cos(a),
        z = 6.55 * Math.sin(a),
        h = (i % 4 === 0 ? 2.45 : 0.83) + 0.18 * Math.cos(i * 13)
      pose.position.set(x, h * 0.5, z)
      pose.rotation.y = a
      pose.scale.set(1, h, 1)
      pose.updateMatrix()
      rock.setMatrixAt(i, pose.matrix)
      pose.scale.setScalar(1)
      for (let j = 0; j < 2; j++) {
        pose.position.y = h - 0.08 - 0.21 * j
        pose.updateMatrix()
        band.setMatrixAt(i * 2 + j, pose.matrix)
      }
      if (i % 4 === 0) {
        pose.position.y = h + 0.16
        pose.scale.y = 1.7
        pose.updateMatrix()
        lamp.setMatrixAt(i / 4, pose.matrix)
      }
    }
    this.scene.add(rock, band, lamp)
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
    this.sunlight.shadow.dispose()
    this.stone.material.map?.dispose()
    for (const obj of this.scene.children)
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
        if (obj instanceof T.InstancedMesh) obj.dispose()
      }
    this.panel.closest('#modal')?.classList.remove('in-yard')
    this.panel.remove()
    for (const node of this.original) node.inert = false
    this.previous?.focus({ preventScroll: true })
  }
}
