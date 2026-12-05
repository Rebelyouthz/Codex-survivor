import type { CombatEvent } from './combat'

export class GameSound {
  enabled = true
  private context?: AudioContext
  private output?: GainNode
  private last = new Map<string, number>()

  start(): void {
    if (!this.enabled) return
    try {
      if (!this.context) {
        this.context = new AudioContext()
        this.output = this.context.createGain()
        this.output.gain.value = 0.26
        this.output.connect(this.context.destination)
      }
      void this.context.resume().catch(() => undefined)
    } catch {
      this.enabled = false
    }
  }

  play(events: readonly CombatEvent[]): void {
    if (!this.enabled || !this.context || !this.output || this.context.state !== 'running') return
    for (const event of events) {
      switch (event.type) {
        case 'attack':
          if (event.weapon === 'enemy') break
          if (event.weapon === 'katana') this.tone('blade', 280, 68, 0.13, 0.16, 'triangle')
          else this.tone('gun', event.weapon === 'shotgun' ? 135 : 220, 34, 0.14, 0.45, 'sawtooth')
          break
        case 'hit':
          this.tone('hit', 107, 48, 0.075, 0.23, 'triangle')
          break
        case 'explosion':
          this.tone('boom', 93, 18, 0.43, 0.52, 'sawtooth')
          break
        case 'hurt':
          this.tone('hurt', 64, 32, 0.25, 0.5, 'square')
          break
        case 'parry':
          this.tone('parry', 950, 270, 0.25, 0.26, 'triangle')
          break
        case 'dash':
          this.tone('dash', 135, 410, 0.12, 0.12, 'sine')
          break
        case 'objective': case 'checkpoint':
          this.tone('signal', 355, 715, 0.55, 0.19, 'sine')
          break
      }
    }
  }

  private tone(id: string, from: number, to: number, length: number, volume: number, wave: OscillatorType): void {
    const context = this.context
    if (!context || !this.output) return
    const now = context.currentTime
    if (now - (this.last.get(id) ?? -1) < 0.039) return
    this.last.set(id, now)
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(from, now)
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length)
    envelope.gain.setValueAtTime(0.001, now)
    envelope.gain.linearRampToValueAtTime(volume, now + 0.008)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + length)
    oscillator.connect(envelope).connect(this.output)
    oscillator.start(now)
    oscillator.stop(now + length)
  }
}
