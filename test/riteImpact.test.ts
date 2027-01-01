import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingBurst } from '../src/ringBurst.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { riteTransfer, throwRite } from '../src/riteTransfer.ts'
import type { CreatureEffects } from '../src/creatures.ts'
import type { Enemy, CombatEvent } from '../src/combat.ts'

function duel() {
  const d = new RingDuel()
  d.mode = 'finish'
  d.phase = 2
  d.age = 28
  d.moving = true
  const mesh = new T.InstancedMesh(new T.SphereGeometry(.02), new T.MeshBasicMaterial(), 110)
  const bank = new RingBurst()
  const body = { neck: new T.Vector3(-1,4,0), visor: new T.Vector3(-1,4.2,0) }
  const liv = { hero: new T.Vector3(-1,2,-1), blade: new T.Vector3(-1,4,0), muzzle: new T.Vector3(-1,4.2,-1) }
  function draw(blood=1, quiet=false) {
    bank.update(mesh,d,body,liv,blood,quiet)
    return mesh.count
  }
  function next(blood=1, quiet=false) {
    d.execute(false,d.waiting)
    return draw(blood,quiet)
  }
  function point(index:number) {
    const matrix = new T.Matrix4()
    mesh.getMatrixAt(index, matrix)
    return new T.Vector3().setFromMatrixPosition(matrix)
  }
  return {d,body,draw,next,point}
}

test('Ringbreaker releases on the moving neck then punctures the visor in one batch', () => {
  const {d,body,next,point,draw} = duel()
  assert.equal(next(),0)
  body.neck.x = 2
  assert.equal(next(),1)
  assert.ok(point(0).distanceTo(body.neck)<1e-6)
  body.neck.x = 1
  for (let i=0;i<9;i++) next()
  assert.ok(point(0).x>1.3)
  const atPause = point(0)
  draw()
  assert.deepEqual(point(0),atPause)
  for(let i=0;i<186 && !(d.phase===3 && d.moving && d.age===22);i++) next()
  assert.equal(draw(),55)
  assert.equal(next(),56)
  assert.ok(point(55).distanceTo(body.visor)<1e-5)
  for(let i=0;i<30;i++) next()
  assert.equal(draw(),110)
  assert.ok(point(55).z>body.visor.z && point(59).z<body.visor.z)
  const landed = point(0)
  assert.ok(Math.abs(landed.y-.053)<1e-5)
  for(let i=0;i<96 && d.finishing;i++) next()
  assert.equal(d.mode,'dead')
  assert.deepEqual(point(0),landed)
  assert.equal(draw(1,true),56)
  d.age=178
  assert.equal(draw(),0)
})

test('dropping blood to zero cancels pending pulses without replay on resume', () => {
  const {next,draw} = duel()
  next()
  next()
  assert.equal(next(0),0)
  assert.equal(draw(),0)
  for(let i=0;i<25;i++) assert.equal(next(),0)
})

test('four Warden transfers match attack direction, exact contact and foe generation', () => {
  const foe = {x:-4,y:3,id:7,generation:14} as Enemy
  for (const stage of [1,2,3,4]) {
    const f = new WardenFinale(stage,foe,{x:-3,y:9},
      {weapon:'pistol',element:'physical',zone:'head',dx:0,dy:1,lethal:false})
    const e = {targetId:foe.id,targetGeneration:14,source:f.rite.source,z:.12} as CombatEvent
    f.phase = 3
    f.age = f.rite.hit-1
    function hit(event=e, quiet=false) { return riteTransfer(f,event,f.rite.body,quiet) }
    assert.equal(hit(),undefined)
    f.age++
    assert.equal(hit({...e,targetGeneration:13}),undefined)
    assert.equal(riteTransfer(f,e,'different',false),undefined)
    const transfer = hit()!
    assert.equal(e.z,.12)
    assert.equal(transfer.entry.z,f.contact.z)
    assert.equal(transfer.entry.perforated,stage===2)
    const {dx,dy} = transfer.entry
    assert.ok(Math.abs(Math.hypot(dx,dy)-1)<1e-6)
    const drops: number[][] = []
    const effects = {spray(...args:number[]) { drops.push(args) }} as unknown as CreatureEffects
    function spawn(gore:number,quiet=false) {
      drops.length=0
      throwRite(effects,hit(e,quiet)!,{x:1,y:2,z:3},stage===2 ? {x:4,y:5,z:6} : undefined,gore,'blood')
      return drops.length
    }
    assert.equal(spawn(0),0)
    assert.ok(spawn(1,true)<spawn(1))
    assert.equal(spawn(2),19)
    for (const [x,y,z,vx,vy,vz] of drops) {
      const along = dx*vx+dy*vz, side = dx*vz-dy*vx
      if (stage===1) assert.ok(side*f.rite.side>0)
      if (stage===2) {
        assert.deepEqual([x,y,z],along>0 ? [4,5,6] : [1,2,3])
        assert.ok(Math.abs(vy-along*transfer.slope)<.41)
      }
      if (stage===3) assert.ok(vy<0 && transfer.lift<0)
      if (stage===4) assert.ok(vy>0 && transfer.lift>0)
    }
  }
})

test('a late frame preserves the contact clock and the interpolated birth point', () => {
  const full = duel(), late = duel()
  for (const q of [full,late]) q.draw()
  for (let i=0;i<9;i++) {
    for (const q of [full,late]) {
      q.d.execute(false)
      q.body.neck.x = -1+q.d.beat.time*.13
    }
    full.draw()
  }
  assert.equal(late.draw(),full.draw())
  const n = late.draw()
  assert.ok(n>1)
  for(let i=0;i<n;i++) assert.ok(full.point(i).distanceTo(late.point(i))<1e-5)
})
