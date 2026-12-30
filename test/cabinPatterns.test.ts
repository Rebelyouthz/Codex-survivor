import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferAttribute, Mesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { crewLessons, lessonKnown } from '../src/crewLessons.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { cabinPatterns } from '../src/cabinPatterns.ts'
import { cabinInterior } from '../src/cabinInterior.ts'
import { sample, weave } from '../src/cabinTextiles.ts'
import { buildStructure } from '../src/campBuildings.ts'
import { bindCabinRoof, syncHomestead } from '../src/homesteadWorld.ts'
import { HouseRaise } from '../src/houseRaise.ts'

function cabin(earned = 8, stage = 4) {
  const pages = Array.from({ length: 8 }, () => ({ time: 400, signals: 3, trips: 1, kills: 665, level: 17 }))
  const lessons = Object.fromEntries(crewLessons.slice(0, earned).map((l, i) => [i, { marks: l[3] }]))
  return {
    memories: ['a4-won'], unlockedStage: 4, buildings: { home: stage }, workshop: { sorties: 20 },
    homestead: { nights: 20, ranks: { oven: 4, garden: 4, loft: 4, beacon: 4 }, active: 'oven' },
    campaign: { log: { pages, lessons, carrying: 0 } },
  }
}

test('a crew pattern belongs to the learned lesson, independent of the packed item or its effect', () => {
  const p = new Progression(cabin(0))
  const outing: RunResult = {
    id: 'shore-1', stage: 1, outcome: 'death', xp: 20, souvenir: 0,
    activity: { seconds: 145, contact: true }, fieldGoal: true, vein: true, relay: true,
    run: { mode: 'map1', kills: 150, time: 160, score: 951, level: 10, depth: 3 },
  }
  assert.equal(p.state.homestead.pattern, undefined)
  assert.ok(p.finishRun(outing))
  assert.ok(!p.chooseCabinPattern(0))
  assert.ok(p.finishRun({ ...outing, id: 'shore-2' }))
  assert.ok(lessonKnown(p.state.campaign, 0))
  const before = p.state
  assert.ok(p.chooseCabinPattern(0))
  assert.deepEqual(p.state, { ...before, homestead: { ...before.homestead, pattern: 0 } })
  assert.ok(p.chooseLesson(0, true, 0))
  assert.ok(p.keepSouvenir(3, 0))
  assert.equal(new Progression(p.state).state.homestead.pattern, 0)
  assert.ok(!p.chooseCabinPattern(3, 0))
  assert.ok(p.chooseCabinPattern(undefined, 0))
  assert.deepEqual(p.state.homestead, before.homestead)
})

test('old, unbuilt, unearned, stale or rejected pattern choices never overwrite the home', () => {
  for (const [source, pattern] of [
    [cabin(0), 0], [cabin(7), 7], [cabin(8, 3), 0], [cabin(), '0'], [cabin(), 1.5], [cabin(), -1], [cabin(), 8],
  ] as const) {
    const p = new Progression({ ...source, homestead: { ...source.homestead, pattern } })
    assert.equal(p.state.homestead.pattern, undefined)
    assert.ok(!p.chooseCabinPattern(pattern as number))
  }
  const p = new Progression(cabin())
  assert.equal(p.state.homestead.pattern, undefined)
  let previous: number | undefined
  for (let i = 0; i < crewLessons.length; ++i) {
    assert.ok(p.chooseCabinPattern(i, previous))
    assert.ok(!p.chooseCabinPattern(i, i))
    assert.ok(!p.chooseCabinPattern(undefined, previous))
    assert.equal(new Progression(JSON.parse(JSON.stringify(p.state))).state.homestead.pattern, i)
    previous = i
  }
  const q = new Progression(p.state, () => { throw Error('rejected') })
  assert.throws(() => q.chooseCabinPattern(undefined, previous), /rejected/)
  assert.equal(q.state.homestead.pattern, previous)
  assert.ok(p.reset())
  assert.equal(p.state.homestead.pattern, undefined)
})

test('each sender gives distinct stitching on the roof and rug without displacing any project', () => {
  assert.equal(cabinPatterns.length, crewLessons.length)
  const designs = new Set<string>()
  for (const [i, draft] of cabinPatterns.entries()) {
    const home = new Progression(cabin()).state.homestead
    const inside = cabinInterior({ ...home, pattern: i }, 'oven')
    const cloth = weave(draft, true), roof = weave(draft)
    assert.ok(inside.includes(cloth))
    assert.equal(inside.match(/data-room=/g)?.length, 4)
    assert.doesNotMatch(inside + sample(i) + roof, /NaN|undefined|<filter|<image\b/)
    designs.add(roof.replace(/#[\da-f]{6}/g, ''))
  }
  assert.equal(designs.size, cabinPatterns.length)
})

test('all 216 roof tiles share one existing timber batch. Painting preserves construction and restores exact grain', () => {
  assert.ok(!buildStructure('home', 2, 3.9, 3.3).group.children.some(c => c.userData.course))
  const { group } = buildStructure('home', 4, 3.9, 3.3)
  const slopes = group.children.filter(c => c.userData.course) as Mesh[]
  assert.equal(slopes.length, 16)
  assert.equal(slopes.reduce((n, c) => n + c.userData.course.across, 0), 216)
  const parts = group.children.filter((c): c is Mesh => c instanceof Mesh && c.material === slopes[0].material && !c.userData.live)
  const job = new HouseRaise(group, 2)
  const merged = mergeGeometries(parts.map(c => {
    c.updateMatrix()
    return c.geometry.clone().applyMatrix4(c.matrix)
  }))
  const colours = merged.attributes.color as BufferAttribute
  const plain = colours.array.slice()
  const positions = merged.attributes.position.array.slice()
  const version = colours.version
  bindCabinRoof(group, merged, parts)
  job.batch(merged, parts)
  group.remove(...parts)
  group.add(new Mesh(merged, slopes[0].material))
  job.begin(group, 0)
  const home = new Progression(cabin()).state.homestead
  syncHomestead(group, home)
  const draws = group.children.length
  for (const [i] of cabinPatterns.entries()) {
    const previous = colours.array.slice()
    syncHomestead(group, { ...home, pattern: i })
    syncHomestead(group, { ...home, pattern: i })
    assert.equal(group.children.length, draws)
    assert.equal(colours.version, version + i + 1)
    assert.equal(colours.updateRanges.length, 1)
    assert.ok(colours.array.every(Number.isFinite))
    assert.ok(colours.array.some((v, j) => v !== previous[j]))
  }
  assert.ok(job.update(2))
  assert.ok(positions.every((v, i) => v === merged.attributes.position.array[i]))
  syncHomestead(group, home)
  assert.ok(plain.every((v, i) => v === colours.array[i]))
  assert.equal(group.children.length, draws)
})
