import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILDINGS, Progression, type RunResult } from '../src/progression.ts'
import { rooms } from '../src/homestead.ts'
import { PET_SPECIES } from '../src/pets.ts'
import { rewardsSince } from '../src/story.ts'
import { smallCount, pawPrint, fullWatch, speciesNights } from '../src/nightWatch.ts'
import { tales } from '../src/nightTales.ts'

const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b])=>[id,b.phases.length]))
const ranks = {oven:1, garden:1, loft:1, beacon:1}
const pets = PET_SPECIES.map((species, i)=>({ species, id:'p'+i, level:4, stage:'adult', assignment:'home' }))
const settled = { buildings, workshop:{sorties:24}, homestead:{ nights:20, ranks }, pets }
const trip = (id: string, seconds = 60): RunResult => ({
  id, outcome:'death', xp:0, stage:1,
  activity:{ seconds, contact: !!seconds },
  run:{ mode:'map1', time:seconds, kills:seconds, score:0, depth:1, level:1 },
})

test('rotate five guests through four beds, one illustrated receipt per trip, even after the Cabin is complete', () => {
  let g = new Progression(settled)
  const captions = new Set<string>()
  for (let turn=0;turn<5;turn++) {
    // The pen always contains the one waiting pet. Swap down the line.
    for (let i=0;i<4;i++) {
      const room = rooms[i]
      const id = 'p'+((5+i-turn)%5)
      assert.ok(g.visitCabin(room,id,g.state), id)
      captions.add(tales[g.state.guests[room]!.species][room][0])
    }
    const before = g.state
    assert.ok(g.finishRun(trip('loss'+turn)))
    const notes = rewardsSince(before,g.state).filter(gift=>gift.key==='night-pages')
    assert.equal(notes.length,1)
    assert.equal(notes[0].amount,4)
    assert.equal(notes[0].rarity,turn===4?'Epic':'Uncommon')
    g = new Progression(JSON.parse(JSON.stringify(g.state)))
    assert.equal(smallCount(g.state.homestead.watch), 4*(turn+1))
    assert.equal(g.finishRun(trip('loss'+turn)),false)
    assert.equal(Object.keys(g.state.guests).length,4)
    const old = g.state
    assert.ok(g.finishRun(trip('same-'+turn)))
    assert.equal(rewardsSince(old,g.state).some(gift=>gift.key==='night-pages'),false)
  }
  assert.equal(g.state.homestead.watch,fullWatch)
  assert.equal(captions.size,20)
  for(const species of PET_SPECIES) assert.equal(speciesNights(g.state.homestead,species),4)
})

test('a guest needs a real campaign return, practice, waiting at home, a partial meter and rejected saves cannot write notes',()=>{
  const guests = { loft:pets[0] }
  const raw = { ...settled, pets:[], guests }
  const g = new Progression(raw)
  assert.ok(g.finishRun(trip('idle',0)))
  assert.ok(g.finishRun(trip('half',24)))
  assert.ok(g.finishRun({id:'other', xp:0, outcome:'death', run:{ ...trip('other').run!,mode:'endless' }}))
  assert.equal(g.state.homestead.watch,undefined)
  const old = JSON.stringify(g.state)
  const bad = new Progression(JSON.parse(old),()=>{ throw Error('rejected') })
  assert.throws(()=>bad.finishRun(trip('back')),/rejected/)
  assert.equal(bad.state.homestead.watch,undefined)
  assert.ok(g.finishRun(trip('back')))
  assert.equal(g.state.homestead.watch,pawPrint('mossling','loft'))
  assert.ok(g.visitCabin('loft',undefined,g.state))
  assert.deepEqual(new Progression(g.state).state.homestead.watch, g.state.homestead.watch)
})

test('old and damaged saves cannot conjure notes from unfurnished rooms, missing Hatchery or beyond the species table',()=>{
  const load=(watch:unknown, base:Record<string,unknown>={})=>new Progression({
    ...settled,...base,homestead:{ nights:4, ranks:{garden:1}, watch },
  }).state.homestead.watch
  for(const wrong of [0,null,'1',-1,NaN,1.5,Infinity,fullWatch+2]) assert.equal(load(wrong),undefined)
  const paw=pawPrint('knucker','garden')
  assert.equal(load(paw|pawPrint('grim','beacon')),paw)
  assert.equal(load(paw,{buildings:{ home:5 }}),undefined)
  assert.equal(load(paw,{workshop:{sorties:1}}),undefined)
})
