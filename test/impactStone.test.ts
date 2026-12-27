import test from 'node:test'
import assert from 'node:assert/strict'
import {Color, Scene} from 'three'
import {Actors} from '../src/actors.ts'
import {approachHeight, basalt, fallingStone, impactBasin, thermalState} from '../src/impactStone.ts'

test('the rock and basin each use one bounded surface with finite heat and relief data', () => {
  for (const mesh of [fallingStone(),impactBasin()]) {
    const {position,color,seam} = mesh.attributes
    assert.ok(position.count<=2000)
    assert.equal(position.count%3,0)
    assert.equal(position.count, color.count)
    assert.equal(position.count, seam.count)
    assert.equal(color.itemSize,4)
    for (const attr of [position,color,seam]) assert.ok(attr.array.every(Number.isFinite))
    mesh.dispose()
  }
  const b = basalt(true), r = basalt(false)
  assert.notEqual(b.customProgramCacheKey(), r.customProgramCacheKey())
  assert.equal(b.depthWrite, false)
  assert.equal(b.forceSinglePass, true)
  assert.equal(r.depthWrite, true)
  b.dispose()
  r.dispose()
})

test('the rock accelerates into the ground and the crater cools before the soot fades', () => {
  assert.equal(approachHeight(0),0)
  assert.ok(approachHeight(.5)*2>approachHeight(1))
  const light = new Color()
  assert.equal(thermalState(light,0,8.5,1.35,1),light)
  assert.equal(light.r,1.35)
  assert.equal(light.g,1)
  thermalState(light,3,5.5,1.35,0)
  assert.ok(light.r<.015)
  assert.equal(light.g,1)
  assert.equal(light.b,.28)
  assert.equal(thermalState(light,8.5,0,1.35,1).g,0)
})

test('three concurrent casts and a later echo reach their marks on their own impact tick', t => {
  const view = new Actors(new Scene())
  t.after(() => view.dispose())
  for(let i=0;i<4;i++) view['descend'](3*i,4,3.8,(i===3 ? 21 : 19)/60)
  for(let tick=1;tick<=22;tick++) {
    view['bolides'].count = 0
    view['stepFx'](1/60)
    if(tick===18) assert.equal(view['bolides'].count,4)
    if(tick===20) assert.equal(view['bolides'].count,1)
    if(tick===22) assert.equal(view['bolides'].count,0)
  }
  for(let i=0;i<40;i++) view['poolFx']('basin',i,0,.053,1,0,0,8.5,2,new Color())
  view['stepFx'](.1)
  assert.equal(view['basins'].count,12)
  view['basins'].count = 0
  view['stepFx'](8.5)
  assert.equal(view['basins'].count,0)
})

test('the hot fissures branch through shared edges within a single mobile crater budget', () => {
  const mesh = impactBasin()
  const { position, color, seam } = mesh.attributes
  const indices = mesh.getIndex()!
  const bytes = position.array.byteLength + color.array.byteLength + seam.array.byteLength + indices.array.byteLength
  assert.ok(bytes <= 20 * 1024)
  assert.ok(indices.count / 3 <= 664)
  const neighbours = new Map<number, Set<number>>()
  for (let i=0; i<indices.count; i+=3) {
    for (let j=0; j<3; j++) {
      const a = indices.getX(i+j), b = indices.getX(i+(j+1)%3)
      assert.ok(a < position.count && a !== b)
      if (seam.getX(a) < .21 || seam.getX(b) < .21) continue
      if (!neighbours.has(a)) neighbours.set(a, new Set())
      if (!neighbours.has(b)) neighbours.set(b, new Set())
      neighbours.get(a)!.add(b)
      neighbours.get(b)!.add(a)
    }
  }
  // An isolated hot triangle has no junction. Each fault should split
  // before it reaches the cool rim at the edge of the ejecta.
  assert.ok([...neighbours.values()].filter(edges => edges.size >= 3).length >= 6)
  for (const i of neighbours.keys()) {
    assert.ok(Math.hypot(position.getX(i), position.getZ(i)) < .61)
    assert.equal(color.getW(i), 1)
  }
  mesh.dispose()
})
