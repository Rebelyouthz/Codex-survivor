import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CombatSim, type CombatEvent, type Enemy } from '../src/combat.ts'
import { SPECIES } from '../src/bestiary.ts'
import { Creatures } from '../src/creatures.ts'
import { Skeleton, type Pose } from '../src/motion.ts'
import { selectMeshyAction, type MeshyAction, type MeshyMotion, type MeshyTake, type MeshyTrack } from '../src/meshyAction.ts'

// Fixture IDs stand in for opaque IDs in an imported set. No rig data here.
function take(action: MeshyAction, clip: string, ...tags: string[]): MeshyTake {
  return { body: 'bones', action, clip, tags }
}
function select(action: MeshyAction, source: Partial<CombatEvent>, ...takes: MeshyTake[]) {
  return selectMeshyAction(takes, { action, body: 'bones', event: source })?.clip
}

test('never substitutes a body, a mismatched contact, a blank clip or another action', () => {
  const request: MeshyMotion = { body: 'bones', action: 'death', event: { weapon: 'shotgun' } }
  const clips = [
    { ...take('death', 'other'), body: 'skeleton' }, take('hit', 'flinch', 'scatter'),
    take('death', ' '), take('death', 'pistol', 'pistol'), take('death', 'unknown', 'not-a-tag'),
  ]
  assert.equal(selectMeshyAction([], request), undefined)
  assert.equal(selectMeshyAction(clips, request), undefined)
  const plain = { ...take('death', 'general'), seconds: 1.3, tags: undefined }
  assert.equal(selectMeshyAction([...clips, plain], request), plain)
  for (const action of ['walk', 'run', 'crawl', 'idle'] as const) {
    const move = take(action, 'specific', 'move:stalk')
    assert.equal(selectMeshyAction([take(action, 'general'), move], {body:'bones', action, move:'stalk'}), move)
  }
})

test('attacks use the actual strike and movement before generic clips', () => {
  const set = [
    take('attack','A','heavy'), take('attack','B','slash'), take('attack','C','thrust'),
    take('attack','D','magic','ranged'), take('attack','E','ranged'),
    take('attack','F','charge','shape:leap'), take('attack','G','claw'),
    take('attack','H','move:backhand','clip:sword'), take('attack','I'),
  ]
  const pick = (strike: MeshyMotion['strike'], move?: string) =>
    selectMeshyAction(set, {body:'bones', action:'attack', strike, move})?.clip
  assert.equal(pick({clip:'slam', shape:'disc'}), 'A')
  assert.equal(pick({clip:'chop', shape:'disc'}), 'A')
  assert.equal(pick({clip:'sword', shape:'arc'}), 'B')
  assert.equal(pick({clip:'sword', shape:'line'}), 'C')
  assert.equal(pick({clip:'cast', shape:'volley'}), 'D')
  assert.equal(pick({clip:'shoot', shape:'volley'}), 'E')
  assert.equal(pick({clip:'pounce', shape:'leap'}), 'F')
  assert.equal(pick({clip:'claw', shape:'arc'}), 'G')
  assert.equal(pick({clip:'sword', shape:'arc'},'Backhand'), 'H')
  assert.equal(pick(undefined), 'I')
})

test('electric ammunition, a chained discharge, lightning and an unrelated power stay separate', () => {
  for (const action of ['hit','death'] as const) {
    const clips = [
      take(action,'A','electric-round','bullet'), take(action,'B','electric-round','round-arc'),
      take(action,'C','power:lightning'), take(action,'D','pet'), take(action,'E','weapon:storm'),
      take(action,'F','meteor','explosion'), take(action,'G','shatter'), take(action,'H','electric'),
      take(action,'I','rocket','electric-round'), take(action,'J','rocket','source:explosion'),
      take(action,'K','mortar','explosion'),
    ]
    const shot = { weapon:'pistol', source:'pistol', element:'electric' } as const
    const pick = (extra: Partial<CombatEvent>) => select(action, {...shot, ...extra}, ...clips)
    assert.equal(pick({}), 'A')
    assert.equal(pick({source:'round-arc',roundHop:1}), 'B')
    assert.equal(pick({powerId:'lightning',round:'electric'}), 'C')
    assert.equal(pick({source:'pet',round:'electric'}), 'D')
    assert.equal(pick({weapon:'storm',source:'storm'}), 'E')
    assert.equal(pick({powerId:'meteor',element:'fire'}), 'F')
    assert.equal(pick({source:'shatter',element:'ice'}), 'G')
    assert.equal(pick({source:'rocket',weapon:'rocket'}), 'I')
    assert.equal(pick({source:'explosion',weapon:'rocket'}), 'J')
    assert.equal(pick({source:'explosion',weapon:'mortar',element:'fire'}), 'K')
  }
})

