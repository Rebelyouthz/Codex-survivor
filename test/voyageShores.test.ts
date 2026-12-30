import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { shore } from '../src/afterworldTides.ts'
import { sites } from '../src/voyageSites.ts'
import { surfaceFor, weatherGround, type Shore, type Surface } from '../src/terrain.ts'

function shaderFor(surface: Surface, coast?: Shore) {
  const ground = new T.MeshStandardMaterial()
  const clock = { value: 0 }
  weatherGround(ground, surface, clock, undefined, coast)
  const shader = { ...T.ShaderLib.standard, uniforms: {} as Record<string, T.IUniform> }
  ground.onBeforeCompile(shader as Parameters<typeof ground.onBeforeCompile>[0], {} as T.WebGLRenderer)
  const key = ground.customProgramCacheKey()
  ground.dispose()
  return { ...shader, key, clock }
}

test('the eleven wet crossings all replace the existing wave pass, sharing a program per surface', () => {
  const water = new Map<string,string>()
  const coastlines = new Set<number>()
  for (const [index, site] of sites.entries()) for (const [sector, biome] of site.biomes.entries()) {
    const coast = shore(index, sector + 1)
    const surface = surfaceFor(biome)
    if (!coast) {
      assert.ok(surface !== 'rain' && surface !== 'flood', site.title)
      continue
    }
    assert.equal(coast.surface, surface)
    const s = shaderFor(surface, coast)
    if (water.has(s.key)) assert.equal(water.get(s.key), s.fragmentShader)
    else water.set(s.key, s.fragmentShader)
    assert.equal(s.uniforms.seasonTime, s.clock)
    assert.ok(s.fragmentShader.includes(coast.pattern))
    assert.doesNotMatch(s.fragmentShader, /texture2D\(\s*map\s*,/)
    const plain = shaderFor(surface)
    assert.notEqual(s.key, plain.key)
    assert.ok(!plain.fragmentShader.includes(coast.pattern))
    assert.ok(!plain.uniforms.shoal)
    coastlines.add(s.uniforms.shoal.value.getHex())
  }
  assert.equal(water.size, 2)
  assert.equal(coastlines.size, 11)
})

test('crossing from the rescue boat to a new run never reuses a borrowed light or weather mask', () => {
  const sea = shore(7,3)!
  const marsh = shore(7,1)!
  const wet = shaderFor('flood', sea)
  const again = shaderFor('flood', shore(7,3))
  assert.ok(wet.uniforms.mooring.value.toArray().every(Number.isFinite))
  wet.uniforms.shoal.value.setHex(0)
  assert.notEqual(again.uniforms.shoal.value.getHex(), 0)
  assert.equal(shaderFor('rain', sea).key, shaderFor('rain').key)
  assert.equal(shaderFor('flood', marsh).key, shaderFor('flood').key)
  assert.equal(shaderFor('snow', sea).key, shaderFor('snow').key)
})
