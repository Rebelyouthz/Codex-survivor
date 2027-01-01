import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LivRig } from '../src/livRig.ts'
import { Mesh, Vector3 } from 'three'
import { CombatSim, MANUALS, WEAPON_SPECS, type AmmoId } from '../src/combat.ts'
import { isConstellationWeapon, FIELD_WEAPONS, fieldSpecial, fieldVolley, arrowName, type FieldWeapon } from '../src/fieldWeapons.ts'
import { forms } from '../src/forms.ts'
import { gunProfiles } from '../src/gunProfiles.ts'
import { buildGun } from '../src/gunModels.ts'
import { addSockets, displayModel } from '../src/inspect.ts'
import { Progression, ITEMS } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { pattern } from '../src/workshop.ts'

const still = {moveX:0,moveY:0,aimX:1,aimY:0,attack:false}
function aim(id:FieldWeapon, ammo:AmmoId='standard') {
  const sim = new CombatSim({seed:125,primary:id,weaponAmmo:{[id]:ammo}})
  sim['spawnTimer']=1000
  for(const enemy of [...sim['activeEnemies']]) sim['releaseEnemy'](enemy)
  return sim
}
function loose(sim:CombatSim) {
  sim.step({...still,attack:true})
  if(sim.currentWeapon==='longbow') {
    for(let i=0;i<12;i++){
      assert.equal(sim.projectileCount,0,'drawing does not release the arrow early')
      sim.step(still)
    }
  }
  return sim.events.find(e=>e.type==='attack' && e.weapon===sim.currentWeapon)
}

test('workshop patterns require expedition marks or a Constellation purchase, accept a sight and survive a save',()=>{
  const fresh=new Progression({})
  const starter=new CombatSim(heroKit(fresh))
  for(const id of FIELD_WEAPONS) {
    assert.ok(!pattern(fresh.state,id).known)
    assert.ok(!starter.loadout.includes(id))
    assert.ok(!starter['manualUnlocked'](id))
    const game = new Progression({
      buildings:{forge:4,hearth:3,home:3},
      blueprints:isConstellationWeapon(id) ? [id] : [],
      workshop:{sorties:8,parts:12,alloy:3},
      resources:{wood:100,ore:100,scrap:100,stone:100,essence:100},
    })
    assert.ok(game.forge(id),id)
    const gun=game.state.inventory.items.at(-1)!
    assert.equal(gun.kind,id)
    assert.ok(game.equip(gun.id))
    assert.ok(game.forge('optic'))
    assert.ok(game.attachMod(gun.id,'sight',game.state.inventory.items.at(-1)!.id))
    const kit=heroKit(new Progression(game.state))
    const sim=new CombatSim(kit)
    assert.ok(sim.loadout.includes(id))
    assert.ok(sim['manualUnlocked'](id))
    assert.equal(kit.bonuses[id]?.precision,.6)
    const card=MANUALS.find(c=>c.id===id)!
    assert.equal(card.title, ITEMS[id].label)
    const offer={...card,level:1,nextLevel:2}
    const options=sim.optionsFor(offer,true)
    for (const perk of ['signature','technique','rapid','focus','reserve','fork']) {
      assert.ok(options.some(o=>o.id===perk),id+' '+perk)
    }
    assert.ok(forms[id].effect.length>10)
    assert.ok(sim.tabletFacts(offer).some(([label])=>label==='Main volley'),id)
  }
})

test('each field weapon is indexed, has moving parts, shows its fitted sight, and reloads cleanly in inspection',()=>{
  for(const id of FIELD_WEAPONS) {
    const {length,width}=gunProfiles[id]
    const {model,action,magazine}=buildGun(id,length,width)
    assert.ok(action.children.length && magazine.children.length,id)
    let triangles=0
    model.traverse(o=>{
      if(!(o instanceof Mesh))return
      const {geometry:g}=o
      assert.ok(g.index && g.attributes.position.array.every(Number.isFinite))
      assert.ok(g.attributes.normal.array.every(Number.isFinite))
      triangles+=g.index.count/3
    })
    assert.ok(triangles>=1000 && triangles<18000,id+' '+triangles)
    addSockets(model,id,length,magazine)
    const copy=displayModel(model,{id:'gun',kind:id,tier:1,level:1,rarity:'Common',mods:{sight:'s'}})
    assert.ok(copy.getObjectByName('fitting-sight')?.visible,id)
    for (const key of ITEMS[id].mods!) assert.ok(copy.getObjectByName('fitting-'+key),id+' '+key)
  }
})

