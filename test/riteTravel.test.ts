import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { SunExecution, finishSeconds, sunDamage } from '../src/sunCombat.ts'
import { SunFinishCamera } from '../src/sunCamera.ts'
import { SunSpray } from '../src/sunImpact.ts'
import { RiteTime, impactTime } from '../src/riteTime.ts'
import { RingDuel } from '../src/ringbreaker.ts'
import { RingCamera } from '../src/ringCamera.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { WardenView } from '../src/wardenView.ts'
import type { RingBody } from '../src/ringBody.ts'
import type { CombatSim, Enemy } from '../src/combat.ts'

test('the performance slows for each separate input and keeps event ticks exact', () => {
  const cue = new RiteTime()
  for (let i=0;i<60;i++) cue.advance(true, Infinity)
  assert.ok(Math.abs(cue.time - 10) < 1e-8)
  const loaded = cue.gather(0)
  assert.ok(loaded > .98)
  cue.next()
  assert.equal(cue.ticks,0)
  assert.equal(cue.gather(0),0)
  assert.ok(cue.time > 9.99)
  let last = 0
  for (let i=1;i<45;i++) {
    cue.advance(false, 23 - i)
    const time = impactTime(i, 23)
    assert.ok(time > last)
    if (i===23) {
      assert.equal(time,23)
      assert.ok(time-last < .41)
      assert.ok(cue.rate < .25)
    }
    if (i===30) assert.equal(time, i)
    last = time
  }
})

test('the ring and the king descend around Liv, join the next shot and stay still when paused or motion is reduced', () => {
  for (const ring of [false,true]) for (const quiet of [false,true]) {
    const scene = new T.Scene()
    const cam = new T.PerspectiveCamera(54, 390/844, .1, 200)
    const foe = {x: 1.4,y: 2,health: 4,maxHealth: 100} as Enemy
    const player = {x: 1.4, y:6}
    const d = new RingDuel()
    d.mode = 'hunt'
    d.foe = foe
    d.check(player)
    const f = new WardenFinale(1, foe, player,
      {weapon:'pistol',element:'physical',zone:'head',dx:0,dy:1,lethal:false})
    const sim = {finale:f, elapsed:7} as CombatSim
    const warden = new WardenView(scene), lens = new RingCamera()
    const v = new T.Vector3()
    const draw = () => {
      if (ring) lens.frame(scene,cam,d,{} as RingBody,{hero:v,muzzle:v,blade:v},quiet,false)
      else warden.sync(sim,cam,quiet,false,v)
    }
    const phase = () => ring ? d.phase : f.phase
    const advance = (press: boolean) => ring ? d.execute(false,press) : f.tick(false,press)
    draw()
    const from = cam.position.clone()
    for (let i=0;i<64;i++) {
      advance(false)
      draw()
    }
    const to = cam.position.clone()
    assert.equal(quiet,from.equals(to))
    if (!quiet) {
      assert.ok(from.y > to.y + 1)
      assert.ok(Math.abs(new T.Vector2(from.x-foe.x,from.z-foe.y).normalize().cross(
        new T.Vector2(to.x-foe.x,to.z-foe.y).normalize())) > .22)
    }
    draw()
    assert.deepEqual(cam.position, to)
    advance(true)
    const action = phase()
    for (let i=0;i<150 && phase()===action;i++) {
      draw()
      to.copy(cam.position)
      advance(false)
    }
    assert.ok(phase()!==action)
    draw()
    if (!quiet) assert.ok(to.distanceTo(cam.position)<.001)
    for (let i=0;i<9;i++) advance(false)
    draw()
    const paused = cam.position.clone()
    draw()
    assert.deepEqual(cam.position, paused)
  }
})

