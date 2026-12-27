import { uploadBatch } from './instanceUpload.ts'
import * as T from 'three'
import { hewnStone, weathered } from './nature.ts'
import type { CombatSim } from './combat.ts'
import type { Actors } from './actors.ts'
import { RingDuel, beats } from './ringbreaker.ts'
import { RingBody } from './ringBody.ts'
import { RingCamera, hit, type Performance } from './ringCamera.ts'
import { RingEffects } from './ringEffects.ts'
import { RingStage } from './ringStage.ts'
import './ring.css'

const { smoothstep: s } = T.MathUtils
const { cos, sin, PI } = Math
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
function stone(i: number, w: number, h: number, l: number, color: number, rough = false) {
  const mat = weathered(new T.MeshStandardMaterial({ color, roughness: 0.83, vertexColors: true }), {
    map: rough ? 'rock' : 'slab',
    span: 1.6,
    own: true,
    relief: rough ? 0.53 : 0.84,
    settles: rough,
  })
  if (rough) {
    // The grooves are in stone space, so the same carving stays lit throughout a spinning throw.
    const dress = mat.onBeforeCompile
    const key = mat.customProgramCacheKey()
    mat.customProgramCacheKey = () => key + '-sarsen'
    mat.onBeforeCompile = (shader, renderer) => {
      dress.call(mat, shader, renderer)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        vec3 pStone=abs(dressAt);
        vec2 faceStone=vec2(min(pStone.x*.86,pStone.z*1.05),pStone.y);
        float rimStone=abs(faceStone.y-1.11);
        float reliefStone=texture2D(detailMap,faceStone*.6).r-.77;
        float gate=abs(faceStone.y-.48);
        float carve=min(min(rimStone,abs(rimStone-.09)),abs(faceStone.x-.064));
        carve=min(carve,abs(faceStone.x+.84*gate-.30));
        carve=min(carve,abs(faceStone.x+.84*gate-.196));
        carve=min(carve,abs(length(faceStone)-.135));
        float fillCarve=smoothstep(.011,.026,carve+reliefStone*.043);
        float cutStone=1.-mix(fillCarve,1.,smoothstep(1.30,1.48,pStone.y));
        diffuseColor.rgb*=mix(vec3(.76,.80,.85),vec3(.11,.072,.036),cutStone);
        totalEmissiveRadiance*=.045+cutStone*(4.4+reliefStone*7.);
      `,
      )
    }
  }
  const block = new T.Mesh(
    hewnStone(813 + i, w, h, l, {
      cuts: rough ? 14 : 7,
      steps: rough ? 13 : 7,
      round: rough ? 0.21 : 0.045,
      bite: rough ? 0.17 : 0.09,
    }),
    mat,
  )
  block.castShadow = block.receiveShadow = true
  return block
}
function band(inner: number, outer: number, color: number, opacity = 1) {
  const r = new T.Mesh(
    new T.RingGeometry(inner, outer, 96),
    new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }),
  )
  r.rotation.x = -PI / 2
  return r
}
function bloom() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.12, '#ffecb3bb')
  g.addColorStop(0.45, '#ff792832')
  g.addColorStop(1, '#ff593000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(canvas),
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  return sprite
}
export class RingView {
  private root = new T.Group()
  private body = new RingBody()
  private fx?: RingEffects
  private stage?: RingStage
  private lens = new RingCamera()
  private stones = Array.from({ length: 6 }, (_, i) => stone(i, 1.05, 3.05, 0.86, 0x756d5d, true))
  private release = v()
  private flight?: RingDuel
  private step = new T.Group()
  private leaves = [stone(45, 1.68, 0.22, 3.8, 0x554937), stone(52, 1.68, 0.22, 3.8, 0x554937)]
  private seal = band(1.64, 1.68, 0xff8840)
  private circle = band(0.948, 1, 0xff6330)
  private shade = band(0, 0.95, 0xc53310, 0.28)
  private timing = band(0.974, 1, 0xffdf92)
  private echo = band(0.962, 1, 0xffbe61, 0.6)
  private shadow = band(0, 1.12, 0x0b0805, 0.55)
  private mist = bloom()
  private fire = new T.PointLight(0xff9543, 0, 7)
  private cold = new T.PointLight(0x9addff, 0, 9)
  private spray = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.029, 0),
    new T.MeshStandardMaterial({ color: 0x660404, roughness: 0.14 }),
    110,
  )
  private sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.016),
    new T.MeshBasicMaterial({ color: 0xffcc7c, toneMapped: false }),
    48,
  )
  private chip = new T.Object3D()
  private key = document.createElement('button')
  private control = document.createElement('b')
  private title = document.createElement('span')
  private titleCard = document.createElement('div')
  private pressed = false
  private requested = false
  private contact = v()
  private impact = -1000
  private lastHit = -1
  private previous?: RingDuel
  get inShot() {
    return this.lens.weight > 0.1
  }
  get staged() {
    return this.root.visible && !!this.stage?.root.visible
  }
  get ready() {
    return this.body.ready
  }
  prepare() {
    if (!this.requested) {
      this.requested = true
      this.body.load()
      this.fx = new RingEffects()
      this.stage = new RingStage()
      this.root.add(this.fx.root, this.stage.root)
    }
  }
  constructor(
    private scene: T.Scene,
    private rehearsal = false,
  ) {
    scene.add(this.root)
    this.root.visible = false
    this.root.add(
      this.body.root,
      this.step,
      ...this.stones,
      this.circle,
      this.echo,
      this.timing,
      this.shade,
      this.shadow,
      this.mist,
      this.spray,
      this.sparks,
      this.fire,
      this.cold,
    )
    this.spray.frustumCulled = this.sparks.frustumCulled = false
    const pit = new T.Mesh(new T.BoxGeometry(3.21, 0.087, 3.76), new T.MeshBasicMaterial({ color: 0x080605 }))
    this.step.add(pit, ...this.leaves, this.seal)
    this.seal.position.y = 0.33
    for (let i = 0; i < 9; i++) {
      const tread = stone(81 + i, 2.95 - i * 0.109, 0.135, 0.38, 0x978978)
      tread.position.set(0, 0.238 - i * 0.029, 1.57 - i * 0.37)
      tread.material.color.multiplyScalar((1 - i * 0.11) ** 2)
      this.step.add(tread)
    }
    this.key.id = 'finishing-blow'
    this.key.type = 'button'
    this.key.hidden = this.titleCard.hidden = true
    this.key.append(this.control, this.title)
    this.key.onclick = () => {
      if (!this.key.hidden) this.pressed = true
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
  sync(
    sim: CombatSim | undefined,
    actors: Actors,
    camera: T.PerspectiveCamera,
    dt: number,
    quiet: boolean,
    blood: number,
    live: boolean,
    pad: boolean,
    shake = true,
  ) {
    const d = sim?.guardian
    const show = !!sim && !!d && sim.phase === 1
    this.root.visible = show
    const cinematic = show && d.cinematic && live
    const finale = sim?.finale
    document.body.classList.toggle('last-strike', cinematic || (!!finale && live))
    document.body.classList.toggle('ring-fight', show && !!d.foe && !d.cinematic && live)
    this.titleCard.hidden = !(cinematic && d.mode === 'rise' && d.age >= 127)
    if (!this.titleCard.hidden) this.titleCard.style.opacity = String(s(d!.age, 127, 153) * (1 - s(d!.age, 224, 246)))
    const prompt = finale ?? d
    this.key.hidden = !((cinematic || (finale && live)) && prompt?.waiting)
    if (!this.key.hidden && prompt) {
      const label = pad ? 'R3' : matchMedia('(pointer:coarse)').matches ? 'TAP' : 'F'
      const name = finale ? finale.title : beats[prompt.phase].title
      if (this.title.textContent !== name) this.title.textContent = name
      this.title.dataset.phase = finale ? (finale.phase ? '02 / 02' : '01 / 02') + '  ·  +1 COUPLING' : '0' + (prompt.phase + 1) + '   /   04'
      if (this.control.textContent !== label) this.control.textContent = label
      this.control.style.setProperty('--time', prompt.remaining * 360 + 'deg')
      this.key.classList.toggle('urgent', prompt.remaining < 0.28)
    } else this.pressed = false
    if (!show) {
      this.lens.clear()
      return
    }
    if (this.previous !== d) {
      this.lastHit = -1
      this.impact = -1000
      this.previous = d
      this.flight = undefined
    }
    this.prepare()
    actors.ringReady = this.ready
    const door = sim.objectives[3]
    this.step.visible = sim.activeObjective === door
    this.step.position.set(door.x, 0, door.y)
    const open = d.mode === 'sleep' ? 0 : d.mode === 'rise' ? s(d.age, 20, 105) : 1
    this.leaves.forEach((slab, i) => slab.position.set((i ? 1 : -1) * (0.84 + open * 1.72), 0.43 - 0.42 * open, 0))
    this.seal.material.color.setHex(d.mode === 'dead' ? 0x71ffcb : 0xf28547)
    this.seal.visible = !d.foe
    const dead = d.mode === 'dead'
    const present = !!d.foe || (dead && d.age < 190)
    this.body.root.visible = this.shadow.visible = present && this.ready
    this.fire.intensity = this.cold.intensity = 0
    this.mist.visible = false
    this.spray.count = this.sparks.count = 0
    let liv: Performance | undefined
    if (present) {
      this.body.pose(d, sim)
      if (dead) this.body.root.position.y -= s(d.age, 75, 190) * 2.65
      const center = d.foe ?? d.remains
      this.shadow.position.set(center.x, 0.037, center.y)
      this.shadow.material.opacity = dead ? 0.5 * (1 - s(d.age, 75, 156)) : 0.5
      if (d.finishing) liv = actors.finishPose(d, this.body)
      this.light(d, liv, blood, quiet)
    }
    this.lens.frame(this.scene, camera, d, this.body, liv, quiet, shake)
    this.stage!.root.visible = this.rehearsal || (this.ready && this.lens.weight > 0.6)
    if (this.staged) {
      const e = d.foe ?? d.remains
      const centre = Math.hypot(e.x - door.x, e.y - door.y) < 4 ? door : e
      this.stage!.sync(centre.x, centre.y, d.clock)
    }
    this.fx!.sync(d, sim, this.body.shoulder, quiet, this.body.hand, this.body.foot)
    this.arena(d, camera)
  }
  private arena(d: RingDuel, camera: T.PerspectiveCamera) {
    const hurl = d.mode === 'hurl',
      swing = hurl || d.mode === 'smash'
    const t = d.age / d.windup
    this.shade.visible = this.timing.visible = swing
    this.circle.visible = swing || !!d.wave
    // Show the amber rim before it starts expanding, including the short
    // pause between the red impact and the first tick of the shockwave.
    this.echo.visible = d.aftershock && (swing || (d.mode === 'rest' && d.age < 11))
    if (this.echo.visible) {
      this.echo.position.set(d.aim.x, 0.115, d.aim.y)
      this.echo.scale.setScalar(d.radius + (swing ? 0.18 + 0.4 * (1 - t) : 0.18 * (1 - d.age / 11)))
      this.echo.material.opacity = swing ? 0.37 + 0.5 * t : 0.9
    }
    if (this.circle.visible) {
      this.circle.position.set(d.aim.x, 0.11, d.aim.y)
      this.circle.scale.setScalar(d.wave || d.radius)
      this.circle.material.color.setHex(d.wave ? 0xffbe61 : 0xff5421)
      this.timing.position.copy(this.circle.position)
      this.shade.position.copy(this.circle.position)
      this.shade.scale.setScalar(d.radius)
      this.shade.material.opacity = 0.16 + 0.36 * t
      this.timing.scale.setScalar(d.radius * Math.max(0.01, 1 - t))
    }
    const ray = camera.position.clone().sub(this.lens.target)
    const dist = ray.length()
    ray.normalize()
    this.stones.forEach((block, i) => {
      const p = d.stones[i]
      block.visible = !!p && !d.fallen[i]
      if (!block.visible) return
      block.position.set(p.x, 1.48, p.y)
      block.rotation.set(0.03, i + 0.12, -0.024)
      block.material.emissive.setHex(0)
      if (p === d.intact && (swing || d.mode === 'lift')) {
        const grip = this.body.hand
        const lift = swing ? 1 : s(d.age, 16, 48)
        if (!swing) this.flight = undefined
        const wind = swing ? 1 : s(d.age, 0, 18)
        block.material.emissive.setRGB(0.39 * wind, 0.114 * wind, 0.015 * wind)
        block.position.lerp(grip, lift)
        block.position.y += Math.sin(lift * PI) * 2.22
        block.rotation.set(0.03 - lift * 0.54, i + 0.12 + lift * PI, -0.024 + lift * 0.28)
        if (swing) {
          const cut = hurl ? 0.3 : 0.76
          if (t <= cut || this.flight !== d) {
            this.release.copy(grip)
            this.flight = d
          }
          if (t > cut) {
            const f = (t - cut) / (1 - cut)
            block.position.copy(this.release).lerp(v(d.aim.x, 0.43, d.aim.y), f)
            block.position.y += 4 * f * (1 - f) * (hurl ? 2.45 : 0.1)
            block.rotation.x -= f * (hurl ? PI * 2.35 : 1.1)
            block.rotation.y += f * 1.03
          }
        }
      }
      // Hide a whole pillar at a time; don't slice it in half for the tracking shot.
      if (this.inShot) {
        const off = block.position.clone().sub(this.lens.target)
        const along = off.dot(ray)
        if (along > -0.5 && along < dist + 2.9 && off.addScaledVector(ray, -along).length() < 3.7) block.visible = false
      } else if (
        this.rehearsal &&
        !(swing && p === d.intact) &&
        block.position.z > camera.position.z - 4.9 &&
        !(d.mode === 'lift' && p === d.intact)
      ) {
        block.visible = false
      } else if (this.previous?.foe && p !== d.intact) {
        const foe = this.previous.foe
        if (Math.abs(block.position.x - foe.x) < 1.07 && block.position.z > foe.y && block.position.z < foe.y + 2.6)
          block.visible = false
      }
    })
  }
  private light(d: RingDuel, liv: Performance | undefined, blood: number, quiet: boolean) {
    const b = this.body,
      a = d.face,
      e = d.foe ?? d.remains
    const close = d.cinematic
    const c = cos(a),
      sn = sin(a)
    const off = liv && d.phase > 1 ? -2.56 : 0
    this.cold.position.set(e.x - 2.55 * c + (off - 1.6) * sn, 5, e.y + 2.55 * sn + (off - 1.6) * c)
    this.cold.intensity = close ? 52 : 16
    this.fire.position.set(
      e.x + 2.44 * c + (off + 1.86) * sn,
      liv && d.phase > 1 ? 2 : 3.47,
      e.y - 2.44 * sn + (off + 1.86) * c,
    )
    this.fire.intensity = close ? 22 : 13
    if (d.mode === 'rise') {
      const blast = hit(d.age, 46, 0.065) + hit(d.age, 118, 0.05) + hit(d.age, 218, 0.08)
      this.fire.position.y = 1.28 + 2.13 * s(d.age, 110, 193)
      this.fire.intensity += (quiet ? 12 : 37) * blast
    }
    if (d.mode === 'lift') this.fire.position.copy(b.hand).y += 0.74
    if (d.mode === 'rest') {
      this.fire.position.set(d.aim.x, 1.3, d.aim.y)
      this.fire.intensity = 42 * hit(d.age, 0, 0.085)
    }
    if (!liv) return
    if (d.phase === 0) this.fire.position.y = 5.6
    const p = d.phase
    const contact = [63, 22, 30, 23][p]
    if (d.moving && d.age >= contact && this.lastHit !== p) {
      this.lastHit = p
      this.impact = d.clock - d.age + contact
      this.contact.copy(p === 1 ? b.shoulder : p === 3 ? b.visor : b.neck)
    }
    const delta = d.clock - this.impact
    if (this.lastHit > 0 && delta < 70) {
      const fire = this.lastHit === 3
      if (delta < 15) {
        this.mist.visible = true
        this.mist.position.copy(fire ? liv.muzzle : this.contact)
        const decay = hit(delta, 0, 0.27)
        this.mist.scale.setScalar((fire ? 2.54 : 1.23) * decay)
        this.fire.position.copy(this.mist.position).y += 0.12
        this.fire.intensity = (quiet ? 6 : fire ? 38 : 9) * decay
      }
      this.burst(delta, blood, a)
    }
  }
  private burst(age: number, blood: number, yaw: number) {
    const dot = this.chip
    for (const sparks of [true, false]) {
      const group = sparks ? this.sparks : this.spray
      const n = sparks ? 48 : this.lastHit === 1 ? 0 : Math.min(110, Math.floor(blood * 72))
      for (let i = 0; i < n; i++) {
        const t = (age - (i % 6) - (sparks ? 0 : (i % 3) * 9)) / 60
        if (t < 0 || t > (sparks ? 0.39 : 0.89)) continue
        const a = yaw + (sparks ? i * 4.86 : 0.82 + sin(193 * i) * 0.74)
        const speed = sparks ? 4 + sin(i) * 3 : 1.45 + cos(7 * i) * 1.13
        const vertical = sparks ? 2.4 + sin(i * 41) * 3 : 3.76 + sin(i * 19) * 1.95
        const height = this.contact.y + t * (vertical - 9.2 * t)
        const drop = !sparks && height < 0.07
        dot.position.set(
          this.contact.x + sin(a) * t * speed,
          Math.max(0.055, height),
          this.contact.z + cos(a) * t * speed,
        )
        dot.scale
          .set(0.65, 0.65, drop ? 1 : 1.7 + speed * 0.66)
          .multiplyScalar(Math.max(0, 1 - t * (sparks ? 2.56 : 0.87)))
        if (drop) dot.scale.set(1.52, 0.16, 1.86)
        dot.rotation.set(drop ? 0 : -Math.atan2(vertical - 18.4 * t, speed), a, 0, 'YXZ')
        dot.updateMatrix()
        group.setMatrixAt(group.count++, dot.matrix)
      }
      uploadBatch(group)
    }
  }
}
