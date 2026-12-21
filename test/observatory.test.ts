import { lensVoices, voiceAsset } from '../src/voiceLines.ts'
import { audioClips } from '../src/audioIndex.ts'
import { scenes } from '../src/story.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, VAULT_CARDS } from '../src/progression.ts'
import { buildStructure } from '../src/campBuildings.ts'
import { grades } from '../src/coffer.ts'
import { CombatSim, VAULT } from '../src/combat.ts'
import { rewardsSince } from '../src/story.ts'
import { lootIcon } from '../src/rewards.ts'
const buildings = { hearth: 3, forge: 4, questboard: 3, observatory: 4 }
test('all four phases of the star lens add real architecture, with moving rings only at completion', () => {
  let parts = 0
  for (let phase = 1; phase <= 4; phase++) {
    const kit = buildStructure('observatory', phase)
    assert.ok(kit.group.children.length > parts)
    parts = kit.group.children.length
    assert.equal(!!kit.lives.length, phase === 4)
    for (const animate of kit.lives) animate(2)
    for (const node of kit.group.children) {
      assert.ok(node.userData.stage <= phase)
      node.updateMatrix()
      assert.ok(node.matrix.elements.every(Number.isFinite))
    }
  }
})
test('every grade awards a card on the receipt and epic chests protect an incomplete collection', () => {
  for (const [grade, rarity] of grades.entries()) {
    const p = new Progression({ buildings, coffer: { keys: 2, chests: grades.map((_, i) => (grade === i ? 2 : 0)) } })
    const initial = p.state
    assert.equal(p.openChest(grade, 0.2, NaN), false)
    assert.ok(p.openChest(grade, 0.2, 0))
    assert.ok(rewardsSince(initial, p.state).some((r) => r.key === 'executioner' && r.rarity === rarity))
    assert.ok(p.openChest(grade, 0.2, 0))
    assert.equal(p.state.vault.length, grade >= 3 ? 2 : 1)
  }
  assert.deepEqual(new Set(VAULT_CARDS), new Set(VAULT.map((c) => c.id)))
  for (const id of [...VAULT_CARDS, 'observatory']) assert.ok(!lootIcon(id).includes('undefined'), id)
})
test('etchings respect building and currency requirements, survive reload and cannot double charge', () => {
  const snapshot = { coins: 100, resources: { essence: 20 }, vault: [{ id: 'sun', rarity: 'Epic' }] }
  assert.equal(new Progression(snapshot).etchCard('sun', 'level'), false)
  const p = new Progression({ ...snapshot, buildings })
  assert.ok(p.etchCard('sun', 'level'))
  assert.ok(p.etchCard('sun', 'level'))
  assert.equal(p.etchCard('sun', 'level'), false)
  const before = p.state
  assert.ok(p.etchCard('sun', 'prime'))
  assert.equal(p.etchCard('sun', 'prime'), false)
  assert.equal(p.state.coins, 28)
  assert.ok(rewardsSince(before, p.state).some((r) => r.detail?.includes('Prime')))
  assert.ok(p.etchCard('sun', 'mend'))
  const restored = new Progression(p.state)
  assert.equal(restored.state.vault[0].level, 3)
  assert.equal(restored.state.vault[0].mod, 'mend')
  assert.equal(restored.etchCard('sun', 'prime'), false)
  assert.equal(restored.state.resources.essence, 8)
})
test('a vaulted weapon needs a free slot, inherits its upgrades and heals only on selection', () => {
  for (const free of [false, true]) {
    const sim = new CombatSim({
      profileLevel: 4,
      seed: 42,
      expedition: true,
      // Explicitly fill both automatic slots to test that a vaulted third is blocked.
      autoPowers: { aura: 1, meteor: 1 },
      starter: 'pistol',
      unlockedManuals: ['pistol'],
      skills: free ? ['harness'] : [],
      discoveries: [
        { id: 'sun', rarity: 'Mythical', level: 2, mod: 'mend' },
        { id: 'nova', rarity: 'Rare' },
      ],
    })
    sim.player.health -= 24
    sim.xp = sim.xpRequired
    for (let i = 0; i < 60 && sim.status !== 'cards'; i++)
      sim.step({ aimX: 1, aimY: 0, attack: false, moveX: 0, moveY: 0 })
    const offer = sim.cardChoices.find((c) => c.id === 'sun')
    assert.equal(Boolean(offer), free)
    assert.equal(
      sim.cardChoices.some((c) => c.id === 'nova'),
      false,
    )
    if (!free) continue
    assert.equal(offer!.nextLevel, 5)
    const hp = sim.player.health
    assert.ok(sim.chooseCard('sun'))
    assert.equal(sim.player.health, hp + 12)
    assert.equal(sim.currentWeapon, 'sun')
    assert.equal(sim.chooseCard('sun'), false)
  }
})
test('Cinder Step burns on departure and its North Star fusion freezes the landing', () => {
  const sim = new CombatSim({ profileLevel: 3, autoPowers: { nova: 1 } })
  sim.cardLevels['cinder-step'] = 1
  const idle = { aimX: 1, aimY: 0, moveX: 1, moveY: 0, attack: false }
  sim.step({ ...idle, dash: true })
  assert.ok(sim.events.some((e) => e.powerId === 'meteor'))
  let landed = false
  for (let i = 0; i < 20; i++) {
    sim.step(idle)
    if (sim.events.some((e) => e.powerId === 'nova' && e.x > 2)) landed = true
  }
  assert.ok(landed)
})

test('the second half of a fusion advertises the effect and calls an installed voice', () => {
  const sim = new CombatSim({
    expedition: true,
    profileLevel: 4,
    skills: ['relay'],
    discoveries: [{ id: 'nova', rarity: 'Common' }],
  })
  sim.cardLevels['cinder-step'] = 1
  for (let i = 0; i < 100 && !sim.cardChoices.some((c) => c.id === 'nova'); i++) sim['drawCards']()
  const nova = sim.cardChoices.find((c) => c.id === 'nova')!
  assert.equal(nova.fusion, 'Steam Veil')
  assert.match(nova.description, /landing/)
  assert.ok(audioClips.includes(voiceAsset('Narrator', lensVoices[nova.fusion])))
  for (const line of Object.values(lensVoices)) assert.ok(audioClips.includes(voiceAsset('Narrator', line)))
  for (const [speaker, line] of scenes.observatory.lines) assert.ok(audioClips.includes(voiceAsset(speaker, line)))
})