test('the same weapon and action distinguish cut, ammo, wound, side, rank and projectile travel', () => {
  const clips = [
    take('death','A','blade','cut:rising'), take('death','B','thrust','zone:core'),
    take('death','C','weapon:machineGun','burst','rank:6'), take('death','D','ammo:dumdum','head'),
    take('death','E','scatter','near','heavy'), take('death','F','scatter','far','light'),
    take('death','G','shaft','arm','left'), take('death','H','bullet','piercing','exit'),
    take('death','I','bullet','piercing'), take('death','J','bullet'),
  ]
  const pick = (e: Partial<CombatEvent>) => select('death', e, ...clips)
  assert.equal(pick({weapon:'katana',source:'launch'}), 'A')
  assert.equal(pick({weapon:'katana',bladeCut:'stab',zone:'core'}), 'B')
  assert.equal(pick({weapon:'machineGun',source:'machineGun',grouping:3,rank:6}), 'C')
  assert.equal(pick({weapon:'machineGun',grouping:3,rank:1}), 'J')
  assert.equal(pick({weapon:'pistol',round:'dumdum',zone:'head'}), 'D')
  assert.equal(pick({weapon:'shotgun',pelletTravel:1,trauma:.7}), 'E')
  assert.equal(pick({weapon:'shotgun',pelletTravel:8,trauma:.07}), 'F')
  assert.equal(pick({weapon:'longbow',zone:'arm',eccentricity:-.5}), 'G')
  assert.equal(pick({weapon:'longbow',zone:'arm',eccentricity:.5}), undefined)
  assert.equal(pick({weapon:'rifle',perforated:true}), 'H')
  assert.equal(pick({weapon:'rifle',priorPasses:1,perforated:false}), 'I')
  assert.equal(pick({weapon:'rifle',source:'pool',round:'dumdum',zone:'head'}), undefined)
})

test('actual penetrating hits and deaths retain range, pass count and exit ownership', () => {
  const sim = new CombatSim({primary:'shotgun',seed:188})
  sim.cardLevels.pierce = 2
  for (const x of [1.7,4.2,6.6]) {
    sim['spawnEnemy']('grunt',x,0,'bones')
    Object.assign(sim['activeEnemies'].at(-1)!, {x, y:0, health:1, maxHealth:200})
  }
  const shot = sim['fireFriendly'](0,50,'shotgun','physical')!
  for (let i=0; i<32 && shot.active; i++) sim['updateProjectiles']()
  for (const action of ['hit','death'] as const) {
    const clips = [take(action,'first','near','exit'),take(action,'last','far','piercing')]
    const events = sim.events.filter(e=>e.type === (action === 'hit' ? 'hit' : 'kill'))
    assert.equal(events.length,3)
    assert.equal(select(action, events[0], ...clips),'first')
    assert.equal(select(action, events[2], ...clips),'last')
  }
})

