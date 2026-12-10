import type { CombatEvent } from './combat'

export class GameSound {
  enabled = true
  private context?: AudioContext
  private output?: GainNode
  private noiseBuffer?: AudioBuffer
  private last = new Map<string, number>()

  start(): void {
    if (!this.enabled) return
    try {
      if (!this.context) {
        this.context = new AudioContext()
        this.output = this.context.createGain()
        this.output.gain.value = 0.26
        const limiter = this.context.createDynamicsCompressor()
        this.output.connect(limiter).connect(this.context.destination)
        this.noiseBuffer = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate)
        const samples = this.noiseBuffer.getChannelData(0)
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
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
          if (event.weapon === 'katana') {
            this.noise('blade', 2200, 0.13, 0.23)
            this.tone('blade-tone', 420, 105, 0.12, 0.14, 'triangle')
          } else if (event.weapon === 'shotgun') {
            this.noise('shotgun', 1050, 0.24, 0.85)
            this.tone('shotgun-low', 115, 28, 0.24, 0.65, 'sine')
          } else if (event.weapon === 'machineGun') {
            this.noise('automatic', 3100, 0.07, 0.43)
            this.tone('automatic-low', 155, 64, 0.075, 0.3, 'triangle')
          } else if (event.weapon === 'rocket') {
            this.noise('rocket', 390, 0.27, 0.64)
            this.tone('rocket-low', 81, 32, 0.32, 0.66, 'sine')
          } else {
            this.noise('pistol', 4100, 0.105, 0.55)
            this.tone('pistol-low', 225, 59, 0.12, 0.36, 'triangle')
          }
          break
        case 'hit':
          this.noise('hit', event.element === 'electric' ? 1750 : 510, 0.085, 0.16)
          this.tone('hit-tone', event.element === 'electric' ? 710 : 107, 48, 0.075, 0.23, 'triangle')
          break
        case 'reload':
          this.noise('reload', 3300, 0.115, 0.19)
          this.tone('clip', 900, 480, 0.13, 0.14, 'triangle')
          break
        case 'power':
          if (event.powerId === 'lightning' || event.powerId === 'shock') {
            this.noise('thunder', 1800, 0.27, 0.42)
            this.tone('thunder-low', 78, 28, 0.31, 0.32, 'sine')
          } else if (event.powerId === 'meteor') {
            this.noise('meteor', 560, 0.48, 0.65)
            this.tone('meteor-low', 105, 25, 0.48, 0.55, 'triangle')
          } else if (event.powerId === 'waterfall') this.noise('water', 620, 0.43, 0.34)
          else this.tone('aura', 156, 74, 0.26, 0.15, 'sine')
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

  reward(): void {
    this.tone('reward-root', 261.63, 261.63, 0.55, 0.28, 'sine')
    this.tone('reward-fifth', 392, 392, 0.63, 0.18, 'triangle', 0.07)
    this.tone('reward-octave', 523.25, 523.25, 0.74, 0.14, 'sine', 0.15)
  }

  private noise(id: string, frequency: number, length: number, volume: number): void {
    const context = this.context
    if (!this.enabled || !context || !this.output || !this.noiseBuffer || context.state !== 'running') return
    const now = context.currentTime
    if (now - (this.last.get(id) ?? -1) < 0.06) return
    this.last.set(id, now)
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    source.buffer = this.noiseBuffer
    filter.type = 'bandpass'
    filter.Q.value = 0.48
    filter.frequency.setValueAtTime(frequency, now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, frequency / 4), now + length)
    envelope.gain.setValueAtTime(volume, now)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + length)
    source.connect(filter).connect(envelope).connect(this.output)
    source.start(now, Math.random() * 0.4)
    source.stop(now + length)
  }

  private tone(id: string, from: number, to: number, length: number, volume: number, wave: OscillatorType, delay = 0): void {
    const context = this.context
    if (!this.enabled || !context || !this.output || context.state !== 'running') return
    const now = context.currentTime + delay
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
