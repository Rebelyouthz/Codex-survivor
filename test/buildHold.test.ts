import test from 'node:test'
import assert from 'node:assert/strict'
import { FieldWork } from '../src/field.ts'
import { BUILDINGS, Progression, type Building, type Resource } from '../src/progression.ts'
import { keepOut } from '../src/campLayout.ts'

const step = 1 / 60
const sites = Object.keys(BUILDINGS) as Building[]
const finished = Object.fromEntries(sites.map((name) => [name, BUILDINGS[name].phases.length]))

test('one continuous hold raises each whole building, charging each phase once in order', () => {
  for (const id of sites) {
    const phases = BUILDINGS[id].phases
    const supplies: Partial<Record<Resource, number>> = {}
    for (const { cost } of phases)
      for (const [k,v] of Object.entries(cost)) supplies[k as Resource] = (supplies[k as Resource] ?? 0) + v
    const paid: number[] = []
    const profile = new Progression({
      buildings: { ...finished, [id]: 0 },
      workshop: { chapter: 5 },
      resources: supplies,
    }, (snapshot) => { paid.push(snapshot.buildings[id]) })
    const field = new FieldWork(true)
    const site = field.nodes.find((n) => n.kind === id)!
    const player = { x: site.x, y: site.y }
    const before = profile.state.hero.skillPoints
    const seconds = phases.length * site.hits * .42
    let fill = 0
    for (let frame=0; frame<Math.ceil(seconds / step)+2; ++frame) {
      field.update(step)
      keepOut(player, (name) => profile.state.buildings[name])
      assert.equal(field.nearest(player), site, id)
      field.work(site, player, step, profile)
      const now = profile.state.buildings[id] + site.progress / site.hits
      assert.ok(now >= fill && now <= phases.length, id)
      fill = now
    }
    assert.equal(fill, phases.length, id)
    assert.equal(site.cooldown, 0)
    assert.equal(site.progress, 0)
    for (let frame=0;frame<120;frame++) assert.equal(field.work(site,player,step,profile), false)
    assert.deepEqual(paid, phases.map((_,i) => i+1), id)
    assert.equal(profile.state.hero.skillPoints, before + Number(id === 'home'))
    for (const resource of Object.keys(supplies) as Resource[])
      assert.equal(profile.state.resources[resource], 0, id + ' ' + resource)
  }
})

test('walking away preserves partial work, a shortfall stops exactly at the last paid phase and a reload keeps it', () => {
  const camp = new FieldWork(true)
  const cabin = camp.nodes.find((n) => n.kind === 'home')!
  const stock = new Progression({ buildings: { hearth: 3 }, resources: { stone: 5, wood: 19, scrap: 1 } })
  for (let i=0;i<43;i++) camp.work(cabin,cabin,step,stock)
  const interrupted = cabin.progress
  for (let i=0;i<200;i++) {
    camp.update(step)
    assert.equal(camp.work(cabin,{x:cabin.x+3,y:cabin.y},step,stock),false)
  }
  assert.equal(cabin.progress, interrupted)
  assert.equal(stock.state.resources.stone,5)
  for (let i=0;i<400;i++) camp.work(cabin,cabin,step,stock)
  assert.equal(stock.state.buildings.home,2)
  assert.equal(stock.state.resources.wood,11)
  assert.equal(stock.state.resources.scrap,1)
  assert.equal(camp.nearest(cabin),cabin)
  assert.equal(camp.canWork(cabin,stock),false)

  const restored = new Progression(stock.state)
  const next = new FieldWork(true)
  const site = next.nodes.find((n) => n.kind === 'home')!
  assert.ok(restored.gather('scrap',1))
  for(let i=0;i<180;i++) next.work(site,site,step,restored)
  assert.equal(restored.state.buildings.home,4)
  assert.equal(restored.state.resources.wood,0)
  assert.equal(restored.state.resources.scrap,0)
})

test('a rejected final stroke can be retried without losing supplies or charging twice', () => {
  const camp = new FieldWork(true)
  const site = camp.nodes.find((n) => n.kind === 'hearth')!
  let full = true
  const stock = new Progression({ buildings:{hearth:1},resources:{stone:3,wood:3} }, () => {
    if(full) throw new Error('device full')
  })
  assert.throws(() => { for(let i=0;i<100;i++) camp.work(site,site,step,stock) }, /device full/)
  assert.equal(stock.state.resources.stone,3)
  assert.equal(stock.state.buildings.hearth,1)
  assert.equal(site.progress,site.hits-1)
  full=false
  for(let i=0;i<110;i++) camp.work(site,site,step,stock)
  assert.equal(stock.state.buildings.hearth,3)
  assert.equal(stock.state.resources.stone,0)
  assert.equal(stock.state.resources.wood,0)
})
