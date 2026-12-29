import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { guardians, roles, SunBody, type SunModel } from '../src/sunBody.ts'
import { SunReactions } from '../src/sunReactions.ts'
import type { CombatEvent } from '../src/combat.ts'

const raw = new Uint8Array(readFileSync('public/media/sun-reactions.bin')).buffer
const models = [...roles,...guardians]
async function load(unit: SunModel, small = false) {
  const b = readFileSync('public/media/sun-'+unit+(small ? '.small' : '')+'.glb')
  const asset = await new GLTFLoader().parseAsync(new Uint8Array(b).buffer,'')
  return Object.assign(asset,{reactions:new SunReactions(unit,asset.scene,raw)})
}

function images(t: TestContext) {
  const globals = globalThis as Record<string,unknown>
  for (const [k,v] of Object.entries({self:globalThis,createImageBitmap:async()=>({})})) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
}

test('direct rounds, conductors, exits and spread each drive the correct imported take', async t => {
  images(t)
  const {reactions} = await load('cult')
  const cases: [Partial<CombatEvent>,string,string][] = [
    [{weapon:'pistol',round:'dumdum'},'gut','thump'],
    [{weapon:'shotgun',pelletTravel:1},'gut','blast'],
    [{weapon:'shotgun',pelletTravel:9},'hurt','fallBack'],
    [{weapon:'longbow'},'bow','fallFront'],
    [{weapon:'katana',zone:'head'},'head','headfall'],
    [{weapon:'katana',zone:'leg'},'gut','collapse'],
    [{weapon:'pistol',source:'round-arc',element:'electric'},'shock','electric'],
    [{weapon:'pistol',round:'electric',element:'electric'},'shock','electric'],
    [{weapon:'pistol',round:'hollow'},'gun','bleed'],
    [{weapon:'rifle',priorPasses:1},'neck','spine'],
  ]
  for (const [event, hit, death] of cases) {
    const first = reactions.select('hit',event,1)
    assert.ok(first)
    if (event.round === 'hollow') {
      assert.ok(['gun','hurt'].includes(first.name))
      assert.notEqual(reactions.select('hit',event,1,first.name)?.name, first.name)
    } else assert.equal(first.name,hit)
    assert.equal(reactions.select('death',event,1)?.name,death)
  }
})

test('all nine imported temple rigs use moving, finite tracks on both detail levels', async t => {
  images(t)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(raw,8,new DataView(raw).getUint32(4,true))))
  assert.equal(header.clips.length,17)
  assert.equal(new Set(header.clips.map((c: {sha256:string}) => c.sha256)).size,17)
  assert.ok(raw.byteLength < 200_000)
  for (const unit of models) {
    for (const small of [false,true]) {
      const asset = await load(unit,small)
      const unique = new Set(asset.reactions['takes'].map(c => c.animation))
      assert.equal(unique.size,17)
      const a = new SunBody(asset,unit)
      try {
        for (const clip of unique) {
          assert.equal(clip.tracks.length,23)
          const moving = clip.tracks.filter(track => {
            const v = track.values
            assert.ok(v.every(Number.isFinite))
            if (!track.name.endsWith('quaternion')) return false
            for (let i=4; i<v.length; i+=4) {
              const dot = v[i]*v[0]+v[i+1]*v[1]+v[i+2]*v[2]+v[i+3]*v[3]
              if (Math.abs(dot)<.998) return true
            }
            return false
          })
          assert.ok(moving.length >= 5,unit+'/'+clip.name+' lost joint motion')
        }
        // Mixer playback must reach the chosen capture, then return to the
        // actual rig's own attack. A pause must not add another rotation.
        a.play('Hit',.5,0,{weapon:'pistol',round:'electric',element:'electric'})
        assert.equal(a['current']!.getClip().name,'shock')
        a.update(0)
        const wrist = a.grip.getWorldPosition(new Vector3())
        a.update(.22)
        const later = a.grip.getWorldPosition(new Vector3())
        assert.ok(wrist.distanceTo(later) > .015,unit)
        a.update(0)
        assert.ok(a.grip.getWorldPosition(new Vector3()).distanceTo(later) < 1e-5,unit)
        for (const move of ['Sweep','Strike'] as const) {
          a.play(move,1,0)
          assert.equal(a['current'],a.actions.get(move))
          a.update(.12)
        }
        a.play('Fall',2,0,{weapon:'rifle',priorPasses:1})
        a.update(2)
        assert.equal(a['current']!.getClip().name,'spine')
        assert.equal(a.progress,1)
        a.root.updateMatrixWorld(true)
        const p = new Vector3()
        let floor = Infinity
        for (let i=0; i<a.mesh.geometry.attributes.position.count; i++)
          floor = Math.min(floor, a.mesh.getVertexPosition(i,p).y)
        assert.ok(Math.abs(floor) < .02,unit+'/'+small+' floor: '+floor)
      } finally {
        a.dispose()
      }
    }
  }
})
