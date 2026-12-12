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
          } else if (event.weapon === 'frost' || event.weapon === 'prism') {
            this.tone('plasma', event.weapon === 'frost' ? 760 : 1480, 135, 0.22, 0.28, 'triangle')
            this.noise('spark', 3400, 0.13, 0.38)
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
        case 'kill':
          this.noise('crumble', event.powerId === 'meteor' ? 187 : 440, 0.21, 0.43)
          this.tone('collapse', 136, 34, 0.18, 0.32, 'sine')
          break
        case 'special':
          this.tone('special', 210, 72, 0.25, 0.46, 'sawtooth')
          this.noise('sweep', 1600, 0.3, 0.43)
          break
        case 'charge':
          this.tone('rise', 146, 738, 0.25, 0.23, 'sine')
          break
        case 'warning':
          this.tone('alarm', 243, 201, 0.24, 0.17, 'triangle')
          this.tone('alarm-echo', 330, 287, 0.21, 0.17, 'triangle', 0.27)
          break
        case 'rupture':
        case 'surge':
          this.noise('wave', 410, 0.57, 0.72)
          this.tone('wave-bass', 180, 32, 0.48, 0.66, 'sine')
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
        case 'objective':
        case 'checkpoint':
          this.tone('signal', 355, 715, 0.55, 0.19, 'sine')
          break
      }
    }
  }

  private beat = 0
  private nextBeat = 0
  music(combat: boolean) {
    const c = this.context
    if (!this.enabled || !c || c.state !== 'running' || c.currentTime < this.nextBeat) return
    this.nextBeat = c.currentTime + (combat ? 0.295 : 0.61)
    const i = this.beat++ % 32
    const base = [73.42, 55, 65.41, 49][Math.floor(i / 8)]
    if (i % 4 === 0) {
      this.tone('bed', base, base * 0.998, combat ? 1.8 : 3.5, 0.105, 'sine')
      this.tone('fifth', base * 1.5, base * 1.501, combat ? 1.7 : 3.1, 0.048, 'sine', 0.04)
    }
    const melody = [4, 0, 6, 9, 0, 8, 6, 0, 4, 0, 6, 0, 9, 0, 12, 8, 4, 0, 6, 8, 12, 0, 6, 0, 6, 0, 12, 9, 8, 6, 4, 0]
    const note = base * melody[i]
    if (note) {
      this.tone('harp', note, note, 1.58, 0.058, 'triangle')
      this.tone('echo', note * 0.998, note * 0.999, 1.7, 0.025, 'sine', 0.21)
    }
    if (combat) {
      if (i % 2 === 0) this.tone('beat', 112, 33, 0.27, i % 4 ? 0.13 : 0.26, 'sine')
      if (i % 4 === 2 || i % 8 === 7) this.noise('rattle', 1250, 0.19, 0.092)
    } else if (i % 3 === 0) this.noise('wind', 630, 1.3, 0.07)
  }

  impact(kind: 'wood' | 'stone' | 'fall' | 'build') {
    if (kind === 'fall') {
      this.noise('brush', 1200, 0.74, 0.57)
      this.noise('thunk', 190, 0.68, 0.86)
      this.tone('tree-low', 93, 24, 0.6, 0.65, 'sine')
      this.tone('snap', 178, 40, 0.28, 0.32, 'triangle', 0.07)
    } else if (kind === 'stone') {
      this.noise('mine', 3500, 0.21, 0.6)
      this.tone('ore', 1584, 1565, 0.34, 0.21, 'sine')
      this.tone('ore-ring', 2600, 2510, 0.26, 0.092, 'sine', 0.04)
    } else {
      const pitch = (kind === 'wood' ? 172 : 282) * (1 + Math.random() * 0.17)
      this.noise('axe', 780, 0.17, 0.58)
      this.tone('log', pitch, pitch * 0.45, 0.195, 0.51, 'triangle')
      this.tone('chips', pitch * 3.1, pitch, 0.13, 0.14, 'sine', 0.06)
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

  private tone(
    id: string,
    from: number,
    to: number,
    length: number,
    volume: number,
    wave: OscillatorType,
    delay = 0,
  ): void {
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
