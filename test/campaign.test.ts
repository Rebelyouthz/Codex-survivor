import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Progression } from '../src/progression.ts'
import { campaignFrom, campaignScene, chapterLimit, heroNames, type CampaignHero } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { scenes, chapterKey } from '../src/story.ts'
import { journalText } from '../src/fieldJournal.ts'
import { LivRig } from '../src/livRig.ts'

const win = (p: Progression, stage: number, id?: string) =>
  p.finishRun({ outcome: 'victory', stage, xp: 0, id })

test('finishing Liv unlocks the stories and Hard once, with no back door through level, chapter or selector', () => {
  const request = { hero: 'inez', hard: true, cleared: { liv: 4, inez: 4 } }
  for (const raw of [{}, { unlockedStage: 4 }, { stats: { victories: 50 } }, { memories: ['a4-boss', 'a4-veil'] }]) {
    const p = new Progression({ ...raw, campaign: request })
    assert.equal(p.chooseCampaign('sera', false), false)
    assert.equal(p.chooseCampaign('liv', true), false)
    assert.equal(p.state.campaign.hero, 'liv')
    assert.equal(p.state.campaign.hard, false)
    assert.equal(p.state.campaign.cleared.inez, 0)
  }
  const p = new Progression()
  for (let i = 1; i < 4; i++) assert.ok(win(p, i))
  assert.equal(p.state.unlockedStage, 4)
  for (const outcome of ['death', 'extract'] as const) {
    assert.ok(p.finishRun({ outcome, xp: 0, stage: 4 }))
    assert.equal(p.chooseCampaign('sera', false), false)
  }
  assert.equal(p.finishRun({ outcome: 'victory', xp: 0, stage: 4,
    run: { mode: 'quick', kills: 16, level: 2, depth: 1, time: 23, score: 500 } }), false)
  assert.ok(win(p, 4, 'four'))
  assert.equal(win(p, 4, 'four'), false)
  assert.equal(p.state.campaign.cleared.liv, 4)
  assert.equal(p.chooseCampaign('unknown' as CampaignHero, false), false)
  assert.ok(p.chooseCampaign('sera', true))
  assert.deepEqual(new Progression(p.state).state.campaign, p.state.campaign)
  p.reset()
  assert.deepEqual(p.state.campaign, campaignFrom(undefined, 0))
})

test('old victories preserve the kit, chapter order stays local, Hard can credit Story but not the reverse', () => {
  const p = new Progression({ memories: ['a4-won'] })
  const loadout = p.state.inventory
  assert.ok(p.chooseCampaign('inez', false))
  assert.deepEqual(p.state.inventory, loadout)
  assert.equal(chapterLimit(p.state.campaign), 1)
  assert.equal(win(p, 4), false)
  assert.ok(win(p, 1))
  assert.ok(win(p, 1))
  assert.equal(chapterLimit(p.state.campaign), 2)
  assert.ok(p.chooseCampaign('sera', true))
  assert.equal(win(p, 2), false)
  assert.ok(win(p, 1))
  assert.ok(win(p, 2))
  assert.deepEqual(p.state.campaign.cleared, { liv: 4, sera: 2, inez: 1 })
  assert.deepEqual(p.state.campaign.hardCleared, { liv: 0, sera: 2, inez: 0 })
  const reload = new Progression(p.state)
  assert.equal(chapterLimit(reload.state.campaign), 3)
  assert.ok(reload.chooseCampaign('inez', true))
  assert.equal(chapterLimit(reload.state.campaign), 1)
  assert.ok(reload.chooseCampaign('inez', false))
  assert.equal(chapterLimit(reload.state.campaign), 2)
  assert.match(journalText('Storyline', reload), /Last Receipt.*Göbekli Tepe/)
  const bad = new Progression(p.state, () => { throw Error('disk full') })
  assert.throws(() => bad.chooseCampaign('liv', true))
  assert.deepEqual(bad.state.campaign, p.state.campaign)
})

test('each field story owns all 20 memories, including the final reply', () => {
  const p = new Progression({ memories: ['a4-won'] })
  const distinct = new Set<string>()
  for (const hero of ['sera', 'inez'] as const) {
    assert.ok(p.chooseCampaign(hero, false))
    for (let i = 1; i <= 4; i++) for (const beat of ['entry', 'veil', 'vault', 'boss', 'won'] as const) {
      const key = campaignScene(p.state.campaign, chapterKey(i, beat))
      assert.equal(scenes[key].lines[0][0], heroNames[hero])
      distinct.add(scenes[key].lines[0][1])
      assert.ok(p.remember(key))
    }
    assert.equal(scenes[hero + '-a4-won'].lines[1][0], 'Liv')
  }
  assert.equal(distinct.size, 40)
  const log = journalText('Storyline', new Progression(p.state))
  assert.match(log, /sera-a4-won/)
  assert.match(log, /inez-a4-won/)
})

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const sim = (hero: CampaignHero, hard = false) =>
  new CombatSim({ route: true, campaign: campaignFrom({ hero, hard }, 4), primary: 'pistol', seed: 42 })