test('a new take varies across targets, repeats exactly on replay and avoids the preceding equivalent clip', () => {
  const set = [take('hit','x','bullet'),take('hit','y','bullet'),take('hit','z','bullet'),take('hit','any')]
  const seen = new Set()
  for (let targetId = 0; targetId < 64; targetId++) {
    const request: MeshyMotion = {body:'bones',action:'hit',event:{weapon:'rifle',targetId,targetGeneration:1},seed:.375}
    const first = selectMeshyAction(set,request)!
    assert.equal(selectMeshyAction([...set].reverse(),request),first)
    const next = selectMeshyAction(set,{...request,previous:first.clip})!
    assert.notEqual(first.clip,next.clip)
    assert.notEqual(next.clip,'any')
    seen.add(first.clip)
  }
  assert.deepEqual(seen,new Set(['x','y','z']))
})

// Observe the renderer's choice and clock only. The spy never authors a pose.
function playback(t: TestContext) {
  const view = new Creatures()
  t.after(() => view.dispose())
  const body = readFileSync(new URL('../public/media/bones.glb', import.meta.url))
  const { joints, parents } = JSON.parse(body.subarray(20, 20 + body.readUInt32LE(12)).toString()).scenes[0].extras
  const track = (action: MeshyAction, id: string, ...tags: string[]): MeshyTrack => ({
    ...take(action, id, ...tags), seconds: 1.4, contact: .72, stride: .95,
  })
  const calls: [string,number][] = []
  const takes = [
    track('attack','A','clip:slash'), track('attack','B','clip:slash'), track('attack','C','clip:cut'),
    track('hit','D','bullet'), track('hit','E','blade'), track('death','F','bullet'),
  ]
  const motion = {
    walk: track('walk','walk'), run: track('run','run'), crawl: track('crawl','crawl'), idle: track('idle','idle'),
    takes,
    sample(track: MeshyTrack, at: number, out: Pose) { calls.push([track.clip,at]); return out },
  }
  const rig = {
    breed:'bones', species:SPECIES.bones, skeleton:new Skeleton(joints,parents,joints),
    count:joints.length, tail:0, armed:true, motion, skin:new Float32Array(9),
    batches:[{push() {}}], dispose() {},
  } as unknown as Parameters<Creatures['advance']>[1]
  view['rigs'].set('bones',rig)
  const enemy = {
    id:0, generation:1, breed:'bones', kind:'grunt', x:0, y:0, z:0, knockX:0, knockY:0, statusTime:0,
  } as Enemy
  const mover = view['movers'][0]
  mover.reset(enemy,'bones')
  return { view, mover, enemy, rig, calls, takes }
}

test('a late rig never borrows a loaded body for drawing or damage', t => {
  const { view, enemy, calls } = playback(t)
  const requested: string[] = []
  view.prepare = breed => { requested.push(breed) }
  assert.equal(view.welcome('bones'),true)
  assert.equal(view.bodyOf(enemy),'bones')
  for (const asSpecies of [true,false]) {
    const next = { ...enemy, breed:asSpecies ? 'skeleton' as const : undefined, guise:'skeleton' as const }
    // Even reusing an existing mover id and generation cannot substitute its skin.
    assert.equal(view.welcome('skeleton'),false)
    assert.equal(view.bodyOf(next),undefined)
    assert.equal(view.bodyIn({
      breed:next.breed, guise:next.guise, targetId:enemy.id, targetGeneration:enemy.generation,
    } as CombatEvent),undefined)
    assert.equal(view.live(next,0,1/60),false)
  }
  assert.ok(requested.length >= 2 && requested.every(breed => breed === 'skeleton'))
  assert.deepEqual(calls,[])
})

test('one attack take per warning reaches its contact tick, also after invisible frames', t => {
  const { view, mover, enemy, calls, takes } = playback(t)
  const { windup, recovery } = SPECIES.bones.strikes[0]
  enemy.strike = 0
  view.live(enemy,0,1/60,false)
  assert.equal(calls.length,0)
  const first = mover.strikeTake!
  assert.ok(first === takes[0] || first === takes[1])
  enemy.strikeTime = windup
  view.live(enemy,0,1/60)
  assert.deepEqual(calls.at(-1),[first.clip, first.contact])
  enemy.strikeTime += recovery * .5
  view.live(enemy,0,1/60)
  assert.equal(calls.at(-1)?.[0],first.clip)
  assert.ok(Math.abs(calls.at(-1)![1] - (first.contact + first.seconds) * .5) < 1e-10)
  enemy.strike = undefined
  view.live(enemy,0,1/60)
  enemy.strike = 0
  enemy.strikeTime = 0
  view.live(enemy,0,1/60)
  assert.equal(mover.strikeTake,first === takes[0] ? takes[1] : takes[0])
})

