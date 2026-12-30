import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { afterTargets } from '../src/afterRoutes.ts'
import { afterworld } from '../src/afterworld.ts'
import { sites } from '../src/voyageSites.ts'
import { World } from '../src/world.ts'

test('the eleven instruments translate only their sights and reuse the shadow and light budgets', () => {
  const names = new Set<string>()
  for (const [index, site] of sites.entries()) for (let i=0; i<3; i++) {
    const {x,y} = afterTargets(index)[i]
    const b = afterworld.instrument(index, i+1, ['rune','ore','relay'][i])
    assert.equal(b.group.name,'beacon-' + site.signals[i][1])
    names.add(b.group.name)
    const position = new T.Vector3()
    let meshes=0, lights=0, triangles=0
    b.group.traverse(o=>{
      if (o instanceof T.PointLight) {
        assert.equal(o.layers.mask,0)
        lights++
      }
      if (o instanceof T.Mesh) {
        meshes++
        triangles += o.geometry.index.count/3
        assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      }
    })
    assert.equal(lights,1)
    assert.ok(meshes<=6)
    assert.ok(triangles<3200)
    for (let frame=0;frame<60;frame++) {
      const t=frame/60
      const u=x+2.6*Math.sin(t*6),v=y+2.6*Math.cos(t*6)
      b.place(u,v,t,t>=.5)
      b.animate(t)
      b.group.getObjectByName('instrument-base')!.getWorldPosition(position)
      assert.ok(Math.hypot(position.x-x,position.z-y)<1e-6)
      assert.equal(b.group.position.x,u)
      assert.equal(b.group.position.z,v)
    }
  }
  assert.equal(names.size,11)
})

test('crossing, receiver and gangway give up the one active marker on travel, including return to the original maps', () => {
  const scene=new T.Scene(), w=new World(scene)
  try {
    w.setBiome('abbey', 2, 3, 39, false, {index:7,build:afterworld})
    w.setRouteTarget(8,-24,'relay')
    const receiver = scene.getObjectByName('beacon-knock')!
    assert.ok(receiver.visible)
    w.setRouteTarget(8,-26.5,'nine')
    const step = scene.getObjectByName('beacon-boarding')!
    assert.ok(step.visible)
    assert.equal(receiver.visible,false)
    w.setRouteTarget(8,-26.5,'nine',.7)
    assert.equal(scene.getObjectByName('beacon-boarding'), step)
    w.setRouteTarget(0,0,'off')
    assert.equal(step.visible,false)
    w.setBiome('desert', 12, 1, 39, false, {index:5,build:afterworld})
    w.setRouteTarget(9,-10,'passage')
    assert.ok(scene.getObjectByName('beacon-cross')?.visible)
    assert.equal(scene.getObjectByName('beacon-boarding'),undefined)
    w.setBiome('salisbury', 73, 1)
    w.setRouteTarget(8,-26.5,'nine')
    assert.equal(scene.getObjectByName('beacon-boarding'),undefined)
    w.setRouteTarget(-13,-9,'rune')
    assert.ok(scene.getObjectByName('beacon-rune')?.visible)
  } finally {w.dispose()}
})