test('Sera answers two simultaneous impacts with one wave and retains a longer counter window', () => {
  for (const hero of ['liv', 'sera'] as const) {
    const s = sim(hero)
    for (let i = 0; i < 2; i++)
      s['spawnProjectile'](s.player.x + 0.45, s.player.y, 0.73, -1, 0, 9, 13, false, 'enemy', 'electric', 0.15, 3, 1)
    s.step({ ...idle, dash: true, dashX: 1, dashY: 0 })
    assert.equal(s.perfectDodges, 1)
    s.step(idle)
    assert.equal(s.events.filter(e => e.type === 'surge' && e.power === 3).length, Number(hero === 'sera'))
    for (let i = 0; i < 55; i++) s.step(idle)
    assert.equal(s.riposteReady, hero === 'sera')
  }
})

test('Inez only improves the first volley after a real perfect reload', () => {
  function volley(hero: CampaignHero) {
    const s = sim(hero)
    const shot = { ...idle, attack: true }
    const reload = { ...idle, reload: true }
    s.step(shot)
    s.step(reload)
    for (let i = 0; i < 80 && s.reloadPhase !== 'gold'; i++) s.step(idle)
    assert.equal(s.reloadPhase, 'gold')
    s.player.guard = 0
    s.step(reload)
    for (let i = 0; i < 90 && s.player.reloadTimer; i++) s.step(idle)
    assert.equal(s.perfectReloads, 1)
    const guard = s.player.guard
    function fire() {
      s.step(shot)
      return s.projectiles.find(p => p.active && p.bornTick === s.tick)!.damage
    }
    const first = fire()
    for (let i = 0; i < 18; i++) s.step(idle)
    return { first, second: fire(), guard }
  }
  const liv = volley('liv'), inez = volley('inez')
  assert.ok(Math.abs(inez.first / liv.first - 1.24) < 1e-6)
  assert.equal(inez.second, liv.second)
  assert.ok(inez.guard > liv.guard)
})

test('Hard increases damage at equal Threat and cannot leak into a trial or an unearned profile', () => {
  const normal = sim('liv'), hard = sim('liv', true)
  for (const s of [normal, hard]) s['hurt'](40, false)
  assert.equal(normal.threat, hard.threat)
  assert.ok(hard.player.health < normal.player.health)
  const unearned = new CombatSim({ route: true, campaign: { ...campaignFrom(undefined, 3), hero: 'sera', hard: true } })
  const offRoute = new CombatSim({ campaign: campaignFrom({ hero: 'inez', hard: true }, 4) })
  for (const s of [unearned, offRoute]) {
    assert.equal(s.fieldHero, 'liv')
    assert.equal(s.hard, false)
  }
})

test('each cut changes silhouette in one body draw and shares the rig, weapon sockets and mirror', () => {
  const rig = new LivRig()
  const mesh = rig.root.children.find(child => child instanceof THREE.SkinnedMesh) as THREE.SkinnedMesh
  const body = mesh.geometry
  const counts = new Set([body.attributes.position.count])
  const mirror = rig.captureMirror()
  const socket = rig.right
  const rigBones = mesh.skeleton
  for (const hero of ['sera', 'inez', 'liv'] as const) {
    rig.fieldLook(hero)
    rig.pose({ time: 0.25, weapon: 'pistol' })
    const fresh = mesh.geometry
    counts.add(fresh.attributes.position.count)
    assert.equal(mesh.skeleton, rigBones)
    assert.equal(rig.right, socket)
    assert.equal(rig.captureMirror(mirror).geometry, fresh)
    assert.equal(rig.root.children.filter(child => child instanceof THREE.SkinnedMesh).length, 1)
    rig.fieldLook(hero)
    assert.equal(mesh.geometry, fresh)
    assert.ok(fresh.attributes.skinIndex.array.every(j => j < mesh.skeleton.bones.length))
    assert.ok(fresh.attributes.position.array.every(Number.isFinite))
  }
  assert.equal(counts.size, 3)
  assert.deepEqual(mesh.geometry.attributes.position.array, body.attributes.position.array)
  mirror.material.dispose()
  mirror.skeleton.dispose()
  rig.dispose()
})
