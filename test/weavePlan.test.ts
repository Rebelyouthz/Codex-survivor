import { test } from 'node:test'
import assert from 'node:assert/strict'
import { afterLesson, board, connections, firstLesson, lanes, place, studyPlan } from '../src/weavePlan.ts'
import { BRANCHES, SKILLS, type Skill } from '../src/talents.ts'
import { Progression } from '../src/progression.ts'

const learner = (skillPoints:number, skills:Skill[] = []) => ({ skills, skillPoints })
test('the first pin spends nothing and prefers a reachable, affordable technique', () => {
  assert.equal(firstLesson(learner(1)), 'keen')
  assert.equal(firstLesson(learner(1,['keen'])), 'dash')
  assert.equal(firstLesson(learner(1,['gather']), BRANCHES[4].ids), 'remedy')
  assert.equal(firstLesson(learner(2,['gather','block','counter']), BRANCHES[4].ids), 'siphon')
  assert.equal(afterLesson(learner(1,['block']), 'block'), 'counter')
  assert.equal(afterLesson(learner(1,['keen']), 'keen'), 'reachblade')
  assert.deepEqual(connections('dash'), ['afterimage','slip','slide'])
  assert.deepEqual(connections('counter'), ['brace','mirror','siphon'])
})

test('crossing from Survival to Defence counts shared steps once and respects existing purchases', () => {
  const full = studyPlan(learner(0), 'harvest')
  assert.deepEqual(full.steps,['block','counter','siphon','gather','remedy','harvest'])
  assert.deepEqual(full.parents,['siphon','remedy'])
  assert.equal(full.cost,10)
  assert.equal(full.next,'block')
  const share = studyPlan(learner(2), 'crescendo')
  assert.equal(share.cost,8)
  assert.equal(share.steps.filter(k => k === 'keen').length,1)
  assert.equal(studyPlan(learner(1,['siphon']), 'harvest').cost,6)
  assert.equal(studyPlan(learner(1), 'slide').next,'dash')
  assert.equal(studyPlan(learner(1,['slide']), 'slide').cost,0)
})

test('every estimate reaches its real purchase without charging extra points, including forks', () => {
  const keys = Object.keys(SKILLS) as Skill[]
  assert.deepEqual(new Set(keys), new Set(board.map(n=>n.id)))
  assert.equal(keys.length,board.length)
  for(const id of keys) {
    const quote = studyPlan(learner(0), id)
    const p = new Progression({ buildings:{home:4}, hero:learner(quote.cost) })
    for(let i=0;i<quote.steps.length;i++) {
      const current = p.state.hero
      const {cost, next} = studyPlan(current,id)
      assert.equal(cost,current.skillPoints,id)
      assert.ok(next, id)
      assert.ok(p.learnSkill(next), id+' → '+next)
    }
    assert.ok(p.state.hero.skills.includes(id), id)
    assert.equal(p.state.hero.skillPoints,0,id)
    assert.equal(studyPlan(p.state.hero,id).next,undefined,id)
  }
})

test('the study has room for every label and terminal even on the three-way forks', () => {
  for (const node of board) {
    for (const n of board) {
      if (n === node || Math.abs(n.y - node.y) > 40) continue
      assert.ok(Math.abs(n.x - node.x) >= (node.tight ? 50 : 58) + (n.tight ? 50 : 58),node.id+' / '+n.id)
    }
    for (const key of SKILLS[node.id].requires) assert.ok(place(key).y <= node.y,node.id+' / '+key)
  }
  for(const lane of lanes) {
    const final = lane.ids.reduce((a,b) => place(a).y >= place(b).y ? a : b)
    assert.equal(connections(final).length,0,final)
  }
})

test('the 68 inlays are distinct, self-contained pieces and every parent has a road', async () => {
  const { engraving } = await import('../src/weaveStones.ts')
  const { roads } = await import('../src/weaveEngraving.ts')
  const art = board.map(n=>engraving(n.id))
  assert.equal(new Set(art).size,board.length)
  for (const piece of art) {
    assert.match(piece,/viewBox="0 0 64 64"/)
    assert.doesNotMatch(piece,/\sid=|href=|NaN|undefined/)
  }
  const lines = roads()
  assert.equal([...lines.matchAll(/<g style=/g)].length, board.reduce((n,k) => n + SKILLS[k.id].requires.length,0))
  assert.doesNotMatch(lines,/undefined|NaN/)
})
