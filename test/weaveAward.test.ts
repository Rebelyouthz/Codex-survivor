import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, SKILLS } from '../src/progression.ts'
import { BRANCHES } from '../src/talents.ts'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { rewardsSince } from '../src/story.ts'
import { skillAward } from '../src/rewards.ts'
import { riteArt } from '../src/ceremony.ts'
import { skillText } from '../src/weavePlan.ts'
import { engraving, studyMedal } from '../src/weaveStones.ts'

test('every earned skill travels from the brass board into its own ceremony only', () => {
  const p = new Progression({ buildings:{home:4}, hero:{skillPoints:160} })
  const medals = new Set<string>()
  for (const branch of BRANCHES) {
    for (const id of branch.ids) {
      const was = p.state
      assert.ok(p.learnSkill(id), id)
      const list = rewardsSince(was,p.state)
      assert.equal(skillAward({ kind:'skill' },list), id)
      assert.equal(skillAward({ kind:'power' },list), undefined)
      assert.equal(skillAward({ kind:'pack' },list), undefined)
      assert.equal(skillAward({ kind:'skill' },[...list,...list]), undefined)
      const art = studyMedal(id)
      assert.ok(art.includes(branch.color))
      assert.doesNotMatch(art, /var\(|url\(|undefined|NaN|\sid=/)
      for (const m of engraving(id).matchAll(/ d="([^"]+)"/g)) assert.ok(art.includes(m[1]), id)
      assert.ok(riteArt('skill',undefined,id).includes(art))
      assert.equal(riteArt('skill').includes(art),false)
      medals.add(art)
    }
  }
  assert.equal(medals.size,68)
  assert.equal(skillAward({kind:'skill'},[{key:'constructor',label:'',amount:1}]),undefined)
})

test('old saves keep their slot limits and learn only the added benefits on the receipt', () => {
  const p = new Progression({version:1, buildings:{home:4}, hero:{level:2, xp:160, skillPoints:9}})
  assert.equal(p.state.veteranControls,true)
  const before = new CombatSim({...heroKit(p), seed:1})
  for(const id of ['sling','relay','duplex','trinity'] as const) {
    const was = p.state
    assert.ok(p.learnSkill(id))
    const [item] = rewardsSince(was,p.state)
    assert.equal(item.detail,skillText(id,true))
    assert.notEqual(item.detail,SKILLS[id].desc)
    assert.equal(skillText(id,false),SKILLS[id].desc)
    assert.doesNotMatch(item.detail!, /open|add .*slot/i)
  }
  const after = new CombatSim({...heroKit(p), seed:1})
  assert.equal(before.automaticSlots,after.automaticSlots)
  assert.equal(before.passiveSlots,after.passiveSlots)
  assert.ok(after.standing.cooldown < before.standing.cooldown)
  assert.ok(after['reserves'].pistol > before['reserves'].pistol)
})
