import { uploadBatch } from './instanceUpload.ts'
import { approach, bridgeHeight, pasture, trails } from './petTrails.ts'
import { lineDistance } from './forms.ts'
import * as THREE from 'three'
import { EGG_NESTS, PERCH, PLOTS } from './campLayout.ts'
import type { CombatSim } from './combat.ts'
import { PET_ACT, type Companion } from './companion.ts'
import { ghostAt, GHOSTS, type Ghost } from './feats.ts'
import {
  blankSkin,
  calmMood,
  ghostMaterial,
  petDepth,
  petMaterial,
  PetPose,
  petSkin,
  petUniforms,
  type PetMood,
  type PetUniforms,
} from './petBody.ts'
import { petSize, PETS, type PetSpecies } from './pets.ts'

/** What the camp needs to know of a companion to draw it. */
export type HomePet = {
  assigned?: boolean
  campMode?: 'follow' | 'stay'
  id: string
  species: PetSpecies
  grade: number
  level: number
  young: boolean
  egg: boolean
}
const NESTS = 3
const HOME = 5
type Body = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  uniforms: PetUniforms
  species?: PetSpecies
  pose?: PetPose
  egg: boolean
  mood: PetMood
  size: number
  yaw: number
}
type Dweller = Body & {
  pet?: HomePet
  recall: number
  x: number
  y: number
  tx: number
  ty: number
  speed: number
  /** Seconds left of what it is doing, and what that is. */
  left: number
  doing: 'walk' | 'sit' | 'lie' | 'stand'
  stop: number
  previous: number
  seed: number
}
const plot = PLOTS.hatchery
/** From the pen's own ground to the camp. */
const inPen = (x: number, z: number) => {
  const c = Math.cos(plot.angle),
    s = Math.sin(plot.angle)
  return [plot.x + x * c - z * s, plot.z + x * s + z * c] as const
}
const [perchX, perchY] = inPen(PERCH.x, PERCH.z)
const gate = pasture.findIndex(([x, y]) => Math.hypot(x - perchX, y - perchY) < 1.9)
const smooth = (lo: number, hi: number, x: number) => THREE.MathUtils.smoothstep(x, lo, hi)
const canFly = (species?: PetSpecies) => species === 'corbie' || species === 'sparkwing'
const ease = (from: number, to: number, dt: number, rate = 11) => from + (to - from) * (1 - Math.exp(-dt * rate))
const nearest = (angle: number) => angle - Math.round(angle / (Math.PI * 2)) * Math.PI * 2

/**
 * Every companion that can be seen: the one at Liv's heel, those that live in the pen and by the fire,
 * the eggs in their nests and the spirit beasts of a call. All bodies stand in the scene from the
 * start, so nothing is built and no shader is made while the game runs.
 */
export class PetsView {
  readonly root = new THREE.Group()
  readonly shown = { x: 0, y: 0, z: 0, size: 0 }
  private targetX = 0
  private targetY = 0
  get caller() {
    return (this.home.find((one) => one.pet?.assigned) ?? this.home.find((o) => o.pet) ?? this.home[0]).pet?.species
  }
  whistle(all: boolean) {
    const first = this.home.find((one) => one.pet?.assigned) ?? this.home.find((o) => o.pet) ?? this.home[0]
    for (const one of this.home) {
      if (!one.pet || (!all && one !== first)) continue
      one.recall = 18
      if (one.doing !== 'walk') one.left = 0
    }
  }
  private readonly blank = blankSkin()
  private readonly friend = this.body()
  private readonly home: Dweller[] = Array.from({ length: HOME }, (_, i) => ({
    ...this.body(),
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    speed: 0,
    left: 0,
    doing: 'sit',
    stop: -1,
    recall: 0,
    previous: -1,
    seed: i * 0.37 + 0.2,
  }))
  private readonly nests = Array.from({ length: NESTS }, () => this.body())
  private readonly spirits: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly spiritBones = petUniforms()
  private spiritPose?: PetPose
  private readonly spiritMood = calmMood()
  private readonly trail = Array.from({ length: 9 }, () => ({ x: 0, y: 0, yaw: 0, fresh: true }))
  private readonly spot: Ghost = { x: 0, y: 0, z: 0 }
  private readonly at = new THREE.Object3D()
  private readonly tone = new THREE.Color()
  private lastYaw = 0
  private turning = 0
  private clock = 0

