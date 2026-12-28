import { isAction } from '../src/fieldActions.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { SPECIES } from '../src/bestiary.ts'
import { CARDS, CombatSim, EXTRAS, MANUALS, SYNERGIES, VAULT, type CardClock } from '../src/combat.ts'
import { levelAt } from '../src/progression.ts'
import { recallLine, recallMarkup, recallScore, xpGauge } from '../src/recall.ts'
import { lootIcon } from '../src/rewards.ts'
import { countdown, trayEntries, trayLayout, type TrayEntry } from '../src/tray.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false, special: false, dash: false }
const clock = (): CardClock => ({ phase: 'steady', left: 0, total: 1 })

test('the countdown shows whole seconds down to two, then hundredths, then zero', () => {
  const shown = [3.4, 2, 1.999, 1.5, 0.1, 0.09, 0.011, 0.004, 0, -1].map(countdown)
  assert.deepEqual(shown, ['3', '2', '1.99', '1.50', '0.10', '0.09', '0.01', '0.01', '0', '0'])
})

test('a power counts down in real time and strikes when its clock runs out', () => {
  const sim = new CombatSim({ seed: 4, powers: { aura: 2 } } as ConstructorParameters<typeof CombatSim>[0])
  const levels = sim.powerLevels as Record<string, number>
  levels.aura = sim.cardLevels.aura = 2
  const now = clock()
  let casts = 0
  let before = -1
  let expected = 0
  for (let i = 0; i < 400; i++) {
    sim.player.health = sim.player.maxHealth
    sim.step(idle as never)
    const cast = sim.events.some((event) => event.type === 'power' && event.powerId === 'aura')
    sim.readClock('aura', now)
    assert.ok(now.left >= 0 && now.left <= now.total + 1e-9)
    if (cast) {
      if (casts) assert.equal(i - before, expected, 'the dial promised exactly this wait')
      casts++
      before = i
      expected = Math.round(now.total * 60)
      assert.equal(now.phase, 'wait')
      assert.ok(Math.abs(now.left - now.total) < 1e-9)
    }
  }
  assert.ok(casts > 2)
})

test('the tray carries every card taken, sorted by how it works', () => {
  const sim = new CombatSim({ seed: 9 })
  const all = [...MANUALS, ...EXTRAS, ...SYNERGIES, ...VAULT, ...CARDS]
  for (const card of all) if (card.kind !== 'manual') sim.cardLevels[card.id] = 1
  const entries = trayEntries(sim, false)
  const ids = entries.map((entry) => entry.id)
  assert.equal(new Set(ids).size, ids.length, 'no card shows twice')
  for (const card of all) {
    if (card.kind === 'manual') continue
    const entry = entries.find((one) => one.id === card.id)
    if (isAction(card.id)) {
      // Only the equipped action has a HUD badge. FeatDock owns that badge and the shared recharge ring.
      assert.equal(entry, undefined, card.id + ' should never appear twice as a passive')
      assert.notEqual(lootIcon(card.id), lootIcon('no-such-card'), card.id + ' has its own action icon')
      continue
    }
    assert.ok(entry, card.id)
    assert.equal(entry.kind, card.kind === 'power' ? 'auto' : 'passive', card.id)
    assert.notEqual(lootIcon(entry.icon), lootIcon('no-such-card'), card.id + ' has its own icon')
  }
  assert.deepEqual(
    entries.map((entry) => entry.kind).filter((kind, i, kinds) => kind !== kinds[i - 1]),
    ['manual', 'auto', 'passive'],
  )
  const out = clock()
  for (const id of ids) {
    sim.readClock(id, out)
    assert.ok(Number.isFinite(out.left) && out.total > 0, id)
  }
})

test('the recall report climbs the same level curve as the profile and never runs backwards', () => {
  for (const xp of [0, 159, 160, 479, 480, 5000, 123_456]) {
    const gauge = xpGauge(xp, 1)
    assert.equal(gauge.level, levelAt(xp), String(xp))
    assert.ok(gauge.fill >= 0 && gauge.fill < 1)
  }
  assert.deepEqual(xpGauge(0, 12), { level: 12, need: 1920, gained: 0, fill: 0 })
  assert.ok(recallScore(9).end <= 4500, 'even a huge run is told in under five seconds')
})

