import test from 'node:test'
import assert from 'node:assert/strict'
import { Actors } from '../src/actors.ts'
import { Color, Scene } from 'three'
import { audioClips } from '../src/audioIndex.ts'
import { SPECIES } from '../src/bestiary.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { LIMB, planDemise } from '../src/demise.ts'
import { surfacePitch } from '../src/impactSound.ts'
import { JOINT, Pose } from '../src/motion.ts'
import { bladeStop, fallStyle, reaction } from '../src/reaction.ts'
import { GameSound } from '../src/sound.ts'

function contact(step: number): CombatEvent {
  return {
    type:'hit', weapon:'katana', source:'katana', bladeStep:step, power:24,
    zone:step === 6 ? 'leg' : 'core', enemyKind:'grunt', eccentricity:.68,
    element:'physical', x:0, y:0, z:0, dx:1, dy:0,
  }
}

test('one distinct steel take per attack, from the forehand to the shoulder cleave', t => {
  const sim = new CombatSim({primary:'katana', skills:['fourth','fifth','crosscut','spin']})
  sim['spawnTimer'] = Infinity
  const sound = new GameSound()
  sound['context'] = {state:'running'} as AudioContext
  sound['output'] = {} as GainNode
  const takes: { clip:string, level:number, rate:number, offset:number }[] = []
  sound['assets'] = {
    effect(clip:string, level:number, _gap:number, _vary:boolean, options:{rate:number,offset:number,voices:number}) {
      assert.equal(options.voices,2)
      takes.push({clip,level,rate:options.rate,offset:options.offset})
      return true
    },
  } as unknown as GameSound['assets']
  t.mock.method(Math, 'random', () => .5)
  let attacks = 0
  for (let i=0; i<500 && attacks<7; i++) {
    sim.step({ moveX:0, moveY:0, aimX:1, aimY:0, attack:true })
    for (const e of sim.events) if (e.type === 'attack' && e.bladeStep) {
      sound.play([e])
      assert.equal(takes.length, ++attacks)
    }
  }
  assert.equal(new Set(takes.map(take => take.clip)).size,7)
  assert.ok(takes.every(take => audioClips.includes(take.clip) && take.level <= .49))
  assert.ok(takes[1].rate > takes[0].rate && takes[5].rate > takes[6].rate)
  assert.ok(takes[3].offset >= .15)
  assert.ok(takes[4].clip.startsWith('katana-stab') && takes[4].level < takes[0].level)
  sound['levels'].effects = 0
  sound.play([{...contact(7),type:'attack'}])
  assert.equal(takes.length,7)
})

test('the leg sweep loads the far knee, a cleave drives the shoulder down, and a reused rig forgets both', () => {
  const motion = new ContactMotion(), extent = new Float32Array(6).fill(1)
  function recoil(e: CombatEvent) {
    motion.read(e, -1, 0, 3)
    e.bladeStep = undefined
    const p = new Pose()
    motion.pose(p,.37,1,extent,false)
    return p.q
  }
  const low = recoil(contact(6)), high = recoil(contact(7))
  const farKnee = JOINT.calfL * 4 + 2
  assert.ok(Math.abs(low[farKnee]) > .05)
  assert.equal(high[farKnee],0)
  assert.ok(high[JOINT.chest*4] > 0)
  assert.ok(recoil({...contact(7), eccentricity:-.68})[JOINT.chest*4] < 0)
  const gun:CombatEvent = {...contact(7), weapon:'pistol',source:'pistol'}
  assert.deepEqual(recoil({...gun}),recoil({...gun,bladeStep:undefined}))
  assert.equal(motion.pace,1)
})

test('five deterministic sweep and cleave releases follow limb, angle and element', () => {
  for (const step of [6,7]) {
    const names = new Set<string>()
    for (let i=0;i<5;i++) {
      const e:CombatEvent = {...contact(step), type:'kill', responseVariant:i, element:'fire'}
      const plan = planDemise(e, SPECIES.werewolf, 12, 1)
      names.add(plan.name)
      assert.deepEqual(plan, planDemise(e,SPECIES.werewolf,12,1))
      assert.equal(plan.finish,'seared')
      assert.equal(plan.up,0)
      if (step === 6) {
        assert.ok(!plan.slice && plan.cuts.length && plan.cuts.every(c=> c.limb === LIMB.legR))
        assert.ok(!['cleave','split','behead'].includes(fallStyle({...e,element:'physical'},true,i)))
      } else if (i===0 || plan.slice) {
        assert.ok(plan.slice && plan.slice.z > .7)
        const opposite = planDemise({...e,eccentricity:-.68},SPECIES.werewolf,12,1)
        assert.ok(opposite.slice && opposite.slice.z < -.7)
      }
    }
    assert.equal(names.size,5)
  }
})

test('weight follows the move, without overriding gestures or powers that carry the sword', () => {
  const check = contact(2), sweep = contact(6), chop = contact(7)
  assert.ok(reaction(chop).force > reaction(sweep).force)
  assert.ok(surfacePitch(chop) < surfacePitch(sweep) && surfacePitch(sweep) < surfacePitch(check))
  assert.ok(bladeStop(chop,[]) > bladeStop(check,[]))
  const kills:CombatEvent[] = Array.from({length:50},()=>({...chop,type:'kill'}))
  assert.ok(bladeStop(kills[0],kills) <= .1)
  for (const event of [{...chop,bladeCut:'crosscut'}, {...chop,powerId:'meteor'},
    {...chop,source:'air'}, {...chop,source:'pet'}] as const) {
    const neutral = {...event,bladeStep:undefined}
    assert.equal(surfacePitch(event),surfacePitch(neutral))
    assert.equal(reaction(event),reaction(neutral))
    assert.equal(bladeStop(event,[]),bladeStop(neutral,[]))
  }
})

test('spray follows the lateral impulse on both sides of the target instead of reversing with the wound', t => {
  const view = new Actors(new Scene())
  t.after(() => view.dispose())
  const sim = new CombatSim({seed:321}), tone = new Color(0x730706)
  const side:number[]=[]
  view['gore'].fan = (_x,_y,_z,x) => { side.push(Math.sign(x)) }
  for(const step of [1,2,6,7]) for(const eccentricity of [-.68,.68]) {
    view['bleed']({...contact(step),dx:0,dy:1,eccentricity},sim,tone,false)
  }
  assert.deepEqual(side,[-1,-1,1,1,1,1,-1,-1])
})
