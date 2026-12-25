import * as T from 'three'
import { sight } from './visibility.ts'
import type { RingBody } from './ringBody.ts'
import type { RingDuel } from './ringbreaker.ts'
import type { Actors } from './actors.ts'
const { smoothstep: s, lerp: mix } = T.MathUtils
const { cos, sin, exp, max } = Math
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export type Performance = ReturnType<Actors['finishPose']>
export const hit = (age: number, at: number, k = 0.14) => (age < at ? 0 : exp((at - age) * k))

/** Actor-relative camera marks. Movement follows the action, not the time spent reading a prompt. */
export class RingCamera {
  eye = v()
  target = v()
  weight = 0
  private roll = 0
  private kick = 0
  private view?: RingDuel
  private fog?: T.FogExp2
  private density = 0
  private tint = new T.Color()
  private haze = new T.Color(0x364950)
  restore() {
    if (this.fog) {
      this.fog.color.copy(this.tint)
      this.fog.density = this.density
      this.fog = undefined
    }
    sight.duel.value.w = 0
  }
  clear() {
    this.restore()
    this.weight = 0
    this.view = undefined
  }
  frame(
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    d: RingDuel,
    b: RingBody,
    liv: Performance | undefined,
    quiet: boolean,
    shake: boolean,
  ) {
    this.restore()
    if (this.view !== d) {
      this.view = d
      this.weight = 0
    }
    const e = d.foe ?? d.remains
    const a = d.face,
      c = cos(a),
      sn = sin(a)
    const world = (x: number, y: number, z: number) => v(e.x + x * c + z * sn, y, e.y + z * c - x * sn)
    const t = d.moving ? d.age : 0,
      age = d.age
    const tall = 1 - s(camera.aspect, 0.48, 1.35)
    // Keep eyes and the point of contact above the lower safe area reserved for the prompt.
    const compose = (point: T.Vector3, x: number, y: number, z: number, pad: number, roll = 0) => {
      this.target.copy(point)
      this.eye
        .set(x * c + z * sn, y, z * c - x * sn)
        .multiplyScalar(1 + pad * tall)
        .add(point)
      this.eye.y = max(0.34, this.eye.y)
      this.roll = roll
    }
    this.kick = 0
    if (d.mode === 'rise') {
      this.weight = s(age, 0, 23)
      const burst = s(age, 71, 166),
        stand = s(age, 137, 202)
      const pit = world(0.26, 0.26 + burst * 1.73, 0)
      const face = b.visor.clone()
      face.y = max(1.5, face.y)
      if (age < 119) {
        // Skim the broken ground, then follow the hand through the dust.
        const track = s(age, 16, 104)
        pit.lerp(b.hand, 0.28 * s(age, 25, 48) * (1 - s(age, 75, 104)))
        pit.y = max(0.34, pit.y)
        compose(pit, 2.1 - track * 2.7, 0.86 - 0.55 * track, 4.55 - track * 1.23, 0.29, -0.024 * track)
      } else if (age < 193 && !quiet) {
        const lift = s(age, 119, 193)
        // The reveal is filmed across his chest, at the height of a human shoulder.
        face.y -= 0.24
        compose(face, -1.69 + lift * 2.55, -0.77 - lift * 0.39, 3.54 - lift * 1.63, 0.32, 0.022 * (1 - lift))
      } else {
        const push = s(age, 193, 245)
        compose(world(0, 1.94 + stand * 0.34, 0), 1.46 - push * 0.82, -1.31, 5.48 + 0.65 * push, 0.35)
      }
      this.kick = hit(age, 46) * 0.085 + hit(age, 118) * 0.14 + hit(age, 218) * 0.18
    } else if (liv) {
      this.weight = 1
      const center = liv.hero.clone()
      center.y += 1.02
      const motion = sin(d.clock * 0.026) * 0.048
      if (d.phase === 0) {
        const launch = s(t, 6, 56),
          up = s(t, 29, 77)
        const focus = center.lerp(b.neck, 0.41 - 0.2 * launch)
        const angle = 0.36 + launch * 1.12 + up * 0.71
        const reach = 4.96 - 1.42 * up
        compose(
          focus,
          sin(angle) * reach,
          -0.47 + up * 1.38 + motion,
          cos(angle) * reach,
          0.34,
          -0.037 * sin(Math.PI * launch),
        )
        this.kick = hit(t, 63) * 0.06
      } else if (d.phase === 1) {
        const fall = s(t, 36, 81),
          blow = s(t, 3, 22)
        const focus = center.lerp(b.neck, 0.39)
        focus.y -= 0.15
        compose(
          focus,
          2.88 + fall * 0.33 - 0.47 * blow,
          1.14 + fall * 1.32,
          -1.97 - fall * 0.55,
          0.36,
          0.04 * blow - 0.08 * fall,
        )
        this.kick = 0.15 * hit(t, 22) + 0.22 * hit(t, 76)
      } else if (d.phase === 2) {
        const lean = s(t, 5, 30) - s(t, 40, 74)
        const focus = center.lerp(b.neck, 0.5 + 0.2 * lean)
        focus.y += 0.1 - 0.2 * lean
        compose(focus, -0.38 + motion, 0.88 + lean * 0.33, -2.62 + 0.58 * lean, 0.59, -0.018 - 0.044 * lean)
        this.kick = hit(t, 30) * 0.095
      } else {
        // Profile on the trigger, then pull away as Liv recovers her footing.
        const lock = s(t, 0, 21),
          away = s(t, 41, 117)
        const focus = center.lerp(b.visor, 0.53 + 0.14 * lock - 0.21 * away)
        focus.y += 0.06
        compose(focus, 1.18 + away * 1.12, 1.21 + away * 2, -1.47 + 0.28 * lock - away * 1.76, 0.46, 0.028 * (1 - away))
        this.kick = hit(t, 23, 0.19) * 0.14
      }
    } else if (d.mode === 'dead' || d.mode === 'hunt') {
      if (this.weight > 0) this.weight = 1 - s(age, 0, d.mode === 'dead' ? 38 : 27)
      if (this.weight < 0.002) this.weight = 0
    } else this.weight = 0
    if (this.weight <= 0) return
    if (quiet) {
      const standing = d.mode === 'rise' || (liv && d.phase < 2)
      if (d.cinematic) compose(this.target.clone(), standing ? 3 : 1, standing ? 0.48 : 2, standing ? 5.4 : -3.6, 0.38)
      this.kick = this.roll = 0
    }
    if (!shake) this.kick = 0
    const w = this.weight
    const original = camera.quaternion.clone()
    camera.position.lerp(this.eye, w)
    camera.position.y += this.kick * sin(d.clock * 1.77)
    camera.position.x += this.kick * 0.58 * cos(d.clock * 1.21)
    camera.lookAt(this.target)
    camera.rotateZ(this.roll + this.kick * 0.12)
    camera.quaternion.slerp(original, 1 - w)
    sight.duel.value.set(this.target.x, this.target.y, this.target.z, w)
    // A cold layer of fog isolates the foreground. Preserve the world's own weather afterwards.
    if (scene.fog instanceof T.FogExp2) {
      this.fog = scene.fog
      this.tint.copy(this.fog.color)
      this.density = this.fog.density
      this.fog.color.lerp(this.haze, w * 0.76)
      this.fog.density = mix(this.density, 0.095, w)
    }
  }
}
