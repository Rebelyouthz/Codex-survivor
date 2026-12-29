import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AwardQueue, awardSlot, overlaps } from '../src/fieldAwards.ts'

const msg = (key: string) => ({ key, title:key, art:'', detail:'', caption:'' })
test('one visible award, interrupts stay in history, no replay after reset', () => {
  const q = new AwardQueue()
  for (const key of ['a','b','a','c']) q.add(msg(key))
  assert.equal(q.step(.5,false),undefined)
  assert.equal(q.step(.25,true)?.key,'a')
  assert.equal(q.step(.25,false),undefined)
  assert.equal(q.step(2,true)?.key,'b')
  assert.equal(q.step(.1,true)?.key,'c')
  assert.deepEqual(q.log.map(l=>l.key),['c','b','a'])
  q.clear()
  assert.equal(q.busy,false)
  assert.equal(q.log.length,0)
})
test('ten seconds blocked never creates a burst after the boss or unpause', () => {
  const q = new AwardQueue()
  for (let i=0; i<40; i++) q.add(msg(String(i)))
  assert.equal(q.step(10,false),undefined)
  assert.equal(q.step(.1,true),undefined)
  assert.equal(q.log.length,24)
})
test('reserve the upper rail, fit exactly or skip it on compact screens', () => {
  const box = {left:14,right:190,top:50,bottom:165}
  const slot = awardSlot(390,844,12,56,[box])!
  assert.equal(slot.top,173)
  assert.ok(!overlaps(slot,box))
  assert.ok(overlaps({...slot, top:172},box))
  assert.equal(awardSlot(844,390,12,56,[box]),undefined)
  assert.equal(awardSlot(188,844,12,56,[]),undefined)
})
