/** A short, fixed-tick interruption. Neither thumb repeat, held fire nor a
 * single long press may solve the second prompt. The battle clock is stopped. */
export type MawPhase = 'idle' | 'cling' | 'tear' | 'aim' | 'shot' | 'escape'
export class MawGrip {
  phase: MawPhase = 'idle'
  head = false
  yaw = 0
  clock = 0
  age = 0
  missedAim = false
  retreat = 0
  private held = false
  get active() { return this.phase !== 'idle' }
  get waiting() { return this.phase === 'cling' && this.age >= 16 || this.phase === 'aim' }
  get remaining() {
    return this.phase === 'aim' ? 1 - this.age / 96 : Math.min(1, (136 - this.age) / 120)
  }
  begin(heading: number, head: boolean) {
    this.phase = 'cling'
    this.head = head
    this.yaw = heading
    this.clock = this.age = this.retreat = 0
    this.held = this.missedAim = false
  }
  clear() {
    this.phase = 'idle'
    this.age = this.clock = 0
  }
  advance(press: boolean) {
    const accept = press && !this.held && this.waiting
    this.held = press
    this.clock++
    this.age++
    switch (this.phase) {
      case 'cling':
        if (accept) this.change('tear')
        else if (this.age >= 136) this.change('escape')
        break
      case 'tear':
        if (this.age >= 48) this.change('aim')
        break
      case 'aim':
        if (accept) this.change('shot')
        else if (this.age >= 96) {
          this.missedAim = true
          this.change('escape')
        }
        break
      case 'shot':
        if (this.age === 3) return 'fire'
        if (this.age >= 38) this.clear()
        break
      case 'escape':
        if (this.age >= 36) {
          this.clear()
          return this.missedAim ? 'free' : 'bite'
        }
        break
    }
  }
  private change(phase: MawPhase) {
    this.phase = phase
    this.age = 0
  }
}
