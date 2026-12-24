import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { sight } from './visibility.ts'
import { mediaFile } from './media.ts'
import type { CombatSim } from './combat.ts'
import type { Actors } from './actors.ts'
import type { RingDuel } from './ringbreaker.ts'
import { beats } from './ringbreaker.ts'
const ease = T.MathUtils.smoothstep,
  pi = Math.PI
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const box = new T.BoxGeometry()
function slab(x: number, y: number, z: number, color: number) {
  const mesh = new T.Mesh(box, new T.MeshStandardMaterial({ color, roughness: 0.89 }))
  mesh.scale.set(x, y, z)
  return mesh
}
function glow(radius: number, color: number) {
  const ring = new T.Mesh(
    new T.RingGeometry(radius - 0.08, radius, 64),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide, toneMapped: false }),
  )
  ring.rotation.x = -pi / 2
  return ring
}
function monolith() {
  const m = new T.Group()
  const rock = new T.CylinderGeometry(0.49, 0.65, 2.95, 7, 5)
  const v = rock.attributes.position
  for (let i = 0; i < v.count; i++) {
    const scale = 1 + 0.09 * Math.sin(13 * v.getX(i) + 3 * v.getY(i))
    v.setXYZ(i, v.getX(i) * scale, v.getY(i), v.getZ(i) * scale * 0.86)
  }
  rock.computeVertexNormals()
  const block = new T.Mesh(rock, new T.MeshStandardMaterial({ color: 0x928670, roughness: 0.92, flatShading: true }))
  block.rotation.z = 0.04
  const crown = new T.Mesh(
    new T.DodecahedronGeometry(0.55),
    new T.MeshStandardMaterial({ color: 0x707044, flatShading: true }),
  )
  crown.scale.set(1.09, 0.35, 0.92)
  crown.position.y = 1.43
  const seam = slab(0.044, 1.26, 0.025, 0xd1ae62)
  seam.position.z = 0.48
  seam.rotation.x = -0.06
  m.add(block, crown, seam)
  return m
}

