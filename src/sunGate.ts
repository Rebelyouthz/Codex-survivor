import * as T from 'three'
import { LivRig } from './livRig.ts'
import { redKnot } from './redKnot.ts'
import { buildGun } from './gunModels.ts'
import { BladeTrail } from './impact.ts'
import { loadSun, SunBody, type Role, type Move } from './sunBody.ts'
import { sunStage } from './sunStage.ts'
import type { GameSound } from './sound.ts'

const chapters = ['The causeway', 'Hall of wings', 'The buried sun']
const orders = ['Break the outer guard', 'Silence the sun priests', 'Defeat the Anunnaki']
const waves: Role[][] = [
  ['cult', 'cult', 'cult'],
  ['priest', 'cult', 'priest', 'cult'],
  ['king', 'cult', 'cult'],
]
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
  spin: number
  dead: number
  beam: T.Mesh
  zone: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>
  marker: HTMLElement
}
function circle(radius: number, color: number) {
  const m = new T.Mesh(
    new T.RingGeometry(radius * 0.92, radius, 64),
    new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  return m
}
function dispose(root: T.Object3D) {
  const deleted = new Set<T.Material>()
  root.traverse((o) => {
    if (o instanceof T.DirectionalLight) o.shadow.dispose()
    if (!(o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite)) return
    o.geometry.dispose()
    for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
      if (deleted.has(mat)) continue
      deleted.add(mat)
      for (const tex of Object.values(mat)) if (tex instanceof T.Texture) tex.dispose()
      mat.dispose()
    }
  })
}
export async function openSunGate(sound: GameSound, blood = 1) {
  if (document.getElementById('sun-gate')) return
  const dlg = document.createElement('dialog')
  dlg.id = 'sun-gate'
  dlg.innerHTML = `<style>
 #sun-gate{position:fixed;inset:0;border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#061017;color:ivory;touch-action:none;user-select:none;text-align:center;line-height:1.35;font:15px system-ui}
 #sun-gate canvas{display:block;width:100%;height:100%}
 #sun-gate button{cursor:pointer;background:#0a1a1ce6;border:1px solid #caad72aa;color:#ffe1a4;padding:11px 16px;border-radius:4px;touch-action:none;letter-spacing:.08em;font:bold 12px system-ui}
 #sun-gate button:active,#sun-gate button:hover{background:#85482d}
 #sun-gate .sunhead{position:absolute;inset:0 0 auto;z-index:1;pointer-events:none;background:linear-gradient(#041015f7,transparent);padding:calc(10px + env(safe-area-inset-top)) 58px 25px}
 #sun-gate b{font:600 clamp(17px,3vw,26px) Georgia,serif;color:#ffdea6}
 #sun-gate small{font:600 11px monospace;letter-spacing:.14em;color:#bae6de}
 #sun-gate .sunexit{position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top));z-index:4;font-size:17px}
 #sun-gate .sunfoot{position:absolute;inset:auto 0 0;display:flex;align-items:end;justify-content:space-between;padding:18px 4vw calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#05131ced);pointer-events:none}
 #sun-gate .sunfoot button{pointer-events:auto;font-size:clamp(11px,1.3vw,14px);padding:14px 10px;min-height:53px}
 #sun-gate .sunfoot em{display:block;font:10px monospace;color:#c4c5c6;margin-top:3px}
 #sun-gate .sunstick{border:1px solid #b0ddd890;border-radius:50%;width:84px;height:84px;position:relative;background:#13292e96;pointer-events:auto;display:grid;place-items:center}
 #sun-gate .sunstick span{border-radius:50%;width:37px;height:37px;background:#ffeac691;position:absolute}
 #sun-gate .sunline{margin:0 auto 6px;width:clamp(90px,18vw,220px);height:6px;background:#140e0b}
 #sun-gate .sunline i,#sun-gate .sunmark i{display:block;height:100%;background:#79edcc;transform-origin:left}
 #sun-gate .sunmark{position:absolute;pointer-events:none;width:52px;margin-left:-26px;height:4px;background:#250e0c}
 #sun-gate .sunmark i{background:#ff985b}
 #sun-gate .sunpanel{position:absolute;inset:0;display:grid;place-content:center;background:#031318a8;gap:12px;z-index:3;padding:10vw}
 #sun-gate [hidden]{display:none}
 #sun-gate .sunpanel b{font-size:clamp(26px,5vw,54px)}
 #sun-gate .sunpanel p{max-width:460px;margin:0 auto 12px;text-wrap:balance}
 #sun-gate .sunpanel button{justify-self:center;min-width:170px}
 @media(max-width:540px){#sun-gate .sunfoot button{padding:10px 7px}#sun-gate .sunstick{width:74px;height:74px}}
 #sun-gate .sunviewer{position:absolute;inset:auto 0 0;padding:16px 6px;background:linear-gradient(transparent,#05131cee 28%);z-index:2}
 #sun-gate .sunviewer select{background:#091e23;color:#ffdea6;border:1px solid #caad72aa;padding:8px;font:14px system-ui}
 #sun-gate .sunviewer input{width:min(230px,55vw);accent-color:#e3c180;vertical-align:middle}
 #sun-gate .sunviewer button{padding:9px}
 </style>
 <button class="sunexit" aria-label="Return to menu">×</button>
 <div class="sunhead"><small></small><br><b></b><div></div></div>
 <div class="sunfoot"><div><div class="sunline"><i></i></div><div class="sunstick"><span></span></div></div><div>
 <button data-key="Space">Dodge<em>SPACE</em></button>
 <button data-key="KeyK">Pistol<em>K</em></button>
 <button data-key="KeyJ">Blade<em>J</em></button>
 </div></div>
 <div class="sunpanel"><small>MERIDIAN · GIZA</small><b>The Sun Gate</b><p>Opening the passage…</p><button hidden>Enter</button><button class="inspect" hidden>Inspect enemies</button></div>
 <div class="sunviewer" hidden>
 <small>ROTATE</small> <input type="range" min="-3.14" max="3.14" value="-.41" step=".01" aria-label="Angle"><br>
 <select aria-label="Enemy" class="role"><option value="king">Anunnaki</option><option value="priest">Sun priest</option><option value="cult">Cultist</option></select>
 <select aria-label="Move" class="pose"><option>Walk</option><option>Run</option><option>Strike</option><option>Sweep</option><option>Hit</option><option>Fall</option><option>Cut</option></select>
 <button class="again">Replay</button> <button class="freeze">Pause</button> <button class="fight">Enter</button>
 </div>`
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
  }
  get('.sunexit').onclick = close
  dlg.oncancel = (ev) => {
    ev.preventDefault()
    close()
  }
  try {
    const [stage, cult, priest, king] = await Promise.all([
      sunStage(scene),
      loadSun('cult'),
      loadSun('priest'),
      loadSun('king'),
    ])
    const library = { cult, priest, king }
    if (closed) {
      dispose(scene)
      Object.values(library).forEach((g) => dispose(g.scene))
      return
    }
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
    dlg.appendChild(renderer.domElement)
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 95)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    function resize() {
      const w = dlg.clientWidth,
        h = dlg.clientHeight
      renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio, Math.sqrt(1500000 / (w * h))))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize, opts)
    const hero = new LivRig(),
      sword = new T.Group(),
      gun = buildGun('pistol', 0.44, 0.1).model,
      trail = new BladeTrail()
    sword.rotation.x = Math.PI / 2
    sword.add(redKnot())
    hero.right.add(sword, gun)
    scene.add(hero.root, trail.mesh)
    const player = hero.root.position,
      foot = circle(0.61, 0x88ffec),
      gate = circle(1.38, 0x77ffeb)
    scene.add(foot, gate)
    gate.position.set(0, 0.045, -8.1)
    const focus = new V(),
      temp = new V(),
      stick = new V(),
      motion = new V(),
      thrust = new V()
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
          if (!panel.hidden || specimen) return
          e.preventDefault()
          e.stopImmediatePropagation()
          if (kind === 'keydown') keys.add(e.code)
          else keys.delete(e.code)
        },
        { ...opts, capture: true },
      )
    window.addEventListener('blur', () => keys.clear(), opts)
    let hp = 100,
      chapter = 0,
      t = 0,
      gait = 0,
      attack = 0,
      shot = 0,
      dash = 0,
      wait = 0,
      iframes = 0,
      combo = 0,
      swing = false,
      clear = false,
      rumble = 0
    let finished = false,
      enraged = false
    const sparks: { mesh: T.Mesh; vel: T.Vector3; life: number }[] = []
    const ember = new T.OctahedronGeometry(0.053),
      emberMat = new T.MeshBasicMaterial({ color: 0xffcc79 })
    const falls: { mark: ReturnType<typeof circle>; rock: T.Mesh; life: number }[] = []
    const boulder = new T.DodecahedronGeometry(0.61),
      rockMat = new T.MeshStandardMaterial({ color: 0x735b42, flatShading: true })
    function sweep() {
      for (const e of foes) {
        e.actor.dispose()
        e.marker.remove()
        scene.remove(e.zone, e.beam)
        dispose(e.zone)
        dispose(e.beam)
      }
      for (const p of sparks) scene.remove(p.mesh)
      for (const p of falls) {
        scene.remove(p.rock, p.mark)
        dispose(p.mark)
      }
      foes.length = sparks.length = falls.length = 0
    }
    let specimen: SunBody | undefined
    const inspect = get('.inspect'),
      viewer = get('.sunviewer')
    const select = (q: string) => viewer.querySelector<HTMLSelectElement>(q)!
    const roleBox = select('.role'),
      poseBox = select('.pose')
    let angle = -0.41,
      hold = false,
      clock = 0
    function replay() {
      specimen?.dispose()
      const role = roleBox.value as Role
      specimen = new SunBody(library[role], role)
      scene.add(specimen.root)
      if (poseBox.value === 'Cut') {
        specimen.play('Hit', 0.42, 0)
      } else specimen.play(poseBox.value as Move, 0, 0)
      clock = 0
    }
    const turn = viewer.querySelector<HTMLInputElement>('input')!
    turn.oninput = () => (angle = Number(turn.value))
    const pause = get('.freeze')
    pause.onclick = () => {
      hold = !hold
      pause.textContent = hold ? 'Play' : 'Pause'
    }
    roleBox.onchange =
      poseBox.onchange =
      get('.again').onclick =
        () => {
          hold = false
          pause.textContent = 'Pause'
          replay()
        }
    inspect.onclick = () => {
      panel.hidden = true
      viewer.hidden = false
      hero.root.visible = gate.visible = foot.visible = false
      get('.sunfoot').hidden = true
      replay()
    }
    get('.fight').onclick = () => {
      specimen?.dispose()
      specimen = undefined
      hero.root.visible = foot.visible = true
      get('.sunfoot').hidden = false
      viewer.hidden = true
      start(0)
    }
    function view(dt: number) {
      const a = specimen!
      const king = a.role === 'king'
      if (!hold) {
        clock += dt
        if (poseBox.value === 'Cut' && clock >= 0.24 && a.move === 'Hit') {
          if (blood > 0) a.detach('right', scene, angle + 0.85)
          a.react(1.05, angle, true)
          a.play('Fall', 2.45)
        }
        a.update(dt)
      }
      a.root.rotation.y = angle
      stage(clock, 1)
      const d = (king ? 7.04 : 4.5) * Math.max(1, 0.89 / camera.aspect)
      camera.position.set(0, d * 0.37, d)
      camera.lookAt(0, king ? 1.32 : 0.78, 0)
      renderer.render(scene, camera)
    }
    clean = () => {
      specimen?.dispose()
      sweep()
      hero.dispose()
      dispose(scene)
      Object.values(library).forEach((g) => dispose(g.scene))
      ember.dispose()
      emberMat.dispose()
      boulder.dispose()
      rockMat.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
    function start(n: number) {
      inspect.hidden = true
      sweep()
      chapter = n
      clear = enraged = finished = false
      keys.clear()
      panel.hidden = true
      hp = n ? Math.min(100, hp + 28) : 100
      dash = shot = wait = attack = combo = 0
      swing = false
      iframes = 0.5
      player.set(0, 0, 5.6)
      hero.root.rotation.y = Math.PI
      focus.set(0, 0, 1)
      get('.sunhead small').textContent = 'GIZA   /   0' + (n + 1) + '   OF   03'
      get('.sunhead b').textContent = chapters[n]
      get('.sunhead div').textContent = orders[n]
      waves[n].forEach((role, i) => {
        const actor = new SunBody(library[role], role)
        actor.root.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.65, 0, -5.7 + i * 1.25)
        actor.update(i * 0.19 + 0.016)
        const max = { cult: 68, priest: 112, king: 530 }[role]
        const marker = document.createElement('div')
        marker.className = 'sunmark'
        marker.innerHTML = '<i></i>'
        dlg.appendChild(marker)
        const zone = circle(1, 0xff6532)
        zone.visible = false
        const beam = new T.Mesh(
          new T.CylinderGeometry(0.026, 0.026, 1, 8),
          new T.MeshBasicMaterial({
            color: 0x91fff7,
            transparent: true,
            opacity: 0.87,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        )
        beam.visible = false
        scene.add(actor.root, zone, beam)
        foes.push({
          actor,
          beam,
          hp: max,
          max,
          cool: 0.6 + i * 0.24,
          turn: i,
          wind: 0,
          spin: 0,
          fired: false,
          stun: 0,
          zone,
          marker,
          dead: 0,
        })
      })
    }
    function show(title: string, line: string, label: string, action: () => void) {
      keys.clear()
      panel.hidden = false
      get('.sunpanel b').textContent = title
      tip.textContent = line
      confirm.hidden = false
      confirm.textContent = label
      confirm.onclick = action
      confirm.focus()
    }
    function hurt(amount: number) {
      if (iframes > 0 || dash > 0 || finished) return
      hp = Math.max(0, hp - amount)
      iframes = 0.64
      rumble = 0.24
      sound.sunCue('hit')
      if (!hp) {
        finished = true
        show('Signal lost', 'You fell in ' + chapters[chapter] + '. Dodge through the red circles.', 'Try again', () =>
          start(0),
        )
      }
    }
    function impact(e: Foe, bullet: boolean) {
      const a = e.actor,
        pos = a.root.position,
        dir = Math.atan2(pos.x - player.x, pos.z - player.z)
      const heavy = combo === 3 && !bullet
      const damage = bullet ? 14 : heavy ? 49 : 29
      e.hp = Math.max(0, e.hp - damage)
      const lethal = !e.hp
      const part = bullet
        ? 'body'
        : lethal
          ? heavy
            ? 'head'
            : combo === 1
              ? 'right'
              : 'legL'
          : e.hp < 0.52 * e.max
            ? 'left'
            : 'body'
      a.flash(part)
      if (part !== 'body' && blood > 0) a.detach(part, scene, dir + (part === 'left' ? 0.98 : -0.65))
      e.spin = (bullet ? 0.12 : heavy ? 1.32 : -0.58) * (e.turn % 2 ? 1 : -1)
      a.react(bullet ? 0.31 : e.spin, dir, lethal)
      if (lethal) {
        e.dead = 0.001
        e.zone.visible = e.beam.visible = false
        e.marker.hidden = true
        a.play('Fall', bullet ? 1.65 : heavy ? 2.45 : 2.1, 0.07)
        sound.impact('fall')
      } else if (!e.wind && e.stun <= 0 && (a.role !== 'king' || heavy)) {
        e.stun = bullet ? 0.29 : 0.48
        a.play('Hit', e.stun + 0.14, 0.045)
      } else if (!lethal) e.spin *= 0.3
      if (bullet) {
        const p = new V()
        gun.getWorldPosition(p)
        const end = pos.clone()
        end.y = a.role === 'king' ? 1.93 : 1.15
        const line = new T.Mesh(ember, emberMat)
        line.position.lerpVectors(p, end, 0.5)
        line.lookAt(end)
        line.scale.set(0.32, 0.32, p.distanceTo(end) * 9.4)
        scene.add(line)
        sparks.push({ mesh: line, vel: new V(), life: 0.068 })
      }
      for (let i = 0; i < (lethal ? 22 : 7); i++) {
        const mesh = new T.Mesh(ember, emberMat)
        mesh.position.copy(pos)
        mesh.position.y = a.role === 'king' ? 1.98 : 1.15
        scene.add(mesh)
        sparks.push({
          mesh,
          vel: new V(Math.sin(i * 7) * 3, 1 + (i % 4), Math.cos(i * 7) * 3),
          life: 0.2 + 0.04 * (i % 6),
        })
      }
      rumble = Math.max(rumble, heavy ? 0.16 : 0.06)
    }
    function rain() {
      for (const [x, z] of [
        [0, 0],
        [2.7, -1],
        [-2.7, -1],
        [0, 2.7],
      ]) {
        const mark = circle(1.27, 0xff9348),
          rock = new T.Mesh(boulder, rockMat)
        mark.position.set(clamp(player.x + x, -7.5, 7.5), 0.05, clamp(player.z + z, -8, 8))
        rock.position.copy(mark.position)
        scene.add(mark, rock)
        falls.push({ mark, rock, life: 1.46 })
      }
    }
    function update(dt: number) {
      t += dt
      stage(t, chapter)
      const pad = navigator.getGamepads?.().find((p) => p?.connected)
      const down = (...codes: string[]) =>
        +codes.some(
          (k) => keys.has(k) || !!pad?.buttons[k === 'KeyJ' ? 0 : k === 'KeyK' ? 2 : k === 'Space' ? 4 : -1]?.pressed,
        )
      motion.copy(stick)
      if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.18) motion.set(pad.axes[0], 0, pad.axes[1])
      motion.x += down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
      motion.z += down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
      motion.clampLength(0, 1)
      const live = foes
        .filter((e) => e.hp > 0)
        .sort(
          (a, b) => a.actor.root.position.distanceToSquared(player) - b.actor.root.position.distanceToSquared(player),
        )
      const target = live[0]?.actor.root.position
      iframes = Math.max(0, iframes - dt)
      dash = Math.max(0, dash - dt)
      wait = Math.max(0, wait - dt)
      shot = Math.max(0, shot - dt)
      attack = Math.max(0, attack - dt)
      if (!wait && down('Space', 'ShiftLeft')) {
        thrust.copy(motion)
        if (!thrust.lengthSq()) thrust.set(Math.sin(hero.root.rotation.y), 0, Math.cos(hero.root.rotation.y))
        thrust.normalize()
        dash = 0.22
        wait = 1.14
        sound.sunCue('dash')
      }
      const pace = dash ? 15 : motion.length() * (attack ? 2.5 : 5.2)
      player.addScaledVector(dash ? thrust : motion, dash ? dt * 15 : dt * (attack ? 2.5 : 5.2))
      player.x = clamp(player.x, -7.62, 7.62)
      player.z = clamp(player.z, -8.55, 8.52)
      gait += dt * pace * 3.2
      if (!dash && !attack && !shot) {
        if (down('KeyJ', 'KeyF')) {
          combo = (combo % 3) + 1
          attack = 0.45
          swing = true
          sound.sunCue('katana')
        } else if (down('KeyK')) {
          shot = 0.35
          sound.sunCue('pistol')
        }
      }
      if (target && (shot || attack || !pace))
        hero.root.rotation.y = Math.atan2(target.x - player.x, target.z - player.z)
      else if (pace) hero.root.rotation.y = Math.atan2(motion.x, motion.z)
      gun.visible = shot > 0
      sword.visible = !gun.visible
      hero.pose({
        time: t,
        move: Math.min(1, pace * 0.3),
        speed: pace,
        gait,
        weapon: shot ? 'pistol' : 'katana',
        dash: dash / 0.22,
        recoil: shot / 0.35,
        strike: attack / 0.45,
        bladeStep: combo,
        hit: Math.max(0, iframes - 0.49) * 4,
      })
      trail.update(hero.right, dt, attack > 0.11 && attack < 0.38)
      foot.position.copy(player)
      foot.position.y = 0.045
      foot.material.color.setHex(iframes > 0.35 ? 0xff5523 : wait ? 0x77a4b3 : 0x83ffdd)
      if (shot === 0.35 && target && target.distanceTo(player) < 11.5) impact(live[0], true)
      if (swing && attack <= 0.32) {
        swing = false
        for (const e of live) {
          const delta = temp.subVectors(e.actor.root.position, player)
          if (
            delta.length() < (e.actor.role === 'king' ? 3.26 : 2.63) &&
            delta.normalize().dot(thrustFront.set(Math.sin(hero.root.rotation.y), 0, Math.cos(hero.root.rotation.y))) >
              -0.22
          )
            impact(e, false)
        }
      }
      for (const e of foes) {
        const a = e.actor,
          pos = a.root.position,
          boss = a.role === 'king',
          mage = a.role === 'priest'
        if (e.dead) {
          e.dead += dt
          a.root.rotation.y += e.spin * dt * 4 * Math.exp(-4 * e.dead)
          if (e.dead > 3.1) pos.y = -Math.min(6, (e.dead - 3.1) * 2)
          a.update(dt)
          continue
        }
        const dist = player.distanceTo(pos),
          reach = boss ? 3.9 : mage ? 5.4 : 2.05
        if (boss && !enraged && e.hp < e.max * 0.5) {
          enraged = true
          rain()
          get('.sunhead div').textContent = 'Vault collapse · dodge the falling stone'
        }
        e.cool -= dt
        if (e.stun > 0) {
          e.stun -= dt
          a.root.rotation.y += e.spin * dt * 3
          if (e.stun <= 0) a.play('Walk')
        } else if (e.wind) {
          const u = a.progress
          e.zone.material.opacity = 0.35 + 0.53 * Math.min(1, u * 2)
          if (u >= 0.48 && !e.fired) {
            e.fired = true
            e.zone.visible = false
            rumble = boss ? 0.29 : 0.08
            if (player.distanceTo(e.zone.position) < e.zone.scale.x + 0.13) hurt(boss ? 23 : mage ? 14 : 10)
            if (boss) {
              sound.impact('stone')
              if (enraged) rain()
            } else sound.sunCue(mage ? 'electric' : 'katana')
          }
          if (u >= 0.999) {
            e.wind = 0
            e.cool = boss ? 0.52 : 0.81
            a.play('Walk')
          }
        } else {
          const toward = temp.subVectors(player, pos).normalize()
          a.root.rotation.y = Math.atan2(toward.x, toward.z)
          if (dist < reach && e.cool <= 0) {
            const wide = ++e.turn % 2 === 0
            e.wind = boss ? (enraged ? 1.38 : 1.83) : mage ? 1.62 : 1.12
            e.fired = false
            a.play(wide ? 'Sweep' : 'Strike', e.wind)
            const zone = e.zone
            zone.visible = true
            zone.position.copy(pos)
            if (mage) zone.position.copy(player)
            else if (!wide) zone.position.addScaledVector(toward, Math.min(dist, reach * 0.63))
            zone.position.y = 0.044
            zone.scale.setScalar(mage ? (wide ? 1.96 : 1.51) : wide ? reach : reach * 0.56)
          } else {
            const run = dist > 5.8
            if (a.move !== (run ? 'Run' : 'Walk')) a.play(run ? 'Run' : 'Walk')
            if (dist > reach * 0.72) pos.addScaledVector(toward, dt * (run ? 3.67 : boss ? 2.16 : 1.65))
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
        a.update(dt)
        if (mage) {
          e.beam.visible = e.zone.visible
          if (e.beam.visible) {
            a.blade.localToWorld(staffTip.set(0, 1.25, 0))
            beamDir.subVectors(e.zone.position, staffTip)
            e.beam.scale.set(1 + a.progress * 2, beamDir.length(), 1 + a.progress * 2)
            e.beam.position.lerpVectors(staffTip, e.zone.position, 0.5)
            e.beam.quaternion.setFromUnitVectors(up, beamDir.normalize())
          }
        }
      }
      for (let i = falls.length - 1; i >= 0; i--) {
        const f = falls[i]
        f.life -= dt
        f.rock.position.y = 7.8 * (1 - ((1.46 - f.life) / 1.46) ** 3)
        f.rock.rotation.x += dt * 4
        if (f.life <= 0) {
          if (player.distanceTo(f.mark.position) < 1.4) hurt(16)
          scene.remove(f.rock, f.mark)
          dispose(f.mark)
          falls.splice(i, 1)
          rumble = 0.18
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life -= dt
        s.vel.y -= 11 * dt
        s.mesh.position.addScaledVector(s.vel, dt)
        if (s.life <= 0) {
          scene.remove(s.mesh)
          sparks.splice(i, 1)
        }
      }
      if (!live.length && !clear && !finished && foes.every((e) => e.dead > (chapter === 2 ? 2.65 : 1.75))) {
        clear = true
        sound.reward()
        if (chapter === 2) {
          finished = true
          show(
            'The sun falls',
            'The last voice in the vault is Liv’s own. It gives the coordinates of the capsule that sent her here.',
            'Return to Meridian',
            close,
          )
        } else get('.sunhead div').textContent = '▲  Reach the stairs · recover 28 health'
      }
      gate.visible = clear && !finished
      gate.scale.setScalar(1 + Math.sin(t * 5) * 0.1)
      if (gate.visible && player.distanceTo(gate.position) < 1.47) {
        start(chapter + 1)
        renderer.domElement.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 480 })
      }
      get('.sunline i').style.transform = 'scaleX(' + hp / 100 + ')'
      get('[data-key="Space"]').style.opacity = wait ? '.55' : '1'
      focus.lerp(temp.set(player.x * 0.78, 0, player.z * 0.79 - (target ? 1.25 : 1.65)), 1 - Math.exp(-7 * dt))
      rumble = Math.max(0, rumble - dt)
      const zoom = Math.max(0.92, Math.min(1.22, 0.72 / camera.aspect))
      camera.position.set(
        focus.x + Math.sin(83 * t) * rumble * 0.28,
        10 * zoom + rumble * Math.sin(66 * t) * 0.38,
        focus.z + 8.9 * zoom,
      )
      camera.lookAt(focus)
      camera.updateMatrixWorld()
      for (const e of live) {
        temp.copy(e.actor.root.position)
        temp.y = e.actor.role === 'king' ? 3.92 : 2.42
        temp.project(camera)
        e.marker.style.left = 50 + temp.x * 50 + '%'
        e.marker.style.top = 50 - temp.y * 50 + '%'
        e.marker.firstElementChild!.setAttribute('style', 'transform:scaleX(' + e.hp / e.max + ')')
      }
    }
    const thrustFront = new V(),
      up = new V(0, 1, 0),
      staffTip = new V(),
      beamDir = new V()
    let then = performance.now()
    function loop(now: number) {
      if (closed) return
      const dt = Math.min(0.09, Math.max(0, (now - then) * 0.001))
      then = now
      if (specimen) view(dt)
      else if (panel.hidden) {
        let left = dt
        while (left > 0 && !finished) {
          const step = Math.min(1 / 60, left)
          update(step)
          left -= step
        }
        renderer.render(scene, camera)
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
    inspect.hidden = false
    show(
      'The Sun Gate',
      'Cross the causeway, enter the pyramid and break the seal. Move with WASD or the stick. Hold J for blade combos or K to fire at the closest enemy. Space dodges.',
      'Enter',
      () => start(0),
    )
    frame = requestAnimationFrame(loop)
  } catch (err) {
    console.error(err)
    tip.textContent = 'The gate could not load. Close and reopen the expedition to retry.'
  }
}
