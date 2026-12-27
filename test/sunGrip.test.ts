import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Raycaster, Scene, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { guardians, SunBody } from '../src/sunBody.ts'

test('the king wraps his real hammer without changing the socket, shared rig or release', async t => {
  const globals = globalThis as Record<string, unknown>
  for (const [k,v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
  const bytes = readFileSync('public/media/sun-king.glb')
  const asset = await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '')
  const king = new SunBody(asset, 'king'), other = new SunBody(asset, 'king')
  t.after(() => { king.dispose(); other.dispose() })
  const scene = new Scene()
  scene.add(king.root, other.root)
  const skeleton = king.mesh.skeleton
  assert.ok(king.mantle?.parent?.name.endsWith('Spine2'))
  assert.notEqual(king.mantle,other.mantle)
  const { position, skinWeight, skinIndex } = king.mesh.geometry.attributes
  let panels = 0
  for (let i=0;i<position.count;i++) {
    if (position.getY(i) > 1.53 || position.getY(i) < .96 || position.getZ(i) < .2) continue
    const x = position.getX(i)
    if (Math.abs(x)<.1) continue
    const leg = x>0?'LeftUpLeg':'RightUpLeg'
    let influence = 0
    for (let j=0;j<4;j++) if (skeleton.bones[skinIndex.getComponent(i,j)]!.name.endsWith(leg))
      influence += skinWeight.getComponent(i,j)
    if (influence>.94) panels++
  }
  assert.ok(panels>40,'the front hem must travel with the two thighs')
  const palm = skeleton.bones.findIndex(b => b === king.grip)
  const shared = skeleton.boneInverses[palm]!
  const original = shared.clone()
  const socket = king.blade.position.clone(), axis = king.blade.quaternion.clone()
  const knuckle = (name: string) => skeleton.bones.find(b => b.name.endsWith('RightHand' + name))!
  const local = (name: string) => king.blade.worldToLocal(knuckle(name).getWorldPosition(new Vector3()))
  for (const move of ['Walk', 'Strike', 'Sweep', 'Hit', 'Run'] as const) {
    king.play(move, 1, .08)
    for (const dt of [.06,.26,.27,.11,0,0]) {
      king.update(dt)
      assert.equal(king.blade.parent, king.grip)
      assert.deepEqual(king.blade.position, socket)
      assert.ok(king.blade.quaternion.equals(axis))
      for (const digit of ['Index','Middle','Ring','Pinky']) {
        for (const joint of [1,2,3]) {
          const v = local(digit + joint)
          assert.ok(Math.abs(Math.hypot(v.x,v.z) - .076) < .001, digit + joint)
        }
        assert.ok(local(digit + '1').z < 0 && local(digit + '3').z > 0)
      }
      assert.ok(local('Thumb3').z > .063)
    }
  }
  // Sample the wind-up and the stagger, not just the instant of contact.
  const shaft = new Raycaster(undefined, undefined, .01, 2)
  for (const move of ['Sweep','Strike','Hit'] as const) {
    king.play(move,2,0)
    for (let frame=0; frame<120; frame++) {
      king.update(1/60)
      king.root.updateMatrixWorld(true)
      shaft.ray.origin.setFromMatrixPosition(king.blade.matrixWorld)
      shaft.ray.direction.set(0,1,0).transformDirection(king.blade.matrixWorld)
      assert.equal(shaft.intersectObject(king.mantle!,false).length,0,move+' at '+frame)
    }
  }
  assert.ok(shared.equals(original))
  assert.equal(other.mesh.skeleton.boneInverses[palm], shared)
  assert.notEqual(skeleton.boneInverses[palm], shared)
  king.play('Fall', 1, 0)
  king.update(.089)
  assert.equal(king.blade.parent, king.grip)
  king.update(.002)
  assert.equal(king.blade.parent, scene)
  king.update(.15)
  assert.equal(skeleton.boneInverses[palm], shared)
  assert.ok(knuckle('Index3').getWorldPosition(new Vector3()).distanceTo(king.grip.getWorldPosition(new Vector3())) > .30)
})

test('the temple guard, priest and cult wrap the shaft through both attacks and open on release', async t => {
  const globals = globalThis as Record<string, unknown>
  for (const [k,v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
  for (const unit of [...guardians,'priest','cult'] as const) {
    const bytes = readFileSync('public/media/sun-' + unit + '.glb')
    const asset = await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '')
    const actor = new SunBody(asset, unit)
    const scene = new Scene()
    scene.add(actor.root)
    const skeleton = actor.mesh.skeleton
    const index = skeleton.bones.findIndex(b => b === actor.grip)
    const original = skeleton.boneInverses[index]
    for (const move of ['Walk','Strike','Run','Sweep','Hit'] as const) {
      actor.play(move, 1, .08)
      for (const dt of [.06,.26,.23,.22]) {
        actor.update(dt)
        for (const digit of ['Index','Middle','Ring','Pinky']) {
          for (const joint of [1,2,3]) {
            const bone = skeleton.bones.find(b => b.name.endsWith('RightHand' + digit + joint))!
            const point = actor.blade.worldToLocal(bone.getWorldPosition(new Vector3()))
            assert.ok(Math.abs(Math.hypot(point.x,point.z) - .041) < .001, unit+'/'+move+'/'+digit+joint)
          }
        }
      }
    }
    assert.notEqual(skeleton.boneInverses[index],original)
    actor.play('Fall',1,0)
    const release = actor.role === 'priest' ? .42 : .17
    actor.update(release-.002)
    assert.equal(actor.blade.parent, actor.grip)
    actor.update(.004)
    assert.equal(actor.blade.parent, scene)
    actor.update(.14)
    assert.equal(skeleton.boneInverses[index],original)
    actor.dispose()
  }
})