  constructor() {
    this.root.name = 'Companions'
    this.spirits = new THREE.InstancedMesh(this.blank, ghostMaterial(this.spiritBones), 9)
    this.spirits.setColorAt(0, this.tone.set('#fff'))
    this.spirits.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.spirits.instanceColor!.setUsage(THREE.DynamicDrawUsage)
    this.spirits.frustumCulled = this.spirits.visible = false
    this.spirits.renderOrder = 4
    this.spirits.count = 0
    this.root.add(this.friend.mesh, ...this.home.map((h) => h.mesh), ...this.nests.map((n) => n.mesh), this.spirits)
  }
  private body(): Body {
    const uniforms = petUniforms()
    const mesh = new THREE.Mesh(this.blank, petMaterial(uniforms))
    mesh.customDepthMaterial = petDepth(uniforms)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = mesh.visible = false
    return { mesh, uniforms, egg: false, mood: calmMood(), size: 1, yaw: 0 }
  }
  private dress(body: Body, species: PetSpecies, grade: number, egg = false) {
    body.uniforms.heat.value = 0.35 + grade * 0.16
    if (body.species === species && body.egg === egg) return
    body.species = species
    body.egg = egg
    body.pose = undefined
    body.mesh.geometry = this.blank
    body.uniforms.tint.value.set(PETS[species].tint)
    void petSkin(species)
      .then((skin) => {
        if (body.species !== species || body.egg !== egg) return
        body.mesh.geometry = egg ? skin.egg : skin.body
        if (!egg) body.pose = new PetPose(species, skin.rest)
        const still = petUniforms().bones.value
        body.uniforms.bones.value.set(still)
      })
      .catch(() => (body.species = undefined))
  }

  /** Who lives in the camp right now. The pen must stand before anyone can be let out in it. */
  settle(pets: readonly HomePet[], stage: number) {
    this.hasPerch = stage >= 3 && gate >= 0
    const eggs = stage >= 2 ? pets.filter((p) => p.egg) : []
    const grown =
      stage >= 1
        ? pets
            .filter((p) => !p.egg)
            .sort((a, b) => Number(!!b.assigned) - Number(!!a.assigned) || Number(!!b.campMode) - Number(!!a.campMode))
            .slice(0, HOME)
        : []
    if (this.visitor && (!this.hasPerch || !grown.some(p => p.id === this.visitor?.pet?.id))) {
      const one = this.visitor
      one.x = one.tx = this.originX
      one.y = one.ty = this.originY
      this.visitor = undefined
    }
    const firstFlier = this.hasPerch && grown.find(p => canFly(p.species) && !p.campMode)
    // Keep an already visible animal in the same body, even if a littermate hatches or leaves.
    const available = grown.filter((p) => !this.home.some((o) => o.pet?.id === p.id))
    for (const [i, nest] of this.nests.entries()) {
      const pet = eggs[i]
      nest.mesh.visible = false
      if (!pet) {
        nest.species = undefined
        continue
      }
      this.dress(nest, pet.species, pet.grade, true)
      const [x, z] = inPen(EGG_NESTS[i][0], EGG_NESTS[i][1])
      nest.mesh.position.set(x, 0.1, z)
      nest.mesh.rotation.set(0.1, plot.angle + i, 0)
      nest.mesh.scale.setScalar(1.25)
    }
    for (const [i, one] of this.home.entries()) {
      const pet = grown.find((p) => p.id === one.pet?.id) ?? available.shift()
      const changed = one.pet?.campMode !== pet?.campMode
      const known = one.pet && pet && one.pet.id === pet.id
      one.pet = pet
      if (!pet) {
        one.species = undefined
        one.mesh.visible = false
        continue
      }
      this.dress(one, pet.species, pet.grade)
      one.size = petSize(pet)
      if (known) {
        if (changed) {
          one.recall = 0
          if (one.doing !== 'walk') one.left = 0
        }
        continue
      }
      one.recall = 0
      one.stop = pet === firstFlier ? gate : (i * 5) % pasture.length
      while ((firstFlier && pet !== firstFlier && one.stop === gate) ||
        this.home.some((o) => o !== one && o.pet && o.stop === one.stop))
        one.stop = (one.stop + 1) % pasture.length
      one.previous = -1
      one.doing = 'stand'
      one.speed = 0
      ;[one.x, one.y] = pasture[one.stop]!
      ;[one.tx, one.ty] = [one.x, one.y]
      one.yaw = firstFlier === pet && one.stop === gate ? Math.atan2(perchX - one.x, perchY - one.y) : one.seed * 9
      one.left = pet.campMode ? 0 : 2 + one.seed * 4
    }
  }
  /** Reserve a safe destination. Let a crossing companion pass before following. */
  private busy(one: Dweller, index: number, ax: number, ay: number) {
    const [x, y] = pasture[index]
    return this.home.some((o) => {
      if (o === one || !o.pet) return false
      const space = 0.48 * (o.size + one.size)
      return (
        o.stop === index ||
        lineDistance(o.x, o.y, ax, ay, x, y) < space ||
        lineDistance(o.tx, o.ty, ax, ay, x, y) < space ||
        lineDistance(x, y, o.x, o.y, o.tx, o.ty) < space
      )
    })
  }
  private stroll(one: Dweller, seek = false) {
    const route = seek
    const choices = route
      ? approach(one.stop, this.targetX, this.targetY, (index, start) => this.busy(one, index, ...pasture[start]))
      : trails[one.stop]!
    if (!choices.length) {
      if (one.recall > 4) one.recall = 4
      one.doing = 'sit'
      one.left = 0.55
      return
    }
    const start = route ? 0 : Math.floor(one.seed * choices.length)
    for (let i = 0; i < choices.length; i++) {
      const index = choices[(i + start) % choices.length]!
      if (!route && index === one.previous && i + 1 < choices.length) continue
      const [x, y] = pasture[index]!
      if (!route && this.busy(one, index, one.x, one.y)) continue
      one.previous = one.stop
      one.stop = index
      one.tx = x
      one.ty = y
      one.doing = 'walk'
      one.left = 12
      return
    }
    one.doing = 'stand'
    one.left = seek ? 0.4 : 1.5
  }

