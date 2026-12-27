import { BufferAttribute, MathUtils, type BufferGeometry, type Group, type Mesh, type Object3D } from 'three'

/** One paid construction phase. The kit supplies its assembly order. The
 * renderer can keep each timber and stone in its permanent material batch
 * while it settles, rather than issuing a draw call per board or roof tile. */
export class HouseRaise {
  // A paused job can discard the source parts as soon as they are merged.
  private readonly order = new WeakMap<Object3D, number>()
  private readonly move: ((progress: number) => void)[] = []
  private readonly duration: number
  private started = 0

  constructor(group: Group, previous: number) {
    const fresh = group.children.filter(item => !item.userData.sign && item.userData.stage > previous)
    // The working parts, installed last, also sit at the end of the forge's buffers.
    if (group.name === 'forge') fresh.sort((a,b) => Number(!!a.userData.drive) - Number(!!b.userData.drive))
    fresh.forEach((item, i) => this.order.set(item, i / fresh.length))
    // Three hammer blows take 1.26 seconds. Always land before the next
    // phase, even on a large roof, with a short beat for the wood to settle.
    this.duration = Math.min(1.13, .78 + fresh.length * .006)
  }

  /** Preserves the order within a material. The old house is a constant
   * prefix. Only the moving band of this course needs a vertex upload. */
  batch(geometry: BufferGeometry, parts: readonly Mesh[]) {
    const spans: {start: number; end: number; when: number; lift: number}[] = []
    let offset = 0
    for (const part of parts) {
      const end = offset + part.geometry.attributes.position.count
      const when = this.order.get(part)
      if (when !== undefined) spans.push({start:offset, end, when, lift:0})
      offset = end
    }
    if (!spans.length) return
    const start = spans[0].start, end = spans[spans.length-1].end
    const attr = geometry.attributes.position as BufferAttribute
    const y = new Float32Array(end-start)
    for (let i=start; i<end; ++i) y[i-start] = attr.getY(i)
    let seated = 0
    this.move.push(progress => {
      let visible = seated ? spans[seated-1].end : start
      let first = end, last = 0
      for (let i=seated; i<spans.length; ++i) {
        const part = spans[i]
        if (progress <= part.when) break
        const rise = lift(progress - part.when)
        visible = part.end
        if (!rise) seated = i+1
        if (rise === part.lift) continue
        part.lift = rise
        first = Math.min(first, part.start)
        last = part.end
        for (let j=part.start; j<part.end; ++j) attr.setY(j, y[j-start]+rise)
      }
      geometry.setDrawRange(0, visible)
      if (last > first) {
        // An off-screen house can still have an upload pending.
        const pending = attr.updateRanges[0]
        if (pending) {
          const until = Math.max(last*3, pending.start + pending.count)
          pending.start = Math.min(pending.start, first*3)
          pending.count = until - pending.start
        } else attr.addUpdateRange(first*3, (last-first)*3)
        attr.needsUpdate = true
      }
    })
  }

  /** Loose pieces, lamps and effects keep their own motion once placed. */
  begin(group: Group, started: number) {
    this.started = started
    for (const item of group.children) {
      const when = this.order.get(item)
      if (when === undefined) continue
      const y = item.position.y
      this.move.push(progress => {
        item.visible = progress > when
        if (item.visible && !item.userData.live) item.position.y = y + lift(progress - when)
      })
    }
    this.update(this.started)
  }

  update(now: number) {
    const progress = MathUtils.clamp((now-this.started)/this.duration, 0, 1)
    for (const move of this.move) move(progress * 1.27)
    return progress === 1
  }
}

// A short downward stroke with a small settling rebound on contact.
function lift(age: number) {
  if (age >= .27) return 0
  if (age < .20) return .32 * (1 - (age / .20) ** 2)
  const t = (age-.20)/.07
  return .014 * 4 * t * (1-t)
}
