import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { roundShape, tracerGeometry } from '../src/fieldBallistics.ts'

test('ammo changes the shape in flight, with one shared hull material and a tapered transparent wake', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const rounds = actors['rounds']
  for (const id of ['longbow','crossbow','pistol','rifle'] as const) {
    const types = (['standard','armor','hollow','dumdum'] as const).map(ammo => roundShape(id,ammo))
    assert.equal(new Set(types).size,4)
    assert.ok(types.every(key => key && rounds[key]))
  }
  for (const [type, mesh] of Object.entries(rounds)) {
    assert.equal(mesh.material,rounds.jacket.material)
    assert.equal(mesh.count,0)
    const geo = mesh.geometry
    assert.ok(geo.index && geo.index.count/3 <= 160,type)
    assert.ok(geo.index.array.every(i => i < geo.attributes.position.count))
    assert.ok(geo.attributes.position.array.every(Number.isFinite))
    assert.equal(geo.attributes.position.count,geo.attributes.color.count)
    if (type !== 'chakram') {
      geo.computeBoundingBox()
      assert.equal(Math.abs(geo.boundingBox!.max.z),0)
      assert.equal(geo.boundingBox!.min.z,-1)
    }
  }
  const {color,position} = actors['bolts'].geometry.attributes
  assert.equal(color.itemSize,4)
  for (let i=0;i<position.count;i++) {
    if (position.getZ(i) === -1 || i%3!==1) assert.equal(color.getW(i),0)
    else assert.ok(color.getW(i)>0)
  }
})

test('the first visible feather stays at its own muzzle while the tip follows the simulated shot', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({primary:'longbow', weaponAmmo:{longbow:'hollow'}})
  const arrow = sim['fireFriendly'](0,20,'longbow','physical')!
  arrow.x=.82
  arrow.y=.18
  actors['launch'].set(.78,1.31,-.13)
  actors['shotTick']=arrow.bornTick
  actors['shotWeapon']='longbow'
  actors['drawProjectiles'](sim,false)
  const batch = actors['rounds'].broad
  assert.equal(batch.count,1)
  const matrix = new Matrix4()
  batch.getMatrixAt(0,matrix)
  const feather = new Vector3(0,0,-1).applyMatrix4(matrix)
  assert.ok(feather.distanceTo(actors['launch']) < 1e-6)
  assert.equal(actors['bolts'].count,0)
  assert.equal(actors['streams'].count,0)
  arrow.x=6.7
  batch.count=0
  actors['drawProjectiles'](sim,false)
  batch.getMatrixAt(0,matrix)
  assert.ok(new Vector3(arrow.x,arrow.z+.115,arrow.y).distanceTo(new Vector3().setFromMatrixPosition(matrix))<1e-6)
  assert.ok(Math.abs(new Vector3().setFromMatrixScale(matrix).z-.88)<1e-6)
})

test('many shots in flight batch by silhouette and clear without retaining stale instances', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({primary:'smg'})
  for (let i=0; i<128; i++) sim['fireFriendly'](.01*i,16,'smg','physical')
  actors['drawProjectiles'](sim,false)
  assert.equal(actors['rounds'].jacket.count,128)
  assert.equal(actors['bolts'].count,128)
  assert.equal(actors['streams'].count,0)
  assert.equal(actors['shots'].count,0)
  assert.equal(Object.values(actors['rounds']).filter(b=>b.count).length,1)
  actors.clear()
  assert.equal(actors['rounds'].jacket.count,0)
  assert.equal(actors['bolts'].count,0)
})

test('dormant batches stay out of render lists and reappear on their first active frame', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim({primary:'smg'})
  const jacket = actors['rounds'].jacket
  const verify = () => {
    actors.sync(sim,1/60)
    for (const mesh of actors['batches']) assert.equal(mesh.visible,mesh.count>0,mesh.name)
  }
  verify()
  assert.equal(jacket.visible,false)
  sim['fireFriendly'](.1,16,'smg','physical')
  verify()
  assert.equal(jacket.visible,true)
  actors.clear()
  assert.ok(actors['batches'].every(mesh=>!mesh.visible))
  verify()
  assert.equal(jacket.visible,true)
})

test('the tracer ridge peaks just behind the tip and narrows as its heat falls away', () => {
  const geometry = tracerGeometry()
  const {position, color} = geometry.attributes
  assert.ok(geometry.index!.count/3 <= 36)
  const peak = Math.max(...Array.from({length:color.count}, (_,i) => color.getW(i)))
  for (let i=0; i<position.count; i++) {
    const back = -position.getZ(i)
    assert.ok(back>0 && back<=1)
    if (color.getW(i) === peak) assert.ok(back>0.1 && back<0.33)
    if (back>.4) assert.ok(color.getW(i) < peak*.5)
    if (back===1) assert.ok(Math.hypot(position.getX(i),position.getY(i))<.1)
  }
  assert.ok(peak>.8)
  geometry.dispose()
})
