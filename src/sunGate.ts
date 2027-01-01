import { SunBlade } from './sunBlade.ts'
import { swordBeats, swordSide } from './swordChain.ts'
import { Responses } from './anatomy.ts'
import { JUMP_METRES } from './electric.ts'
import { outfit } from './outfit.ts'
import { SurveyView, mirrorLens } from './surveyView.ts'
import { SunWalk, crossings, type Crossing, type Finding } from './meridian.ts'
import { carried, sealPetXp, type Progression } from './progression.ts'
import { weapons } from './equipment.ts'
import { addSockets, fit } from './inspect.ts'
import { StarLock, EchoGuard, vaultEffects } from './vaults.ts'
import { stars } from './vaultView.ts'
import { guardFor, guardContact, type GuardAttack } from './sunGuard.ts'
import { contact } from './sunMotion.ts'
import { SunRack, sunPayload, sunTravel, sunDamage, sunDeath, sunTarget, SunExecution, finishSeconds, sunHealth, sunSteps, sunWaves, sunHall, SUN_EYE, sunContact, jackalStep } from './sunCombat.ts'
import { PetsView } from './petsView.ts'
import { petSkin } from './petBody.ts'
import { SunPack } from './sunPack.ts'
import { PETS } from './pets.ts'
import { FEATS } from './feats.ts'
import type { CombatEvent, CombatOptions, ElementId } from './combat.ts'
import { gunProfiles, buildRelics } from './actors.ts'
import type { Part } from './sunBody.ts'
import { SunNames } from './sunNames.ts'
import { SunMark, SunWarnings } from './sunWarnings.ts'
import { SunFlight, sunWarning } from './sunFlight.ts'
import { SunImpact, SunSpray, SunSparks } from './sunImpact.ts'
import * as T from 'three'
import { LivRig, leftCycle, pairedSlide } from './livRig.ts'
import { redKnot } from './redKnot.ts'
import { buildGun } from './gunModels.ts'
import { BladeTrail } from './impact.ts'
import { titles } from './sunCrown.ts'
import { loadSun, bodyFor, type SunModel, SunBody, type SunEnemy } from './sunBody.ts'
import { Gauge, saveReport, type Scene as GaugeScene } from './gauge.ts'
import { keepPrograms, rememberUnpacking, watchShadows } from './graphics.ts'
import { Phone16 } from './phone16.ts'
import { Keeper } from './keeper.ts'
import { KeeperArt } from './keeperArt.ts'
import { sunStage } from './sunStage.ts'
import { SunFinishCamera } from './sunCamera.ts'
import type { GameSound } from './sound.ts'

