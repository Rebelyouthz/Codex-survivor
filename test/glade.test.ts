import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { currentMap, fallSurface, spillRate } from '../src/brookView.ts'
import { FALL } from '../src/campBrook.ts'
import { World } from '../src/world.ts'

test('each strand leaves the lip at the same time and falls under gravity into the actual pool', () => {
  const fall = fallSurface()
  const { position, uv } = fall.attributes
  assert.equal(position.count, 17 * 17)
  for (let i = 0; i < position.count; i++) {
    const time = (1 - uv.getY(i)) / spillRate
    assert.ok(Math.abs(position.getY(i) - (FALL.height - 4.905*time*time)) < 1e-6)
    const forward = position.getZ(i) - position.getZ(i % 17)
    assert.ok(Math.abs(forward - FALL.reach*spillRate*time) < 1e-6)
  }
  fall.dispose()
})

test('lake, brook and falling water keep one sheet each and one immutable 4 KiB tile across visits', t => {
  const scene = new THREE.Scene(), world = new World(scene)
  t.after(() => world.dispose())
  const map = currentMap(), version = map.version
  assert.ok(map.image.data)
  assert.equal(map.image.data.byteLength,4096)
  assert.equal(map.format, THREE.RedFormat)
  assert.equal(map.wrapS, THREE.RepeatWrapping)
  assert.equal(map.wrapT, THREE.RepeatWrapping)
  assert.equal(map.magFilter, THREE.LinearFilter)
  assert.equal(map.minFilter, THREE.LinearFilter)
  assert.equal(map.generateMipmaps, false)
  const expected = new Map([['lake',224],['cascade',512],['brook',768]])
  for (const seed of [11,25]) {
    world.setBiome('hideout',seed)
    world.update(seed)
    let sheets = 0
    scene.traverse(item => {
      if (!expected.has(item.name)) return
      sheets++
      assert.ok(item instanceof THREE.Mesh)
      const material = item.material
      assert.ok(material instanceof THREE.ShaderMaterial && material.forceSinglePass)
      assert.equal(material.uniforms.eddies.value,map)
      const version = material.version
      assert.equal(material.uniforms.fineWater.value,seed === 11)
      world.waterDetail = seed !== 11
      assert.equal(material.uniforms.fineWater.value,seed !== 11)
      world.waterDetail = seed === 11
      assert.equal(material.version,version)
      assert.equal(material.uniforms.time.value,seed)
      const sun = material.uniforms.sun.value
      assert.ok(Math.abs(sun.length() - 1) < 1e-6 && sun.y > 0 && sun.z < 0)
      assert.equal(material.uniforms.working.value,0)
      const bed = item.geometry.getAttribute('bed')
      assert.equal(bed.count,item.geometry.getAttribute('position').count)
      assert.ok(bed.normalized && bed.itemSize === 2)
      assert.equal(item.geometry.index.count / 3,expected.get(item.name))
    })
    assert.equal(sheets,3)
    world.waterDetail = false
    assert.equal(map.version,version)
    world.setBiome('salisbury')
  }
})

test('each tuft uses all 24 vertices, with three fine stems and three bent blades in a single batch', t => {
  const scene = new THREE.Scene(), world = new World(scene)
  t.after(() => world.dispose())
  for (const biome of ['salisbury','hideout','witchwood'] as const) {
    world.setBiome(biome,11)
    const tufts = scene.getObjectByName('wind-grass') as THREE.InstancedMesh
    assert.ok(tufts && tufts.isInstancedMesh)
    const {position, normal, color, stem} = tufts.geometry.attributes
    const index = tufts.geometry.index!
    assert.equal(index.count,36)
    assert.equal(new Set(index.array).size,24)
    assert.equal(position.count,24)
    assert.equal(stem.count,position.count)
    const phases = new Set<number>()
    assert.ok(tufts.count <= 12800)
    let roots = 0
    for (let i = 0; i < position.count; ++i) {
      assert.ok(new THREE.Vector3().fromBufferAttribute(normal,i).lengthSq() > .99)
      if (!position.getY(i)) {
        roots++
        assert.ok(color.getY(i) < .35)
        assert.deepEqual([stem.getX(i), stem.getY(i), stem.getZ(i)], [0, 0, 0])
      } else if (stem.getZ(i) === 1) {
        phases.add(stem.getW(i))
      } else {
        // Both edges of the fold follow the same centreline and phase.
        const other = position.getY(i - 1) === position.getY(i) ? i - 1 : i + 1
        assert.ok(stem.getZ(i) > 0 && stem.getZ(i) < 1)
        assert.equal(stem.getX(i), stem.getX(other))
        assert.equal(stem.getY(i), stem.getY(other))
        assert.equal(stem.getZ(i), stem.getZ(other))
        assert.equal(stem.getW(i), stem.getW(other))
      }
    }
    assert.equal(roots,12)
    assert.equal(phases.size,6)
    const version = tufts.instanceMatrix.version
    const colors = tufts.instanceColor!.version
    world.update(.7)
    world.update(2.2)
    assert.equal(tufts.instanceMatrix.version,version)
    assert.equal(tufts.instanceColor!.version,colors)
  }
})
