import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Scene, InstancedBufferAttribute } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { claw } from '../src/hunt.ts'
import { dive } from '../src/shrike.ts'
import { OMEN, Omens } from '../src/omens.ts'
import { convergenceRadius, lockedVolley } from '../src/wardens.ts'

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-5, a + ' != ' + b)

test('each swipe, dive and charge has just one footprint and a simulation-driven clock', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const omens = actors['omens']
  const shape = omens.mesh.geometry.getAttribute('aShape')
  for (const move of [
    { type: 'swipe', style: 0 }, { type: 'swipe', style: 1 }, { type: 'swipe', style: 2 },
    { type: 'charge', hunter: true }, { type: 'charge', hunter: false }, { type: 'dive' },
    { type: 'melee', kind: 'grunt', opening: true }, { type: 'melee', kind: 'brute' },
  ] as const) {
    const sim = CombatSim.guardLesson(move)
    const enemy = sim.enemies.find(e => e.active)!
    const time = enemy.telegraph
    assert.equal(enemy.warningDuration, time)
    for (const elapsed of [0, .35, .9, .99]) {
      enemy.telegraph = time * (1-elapsed)
      omens.begin(.01)
      actors['drawWarning'](sim,enemy,-Math.PI/2)
      omens.finish()
      assert.equal(omens.mesh.geometry.instanceCount,1)
      close(shape.getW(0), elapsed)
      if (move.type === 'swipe') {
        assert.equal(shape.getX(0),OMEN.arc)
        close(shape.getY(0),claw.reach)
        close(shape.getZ(0),claw.halfAngle)
      } else if (move.type === 'melee') {
        assert.equal(shape.getX(0),OMEN.disc)
        close(shape.getZ(0),enemy.radius + (move.kind === 'grunt' ? .5 : .73))
      } else {
        assert.equal(shape.getX(0),OMEN.line)
        close(shape.getY(0), move.type === 'dive' ? dive.reach : 7.36)
      }
    }
  }
})

test('inward and outward Warden lanes trace the locked direction, including the safe gaps', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const omens = actors['omens']
  const sim = new CombatSim({route:true,stage:3})
  sim['spawnEnemy']('boss',4)
  const e = sim.enemies.find(enemy => enemy.active && enemy.kind==='boss')!
  for (const stage of [1,2,3]) for (const index of [0,1]) {
    const plan = lockedVolley(stage,true,index)!
    const heading = .38
    Object.assign(e,{volley:plan,chargeX:Math.cos(heading),chargeY:Math.sin(heading),telegraph:plan.windup*.32})
    omens.begin(0)
    actors['drawWarning'](sim,e,0)
    omens.finish()
    const { geometry } = omens.mesh
    assert.equal(geometry.instanceCount,plan.offsets.length)
    const shape = geometry.getAttribute('aShape'), place = geometry.getAttribute('aPlace')
    plan.offsets.forEach((offset,i) => {
      const start = plan.inward ? convergenceRadius : e.radius
      const end = plan.inward ? e.radius : 14
      assert.equal(shape.getX(i),OMEN.ray)
      close(shape.getW(i),.68)
      close(place.getX(i),e.x+Math.cos(heading+offset)*start)
      close(place.getY(i),e.y+Math.sin(heading+offset)*start)
      close(place.getX(i)+place.getZ(i)*shape.getY(i),e.x+Math.cos(heading+offset)*end)
      close(place.getY(i)+place.getW(i)*shape.getY(i),e.y+Math.sin(heading+offset)*end)
    })
  }
})

test('a full pool plus environmental cues share a draw without losing the last danger', t => {
  const view = new Omens(), tint = new Color('#e98753')
  t.after(() => view.dispose())
  const {geometry, material} = view.mesh
  view.begin(.016,4,9)
  for(let i=0;i<96;i++) view.add('disc',i,0,1,0,0,1,.4,tint)
  for(let i=0;i<256;i++) view.add('line',i,0,1,0,8,.64,.6,tint,1,true)
  view.finish()
  assert.equal(geometry.instanceCount,352)
  assert.deepEqual(material.uniforms.focus.value.toArray(),[4,9,1])
  assert.equal(geometry.getAttribute('aTint').getW(0),1)
  assert.equal(geometry.getAttribute('aTint').getW(351),-1)
  assert.equal(geometry.getAttribute('aPlace').getX(351),255)
  view.begin(.016)
  view.add('arc',1,1,1,0,3,.8,.42,tint,1,true)
  view.finish()
  assert.equal(geometry.instanceCount,1)
  assert.equal(material.uniforms.focus.value.z,0)
  const data = geometry.getAttribute('aPlace')
  assert.ok(data instanceof InstancedBufferAttribute)
  assert.deepEqual(data.updateRanges,[{start:0,count:4}])
  view.clear()
  assert.equal(view.mesh.visible,false)
})