test('every killer has a readable name and the report escapes its text', () => {
  const kinds = ['grunt', 'shooter', 'shot', 'seer', 'wing', 'brute', 'ram', 'hunter', 'boss', 'rift', 'Ring Warden', 'The Prism', 'Ringbreaker', '']
  const names = Object.values(SPECIES).map((species) => species.name)
  for (const [i, foe] of [...kinds, ...names].entries()) {
    const line = recallLine('death', foe, '04:31', i)
    assert.match(line, /^(A|An|The) .+ got you at 04:31\. .+\.$/, foe)
    assert.doesNotMatch(line, /The The|undefined/)
  }
  const html = recallMarkup({
    outcome: 'death',
    title: '<b>',
    place: 'Stonehenge',
    line: 'a & b',
    before: { xp: 0, level: 1 },
    after: { xp: 10, level: 1 },
    health: 0,
    maxHealth: 85,
    stats: [],
    cards: [],
    notes: [],
    action: 'Continue',
  })
  assert.ok(!html.includes('<b></h2>') && html.includes('a &#38; b'))
})

test('the simulation remembers what landed the last blow', () => {
  const sim = new CombatSim({ seed: 3, stage: 1 })
  for (let i = 0; i < 60 * 240 && sim.status !== 'dead'; i++) {
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    sim.player.health = Math.min(sim.player.health, 5)
    sim.player.guard = 0
    sim.step(idle as never)
  }
  assert.equal(sim.status, 'dead')
  assert.notEqual(sim.fallenTo, '')
})

test('rotating a veteran loadout retains all independent clocks and accounts for every overflow item', () => {
  const weapons = ['katana', 'pistol', 'shotgun', 'smg', 'rifle', 'rocket', 'storm', 'sun', 'flame', 'lantern', 'nailer']
  const powers = ['meteor', 'aura', 'quake', 'lightning', 'orbit', 'waterfall']
  const cards = [...weapons, 'dash', ...powers, ...Array.from({ length: 60 }, (_, i) => 'passive-' + i)]
  const entries = cards.map((id): TrayEntry => ({
    id, icon: id, title: id, tint: '#fff', rank: 1,
    kind: powers.includes(id) ? 'auto' : id.startsWith('passive-') ? 'passive' : 'manual',
  }))
  for (const width of [364, 520, 245, 400, 800, 1320, 2250, 364]) {
    const { size, hidden } = trayLayout(entries, 'nailer', width, 32, 20)
    for (const key of ['nailer', 'dash', ...powers]) assert.ok(!hidden.has(key), key + ' visible at ' + width)
    const shown = entries.filter(e => !hidden.has(e.id))
    const passive = shown.filter(e => e.kind === 'passive').length
    const used = (shown.length - passive) * (size + 6) + (passive ? 7 + passive * 25 : 0) + (hidden.size ? 42 : 0)
    assert.ok(used <= width, used + ' does not fit at ' + width)
    assert.equal(shown.length + hidden.size, entries.length)
    if (width >= 800) assert.ok(weapons.every(id => !hidden.has(id)))
    if (width >= 2250) assert.equal(hidden.size, 0)
  }
})

test('short landscape never pushes a long row into pause or the clock', () => {
  const ids = ['pistol', 'katana', 'dash', 'meteor', 'aura', 'quake', 'lightning', 'orbit', 'waterfall']
  const entries = ids.map((id, i): TrayEntry => ({
    id, icon: id, title: id, tint: '#fff', rank: 1, kind: i < 3 ? 'manual' : 'auto',
  }))
  for (let width = 100; width <= 360; width++) {
    const { size, hidden } = trayLayout(entries, 'katana', width, 32, 20)
    const used = (entries.length - hidden.size) * (size + 6) + (hidden.size ? 42 : 0)
    assert.ok(used <= width, 'tray width ' + used + ' at ' + width)
    assert.ok(!hidden.has('katana') && !hidden.has('dash'))
    if (width >= 225) assert.equal(hidden.size, 0)
  }
})