test('movement samples only its current gait, and a missing contact never borrows a local clip', t => {
  const { view, mover, rig, enemy, calls } = playback(t)
  for (const gait of ['idle','walk','run','crawl']) {
    calls.length = 0
    mover.walk = +(gait !== 'idle')
    mover.run = +(gait === 'run')
    mover.crawl = +(gait === 'crawl')
    view['compose'](mover, rig, enemy)
    assert.deepEqual(calls.map(c=>c[0]),[gait])
  }
  mover.startStrike(rig,'shoot','volley')
  mover.strikeWeight = 1
  assert.equal(mover.strikeTake,undefined)
  view['compose'](mover,rig,enemy)
  assert.equal(calls.at(-1)?.[0], 'crawl')
})

test('ordinary warnings and scripted gestures use the imported contact without reversing the windup', t => {
  const { view, mover, enemy, rig, takes } = playback(t)
  enemy.breed = undefined
  enemy.guise = 'bones'
  enemy.telegraph = enemy.warningDuration = .4
  const step = 1/60
  for (let frame=0; frame<24; frame++) {
    const previous = mover.strikeAt
    enemy.telegraph = .4 - frame * step
    view['duel'](mover, rig, enemy, step)
    assert.ok(mover.strikeAt > previous && mover.strikeAt < mover.strikeTake!.contact)
  }
  enemy.attackTimer = .75
  enemy.telegraph = 0
  view['duel'](mover, rig, enemy, step)
  assert.equal(mover.strikeAt, mover.strikeTake!.contact)
  const before = mover.strikeAt
  view['duel'](mover, rig, enemy, step)
  assert.ok(mover.strikeAt > before)

  mover.reset(enemy,'bones')
  takes.push({...takes[0],clip:'generic',tags:[]}, {...takes[0],clip:'strike',tags:['heavy']})
  enemy.gesture = 'chop'
  enemy.beat = 1
  view['follow'](mover,rig,enemy,step)
  assert.equal(mover.strikeTake?.clip,'strike')
  assert.equal(mover.strikeAt,mover.strikeTake!.contact)
  enemy.gesture = 'dieKnees'
  for (let i=0;i<20;i++) view['follow'](mover,rig,enemy,step)
  assert.equal(mover.strikeTake,undefined, 'no attack should fire during the kneel')
})

test('hit, lethal contact and part reuse keep distinct takes and physical follow-through', t => {
  const { view, mover, rig, enemy, calls, takes } = playback(t)
  view.live(enemy,0,1/60)
  const hit: CombatEvent = {
    type:'hit', weapon:'pistol', element:'physical', zone:'core', targetId:0, targetGeneration:1, breed:'bones',
    power:18, x:0, y:0, z:1, dx:1, dy:0, trauma:.24, woundId:1, round:'standard',
  }
  assert.equal(view.hit(hit),true)
  assert.equal(mover.hitTake,takes[3])
  view.live(enemy,0,1/60)
  assert.equal(calls.at(-1)?.[0],'D')
  const age = mover.hitAt
  assert.equal(view.hit({...hit,grouping:2}),true)
  assert.equal(mover.hitAt,age)
  assert.equal(view.fell({...hit,type:'kill'},2),true)
  const part = view['parts'][0]
  assert.equal(part.deathTake,takes[5])
  view['act'](part,part.plan!,part.plan!.stand + .1)
  assert.equal(calls.at(-1)?.[0],'F')
  assert.ok(part.ragdoll.p.every(Number.isFinite))
  part.active = false
  assert.equal(view['claimPart'](rig).deathTake,undefined)
  mover.reset(enemy,'bones')
  assert.equal(mover.hitTake,undefined)
})
