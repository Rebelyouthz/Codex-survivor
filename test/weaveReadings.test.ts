import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'
import { MAX_RANK, powerWeight } from '../src/refinement.ts'
import { lessonStats } from '../src/lessonStats.ts'
import { ITEMS, SKILLS, Progression } from '../src/progression.ts'
import { examples, lessons } from '../src/lessons.ts'
import type { Skill } from '../src/talents.ts'

test('Back sling quotes the real reserve after carrying lessons from the forge', () => {
  const p = new Progression({
    hero:{skillPoints:1}, buildings:{home:4}, blueprints:['pistol','smg'],
    inventory:{equipped:{ranged:'g'},items:[{id:'g',kind:'smg'}]},
    disciplines:{weapons:{smg:{learned:['grip','craft','sight'],practice:460}}},
  })
  const ammo = () => new CombatSim({...heroKit(p),seed:1})['reserves'].smg
  const base = ammo(), preview = lessonStats(p)('sling')
  assert.ok(base > WEAPON_SPECS.smg.reserve)
  assert.ok(p.learnSkill('sling'))
  assert.equal(preview, ITEMS.smg.label + ' reserve · ' + base + ' → ' + ammo())
  assert.equal(lessonStats(p)('sling'), preview)
})

test('all lessons keep a real clip or reading. Apex changes both stats on the same rank', () => {
  const p = new Progression({buildings:{home:4}})
  const read = lessonStats(p)
  for(const key of Object.keys(SKILLS) as Skill[]) {
    const line = read(key) ?? examples[key] ?? lessons[key]?.[2]
    assert.ok(line,key)
    assert.doesNotMatch(line,/undefined|NaN|Infinity/,key)
  }
  assert.equal(read('mirror'),'Parry window · 115 → 180 ms')
  const s = new CombatSim({...heroKit(p),seed:1})
  const trained = new CombatSim({...heroKit(p),seed:1,skills:['apex']})
  for(const rank of [MAX_RANK - 1,MAX_RANK]) {
    const recovery = (run:CombatSim) => run['powerRecovery']('aura',powerWeight(rank))
    const damage = (run:CombatSim) => run['powerBoost']('aura',rank)
    assert.equal(recovery(trained) / recovery(s), rank === MAX_RANK ? .9 : 1)
    assert.ok(Math.abs(damage(trained) / damage(s) - (rank === MAX_RANK ? 1.25 : 1)) < .00001)
  }
})

test('buying the move before its profile level opens its button early', () => {
  const p = new Progression({ buildings:{home:4}, hero:{skillPoints:4} })
  const before = new CombatSim({...heroKit(p),seed:1})
  assert.equal(before.canDash, false)
  assert.equal(before.canSpecial, false)
  assert.match(lessonStats(p)('dash')!, /^Unlock Dash now/)
  assert.match(lessonStats(p)('finisher')!, /^Unlock Special now/)
  for (const id of ['dash','keen','finisher'] as const) assert.ok(p.learnSkill(id))
  const after = new CombatSim({...heroKit(p),seed:1})
  assert.equal(after.canDash, true)
  assert.equal(after.canSpecial, true)
  assert.doesNotMatch(lessonStats(p)('finisher')!, /Unlock/)
})