test('each main volley costs one draw and strikes a target. Specials broadcast their size and leave the load intact',()=>{
  for(const id of FIELD_WEAPONS){
    const sim=aim(id)
    assert.ok(sim['spawnEnemy']('grunt',4))
    const foe=sim['activeEnemies'][0]
    Object.assign(foe,{x:sim.player.x+1.9,y:sim.player.y,health:900,maxHealth:900})
    const spec=WEAPON_SPECS[id]
    const event=loose(sim)
    assert.equal(event?.volleySize,spec.pellets,id)
    assert.ok(event!.shotForce!>0)
    assert.equal(sim.player.magazine,spec.magazine-1)
    for(let i=0;i<9;i++)sim.step(still)
    assert.ok(foe.health<900,id)
    const special=aim(id)
    special['special'](still)
    assert.equal(special.projectileCount,fieldSpecial(id,1).count)
    assert.equal(special.events.find(e=>e.type==='special')?.volleySize,special.projectileCount)
    assert.equal(special.player.magazine,spec.magazine)
    const sustained=spec.damage*spec.pellets/(spec.cadence+spec.reload/spec.magazine)
    assert.ok(sustained>=44 && sustained<=72,id+' '+sustained)
  }
})

test('bow perks preserve centre aim, head types follow the weapon, a bodkin never exceeds four passes',()=>{
  for(const id of ['longbow','crossbow'] as const) {
    const names=new Set<string>()
    for(const ammo of ['standard','armor','hollow','dumdum','fire','poison','electric','ice'] as const) {
      names.add(arrowName(id,ammo))
      const sim=aim(id,ammo)
      sim['pathRanks'][id]={signature:1,technique:1}
      const event=loose(sim)
      const shots=sim.projectiles.filter(p=>p.active)
      assert.equal(event!.volleySize,shots.length)
      assert.equal(shots.length,id==='longbow'?5:1)
      if(id==='longbow') assert.ok(shots.some(p=>Math.abs(p.vy)<1e-5))
      for(const shot of shots) {
        assert.ok(shot.hitsRemaining<=5)
        assert.equal(shot.hitsRemaining,(id==='longbow'?2:4)+Number(ammo==='armor'))
        if(ammo==='fire'||ammo==='poison'||ammo==='ice'||ammo==='electric') assert.equal(shot.element,ammo)
      }
    }
    assert.equal(names.size,8)
    for(const tier of [1,2,3])assert.ok(fieldSpecial(id,tier).count>fieldVolley(id,1,false,false).count)
  }
})

test('the bowstring stays on the glove through the draw, then slips free on release', () => {
  const rig = new LivRig()
  const profile = gunProfiles.longbow
  for (let frame = 0; frame <= 12; frame++) {
    const nock = .105 + .42 * (.08 + .92 * frame / 12)
    rig.pose({ time: frame / 60, weapon: 'longbow', profile, nock, move: .3, gait: frame * .15 })
    const string = new Vector3(0, .088, -nock).applyQuaternion(rig.right.quaternion).add(rig.right.position)
    assert.ok(string.distanceTo(rig.left.position) < .04)
  }
  rig.pose({ time: .22, weapon: 'longbow', profile, nock: .139, releaseAge: .02 })
  assert.ok(rig.left.position.distanceTo(rig.right.position) > .5)
  rig.pose({ time: .52, weapon: 'longbow', profile, nock: .139, releaseAge: .32 })
  assert.ok(rig.left.position.distanceTo(rig.right.position) < .19)
  rig.dispose()
})

test('recycled combat events never retain an old volley sound', () => {
  const sim = aim('repeater')
  const attack = loose(sim)!
  assert.equal(attack.volleySize, 2)
  const i = sim.events.indexOf(attack)
  sim.events.length = i
  const reused = sim['emit']('attack', 0, 0, 1, 1, 1, 0, 'pistol')
  assert.equal(attack, reused)
  assert.equal(reused?.volleySize, undefined)
  assert.equal(reused?.shotForce, undefined)
})