  private draw(body: Body, x: number, y: number, z: number, dt: number) {
    const { mesh, pose } = body
    mesh.visible = !!pose
    if (!pose) return
    mesh.position.set(x, z, y)
    mesh.rotation.y = body.yaw
    mesh.scale.setScalar(body.size)
    pose.update(body.mood, body.size, dt, body.uniforms.bones.value)
  }

  /** The one that came along. */
  private follow(pet: Companion, dt: number) {
    const body = this.friend,
      m = body.mood
    this.dress(body, pet.species, pet.build.grade)
    body.size = pet.size
    const turn = nearest(pet.heading - this.lastYaw) / Math.max(dt, 0.004)
    this.lastYaw = pet.heading
    this.turning = ease(this.turning, Math.max(-9, Math.min(9, turn)), dt, 9)
    body.yaw = pet.heading
    const speed = Math.hypot(pet.vx, pet.vy),
      { act, t } = pet
    const flier = pet.species === 'corbie' || pet.species === 'sparkwing'
    const during = (a: number) => (act === a ? 1 : 0)
    m.speed = ease(m.speed, act === PET_ACT.leap ? 6 : speed, dt, 13)
    m.turn = this.turning
    m.sit = ease(m.sit, !flier && act === PET_ACT.heel && pet.rest > 2.6 && pet.rest < 10 ? 1 : 0, dt, 6)
    m.lie = ease(m.lie, !flier && act === PET_ACT.heel && pet.rest >= 10 ? 1 : 0, dt, 5)
    m.leap = act === PET_ACT.leap ? Math.min(1, t / 0.27) : 0
    const bite =
      act === PET_ACT.leap
        ? t > 0.12
          ? 1
          : 0
        : act === PET_ACT.stoop
          ? t > 0.12 && t < 0.36
            ? 1
            : 0
          : act === PET_ACT.land
            ? Math.max(0, 1 - t * 5)
            : 0.5 * during(PET_ACT.guard)
    m.bite = ease(m.bite, bite, dt, 30)
    m.breath = ease(m.breath, act === PET_ACT.breathe && t > 0.12 && t < 0.7 ? 1 : 0, dt, 16)
    m.call = ease(m.call, act === PET_ACT.call && t < 0.72 ? 1 : 0, dt, 12)
    m.stoop = ease(m.stoop, during(PET_ACT.stoop) * (t < 0.34 ? 1 : 0), dt, 18)
    m.excite = ease(m.excite, Math.max(during(PET_ACT.charge), during(PET_ACT.chase), during(PET_ACT.guard)), dt, 10)
    m.look = pet.rest > 2 ? 0.7 * Math.sin(this.clock * 0.5) * (Math.sin(this.clock * 0.23) > 0 ? 1 : 0.2) : 0
    m.curious = ease(m.curious, pet.rest > 3 && Math.sin(this.clock * 0.61) > 0.86 ? 1 : 0, dt, 7)
    m.nod = ease(m.nod, pet.rest > 16 ? 0.7 : 0, dt, 2)
    // A follow-through on the actual killing pass. The original skeleton
    // stays in play and no second hit, cinematic or movement lock is needed.
    let lift = 0
    if (pet.finish > 0) {
      const wind = 1 - pet.finish, arch = Math.sin(Math.PI * wind)
      const flick = Math.sin(Math.PI * 2 * wind) * pet.finish
      switch (pet.species) {
        case 'mossling': // Spring clear, twist toward the landing.
          lift = .36 * arch
          body.yaw += .52 * flick
          m.leap = wind
          m.look = -.83 * flick
          break
        case 'grim': // Brace and wrench sideways, then let go.
          m.bite = Math.max(m.bite, arch)
          m.nod = .58 * flick
          m.look = 1.18 * Math.sin(wind * 10) * pet.finish
          body.yaw += .32 * flick
          break
        case 'corbie': // Bank out of the dive with talons raised.
          lift = .48 * arch
          m.turn += 6 * arch
          m.bite = Math.max(m.bite, arch * pet.finish)
          m.stoop *= pet.finish
          break
        case 'sparkwing': // Two staggered wing beats after a discharge.
          lift = .19 * Math.sin(4 * Math.PI * wind) * pet.finish
          m.excite = Math.max(m.excite, arch)
          m.turn -= 4 * flick
          break
        case 'knucker': // Trace the final breath up off the ground.
          m.nod -= .56 * arch
          m.look = -.48 * flick
          m.breath = Math.max(m.breath, arch * pet.finish)
          break
      }
    }
    this.draw(body, pet.x, pet.y, pet.z + lift, dt)
    this.shown.x = pet.x
    this.shown.y = pet.y
    this.shown.z = pet.z + lift
    this.shown.size = body.pose ? pet.size : 0
  }

