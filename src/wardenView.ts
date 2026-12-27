import * as T from 'three'
import type { CombatSim } from './combat.ts'
import { fitShot, promptHeight, type Mark } from './ringCamera.ts'
import { sight } from './visibility.ts'
import { rites, WardenFinale } from './wardenFinale.ts'

// Sample an independent clock once per shot, never mutate the live prompt or
// advance the battle. Heading and arena translation are applied only after fit.
function frameRite(f: WardenFinale, camera: T.PerspectiveCamera, eye: T.Vector3, target: T.Vector3) {
  const close = f.phase >= 2
  const h = f.rite.height
  const marks: Mark[] = [
    [0, 0, 0],
    [0, h, 0],
    [0, h * 0.87, 0],
    [0, 1.1, 0],
  ]
  const probe = new WardenFinale(f.stage, f.foe, { x: f.foe.x, y: f.foe.y + f.distance }, f.blow)
  probe.phase = close ? 3 : 1
  const end = close ? f.rite.hit * 2 + 44 : f.rite.wind
  for (let i = 0; i <= end; i++) {
    probe.age = i
    const p = probe.pose()
    const dx = p.x - probe.x,
      dz = p.y - probe.y,
      y = p.height
    const c = Math.cos(p.orbit),
      sn = Math.sin(p.orbit)
    // Feet, chest, crown and the swept reach of both grip and blade. The blade
    // extends forward (towards the boss) along negative local Z.
    marks.push([dx, y, dz], [dx, y + 1, dz], [dx, y + 1.88, dz])
    for (const sign of [-1, 1]) {
      marks.push([dx + sign * 0.34 * c, y + 0.12, dz - sign * 0.34 * sn])
    }
    // Extrema in Liv's local frame, measured from the weapon tracks. Include
    // the overhead wind-up on the ice and the far side of the follow-through.
    if (f.stage !== 2) {
      const high = f.stage === 3 ? 2.71 : 2
      const grip = (lateral: number, lift: number, reach: number) =>
        marks.push([dx - lateral * c - reach * sn, y + lift, dz + lateral * sn - reach * c])
      grip(1.55, 1.4, 0)
      grip(1.55, 1.4, 0.98)
      grip(0.55, high, 0.52)
      if (close) {
        grip(-0.96, 0.45, 1.32)
        grip(0, 1.4, 1.35)
        grip(1.23, high, 0)
      }
    }
    if (f.stage === 2) marks.push([sn * 1.57, 2.19, c * 1.57])
  }
  const orbit = probe.pose().orbit
  const axis = close ? orbit : orbit * 0.5
  const angles = (close ? [1.55, 1.31, 1.79, 1.08] : [1.33, 1.62, 1.04, 0.86]).map((a) => axis + f.rite.side * a)
  const elevation = f.stage === 3 && close ? [-0.12, 0, 0.13] : f.stage === 4 ? [0.39, 0.24, 0.5] : [0.12, 0.29, 0.45]
  fitShot(camera, marks, angles, elevation, f.angle, f.x, f.y, eye, target)
}

function ray(mesh: T.Mesh, a: T.Vector3, b: T.Vector3, flash: number) {
  mesh.position.lerpVectors(a, b, 0.5)
  mesh.scale.set(flash, flash, a.distanceTo(b))
  mesh.lookAt(b)
}

// A single translucent crest substitutes for separate full rings at the kill.
function shockFront() {
  const geo = new T.RingGeometry(0.78, 1, 72, 3).rotateX(-Math.PI / 2)
  const colour = []
  for (const alpha of [0, 0.11, 0.94, 0]) {
    for (let i = 0; i <= 72; i++) colour.push(1, 1, 1, alpha)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colour, 4))
  return geo
}

// Each ritual has different props. Their silhouettes and metal bands are cut
// into the geometry, so there is no second shell to shade or sort.
function relief(stage: number) {
  const profile = stage === 2
    ? [[0, -0.5], [0.2, 0.06], [0.19, 0.13], [0.08, 0.41], [0, 0.48]]
    : stage === 3
      ? [[0, -0.4], [0.12, -0.29], [0.1, 0.06], [0, 0.46]]
      : [[0.21, -0.16], [0.23, -0.13], [0.18, -0.09], [0.12, 0.12], [0.07, 0.17], [0, 0.17]]
  const geom = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), stage === 4 ? 10 : 6)
  const position = geom.getAttribute('position')
  const colour = []
  for (let i = 0; i < position.count; i++) {
    const row = i % profile.length
    const light = (stage === 4 ? [0.21, 1, 0.38, 0.68, 0.93, 0.42]
      : stage === 2 ? [0.13, 1, 0.57, 0.92, 1] : [0.09, 0.27, 0.72, 1])[row]
    colour.push(light, light, light)
    if (stage === 3) position.setX(i, position.getX(i) + 0.14 * position.getY(i))
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  if (stage === 2) geom.scale(1, 1, 0.64)
  return geom
}

