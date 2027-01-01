import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SPECIES } from '../src/bestiary.ts'
import type { CombatEvent } from '../src/combat.ts'
import { Creatures } from '../src/creatures.ts'
import { FIELD } from '../src/creatureShader.ts'
import { Conduction, discharge } from '../src/electric.ts'
import { momentum, widening } from '../src/woundTrack.ts'

const shot:CombatEvent = {
  weapon:'shotgun', source:'shotgun', type:'hit', element:'physical', zone:'core',
  x:0, y:0, z:1, dx:1, dy:0, power:12, rank:2, grouping:1, woundId:1,
}

test('muzzle distance narrows single marks in the wound palette, repeated hits reuse its two skin samples', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  const skin = new Float32Array([
    -.14,.50,.01, -1,0,0, 0,1,.4,
     .15,.51,.01,  1,0,0, 0,1,.4,
  ])
  const rig = {skin,species:SPECIES.dogman} as Parameters<Creatures['wound']>[1]
  function paint(e:CombatEvent) {
    const at = view['wound'](m,rig,e,.2)
    assert.equal(at,0)
    assert.equal(view['wound'](m,rig,e,.2,at),9)
    assert.deepEqual([...m.channels.slice(0,2)],[1,-1])
    return {entry:m.wounds[3],exit:m.wounds[7]}
  }
  for(const weapon of ['shotgun','sunjaw','cindermaw','blunderbuss','saltshot'] as const) {
    const pellet = {...shot,weapon,source:weapon}
    const near = {...pellet,pelletTravel:1}
    const far = {...pellet,pelletTravel:7}
    let previous = 0
    for(const e of [far,near]) {
      m.reset({id:0,generation:1,x:0,y:0} as Parameters<typeof m.reset>[0],'dogman')
      m.yaw=0
      const first=paint(e)
      assert.ok(first.entry>previous,weapon)
      previous=first.entry
      const second=paint({...e,grouping:3})
      assert.ok(first.exit>first.entry && second.entry>first.entry && second.exit>first.exit,weapon)
      assert.deepEqual(paint({...far,grouping:2}),second)
      assert.equal(m.nextWound,2)
    }
    assert.ok(momentum(near)>momentum(far))
    assert.ok(widening(near)>widening(far))
  }
})

test('the payload widens the weapon it belongs to and cannot change a borrowed power or a delayed wound',()=>{
  const shell:CombatEvent={...shot,weapon:'sunjaw',source:'sunjaw',element:'fire',pelletTravel:3.3}
  assert.ok(widening({...shell,openedPayload:true})>widening({...shell,openedPayload:false}))
  const barb:CombatEvent={...shot,weapon:'thornjack',source:'thornjack',perforated:true}
  const open={...barb,openedPayload:true}
  assert.ok(widening(open)>widening(barb))
  assert.ok(widening(open,true)/widening(barb,true)>widening(open)/widening(barb))
  for (const patch of [{powerId:'meteor'},{source:'pet'},{lingering:true}] as const) {
    assert.equal(widening({...open,...patch}),widening({...barb,...patch}))
  }
})

test('Storm Tines has two local peaks on a single wound, a cartridge one, lightning uses whole-body voltage',()=>{
  const coil:CombatEvent={...shot,weapon:'arcfork',source:'arcfork',element:'electric'}
  const cartridge:CombatEvent={...shot,weapon:'pistol',source:'pistol',round:'electric',element:'electric'}
  const lightning:CombatEvent={...coil,source:'lightning',powerId:'lightning'}
  const charge=new Conduction()
  function local(slot:number, fork:boolean) {
    const value=-Math.fround(charge.signal(.63))
    assert.equal(Math.floor(value),slot+(fork?4:0))
    return value-Math.floor(value)
  }
  for (let slot=0;slot<4;slot++) {
    assert.ok(charge.strike(coil,slot))
    const start=local(slot,true)
    charge.step(.09)
    const dip=local(slot,true)
    charge.step(.065)
    const pulse=local(slot,true)
    assert.ok(start>pulse && pulse>dip+.3)
    assert.equal(charge.scar,0)
    assert.ok(!charge.strike({...coil,lingering:true},slot))
    assert.equal(local(slot,true),pulse)
    assert.equal(discharge({...coil,lingering:true}),0)
    assert.ok(charge.strike(cartridge,slot))
    const first=local(slot,false)
    charge.step(.09)
    assert.ok(local(slot,false)<first)
    charge.step(.11)
    assert.equal(charge.signal(0),0)
    charge.strike(coil,slot)
    charge.strike(lightning,slot)
    assert.equal(charge.signal(.63),.63)
    assert.equal(charge.scar,1)
    charge.clear()
    assert.equal(charge.signal(0),0)
  }
})

test('blood can be disabled mid-fight without losing the point of an electrical hit', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.reset({ id: 0, generation: 1, x: 0, y: 0 } as Parameters<typeof m.reset>[0], 'dogman')
  m.yaw = 0
  const skin = new Float32Array([-.14, .50, .01, -1, 0, 0, 0, 1, .4])
  const rig = { skin, species: SPECIES.dogman } as Parameters<Creatures['wound']>[1]
  view['wound'](m, rig, shot, .2)
  view['wound'](m, rig, { ...shot, woundId: 2 }, .2)
  assert.ok(m.wounds[7] > 0)

  const cell = FIELD.wounds * 4
  view.gore = 0
  const fork: CombatEvent = { ...shot, element: 'electric', weapon: 'arcfork', source: 'arcfork' }
  assert.equal(view['wound'](m, rig, fork, .2), 0)
  assert.ok(m.charge.strike(fork, m.channel))
  assert.equal(m.charge.wound, 0)
  assert.equal(m.channels[0], 0)
  view['header'](0, rig, m.from, m.to, m.wounds, m.tint, 1)
  const data = view['data']
  assert.deepEqual(data.slice(cell, cell + 3), skin.slice(0, 3))
  for (let i = 3; i < 16; i += 4) assert.equal(data[cell+i], 0)
  assert.equal(m.leakTime, 0)
  view.gore = 1
  view['header'](0, rig, m.from, m.to, m.wounds, m.tint, 1)
  assert.equal(data[cell+3], 0)
  assert.equal(data[cell+7], m.wounds[7])
})
