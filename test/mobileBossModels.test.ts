import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { guardians, roles } from '../src/sunBody.ts'
import { loadSceneBody } from '../src/media.ts'

const names = ['ringbreaker', ...[...roles, ...guardians, 'lamassu'].map(name => 'sun-' + name)]

type Model = {
  meshes: { primitives: { indices: number; attributes: Record<string,number> }[] }[]
  accessors: { bufferView: number }[]
  bufferViews: { byteOffset?: number; byteLength: number }[]
  images: { bufferView: number; mimeType: string }[]
  textures: { source?: number; extensions?: { EXT_texture_webp?: { source: number } } }[]
  [key: string]: unknown
}

function read(name: string) {
  const file = readFileSync('public/media/' + name + '.glb')
  assert.equal(file.readUInt32LE(8), file.length)
  const size = file.readUInt32LE(12)
  const gltf: Model = JSON.parse(file.toString('utf8', 20, 20 + size))
  const bin = file.subarray(28 + size)
  const view = (i: number) => {
    const { byteOffset = 0, byteLength } = gltf.bufferViews[i]
    assert.ok(byteOffset + byteLength <= bin.length, name)
    return bin.subarray(byteOffset, byteOffset + byteLength)
  }
  return { gltf, view, size: file.length }
}

test('all nine temple performers keep the Meshy source topology, skin weights and surface mapping', () => {
  const sources: Record<string, { mesh:string; rig:string }> = JSON.parse(readFileSync('docs/meshy/temple.json','utf8'))
  assert.deepEqual(Object.keys(sources).sort(), [...roles,...guardians].sort())
  assert.equal(new Set(Object.values(sources).map(entry => entry.rig)).size, roles.length + guardians.length)
  for (const role of [...roles, ...guardians]) {
    const { gltf, view } = read('sun-' + role)
    const p = gltf.meshes[0].primitives[0]
    assert.ok('JOINTS_0' in p.attributes && 'WEIGHTS_0' in p.attributes)
    // Position changes include deliberate local corrections to stance and proportions.
    const source = createHash('sha256')
    const keys = Object.keys(p.attributes).filter(key => key !== 'POSITION').sort()
    for (const i of [p.indices, ...keys.map(key => p.attributes[key])])
      source.update(view(gltf.accessors[i].bufferView))
    assert.equal(source.digest('hex'), sources[role].mesh, role)
  }
})

test('the mobile ring, court and statue change texture payloads only', () => {
  for (const name of names) {
    const source = read(name), phone = read(name + '.small')
    assert.ok(phone.size < source.size && phone.size <= 2_500_000, name)
    for (const key of ['scenes', 'nodes', 'meshes', 'accessors', 'skins', 'animations', 'materials', 'samplers'])
      assert.deepEqual(phone.gltf[key], source.gltf[key], name + ' ' + key)
    const pictures = new Set(source.gltf.images.map(image => image.bufferView))
    assert.equal(phone.gltf.images.length, pictures.size, name)
    assert.equal(phone.gltf.bufferViews.length, source.gltf.bufferViews.length, name)
    for (const [i, image] of phone.gltf.images.entries()) {
      assert.equal(image.bufferView, source.gltf.images[i].bufferView)
      assert.equal(image.mimeType, 'image/webp')
      const body = phone.view(image.bufferView)
      assert.equal(body.toString('ascii', 8, 16), 'WEBPVP8 ')
      // The VP8 frame header stores width and height in its low 14 bits.
      for (const offset of [26, 28]) assert.equal(body.readUInt16LE(offset) & 0x3fff, 1024, name)
    }
    assert.deepEqual(phone.gltf.textures.map(t => t.extensions?.EXT_texture_webp?.source),
      source.gltf.textures.map(t => t.source), name)
    for (let i = 0; i < source.gltf.bufferViews.length; i++)
      if (!pictures.has(i)) assert.ok(phone.view(i).equals(source.view(i)), name + ' view ' + i)
  }
})

test('coarse pointers use mobile GLBs with one fallback, desktop and embedded editions stay on the original', async t => {
  const page = globalThis as Record<string, unknown>
  const oldWindow = page.window, oldMedia = page.matchMedia
  t.after(() => {
    if (oldWindow === undefined) delete page.window
    else page.window = oldWindow
    if (oldMedia === undefined) delete page.matchMedia
    else page.matchMedia = oldMedia
  })
  let touch = true
  page.matchMedia = (query: string) => ({ matches: touch && query === '(pointer: coarse)' })
  page.window = {}
  const echo = { loadAsync: async (url: string) => url }
  for (const name of names) assert.equal(await loadSceneBody(name, echo), './media/' + name + '.small.glb')
  const seen: string[] = []
  const stale = { loadAsync: async (url: string) => {
    seen.push(url)
    if (url.endsWith('.small.glb')) throw new Error('not deployed')
    return url
  } }
  assert.equal(await loadSceneBody('sun-king', stale), './media/sun-king.glb')
  assert.deepEqual(seen, ['./media/sun-king.small.glb', './media/sun-king.glb'])
  page.window = { zeroMedia: { 'ringbreaker.glb': 'data:embedded' } }
  assert.equal(await loadSceneBody('ringbreaker', echo), 'data:embedded')
  page.window = {}
  touch = false
  for (const name of names) assert.equal(await loadSceneBody(name, echo), './media/' + name + '.glb')
  let failed = 0
  await assert.rejects(loadSceneBody('sun-bast', { loadAsync: async () => {
    failed++
    throw new Error('offline')
  } }), /offline/)
  assert.equal(failed, 1)
})