const ease = T.MathUtils.smoothstep
export class WardenView {
  readonly root = new T.Group()
  private jewel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.4, flatShading: true })
  private gold = new T.MeshStandardMaterial({ vertexColors: true, color: 0xd19248, metalness: 0.61, roughness: 0.34 })
  private light = new T.MeshBasicMaterial({ toneMapped: false })
  private frame = new T.Group()
  private pulse = new T.Mesh(
    shockFront(),
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending }),
  )
  private beam = new T.Mesh(new T.CylinderGeometry(0.025, 0.013, 1, 8).rotateX(Math.PI / 2), this.light)
  private parts: T.Object3D[] = []
  private batches: T.InstancedMesh[] = []
  private stage = 0
  private eye = new T.Vector3()
  private target = new T.Vector3()
  private refraction = this.beam.clone()
  private glass = new T.Vector3()
  private shot = -1
  private aspect = 0
  private fov = 0
  private height = 0
  private cast = new T.Vector3()
  private origin = new T.Vector3()
  private fired = false
  private previous?: WardenFinale
  private clock = 0
  constructor(scene: T.Scene) {
    scene.add(this.root)
    this.root.visible = false
    this.root.add(this.frame, this.pulse, this.beam, this.refraction)
  }
  private build(stage: number) {
    this.stage = stage
    const rite = rites[stage - 1]
    this.light.color.set(rite.colour).multiplyScalar(2.2)
    this.pulse.material.color.set(rite.colour)
    this.jewel.color.set(rite.colour)
    this.jewel.emissive.set(rite.colour).multiplyScalar(0.24)
    for (const mesh of this.batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    this.frame.clear()
    this.parts.length = this.batches.length = 0
    // The Ossuary King has a modelled crown and mace. Keep the silhouette clear.
    if (stage === 1) return
    const count = stage === 2 ? 5 : stage === 3 ? 12 : 4
    const inset = new T.OctahedronGeometry(0.05).translate(stage === 3 ? 0.06 : 0, stage === 2 ? 0.46 : stage === 3 ? 0.43 : -0.17, 0)
    this.batches.push(
      new T.InstancedMesh(relief(stage), stage === 4 ? this.gold : this.jewel, count),
      new T.InstancedMesh(inset, this.light, count),
    )
    for (const mesh of this.batches) {
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 8)
      this.frame.add(mesh)
    }
    for (let i = 0; i < count; i++) {
      const part = new T.Object3D()
      part.matrixAutoUpdate = false
      this.parts.push(part)
      this.frame.add(part)
    }
  }
  private poseProps(f: WardenFinale, h: number, dt: number, beat: number, t: number) {
    for (let i = 0; i < this.parts.length; i++) {
      const o = this.parts[i]
      const a = (2 * Math.PI * i) / this.parts.length
      const r = 1.02 + 0.06 * Math.sin(t * 3 + i)
      const spin = a + t * 0.65
      if (this.stage === 2) {
        const u = (i - 2) * 0.59
        o.position.set(Math.sin(u) * r, h * 0.8 + Math.cos(u) * 1.12, -0.94)
        o.rotation.set(0, spin, -u)
        if (i === 2) {
          // Carry the central facet around the head, then hold it on the sightline.
          const turn = f.prep
          const prism = f.prism
          const dx = prism.x - f.x,
            dz = prism.y - f.y
          this.glass.set(0, prism.z, Math.hypot(dx, dz))
          o.position.lerp(this.glass, turn)
          o.position.x -= 1.28 * Math.sin(Math.PI * turn)
          o.rotation.y = T.MathUtils.lerp((a + this.clock * 0.65) % (2 * Math.PI), Math.PI + 0.32, turn)
        }
      } else if (this.stage === 3) {
        o.position.set(
          Math.cos(spin) * r,
          0.39 + h * (0.12 + 0.05 * Math.sin(t * 2 + a)) + 0.4 * beat,
          Math.sin(spin) * r,
        )
        o.rotation.set(0.16 * Math.sin(spin), spin, -Math.cos(spin) * 0.45)
      } else {
        o.position.set(Math.sin(a + 0.78) * 1.62, 2.4 + Math.sin(a + t * 3) * 0.14, Math.cos(a + 0.78) * 0.97)
        o.rotation.set(0, a, 0.5 * Math.sin(t * 5 + i))
      }
      // The active facet must remain on both rays until the flash has decayed.
      const flight = this.stage === 2 && i === 2 ? dt - 0.19 : dt
      if (flight > 0) {
        const v = 2 + i % 4
        const base = 0.14
        const landing = (v + Math.sqrt(v * v + 36 * (o.position.y - base))) / 18
        const air = Math.min(flight, landing)
        const bounce = Math.min(0.18, flight - air)
        const slide = air + bounce * (1 - bounce / 0.36)
        o.position.x += Math.cos(a) * slide * 3.1
        o.position.z += Math.sin(a) * slide * 2.7
        o.position.y += (v - 9 * air) * air + 9 * bounce * (0.18 - bounce)
        o.rotation.x += slide * (i % 2 ? 7 : -5)
      }
      o.scale.setScalar(ease(f.clock, 0, 18) * (1 - ease(dt, 0.82, 1.37)))
      o.updateMatrix()
      this.batches[0].setMatrixAt(i, o.matrix)
      this.batches[1].setMatrixAt(i, o.matrix)
    }
    for (const mesh of this.batches) mesh.instanceMatrix.needsUpdate = true
  }
  sync(
    sim: CombatSim | undefined,
    camera: T.PerspectiveCamera,
    quiet: boolean,
    shake: boolean,
    muzzle: Readonly<T.Vector3>,
  ) {
    const f = sim?.finale
    if (this.previous && !f) sight.duel.value.w = 0
    this.root.visible = !!f
    if (!sim || !f) {
      this.previous = undefined
      return
    }
    if (this.stage !== f.stage) this.build(f.stage)
    if (this.previous !== f) {
      this.fired = false
      this.shot = -1
      this.previous = f
      this.clock = sim.elapsed
    }
    const { x, y } = f
    const dt = Math.max(0, f.sinceHit) / 60
    const motion = f.pose()
    const flash = Math.max(0, 1 - dt * 3)
    const beat = f.prep + f.follow
    this.frame.position.set(x, 0, y)
    this.frame.rotation.y = motion.orbit
    this.frame.visible = this.parts.length > 0 && dt < 1.37
    if (this.frame.visible) this.poseProps(f, f.rite.height, dt, beat, this.clock + beat)
    this.pulse.visible = dt > 0 && dt < 0.62
    this.beam.visible = this.refraction.visible = false
    this.pulse.position.set(x, 0.058, y)
    this.pulse.scale.setScalar(0.45 + 5.4 * ease(dt, 0, 0.63))
    this.pulse.material.opacity = 0.8 * (1 - ease(dt, 0.1, 0.61))
    if (f.stage === 2 && f.struck && dt < 0.19) {
      this.beam.visible = this.refraction.visible = true
      if (!this.fired) this.origin.copy(muzzle)
      this.fired = true
      const prism = f.prism,
        hit = f.contact
      this.glass.set(prism.x, prism.z, prism.y)
      ray(this.beam, this.origin, this.glass, flash)
      ray(this.refraction, this.glass, this.cast.set(hit.x, hit.z, hit.y), flash)
    }
    const shot = Number(f.phase >= 2)
    if (
      this.shot !== shot ||
      this.aspect !== camera.aspect ||
      this.fov !== camera.getEffectiveFOV() ||
      this.height !== promptHeight()
    ) {
      this.shot = shot
      this.aspect = camera.aspect
      this.fov = camera.getEffectiveFOV()
      this.height = promptHeight()
      frameRite(f, camera, this.eye, this.target)
    }
    camera.position.copy(this.eye)
    if (!quiet) {
      const dolly = shot ? 0.08 * (1 - f.follow) + 0.13 * ease(dt, 0.22, 1.52) : 0.1 * (1 - f.prep)
      camera.position.lerp(this.target, -dolly)
      if (shake && dt > 0) camera.position.y += 0.07 * flash * Math.sin(dt * 68)
    }
    camera.lookAt(this.target)
    sight.duel.value.set(this.target.x, this.target.y, this.target.z, 1)
  }
}
