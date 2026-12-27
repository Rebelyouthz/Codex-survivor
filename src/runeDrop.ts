/** Nearly 3.5 octaves from the first bead to a full bar. Pitch, never loudness, signals progress. */
export function dropHz(fill: number): number {
  return 245 * 2 ** (3.45 * Math.max(0, Math.min(1, fill)))
}

/** Coalesce a magnet sweep into a short stream. At most one attack is waiting on the audio
 * clock. More pickups retune it in place, so a full bar always gets its high note. */
export class RuneDrop {
  private start = -1
  private pending?: OscillatorNode
  private gain?: GainNode

  play(ctx: AudioContext, bus: GainNode, fill: number) {
    const now = ctx.currentTime
    const hz = dropHz(fill)
    if (!this.pending || now >= this.start || this.pending.context !== ctx) {
      this.start = this.pending?.context === ctx ? Math.max(now, this.start + 0.045) : now
      this.pending = ctx.createOscillator()
      this.gain = ctx.createGain()
      this.pending.connect(this.gain).connect(bus)
      this.pending.start(this.start)
      this.pending.stop(this.start + 0.138)
    }
    const t = this.start
    const pitch = this.pending.frequency
    const volume = this.gain!.gain
    // A small water cavity contracts quickly and then settles. Shorten the brightest tail.
    pitch.cancelScheduledValues(t)
    pitch.setValueAtTime(hz * 0.54, t)
    pitch.exponentialRampToValueAtTime(hz * 1.048, t + 0.026)
    pitch.exponentialRampToValueAtTime(hz, t + 0.077)
    const peak = 0.205 / (1 + hz / 1400)
    volume.cancelScheduledValues(t)
    volume.setValueAtTime(0, t)
    volume.linearRampToValueAtTime(peak, t + 0.004)
    volume.exponentialRampToValueAtTime(peak * 0.45, t + 0.038)
    volume.exponentialRampToValueAtTime(0.0001, t + 0.13 - 0.00001 * hz)
    volume.linearRampToValueAtTime(0, t + 0.136)
  }
}
