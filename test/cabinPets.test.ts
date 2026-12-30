import assert from 'node:assert/strict'
import test from 'node:test'
import { BUILDINGS, MOST_PETS, Progression } from '../src/progression.ts'
import { rooms, type Room } from '../src/homestead.ts'
import { PET_SPECIES } from '../src/pets.ts'
import { heroKit } from '../src/heroKit.ts'
import { rewardsSince } from '../src/story.ts'
import { catalogue } from '../src/challenges.ts'

const pets = (n: number) => Array.from({length:n}, (_,i) => ({
  id: 'guest-'+i, species:PET_SPECIES[i%5], nickname:'Fox '+i, stage:'adult', assignment:'home',
  level:7, xp:45, rarity:'Epic', favourite:true, traits:['oldsoul'], school:'hunting',
  harness:'guard', charm:'amber', spent:true,
}))
const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b])=>[id,b.phases.length]))
const settled = { buildings, resources:{essence:20}, workshop:{sorties:12},
  homestead:{nights:12,active:'oven',ranks:{oven:1, garden:1, loft:1, beacon:1}} }
const restore = (g:Progression) => new Progression(JSON.parse(JSON.stringify(g.state)))

test('a guest keeps its name, training, protection and cooldown in every furnished room', () => {
  for (const room of rooms) {
    let g=new Progression({...settled,pets:pets(1)})
    const selected=g.state.pets[0]
    assert.ok(g.visitCabin(room,selected.id,g.state))
    assert.equal(g.state.pets.length,0)
    assert.equal(heroKit(g).petCount,0)
    assert.deepEqual(g.state.guests[room],selected)
    g=restore(g)
    const before=g.state
    assert.deepEqual(before.guests[room],selected)
    assert.ok(g.visitCabin(room,undefined,before))
    assert.deepEqual(g.state.pets,[selected])
    assert.deepEqual(restore(g).state.guests,{})
    assert.equal(rewardsSince(before,g.state).length,0)
  }
})

test('four guests, a full pen and one exchange conserve all identities across stale frames and reloads',()=>{
  let g = new Progression({...settled, pets:pets(MOST_PETS)})
  const before = g.state
  for (let i=0;i<4;i++) assert.ok(g.visitCabin(rooms[i],before.pets[i].id,g.state))
  assert.equal(g.state.pets.length,20)
  for(const species of PET_SPECIES.slice(0,4)) assert.ok(g.findEgg(species))
  assert.ok(!g.findEgg('grim'))
  assert.ok(!g.visitCabin('loft',undefined,g.state))
  const old=g.state
  assert.ok(g.visitCabin('loft',old.pets[0].id,old))
  assert.deepEqual(g.state.pets[0],before.pets[2])
  assert.deepEqual(g.state.guests.loft,before.pets[4])
  assert.ok(!g.visitCabin('loft',old.pets[1].id,old))
  g=restore(g)
  const roster=[...g.state.pets,...Object.values(g.state.guests)]
  assert.equal(new Set(roster.map(p=>p.id)).size,28)
  for (const pet of before.pets) assert.deepEqual(roster.find(p=>p.id===pet.id),pet)
  g.reset()
  assert.equal(g.state.pets.length,0)
  assert.deepEqual(g.state.guests,{})
})

test('a broken room never eats a pet, a duplicate never hatches twice and a serial cannot collide with a guest',()=>{
  const roster=pets(3)
  const saved = {...settled, pets:[roster[0]],guests:{loft:roster[0],oven:{...roster[1],id:'pet-1'},garden:{...roster[2],stage:'egg'}}}
  const g=new Progression(saved)
  assert.equal(g.state.pets.length,2)
  assert.equal(g.state.guests.loft,undefined)
  assert.equal(g.state.guests.garden,undefined)
  assert.equal(g.state.guests.oven?.id,'pet-1')
  assert.ok(g.findEgg('grim'))
  assert.notEqual(g.state.pets.at(-1)?.id,'pet-1')
  const recovered=new Progression({...saved,homestead:{nights:0}})
  assert.equal(recovered.state.pets.length,3)
  assert.deepEqual(recovered.state.guests,{})
})

test('room, pen, assignment and save checks are atomic, and sleeping still counts toward the roster goal',()=>{
  const g=new Progression({...settled,pets:pets(3)})
  const goal=catalogue(BUILDINGS).find(d=>d.id==='paw')!
  assert.ok(g.visitCabin('garden','guest-0',g.state))
  assert.equal(goal.read(g.state),3)
  assert.equal(g.visitCabin('bad' as Room,'guest-1',g.state),false)
  for (const overrides of [{assignment:'expedition'},{assignment:'patrol'},{stage:'egg'}]){
    const p=new Progression({...settled,pets:[{...pets(1)[0],...overrides}]})
    assert.ok(!p.visitCabin('garden','guest-0',p.state))
  }
  for(const buildings of [{home:4},{hatchery:4}]){
    const p=new Progression({...settled,buildings,pets:pets(1)})
    assert.ok(!p.visitCabin('oven','guest-0',p.state))
  }
  const rejected=new Progression({...settled,pets:pets(1)},()=>{throw Error('rejected')})
  const old=rejected.state
  assert.throws(()=>rejected.visitCabin('oven','guest-0',old),/rejected/)
  assert.equal(rejected.state,old)
})
