import { MathUtils, Object3D, Vector3, type InstancedMesh } from 'three'
import { uploadBatch } from './instanceUpload.ts'
import { contactFrames, type RingDuel } from './ringbreaker.ts'
import type { RingBody } from './ringBody.ts'
import type { Performance } from './ringCamera.ts'

const { min, max, sin, cos, atan2, sqrt, PI } = Math
const { smoothstep: ease } = MathUtils
const floor = .053
const gravity = 15
const bank = 55
const step = 9

/** Two independent channels in RingView's single blood batch. Emissions take
 * the head position at their birth. In flight, neither the moving neck nor
 * the camera can drag them around. The closed form also works at low FPS. */
export class RingBurst {
  private readonly drop = new Object3D()
  private readonly data = new Float32Array(2 * bank * step)
  private readonly opened = [-1, -1]
  private readonly angle = [0,0]
  private readonly last = [new Vector3(),new Vector3()]
  private readonly emitters = [new Vector3(),new Vector3()]
  private readonly next = [0,0]
  private time = -1
  private owner?: RingDuel
  private release(k: number, anchor: Vector3, now: number, weight: number) {
    const shot = k === 1
    const age = now - this.opened[k]
    const before = this.last[k]
    for (let i=this.next[k]; i<bank; i++) {
      // The wrist draws the blade out on the third pulse. A shot instead
      // expels a short, narrow cone with a smaller splash back at the muzzle.
      const pulse = shot ? (i<39 ? 0 : 1) : i<22 ? 0 : i<39 ? 1 : 2
      const first = shot ? (pulse ? 39 : 0) : pulse===0 ? 0 : pulse===1 ? 22 : 39
      const delay = pulse * (shot ? 7 : 13) + (i-first) * (shot ? .135 : .31)
      if (age < delay) break
      const slot = (k*bank + i)*step, data = this.data
      const fan = 2*((i*.618033989+.26)%1)-1
      const fleck = cos(i*14.14 + k)
      const entry = shot && i%5 === 4
      const side = i%2 ? 1 : -1
      const direction = this.angle[k]+(shot
        ? (entry ? PI + .68*fan : .21*fan)
        : side * (1.1 + .21 * fan + .27*pulse))
      const force = (1-pulse*(shot ? .66 : .31))*weight
      const v = (shot ? entry ? 1.28 : 4.65 : 3.04) * (.93 + .25*fleck) * force
      const lift = (shot ? 1.02 + 1.41*sin(4*i) : 3.76 + 1.24*fan) * force
      const lag = max(0,age-delay)
      const t = now > this.time && this.time >= 0 ? 1-min(1,lag/(now-this.time)) : 1
      data[slot] = before.x + (anchor.x-before.x)*t
      data[slot+1] = max(floor,before.y + (anchor.y-before.y)*t)
      data[slot+2] = before.z + (anchor.z-before.z)*t
      data[slot+3] = direction
      data[slot+4] = v
      data[slot+5] = lift
      data[slot+6] = now-lag
      data[slot+7] = (lift+sqrt(lift*lift + 2*gravity*(data[slot+1]-floor)))/gravity
      data[slot+8] = (.61+.28*fleck) * (1-.15*pulse) * (entry ? .8 : 1)
      this.next[k]++
    }
  }
  update(mesh: InstancedMesh, d: RingDuel, body: Pick<RingBody,'neck'|'visor'>, liv: Performance | undefined,
    blood: number, quiet: boolean) {
    mesh.count = 0
    const dead = d.mode === 'dead'
    if (!d.finishing && !dead) return
    if (this.owner !== d) {
      this.owner = d
      this.time = -1
      this.opened.fill(-1)
      this.next.fill(0)
    }
    const now = d.beat.time + (dead ? d.age : 0)
    const fade = dead ? 1-ease(d.age,72,178) : 1
    const strength = sqrt(MathUtils.clamp(blood,0,1.56))*fade
    if (!strength) {
      // Turning blood off discards existing trails without replaying them.
      for (let k=0;k<2;k++)
        if (d.phase > k+2 || (d.phase === k+2 && d.moving && d.age >= contactFrames[k+2])) this.opened[k] = -2
      this.next.fill(0)
      this.time = now
      return
    }
    for (let k=0;k<2;k++) {
      const anchor = k ? body.visor : body.neck
      const contact = contactFrames[k+2]
      if (liv && d.moving && d.phase === k+2 && d.age >= contact && this.opened[k] === -1) {
        const source = k ? liv.muzzle : liv.hero
        this.opened[k] = d.impactOn < 0 ? now : d.impactOn
        const lag = now - this.opened[k]
        const t = now > this.time && this.time >= 0 ? min(1,lag/(now-this.time)) : 0
        const old = this.last[k], emitter = this.emitters[k]
        this.angle[k] = atan2((anchor.x-source.x)*(1-t)+(old.x-emitter.x)*t,
          (anchor.z-source.z)*(1-t)+(old.z-emitter.z)*t)
      }
      if (this.opened[k] >= 0) {
        this.release(k,anchor,now,quiet ? .68 : 1)
        this.draw(mesh,k,now,strength,quiet)
      }
      this.last[k].copy(anchor)
      if (liv) this.emitters[k].copy(k ? liv.muzzle : liv.hero)
    }
    this.time = now
    uploadBatch(mesh)
  }
  private draw(mesh: InstancedMesh, k: number, now: number, strength: number, quiet: boolean) {
    const data = this.data, o = this.drop
    for (let i=0; i<this.next[k]; i++) {
      if (quiet && i%2) continue
      const j = (k*bank+i)*step
      const a = data[j+3], v = data[j+4], rise = data[j+5]
      const age = max(0,(now-data[j+6])/60)
      const t = min(age,data[j+7])
      const wet = age >= data[j+7]
      o.position.set(data[j] + sin(a)*t*v, wet ? floor : data[j+1] + t*(rise-.5*gravity*t), data[j+2]+cos(a)*t*v)
      if (wet) {
        // Solve for first ground contact once. The decal blooms without
        // continuing to slide along the old parabolic path.
        const bloom = ease(age-t,0,.24)
        o.scale.set(1.3+bloom,.18,2.1+bloom+v*.25)
      } else o.scale.set(.79,.79,1.28+.47*Math.hypot(v,rise-gravity*t))
      o.scale.multiplyScalar(strength*data[j+8])
      o.rotation.set(wet ? 0 : -atan2(rise-gravity*t,v),a,0,'YXZ')
      o.updateMatrix()
      mesh.setMatrixAt(mesh.count++,o.matrix)
    }
  }
}
