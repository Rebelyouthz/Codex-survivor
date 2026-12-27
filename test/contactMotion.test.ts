import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frozenTilt} from '../src/characterMotion.ts'
import type {CombatEvent} from '../src/combat.ts'
import {Creatures} from '../src/creatures.ts'

const impact: CombatEvent = {
  weapon: 'shotgun', type: 'hit', element: 'physical', zone: 'head', power: 12,
  x:0, y:0, z:0, dx:1, dy:0,
}

test('repeated pellets add directional force without restarting the head reaction on a large rig', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.breed = 'jotun'
  view['flinch'](m, impact, .8, false, 1, 3.4)
  m.hitAt = .06
  const p = m.spring[5]
  for(let i=0;i<12;i++)
    view['flinch'](m, {...impact, zone:'leg'}, .8, false, 1, 3.4)
  assert.equal(m.hitClip,'hitHead')
  assert.equal(m.hitAt,.06)
  assert.ok(m.spring[5]<p && m.spring[5]>=-14)
  assert.equal(m.sink,13)
  view['flinch'](m, {...impact, zone:'core', weapon:'rocket'}, 1.21, false, 1, 3.4)
  assert.equal(m.hitClip,'stagger')
  assert.equal(m.hitAt,0)
})

test('lighter arrows, slugs and heavier bolts use different forces, with side reactions on glancing hits', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  m.breed = 'vampire'
  const f = (weapon: CombatEvent['weapon']) => view['force']({...impact,weapon})
  assert.ok(f('longbow') < f('revolver') && f('revolver') < f('crossbow'))
  assert.ok(f('railgun') > f('crossbow'))
  for (const dy of [1,-1]) {
    m.hitAt = .22
    view['flinch'](m, {...impact, dx:0, dy, zone:'core'}, .48, false, 1, 1.97)
    assert.equal(m.hitClip,'hitSide')
    assert.equal(m.hitMirror,dy<0)
  }
})

test('a frozen fall reaches the ground at the same age at 30, 60 and 120 fps', () => {
  const times:number[] = []
  for (const frames of [30,60,120]) {
    let at = 0
    for (let i=1;i<frames*2;i++) {
      const now = frozenTilt(i/frames)
      assert.ok(now>=at && now<=1.5)
      if (now>1.36 && at<=1.36) times.push(i/frames)
      at = now
    }
    assert.equal(at,1.5)
  }
  assert.equal(times.length,3)
  assert.ok(Math.max(...times)-Math.min(...times)<1/30)
})