const chapters = ['The causeway', 'Hall of wings', 'The Namekeeper', 'Zero Chamber']
const orders = ['Break the outer guard', 'Silence the sun priests', 'Defeat the Anunnaki', 'Break both cores']
const clamp = T.MathUtils.clamp
const V = T.Vector3
type Foe = {
  actor: SunBody
  hp: number
  max: number
  cool: number
  stun: number
  turn: number
  fired: boolean
  wind: number
  strike?: GuardAttack
  spin: number
  sidestep: number
  demise?: ReturnType<typeof sunDeath>
  dead: number
  beam: T.Mesh<T.CylinderGeometry, T.MeshBasicMaterial>
  zone: SunMark
  launchX: number
  launchZ: number
  shownHp?: number
  marker: HTMLElement
  titleWidth: number
}
function circle(radius: number, color: number, inner = 0.92) {
  const m = new T.Mesh(
    new T.RingGeometry(radius * inner, radius, 64),
    new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.renderOrder = 3
  return m
}
function dispose(root: T.Object3D) {
  const deleted = new Set<T.Material>()
  root.traverse((o) => {
    if (o instanceof T.DirectionalLight) o.shadow.dispose()
    if (!(o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line || o instanceof T.Sprite)) return
    o.geometry.dispose()
    for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
      if (deleted.has(mat)) continue
      deleted.add(mat)
      for (const tex of Object.values(mat)) if (tex instanceof T.Texture) tex.dispose()
      mat.dispose()
    }
  })
}
export async function openSunGate(
  sound: GameSound,
  blood = 1,
  claim?: (room: 1 | 2) => boolean,
  gear: CombatOptions = {},
  game?: Progression,
  showRate = false,
  adaptive16 = false,
) {
  if (document.getElementById('sun-gate')) return
  const dlg = document.createElement('dialog')
  dlg.id = 'sun-gate'
  dlg.innerHTML = `<style>
 #sun-gate{position:fixed;inset:0;border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#061017;color:ivory;touch-action:none;user-select:none;text-align:center;line-height:1.35;font:15px system-ui}
 #sun-gate canvas{display:block;width:100%;height:100%}
 #sun-gate button{cursor:pointer;background:#0a1a1ce6;border:1px solid #caad72aa;color:#ffe1a4;padding:11px 16px;border-radius:4px;touch-action:none;letter-spacing:.08em;font:bold 12px system-ui}
 #sun-gate button:active,#sun-gate button:hover{background:#85482d}
 #sun-gate .sunhead{position:absolute;inset:0 0 auto;z-index:1;pointer-events:none;background:linear-gradient(#041015f7,transparent);padding:calc(10px + env(safe-area-inset-top)) 60px 25px;text-wrap:balance;text-shadow:0 1px 3px #000}
 #sun-gate b{font:600 clamp(17px,3vw,26px) Georgia,serif;color:#ffdea6}
 #sun-gate small{font:600 11px monospace;letter-spacing:.14em;color:#bae6de}
 #sun-gate .sunexit{position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));z-index:4;font-size:17px}
 #sun-gate .sunfoot{position:absolute;inset:auto 0 0;display:flex;align-items:end;justify-content:space-between;padding:18px max(4vw,env(safe-area-inset-right)) calc(10px + env(safe-area-inset-bottom)) max(4vw,env(safe-area-inset-left));background:linear-gradient(transparent,#05131ced);pointer-events:none}
 #sun-gate .sunfoot button{pointer-events:auto;font-size:clamp(11px,1.3vw,14px);padding:14px 10px;min-height:53px}
 #sun-gate .sunfoot>div:last-child{display:flex;align-items:stretch;gap:5px;min-width:0}
 #sun-gate .sunfoot button[data-key=KeyK]{min-width:0;overflow-wrap:anywhere;text-wrap:balance}
 #sun-gate .sunfoot button[data-key=KeyJ]{width:6.4em;min-width:6.4em;padding:7px 4px;letter-spacing:0;white-space:nowrap}
 #sun-gate .suncut{display:block;font:600 10px/1.26 monospace;letter-spacing:0;color:#b9ebe2;margin-top:3px}
 #sun-gate .suncut:not([hidden])+em,#sun-gate[data-duel] .suncut{display:none}
 #sun-gate .sunfoot em{display:block;font:10px monospace;color:#c4c5c6;margin-top:3px}
 #sun-gate .sunstick{border:1px solid #b0ddd890;border-radius:50%;width:84px;height:84px;position:relative;background:#13292e96;pointer-events:auto;display:grid;place-items:center}
 #sun-gate .sunstick span{border-radius:50%;width:37px;height:37px;background:#ffeac691;position:absolute}
 #sun-gate .sunline{margin:0 auto 6px;width:clamp(90px,18vw,220px);height:6px;background:#140e0b}
 #sun-gate .sunline i,#sun-gate .sunmark i{display:block;height:100%;background:#79edcc;transform-origin:left}
 #sun-gate .sunmark{position:absolute;left:0;top:0;will-change:transform;pointer-events:none;width:52px;margin-left:-26px;height:4px;background:#250e0c}
 #sun-gate .sunmark i{background:#ff985b}
 #sun-gate .sunmark[data-mask] i{background:currentColor}
 #sun-gate .sunmark span{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);white-space:nowrap;font:700 11px/12px var(--sans,system-ui);text-shadow:0 1px 3px #000,0 0 5px #000}
 #sun-gate .sunpanel{position:absolute;inset:0;display:grid;place-content:center;background:#031318a8;gap:12px;z-index:3;padding:10vw}
 #sun-gate .sunclock{position:absolute;top:calc(86px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:46px;height:46px;border-radius:50%;background:conic-gradient(#ffdfa3 var(--left),#28150de6 0);box-shadow:0 0 25px #ffae4859;pointer-events:none}
 #sun-gate .sunclock::after{content:"◆";display:grid;place-items:center;position:absolute;inset:4px;border-radius:50%;background:#10201e;color:#ffe1a4}
 #sun-gate [hidden]{display:none}
 #sun-gate .sunpanel b{font-size:clamp(26px,5vw,54px)}
 #sun-gate .sunpanel p{max-width:460px;margin:0 auto 12px;text-wrap:balance}
 #sun-gate .sunpanel button{justify-self:center;min-width:170px}
 @media(orientation:landscape) and (max-height:520px){#sun-gate .sunfoot{background:linear-gradient(transparent 75%,#05131c80)}}
 @media(max-width:540px){#sun-gate .sunfoot button{padding:10px 7px}#sun-gate .sunstick{width:74px;height:74px}}
 #sun-gate .sunpanel{overflow-y:auto;align-content:safe center;padding:1rem}
 #sun-gate button[data-star]{min-width:0;padding:10px}
 #sun-gate button[data-star][aria-pressed=true]{background:#684825}
 #sun-gate .sunfriend{position:absolute;right:max(4vw,env(safe-area-inset-right));bottom:calc(76px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:7px;min-height:44px;padding:6px 10px;color:var(--pet);border-color:var(--pet);background:#071318ef;overflow:hidden}
 #sun-gate .sunfriend i{position:absolute;bottom:0;left:0;right:0;height:3px;transform-origin:left;background:var(--pet)}
 #sun-gate .sunfriend strong{font:600 14px Georgia,serif}
 #sun-gate .sunfriend em{color:#fff;font:11px monospace}
 #sun-gate .sunfriend[aria-disabled=false]{box-shadow:0 0 12px color-mix(in srgb,var(--pet) 35%,transparent)}
 #sun-gate .sunfriend[aria-disabled=false]:active{background:#374446}
 @media(max-width:385px){#sun-gate .sunfoot{padding-inline:6px}#sun-gate .sunfoot button{padding-inline:4px;letter-spacing:0}#sun-gate .sunline{width:76px}}
 @media(pointer:coarse){
   #sun-gate .sunfoot em{display:none}
   #sun-gate .sunfoot button{min-width:54px;border-radius:12px;background:linear-gradient(#193539f5,#08151bf5);border-color:#d6b571;box-shadow:inset 0 0 0 3px #0e2225,inset 0 0 0 4px #bde8cf38}
   #sun-gate .sunfoot button:active{background:#804027;transform:scale(.97)}
   #sun-gate .sunfoot button[data-key=KeyK]{font-size:11px;letter-spacing:0;padding:5px}
   #sun-gate .sunfoot{gap:7px}
   #sun-gate .sunline{border-radius:4px;overflow:hidden;box-shadow:0 0 0 1px #b9b38677}
   #sun-gate .sunstick{margin:auto;box-shadow:inset 0 0 0 4px #07141788,inset 0 0 0 5px #a0dad531}
   #sun-gate .sunstick span{background:radial-gradient(circle,#67c7b9 8%,#234648 16%,#113339 58%,#967a43 64%,#312414 70%);border:1px solid #e6ca8c}
 }
 /* Leave only the two actual moves on either side of the timing ring. */
 #sun-gate[data-duel] .sunfoot{justify-content:center;padding:18px 0 calc(16px + env(safe-area-inset-bottom))}
 #sun-gate[data-duel] .sunfoot>div:first-child,#sun-gate[data-duel] button[data-key=Space],#sun-gate[data-duel] .sunfriend,
 #sun-gate[data-duel] .sunhead :is(small,br){display:none}
 #sun-gate[data-duel] .sunfoot>div:last-child{gap:68px}
 #sun-gate[data-duel] .sunfoot button[data-key]{width:min(30vw,130px);height:60px;font-size:14px;letter-spacing:.04em}
 #sun-gate[data-duel] .sunfoot button[data-key=KeyK]{border-color:#86dfe7;color:#b1eefc}
 #sun-gate[data-duel=hold] .sunfoot button{opacity:.52}
 #sun-gate[data-mark=shot] [data-key=KeyJ],#sun-gate[data-mark=blade] [data-key=KeyK]{visibility:hidden}
 #sun-gate[data-mark=shot] [data-key=KeyK],#sun-gate[data-mark=blade] [data-key=KeyJ]{box-shadow:0 0 16px #f4c3738a,inset 0 0 0 2px #ffc47d}
 #sun-gate[data-duel] .sunfoot button em{display:none}
 #sun-gate[data-duel] .sunclock{top:auto;bottom:calc(23px + env(safe-area-inset-bottom));z-index:1}
 #sun-gate[data-duel] .sunhead div{font:600 14px/1.35 system-ui;color:#faf3e6;font-variant-numeric:tabular-nums}
  #sun-gate .star-dial{height:min(32vh,215px)}
    @media(orientation:landscape) and (max-height:520px) and (min-width:500px){
      #sun-gate .sunpanel:has(.star-dial){grid-template-columns:1fr 1fr;gap:8px;
        padding-inline:max(12px,env(safe-area-inset-left)) max(12px,env(safe-area-inset-right))}
      #sun-gate .sunpanel>div:has(.star-dial){grid-area:1/2/5/3}
      #sun-gate .star-dial{height:min(62vh,230px)}
    }
</style>
 <button class="sunexit" aria-label="Return to menu">×</button>
 <div class="sunhead"><small></small><small class="sunrate"></small><br><b></b><div></div><small class="sunsupply" role="status" hidden></small></div>
 <div class="sunclock" hidden></div>
 <button hidden class="sunfriend" data-key="KeyX"><strong></strong><em></em><i></i></button>
 <div class="sunfoot"><div><div class="sunline"><i></i></div><div class="sunstick"><span></span></div></div><div>
 <button data-key="Space">Dodge<em>SPACE</em></button>
 <button data-key="KeyK">Pistol<em>K</em></button>
 <button data-key="KeyJ">Blade<i class="suncut" hidden></i><em>J</em></button>
 </div></div>
 <div class="sunpanel"><small>MERIDIAN · GIZA</small><b>The Sun Gate</b><p>Opening the passage…</p><button hidden>Enter</button></div>`
  document.body.appendChild(dlg)
  dlg.showModal()
  const get = (q: string) => dlg.querySelector<HTMLElement>(q)!
  const panel = get('.sunpanel'),
    confirm = get('.sunpanel button'),
    tip = get('.sunpanel p')
  let closed = false,
    frame = 0
  const abort = new AbortController(),
    opts = { signal: abort.signal }
  const scene = new T.Scene()
  let clean = () => {}
  function close() {
    if (closed) return
    closed = true
    cancelAnimationFrame(frame)
    abort.abort()
    clean()
    dlg.close()
    dlg.remove()
    sound.music?.('red-thread')
  }
  get('.sunexit').onclick = close
  dlg.oncancel = (ev) => {
    ev.preventDefault()
    close()
  }
  try {
    const [stage, cult, priest, king, warden, bast, companionSkin] = await Promise.all([
      sunStage(scene),
      loadSun('cult'),
      loadSun('priest'),
      loadSun('king'),
      loadSun('warden'),
      loadSun('bast'),
      gear.pet && petSkin(gear.pet.species).catch(() => undefined),
    ])
    const library: Partial<Record<SunModel, Awaited<ReturnType<typeof loadSun>>>> = { cult, priest, king, warden, bast }
    if (closed) {
      dispose(scene)
      Object.values(library).forEach((g) => dispose(g.scene))
      return
    }
    const phone = adaptive16 ? new Phone16() : undefined
    // At 1.8–2× a multisampled second context is expensive on a phone.
    const renderer = new T.WebGLRenderer({ antialias: !phone, alpha: false })
    rememberUnpacking(renderer.getContext() as WebGL2RenderingContext)
    dlg.appendChild(renderer.domElement)
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 95)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let halfW = 0,
      halfH = 0
    function resize() {
      const w = dlg.clientWidth,
        h = dlg.clientHeight
      if (!w || !h) return
      const ratio = phone?.ratio(w, h, window.devicePixelRatio) ??
        Math.min(1.6, window.devicePixelRatio, Math.sqrt(1500000 / (w * h)))
      if (w === halfW * 2 && h === halfH * 2 && ratio === renderer.getPixelRatio()) return
      halfW = w / 2
      halfH = h / 2
      phone?.suspend()
      renderer.setDrawingBufferSize(w, h, ratio)
      renderer.shadowMap.needsUpdate = true
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize, opts)
    const debris = new SunImpact()
    const spray = new SunSpray()
    scene.add(debris.root, spray.mesh)
    const hero = new LivRig(),
      sword = new T.Group(),
      trail = new BladeTrail()
    const blade = new SunBlade(gear)
    const stroke: CombatEvent[] = []
    const cutLabel = get('.suncut')
    let shownCut = 0
    function showCut(step: number) {
      if (step === shownCut) return
      shownCut = step
      cutLabel.hidden = !step
      bladeKey.firstChild!.textContent = step ? swordBeats[step - 1].short : 'Blade'
      if (step) cutLabel.textContent = step + '/' + blade.length
    }
    let rack = new SunRack(gear)
    const inventory = game?.state.inventory
    if (game) hero.dress(outfit(game.state.inventory), game.state.clinic.ranks)
    const equipped = inventory && carried(inventory)
    // Giza renders in a separate WebGL context. Never dispose the armory's reflection map here.
    const localMetals = new Map<T.Material, T.Material>()
    function localMaterial(original: T.Material) {
      let material = localMetals.get(original)
      if (!material) {
        material = original.clone()
        if (material instanceof T.MeshStandardMaterial) material.envMap = null
        localMetals.set(original, material)
      }
      return material
    }
    const models = rack.slots.map(({ gun: id, dual, twin }) => {
      const profile = id === 'sun' || id === 'storm' ? undefined : gunProfiles[id]
      const gun =
        id === 'sun' || id === 'storm'
          ? buildRelics(hero.right)[id]
          : buildGun(id, profile!.length, profile!.width).model
      const item = inventory?.items.find((i) => equipped?.has(i.id) && weapons[i.kind] === id)
      if (item) {
        addSockets(gun, id, profile?.length ?? (id === 'sun' ? 0.42 : 0.97), gun.getObjectByName('magazine'))
        fit(gun, item, inventory?.items.find((i) => i.id === item.runeId)?.kind, inventory?.items)
      }
      gun.traverse((node) => {
        if (node instanceof T.Mesh)
          node.material = Array.isArray(node.material) ? node.material.map(localMaterial) : localMaterial(node.material)
      })
      const reach = (profile?.length ?? 0.24) + (item?.mods.muzzle ? 0.216 : 0)
      gun.visible = false
      hero.right.add(gun)
      const off = dual || twin ? gun.clone() : undefined
      if (off) hero.left.add(off)
      const name =
        (dual || twin ? '2× ' : '') +
        (id === 'machineGun' ? 'MG' : id === 'smg' ? 'SMG' : id[0].toUpperCase() + id.slice(1))
      return { gun, profile, reach, off, name }
    })
    let kit = rack.active,
      firearm = kit.gun
    let { gun, profile, reach, off, name: gunName } = models[0]
    // The Gate uses instant contact. Recover and re-nock during the same
    // cooldown instead of delaying the hit or drawing a second loaded shaft.
    function bowGrip(age: number, draw: number, loaded: boolean) {
      if (!gun.visible || (firearm !== 'longbow' && firearm !== 'crossbow')) return
      const string = gun.getObjectByName('action')!
      const arrow = gun.getObjectByName('magazine')!
      const bow = firearm === 'longbow'
      string.scale.z = .08 + .92 * draw
      string.position.z = (bow ? -.105 : .47) * (1 - string.scale.z)
      arrow.position.z = (bow ? .42 : .5) * (1 - string.scale.z)
      arrow.visible = loaded
      return { nock: .105 + .42 * string.scale.z, releaseAge: age }
    }
    function syncWeapon() {
      if (kit === rack.active) return
      gun.visible = false
      if (off) off.visible = false
      kit = rack.active
      firearm = kit.gun
      ;({ gun, profile, reach, off, name: gunName } = models[rack.slot])
    }
    get('[data-key="KeyK"]').firstChild!.textContent = gunName
    sword.rotation.x = Math.PI / 2
    sword.add(redKnot())
    hero.right.add(sword)
    scene.add(hero.root, trail.mesh)
    const player = hero.root.position,
      foot = circle(0.61, 0x88ffec),
      gate = circle(1.38, 0x77ffeb)
    let walk: SunWalk | undefined
    let approach = 0
    const surveyView = new SurveyView()
    scene.add(foot, gate, surveyView)
    gate.position.set(0, 0.045, -8.1)
    const focus = new V(),
      temp = new V(),
      stick = new V(),
      motion = new V(),
      thrust = new V()
    const responses = new Responses()
    const keys = new Set<string>(),
      foes: Foe[] = []
    const pad = get('.sunstick')
    const dragPad = (ev: PointerEvent) => {
      const r = pad.getBoundingClientRect()
      stick.set((ev.clientX - r.left - r.width / 2) / 32, 0, (ev.clientY - r.top - r.height / 2) / 32).clampLength(0, 1)
      get('.sunstick span').style.transform = 'translate(' + stick.x * 24 + 'px,' + stick.z * 24 + 'px)'
    }
    pad.onpointerdown = (e) => {
      pad.setPointerCapture(e.pointerId)
      dragPad(e)
    }
    pad.onpointermove = (e) => {
      if (pad.hasPointerCapture(e.pointerId)) dragPad(e)
    }
    pad.onlostpointercapture = () => {
      stick.set(0, 0, 0)
      get('.sunstick span').style.transform = ''
    }
    for (const el of dlg.querySelectorAll<HTMLButtonElement>('[data-key]')) {
      el.onpointerdown = (e) => {
        el.setPointerCapture(e.pointerId)
        keys.add(el.dataset.key!)
        duel?.sequence.press(el.dataset.key!)
      }
      el.onlostpointercapture = () => keys.delete(el.dataset.key!)
    }
    for (const kind of ['keydown', 'keyup'] as const)
      window.addEventListener(
        kind,
        (e) => {
          if (e.code === 'Escape') {
            e.preventDefault()
            e.stopImmediatePropagation()
            close()
            return
          }
          if (!panel.hidden) return
          e.preventDefault()
          e.stopImmediatePropagation()
          if (kind === 'keydown') {
            keys.add(e.code)
            if (!e.repeat) duel?.sequence.press(e.code)
          } else keys.delete(e.code)
        },
        { ...opts, capture: true },
      )
    window.addEventListener('blur', () => {
      keys.clear()
      duel?.sequence.blur()
    }, opts)
    let hp = 100,
      chapter = 0,
      t = 0,
      gait = 0,
      leftYaw: number | undefined,
      shot = 0,
      dash = 0,
      wait = 0,
      iframes = 0,
      clear = false,
      rumble = 0
    type Duel = {
      foe: Foe
      lens: SunFinishCamera
      sequence: SunExecution
      origin: T.Vector3
      axis: T.Vector3
      eye: T.Vector3
      hit: boolean
    }
    let duel: Duel | undefined,
      seed = 0
    const clock = get('.sunclock'),
      head = get('.sunhead div'),
      bladeKey = get('[data-key="KeyJ"]'),
      gunKey = get('[data-key="KeyK"]')
    const touchFinish = matchMedia('(pointer:coarse)')
    function endDuel() {
      duel = undefined
      delete dlg.dataset.duel
      delete dlg.dataset.mark
      clock.hidden = true
      head.textContent = orders[chapter]
      bladeKey.firstChild!.textContent = 'Blade'
      gunKey.firstChild!.textContent = gunName
      get('.sunfoot').style.opacity = ''
      get('.sunhead').style.opacity = ''
      foot.visible = true
      iframes = 1.1
      player.y = 0
      shot = dash = 0
      blade.reset()
      showCut(0)
      velocity.setScalar(0)
    }
    let still = 0
    const velocity = new V()
    let finished = false,
      enraged = false
    const sparks = new SunSparks()
    const flight = new SunFlight()
    scene.add(sparks.root, flight.mesh)
    const elements = { physical: 0xffcc79, fire: 0xff6419, ice: 0x9fe5ff, electric: 0x91ffee, poison: 0xafeb41 }
    const muzzleAt = new V(),
      ray = new V(),
      endPoint = new V()
    const marks = new SunWarnings()
    scene.add(marks.mesh)
    const falls: { mark: SunMark; rock: T.Mesh; life: number }[] = []
    const boulder = new T.DodecahedronGeometry(0.61),
      rockMat = new T.MeshStandardMaterial({ color: 0x735b42, flatShading: true })
    const callButton = get('.sunfriend'),
      callLabel = get('.sunfriend strong'),
      callStatus = get('.sunfriend em'),
      callFill = get('.sunfriend i')
    const petView = companionSkin ? new PetsView() : undefined
    const startPoint = new V(),
      bend = new V(),
      finishPoint = new V()
    let lastPercent = -1
    const pack =
      gear.pet && companionSkin
        ? new SunPack(gear.pet, foes, {
            hit(index, damage, element, angle) {
              impact(foes[index], false, 1, false, false, { damage, element, angle })
            },
            stop(index, seconds) {
              const e = foes[index]
              if (e.dead || duel || e.stun >= seconds) return
              e.zone.visible = e.beam.visible = false
              e.wind = e.spin = 0
              e.stun = seconds
              e.actor.play('Hit', seconds, 0.08)
            },
            flash(x, z, height, toX, toZ) {
              startPoint.set(x, height, z)
              finishPoint.set(toX, 1.04, toZ)
              bend.lerpVectors(startPoint, finishPoint, 0.56)
              bend.x += 0.22 * Math.cos(t * 38)
              bend.z += 0.33
              sparks.trace(startPoint, bend, 0.65, 0x68ebff)
              sparks.trace(bend, finishPoint, 0.52, 0xc2ffff)
            },
            tell(cue, dx, dy) {
              const pet = pack!.pet,
                kind = PETS[pet.species]
              sound.companion({ source: cue, element: kind.element })
              if (cue === 'call') sound.sunCue('electric')
              if (cue !== 'guard' && cue !== 'breath' && cue !== 'blink') return
              for (let i = 0; i < 24; i++) {
                const a = (i * Math.PI) / 12
                const spark = sparks.emit(cue === 'guard' ? 0xffd686 : 0x9fe5ff, 0.37 + (i % 3) * 0.06)
                spark.position.set(pet.x, pet.z + 0.58, pet.y)
                if (cue === 'breath') {
                  const q = (i - 11.5) * 0.064
                  spark.velocity.set((dx + dy * q) * 6, 2 + (i % 3) * 0.45, (dy - dx * q) * 6)
                } else spark.velocity.set(Math.cos(a) * 2, 2 + (i % 5), Math.sin(a) * 2)
              }
            },
            sign(id, x, z, r, beat) {
              const color = parseInt(FEATS[id].tint.slice(1), 16)
              const radius = id === 'howl' ? (r * (5.5 + beat * 2)) / 9.5 : r
              const rise = id === 'deepwater' && beat === 2
              for (let i = 0; i < 40; i++) {
                const a = (i * Math.PI) / 20
                const spark = sparks.emit(color, rise ? 0.54 : 0.32)
                spark.position.set(x + Math.sin(a) * radius, 0.11, z + Math.cos(a) * radius)
                spark.velocity.set(Math.sin(a) * 0.35, rise ? 4 + (i % 4) : 1.75, Math.cos(a) * 0.35)
              }
            },
          })
        : undefined
    if (petView && pack) {
      scene.add(petView.root)
      const kind = PETS[pack.pet.species]
      callLabel.textContent = FEATS[pack.skill].name
      callButton.style.setProperty('--pet', kind.tint)
      callButton.setAttribute('aria-label', 'Call ' + kind.name + ' · X or D-pad left/right')
    }
    function petStatus() {
      if (!pack || !petView) return
      petView.root.visible = !duel
      const hide = !!duel || !!walk || !!echo || clear || pack.calm
      if (callButton.hidden !== hide) callButton.hidden = hide
      if (callButton.hidden) return
      const pct = pack.call.id ? -2 : Math.floor(pack.charge * 100)
      if (lastPercent === pct) return
      lastPercent = pct
      callStatus.textContent = pct < 0 ? 'ACTIVE' : pct === 100 ? 'X · READY' : pct + '%'
      callFill.style.transform = 'scaleX(' + Math.max(0, pct) / 100 + ')'
      callButton.setAttribute('aria-disabled', String(pct !== 100))
    }
    const script = new KeeperArt()
    scene.add(script.root)
    let rite: Keeper | undefined,
      arenaZoom = 1
    function endRite() {
      if (!rite) return
      rite = undefined
      script.root.visible = ghost.root.visible = false
      veil.add(ghost.root)
    }
    function sweep() {
      endRite()
      for (const e of foes) {
        e.actor.dispose()
        e.marker.remove()
        scene.remove(e.beam)
        dispose(e.beam)
      }
      sparks.clear()
      flight.clear()
      for (const p of falls) scene.remove(p.rock)
      debris.clear()
      spray.clear()
      foes.length = falls.length = 0
    }
    const waiting = new Map<SunEnemy, SunBody>()
    let hall = sunWaves[1]
    // Wait until the route is chosen to fetch its guards. The causeway
    // battle normally hides all loading. No new actors during the fight.
    const pending = new Map<SunModel, Promise<boolean>>()
    function warm(unit: SunEnemy) {
      const actor = new SunBody(library[bodyFor(unit)]!, unit)
      waiting.set(unit, actor)
      renderer.compile(actor.root, camera, scene)
      const mat = actor.materials[0]
      for (const map of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap]) if (map) renderer.initTexture(map)
    }
    function prepare(unit: SunEnemy): Promise<boolean> {
      const key = bodyFor(unit)
      if (library[key]) return Promise.resolve(true)
      const prior = pending.get(key)
      if (prior) return prior
      const load = loadSun(key).then(asset => {
        if (closed) {
          dispose(asset.scene)
          return false
        }
        library[key] = asset
        warm(unit)
        return true
      }).catch(() => {
        waiting.get(unit)?.dispose()
        waiting.delete(unit)
        const asset = library[key]
        if (asset) dispose(asset.scene)
        delete library[key]
        return false
      }).finally(() => pending.delete(key))
      pending.set(key, load)
      return load
    }
    function enterHall() {
      if (hall.every(unit => library[bodyFor(unit)])) return start(1)
      keys.clear()
      panel.hidden = false
      get('.sunpanel b').textContent = chapters[1]
      tip.textContent = 'Opening the hall…'
      confirm.hidden = true
      Promise.all(hall.map(prepare)).then(results => {
        if (closed) return
        if (results.every(Boolean)) start(1)
        else show(chapters[1], 'The hall could not load. Your run is still here.', 'Retry', enterHall)
      })
    }
    const rate = showRate ? new Gauge() : undefined
    const readout = get('.sunrate')
    let casts = 0,
      sector = 0,
      played = 0
    const snapshot = (): GaugeScene => ({
      t: played,
      phase: sector,
      level: game?.state.hero.level ?? 1,
      foes: foes.reduce((n, f) => n + Number(!f.dead), 0),
      shots: falls.length,
      drops: 0,
      calls: renderer.info.render.calls,
      casts,
      sharp: Math.round(renderer.getPixelRatio() * 100) / 100,
    })
    if (rate)
      watchShadows(renderer, (ms, n) => {
        casts = n
        rate.shadows(ms)
      })
    clean = () => {
      if (rate) {
        rate.checkpoint(snapshot())
        saveReport(rate, 5, false)
        rate.gpu.reset(renderer.getContext() as WebGL2RenderingContext)
      }
      sweep()
      for (const actor of waiting.values()) actor.dispose()
      waiting.clear()
      ghost.dispose()
      hero.dispose()
      petView?.root.removeFromParent()
      petView?.dispose()
      debris.dispose()
      spray.mesh.dispose()
      sparks.dispose()
      flight.mesh.dispose()
      script.dispose()
      dispose(scene)
      Object.values(library).forEach((g) => dispose(g.scene))
      boulder.dispose()
      rockMat.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
    const healthLine = get('.sunline i'),
      supply = get('.sunsupply'),
      dodgeButton = get('[data-key="Space"]')
    const fogTints = [0x987053, 0x114846, 0x0b1329]
    let noticeUntil = 0
    // Keep the current expedition's transition log available for play tests.
    // Each entry captures the post-transfer counts, independent of later shots.
    const ammoLog: ReturnType<typeof ammoSnapshot>[] = []
    function ammoSnapshot(area: string, added: number) {
      return {
        area,
        added,
        active: rack.active.gun,
        slots: rack.slots.map(({ gun, ammo, reserve }) => ({ gun, ammo, reserve })),
      }
    }
    function logAmmo(area: string, added = 0) {
      const entry = ammoSnapshot(area, added)
      ammoLog.push(entry)
      dlg.dataset.ammoLog = JSON.stringify(ammoLog)
      if (showRate) console.debug('Giza', entry)
    }
    function remember(id: Finding) {
      try {
        if (game && !game.hasFinding(id) && !game.saveFinding(id)) throw Error()
        return true
      } catch {
        finished = true
        show('Save interrupted', 'Your survey is still here. Retry before leaving.', 'Retry', () => {
          if (remember(id)) {
            panel.hidden = true
            finished = false
          }
        })
        return false
      }
    }
    function start(n: number, place?: Crossing) {
      phone?.suspend()
      renderer.shadowMap.needsUpdate = true
      sweep()
      chapter = n
      approach = 0
      walk = place !== undefined ? new SunWalk(place, game?.hasFinding('nadir')) : undefined
      gunKey.hidden = !!walk
      surveyView.visible = gate.visible = false
      if (walk) surveyView.update(walk)
      noticeUntil = 0
      supply.hidden = true
      if (place === 0) {
        rack = new SunRack({ ...gear, prestige: game?.state.paths.prestige ?? gear.prestige })
        ammoLog.length = 0
        syncWeapon()
      }
      const added = !walk && n === 2 ? rack.supplyChamber() : 0
      logAmmo(walk ? crossings[walk.place] : chapters[n], added)
      if (added) {
        supply.textContent = 'Chamber supply · ' + gunName + ' +' + added
        supply.hidden = false
        noticeUntil = t + 3
        sound.reward()
      }
      for (const m of models) {
        m.gun.visible = false
        if (m.off) m.off.visible = false
      }
      sound.music?.(n === 2 ? 'sunken-gate' : 'buried-sun', n ? 'amb-cave' : 'amb-gobekli')
      clear = enraged = finished = false
      keys.clear()
      panel.hidden = true
      still = 0
      velocity.set(0, 0, 0)
      if (place === 0) hp = kit.health
      else if (n === 1 || place === 1) hp = Math.min(kit.health, hp + 28)
      dash = shot = wait = 0
      blade.reset()
      showCut(0)
      iframes = 0.5
      player.set(0, 0, 5.6)
      hero.root.rotation.y = Math.PI
      pack?.enter(player, place === 0)
      petStatus()
      focus.set(0, 0, 1)
      if (!walk && n === 2) {
        rite = new Keeper()
        scene.add(ghost.root)
        ghost.root.visible = false
        focus.z = -1.44
        arenaZoom = 1.77
      }
      get('.sunhead small').textContent =
        n === 3
          ? 'GIZA   /   HIDDEN VAULT'
          : 'GIZA   /   0' + (place === undefined ? [2, 3, 6][n] : [1, 4, 5][place]) + '   OF   06'
      if (walk) {
        get('.sunhead b').textContent = crossings[walk.place]
        head.textContent = walk.guide
        return
      }
      get('.sunhead b').textContent = chapters[n]
      get('.sunhead div').textContent = orders[n]
      const wave = n === 1 ? hall : sunWaves[n]
      wave.forEach((unit, i) => {
        const actor = waiting.get(unit) ?? new SunBody(library[bodyFor(unit)]!, unit)
        waiting.delete(unit)
        actor.root.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.65, 0, -5.7 + i * 1.25)
        actor.update(i * 0.19 + 0.016)
        const max = sunHealth[unit]
        const marker = document.createElement('div')
        marker.className = 'sunmark'
        const guard = guardFor(unit)
        if (guard) {
          marker.dataset.mask = guard.title
          marker.style.color = '#' + guard.tint.toString(16)
        } else if (unit === 'bast' || unit === 'falcon') {
          marker.dataset.mask = unit === 'bast' ? 'Emerald Claw' : 'Eye of the Sun'
          marker.style.color = unit === 'bast' ? '#83ffba' : '#ffc261'
        } else if (unit === 'jackal' || unit === 'oracle') {
          marker.dataset.mask = titles[unit]
          marker.style.color = unit === 'jackal' ? '#78ffed' : '#ffe378'
        }
        marker.innerHTML = '<i></i>'
        if (marker.dataset.mask) {
          const label = document.createElement('span')
          label.textContent = marker.dataset.mask
          marker.append(label)
        }
        dlg.appendChild(marker)
        const zone = new SunMark()
        const beam = new T.Mesh(
          new T.CylinderGeometry(0.026, 0.026, 1, 8),
          new T.MeshBasicMaterial({
            color: guard?.tint ?? (unit === 'falcon' ? 0xff972b : unit === 'oracle' ? 0xffbd36 : 0x91fff7),
            transparent: true,
            opacity: 0.87,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        )
        beam.visible = false
        scene.add(actor.root, beam)
        if (!i || unit === 'bast') sound.sunCry(unit, 'arrive')
        foes.push({
          actor,
          beam,
          hp: max,
          max,
          cool: 0.6 + i * 0.24,
          turn: i,
          wind: 0,
          spin: 0,
          sidestep: i % 2 ? 1 : -1,
          fired: false,
          stun: 0,
          zone,
          launchX: 0,
          launchZ: 0,
          marker,
          titleWidth: 0,
          dead: 0,
        })
      })
      // One batched read on room entry, no layout reads while fighting.
      for (const foe of foes) {
        const label = foe.marker.querySelector('span')
        if (label) foe.titleWidth = label.offsetWidth + 4
      }
    }
    function show(title: string, line: string, label: string, action: () => void) {
      keys.clear()
      panel.hidden = false
      get('.sunpanel b').textContent = title
      tip.textContent = line
      confirm.hidden = false
      confirm.textContent = label
      confirm.onclick = () => {
        sound.start?.()
        action()
      }
      confirm.focus()
    }
    let echo: EchoGuard | undefined
    const veil = new T.Group()
    veil.visible = false
    scene.add(veil)
    const ghost = new LivRig()
    const shade = new T.MeshBasicMaterial({
      color: 0x9fe5ff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    ghost.root.traverse((o) => {
      if (o instanceof T.Mesh) o.material = shade
    })
    veil.add(ghost.root)
    const receivers = [-4, 4].map((x) => {
      const ring = circle(1.25, 0xffcf78)
      ring.position.set(x, 0.09, -2)
      const shaft = new T.Mesh(
        new T.CylinderGeometry(0.52, 1.17, 5, 24, 1, true),
        new T.MeshBasicMaterial({
          color: 0xffe6a8,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      )
      shaft.position.set(x, 2.5, -2)
      shaft.renderOrder = 2
      veil.add(ring, shaft)
      return { ring, shaft }
    })
    function summon() {
      sweep()
      logAmmo('Echo guard')
      panel.hidden = true
      finished = false
      keys.clear()
      echo = new EchoGuard()
      pack?.enter(player)
      petStatus()
      veil.visible = true
      ghost.root.visible = false
      gate.visible = false
      get('.sunhead small').textContent = 'GIZA   /   HIDDEN VAULT'
      get('.sunhead b').textContent = 'Zero Chamber'
      head.textContent = 'Guide your echo into both beams · 1.2 s behind'
    }
    function starmap() {
      finished = true
      if (!game) return
      if (!game.vaultProgress(5)) game.archiveStep(1, 5)
      if (game.vaultProgress(5) >= 2) {
        summon()
        return
      }
      const lock = new StarLock()
      const board = document.createElement('div')
      confirm.before(board)
      function draw() {
        show(
          'The inner sky',
          lock.misses >= 2
            ? 'Pin A and B. Turn until C sits beneath the triangle.'
            : 'Turn the sky. Pin both fixed stars, then bring the wanderer to the north mark.' +
                (lock.misses ? ' The seal still holds.' : ''),
          'Lower the rune',
          () => {
            if (lock.check() && game!.archiveStep(2, 5)) {
              board.remove()
              sound.reward()
              summon()
            } else draw()
          },
        )
        board.innerHTML = stars(lock)
      }
      board.onclick = (e) => {
        const id = (e.target as HTMLElement).closest('button')?.dataset.star
        if (!id) return
        if (id === 'turn') lock.turn()
        else lock.press(Number(id))
        board.innerHTML = stars(lock)
      }
      draw()
    }
    function hurt(amount: number) {
      if (iframes > 0 || dash > 0 || finished) return
      if (pack?.guard()) {
        iframes = 0.64
        return
      }
      hp = Math.max(0, hp - amount)
      iframes = 0.64
      rumble = 0.24
      sound.sunCue('hit')
      if (!hp) {
        finished = true
        show(
          'Signal lost',
          'You fell in ' + (walk ? crossings[walk.place] : chapters[chapter]) + '. Leave the marked area before it flashes.',
          'Try again',
          () => start(0, 0),
        )
      }
    }
    const parts: Part[] = ['body', 'head', 'left', 'right', 'legL', 'legR']
    function impact(
      e: Foe,
      bullet: boolean,
      scale = 1,
      execute = false,
      left = false,
      companion?: { damage: number; element: ElementId; angle: number },
      conductor?: Foe,
      priorPasses = 0,
    ) {
      if ((duel && !execute) || e.dead) return
      const a = e.actor,
        pos = a.root.position,
        origin = conductor?.actor.root.position,
        dir = companion?.angle ?? Math.atan2(pos.x - (origin ?? player).x, pos.z - (origin ?? player).z)
      const step = bullet || companion || execute ? 0 : blade.step
      const angle = step ? dir - hero.root.rotation.y : 0
      const edge = swordSide(step) * Math.sin(angle)
      const heavy = !companion && !bullet && (execute || step === 3 || step === 5 || step === 7)
      const distance = player.distanceTo(origin ?? pos),
        boss = a.role === 'king',
        element = companion?.element ?? (bullet ? kit.element : kit.blade)
      const mat = elements[element]
      const damage = companion?.damage ?? kit.damage(bullet, step, distance, kit.precision, angle) * scale
      const weapon = companion ? 'pistol' : bullet ? firearm : 'katana'
      const hit = sunDamage(e, damage, boss, execute)
      if (!hit) return
      const { zone, part } = sunTarget(weapon, step, execute, edge)
      const height = boss ? (execute ? 3.16 : 1.98) :
        !step ? 1.15 : zone === 'leg' ? .38 : zone === 'head' ? 1.65 : step === 7 ? 1.37 : 1.15
      const contact: CombatEvent = {
        type:'hit', x:pos.x, y:pos.z, z:height, dx:Math.sin(dir), dy:Math.cos(dir), power:damage,
        weapon, element, source: companion ? 'pet' : conductor ? 'round-arc' : step === 3 ? 'launch' : weapon,
        round: bullet && !conductor ? kit.round : undefined, priorPasses,
        // A chained discharge never inherits the source gun's payload.
        openedPayload: bullet && !conductor ? sunPayload(firearm, distance) : undefined,
        pelletTravel: bullet && kit.spread && !conductor ? sunTravel(distance) : undefined,
        zone, trauma: hit.trauma, targetId: foes.indexOf(e),
        bladeStep:step || undefined, bladeCut:step === 3 ? 'rising' : step === 5 ? 'stab' : undefined,
        eccentricity:step ? -swordSide(step) * (.44 + .39 * Math.abs(edge)) : undefined,
      }
      responses.stamp(contact, !hit.hp)
      if (step) stroke.push(contact)
      else sound.sunHit(weapon, damage)
      e.hp = hit.hp
      if (hit.opensFinish || execute) {
        endRite()
        head.textContent = orders[chapter]
      }
      if (hit.opensFinish) {
        // Break the rain spell so suspended rocks cannot hit on camera return.
        for (const f of falls) scene.remove(f.rock)
        falls.length = 0
        const axis = player.clone().sub(pos).setY(0).normalize()
        if (!axis.lengthSq()) axis.z = 1
        duel = {
          foe: e,
          lens: new SunFinishCamera(),
          sequence: new SunExecution(),
          origin: player.clone(),
          axis,
          eye: camera.position.clone(),
          hit: false,
        }
        a.play('Hit', 1.8, 0.12)
        e.wind = e.stun = 0
        e.zone.visible = false
        e.marker.hidden = true
        foot.visible = false
        dlg.dataset.duel = 'hold'
        bladeKey.firstChild!.textContent = 'Sever'
        gunKey.firstChild!.textContent = 'Shatter'
        head.textContent = 'Release attack · choose your finish'
        sound.sunCry(a.unit, 'maim')
        sound.impact('stone')
      }
      const lethal = !e.hp
      const plan = lethal
        ? sunDeath(
            weapon,
            element,
            step,
            dir,
            a.root.rotation.y,
            boss,
            distance,
            ++seed,
            !!origin, edge, step ? contact.responseVariant : undefined,
          )
        : undefined
      e.demise = plan
      a.flash(part)
      if (blood > 0 && !origin && !plan?.frost) {
        if (execute || (lethal && !plan?.cuts.length && part !== 'body'))
          a.detach(part, scene, dir + (bullet ? 0.34 : -1.3))
        const sweep = step === 5 ? Math.PI : step ? -swordSide(step) * (step === 6 ? 1 : heavy ? .4 : .84) : 0
        if (execute && !plan?.char) spray.finish(pos, height, dir, bullet, blood)
        else if (!plan?.char) spray.emit(pos, step ? height : boss ? 2 : 1.31, dir + sweep, lethal ? 34 : 7)
      }
      e.spin = plan ? clamp(plan.spin, -3, 3) * .51 : step ?
        -swordSide(step) * (step === 5 ? .09 : step === 6 ? 1.05 : heavy ? .89 : .58) :
        (bullet ? .12 : heavy ? 1.32 : -.58) * (e.turn % 2 ? 1 : -1)
      a.react(plan ? clamp(plan.forward * 0.24, 0.24, 1.9) : bullet ? 0.31 : e.spin, dir, lethal, contact, part)
      if (lethal) {
        pack?.kill()
        e.dead = 0.001
        e.zone.visible = e.beam.visible = false
        e.marker.hidden = true
        const fall = a.collapse.begin(plan!, part, weapon, contact.round ?? 'standard', dir - a.root.rotation.y, seed, contact)
        a.play('Fall', fall, 0.12, contact)
        sound.sunCry(a.unit, 'death')
        if (a.role === 'priest') sound.sunCue('electric')
        sound.impact('fall')
      } else if (
        !duel &&
        !e.wind &&
        e.stun <= 0 &&
        (a.role !== 'king' || heavy) &&
        (!companion || companion.damage >= 11)
      ) {
        e.stun = guardFor(a.unit)?.stun ?? (a.unit === 'jackal' ? (bullet ? 0.24 : 0.35) : a.unit === 'oracle' ? 0.58
          : a.role === 'king' ? 0.67 : a.role === 'priest' ? 0.49 : bullet ? 0.29 : 0.4)
        a.play('Hit', e.stun + 0.14, 0.045, contact)
      } else if (!lethal) e.spin *= 0.3
      if (origin) {
        startPoint.copy(origin).y = 1.15
        finishPoint.copy(pos).y = boss ? 1.93 : 1.15
        bend.lerpVectors(startPoint, finishPoint, .56)
        bend.y += .16
        sparks.trace(startPoint, bend, .65, 0x67ffeb)
        sparks.trace(bend, finishPoint, .52, 0xc2ffff)
      } else if (bullet) {
        const p = muzzleAt
        const muzzle = left && off ? off : gun
        muzzle.localToWorld(p.set(0, 0.088, reach))
        const end = endPoint.copy(pos)
        end.y = a.role === 'king' ? (execute ? 3.16 : 1.93) : 1.15
        const count = kit.traces
        for (let i = 0; i < count; i++) {
          ray.copy(end)
          const radius = Math.min(0.57, distance * 0.06) * kit.width * kit.precision * Math.sqrt(i / count)
          const across = firearm === 'longbow'
            ? (i - 1) * Math.min(.95, distance * .15) * kit.width * kit.precision
            : Math.sin(i * 2.4) * radius
          ray.x += Math.cos(dir) * across
          ray.z -= Math.sin(dir) * across
          if (firearm !== 'longbow') ray.y += Math.cos(i * 2.4) * radius
          flight.trace(p, ray, firearm, count, mat)
        }
      }
      for (let i = 0; i < (lethal ? 22 : 7); i++) {
        const spark = sparks.emit(mat, 0.2 + 0.04 * (i % 6))
        spark.position.copy(pos)
        spark.position.y = height
        spark.velocity.set(Math.sin(i * 7) * 3, (element === 'fire' ? 5 : 1) + (i % 4), Math.cos(i * 7) * 3)
      }
      if (companion) return
      still = Math.max(still, heavy ? 0.058 : bullet ? 0.012 : 0.028)
      rumble = Math.max(rumble, heavy ? 0.16 : 0.06)
    }
    function rain() {
      for (const [x, z] of [
        [0, 0],
        [2.7, -1],
        [-2.7, -1],
        [0, 2.7],
      ]) {
        const mark = new SunMark(),
          rock = new T.Mesh(boulder, rockMat)
        mark.scale.setScalar(1.4)
        mark.arm(0xffad5c, 0, 0)
        mark.position.set(clamp(player.x + x, -7.5, 7.5), 0.05, clamp(player.z + z, -8, 8))
        rock.position.copy(mark.position)
        scene.add(rock)
        falls.push({ mark, rock, life: 1.46 })
      }
    }
    function particles(dt: number) {
      spray.update(dt)
      sparks.step(dt)
      flight.step(dt)
    }
    function fall(e: Foe, dt: number) {
      const a = e.actor,
        pos = a.root.position,
        prev = a.progress,
        d = e.demise!,
        boss = a.role === 'king'
      const age = e.dead
      e.dead += dt
      const frozen = d.frost > 0 && age < 0.39
      if (age <= 0.001) {
        for (const m of a.materials) {
          if (d.frost) m.color.setHex(0x71d6ff)
          else if (d.char) m.color.multiplyScalar(0.26)
          else if (d.venom) m.color.setHex(0x88af54)
        }
      }
      if (!boss && a.role !== 'priest') a.root.rotation.y += e.spin * dt * 4 * Math.exp(-4 * age)
      if (!boss && age > 3.1) pos.y = -Math.min(6, (age - 3.1) * 2)
      a.update(frozen ? dt * 0.09 : dt)
      if (d.shock && age < 0.91) {
        a.root.children[0].rotation.z += Math.sin(age * 71) * 0.035 * (1 - age)
        for (const m of a.materials) {
          m.emissive.setHex(0x72eaff)
          m.emissiveIntensity = Math.max(0, Math.sin(age * 41)) * 0.64
        }
      }
      if (d.char && age < 1.6) {
        for (const m of a.materials) {
          m.emissive.setHex(0xe83e06)
          m.emissiveIntensity = (1 - age / 1.6) * (0.25 + 0.16 * Math.sin(age * 22))
        }
      }
      if (blood > 0) {
        for (const cut of d.cuts)
          if (age <= cut.delay + 0.001 && e.dead > cut.delay + 0.001)
            a.detach(parts[cut.limb], scene, a.root.rotation.y + cut.limb * 2.4)
        const split = d.frost ? 0.39 : d.burstDelay + 0.001
        if ((d.frost || d.burst > 0.45) && age <= split && e.dead > split) {
          for (let i = 1; i < parts.length; i++) a.detach(parts[i], scene, i * 2.4)
          if (d.frost) {
            debris.land(pos, 1.2)
            sound.sunCue('frost')
          }
        }
      }
      if (boss && prev < 0.35 && a.progress >= 0.35) {
        debris.land(
          temp.set(pos.x + Math.sin(a.root.rotation.y) * 1.7, 0, pos.z + Math.cos(a.root.rotation.y) * 1.7),
          2.9,
          true,
        )
        rumble = 0.34
        sound.impact('stone')
      }
    }
    function finish(f: Duel, dt: number, blade: boolean, shotKey: boolean, gamepad: boolean) {
      const e = f.foe,
        a = e.actor,
        p = a.root.position
      const seq = f.sequence
      const phase = seq.phase
      seq.tick(dt, blade, shotKey)
      const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1)
      const zoom = smooth(seq.shotTime / (reduced.matches ? .28 : .68))
      const prompt = seq.prompt
      if (phase !== seq.phase) {
        const show = prompt ? '' : '0'
        get('.sunfoot').style.opacity = get('.sunhead').style.opacity = show
        if (seq.phase === 'close') sound.sunCue('dash')
        if (seq.phase === 'aim') {
          dlg.dataset.mark = seq.choice
          sound.impact('stone')
        }
        clock.hidden = true
      }
      const melee = seq.choice === 'blade'
      if (prompt) {
        const state = prompt.armed ? 'ready' : 'hold'
        if (dlg.dataset.duel !== state) dlg.dataset.duel = state
        if (clock.hidden === prompt.armed) clock.hidden = !prompt.armed
        if (prompt.armed) clock.style.setProperty('--left', (100 * prompt.left / finishSeconds).toFixed(1) + '%')
        const sever = gamepad ? 'A' : touchFinish.matches ? 'Tap' : 'J'
        const shatter = gamepad ? 'X' : touchFinish.matches ? 'Tap' : 'K'
        const controls = seq.choice
          ? melee ? sever + ' · Cut the crown' : shatter + ' · Fire at the seal'
          : shatter + ' · Shatter   /   ' + sever + ' · Sever'
        const line = (seq.choice ? '2/2  ' : '1/2  ') + (prompt.armed
          ? (prompt.retrying ? 'Retry · ' : '') + controls : 'Release attack')
        if (head.textContent !== line) head.textContent = line
      }
      const u = seq.elapsed
      const reach = melee ? 1.15 : 3.1
      const end = temp.copy(p).addScaledVector(f.axis, reach)
      end.x = clamp(end.x, -8, 8)
      end.z = clamp(end.z, -8.7, 8.7)
      if (!f.hit) {
        player.lerpVectors(f.origin, end, smooth(u / 0.74))
        const facing = Math.atan2(f.axis.x, f.axis.z) - a.root.rotation.y
        a.root.rotation.y += Math.atan2(Math.sin(facing), Math.cos(facing)) * (1 - Math.exp(-dt * 5))
      }
      const lift = melee ? Math.sin(Math.PI * clamp((u - 0.35) / 0.97, 0, 1)) : 0
      player.y = lift * (melee ? 1.92 : 0)
      hero.root.rotation.y = Math.atan2(-f.axis.x, -f.axis.z)
      if (off) off.visible = false
      gun.visible = seq.choice === 'shot'
      sword.visible = !gun.visible
      const contact = melee ? 0.87 : 0.78
      hero.pose({
        ...bowGrip(u < contact ? 1 : u - contact, u < contact ? smooth(u / .63) : 0, u < contact),
        time: t,
        weapon: gun.visible ? firearm : 'katana',
        profile: gun.visible ? profile : undefined,
        aimPitch: gun.visible
          ? Math.atan2(1.95, Math.max(1, p.distanceTo(player))) * smooth(u / 0.62) * (1 - smooth((u - 1.1) / 0.68))
          : 0,
        move: smooth(u / .1) * (1 - smooth((u - .59) / .14))
          * (1 - .84 * smooth((u - .22) / .09) * (1 - smooth((u - .35) / .12))),
        speed: 6,
        gait: gait + u * 19,
        bladeStep: 3,
        strike: melee && u > 0.68 ? clamp(1 - (u - 0.68) / 0.62, 0, 1) : 0,
        recoil: gun.visible && u > contact ? Math.exp(-(u - contact) * 9) : 0,
      })
      trail.update(hero.right, dt, melee && u > 0.72 && u < 1.12)
      if (!f.hit && u >= contact) {
        f.hit = true
        sound.sunCue(melee ? 'katana' : firearm)
        impact(e, !melee, 1, true)
        debris.land(p, 2.1, true)
        still = 0.083
      }
      if (f.hit) fall(e, dt * seq.speed * (u < 1.32 ? 0.58 : 1))
      else a.update(dt * (prompt ? .16 : .44))
      const back = smooth((u - 2.27) / 0.74)
      f.lens.frame(camera, halfH * 2, p, player, f.axis, u, melee, reduced.matches, seq)
      const returning = temp.set(player.x * 0.78, 0, player.z * 0.79 - 1.25)
      camera.position.lerpVectors(f.eye, f.lens.eye, zoom)
      camera.position.x += (returning.x - camera.position.x) * back
      camera.position.y += (10 - camera.position.y) * back
      camera.position.z += (returning.z + 8.9 - camera.position.z) * back
      camera.lookAt(motion.lerpVectors(focus, f.lens.target, zoom).lerp(returning, back))
      if (back >= 1) {
        focus.copy(returning)
        endDuel()
      }
    }
    let shownHealth = -1,
      shownDodge: boolean | undefined
    const live: Foe[] = []
    function conduct(from: Foe, multiplier: number) {
      if (!kit.jump || duel) return
      let nearest: Foe | undefined
      let best = JUMP_METRES * JUMP_METRES
      for (const foe of live) {
        if (foe === from || foe.dead) continue
        const squared = from.actor.root.position.distanceToSquared(foe.actor.root.position)
        if (squared <= best) {
          nearest = foe
          best = squared
        }
      }
      if (nearest) impact(nearest, true, multiplier * kit.jump, false, false, undefined, from)
      return nearest
    }
    const compare = (a: Foe, b: Foe) =>
      a.actor.root.position.distanceToSquared(player) - b.actor.root.position.distanceToSquared(player)
    function update(dt: number) {
      if (still > 0) {
        still = Math.max(0, still - dt)
        return
      }
      const worldDelta = dt * (duel?.sequence.speed ?? 1)
      t += worldDelta
      if (!supply.hidden && t >= noticeUntil) supply.hidden = true
      debris.update(worldDelta)
      const surveyDistance = walk ? clamp(.72 / camera.aspect, .92, 1.64) : 1
      stage(t, walk?.place ?? Math.min(2, chapter), surveyDistance)
      if (walk && scene.fog) {
        scene.fog.color.setHex(fogTints[walk.place])
      }
      particles(worldDelta)
      const pad = navigator.getGamepads?.().find((p) => p?.connected)
      const down = (...codes: string[]) =>
        +codes.some(
          (k) => keys.has(k) || !!pad?.buttons[k === 'KeyJ' ? 0 : k === 'KeyK' ? 2 : k === 'Space' ? 4 : -1]?.pressed,
        )
      if (duel) {
        finish(duel, dt, !!down('KeyJ', 'KeyF'), !!down('KeyK'), !!pad)
        return
      }
      motion.copy(stick)
      if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.18) motion.set(pad.axes[0], 0, pad.axes[1])
      motion.x += down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
      motion.z += down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
      motion.clampLength(0, 1)
      live.length = 0
      for (const foe of foes) if (foe.hp > 0) live.push(foe)
      live.sort(compare)
      const target = live[0]?.actor.root.position
      iframes = Math.max(0, iframes - dt)
      dash = Math.max(0, dash - dt)
      wait = Math.max(0, wait - dt)
      shot = Math.max(0, shot - dt)
      const attack = blade.busy
      if (!wait && down('Space', 'ShiftLeft')) {
        thrust.copy(motion)
        if (!thrust.lengthSq()) thrust.set(Math.sin(hero.root.rotation.y), 0, Math.cos(hero.root.rotation.y))
        thrust.normalize()
        dash = 0.22
        wait = 1.14
        sound.sunCue('dash')
      }
      velocity.lerp(motion, 1 - Math.exp(-dt * (motion.lengthSq() ? 22 : 33)))
      if (velocity.lengthSq() < 0.0001) velocity.setScalar(0)
      const pace = dash ? 15 : velocity.length() * (attack ? 2.5 : 5.2)
      player.addScaledVector(dash ? thrust : velocity, dash ? dt * 15 : dt * (attack ? 2.5 : 5.2))
      player.x = clamp(player.x, -7.62, 7.62)
      player.z = clamp(player.z, -8.55, 8.52)
      gait += dt * pace * 3.2
      let volley: ReturnType<SunRack['fire']>
      if (!shot) {
        rack.step(dt)
        syncWeapon()
      }
      const fire = !walk && !!down('KeyK')
      const pressed = !dash && !shot && rack.useBlade(!!down('KeyJ', 'KeyF'), fire)
      const contactFrame = blade.advance(dt, pressed)
      if (!dash && !blade.busy && !shot && !pressed && fire && (volley = rack.fire())) {
        shot = kit.period
        blade.holster()
        sound.sunCue(firearm)
      }
      showCut(blade.active && blade.age >= 0 && !shot ? blade.step : 0)
      const yaw = hero.root.rotation.y
      const goal =
        target && (shot || blade.busy || pressed || !pace)
          ? Math.atan2(target.x - player.x, target.z - player.z)
          : pace
            ? Math.atan2(velocity.x, velocity.z)
            : yaw
      const turn = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw))
      hero.root.rotation.y += turn * (1 - Math.exp(-dt * (shot ? 48 : blade.busy ? 28 : 17)))
      const sin = Math.sin(hero.root.rotation.y),
        cos = Math.cos(hero.root.rotation.y)
      const other =
        volley?.left && target && rack.prestige.split
          ? live.slice(1).find((e) => {
              const p = e.actor.root.position
              return (
                p.distanceTo(player) < 11.5 &&
                temp
                  .subVectors(p, player)
                  .normalize()
                  .dot(thrustFront.set(Math.sin(goal), 0, Math.cos(goal))) > 0.72
              )
            })
          : undefined
      if (volley) {
        const p = other?.actor.root.position
        const delta = p ? Math.atan2(p.x - player.x, p.z - player.z) - goal : -0.055
        leftYaw = volley.left ? Math.atan2(Math.sin(delta), Math.cos(delta)) : undefined
      }
      const loading = !!rack.reload && !blade.busy && !pressed
      gun.visible = shot > 0 || loading
      if (off) off.visible = gun.visible
      const label = rack.empty ? 'Empty · Blade' : gunName + ' ' + (rack.reload ? '↻' : kit.ammo + '/' + kit.reserve)
      if (gunKey.firstChild!.textContent !== label) gunKey.firstChild!.textContent = label
      sword.visible = !gun.visible
      hero.pose({
        time: t,
        move: Math.min(1, pace * 0.3),
        ...bowGrip(loading ? 1 : kit.period - shot,
          loading ? rack.reloadProgress : T.MathUtils.smoothstep(1 - shot / kit.period, .51, .93),
          !loading && kit.ammo > 0 && shot < kit.period * .52),
        speed: pace,
        turn: clamp(turn, -1, 1),
        forward: velocity.x * sin + velocity.z * cos,
        strafe: velocity.x * cos - velocity.z * sin,
        gait,
        dual: gun.visible && !!off,
        aimTurn: turn * Math.exp(-dt * 48),
        leftYaw: shot ? leftYaw : undefined,
        leftRecoil: leftYaw === undefined ? 0 : shot / kit.period,
        reload: loading ? rack.reloadProgress : 0,
        weapon: gun.visible ? firearm : 'katana',
        profile: gun.visible ? profile : undefined,
        dash: dash / 0.22,
        recoil: shot / kit.period,
        ...(!gun.visible && blade.pose()),
        hit: Math.max(0, iframes - 0.49) * 4,
      })
      if (off && gun.visible) {
        const progress = loading ? rack.reloadProgress : 0
        pairedSlide(
          gun.getObjectByName('action')!,
          gun.getObjectByName('magazine')!,
          firearm,
          progress,
          shot / kit.period,
        )
        pairedSlide(
          off.getObjectByName('action')!,
          off.getObjectByName('magazine')!,
          firearm,
          leftCycle(progress),
          leftYaw === undefined ? 0 : shot / kit.period,
        )
      }
      trail.update(hero.right, dt, !gun.visible && blade.trail)
      foot.position.copy(player)
      foot.position.y = 0.045
      foot.material.color.setHex(iframes > 0.35 ? 0xff5523 : wait ? 0x77a4b3 : 0x83ffdd)
      if (volley && target && target.distanceTo(player) < 11.5) {
        const ray = target.clone().sub(player).normalize()
        impact(live[0], true, volley.right)
        const linked = conduct(live[0], volley.right)
        if (volley.left && !duel) {
          const second = other ?? live[0]
          if (!second.dead) {
            rack.prestige.contact(false, foes.indexOf(live[0]), t)
            rack.prestige.contact(true, foes.indexOf(second), t)
            impact(second, true, volley.left, false, true)
            conduct(second, volley.left)
          }
          if (volley.arc) {
            const near = live.slice(1).find((e) => !e.dead && e.actor.root.position.distanceTo(target) <= 4)
            if (near) impact(near, true, volley.arc)
          }
        }
        if (firearm === 'rocket') debris.land(target, 2.2)
        let pierce = kit.rail && !kit.carry.length, passed = 0
        for (const other of live.slice(1)) {
          if (other === linked) continue
          const p = other.actor.root.position,
            d = player.distanceTo(p)
          const dot = ray.dot(temp.subVectors(p, player).normalize())
          if (passed < kit.carry.length && !other.dead && d < 13 && dot > 0.996) {
            const carry = kit.carry[passed++]
            impact(other, true, carry * volley.right, false, false, undefined, undefined, passed)
            continue
          }
          if (pierce && !other.dead && d < 13 && dot > 0.996) {
            impact(other, true, 0.55 * volley.right, false, false, undefined, undefined, 1)
            pierce = false
            continue
          }
          const strength = kit.secondary(d, dot, target.distanceTo(p))
          if (strength && d < 13) impact(other, true, strength)
        }
      }
      if (contactFrame) {
        const step = blade.step
        stroke.push({ type:'attack', weapon:'katana', source:'katana', element:kit.blade,
          x:player.x, y:player.z, z:1, zone:'core', dx:sin, dy:cos, power:swordBeats[step-1].weight,
          bladeStep:step, bladePeriod:blade.period/60, message:step === 3 ? 'rising' : step === 5 ? 'stab' : undefined })
        const thrust = step === 5
        for (const e of live) {
          const delta = temp.subVectors(e.actor.root.position, player)
          if (delta.length() < (e.actor.role === 'king' ? 3.26 : 2.63) + blade.reach + (thrust ? 1.37 : 0) &&
            delta.normalize().dot(thrustFront.set(sin, 0, cos)) > (thrust ? .68 : -.22))
            impact(e, false)
        }
        // One transient per sweep, even if several guards were hit.
        sound.play(stroke)
        stroke.length = 0
      }
      if (pack && !duel) {
        const pressed =
          keys.has('KeyX') || keys.has('Digit4') || !!pad?.buttons[14]?.pressed || !!pad?.buttons[15]?.pressed
        pack.step(dt, player, hero.root.rotation.y, pressed)
      }
      if (duel) {
        petStatus()
        return
      }
      for (const e of foes) {
        const a = e.actor,
          pos = a.root.position,
          boss = a.role === 'king',
          mage = a.role === 'priest',
          guard = guardFor(a.unit),
          cat = a.unit === 'bast', falcon = a.unit === 'falcon',
          jackal = a.unit === 'jackal',
          oracle = a.unit === 'oracle'
        if (e.dead) {
          fall(e, dt)
          continue
        }
        const lastX = pos.x,
          lastZ = pos.z
        const dist = player.distanceTo(pos),
          reach = guard?.reach ?? (boss ? 3.48 : cat ? 2.26 : falcon ? 7.1 : oracle ? 6.7 : mage ? 5.9 : jackal ? 2.68 : 1.74)
        if (boss && rite) {
          if (e.hp < e.max * 0.5) enraged = true
          const wasActive = rite.active,
            phase = rite.phase
          const result = rite.step(dt, e.hp / e.max, player, pos, contactFrame)
          if (rite.active && (!wasActive || phase !== rite.phase)) sound.sunCue('electric')
          if (result > 0) hurt(result)
          if (result < 0) {
            e.stun = 1.85
            e.spin = e.wind = 0
            e.zone.visible = false
            a.play('Hit', 1.85, 0.1)
            sound.impact('stone')
            rumble = 0.19
            for (let i = 0; i < 24; i++) {
              const spark = sparks.emit(i % 2 ? 0x9fe5ff : 0xffcc79, 0.51)
              spark.position.copy(pos)
              spark.position.y = 2.24
              spark.velocity.set(4 * Math.sin(i), i % 6, 4 * Math.cos(i))
            }
          }
          if (!rite.active && wasActive && result === 0 && e.hp < e.max * 0.5) {
            rain()
          }
          const hint = falls.length ? 'Vault collapse · Dodge falling stone' : rite.hint
          if (head.textContent !== hint) head.textContent = hint
          ghost.root.visible = rite.active && rite.phase === 1
          if (ghost.root.visible) {
            ghost.root.position.set(rite.mirror.x, 0, rite.mirror.z)
            ghost.root.rotation.y = rite.facing
            ghost.pose({ time: t, weapon: 'katana', speed: Math.min(5, rite.speed), gait: t * 13, forward: 1 })
          }
        }
        e.cool -= dt
        if (e.stun > 0) {
          e.stun -= dt
          a.root.rotation.y += e.spin * dt * 3
          if (e.stun <= 0) a.play('Walk')
        } else if (e.wind) {
          const u = a.progress
          const at = contact(a.unit, a.move)
          if ((jackal || cat || e.strike?.step) && a.move === 'Strike') {
            const step = jackalStep(u, at) * (e.strike?.step ?? (cat ? .48 : .64))
            pos.x = e.launchX + (e.zone.position.x - e.launchX) * step
            pos.z = e.launchZ + (e.zone.position.z - e.launchZ) * step
          }
          if (u >= at && !e.fired) {
            e.fired = true
            sound.sunCry(a.unit, 'strike')
            e.zone.visible = false
            rumble = boss ? 0.29 : 0.08
            const dx = player.x - e.zone.position.x, dz = player.z - e.zone.position.z
            const hit = e.strike
              ? guardContact(dx, dz, e.zone.rotation.y, e.strike, SUN_EYE)
              : sunContact(Math.hypot(dx, dz), e.zone.scale.x, !!e.zone.eye)
            if (hit) hurt(e.strike?.power ?? (boss ? 23 : mage ? 14 : 10))
            if (boss) {
              debris.land(e.zone.position, e.zone.scale.x, true)
              sound.impact('stone')
            } else if (mage) {
              sound.sunCue('electric')
              const count = guard ? 18 : 32
              e.zone.updateWorldMatrix(true, false)
              for (let i = 0; i < count; i++) {
                const spark = sparks.emit(guard?.tint ?? (falcon ? 0xff8920 : oracle ? 0xffbd36 : elements.electric), 0.36)
                const angle = 2 * Math.PI * i / count
                // Follow the same rotated ellipse as the warning, even at its tips.
                spark.position.set(Math.cos(angle), Math.sin(angle), 0).applyMatrix4(e.zone.matrixWorld)
                spark.velocity.y = 3.8 + (i % 6)
              }
            } else {
              sound.sunCue('katana')
              if (jackal || guard) {
                for (let i = 0; i < 12; i++) {
                  const angle = i * Math.PI / 6
                  const fleck = sparks.emit(guard?.tint ?? 0x71ffe4, 0.25)
                  fleck.position.copy(e.zone.position)
                  fleck.velocity.set(3 * Math.sin(angle), 1.7 + i % 3, 3 * Math.cos(angle))
                }
              }
            }
          }
          if (u >= 0.999) {
            e.wind = 0
            if (a.unit === 'ibis') e.sidestep *= -1
            e.cool = guard?.rest ?? (boss ? 0.52 : cat ? .74 : falcon ? 1.16 : jackal ? 0.94 : oracle ? 1.08 : 0.81)
            a.play('Walk')
          }
        } else {
          const toward = temp.subVectors(player, pos).normalize()
          const angle = Math.atan2(toward.x, toward.z) - a.root.rotation.y
          a.root.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * (boss ? 7 : 13)))
          if (dist < reach && e.cool <= 0) {
            // Follow a committed thrust with a return as soon as the target
            // is in range. A missed opening must not consume the return.
            const wide = guard && !mage
              ? e.strike === guard.strike && dist < guard.sweepReach
              : ++e.turn % 2 === 0 && (!jackal || dist < 1.82)
            const strike = e.strike = guard ? (wide ? guard.sweep : guard.strike) : undefined
            e.launchX = pos.x
            e.launchZ = pos.z
            e.wind = strike?.seconds ?? (cat ? (wide ? 1.18 : 1.09) : falcon ? (wide ? 2.11 : 1.78)
              : jackal ? (wide ? 1.23 : 1.05) : oracle ? (wide ? 2.19 : 1.72)
              : boss ? (enraged ? 1.52 : 1.93) : mage ? (wide ? 2.04 : 1.54) : wide ? 1.12 : 0.96)
            e.fired = false
            a.play(wide ? 'Sweep' : 'Strike', e.wind)
            const zone = e.zone
            const tint = guard?.tint ?? (cat ? 0x68ffac : falcon ? 0xffa232 : oracle ? 0xffc33f : jackal ? 0x56ffe1 : mage ? 0x62fff1 : boss ? 0xff9638 : 0xee8054)
            zone.arm(tint, strike?.eye || (oracle && wide) ? SUN_EYE : 0)
            zone.position.copy(pos)
            zone.rotation.set(-Math.PI / 2, Math.atan2(toward.x, toward.z) + (strike?.angle ?? 0) * e.sidestep, 0, 'YXZ')
            if (strike) {
              // Commit once. The caster cannot steer the mark as Liv dodges.
              if (mage) {
                zone.position.copy(player)
                if (a.unit === 'ibis') zone.position.addScaledVector(velocity, wide ? .21 : .52)
              } else if (a.unit === 'warden') zone.position.addScaledVector(toward, Math.min(dist, wide ? .88 : 1.31))
              else if (!wide) zone.position.copy(player)
              zone.scale.set(strike.width, strike.depth, 1)
            } else {
              if (mage) zone.position.copy(player)
              else if (!wide) zone.position.addScaledVector(toward, jackal || cat ? dist : Math.min(dist, reach * .63))
              const radius = cat ? (wide ? 1.68 : .86) : falcon ? (wide ? 2.22 : 1.12) : oracle ? (wide ? 2.8 : 1.32) : jackal ? (wide ? 1.86 : 0.94)
                : mage ? (wide ? 1.96 : 1.51) : wide ? reach : reach * 0.56
              zone.scale.setScalar(radius)
            }
            zone.position.y = .044
            if (mage) zone.aimFrom(pos)
          } else {
            const run = dist > (boss ? 7.2 : mage ? 7 : 5.8)
            if (a.move !== (run ? 'Run' : 'Walk')) a.play(run ? 'Run' : 'Walk')
            if (mage) {
              const sx = toward.z * e.sidestep,
                sz = -toward.x * e.sidestep
              const glide = guard?.flank ?? (oracle ? 0.96 : dist > reach ? 1.2 : 1.95)
              const stand = a.unit === 'scribe' ? 5.6 : a.unit === 'ibis' ? 3.8 : 4.45
              pos.addScaledVector(toward, dt * clamp((dist - stand) * 1.7, -(guard?.walk ?? 2.36), guard?.run ?? 3.21))
              pos.x += dt * sx * glide
              pos.z += dt * sz * glide
            } else if (dist > reach * 0.72)
              pos.addScaledVector(toward, dt * (guard ? (run ? guard.run : guard.walk) : boss ? (run ? 3.5 : 1.68) : cat ? (run ? 4.68 : 2.13) : jackal ? (run ? 4.51 : 2.14) : run ? 4.22 : 1.69))
            else if (dist < 0.9) pos.addScaledVector(toward, -dt * 2)
            for (const other of live)
              if (other !== e && other.hp) {
                const delta = temp.subVectors(pos, other.actor.root.position)
                if (delta.lengthSq() < (boss || other.actor.role === 'king' ? 2.4 : 1.25))
                  pos.addScaledVector(delta.normalize(), dt * 1.16)
              }
            pos.x = clamp(pos.x, -7.8, 7.8)
            pos.z = clamp(pos.z, -8.4, 8.6)
          }
        }
        a.update(dt, Math.hypot(pos.x - lastX, pos.z - lastZ) / dt)
        if (e.zone.visible) {
          // Sample the pose that will be drawn, not the previous simulation step.
          const at = contact(a.unit, a.move)
          e.zone.advance(a.progress / at, e.wind * at)
        }
        if (boss && rite) script.update(rite, pos, a.root.rotation.y, t)
        if (mage) {
          e.beam.visible = e.zone.visible
          if (e.beam.visible) {
            a.blade.localToWorld(staffTip.set(0, 1.25, 0))
            const target = temp.copy(e.zone.position)
            if (e.zone.eye) {
              e.zone.localToWorld(target.set(Math.cos(a.progress * 12) * .75, Math.sin(a.progress * 12) * .75, 0))
            } else if (a.unit === 'ibis' && e.strike) {
              const ink = clamp(a.progress / e.strike.at, 0, 1) * 1.64 - .82
              e.zone.localToWorld(target.set(a.move === 'Sweep' ? ink : 0, a.move === 'Strike' ? ink : 0, 0))
            }
            beamDir.subVectors(target, staffTip)
            const opacity = sunWarning(e.zone.phase)
            const width = 0.68 + opacity * .77
            e.beam.material.opacity = opacity * .74
            e.beam.scale.set(width, beamDir.length(), width)
            e.beam.position.lerpVectors(staffTip, target, 0.5)
            e.beam.quaternion.setFromUnitVectors(up, beamDir.normalize())
          }
        }
      }
      for (let i = falls.length - 1; i >= 0; i--) {
        const f = falls[i]
        f.life -= dt
        f.mark.advance(1 - f.life / 1.46, 1.46)
        f.rock.position.y = 7.8 * (1 - ((1.46 - f.life) / 1.46) ** 3)
        f.rock.rotation.x += dt * 4
        if (f.life <= 0) {
          debris.land(f.mark.position, 1.35)
          if (player.distanceTo(f.mark.position) < 1.4) hurt(16)
          scene.remove(f.rock)
          falls.splice(i, 1)
          rumble = 0.18
        }
      }
      if (
        !walk &&
        !live.length &&
        !clear &&
        !finished &&
        foes.every((e) => e.dead > (e.actor.role === 'king' ? 3.38 : e.actor.role === 'priest' ? 2.91 : 1.8))
      ) {
        let prize = ''
        if (chapter === 3) {
          finished = true
          try {
            if (!game?.archiveStep(3, 5)) throw Error()
          } catch {
            show('Save interrupted', 'The case is still sealed.', 'Retry', () => {
              finished = false
              panel.hidden = true
            })
            return
          }
          clear = true
          sound.reward()
          show(
            'Twin Fire',
            'Liv recognises her own handwriting on the case. “One for each hand. Leave the other way home open.” ' +
              vaultEffects[4] +
              ' Sun Seal earned. Finish a side trail to choose a Legendary stone.',
            'Return to Meridian',
            close,
          )
          return
        }
        if (chapter === 1 || chapter === 2) {
          try {
            const friend = game?.state.pets.find((p) => p.assignment === 'expedition')
            const xp = friend ? sealPetXp(chapter, friend) : 0
            const paid = claim?.(chapter)
            if (chapter === 2 && game?.vaultProgress(5) === 3) {
              prize = game.kindleSun()
                ? 'Sun Seal earned · Your next full side trail gives a Legendary stone'
                : 'Sun Seal full · Collect your Legendary stone on a side trail'
            }
            if (paid) {
              const bonus =
                friend && xp ? ' · ' + (friend.nickname || PETS[friend.species].name) + ' +' + xp + ' XP' : ''
              prize =
                (chapter === 1 ? 'Sealed chest + key' : 'Sealed chest + key + 1 token') +
                bonus +
                (prize ? ' · ' + prize : '')
            }
          } catch {
            finished = true
            show('Save interrupted', 'The seal is intact. Retry to save your reward.', 'Retry', () => {
              finished = false
              panel.hidden = true
            })
            return
          }
        }
        clear = true
        sound.reward()
        if (chapter === 2) {
          finished = true
          show(
            'The sun falls',
            (prize ? prize + ' · Saved at the hearth. ' : '') +
              (game?.hasFinding('nadir')
                ? 'Nadir unfolds his map at home. In the margin he draws an eighteenth chair. '
                : 'A paper bird waits in the rain above. ') +
              'The last voice in the vault is Liv’s own. It gives the coordinates of the capsule that sent her here.' +
              (game?.atlasOpen && !game.state.epilogue ? ' Sera is waiting at Missions → Camp atlas.' : ''),
            'Return to Meridian',
            close,
          )
          if (game && game.vaultProgress(5) < 3 && game.state.completedRuns.includes('giza-seal-2')) {
            const follow = document.createElement('button')
            follow.textContent = 'Trace the coordinates'
            panel.append(follow)
            follow.onclick = () => {
              follow.remove()
              panel.hidden = true
              finished = false
              head.textContent = 'Reach the coordinates at the north seal'
            }
          }
        } else head.textContent = (prize ? prize + ' · ' : '') + '▲ Reach the stairs · recover up to 28 health'
      }
      if (echo) {
        const x = echo.x,
          z = echo.z
        echo.step(dt, player.x, player.z)
        const speed = Math.hypot(x - echo.x, z - echo.z) / dt
        ghost.root.visible = echo.age > 1.2
        ghost.root.position.set(echo.x, 0, echo.z)
        if (speed > 0.05) ghost.root.rotation.y = Math.atan2(echo.x - x, echo.z - z)
        ghost.pose({ time: t, weapon: 'katana', speed: Math.min(5, speed), gait: t * 13, forward: 1 })
        receivers.forEach(({ ring, shaft }, i) => {
          ring.material.color.setHex(echo!.caught[i] ? 0x74ffce : 0xffcf78)
          if (shaft.visible && echo!.caught[i]) {
            sound.reward()
            head.textContent = 'One beam sealed · Follow the light ' + (i ? 'west ←' : 'east →')
          }
          shaft.visible = !echo!.caught[i]
          shaft.material.opacity = 0.22 + Math.sin(4 * t + i) * 0.06
        })
        if (echo.open) {
          veil.visible = false
          echo = undefined
          sound.reward()
          start(3)
          return
        }
      }
      if (walk) {
        const result = walk.step(dt, player.x, player.z, contactFrame)
        if (result === 'hurt') {
          hurt(12)
          if (finished) return
        } else if (result) {
          if (result === 'canal' || result === 'open') {
            hall = sunHall(walk.route)
            for (const unit of hall) void prepare(unit)
          }
          if (result === 'nadir' || result === 'canal' || result === 'ledger' || result === 'relay') {
            if (!remember(result)) return
            if (result === 'nadir') {
              finished = true
              sound.reward()
              show(
                'The eighteenth chair',
                'The paper bird unfolds. Nadir steps through the arch and finds the trail back to the quarry. His maps will be waiting at the mission board.',
                'Descend',
                () => start(2, 2),
              )
              return
            }
            const message = {
              canal: 'Yr’s wheel diagram · Saved in Missions',
              ledger: '“The missing name is mine.” · Bind both posts',
              relay: 'Elias · Tuesday signal recorded',
            }
            head.textContent = message[result]
            noticeUntil = t + 2.35
            sound.reward()
          } else if (result === 'open') {
            const added = rack.openCache()
            logAmmo('Fire lane cache', added)
            sound.reward()
            head.textContent = 'Fire lane cache · +' + added + ' rounds · Dodge the lines'
            noticeUntil = t + 2.35
          } else if (result === 'free') {
            sound.sunCue('katana')
            head.textContent = '“I hid my way home in a paper bird.” · Nadir'
            noticeUntil = t + 1.6
          } else sound.sunCue('electric')
        }
        if (t >= noticeUntil && head.textContent !== walk.guide) head.textContent = walk.guide
        surveyView.update(walk)
      }
      gate.visible = (walk ? walk.open : clear) && !finished && !echo
      gate.scale.setScalar(1 + Math.sin(t * 5) * 0.1)
      if (gate.visible && player.distanceTo(gate.position) < 1.47) {
        if (walk) {
          if (walk.place === 1) start(2, 2)
          else start(walk.place === 0 ? 0 : 2)
        } else if (chapter === 2) {
          starmap()
          return
        } else if (chapter === 1) start(2, 1)
        else if (chapter === 0) enterHall()
        else start(chapter + 1)
        if (!reduced.matches) renderer.domElement.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 480 })
      }
      if (shownHealth !== hp) {
        shownHealth = hp
        healthLine.style.transform = 'scaleX(' + hp / kit.health + ')'
      }
      if (shownDodge !== !!wait) {
        shownDodge = !!wait
        dodgeButton.style.opacity = wait ? '.55' : '1'
      }
      if (rite) {
        const boss = foes[0].actor.root.position
        const dx = Math.abs(boss.x - player.x),
          dz = player.z - boss.z
        // Reserve headroom for the crown and room below Liv for touch controls.
        const framing = Math.max(
          1.13,
          0.78 + Math.max(0, dz) * 0.087,
          0.76 + Math.max(0, -dz) * 0.084,
          (dx + 3.3) / (7.4 * camera.aspect),
        )
        arenaZoom += (framing - arenaZoom) * (1 - Math.exp(-dt * 5))
        temp.set((player.x + boss.x) * 0.5, 0, (player.z + boss.z) * 0.5 - 2.55 + clamp((dz - 3) * 0.14, 0, 1.16))
        focus.lerp(temp, 1 - Math.exp(-dt * 9))
      } else
        focus.lerp(
          echo
            ? temp.set(player.x * 0.32, 0, player.z * 0.45 - 1.6)
            : temp.set(player.x * 0.78, 0, player.z * 0.79 - (target ? 1.25 : 1.65)),
          1 - Math.exp(-7 * dt),
        )
      rumble = Math.max(0, rumble - dt)
      const zoom = rite
        ? arenaZoom
        : echo
          ? Math.min(1.85, Math.max(1.18, 1 / camera.aspect))
          : walk ? surveyDistance : clamp(.72 / camera.aspect, .92, 1.22)
      let lens = 1
      if (walk?.place === 0) {
        // Backtracking on the plateau must not pump the camera in and out.
        if (!reduced.matches && approach < 4)
          approach = Math.max(approach, Math.hypot(player.x, player.z - 5.6))
        lens = mirrorLens(camera.aspect, zoom, approach)
      }
      if (camera.zoom !== lens) {
        camera.zoom = lens
        camera.updateProjectionMatrix()
      }
      camera.position.set(
        focus.x + (reduced.matches ? 0 : Math.sin(83 * t) * rumble * 0.28),
        10 * zoom + (reduced.matches ? 0 : rumble * Math.sin(66 * t) * 0.38),
        focus.z + 8.9 * zoom,
      )
      camera.lookAt(focus)
    }
    const names = new SunNames()
    function markers() {
      if (duel || walk || !foes.length) return
      camera.updateMatrixWorld()
      names.begin()
      for (const e of foes) {
        if (e.hp <= 0 || e.marker.hidden) continue
        temp.copy(e.actor.root.position)
        temp.y = e.actor.role === 'king' ? 3.92 : e.actor.unit === 'oracle' ? 3.17 : 2.42
        temp.project(camera)
        const tag = names.place((1 + temp.x) * halfW, (1 - temp.y) * halfH, e.titleWidth, 2 * halfW, 2 * halfH)
        e.marker.style.transform = tag ? 'translate3d(' + tag.x + 'px,' + tag.y + 'px,0)' : 'translateX(-200px)'
        if (e.shownHp !== e.hp) {
          e.shownHp = e.hp
          ;(e.marker.firstElementChild as HTMLElement).style.transform = 'scaleX(' + e.hp / e.max + ')'
        }
      }
    }
    const thrustFront = new V(),
      up = new V(0, 1, 0),
      staffTip = new V(),
      beamDir = new V()
    function currentSector() {
      if (walk) return walk.place === 0 ? 1 : walk.place + 3
      if (chapter === 3) return 10
      if (chapter !== 2) return chapter + 2
      return duel || !rite ? 9 : 6 + Math.max(0, rite.phase)
    }
    let shadowFrame = 0
    let then = performance.now()
    function loop(now: number) {
      if (closed) return
      const ms = now - then
      const dt = Math.min(0.09, Math.max(0, ms * 0.001))
      then = now
      if (panel.hidden && !document.hidden) {
        if (phone) {
          if (phone.sample(ms)) resize()
          renderer.shadowMap.autoUpdate = !!duel || !phone.tier.alternateShadows
          renderer.shadowMap.needsUpdate ||= (++shadowFrame & 1) === 0
        }
        if (rate) {
          // The previous frame ends on this timestamp, before any work on the next one.
          rate.begin(now, performance.now(), snapshot)
          const next = currentSector()
          if (next !== sector) {
            rate.checkpoint(snapshot())
            sector = next
            rate.begin(now, performance.now(), snapshot)
          }
          played += dt
        }
        const steps = sunSteps(dt)
        for (let i = 0; i < steps && !finished && panel.hidden; i++) update(dt / steps)
        rate?.to('fight', performance.now())
        if (pack && petView) {
          petStatus()
          if (!duel) petView.expedition(pack, dt)
        }
        sparks.present()
        flight.present()
        marks.present(foes, falls)
        markers()
        rate?.to('panels', performance.now())
        if (rate) rate.gpu.draw(renderer, scene, camera, now)
        else renderer.render(scene, camera)
        if (rate) {
          rate.to('drawing', performance.now())
          if (rate.end(true)) readout.textContent = ' · ' + Math.round(rate.live.fps) + ' FPS'
        }
      } else {
        phone?.suspend()
        rate?.rest()
      }
      frame = requestAnimationFrame(loop)
    }
    stage(0)
    camera.position.set(2, 3, 7)
    camera.lookAt(0, 2, -9)
    hero.root.position.set(0, 0, 4)
    hero.root.rotation.y = Math.PI
    hero.pose({ time: 0, weapon: 'katana' })
    gun.visible = false
    renderer.render(scene, camera)
    // Partition skin weights, allocate the first rig of each kind and queue
    // programs and texture uploads behind the loading panel, never on a door crossing.
    for (const unit of ['priest', 'king', 'bast', 'warden', 'jackal', 'oracle'] as const) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      if (closed) return
      warm(unit)
    }
    renderer.compile(script.root, camera, scene)
    renderer.compile(marks.mesh, camera, scene)
    if (petView && pack) {
      pack.enter(player)
      petView.expedition(pack, 1 / 60)
      await Promise.resolve()
      if (closed) return
      renderer.compile(petView.root, camera, scene)
    }
    keepPrograms(renderer)
    const touch = matchMedia('(pointer:coarse)').matches
    show(
      'The Sun Gate',
      'Two mirrors still catch the sun. Beyond them, a surveyor has folded a map into a bird. ' +
        (touch ? 'Use the stick to stand inside each gold ring. In combat, hold Blade for combos or hold the weapon button to fire. Tap Dodge to evade.'
          : 'Move with WASD or the stick. Stand inside each gold ring. In combat, hold J for blade combos or K to fire your ' + gunName + ' at the closest enemy. Space dodges.') +
        (pack
          ? ' ' +
            PETS[pack.pet.species].name +
            ' is with you. ' + (touch ? 'Tap ' + FEATS[pack.skill].name + ' when charged.' :
              'Press X or use D-pad left/right for ' + FEATS[pack.skill].name + ' when charged.')
          : gear.pet
            ? ' Companion unavailable. Reopen Giza to retry loading it.'
            : ''),
      'Enter',
      () => start(0, 0),
    )
    frame = requestAnimationFrame(loop)
  } catch (err) {
    console.error(err)
    tip.textContent = 'The gate could not load. Close and reopen the expedition to retry.'
  }
}
