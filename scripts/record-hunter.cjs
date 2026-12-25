const { chromium } = require('playwright'),
  fs = require('fs')
;(async () => {
  let b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-gl=angle',
      '--use-angle=gl-egl',
      '--ignore-gpu-blocklist',
    ],
  })
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } })
    p.on('pageerror', (e) => console.log(e.message))
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type()) && !m.text().includes('WebSocket')) console.log(m.text().slice(-110))
    })
    await p.route('**/studio', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"></body>' }))
    await p.goto('http://127.0.0.1:3163/studio')
    const ok = await p.evaluate(async () => {
      await import('/src/skinwalker.ts')
      const key = performance.getEntriesByType('resource').find((e) => e.name.includes('deps/three.js?')).name
      const T = await import(key)
      const { SkinwalkerView } = await import('/src/skinwalker.ts')
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
      const s = new T.Scene(),
        r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      r.setSize(832, 468)
      const cam = new T.PerspectiveCamera(29, 16 / 9, 0.05, 60)
      const canvas = document.createElement('canvas')
      canvas.width = 960
      canvas.height = 540
      const ctx = canvas.getContext('2d')
      const bodies = []
      const keylight = new T.DirectionalLight(0xffeddb, 3.8)
      keylight.position.set(-5, 7, 3)
      const back = new T.DirectionalLight(0x71edee, 4.2)
      back.position.set(1, 3, -5)
      s.add(keylight, back, new T.HemisphereLight(0xe1eefe, 0x82948d, 1.52))
      s.fog = new T.FogExp2(0x102634, 0.08)
      s.background = s.fog.color
      const ground = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ color: 0x26373e }))
      ground.rotation.x = -Math.PI * 0.5
      s.add(ground)
      for (let i = 0; i < 3; i++) {
        const a = new SkinwalkerView(),
          g = await new GLTFLoader().loadAsync('/media/skinwalker.glb')
        a.bind(g.scene, g.animations[0])
        bodies.push(a)
        s.add(a.root)
        const mark = new T.Mesh(new T.RingGeometry(1.14, 1.156, 64), new T.MeshBasicMaterial({ color: 0xbca577 }))
        mark.position.set((i - 1) * 2.59, 0.01, 0)
        mark.rotation.x = -Math.PI / 2
        s.add(mark)
        const shadow = new T.Mesh(
          new T.CircleGeometry(0.84, 32),
          new T.MeshBasicMaterial({ color: 0x060b10, opacity: 0.58, transparent: true }),
        )
        shadow.position.set((i - 1) * 2.59, 0.012, 0)
        shadow.rotation.x = -Math.PI / 2
        s.add(shadow)
      }
      window.sample = (frame) => {
        const t = frame / 60,
          j = 0,
          labels = ['SKINWALKER']
        for (const [i, a] of bodies.entries()) {
          const u = t - 1.42,
            wind = [0.54, 0.46, 0.83][i]
          const telegraph = u < 0 && u >= -wind ? -u : 0
          a.draw(
            {
              x: (i - 1) * 2.59,
              y: 0,
              z: 0,
              id: i,
              generation: 1,
              health: 1,
              maxHealth: 1,
              statusTime: 0,
              flash: 0,
              rakeStyle: i,
              swiping: !!telegraph,
              telegraph,
              followThrough: u < 0 ? 0 : Math.max(0, 0.42 - u),
            },
            -0.47 + Math.sin(t * 1.1) * 0.35,
            1 / 60,
            1,
          )
        }
        cam.position.set(0.1, 2.1, 8.65)
        cam.lookAt(0, 1.19, 0)
        r.render(s, cam)
        ctx.drawImage(r.domElement, 0, 0, 960, 540)
        const g = ctx.createLinearGradient(0, 0, 0, 540)
        g.addColorStop(0, '#030709ed')
        g.addColorStop(0.21, '#03070900')
        g.addColorStop(0.8, '#03070900')
        g.addColorStop(1, '#030709ee')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 960, 540)
        ctx.fillStyle = '#ffda91'
        ctx.font = 'bold 15px monospace'
        ctx.textAlign = 'left'
        ctx.fillText('0' + (j + 1) + '   /   ' + labels[j], 28, 33)
        ctx.textAlign = 'right'
        ctx.fillText('ZERO POINT   /   SALISBURY', 932, 33)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffefd6'
        ctx.font = 'bold 19px serif'
        ;['KLÖS', 'BAKHAND', 'DUBBELSLAG'].forEach((l, i) => ctx.fillText(l, 480 + (i - 1) * 268, 514))
        ctx.fillStyle = '#e7ae56'
        ctx.fillRect(0, 537, (960 * frame) / 158, 3)
        return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]
      }
      return true
    })
    console.log(ok)
    if (process.argv[2] === 'test') {
      for (let n of [0, 50, 235, 300, 656, 700, 756, 950])
        fs.writeFileSync('../gate/sample' + n + '.jpg', Buffer.from(await p.evaluate((n) => sample(n), n), 'base64'))
    } else {
      const ff = require('child_process').spawn(
        'ffmpeg',
        [
          '-v',
          'error',
          '-y',
          '-threads',
          '1',
          '-framerate',
          '60',
          '-f',
          'image2pipe',
          '-c:v',
          'mjpeg',
          '-i',
          '-',
          '-c:v',
          'libx264',
          '-crf',
          '16',
          '-threads',
          '2',
          '-preset',
          'veryfast',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          '-an',
          process.argv[2] || 'Anunnaki.mp4',
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      )
      for (let n = 0; n < 159; n++) {
        if (!ff.stdin.write(Buffer.from(await p.evaluate((n) => sample(n), n), 'base64')))
          await require('events').once(ff.stdin, 'drain')
        if (n % 100 === 0) console.log(n)
      }
      ff.stdin.end()
      await require('events').once(ff, 'exit')
    }
  } finally {
    await b.close()
  }
})()
