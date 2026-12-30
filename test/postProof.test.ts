import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS, type CombatOptions, type WeaponId } from '../src/combat.ts'
import { schools, schoolIds, type Disciplines, type Mark, type Technique } from '../src/discipline.ts'
import { MasteryDrill, stripWeapon } from '../src/masteryDrill.ts'
import { lessons, postProof } from '../src/postProof.ts'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'

const full: Mark[] = ['grip','sight','craft','link','evolve','fuse']
const learned = (id: WeaponId, marks: Mark[] = full): Disciplines =>
  ({ weapons: { [id]: { practice:460, learned: marks } } })
function read(watch: ReturnType<typeof postProof>) {
  for (let steps = 0; steps < 60; steps++) {
    const next = watch.next()
    if (next.done) return next.value
  }
  assert.fail('Calibration did not settle')
}
const close = (x: number, y: number, label: string) => assert.ok(Math.abs(x-y) < 1e-6, label + ': ' + x + ' vs ' + y)

test('each of the 156 learned techniques gives its own measurable change, including non-damage lessons', () => {
  const ratio: Partial<Record<Technique, number>> = {
    tempo:1.05, reload:.92, special:.9, swift:1.12, fresh:1.1, mercy:1.14, close:1.1,
    far:1.12, heavy:1.1, head:1.15, steps:1.07, brace:1.09, chamber:1.16, last:1.22, power:1.12,
  }
  const increment: Partial<Record<Technique, number>> = { guard:2, spark:.6, dodge:-.25, mend:1, puncture:1 }
  for (const id of schoolIds) for (const mark of lessons) {
    const key = schools[id][mark]
    const b = learned(id, [...lessons])
    const result = read(postProof(id,b,mark,3))
    const label = id + ' ' + key
    assert.ok(result?.reading, label)
    const { before, after } = result
    assert.notEqual(after, before, label)
    if (key === 'carry') assert.equal(after, Math.ceil(WEAPON_SPECS[id].reserve * 1.15 - 1e-8), label)
    else if (key === 'push') assert.ok(after-before > 3.9 && after-before <= 4.001, label)
    else if (increment[key]) close(after-before,increment[key]!,label)
    else close(after/before,ratio[key]!,label)
  }
  assert.equal(read(postProof('pistol', {weapons:{}}, 'grip',1)),undefined)
  assert.equal(read(postProof('prism', learned('prism',['sight','strike']), 'strike',1,{profileLevel:1})),undefined)
})

function finish(d: MasteryDrill, slow = false) {
  let progress = 0
  for (let i=0; i<900 && !d.done; i++) d.advance(.1,slow,s => {
    assert.ok(s.progress >= progress && s.progress <= 1)
    progress = s.progress
    assert.ok(s.sim.projectileCount < s.sim.projectiles.length)
  })
  assert.equal(progress,1)
  assert.ok(d.done)
  assert.equal(d.sim.status,'active')
  assert.equal(d.sim.kills,0)
  assert.equal(d.sim.xp,0)
  return d
}

test('cycle fires one magazine, waits for the real refill, and never starts another one', () => {
  for (const id of ['katana','longbow','sunspike','mortar','censer','revolver','glassgun','foldbow'] as const) {
    const d = finish(new MasteryDrill(id,learned(id),false,'pair','cycle'))
    const mag = WEAPON_SPECS[id].magazine
    assert.equal(d.firstShot,id === 'sunspike' || id === 'longbow' ? 13 : 1, id)
    assert.equal(d.volleys,id === 'katana' ? 6 : mag,id)
    assert.equal(d.sim.player.magazine,mag,id)
    assert.equal(d.stock - d.sim.player.reserve,mag,id)
    assert.ok(d.lastShot < d.sim.tick && (id === 'katana' ? !d.filledAt : d.filledAt > d.lastShot),id)
    assert.ok(d.total > 0 && d.fusion === d.evolution + 12,id)
  }
})

test('kit and bare trials keep the same survivor, fitted speed, ammo and capacity only belong to the kit', () => {
  const camp = new Progression({
    hero:{level:24,skills:['keen','quick','sling','harness']}, buildings:{forge:4}, blueprints:['pistol','smg'],
    workshop:{couplings:40,sorties:12}, disciplines:learned('smg'),
    inventory:{equipped:{ranged:'g'},items:[{id:'g',kind:'smg'},{id:'mod',kind:'magazine'}]},
  })
  assert.ok(camp.attachMod('g','magazine','mod'))
  const save = new Progression(JSON.parse(JSON.stringify(camp.state)))
  const before = JSON.stringify(save.state)
  const kit: CombatOptions = {...heroKit(save), weaponAmmo:{smg:'ice'}}
  const field = new CombatSim({...kit,route:true})
  field.step({moveX:0,moveY:0,aimX:1,aimY:0,attack:false,swap:true})
  const b = save.state.disciplines
  const fitted = finish(new MasteryDrill('smg',b,false,'techniques','cycle',kit,true))
  assert.equal(fitted.sim.currentWeapon,'smg')
  assert.equal(fitted.sim.attackElement,'ice')
  assert.equal(fitted.sim.player.maxMagazine,field.player.maxMagazine)
  assert.equal(fitted.volleys,30)
  assert.equal(fitted.rate,field['tabletWeapon']('smg').rate)
  assert.equal(fitted.reload,field['magazineTime']('smg'))
  assert.equal(fitted.stock,field.player.reserve)
  const plain = stripWeapon(kit,'smg')!
  assert.ok(plain)
  assert.equal(stripWeapon(plain,'smg'),undefined)
  const bare = finish(new MasteryDrill('smg',b,false,'techniques','cycle',plain,true))
  assert.equal(bare.sim.attackElement,'physical')
  assert.equal(bare.volleys,24)
  assert.equal(bare.sim.standing.damage,fitted.sim.standing.damage)
  close(fitted.rate/bare.rate,1.06,'feed')
  const again = finish(new MasteryDrill('smg',b,false,'techniques','cycle',kit,true),true)
  assert.equal(fitted.total,again.total)
  assert.deepEqual(fitted.posts,again.posts)
  assert.equal(JSON.stringify(save.state),before)
})

test('opening vs preview never lends ranks to a save or a different arm and the posts retain no callbacks', () => {
  const b = learned('sun')
  const kit: CombatOptions = { profileLevel:10, route:true, prestige:2, skills:['keen','carousel'], relic:{ feat:'firewheel', might:1, area:1, haste:1 },
    discoveries:[{id:'sun',level:2,rarity:'Mythical',mod:'prime'}],
    autoPowers:{lightning:5}, earn:()=>{throw Error('credit escaped the range')} }
  const start = finish(new MasteryDrill('sun',b,false,'pair','cycle',kit,true))
  assert.equal(start.rank,5)
  assert.ok(start.evolution>0 && start.fusion<0)
  const pair = finish(new MasteryDrill('sun',b,false,'pair','cycle',kit))
  assert.equal(pair.rank,8)
  assert.equal(pair.fusion,pair.evolution+12)
  assert.equal(pair.sim.powerLevels.lightning,0)
  assert.equal(pair.sim.route,false)
  assert.equal(pair.sim['origin'].earn,undefined)
  assert.equal(pair.sim['origin'].relic,undefined)
  assert.equal(new MasteryDrill('pistol',{weapons:{}},false,'stock','burst',kit,true).rank,1)
  assert.deepEqual(b,learned('sun'))
})
