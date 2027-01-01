import test from 'node:test'
import assert from 'node:assert/strict'
import { audioClips } from '../src/audioIndex.ts'
import { AudioAssets, effectClip } from '../src/audioAssets.ts'
import { BREEDS } from '../src/bestiary.ts'
import { GameSound } from '../src/sound.ts'
import { mountKnocks } from '../src/mount.ts'
import { CRIES, fallbackBreed } from '../src/voices.ts'
import type { CombatEvent } from '../src/combat.ts'

function studio() {
  const starts: { key: string, rate: number, offset: number, gain: number }[] = []
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {} })
  const node = () => ({ connect(next: unknown) { return next }, disconnect() {}, gain: param() })
  const context = {
    currentTime: 0, state: 'running', sampleRate: 44100, suspend: async () => {},
    createGain: node,
    createBiquadFilter: () => ({ ...node(), Q: param(), frequency: param() }),
    createStereoPanner: () => ({ ...node(), pan: param() }),
    createBuffer: () => ({ key: 'procedural', copyToChannel() {} }),
    createBufferSource: () => ({
      ...node(), playbackRate: param(), buffer: { key: '' }, stop() {},
      start(_time: number, offset = 0) {
        starts.push({ key: this.buffer.key, rate: this.playbackRate.value, offset, gain: this.gain.value })
      },
    }),
  }
  const game = new GameSound()
  game['context'] = context as unknown as AudioContext
  game['output'] = node() as unknown as GainNode
  const assets = game['assets'] = new AudioAssets(game['context'], {} as AudioNode)
  assets.effect = () => true
  const put = (key: string) => assets['cache'].set(key, { key, duration: 1.4 } as unknown as AudioBuffer)
  return { starts, context, game, assets, put }
}

test('animated fittings use one recorded contact per knock and no full clip on confirmation', () => {
  for (const key of ['muzzle', 'barrel', 'magazine', 'sight', 'wrap', 'sheath']) {
    const { game, put, starts, assets, context } = studio()
    for (const clip of ['thread-fit', 'seat-fit', 'lock-fit', 'weave-fit']) put(clip)
    const full: string[] = []
    assets.effect = clip => { full.push(clip); return true }
    game.fitPart(key, true)
    assert.equal(full.length + starts.length, 0)
    const knocks = mountKnocks(key)
    for (const [at, force, sound] of knocks) {
      context.currentTime = at
      game.fitKnock(key, sound, force)
      game.fitKnock(key, sound, force)
    }
    assert.equal(starts.length, knocks.length, key)
    assert.ok(new Set(starts.map(s => s.key + s.offset)).size >= 2, key)
    assert.equal(full.length, 0)
    game.fitPart(key)
    assert.equal(full.length, 1)
  }
})

test('a reduced-motion install can play its latch alone and respects muted effects', () => {
  const { game, context, starts, put } = studio()
  put('seat-fit')
  game['levels'].effects = 0
  game.fitKnock('magazine', 'set', 0.55)
  game['levels'].effects = 1
  context.state = 'suspended'
  game.fitKnock('magazine', 'set', 0.55)
  assert.equal(starts.length, 0)
  context.state = 'running'
  game.fitKnock('magazine', 'set', 0.55)
  assert.equal(starts.length, 1)
  assert.equal(starts[0].key, 'seat-fit')
  assert.ok(starts[0].offset > 0.2)
})

test('every creature has one resident-eligible recording and every voice uses its own performance', t => {
  t.mock.method(Math, 'random', () => 0.5)
  for (const id of [...BREEDS, ...Object.keys(fallbackBreed)]) {
    const key = 'cry-' + id
    assert.ok(effectClip(key))
    assert.equal(audioClips.filter(k => k === key).length, 1)
    const { game, put, starts, context } = studio()
    put(key)
    for (const phrase of CRIES) {
      game['cry'](id as Parameters<GameSound['cry']>[0], phrase)
      context.currentTime += 2
    }
    assert.equal(starts.length, 4)
    assert.ok(starts.every(s => s.key === key))
    assert.equal(new Set(starts.map(s => s.offset)).size, 4)
    assert.equal(new Set(starts.map(s => s.rate)).size, 4)
    assert.equal(game['cries'].size, 0)
  }
})

test('the live cry budget, repeats, mute and suspended context also cover Giza and spider rigs', () => {
  const { game, put, starts, context } = studio()
  for (const key of ['sunKing', 'acolyte', 'cantor', 'weaver', 'binder', 'ring']) put('cry-' + key)
  game.sunCry('king', 'arrive')
  game.sunCry('king', 'arrive')
  game.sunCry('cult', 'strike')
  game.sunCry('priest', 'strike')
  assert.deepEqual(starts.map(s => s.key), ['cry-sunKing', 'cry-acolyte'])
  context.state = 'suspended'
  game.sunCry('king', 'death')
  context.state = 'running'
  game['levels'].effects = 0
  game.play([{ type: 'kill', enemyKind: 'brute', dx: 0 } as CombatEvent])
  assert.equal(starts.length, 2)
  game['levels'].effects = 1
  game.play([{ type: 'kill', enemyKind: 'ram', dx: 0 } as CombatEvent, { type: 'kill', enemyKind: 'brute', dx: 0 } as CombatEvent])
  assert.deepEqual(starts.slice(2).map(s => s.key), ['cry-weaver', 'cry-binder'])
})

