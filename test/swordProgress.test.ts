import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { swordProgress } from '../src/disciplineView.ts'
import { MasteryDrill } from '../src/masteryDrill.ts'
import { swordBeats, swordPeriod } from '../src/swordChain.ts'
import { SKILLS } from '../src/talents.ts'
import { lessons } from '../src/lessons.ts'
// @ts-expect-error The same unbundled JS module runs in the recorder and under Node.
import { setup } from '../scripts/lesson-scenes.mjs'

const forms = ['fourth', 'fifth', 'crosscut', 'spin'] as const

test('the Forge shows the next permanent lesson and plays each learned combo in full', () => {
  for (let count = 3; count <= 7; count++) {
    const skills = forms.slice(0, count - 3)
    const page = swordProgress(skills)
    assert.equal(page.count, count)
    assert.equal(page.next, count === 7 ? undefined : SKILLS[forms[count - 3]])
    assert.equal(page.move, count === 3 ? 'air catch' : count === 4 ? 'long thrust' : swordBeats.at(count)?.name)
    for (const speed of [1, 2.5]) {
      const drill = new MasteryDrill('katana', { weapons: {} }, false, 'stock', 'cycle', { skills, attackSpeed: speed })
      let elapsed = 0
      const seen: number[] = []
      for (let i = 0; i < 600 && !drill.done; i++) drill.advance(.1, i % 2 === 0, d => {
        if (d.lastShot !== d.sim.tick) return
        assert.equal(d.lastShot, 1 + Math.ceil(elapsed - 1e-8))
        elapsed += swordPeriod(d.bladeStep, count, 60 / d.rate)
        seen.push(d.bladeStep)
      })
      assert.ok(drill.done)
      assert.deepEqual(seen, count === 3 ? [1,2,3,1,2,3] : Array.from({length:count}, (_, i) => i + 1))
    }
  }
  assert.equal(swordProgress(['fourth','crosscut']).next, SKILLS.fifth)
})

test('the Slice button stays a single strike even with stacked haste', () => {
  const d = new MasteryDrill('katana', { weapons: {} }, false, 'stock', 'burst', { attackSpeed:8, skills:forms })
  for (let i = 0; i < 100 && !d.done; i++) d.advance(.1, false)
  assert.ok(d.done)
  assert.equal(d.volleys, 1)
  assert.equal(d.bladeStep, 1)
})

test('the seven combo clips mark a real contact at the exact skill-tree cue', () => {
  const cues = {
    fourth: [4, undefined], fifth: [5, 'stab'], crosscut: [2, 'crosscut'], spin: [2, 'spin'],
    risingcut: [2, 'rising'], plunge: [4, 'plunge'], crescendo: [3, 'rising'],
  } as const
  for (const id of Object.keys(cues) as (keyof typeof cues)[]) {
    const scene = setup(CombatSim, id)
    const s: CombatSim = scene.s
    const [frame] = lessons[id]!
    assert.equal(scene.coverFrame, frame + 4, id)
    assert.equal(s.traps.length, 0, id)
    const [step, move] = cues[id]
    for (let i = 0; i < frame; i++) scene.step(i)
    const foe = s.enemies.find(e => e.active)!
    if (id === 'fourth' || id === 'plunge') assert.ok(foe.z > .12 && foe.liftSpeed < 0, id)
    scene.step(frame)
    const attack = s.events.find(e => e.type === 'attack' && e.bladeStep === step)
    assert.ok(attack && attack.message === move, id)
    const hits = s.events.filter(e => e.type === 'hit' && e.bladeStep === step)
    assert.ok(hits.length && hits.every(e => e.practiceDummy), id)
    if (id === 'crosscut') assert.ok(attack.dx < 0)
    if (id === 'spin') assert.equal(new Set(hits.map(e => e.targetId)).size, 2)
    if (id === 'plunge') assert.ok(foe.liftSpeed <= -11)
    if (id === 'risingcut') assert.ok(foe.liftSpeed > 0)
    if (id === 'crescendo') assert.ok(s.events.some(e => e.type === 'power' && e.powerId === 'nova'))
    for (let i = frame + 1; i < scene.len; i++) {
      scene.step(i)
      assert.ok(!s.events.some(e => e.type === 'attack'), id)
    }
  }
})