test('Giza requires two releases, never banks an early tap and only retries the chosen strike', () => {
  for (const melee of [true,false]) for (const hz of [30,60,120]) {
    const rite = new SunExecution()
    const dt = 1/hz
    const tick = (held=false) => rite.tick(dt,melee && held,!melee && held)
    const key = melee ? 'KeyJ' : 'KeyK'
    const king = {hp:5,max:100}
    for (let i=0;i<hz;i++) tick(true)
    assert.equal(rite.phase,'choose')
    assert.ok(!rite.prompt?.armed)
    tick()
    rite.press(key)
    for (let i=0;i<hz*.48;i++) tick(true)
    assert.equal(rite.phase,'close')
    rite.press(key)
    for (let i=0;i<hz;i++) tick(true)
    assert.equal(rite.phase,'aim')
    assert.ok(!rite.prompt?.armed)
    for (let i=0;i<hz*(finishSeconds+.6);i++) tick()
    assert.equal(rite.phase,'aim')
    assert.equal(rite.prompt?.retrying,true)
    assert.ok(rite.elapsed <= .35)
    assert.equal(sunDamage(king,500,true),undefined)
    rite.press(melee?'KeyK':'KeyJ')
    tick()
    assert.equal(rite.phase,'aim')
    tick()
    rite.press(key)
    for(let i=0;i<hz;i++) tick()
    assert.equal(rite.phase,'strike')
    assert.ok(rite.elapsed >= .87)
    assert.equal(rite.prompt, undefined)
  }
})

test('Giza circles to a new mark without losing either combatant under the second ring', () => {
  const king = new T.Vector3(), axis = new T.Vector3(0,0,1), liv = new T.Vector3()
  for(const [w,h] of [[320,568],[390,844],[844,390],[568,320]]) for(const melee of [true,false]) {
    const camera = new T.PerspectiveCamera(45,w/h,.1,95)
    const shot = new SunFinishCamera()
    const seq = new SunExecution()
    const start = new T.Vector3()
    for(let i=0;i<=162;i++) {
      seq.tick(1/60,i===60 && melee,i===60 && !melee)
      liv.set(0,0,7 + ((melee ? 1.15 : 3.1)-7)*T.MathUtils.smoothstep(seq.elapsed,0,.74))
      shot.frame(camera,h,king,liv,axis,seq.elapsed,melee,false,seq)
      if(i===58) start.copy(shot.eye)
      if(seq.phase !== 'aim') continue
      camera.position.copy(shot.eye)
      camera.lookAt(shot.target)
      camera.updateMatrixWorld()
      for(const [a,dy] of [[king,3.83],[liv,1.94]] as const) {
        for(const y of [0,dy]) {
          const p = a.clone().setY(y).project(camera)
          assert.ok(Math.abs(p.x)<.9)
          const line = h*(1-p.y)*.5
          assert.ok(line>65 && line<h-85)
        }
      }
    }
    assert.ok(start.distanceTo(shot.eye)>1.25)
  }
})

test('the two Giza impacts share one bounded batch with different directions and grounded stains', () => {
  const pos = new T.Vector3(), spray = new SunSpray()
  const m = new T.Matrix4(), p = new T.Vector3()
  for(const bullet of [true,false]) {
    spray.clear()
    spray.finish(pos,3.16,0,bullet,0)
    spray.update(1/60)
    assert.equal(spray.mesh.count,0)
    spray.finish(pos,3.16,0,bullet,1)
    spray.update(1/60)
    assert.equal(spray.mesh.count,82)
    let side = 0, back = 0
    for(let i=0;i<spray.mesh.count;i++) {
      spray.mesh.getMatrixAt(i,m)
      p.setFromMatrixPosition(m)
      if(Math.abs(p.x)>Math.abs(p.z)) side++
      if(p.z<0) back++
    }
    if(bullet) assert.ok(side === 0 && back > 0 && back < 25)
    else assert.ok(side>61)
    for(let i=0;i<78;i++) spray.update(1/60)
    spray.mesh.getMatrixAt(0,m)
    assert.ok(Math.abs(m.elements[13]-.039)<.001)
    spray.update(9)
    assert.equal(spray.mesh.count,0)
  }
})
