import test from 'node:test'
import assert from 'node:assert/strict'
import { HOUSE_TABS } from '../src/hideout.ts'
import { penScene, roomFits } from '../src/workHall.ts'
import { forgePaint, hearthPaint } from '../src/roomWork.ts'

import { hatcheryPaint, clinicPaint } from '../src/roomCare.ts'
import { observatoryPaint, questPaint } from '../src/roomSignal.ts'
import { shopPaint, stashPaint } from '../src/roomMarket.ts'
import { PET_SPECIES } from '../src/pets.ts'

const pictures = {
  hearth: hearthPaint, forge: forgePaint, stash: stashPaint, shop: shopPaint,
  hatchery: hatcheryPaint, ripperdoc: clinicPaint, questboard: questPaint, observatory: observatoryPaint,
}

test('each physical workbench lines up with exactly one ordinary tool', () => {
  for (const room of Object.keys(pictures) as Array<keyof typeof pictures>) {
    const tools = HOUSE_TABS[room]
    assert.equal(roomFits(room, tools), true, room)
    assert.equal(roomFits(room, tools.slice(1)), false)
    assert.equal(roomFits(room, [...tools].reverse()), false)
    assert.equal(roomFits(room, [...tools, 'new tool']), false)
  }
  assert.equal(roomFits('home', HOUSE_TABS.home), false)
  assert.equal(roomFits('new building', HOUSE_TABS.forge), false)
})

test('the dioramas are self-contained, use scoped dies and cannot add controls or spoilers', () => {
  const page = new Set<string>()
  for (const [site, draw] of Object.entries(pictures)) {
    const svg = draw('room-' + site)
    assert.match(svg, /viewBox="0 0 540 196"/)
    assert.match(svg, /aria-hidden="true"/)
    assert.doesNotMatch(svg, /NaN|undefined|<image|<filter|<text|<script|<foreignObject|<button|@|href="[^#]/i)
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
    for (const id of ids) {
      assert.ok(id.startsWith('room-' + site + '-'))
      assert.ok(!page.has(id))
      page.add(id)
    }
    for (const reference of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) {
      assert.ok(ids.includes(reference[1]), site + ' · ' + reference[1])
    }
  }
})

test('only an unoccupied pet resting at home can fill the basket', () => {
  const away = [
    { species: 'knucker', stage: 'adult', assignment: 'patrol' },
    { species: 'grim', stage: 'adult', assignment: 'expedition' },
    { species: 'corbie', stage: 'adult', assignment: 'home', campMode: 'follow' },
    { species: 'mossling', stage: 'juvenile', assignment: 'home', campMode: 'stay' },
  ] as const
  assert.deepEqual(penScene(away), { rest: undefined, shell: undefined })
  assert.doesNotMatch(hatcheryPaint('empty'), /data-rest|data-shell/)
  for (const species of PET_SPECIES) {
    const { rest, shell } = penScene([...away,
      { species: 'knucker', stage: 'egg', assignment: 'home' },
      { species, stage: 'juvenile', assignment: 'home' },
    ])
    const room = hatcheryPaint('warm', rest, shell)
    assert.ok(room.includes('data-rest="' + species + '"'))
    assert.ok(room.includes('data-shell="knucker"'))
    assert.equal(room.match(/data-rest=/g)?.length, 1)
  }
})
