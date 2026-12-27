import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type ElementId, type Enemy } from '../src/combat.ts'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { FliesView } from '../src/fliesView.ts'
import { SLIME } from '../src/flies.ts'
import { flightHull } from '../src/hostileFlight.ts'

test('the casting silhouette travels with the volley and cannot leak into a recycled slot', () => {
  const sim = new CombatSim({ seed: 1 })
  const caster = { breed:'draconian', x:0, y:0, radius:.4 } as Enemy
  const strike = SPECIES.draconian.strikes.find(s => s.shape === 'volley')!
  sim['castVolley'](caster,strike,1,0)
  caster.breed = 'frostseer'
  const volley = sim.projectiles.filter(p => p.active)
  assert.equal(volley.length, 5)
  assert.ok(volley.every(p => p.emitter === 'draconian' && p.element === 'fire'))
  const first = sim['activeProjectiles'][0]
  sim['releaseProjectile'](0, first)
  const reused = sim['spawnProjectile'](0,0,1,0,1,7,5,true,'pistol','physical',.1,2,1)
  assert.equal(reused,first)
  assert.equal(reused?.emitter,undefined)
  const foe = { kind:'shooter', guise:'hexer', x:0, y:0, radius:.3 } as Enemy
  sim['enemyFire'](foe, 1, 0)
  assert.ok(sim.projectiles.some(p => p.active && p.emitter === 'hexer'))
})

test('each missile family stays centred on the live shot without lines, tails or random drift', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim()
  const mesh = actors['hostileRounds'], light = actors['flares'], rocks = actors['debris']
  const shot = sim['spawnProjectile'](2,1,.75,-.6,.8,6,12,false,'enemy','physical',.16,2,1)!
  const images = new Set<string>()
  const cases: [ElementId, Breed?, boolean?][] = [
    ['fire','draconian'], ['fire','cantor'], ['fire'], ['electric','grey'], ['electric','hexer'],
    ['electric','quiet'], ['ice','frostseer'], ['ice','mothman'], ['physical','hexer'],
    ['fire',undefined,true], ['ice',undefined,true], ['electric',undefined,true],
  ]
  const centre = new Vector3(shot.x,shot.z+.08,shot.y)
  const matrix = new Matrix4()
  for (const [element, emitter, bossVolley] of cases) {
    Object.assign(shot, { element, emitter, bossVolley })
    const before = {...shot}
    const draw = () => {
      mesh.count = light.count = rocks.count = 0
      actors['drawProjectiles'](sim,true)
      assert.equal(light.count, 1)
      assert.equal(actors['streams'].count, 0)
      assert.ok(mesh.count + rocks.count >= 2 && mesh.count + rocks.count <= 4)
      const core = rocks.count ? rocks : mesh
      core.getMatrixAt(0,matrix)
      assert.ok(new Vector3().setFromMatrixPosition(matrix).distanceTo(centre)<1e-5)
      for (let i=0; i<mesh.count; i++) {
        mesh.getMatrixAt(i, matrix)
        assert.ok(new Vector3().setFromMatrixPosition(matrix).distanceTo(centre) < 1.6*shot.radius)
        assert.ok(matrix.determinant() > 0)
      }
      return [mesh.instanceMatrix.array.slice(0,mesh.count*16),mesh.instanceColor!.array.slice(0,mesh.count*3)].join('/')
    }
    const key = draw()
    assert.equal(draw(),key)
    assert.equal(images.has(key), false, element + '/' + emitter)
    images.add(key)
    assert.deepEqual(shot, before)
  }
})

test('a saturated pool never drops a hostile core, even after the glow budget runs out', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim()
  for (let i=0; i<sim.projectiles.length; i++) {
    assert.ok(sim['spawnProjectile'](i,0,1,1,0,5,7,false,'enemy','ice',.18,2,1,true))
  }
  actors['drawProjectiles'](sim,true)
  const mesh = actors['hostileRounds']
  const seen = new Set<number>()
  for (let i=0; i<mesh.count; i++) {
    const o = 16*i
    if (mesh.instanceMatrix.array[o+14] === 0) seen.add(mesh.instanceMatrix.array[o+12])
  }
  for (const p of sim.projectiles) assert.ok(seen.has(p.x))
  assert.ok(mesh.count <= mesh.instanceMatrix.count)
})

test('bevel faces wind outwards and the projectile mesh remains cheap', () => {
  const geo = flightHull()
  const pos = geo.getAttribute('position')
  assert.ok(pos.count / 3 <= 48)
  for (let i=0; i<pos.count; i+=3) {
    const a = new Vector3().fromBufferAttribute(pos,i)
    const b = new Vector3().fromBufferAttribute(pos,i+1)
    const c = new Vector3().fromBufferAttribute(pos,i+2)
    assert.ok(b.sub(a).cross(c.sub(a)).dot(a)>0)
  }
  geo.dispose()
})

test('spit travels as one tumbling, volume preserving sac over the original arc', t => {
  const sim = new CombatSim(), view = new FliesView()
  t.after(() => view.dispose())
  const acid = sim.flies.globs[0]
  Object.assign(acid, { active:true, from:1.6, x:1, y:2, toX:5, toY:8 })
  const matrix = new Matrix4()
  for (const u of [0,.25,.5,.75,1]) {
    acid.age = u * SLIME.flight
    view['drawSlime'](sim)
    assert.equal(view['globs'].count,1)
    view['globs'].getMatrixAt(0,matrix)
    const centre = new Vector3(1+4*u, 1.6*(1-u)+7*u*(1-u)+.08, 2+6*u)
    assert.ok(new Vector3().setFromMatrixPosition(matrix).distanceTo(centre)<1e-5)
    assert.ok(Math.abs(matrix.determinant()-1)<1e-5)
  }
})

test('the forged cap points downrange and a cold slug keeps a smaller halo than an enchanted round', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const sim = new CombatSim()
  const mesh = actors['hostileRounds'], light = actors['flares']
  const shot = sim['spawnProjectile'](1,2,.75,.6,.8,6,12,false,'enemy','physical',.16,2,1)!
  shot.emitter = 'quiet'
  const m = new Matrix4()
  actors['drawProjectiles'](sim,false)
  assert.equal(mesh.count,2)
  mesh.getMatrixAt(1,m)
  const cap = new Vector3().setFromMatrixPosition(m).sub(new Vector3(shot.x,shot.z+.08,shot.y))
  assert.ok(cap.length() < shot.radius)
  assert.ok(cap.normalize().dot(new Vector3(.6,0,.8)) > .99999)
  light.getMatrixAt(0,m)
  const cold = m.determinant()
  mesh.count = light.count = 0
  shot.element = 'electric'
  actors['drawProjectiles'](sim,false)
  assert.equal(mesh.count,2)
  assert.equal(light.count,1)
  light.getMatrixAt(0,m)
  assert.ok(m.determinant() > cold)
})
