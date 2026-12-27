import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ArchiveSeals } from '../src/archiveFloor.ts'
import { Passage, seals } from '../src/paths.ts'
import { VaultArch } from '../src/vaultArch.ts'
import { HouseLock, StarLock, waveshifts } from '../src/vaults.ts'
import { lockPanel, stars } from '../src/vaultView.ts'

test('seal geometry shares updates only when a mark or its countdown changes', () => {
  const view = new ArchiveSeals()
  const room = new Passage(2, true)
  room.wave = 1
  room.sent = room.boundary
  const [discs, aprons] = view.children as T.InstancedMesh[]
  const data = discs.geometry.getAttribute('signet') as T.InstancedBufferAttribute
  assert.equal(data, aprons.geometry.getAttribute('signet'))
  view.sync(room, 0, seals[0])
  const first = data.version
  for (let i = 0; i < 10; i++) view.sync(room, 1 / 60, seals[1])
  assert.equal(data.version, first)
  room.beam = 48
  view.sync(room, 1 / 60, seals[2])
  assert.equal(data.version, first + 1)
  assert.equal(data.getW(0), Math.fround(48 / 180))
  view.sync(room, 1 / 60, seals[2])
  assert.equal(data.version, first + 1)
  room.reflected++
  view.sync(room, 1 / 60, seals[0])
  assert.equal(data.getW(0), 0)
  assert.equal(data.getZ(0), 0)
})

test('one shared fire batch covers both sides of the arch with independent UVs', () => {
  const arch = new VaultArch()
  const fire = arch.children.filter((m): m is T.Mesh =>
    m instanceof T.Mesh && m.material.blending === T.AdditiveBlending && !m.material.uniforms.open)
  assert.equal(fire.length, 1)
  const pos = fire[0].geometry.getAttribute('position'), uv = fire[0].geometry.getAttribute('uv')
  for (const sign of [-1, 1]) {
    const corners = new Set<string>()
    for (let i = 0; i < pos.count; i++)
      if (pos.getX(i) * sign > 0) corners.add(uv.getX(i) + ',' + uv.getY(i))
    assert.equal(corners.size, 4)
  }
})

test('channel and star descriptions track the solver across a full cycle', () => {
  const sky = new StarLock()
  for (let turn = 0; turn < 6; turn++) {
    const panel = lockPanel(3, false, [turn, turn, turn], new HouseLock(), 0)
    const slots = [...panel.matchAll(/silence in interval (\d)/g)]
    assert.equal(slots.length, 3)
    slots.forEach((slot, i) => assert.equal(slot[1] === '4', turn === waveshifts[i]))
    assert.equal(stars(sky).includes('Pin C, north"'), sky.position(2) === 0)
    sky.turn()
  }
})
