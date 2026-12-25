import {
  DynamicDrawUsage,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  type InstancedBufferGeometry,
} from 'three'

/** Sequential writes into one section of the particle attributes. A wrap dirties
 * two short spans, not the untouched slots between the first and last write. */
export class EffectRing {
  private readonly size: number
  private readonly base: number
  private pending = 0
  next = 0
  live = 0
  changed = false

  constructor(size: number, base = 0) {
    this.size = size
    this.base = base
  }

  take() {
    const i = this.next
    this.next = i + 1 === this.size ? 0 : i + 1
    if (this.live < this.size) this.live++
    if (this.pending < this.size) this.pending++
    this.changed = true
    return this.base + i
  }

  /** A hidden frame can be skipped. Retain pending slots until WebGL actually uploads them. */
  uploaded() {
    this.pending = 0
  }

  ranges(row: InstancedInterleavedBuffer) {
    const n = this.pending
    if (!n) return
    const width = row.stride
    if (n === this.size) row.addUpdateRange(this.base * width, this.size * width)
    else {
      const first = this.next - n
      if (first < 0) row.addUpdateRange((this.base + this.size + first) * width, -first * width)
      if (this.next) row.addUpdateRange((this.base + Math.max(0, first)) * width, Math.min(n, this.next) * width)
    }
  }

  clear(erase = false) {
    this.live = this.next = 0
    this.pending = erase ? this.size : 0
    this.changed = erase
  }
}

/** These four vec4s always change together. Keep each particle in one 64-byte
 * record so each contiguous interval needs only one WebGL transfer. */
export function effectBuffer(
  geometry: InstancedBufferGeometry,
  count: number,
  names: [string, string, string, string],
  first: EffectRing,
  second?: EffectRing,
) {
  const data = new InstancedInterleavedBuffer(new Float32Array(count * 16), 16).setUsage(DynamicDrawUsage)
  const rows = names.map((name, i) => {
    const row = new InterleavedBufferAttribute(data, 4, i * 4)
    geometry.setAttribute(name, row)
    return row
  })
  data.onUpload(() => {
    first.uploaded()
    second?.uploaded()
  })
  return {
    rows,
    data,
    queue() {
      if (!first.changed && !second?.changed) return
      data.clearUpdateRanges()
      first.ranges(data)
      second?.ranges(data)
      data.needsUpdate = true
      first.changed = false
      if (second) second.changed = false
    },
  }
}
