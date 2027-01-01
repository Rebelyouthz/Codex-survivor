// Run from the repository root with Vite listening on port 3163.
// Stream every simulated tick to the encoder, even when rendering is slower than playback.
const { chromium } = require('playwright')
const { spawn, execFileSync } = require('node:child_process')
const fs = require('node:fs'),
  { once } = require('node:events')
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-gl=angle',
      '--use-angle=gl-egl',
      '--ignore-gpu-blocklist',
    ],
  })
  try {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.error(e))
    p.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text().slice(-300))
    })
    await p.route('**/studio', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }))
    await p.goto('http://127.0.0.1:3163/studio')
    await p.evaluate(async () => {
      const { timberAngle } = await import('/src/timber.ts')
      const { pairedHUD } = await import('/scripts/prestige-scenes.mjs')
      const { setup } = await import('/scripts/lesson-scenes.mjs')
      const { Actors } = await import('/src/actors.ts'),
        { CombatSim } = await import('/src/combat.ts')
      const T = await import(
        performance.getEntriesByType('resource').find((e) => e.name.includes('deps/three.js?')).name
      )
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.setSize(640, 360)
      const cam = new T.PerspectiveCamera(34, 16 / 9, 0.05, 60)
      const scene = new T.Scene()
      const fill = new T.HemisphereLight(0xfff0de, 0x78b8cf, 1.72),
        sun = new T.DirectionalLight(0xffd5a2, 3.55)
      const rim = new T.DirectionalLight(0x84e8ff, 3.4)
      rim.position.set(-1, 2, -4)
      sun.position.set(3, 6, 3)
      scene.add(fill, sun, rim)
      const floor = new T.Mesh(
        new T.PlaneGeometry(170, 170),
        new T.MeshStandardMaterial({ color: 0x26373e, roughness: 0.89 }),
      )
      floor.rotation.x = -Math.PI / 2
      scene.add(floor)
      for (let r of [2.4, 2.46, 3.8, 4, 4.06, 5.5]) {
        const ring = new T.Mesh(new T.RingGeometry(r, r + 0.024, 96), new T.MeshBasicMaterial({ color: 0xa58851 }))
        ring.rotation.x = -Math.PI / 2
        ring.position.y = 0.008
        scene.add(ring)
      }
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = T.PCFShadowMap
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.09
      sun.castShadow = true
      sun.shadow.mapSize.set(512, 512)
      sun.shadow.normalBias = 0.018
      floor.receiveShadow = true
      scene.background = new T.Color(0x26373e)
      const actor = new Actors(scene)
      await actor.flies.prepare()
      const targets = (await import('/scripts/practice.mjs')).practice(T, scene, actor)
      const pine = new T.Group(),
        wall = new T.Group(),
        reach = new T.Group()
      scene.add(pine, wall, reach)
      const add = (parent, geometry, color, x, y, z) => {
        const part = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.88 }))
        part.castShadow = true
        part.receiveShadow = true
        part.position.set(x, y, z)
        parent.add(part)
      }
      add(pine, new T.CylinderGeometry(0.062, 0.185, 3.35, 9), 0x935e3c, 0, 1.675, 0)
      for (let i = 0; i < 6; i++)
        add(
          pine,
          new T.ConeGeometry(0.82 - 0.105 * i, 1.35 - 0.08 * i, 10),
          [0x1e4942, 0x235449, 0x366351, 0x42755c, 0x568261, 0x84a763][i],
          0,
          1.47 + 0.33 * i,
          0,
        )
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          add(
            wall,
            new T.BoxGeometry(0.48, 0.325, 0.69),
            [0x766c62, 0x95816e, 0x716558][(i + j) % 3],
            0.24,
            0.17 + i * 0.34,
            j * 0.72 - 0.36,
          )
      const ring = new T.Mesh(new T.RingGeometry(0.987, 1, 100), new T.MeshBasicMaterial({ color: 0x70ffde }))
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.019
      reach.add(ring)
      // A brass sight scale on the floor keeps the training range legible at phone size.
      const dial = new T.Group()
      scene.add(dial)
      for (let i = 0; i < 64; i++) {
        const a = (i * Math.PI) / 32,
          r = 2.57
        const tick = new T.Mesh(
          new T.BoxGeometry(0.016, 0.006, i % 4 ? 0.075 : 0.21),
          new T.MeshStandardMaterial({ color: 0xbe995a, metalness: 0.48, roughness: 0.52 }),
        )
        tick.position.set(Math.sin(a) * r, 0.01, Math.cos(a) * r)
        tick.rotation.y = a
        dial.add(tick)
      }
      for (const x of [-1.86, 1.82]) {
        const footing = new T.Mesh(new T.RingGeometry(0.54, 0.56, 48), new T.MeshBasicMaterial({ color: 0x608384 }))
        footing.position.set(x, 0.012, 0)
        footing.rotation.x = -Math.PI / 2
        dial.add(footing)
      }
      const hud = document.createElement('canvas')
      hud.width = 640
      hud.height = 360
      const ctx = hud.getContext('2d')
      let sceneData, t, name
      window.start = (id) => {
        actor.clear()
        name = id
        t = 0
        sceneData = setup(CombatSim, name)
        dial.visible = !!sceneData.rank
        // The camera tilts up for airborne forms. Fade only the far edge of the stage.
        scene.fog = sceneData.rank ? new T.FogExp2(0x0c1e26, 0.042) :
          sceneData.linked ? new T.Fog(0x26373e, 9.5, 35) : null
        scene.background.setHex(sceneData.rank ? 0x0c1e26 : 0x26373e)
        pine.visible = id === 'forester'
        wall.visible = sceneData.cover && !pine.visible
        reach.visible = sceneData.pull
        window.log = []
        return [sceneData.len, sceneData.coverFrame]
      }
      window.frame = () => {
        const { s, step, wide } = sceneData
        step(t)
        const { prop, pull } = sceneData
        if (pine.visible) pine.rotation.z = prop.broken < 0 ? 0 : -timberAngle((s.tick - prop.broken) / 60)
        if (pull) {
          reach.position.x = s.player.x
          reach.scale.setScalar(s.attractRadius)
        }
        for (let e of s.events)
          window.log.push([t, e.type, e.message || e.bladeStep || '', Math.round(e.power * 10) / 10])
        const center = ['crosscut', 'spin', 'crescendo', 'wake'].includes(name) ? -1 : 0
        const high = ['finisher', 'risingcut', 'plunge', 'fifth', 'fourth', 'crescendo'].includes(name)
        // The airborne practice dummy rises above Liv's head. Keep its top
        // and the planted feet in frame even at the apex of the launcher.
        const airborne = high && sceneData.linked
        const moving = name === 'rush' || name === 'slide' || name === 'afterimage'
        const focus = moving ? s.player.x * 0.44 : center
        cam.position.set(
          focus + (wide ? 0.89 : 1.04) + 0.24 * Math.sin(t * 0.022),
          wide ? 4.1 : 3.26,
          (wide ? 7.04 : airborne ? 6.37 : 5.82) - (0.24 * t) / sceneData.len,
        )
        cam.lookAt(focus, airborne ? 1.58 : high ? 1.34 : 1.13, 0)
        if (sceneData.rank) {
          const u = t / sceneData.len,
            side = sceneData.rank === 3
          cam.position.set(
            side ? -2.8 + 1.7 * u : sceneData.rank === 1 ? -1.65 + 1.4 * u : 1.55 - u,
            side ? 5.5 : sceneData.rank === 4 ? 2.45 : 3.58,
            side ? 5.45 : 6.14 - 0.42 * u,
          )
          cam.lookAt(-0.08, 1.02, side ? -0.69 : 0.08)
        }
        actor.sync(s, 1 / 60, cam)
        targets(s, t)
        renderer.render(scene, cam)
        let output = renderer.domElement
        const { player } = s
        const guns = ['carousel', 'quick', 'harness'].includes(name)
        const motion = ['dash', 'rush', 'afterimage', 'slide', 'slip'].includes(name)
        const hit = window.log.findLast((e) => e[1] === 'hit')
        const edge = ['keen', 'reachblade', 'iaido'].includes(name)
        if (
          motion ||
          guns ||
          edge ||
          pull ||
          ['shelter', 'forester', 'salvage', 'quarry', 'splinter', 'backlash'].includes(name)
        ) {
          output = hud
          ctx.drawImage(renderer.domElement, 0, 0)
          const value = guns
            ? (s.currentWeapon === 'smg' ? 'SMG' : 'Pistol') +
              '   /   ' +
              (player.reloadTimer
                ? 'Reload   ' + Math.round(100 * s.reloadProgress) + '%'
                : player.magazine + ' rounds')
            : name === 'afterimage'
              ? 'Dash   /   ' + (player.dashCooldown > 0 ? player.dashCooldown.toFixed(2) + ' s' : 'Ready')
              : name === 'slip'
                ? 'Protection   /   ' + player.invulnerable.toFixed(2) + ' s'
                : name === 'rush'
                  ? 'Speed rating   /   ' + (s.tailwind > s.tick ? '+18%' : 'Base')
                  : name === 'slide'
                    ? 'Slide   /   ' + Math.max(0, Math.min(14, t - 21)) + ' of 14 ticks'
                    : name === 'dash'
                      ? 'Dash   /   ' + (player.x + 1.9).toFixed(2) + ' m'
                      : edge
                        ? (name === 'iaido'
                            ? 'Draw  +0.60 m'
                            : name === 'keen'
                              ? 'Moon Edge  +14%'
                              : 'Long Arc  +0.48 m') + (hit ? '   /   ' + hit[3] + ' damage' : '')
                        : pull
                          ? s.attractRadius.toFixed(2) + ' m  /  ' + (6 - s.activePickups.length) + ' of 6 runes'
                          : name === 'shelter'
                            ? s.player.health + ' HP' + (s.player.invulnerable > 0 ? '   /   Protected' : '')
                            : name === 'forester'
                              ? s.timberHits
                                ? 'Trunk impact'
                                : prop.broken < 0
                                  ? 'Timber   ' + (5 - prop.damage) + ' / 5'
                                  : 'Timber   0 / 5'
                              : name === 'salvage'
                                ? 'Guard   ' + Math.floor(s.player.guard) + (prop.damage ? '   /   +4 on impact' : '')
                                : name === 'backlash'
                                  ? t < 21
                                    ? 'Airborne'
                                    : s.activeEnemies.length
                                      ? 'Wing lost   /   ×1.5'
                                      : 'Finishing shot'
                                  : name === 'quarry'
                                    ? 'Fragments   /   3 m   ×2'
                                    : 'Fragments   /   2 m'
          ctx.font = 'bold 17px sans-serif'
          ctx.fillStyle = '#061521e0'
          ctx.fillRect(14, 14, ctx.measureText(value).width + 26, 34)
          ctx.fillStyle = '#a1f3e5'
          ctx.fillText(value, 27, 37)
        }
        if (sceneData.rank) {
          output = hud
          ctx.drawImage(renderer.domElement, 0, 0)
          pairedHUD(ctx, sceneData, cam, t, T)
        }
        t++
        return output.toDataURL('image/jpeg', 0.965).split(',')[1]
      }
    })
    for (const id of process.argv.slice(2)) {
      const start = Date.now(),
        [len, coverFrame] = await p.evaluate((id) => window.start(id), id)
      const file = 'public/media/' + id
      const ff = spawn(
        'ffmpeg',
        [
          '-v',
          'error',
          '-y',
          '-threads',
          '1',
          '-f',
          'image2pipe',
          '-c:v',
          'mjpeg',
          '-framerate',
          '60',
          '-i',
          '-',
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-threads',
          '2',
          '-pix_fmt',
          'yuv420p',
          '-g',
          '30',
          '-crf',
          '17',
          '-movflags',
          '+faststart',
          '-an',
          file + '.part.mp4',
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      )
      const done = once(ff, 'exit')
      for (let i = 0; i < len; i++) {
        const data = Buffer.from(await p.evaluate(() => window.frame()), 'base64')
        if (!ff.stdin.write(data)) await once(ff.stdin, 'drain')
        if (i === 21) console.log(id, Date.now() - start, 'ms for first 22 frames')
      }
      ff.stdin.end()
      if ((await done)[0] !== 0) throw Error(id)
      fs.renameSync(file + '.part.mp4', file + '.mp4')
      const still = coverFrame ?? { 'twin-grip': 22, 'rolling-belt': 42, crossfire: 28, 'last-click': 48 }[id] ?? 0
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-ss',
        String(still / 60),
        '-i',
        file + '.mp4',
        '-frames:v',
        '1',
        file + '.webp',
      ])
      console.log(id, len, Date.now() - start, JSON.stringify(await p.evaluate(() => window.log)).slice(0, 480))
    }
  } finally {
    await b.close()
  }
})()
