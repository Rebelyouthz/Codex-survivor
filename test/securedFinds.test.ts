import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, MOST_PETS, type RunResult } from '../src/progression.ts'
import type { Find, Egg } from '../src/spoils.ts'
import { rewardsSince } from '../src/story.ts'

// Real player state is deliberately absent. The drop order is the simulated
// Arecibo run, casual veteran, seed 103, 1,034 kills and a loss in the duel.
const pouch: Find[] = [
  { kind:'svale-dot', rarity:'Uncommon' }, { kind:'watch-rays', rarity:'Rare' },
  { kind:'svale-echo', rarity:'Uncommon' }, { kind:'shore-drops', rarity:'Rare' },
  { kind:'watch-rays', rarity:'Rare' }, { kind:'optic', rarity:'Uncommon' },
  { kind:'watch-cuirass', rarity:'Epic' }, { kind:'shore-loops', rarity:'Epic' },
  { kind:'mork-iris', rarity:'Rare' }, { kind:'watch-dial', rarity:'Legendary' },
  { kind:'lind-swell', rarity:'Epic' }, { kind:'watch-cuirass', rarity:'Legendary' },
  { kind:'watch-plates', rarity:'Legendary' }, { kind:'watch-dial', rarity:'Rare' },
  { kind:'lind-prism', rarity:'Uncommon' }, { kind:'shore-drops', rarity:'Rare' },
  { kind:'wrap', rarity:'Rare' }, { kind:'barrel', rarity:'Uncommon' },
  { kind:'magazine', rarity:'Uncommon' }, { kind:'lind-vault', rarity:'Epic' },
  { kind:'svale-whistle', rarity:'Epic' }, { kind:'shore-boots', rarity:'Rare' },
  { kind:'muzzle', rarity:'Uncommon' }, { kind:'lind-flute', rarity:'Epic' },
  { kind:'shore-silk', rarity:'Epic' },
]

test('all twenty-five secured finds survive a lost duel, including repeat drops and the final epic trousers', () => {
  const p = new Progression({ hero: { level: 24 }, workshop: { sorties: 6 }, unlockedStage: 4, memories: ['a4-won'], stats: { deaths: 4 } })
  const before = p.state
  const report:RunResult = {
    outcome: 'death', id: 'duel-103', stage: 4, xp: 890, activity: { seconds: 413, contact: true },
    run: { mode: 'map4', time: 413, score: 10000, level: 24, depth: 0, kills: 1034 },
    spoils: {
      finds:pouch, coins:696, couplings:5, eggs:[
        {species:'knucker', grade:1}, {species:'mossling',grade:2}, {species:'sparkwing',grade:1},
      ],
    },
  }
  assert.ok(p.finishRun(report))
  const restored = new Progression(JSON.parse(JSON.stringify(p.state)))
  const after = restored.state
  const secured = after.inventory.items.filter(t => !before.inventory.items.some(old => old.id === t.id))
  assert.deepEqual(secured.map(({ kind, rarity }) => ({ kind, rarity })), pouch)
  assert.equal(after.pets.length - before.pets.length,3)
  const gifts = rewardsSince(before,after)
  for(const {kind,rarity} of pouch) {
    const matches = pouch.filter(f => f.kind === kind && f.rarity === rarity)
    assert.equal(gifts.filter(f => f.key === kind && f.rarity === rarity).reduce((n,f)=>n+f.amount,0),matches.length)
  }
  assert.equal(restored.finishRun(report),false)
  assert.equal(restored.state, after)
})

test('large returns keep every valid item, respect blueprints and skip occupied serials across a reload', () => {
  const p = new Progression({
    inventory:{items:[{id:'item-1',kind:'wrap'},{id:'item-99',kind:'optic'}]}, nextId:1,
  })
  const before = p.state
  const finds:Find[] = Array.from({length:192}, () => ({kind:'optic',rarity:'Rare'}))
  finds.splice(8,0, {kind:'shotgun',rarity:'Legendary'}, {kind:'optic',rarity:'fake' as never},
    null as never, {kind:'__proto__',rarity:'Epic'} as never)
  assert.ok(p.finishRun({outcome:'extract',xp:0,id:'pack-finds',spoils:{coins:0,couplings:0,finds}}))
  const items = new Progression(JSON.parse(JSON.stringify(p.state))).state.inventory.items
  assert.equal(new Set(items.map(item=>item.id)).size,items.length)
  assert.equal(items.length - before.inventory.items.length,192)
  assert.equal(items.filter(item=>item.kind==='optic' && item.rarity==='Rare').length,192)
  assert.equal(items.some(item=>item.kind==='shotgun'),false)
})

test('the ninth egg uses a free place, invalid eggs do not use space and the actual pen capacity still applies', () => {
  const p = new Progression()
  const nest = (id:string, eggs:Egg[]) => p.finishRun({outcome:'death',xp:0,id,spoils:{couplings:0,coins:0,finds:[],eggs}})
  const eggs:Egg[] = Array.from({length:8},()=>({species:'grim',grade:1}))
  eggs.push({species:'grim',grade:12}, null as never,{species:'sparkwing',grade:5})
  const n = p.state.pets.length
  assert.ok(nest('long-return',eggs))
  assert.equal(p.state.pets.length, n+9)
  assert.equal(p.state.pets.at(-1)?.rarity,'Mythical')
  assert.ok(nest('another-return',[...eggs,...eggs,...eggs]))
  const restored = new Progression(JSON.parse(JSON.stringify(p.state)))
  assert.equal(restored.state.pets.length,MOST_PETS)
  assert.equal(new Set(restored.state.pets.map(t=>t.id)).size,MOST_PETS)
})