test('only one decode runs, a new contact jumps the warm queue and a late clip cannot replay the first event', async () => {
  const { assets, starts, game, context, put } = studio()
  const order: string[] = []
  let finish = () => {}
  Object.assign(assets, { load: (key: string) => new Promise<void>(resolve => {
    order.push(key)
    finish = () => { put(key); resolve() }
  }) })
  assets.recording('cry-veil', true)
  assets.recording('cry-troll', true)
  assets.recording('cry-sunKing', true)
  game.sunCry('king', 'strike')
  assert.deepEqual(order, ['cry-veil'])
  finish()
  await Promise.resolve()
  assert.deepEqual(order, ['cry-veil', 'cry-sunKing'])
  finish()
  await Promise.resolve()
  finish()
  await Promise.resolve()
  assert.deepEqual(starts.map(s => s.key), ['procedural'])
  context.currentTime = 1
  game.sunCry('king', 'strike')
  assert.deepEqual(starts.map(s => s.key), ['procedural', 'cry-sunKing'])
})

test('incoming contact master replaces the baked thump without a second voice', () => {
  const { game, context, starts, put, assets } = studio()
  assets['absent'].add('contact-thump')
  game['thud'].warm(game['context']!, () => assets.recording('contact-thump'))
  game.sunHit('pistol', 20)
  put('contact-thump')
  context.currentTime = 0.4
  game.sunHit('shotgun', 8)
  assert.deepEqual(starts.map(s => s.key), ['procedural', 'contact-thump'])
  assert.ok(starts[0].rate > starts[1].rate)
})

test('bows release once per volley with a distinct flight layer and no overlapping pellet spam', () => {
  const {game,assets} = studio()
  const heard:string[] = []
  assets.effect = key => {heard.push(key);return true}
  const fire = (volleySize:number,shotForce:number) =>
    game.play([{type:'attack',weapon:'longbow',volleySize,shotForce} as CombatEvent])
  fire(1,14)
  fire(7,32)
  game.sunCue('crossbow')
  assert.deepEqual(heard,['fx-bow-light','fx-bow-flight','fx-bow-full','fx-bow-volley','fx-crossbow','fx-bow-flight'])
})

test('powers do not double-play the sound for both the cast and the impact', () => {
  const {game,assets} = studio()
  const heard:string[] = []
  assets.effect = key => {heard.push(key);return true}
  for (const powerId of ['sunwheel','geyser']) for (const powerPhase of ['cast','impact'])
    game.play([{type:'power',powerId,powerPhase} as CombatEvent])
  for (const source of ['wildspark','boltstep']) game.play([{type:'power',source} as CombatEvent])
  assert.deepEqual(heard,['fx-sunwheel','fx-geyser','fx-wildspark','fx-boltstep'])
})

test('the falcon attack uses the first cry, before its long pause', () => {
  const {game,put,starts} = studio()
  put('cry-falcon')
  game.sunCry('falcon','strike')
  assert.equal(starts[0].key,'cry-falcon')
  assert.equal(starts[0].offset,0)
})

test('one recording per release, one falling whistle and heavier impacts for larger meteors', () => {
  const {game,assets} = studio()
  const heard:{key:string,volume:number,rate:number}[] = []
  assets.effect = (key,volume,_gap,_vary,extra) => {
    heard.push({key,volume:volume!,rate:extra!.rate!})
    return true
  }
  const arms = ['sunspike','foldbow','glassgun','flame','nailer','mortar','lantern','censer']
  for (const weapon of arms) game.play([{type:'attack',weapon} as CombatEvent])
  assert.deepEqual(heard.map(x=>x.key),arms.map(k=>'fx-'+k))
  heard.length=0
  for (const power of [0,2,6]) game.play([{
    type:'power', powerId:'meteor', powerPhase:power ? 'impact' : 'cast', power
  } as CombatEvent])
  assert.deepEqual(heard.map(x=>x.key),['fx-entry','fx-bolide','fx-bolide'])
  assert.ok(heard[2].volume > heard[1].volume)
  assert.ok(heard[2].rate < heard[1].rate)
})

test('the nest and its three towers play distinct sounds, and the ballista alternates releases', () => {
  const {game,assets} = studio()
  const heard:string[] = []
  assets.effect = key => { heard.push(key); return true }
  game.sky('hatch')
  game.sky('answer')
  game.sky('fire')
  game.watchShot('frost')
  game.watchShot('ram')
  game.watchShot('bolt')
  game.watchShot('bolt')
  assert.deepEqual(heard.slice(0,6), ['fx-frostchain','fx-kindle-chirp','fx-kindle-purr','fx-kindle-fire','fx-spire','fx-watchbell'])
  assert.deepEqual(heard.slice(6).sort(), ['fx-ballista','fx-ballista-2'])
  assert.ok(heard.every(k => audioClips.includes(k)))
  game.enabled = false
  game.watchShot('bolt')
  assert.equal(heard.length, 8)
})

test('actual shot, cast, and strike phases select their own recordings once', () => {
  const {game,assets} = studio()
  const heard:string[] = []
  assets.effect = key => { heard.push(key); return true }
  for (const weapon of ['flaregun','needler','slugger']) game.play([{type:'attack',weapon} as CombatEvent])
  for (const powerId of ['fusepot','skyaxe','knifeflight','stormlash','ramshead','glassharp','stonehail','dustdevil','waspnest'])
    for (const powerPhase of ['cast','impact']) game.play([{type:'power', powerId, powerPhase} as CombatEvent])
  game.play([{type:'power',source:'earthdrum',powerPhase:'impact'} as CombatEvent])
  game.play([{type:'power',source:'greenward',powerPhase:'cast'} as CombatEvent])
  assert.deepEqual(heard,['fx-flaregun','fx-needler','fx-slugger','fx-fuse-pin','fx-fuse-blast',
    'fx-axe-pass','fx-axe-strike','fx-knife-pass','fx-stormlash','fx-ram-strike','fx-glassharp',
    'fx-stonehail','fx-dustdevil','fx-waspnest','fx-earthdrum','fx-greenward'])
  assert.ok(heard.every(k => audioClips.includes(k)))
})