  /** The bird keeps its place on the trail reserved until it is back on
   * the ground. No route through the pen or across another building. */
  private hasPerch = false
  private visitor?: Dweller
  private flown = 0
  private leave = 0
  private startYaw = 0
  private originX = 0
  private originY = 0

  private visitPerch(one: Dweller, dt: number) {
    const bird = one.species === 'corbie'
    const up = bird ? 1.48 : 1.19
    const down = bird ? 1.24 : 1.1
    if (!this.visitor) {
      this.visitor = one
      this.flown = 0
      this.leave = up + 4.5 + one.seed * 2
      this.startYaw = one.yaw
      this.originX = one.x
      this.originY = one.y
    }
    this.flown += dt
    const t = this.flown
    // A recall mid-flight still finishes the landing before pushing off.
    if (one.recall > 0 || one.pet?.campMode)
      this.leave = Math.min(this.leave, Math.max(up + 0.1, t))
    const returning = t >= this.leave
    const u = Math.min(1, returning ? (t - this.leave) / down : t / up)
    const m = one.mood
    const arc = Math.sin(Math.PI * u)
    const travel = smooth(0.13, 0.93, u)
    const across = returning ? 1 - travel : travel
    const dx = perchX - this.originX, dy = perchY - this.originY
    const bearing = Math.atan2(dx, dy)
    const inbound = this.startYaw + nearest(bearing - this.startYaw)
    // Face back into camp before folding. Bank away from the heat lamp.
    const outward = inbound + Math.PI
    one.yaw = returning
      ? outward - 0.21 * arc
      : this.startYaw + (inbound - this.startYaw) * smooth(0, 0.45, u) + Math.PI * smooth(0.48, 0.96, u)
    const bend = (returning ? -0.18 : 0.15) * arc * arc
    one.x = this.originX + across * dx - bend * dy
    one.y = this.originY + across * dy + bend * dx
    // The folded Sparkwing's pads sit 92 mm above its model origin at unit scale.
    const grip = PERCH.top - (bird ? 0 : 0.092 * one.size)
    const z = across * grip + (returning ? 0.58 : 0.7) * arc * arc
    m.fold = 1 - smooth(0, 0.21, u) + smooth(0.77, 1, u)
    m.turn = (returning ? -1.4 : 2.2) * arc
    m.speed = arc * (returning ? 3.2 : 2.4)
    m.excite = arc * arc
    m.sit = m.lie = 0
    m.nod = 0.32 * smooth(0.75, 0.92, u) * (1 - smooth(0.92, 1, u))
    m.look = 0.57 * Math.sin(t * 2.1) * m.fold
    m.curious = m.fold * smooth(0.25, 0.98, Math.sin(t * 3.2))
    this.draw(one, one.x, one.y, z, dt)
    if (returning && u === 1) {
      this.visitor = undefined
      one.doing = 'stand'
      one.left = one.speed = 0
      one.previous = one.stop
      one.tx = one.x = this.originX
      one.ty = one.y = this.originY
    }
  }

