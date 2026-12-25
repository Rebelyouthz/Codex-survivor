import * as T from 'three'
import { rememberUnpacking } from './graphics.ts'
import { CombatSim } from './combat.ts'
import { Actors } from './actors.ts'
import { RingView } from './ringView.ts'
import { GameSound } from './sound.ts'
import { lightGuns } from './gunModels.ts'
import { sight } from './visibility.ts'

const el = (id: string) => document.getElementById(id) as HTMLButtonElement
const veil = el('veil'),
  pause = el('pause'),
  replay = el('replay'),
  info = el('info')
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
document.body.prepend(renderer.domElement)
lightGuns(renderer)
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(54, 1, 0.1, 160)
const resize = () => {
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize', resize)
scene.background = new T.Color(0x0b161a)
scene.fog = new T.FogExp2(0x394751, 0.056)
const sun = new T.DirectionalLight(0xffe6c6, 2.1)
sun.target.position.set(16, 0, -23)
sun.position.set(1, 23, -33)
sun.castShadow = true
sun.shadow.normalBias = 0.018
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 48 })
sun.shadow.camera.updateProjectionMatrix()
scene.add(sun, sun.target, new T.HemisphereLight(0xc0e4ff, 0x23252c, 1.48))
rememberUnpacking(renderer.getContext() as WebGL2RenderingContext)

const actors = new Actors(scene)
const view = new RingView(scene, true)
const audio = new GameSound()
const quiet = matchMedia('(prefers-reduced-motion:reduce)')
const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
function sceneStart() {
  const s = new CombatSim({ route: true, ringbreaker: true, profileLevel: 4, expedition: true })
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  s.player.x = door.x
  s.player.y = door.y + 7.82
  s.player.invulnerable = 60
  s.step(idle)
  return s
}
let sim = sceneStart(),
  playing = false,
  queued = false,
  carry = 0,
  previous = 0
let frameId = 0
let padHeld = false
const controller = () => Array.from(navigator.getGamepads?.() ?? []).find((p) => !!p?.connected)
function start(end: boolean) {
  if (!view.ready) return
  sim = sceneStart()
  queued = false
  audio.start()
  audio.music('ringbreaker', 'amb-salisbury', 1)
  if (end) {
    const d = sim.guardian!
    while (d.mode === 'rise') sim.step(idle)
    sim.player.y = d.foe!.y + 3.86
    d.foe!.health = d.foe!.maxHealth * 0.05
    sim.step(idle)
  }
  playing = veil.hidden = true
  pause.hidden = replay.hidden = false
  pause.textContent = 'Paus'
  carry = 0
  previous = performance.now()
  frameId = requestAnimationFrame(frame)
}
function stop() {
  playing = false
  cancelAnimationFrame(frameId)
  audio.suspend()
  view.sync(undefined, actors, camera, 0, quiet.matches, 1, false, false)
  veil.hidden = false
  pause.hidden = replay.hidden = true
}
function toggle() {
  if (!veil.hidden) return
  playing = !playing
  pause.textContent = playing ? 'Paus' : 'Fortsätt'
  if (playing) {
    audio.resume()
    previous = performance.now()
    frameId = requestAnimationFrame(frame)
  } else {
    cancelAnimationFrame(frameId)
    audio.suspend()
  }
}
pause.onclick = toggle
replay.onclick = stop
el('watch').onclick = () => start(false)
el('end').onclick = () => start(true)
addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.code === 'KeyF' && playing && sim.guardian?.waiting) queued = true
  if (e.code === 'Escape') toggle()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) toggle()
})
function draw(dt: number, pad: boolean) {
  const d = sim.guardian!
  const e = d.foe ?? d.remains

  camera.position.set(e.x + 2.35, 10.55, e.y + 6.6)
  camera.lookAt(e.x + 0.44, 1.53, e.y + 2.28)
  actors.ringReady = view.ready
  actors.sync(sim, dt, camera)
  view.sync(sim, actors, camera, dt, quiet.matches, 1, playing, pad)
  camera.updateMatrixWorld()

  sight.eye.copy(camera.position)
  actors.ringShot(d.cinematic)
  try {
    renderer.render(scene, camera)
  } finally {
    actors.ringShot(false)
  }
}
function frame(now: number) {
  if (!playing) return
  const dt = Math.max(0, Math.min(0.1, (now - previous) / 1000))
  previous = now
  carry += dt * 60
  const d = sim.guardian!
  const pad = controller(),
    down = !!pad?.buttons[11]?.pressed
  if (down && !padHeld && d.waiting) queued = true
  padHeld = down
  while (carry >= 1) {
    const tap = view.takePress()
    const dodge = d.mode === 'hurl' && d.age > 21 && d.age < 58
    const reset = d.mode === 'rest' && d.age < 42
    // A rehearsed dodge and a forced 5% threshold, isolated from the campaign profile.
    if (d.mode === 'rest' && d.age === 44) d.foe!.health = d.foe!.maxHealth * 0.05
    sim.step({
      ...idle,
      moveX: dodge ? 1 : reset ? -0.87 : 0,
      moveY: reset ? -0.48 : d.mode === 'hunt' && d.age < 14 ? 0.85 : 0,
      finish: queued || tap,
    })
    queued = false
    carry--
  }
  for (const cue of d.cues.splice(0)) audio.fieldCue(cue)
  draw(dt, !!pad)
  if (d.mode === 'dead' && d.age > 168) {
    stop()
    return
  }
  frameId = requestAnimationFrame(frame)
}
view.prepare()
const help =
  'Se entrén och första stenkastet. Vid 5 % liv tar du över. Tryck på ringen, F eller R3 fyra gånger, en gång för varje uppmaning. Inget sparas.'
const deadline = performance.now() + 90000
function check() {
  if (view.ready) {
    draw(0, false)
    info.textContent = help
    el('watch').disabled = el('end').disabled = false
  } else if (performance.now() > deadline) {
    info.textContent = 'Modellen kunde inte laddas. Ladda om sidan för att försöka igen.'
  } else setTimeout(check, 90)
}
check()