export class RingView {
  private root = new T.Group()
  private body = new T.Group()
  private tilt = new T.Group()
  private metal?: T.MeshStandardMaterial
  private joints = Array.from({ length: 8 }, () => new T.Group())
  private stones = Array.from({ length: 6 }, monolith)
  private rubble = this.stones.map((_, i) => {
    const g = new T.Group()
    const debris = new T.InstancedMesh(box, new T.MeshStandardMaterial({ color: 0x807961 }), 11)
    const dent = new T.Mesh(
      new T.CircleGeometry(1.53, 13),
      new T.MeshBasicMaterial({ color: 0x241815, transparent: true, opacity: 0.66, depthWrite: false }),
    )
    dent.rotation.x = -pi / 2
    dent.position.y = 0.045
    g.add(debris, dent)
    const m = new T.Object3D()
    for (let n = 0; n < 11; n++) {
      m.scale.set(0.52, 0.27 + n * 0.014, 0.46)
      m.rotation.set(n, i, n * 7)
      m.position.set(Math.sin(4 * n) * (0.42 + n * 0.11), 0.12, Math.cos(4 * n) * (0.42 + n * 0.11))
      m.updateMatrix()
      debris.setMatrixAt(n, m.matrix)
    }
    return g
  })
  private stairs = new T.Group()
  private leaves = [slab(1.7, 0.26, 3.8, 0x675e51), slab(1.7, 0.26, 3.8, 0x675e51)]
  private seal = glow(1.78, 0xff653e)
  private warning = glow(1, 0xff5731)
  private countdown = glow(1, 0xffcb70)
  private shadow = new T.Mesh(
    new T.CircleGeometry(1.18, 30),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.45, color: 0x090703, depthWrite: false }),
  )
  private chip = new T.IcosahedronGeometry(0.065, 0)
  private blood = new T.InstancedMesh(this.chip, new T.MeshStandardMaterial({ color: 0x680608, roughness: 0.17 }), 64)
  private flare = new T.Mesh(
    new T.OctahedronGeometry(0.26),
    new T.MeshBasicMaterial({ color: 0xffdf8c, toneMapped: false }),
  )
  private flash = new T.PointLight(0xffaf55, 0, 4)
  private cut = slab(0.52, 0.066, 0.61, 0x500406)
  private loading = false
  private zoom = 0
  private eye = vec()
  private aim = vec()
  private pressed = false
  private key = document.createElement('button')
  private title = document.createElement('span')
  private control = document.createElement('b')
  constructor(scene: T.Scene) {
    scene.add(this.root)
    this.root.visible = false
    this.body.add(this.tilt)
    this.tilt.add(...this.joints, this.cut)
    this.shadow.rotation.x = -pi / 2
    this.root.add(
      this.stairs,
      this.body,
      this.shadow,
      ...this.stones,
      ...this.rubble,
      this.warning,
      this.countdown,
      this.blood,
      this.flare,
      this.flash,
    )
    this.blood.frustumCulled = false
    const pit = slab(3.3, 0.13, 3.8, 0x110e0d)
    pit.position.y = 0.045
    this.stairs.add(pit, ...this.leaves, this.seal)
    this.seal.position.y = 0.36
    for (let i = 0; i < 9; i++) {
      const step = slab(2.94 - i * 0.12, 0.16, 0.34, 0x938874)
      step.position.set(0, 0.29 - i * 0.023, 1.54 - i * 0.35)
      step.material.color.multiplyScalar(1 - i * 0.116)
      this.stairs.add(step)
    }
    this.key.id = 'finishing-blow'
    this.key.hidden = true
    this.key.append(this.control, this.title)
    this.key.onclick = () => {
      this.pressed = true
    }
    document.body.append(this.key)
  }
  takePress() {
    const tap = this.pressed
    this.pressed = false
    return tap
  }
  /** Rigid plates reuse one set of vertex attributes and the original PBR maps. */
  private load() {
    this.loading = true
    new GLTFLoader().load(
      mediaFile('ringbreaker.glb'),
      ({ scene }) => {
        const mesh = scene.getObjectByName('Mesh_0') as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
        const g = mesh.geometry
        g.computeBoundingBox()
        const bounds = g.boundingBox!,
          size = bounds.getSize(vec()),
          centre = bounds.getCenter(vec())
        const s = 4.65 / size.y,
          w = size.x * s,
          h = size.y * s
        g.translate(-centre.x, -bounds.min.y, -centre.z).scale(s, s, s)
        const pivots = [
          [0, 0],
          [0, 0.76],
          [-0.245, 0.69],
          [0.245, 0.69],
          [-0.19, 0.7],
          [0.19, 0.7],
          [-0.106, 0.26],
          [0.106, 0.26],
        ]
        const parts = pivots.map(() => [] as number[])
        const p = g.attributes.position
        for (let i = 0; i < g.index!.count; i += 3) {
          const a = g.index!.getX(i),
            b = g.index!.getX(i + 1),
            c = g.index!.getX(i + 2)
          const x = (p.getX(a) + p.getX(b) + p.getX(c)) / (3 * w)
          const y = (p.getY(a) + p.getY(b) + p.getY(c)) / (3 * h)
          const side = Number(x > 0),
            u = Math.abs(x)
          const part =
            y > 0.756 && u < 0.117
              ? 1
              : u > 0.269 && y > 0.603
                ? 2 + side
                : u > 0.118 && y > 0.643
                  ? 4 + side
                  : y < 0.236 && u > 0.045
                    ? 6 + side
                    : 0
          parts[part].push(a, b, c)
        }
        this.metal = mesh.material
        this.metal.envMapIntensity = 0.65
        this.metal.emissiveMap = this.metal.map
        parts.forEach((triangles, i) => {
          const geo = new T.BufferGeometry()
          for (const [name, data] of Object.entries(g.attributes)) geo.setAttribute(name, data)
          geo.setIndex(triangles)
          const part = new T.Mesh(geo, mesh.material)
          const j = this.joints[i]
          j.position.set(pivots[i][0] * w, pivots[i][1] * h, 0)
          part.position.copy(j.position).negate()
          j.add(part)
        })
      },
      undefined,
      () => console.warn('Ringbreaker model unavailable. Using the combat stand-in.'),
    )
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
  ) {
    const duel = sim?.guardian
    const show = !!sim && !!duel && sim.phase === 1
    sight.duel.value.w = 0
    this.root.visible = show
    const qte = show && duel.finishing && live
    document.body.classList.toggle('last-strike', qte)
    this.key.hidden = !(qte && duel.waiting)
    if (!this.key.hidden && duel) {
      const label = pad ? 'R3' : matchMedia('(pointer:coarse)').matches ? 'TAP' : 'F'
      const text = duel.phase + 1 + ' / 4  ·  ' + beats[duel.phase].title
      if (this.title.textContent !== text) this.title.textContent = text
      if (this.control.textContent !== label) this.control.textContent = label
      this.control.style.setProperty('--time', String(duel.remaining * 360) + 'deg')
    } else this.pressed = false
    if (!show) {
      this.zoom = 0
      return
    }
    if (!this.loading) this.load()
    actors.ringReady = !!this.metal
    const door = sim.objectives[3]
    this.stairs.position.set(door.x, 0, door.y)
    this.stairs.visible = sim.activeObjective === door
    const open = duel.mode === 'sleep' ? 0 : duel.mode === 'rise' ? ease(duel.age, 0, 69) : 1
    this.leaves.forEach((leaf, i) => leaf.position.set((i ? 1 : -1) * (0.85 + open * 1.72), 0.41 - open * 0.31, 0))
    this.seal.material.color.setHex(duel.mode === 'dead' ? 0x71ffcb : 0xf28547)
    this.body.visible = this.shadow.visible = !!duel.foe && !!this.metal
    this.warning.visible = this.countdown.visible = false
    this.flare.visible = this.cut.visible = this.blood.visible = false
    this.flash.intensity = 0
    this.arena(duel)
    if (duel.foe) this.pose(duel, sim, actors, camera, quiet, blood)
    if (live) this.zoom = T.MathUtils.damp(this.zoom, duel.finishing ? 1 : 0, 5, dt)
    if (this.zoom > 0.001) {
      const q = camera.quaternion.clone()
      sight.duel.value.set(this.aim.x, this.aim.y, this.aim.z, this.zoom)
      camera.position.lerp(this.eye, this.zoom)
      camera.lookAt(this.aim)
      camera.quaternion.slerp(q, 1 - this.zoom)
    }
  }
  private arena(d: RingDuel) {
    const e = d.foe
    const swing = d.mode === 'hurl' || d.mode === 'smash'
    const t = d.age / d.windup
    if (swing) {
      const radius = d.mode === 'hurl' ? 2.25 : 2.8
      this.warning.visible = this.countdown.visible = true
      this.warning.position.set(d.aim.x, 0.09, d.aim.y)
      this.countdown.position.copy(this.warning.position)
      this.warning.scale.setScalar(radius)
      this.countdown.scale.setScalar(radius * (1 - t))
    }
    this.stones.forEach((stone, i) => {
      const p = d.stones[i],
        fallen = d.fallen[i],
        rubble = this.rubble[i]
      stone.visible = !!p && !fallen
      rubble.visible = !!fallen
      if (fallen) {
        rubble.position.set(fallen.x, 0, fallen.y)
        const age = d.mode === 'rest' && i === d.fallen.length - 1 ? Math.min(1, d.age / 30) : 1
        rubble.position.y = Math.sin(age * pi) * 0.48
        rubble.scale.setScalar(0.3 + 0.7 * age)
        return
      }
      if (!p) return
      stone.rotation.set(0.04, i, 0.025)
      stone.position.set(p.x, 1.47, p.y)
      if (!e || p !== d.intact || !(swing || d.mode === 'lift')) return
      const lift = swing ? 1 : ease(d.age, 0, 56),
        hurl = d.mode === 'hurl'
      const a = d.face + pi * 0.37
      const v = vec(e.x + Math.sin(a) * 1.95, 4.16, e.y + Math.cos(a) * 1.95)
      stone.position.lerp(v, lift)
      stone.position.y += Math.sin(lift * pi) * 1.3
      if (swing) {
        const f = hurl ? ease(t, 0.18, 1) : ease(t, 0.62, 1)
        stone.position.lerp(vec(d.aim.x, 0.38, d.aim.y), f)
        stone.position.y += Math.sin(f * pi) * (hurl ? 2.45 : 0.6)
        stone.rotation.x = f * (hurl ? pi * 2.5 : pi * 0.5)
      }
    })
  }
  private pose(
    d: RingDuel,
    sim: CombatSim,
    actors: Actors,
    camera: T.PerspectiveCamera,
    quiet: boolean,
    blood: number,
  ) {
    const e = d.foe!,
      f = d.finishing,
      phase = f ? d.phase : -1
    const t = d.progress
    const leap = phase === 0 ? ease(t, 0, 0.92) : Number(phase > 0)
    const breakOff = phase === 1 ? ease(t, 0.19, 0.76) : Number(phase > 1)
    const fall = phase === 1 ? ease(t, 0.36, 0.78) : Number(phase > 1)
    const slash = phase === 2 ? ease(t, 0.18, 0.4) : Number(phase > 2)
    const shot = phase === 3 && d.moving && d.age >= 23
    const recoil = shot ? Math.exp(-(d.age - 23) * 0.16) : 0
    const rise = d.mode === 'rise' ? ease(d.age, 0, 117) : 1
    const grapple = phase === 1 ? Math.sin(t * pi * 3) * Math.sin(t * pi) : 0
    const heading = d.face + grapple * 1.17
    const wobble = f ? Math.sin(d.age * 0.046) * 0.035 : 0
    const gait = sim.elapsed * 5.5
    const swing =
      d.mode === 'lift'
        ? ease(d.age, 2, 56)
        : d.mode === 'hurl'
          ? 1 - ease(d.age, 10, 38)
          : d.mode === 'smash'
            ? 1 - ease(d.age, 36, 63)
            : 0
    this.body.position.set(e.x, (rise - 1) * 4.7 + fall * 0.69, e.y)
    this.body.rotation.y = heading
    this.shadow.position.set(e.x, 0.04, e.y)
    this.tilt.rotation.set((1 - rise) * 0.45 - fall * 1.55 + wobble + 0.08 * swing, 0, grapple * 0.18)
    if (this.metal) this.metal.emissive.setRGB(0.37 + e.flash * 1.8, 0.29 + e.flash * 0.42, 0.23)
    for (let i = 0; i < 2; i++) {
      const dir = i ? 1 : -1
      const arm = this.joints[2 + i]
      const reach = i ? swing : 0
      arm.rotation.set(
        -reach * 2.48 + (f ? leap * (1 - fall) * (2.1 + dir * grapple) : 0.18 * Math.sin(gait) * dir),
        0,
        -dir * (1.17 - fall * 0.83),
        'XYZ',
      )
      this.joints[6 + i].rotation.x = dir * Math.sin(gait) * 0.05 * d.speed + fall * dir * 0.23
    }
    const shoulder = this.joints[5]
    shoulder.position.set(0.91 + breakOff * 1.93, 3.255 - breakOff * 2.84 + Math.sin(breakOff * pi) * 0.83, 0)
    shoulder.rotation.z = -breakOff * 3.1
    shoulder.visible = breakOff < 0.98
    this.joints[1].rotation.set(slash * 0.19 + recoil * 0.35, grapple * 0.67, -slash * 0.22)
    if (!f) return
    if (breakOff >= 0.98) {
      shoulder.visible = true
      shoulder.rotation.set(fall * 1.55, 0, -2.83)
      shoulder.position.set(2.35, 0.61 - this.body.position.y, 0.3).applyAxisAngle(vec(1, 0, 0), -this.tilt.rotation.x)
    }
    const toWorld = (x: number, y: number, z: number) =>
      vec(x, y, z).applyEuler(this.body.rotation).add(this.body.position)
    const neck = vec(0, 3.49, 0.12).applyEuler(this.tilt.rotation)
    const target = toWorld(neck.x, neck.y, neck.z)
    const dive = phase === 2 ? ease(t, 0, 0.54) : Number(phase > 2)
    const land = phase === 3 ? ease(t, 0.49, 0.93) : 0
    const jump = phase === 0 ? Math.sin(leap * pi) * 1.77 : 0
    const back = toWorld(0.28 + fall * 0.66, 2.95 - fall * 2.88, -0.59 - fall * 2.39)
    const hero = vec(d.start.x, 0, d.start.y).lerp(back, leap)
    hero.y += jump + Math.sin(fall * pi) * 1.92 + Math.sin(dive * pi) * 0.79
    hero.lerp(toWorld(1.55, -0.68, -3.55), dive)
    hero.lerp(vec(d.start.x, 0, d.start.y), land)
    hero.y += Math.sin(land * pi) * 1.08
    if (phase === 2) hero.addScaledVector(vec(-0.4, 0, 0.25).applyEuler(this.body.rotation), Math.sin(t * pi))
    const visor = toWorld(0.09, 0.31, -3.78)
    actors.finishPose(
      hero,
      phase === 3 ? visor : target,
      Math.atan2(target.x - hero.x, target.z - hero.z),
      d,
      grapple,
      slash,
      recoil,
    )
    this.cut.visible = slash > 0 && blood > 0
    this.cut.position.set(0.12, 3.53, 0.1)
    this.cut.scale.x = 0.52 * slash
    const clock = phase === 2 && d.moving ? d.age - 30 : phase === 3 && shot ? d.age - 23 : -1
    this.blood.visible = blood > 0 && clock >= 0 && clock < 62
    if (this.blood.visible) {
      this.blood.count = Math.min(64, Math.ceil(44 * blood))
      const dot = new T.Object3D()
      for (let i = 0; i < this.blood.count; i++) {
        const a = Math.max(0, clock - (i % 3) * 7 - (i % 7)) / 60
        dot.position.copy(target)
        dot.position.x += a * (1.3 + Math.sin(i * 17) * 2.34)
        dot.position.z += a * Math.cos(i * 13) * 2
        dot.position.y += 0.32 + a * (1.65 + (i % 7) * 0.68) - 7.2 * a * a
        dot.scale.set(0.53, 1.62, 0.47).multiplyScalar(a > 0 ? Math.max(0, 1.02 - a) : 0)
        dot.rotation.z = -0.42 - a
        dot.updateMatrix()
        this.blood.setMatrixAt(i, dot.matrix)
      }
      this.blood.instanceMatrix.needsUpdate = true
    }
    if (recoil > 0.12) {
      this.flare.visible = true
      this.flare.position.copy(hero).lerp(visor, 0.52).y = 1.21
      this.flare.scale.setScalar(recoil)
      this.flash.position.copy(this.flare.position)
      this.flash.intensity = recoil * 14
    }
    const angle = d.face + (quiet ? 1.12 : 0.32 + leap * 1.22 + fall * 0.72 + dive * 1.1 + wobble)
    const focus = hero.clone()
    focus.y += 0.91
    this.aim.copy(focus).lerp(target, 0.3 + 0.11 * leap)
    const radius = (5.1 + 0.1 * leap - 1.6 * dive + 1.4 * land) * Math.max(1, 0.73 / camera.aspect)
    this.eye.copy(this.aim).add(vec(Math.sin(angle) * radius, 1.45 + fall * 1.55, Math.cos(angle) * radius))
    // Cut away any standing stone between the lens and either actor.
    for (const stone of this.stones) {
      if (!stone.visible) continue
      const x = stone.position.x - this.aim.x,
        z = stone.position.z - this.aim.z
      if (x * Math.sin(angle) + z * Math.cos(angle) > 0 && Math.abs(x * Math.cos(angle) - z * Math.sin(angle)) < 2.1)
        stone.visible = false
    }
  }
}
