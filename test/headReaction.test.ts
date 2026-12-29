import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Creatures } from '../src/creatures.ts'
import { SPECIES } from '../src/bestiary.ts'
import type { CombatEvent } from '../src/combat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { reactionClip, recordings } from '../src/meshImpacts.ts'
import { Pose } from '../src/motion.ts'

const hit: CombatEvent = {
  weapon: 'rifle', source: 'rifle', type: 'hit', element: 'physical', round: 'armor',
  zone: 'head', section: 'horn', limbPoint: .9, power: 18, responseVariant: 0,
  x: 0, y: 0, z: 1.94, dx: -1, dy: 0, eccentricity: 1,
}
// Same height and normals on both sides. A surface-only search cannot
// distinguish which of the two projections was actually hit.
function rigFor(skin: number[]) {
  return { skin: Float32Array.from(skin), species: SPECIES.goatman } as Parameters<Creatures['locate']>[0]
}
const horns = [
  .11, .96, -.13, 1, 0, 0, 1, 5, .9,
  -.04, .94, -.13, -1, 0, 0, 1, 5, .9,
  .11, .96, .13, 1, 0, 0, 1, 5, .9,
  -.04, .94, .13, -1, 0, 0, 1, 5, .9,
]

test('rotated targets keep both contacts on the struck horn and reject phantom exits', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const rig = rigFor(horns)
  for (const yaw of [0, Math.PI/2, Math.PI, -Math.PI/2]) for (const side of [-1, 1]) {
    const event = { ...hit, eccentricity: side, dx: -Math.cos(yaw), dy: Math.sin(yaw) }
    const at = view['locate'](rig, event, yaw, 2, 1)
    assert.equal(at, side > 0 ? 18 : 0)
    assert.equal(view['locate'](rig, event, yaw, 2, 1, at), at + 9)
  }
  const sparse = rigFor([...horns.slice(0, 27),
    -.04, .94, .13, -1, 0, 0, 2, 7, .9, // a raised arm on the line
    -.04, .79, .13, -1, 0, 0, 1, 4, .05, // neck below it
  ])
  assert.equal(view['locate'](sparse, hit, 0, 2, 1, 18), -1)
})

test('the far plume follows the skinned outlet, preserving the entry and the effects switch', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0], rig = rigFor(horns)
  m.posed = true
  rig.influence = new Float32Array(4 * 8)
  for (let i=0; i<4; i++) rig.influence[i*8+4] = 1
  // Identity + translation, including vertical movement on the animated head.
  m.palette.set([1,0,0,2, 0,1,0,.4, 0,0,1,3])
  const sprays: number[][] = []
  view.effects = {
    spray(x, y, z) { sprays.push([x,y,z]) },
    stain() {}, drag() {}, smoke() {}, spark() {}, thud() {}, slash() {},
  }
  const event = { ...hit, exitX: 0, perforated: true }
  view['splash'](rig, 18, m, event, 1, 27)
  const near = (a:number,b:number) => Math.abs(a-b) < .00001
  assert.ok(near(sprays[0][0], 1.96) && near(sprays[0][1], 1.34) && near(sprays[0][2], 3.13))
  assert.ok(near(sprays[3][1], 1.36) && sprays[3][0] > 2.11)
  sprays.length = 0
  view.gore = 0
  view['splash'](rig, 18, m, event, 1, 27)
  assert.equal(sprays.length, 0)
})

test('neck leads skull, horns turn in opposite directions and pooled hits restore the face reaction', () => {
  const motion = new ContactMotion(), intact = new Float32Array(6).fill(1)
  function pose(e: CombatEvent, u = .07) {
    motion.read(e, -1, 0, 1)
    const p = new Pose()
    motion.pose(p, u, .75, intact, false)
    for (const j of [16,20]) assert.ok(Math.abs(Math.hypot(...p.q.slice(j,j+4))-1) < 1e-5)
    return p.q
  }
  const face = pose({ ...hit, section:'face' })
  const right = pose(hit), left = pose({ ...hit, eccentricity:-1 })
  assert.ok(right[21]*left[21] < 0)
  assert.ok(Math.abs(right[21]) > Math.abs(face[21]))
  const neck = pose({ ...hit, section:'neck' })
  assert.equal(motion.node, 2)
  assert.ok(neck[18]*neck[22] < 0)
  assert.deepEqual(pose({ ...hit, section:'face' }), face)
  assert.deepEqual(pose(hit, 1), new Pose().q)
})

test('physical head sites retain five available captures and elemental overrides in both banks', () => {
  for (const bank of ['field','temple'] as const) for (const action of ['hit','death'] as const) {
    const rows = new Set<string>()
    for (const section of ['face','horn','neck'] as const) {
      const row = Array.from({length:5}, (_,responseVariant) =>
        reactionClip(bank, action, { ...hit, section, responseVariant }, 'bullet'))
      assert.equal(new Set(row).size, 5)
      assert.ok(row.every(id => recordings[bank][action].some(t => t === id)))
      rows.add(row.join('/'))
      for (const element of ['ice','electric','fire'] as const) {
        const e = { ...hit, element, round:element }
        assert.equal(reactionClip(bank,action,{...e,section},'bullet'), reactionClip(bank,action,e,'bullet'))
      }
    }
    assert.equal(rows.size, 3)
  }
})
