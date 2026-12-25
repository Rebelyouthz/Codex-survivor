/**
 * Index a fixed pool in draw order, independently of allocation order.
 * Each bit covers one slot. Reading the current word afresh lets a particle
 * spawn another one later in the same pass, just like scanning the full pool.
 */
export class LiveSlots {
  private readonly words: Uint32Array

  constructor(capacity: number) {
    this.words = new Uint32Array(Math.ceil(capacity / 32))
  }

  add(slot: number) {
    this.words[slot >>> 5] |= 1 << (slot & 31)
  }

  remove(slot: number) {
    this.words[slot >>> 5] &= ~(1 << (slot & 31))
  }

  clear() {
    this.words.fill(0)
  }

  /** First occupied slot at or beyond start, or -1 at the end. */
  next(start: number) {
    const words = this.words
    let index = start >>> 5
    if (index >= words.length) return -1
    let bits = words[index] & (-1 << (start & 31))
    while (!bits) {
      if (++index >= words.length) return -1
      bits = words[index]
    }
    return index * 32 + 31 - Math.clz32(bits & -bits)
  }
}
