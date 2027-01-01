import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'
import { schoolIds } from '../src/discipline.ts'

const firing = { moveX:0, moveY:0, aimX:1, aimY:0, attack:true }

test('a shared breakfast, loft upgrade or attack speed passive has the same value in every school', () => {
  for (const id of schoolIds) {
    const s = new CombatSim({ primary:id, profileLevel:1, seed:103 })
    const period = Math.ceil(60 * WEAPON_SPECS[id].cadence - 1e-8)
    for (const boost of [.005, .01, .02, .04, .05, .09, .16, .20]) {
      Object.assign(s, {baseAttackSpeed: 1 + boost})
      const rated = s['tabletWeapon'](id).rate
      assert.ok(Math.abs(rated - 60 * (1 + boost) / period) < 1e-8, id + ' ' + boost)
    }
  }
})

test('steady fire pays the exact camp rate over time including half a loft bonus', () => {
  for (const primary of ['smg','katana','longbow','pistol','sunspike','rocket'] as const) {
    const s = new CombatSim({primary, seed: 103, profileLevel:1, attackSpeed:1.005})
    s['spawnTimer'] = s['nextRift'] = Infinity
    s.urns.length=0
    const frames: number[] = []
    const period = Math.ceil(60 * WEAPON_SPECS[primary].cadence - 1e-8)
    for (let frame=0; frame<900 && frames.length<45; frame++) {
      // Feed the magazine here to isolate sustained fire from the reload timer.
      s.player.magazine = 100
      s.step(firing)
      if (s.events.some(e => e.type==='attack' && e.weapon===primary)) frames.push(frame)
    }
    assert.ok(frames.length>4, primary)
    assert.ok(frames.at(-1)!-frames[0]>210, primary)
    // The blade alternates intervals. Compare the first beats of successive phrases.
    const spacing = primary === 'katana' ? 3 : 1
    for (let i=spacing;i<frames.length;i+=spacing)
      assert.equal(frames[i] - frames[0], Math.ceil(i * period / 1.005 - 1e-8), primary+' '+i)
  }
})
