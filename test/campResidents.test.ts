import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CampResidents } from '../src/campResidents.ts'
import { ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE } from '../src/campPeople.ts'
import { BUILDINGS } from '../src/progression.ts'
import { TRADE_POST } from '../src/campLayout.ts'

const bare = { buildings: { hearth: 0, home: 0, shop: 0 }, memories: [] }
const settled = {
  buildings: { hearth: BUILDINGS.hearth.phases.length, home: BUILDINGS.home.phases.length, shop: BUILDINGS.shop.phases.length },
  memories: ['trader','elias-free'],
}
const far = { x: 9, y: 7 }
function actor(cast: CampResidents, name: string) {
  const mesh = cast.root.getObjectByName(name)
  assert.ok(mesh instanceof T.SkinnedMesh)
  return mesh
}
function near(body: T.Object3D, anchor: typeof far, radius = .01) {
  assert.ok(Math.hypot(body.position.x-anchor.x, body.position.z-anchor.y) < radius)
}

test('returning to camp reuses one body per resident, at the same landmarks as their conversations', () => {
  const cast = new CampResidents(new T.Scene())
  cast.update(false,0,far,bare)
  assert.equal(cast.root.children.length,0)
  cast.update(true,0,far,bare)
  const sera = actor(cast,'Sera'), inez = actor(cast,'Inez')
  near(sera,SERA_FIRE,.36)
  near(inez,TRADE_POST)
  assert.equal(cast.root.getObjectByName('Elias'),undefined)
  assert.equal(sera.getObjectByName('block')!.scale.y,1)
  cast.update(true,1,far,{ ...settled, memories: [] })
  near(inez,TRADE_POST)
  cast.update(true,2,far,settled)
  near(sera,SERA_DESK,1.08)
  near(inez,INEZ_STALL)
  const elias = actor(cast,'Elias')
  near(elias,ELIAS_FIRE,.36)
  assert.equal(sera.getObjectByName('block')!.scale.y,0)
  let draws = 0, triangles = 0
  cast.root.traverseVisible(node => {
    if (!(node instanceof T.Mesh)) return
    draws++
    triangles += node.geometry.index!.count / 3
  })
  assert.equal(draws,3)
  assert.ok(triangles < 12000)
  cast.update(false,3,far,settled)
  assert.ok(!cast.root.visible)
  cast.update(true,4,far,bare)
  assert.ok(!elias.visible)
  near(sera,SERA_FIRE,.36)
  near(inez,TRADE_POST)
  cast.update(true,5,far,settled)
  assert.equal(actor(cast,'Elias'),elias)
  assert.equal(actor(cast,'Sera'),sera)
  assert.equal(actor(cast,'Inez'),inez)
})

test('Sera looks up from the map once on arrival and rests even when Liv lingers beside her', () => {
  const cast = new CampResidents(new T.Scene())
  const visit = {x:-1.55,y:.89}
  cast.update(true,0,far,bare)
  const sera = actor(cast,'Sera')
  const hand = sera.getObjectByName('right hand')!, head = sera.getObjectByName('head')!
  const rest = hand.position.y, reading = head.rotation.x
  cast.update(true,.1,visit,bare,false,false)
  cast.update(true,.7,visit,bare,false,false)
  assert.ok(Math.abs(hand.position.y-rest) < 1e-8)
  cast.update(true,1,visit,bare)
  cast.update(true,1.7,visit,bare)
  assert.ok(hand.position.y > rest+.3 && head.rotation.x < reading-.14)
  cast.update(true,5,visit,bare)
  assert.ok(Math.abs(hand.position.y-rest) < 1e-8)
  cast.update(true,6,far,bare)
  cast.update(true,7,visit,bare)
  cast.update(true,7.8,visit,bare)
  assert.ok(hand.position.y > rest+.3)
  cast.update(true,8,visit,bare,true)
  const fixed = sera.skeleton.bones.map((b:T.Bone) => b.quaternion.toArray())
  cast.update(true,100,visit,bare,true)
  assert.deepEqual(sera.skeleton.bones.map((b:T.Bone) => b.quaternion.toArray()),fixed)
})

test('Elias reaches the headset from either side without an elbow flip, then offers a hand after repairs', () => {
  const cast = new CampResidents(new T.Scene())
  for (const turn of [-1,0,1.3]) {
    const visit = {x:ELIAS_FIRE.x+Math.sin(turn),y:ELIAS_FIRE.y+Math.cos(turn)}
    cast.update(false,0,far,settled)
    const previous = new T.Vector3(), now = new T.Vector3()
    for (let frame=0;frame<122;frame++) {
      cast.update(true,frame/60,visit,settled)
      const elias = actor(cast,'Elias')
      const elbow = elias.getObjectByName('left elbow')!, hand = elias.getObjectByName('left hand')!
      elbow.getWorldPosition(now)
      if (frame) assert.ok(now.distanceTo(previous)<.065)
      assert.ok(Math.abs(elbow.position.distanceTo(hand.position)-.24) < .0001)
      if (frame === 45) assert.ok(hand.position.y>.46)
      previous.copy(now)
    }
  }
  const done = { ...settled, memories: [...settled.memories,'elias-repair'] }
  cast.update(false,3,far,done)
  cast.update(true,4,ELIAS_FIRE,done)
  cast.update(true,4.7,ELIAS_FIRE,done)
  const offered = actor(cast,'Elias').getObjectByName('left hand')!.position
  assert.ok(offered.x > .34 && offered.z > .23 && offered.y < .43)
})

test('Inez keeps a planted staff while turning to offer her wares', () => {
  const cast = new CampResidents(new T.Scene())
  cast.update(true,0,far,settled)
  const inez = actor(cast,'Inez'), grip = inez.getObjectByName('right hand')!
  const fixed = grip.getWorldPosition(new T.Vector3())
  const offer = inez.getObjectByName('left hand')!
  const rest = offer.position.y
  for (let i=0;i<60;i++) {
    cast.update(true,i/60,{x:INEZ_STALL.x-1,y:INEZ_STALL.y+.52},settled)
    assert.ok(grip.getWorldPosition(new T.Vector3()).distanceTo(fixed) < .001)
  }
  assert.ok(offer.position.y > rest+.15)
})
