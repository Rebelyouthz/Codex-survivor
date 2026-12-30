import assert from 'node:assert/strict'
import { test } from 'node:test'
import { artifacts, attuned, grades } from '../src/coffer.ts'
import { CombatSim, OVERDRIVE } from '../src/combat.ts'
import { giftWorth } from '../src/giftWorth.ts'
import { levelGifts } from '../src/levelPath.ts'
import { Progression } from '../src/progression.ts'
import { lootIcon, rewardFace } from '../src/rewards.ts'
import { atlasIcon } from '../src/showpiece.ts'
import { rewardsSince } from '../src/story.ts'
import { trayEntries } from '../src/tray.ts'

test('Rare and Legendary chest receipts keep each actual relic, distinct from its borrowed effect', () => {
  const dies = new Set<string>()
  for (const [i, [name, , effect]] of artifacts.entries()) {
    const grade = i % 2 ? 2 : 4
    const chests = grades.map((_, n) => Number(n === grade))
    const p = new Progression({ buildings: { hearth: 3 }, hero: { level: 9 }, coffer: { keys: 1, chests } })
    const before = p.state
    assert.ok(p.openChest(grade, (i + .5) / artifacts.length, .5))
    const receipt = rewardsSince(before, p.state).find(r => r.key.startsWith('artifact-'))!
    assert.equal(receipt.key, 'artifact-' + i)
    assert.equal(receipt.amount, 1)
    assert.deepEqual(rewardFace(receipt), { label: name, stamp: grades[grade], amount: '' })
    const svg = lootIcon(receipt.key)
    assert.notEqual(svg, lootIcon('gift'))
    assert.doesNotMatch(atlasIcon(svg), /\sid=|href=|url\(|undefined|NaN|currentColor|<image/)
    if (i < 15) assert.ok(!svg.includes(lootIcon(effect).replace(/^<svg[^>]*>|<\/svg>$/g, '')), name)
    dies.add(svg.replace(/#[a-f\d]{6}/gi, ''))
  }
  assert.equal(dies.size, artifacts.length)
})

test('places and attunements never present a specific unearned item', () => {
  const slots = [4, 8, 14].map(level => levelGifts(level).find(g => /artifact/i.test(g.label))!.icon)
  const powers = attuned.map(({ id }) =>
    trayEntries(new CombatSim({ seed: 1, attuned: id }), true).find(e => e.id === 'attuned')!.icon)
  const icons = [...slots, ...powers, 'archive', OVERDRIVE.id].map(lootIcon)
  assert.equal(new Set(icons).size, icons.length)
  assert.ok(!icons.includes(lootIcon('gift')))
  artifacts.forEach((_, i) => assert.ok(!icons.includes(lootIcon('artifact-' + i))))
  const text = giftWorth({ id: OVERDRIVE.id, title: OVERDRIVE.title, grade: 'Legendary', from: 0, to: 1 },
    new CombatSim({ seed: 1 }), {})
  assert.match(text, /\+8%.*damage/)
  assert.match(text, /\+10.*max HP/)
})
