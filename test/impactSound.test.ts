import test from 'node:test'
import assert from 'node:assert/strict'
import { bakeThud, contactWeight, surfacePitch, ImpactSound, thudMix, thudRate, type Contact } from '../src/impactSound.ts'
import { GameSound } from '../src/sound.ts'
import { WEAPON_SPECS, type CombatEvent, type WeaponId } from '../src/combat.ts'

const pistol: Contact = { weapon: 'pistol', power: 18 }
const pellet: Contact = { weapon: 'shotgun', power: 8 }
const meteor: Contact = { ...pistol, powerId: 'meteor', power: 80 }

test('one continuous rounded transient, with a damped tail and no click at either end', () => {
  const pcm = bakeThud()
  assert.equal(pcm.length, thudRate * 0.3)
  assert.ok(pcm.every(Number.isFinite))
  const peak = Math.max(...pcm.map(Math.abs))
  assert.ok(peak >= 0.95 && peak < 0.99)
  assert.ok(!pcm[0] && !pcm.at(-1))
  const power = (start: number) => pcm.slice(start, start + 900).reduce((sum, v) => sum + v * v, 0)
  assert.ok(power(0) > power(1200))
  assert.ok(power(1200) > power(2900))
  assert.ok(power(2900) > power(6150))
})
test('pistol, shot and meteor sound progressively deeper and louder even with extreme rolls', () => {
  for (const weapon of Object.keys(WEAPON_SPECS) as WeaponId[])
    assert.ok(contactWeight({ weapon, power: 1 }) > 0, weapon)
  for (const [a, b] of [[pistol, pellet], [pellet, meteor]]) {
    const light = thudMix({ ...a, primed: true, power: 400 }, 1)
    const heavy = thudMix({ ...b, power: 1 }, 0)
    assert.ok(light.rate > heavy.rate)
    assert.ok(light.gain < heavy.gain)
  }
  assert.notEqual(thudMix(pistol, 0).rate, thudMix(pistol, 1).rate)
  assert.ok(contactWeight({ weapon: 'rocket', power: 0 }) === 0)
})
function harness() {
  const hits: number[] = []
  const clips: string[] = []
  const context = {
    state: 'running', currentTime: 0,
    createBuffer: () => ({ copyToChannel: () => {} }),
    createBufferSource: () => {
      const playbackRate = { value: 0 }
      return { playbackRate, connect: (node: unknown) => node, start: () => hits.push(playbackRate.value) }
    },
    createGain: () => ({ gain: { value: 0 }, connect: () => {} }),
  }
  const game = new GameSound()
  game['context'] = context as unknown as AudioContext
  game['output'] = {} as GainNode
  game['assets'] = { effect: (key: string) => { clips.push(key); return true } } as unknown as GameSound['assets']
  game['thud'].warm(game['context'])
  return { hits, clips, game, context }
}
const event = (e: Contact) => ({ ...e, type: 'hit', element: 'physical', zone: 'core' }) as CombatEvent

test('a pellet cloud across adjacent ticks has one voice, a meteor gets priority without a separate cast thump', () => {
  const { game, hits, clips, context } = harness()
  game.play(Array.from({ length: 15 }, () => event(pellet)))
  for (const tick of [0.01, 0.045, 0.09, 0.12]) {
    context.currentTime = tick
    game.play([event(pellet)])
  }
  assert.equal(hits.length, 1)
  assert.equal(clips.length, 1)
  context.currentTime = 0.2
  game.play([event(pistol), event(meteor), event(pellet)])
  assert.equal(hits.length, 2)
  assert.ok(hits[1] < hits[0])
  context.currentTime = 0.8
  game.play([{ ...event(meteor), type: 'power', powerPhase: 'cast' }])
  assert.equal(hits.length, 2)
})
test('silence, suspension and Giza use the same effects control and rapid fire never exceeds five active voices', () => {
  const { game, hits, context } = harness()
  game['levels'].effects = 0
  game.sunHit('rifle', 48)
  game.play([event(meteor)])
  game['levels'].effects = 1
  context.state = 'suspended'
  game.sunHit('rifle', 48)
  game.play([event(pistol)])
  assert.equal(hits.length, 0)
  context.state = 'running'
  game.sunHit('rifle', 48)
  assert.equal(hits.length, 1)
  for (let i = 1; i < 10; ++i) {
    context.currentTime += 0.08
    game.play([event(pistol)])
  }
  assert.equal(hits.length, 5)
})

test('late pellets do not bury a fresh contact in the same frame', () => {
  const { game, hits, context } = harness()
  game.play([event(pellet)])
  context.currentTime = 0.1
  game.play([event(pellet), event(pistol)])
  assert.equal(hits.length, 2)
  assert.ok(hits[1] > hits[0])
})

test('a counter while holding a shotgun does not consume its pellet window', () => {
  const { game, hits, context } = harness()
  game.play([event({ ...pellet, source: 'counter' })])
  context.currentTime = 0.1
  game.play([event({ ...pellet, source: 'shotgun' })])
  assert.equal(hits.length, 2)
})

test('a miss plays only the weapon report, never a contact or a material layer', () => {
  const { game, hits, clips } = harness()
  game.play([{ ...event(pistol), type: 'attack' }, event({ ...pistol, power: 0 })])
  assert.equal(hits.length, 0)
  assert.ok(clips.some(key => key.startsWith('pistol')))
  assert.ok(!clips.includes('hit'))
})