  private live(one: Dweller, i: number, dt: number) {
    if (!one.pet) return
    const m = one.mood
    const winged = canFly(one.species)
    one.recall = Math.max(0, one.recall - dt)
    const seek = one.recall > 0 || one.pet.campMode === 'follow'
    one.left -= dt
    if (this.visitor === one || (
      this.hasPerch && winged && !this.visitor && !seek && !one.pet.campMode &&
      one.stop === gate && one.previous !== gate && one.left <= 0 &&
      Math.hypot(one.x - one.tx, one.y - one.ty) < 0.02
    )) return this.visitPerch(one, dt)
    if (one.left <= 0) {
      const next = (one.seed = (one.seed * 16.37 + 0.391) % 1)
      if (seek) this.stroll(one, true)
      else if (one.pet.campMode === 'stay') {
        one.doing = next > 0.4 ? 'sit' : 'lie'
        one.left = 4 + next * 4
      } else if (one.doing !== 'walk' || next > (one.pet.young ? 0.25 : 0.52)) {
        this.stroll(one)
      } else {
        one.doing = next < 0.4 ? 'lie' : next < 0.75 ? 'sit' : 'stand'
        one.left = 1.8 + next * 5 + (one.doing === 'lie' ? 4 : 0)
      }
    }
    const dx = one.tx - one.x,
      dy = one.ty - one.y,
      d = Math.hypot(dx, dy)
    let pace = 0
    if (one.doing === 'walk') {
      const turn = nearest(Math.atan2(dx, dy) - one.yaw)
      m.turn = ease(m.turn, turn * 2, dt, 6)
      one.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, turn))
      pace =
        (seek ? (winged ? 2.45 : 2.08) : one.pet.young ? 1.15 : 0.8) *
        Math.min(1, d * 2) *
        Math.max(0, 1 - Math.abs(turn) * 1.6)
      if (d < 0.012) one.left = 0
    } else m.turn = ease(m.turn, 0, dt, 6)
    one.speed = ease(one.speed, pace, dt, 6)
    const step = Math.min(d, one.speed * dt)
    if (d > 0) {
      one.x += (dx * step) / d
      one.y += (dy * step) / d
    }
    const t = this.clock + i * 3.7
    m.speed = one.speed
    m.sit = ease(m.sit, one.doing === 'sit' ? 1 : 0, dt, 4)
    m.lie = ease(m.lie, one.doing === 'lie' ? 1 : 0, dt, 3)
    // Winged ones hop from place to place and fold up when they land.
    m.fold = winged ? ease(m.fold, one.doing === 'walk' && d > 0.2 ? 0 : 1, dt, 5) : 0
    m.look = 0.65 * Math.sin(t * 0.43) * (one.doing === 'lie' ? 0.3 : 1)
    m.curious = ease(m.curious, Math.sin(t * 0.53) > 0.88 ? 1 : 0, dt, 6)
    m.nod = ease(m.nod, one.doing === 'lie' && Math.sin(t * 0.19) > -0.3 ? 0.75 : 0, dt, 2)
    m.excite = ease(m.excite, one.pet.young && one.doing === 'stand' ? 1 : 0, dt, 4)
    this.draw(one, one.x, one.y, bridgeHeight(one.x, one.y) + (winged ? (1 - m.fold) * 0.55 : 0), dt)
  }

  /** The spirit beasts run where the simulation strikes. */
  expedition(sim: Pick<CombatSim, 'call'> & { pet: Companion; player: { x: number; y: number } }, dt: number) {
    this.clock += dt
    this.follow(sim.pet, dt)
    this.haunt(sim, dt)
  }
  private haunt(sim: Pick<CombatSim, 'call'> & { player: { x: number; y: number } }, dt: number) {
    const run = sim.call,
      count = run.id ? (GHOSTS[run.id] ?? 0) : 0
    const species = this.friend.species
    this.spirits.visible = false
    this.spirits.count = 0
    if (!count || !species || !this.friend.pose) {
      for (const one of this.trail) one.fresh = true
      return
    }
    if (this.spirits.geometry !== this.friend.mesh.geometry) {
      this.spirits.geometry = this.friend.mesh.geometry
      this.spiritPose = undefined
    }
    if (!this.spiritPose) {
      void petSkin(species).then((skin) => (this.spiritPose = new PetPose(species, skin.rest)))
      return
    }
    const fox = run.id === 'foxfire'
    this.spiritBones.tint.value.set(PETS[species].tint)
    this.spiritMood.speed = fox ? 8.5 : 4
    this.spiritMood.excite = 0.4
    this.spiritMood.bite = fox ? 0.5 : 0
    this.spiritPose.update(this.spiritMood, 1, dt, this.spiritBones.bones.value)
    const whole = fox ? 126 : 312
    const light = Math.min(1, run.t / 12) * Math.min(1, Math.max(0, (whole - run.t) / 22))
    for (let i = 0; i < count; i++) {
      const one = this.trail[i]!
      ghostAt(run, i, sim.player.x, sim.player.y, this.spot)
      const dx = this.spot.x - one.x,
        dy = this.spot.y - one.y
      if (one.fresh) one.yaw = Math.atan2(this.spot.x - run.x, this.spot.y - run.y)
      else if (Math.hypot(dx, dy) > 0.004) one.yaw += nearest(Math.atan2(dx, dy) - one.yaw) * Math.min(1, dt * 16)
      one.fresh = false
      one.x = this.spot.x
      one.y = this.spot.y
      this.at.position.set(one.x, this.spot.z, one.y)
      this.at.rotation.set(0, one.yaw, fox ? 0 : i % 3 === 1 ? 0.35 : -0.35)
      this.at.scale.setScalar((fox ? 1.25 : 0.95) * run.area)
      this.at.updateMatrix()
      this.spirits.setMatrixAt(i, this.at.matrix)
      this.spirits.setColorAt(i, this.tone.setScalar(light))
    }
    this.spirits.count = count
    uploadBatch(this.spirits)
    this.spirits.visible = true
  }

  update(sim: CombatSim | undefined, dt: number, camp = !!sim?.inCamp) {
    this.clock += dt
    if (camp && sim) {
      this.targetX = sim.player.x
      this.targetY = sim.player.y
    }
    if (sim?.pet && (!camp || !this.home.some((o) => o.pet?.assigned))) this.follow(sim.pet, dt)
    else {
      this.friend.mesh.visible = false
      this.shown.size = 0
    }
    if (sim) this.haunt(sim, dt)
    for (const [i, one] of this.home.entries())
      if (camp) this.live(one, i, dt)
      else one.mesh.visible = false
    for (const nest of this.nests) nest.mesh.visible = camp && !!nest.species && nest.mesh.geometry !== this.blank
  }
  clear() {
    for (const one of [this.friend, ...this.home, ...this.nests]) one.mesh.visible = false
    this.spirits.visible = false
    this.spirits.count = 0
    this.shown.size = 0
  }
  dispose() {
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      ;(o.material as THREE.Material).dispose()
      o.customDepthMaterial?.dispose()
    })
    this.blank.dispose()
    this.spirits.dispose()
  }
}
