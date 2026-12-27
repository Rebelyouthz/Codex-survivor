import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { SunBody } from '../src/sunBody.ts'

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