test('repeated shots retain the same body but cannot replay at nearly identical pitches', (t) => {
  t.mock.method(Math, 'random', () => 0.5)
  const { game, hits, context } = harness()
  for (let i = 0; i < 5; i++) {
    context.currentTime = i * 0.08
    game.play([event(pistol)])
  }
  assert.equal(hits.length, 5)
  const lo = thudMix(pistol, 1)
  const hi = thudMix(pistol, 0)
  for (let i = 1; i < hits.length; i++) {
    assert.ok(hits[i] <= hi.rate && hits[i] >= lo.rate)
    assert.ok(Math.abs(hits[i] / hits[i - 1] - 1) >= 0.012)
  }
})

test('dense tails leave headroom and the five-voice limit still holds', () => {
  const { context } = harness()
  const bus = {} as GainNode
  const audio = context as unknown as AudioContext
  const thud = new ImpactSound()
  thud.warm(audio)
  const gain = (now: number) => thud.play(audio, bus, meteor, now)?.gain
  const single = gain(0)!
  assert.equal(gain(0.08), single)
  const crowded = gain(0.16)!
  assert.ok(crowded < single)
  assert.ok(gain(0.24)! < crowded)
  assert.ok(gain(0.32)! > thudMix(pellet, 0).gain)
  assert.equal(gain(0.4), undefined)
})

test('a Brass Blunderbuss salvo shares one low contact without muting a later pistol shot', () => {
  const {game, context, hits} = harness()
  const scatter = event({weapon:'blunderbuss',source:'blunderbuss',power:8.5})
  game.play([scatter])
  context.currentTime = .10
  game.play([scatter, event(pistol)])
  assert.equal(hits.length, 2)
  assert.ok(hits[0] < hits[1])
})

test('one pitched reply per electric volley, capped magnet and distinct hammer accents', () => {
  const { game, hits } = harness()
  const heard: {key: string; rate: number; voices: number}[] = []
  game['assets']!.effect = (key, _volume, _gap, _vary, extra) => {
    heard.push({key, rate: extra?.rate ?? 0, voices: extra?.voices ?? 0})
    return true
  }
  const link = (hop: number) => ({...event(pellet), source: 'round-arc', roundHop: hop, element: 'electric'} as CombatEvent)
  game.play([link(1)])
  game.play(Array.from({length: 32}, (_, i) => link(i % 4 + 1)))
  assert.deepEqual(heard.map(a => a.key), ['electric', 'electric'])
  assert.ok(heard[0].rate < heard[1].rate)
  assert.equal(heard[1].voices, 2)
  assert.equal(hits.length, 0)
  game.play([{...event(pistol),type:'magnet'}])
  assert.equal(heard.at(-1)?.voices, 1)
  game.impact('build')
  game.impact('build', .25)
  game.impact('build', 1)
  assert.ok(heard[3].rate < heard[4].rate && heard[4].rate < heard[5].rate)
  game['levels'].effects = 0
  game.play([link(4), {...event(pistol),type:'magnet'}])
  assert.equal(heard.length, 6)
})

test('one landing for the heaviest defeat, with a later, lower impact for bigger bodies and no extra tails on mute', t => {
  t.mock.method(Math,'random',() => .5)
  const {game} = harness()
  const falls: Array<{rate: number; delay: number}> = []
  game['assets']!.effect = (key, _volume, _gap, _vary, extra) => {
    assert.equal(key, 'kill')
    assert.equal(extra?.voices, 2)
    falls.push({rate:extra!.rate!, delay:extra!.delay!})
    return true
  }
  const small: CombatEvent = {...event(pistol),type:'kill', defeatedRadius:.28}
  const large: CombatEvent = {...event(pellet),type:'kill', defeatedRadius:.93}
  game.play([small])
  game.play([small, large, ...Array(24).fill(small)])
  game.play([large])
  game.play([{...large,element:'ice'}])
  game.play([{...large,element:'fire'}])
  game.play([{...large,practiceDummy:true}])
  game['levels'].effects = 0
  game.play([large])
  assert.equal(falls.length, 5)
  assert.deepEqual(falls[1], falls[2])
  assert.ok(falls[1].rate < falls[0].rate && falls[1].delay > falls[0].delay)
  assert.ok(falls[3].rate > falls[1].rate && falls[4].rate < falls[1].rate && falls[3].delay < falls[1].delay)
})

test('the material accent follows impact energy, distance and the six blade cuts, never a holstered gun', () => {
  const near = {...event(pellet),pelletTravel:1}
  const far = {...event(pellet),pelletTravel:8}
  assert.ok(surfacePitch(near) < surfacePitch(far))
  assert.ok(surfacePitch({...event(pistol),priorPasses:2}) > surfacePitch(event(pistol)))
  assert.ok(surfacePitch({...event(pistol),round:'hollow'}) < surfacePitch({...event(pistol),perforated:true}))
  const cuts = ['spin','crosscut','rising','plunge','stab','draw'] as const
  assert.equal(new Set(cuts.map(bladeCut => surfacePitch({...event(pistol),weapon:'katana',bladeCut}))).size,6)
  assert.ok(surfacePitch({...near,weapon:'katana',source:'air',bladeCut:'plunge'}) < 1)
  assert.ok(surfacePitch({...near,weapon:'katana',source:'launch'}) > 1)
  assert.equal(surfacePitch({...far,powerId:'meteor'}),1)
  assert.equal(surfacePitch({...near,source:'round-arc'}),1)
})
