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
      const { SunBody, loadSun, roles, moves } = await import('/src/sunBody.ts')
      const key = performance.getEntriesByType('resource').find((e) => e.name.includes('deps/three.js?')).name
      const T = await import(key)
      const { sunStage } = await import('/src/sunStage.ts')
      const s = new T.Scene(),
        r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      r.setSize(960, 540)
      r.shadowMap.enabled = true
      r.shadowMap.type = T.PCFSoftShadowMap
      const cam = new T.PerspectiveCamera(32, 16 / 9, 0.05, 90)
      const canvas = document.createElement('canvas')
      canvas.width = 960
      canvas.height = 540
      const ctx = canvas.getContext('2d')
      const stage = await sunStage(s, true),
        bodies = []
      for (const [i, k] of roles.entries()) {
        const a = new SunBody(await loadSun(k), k)
        bodies.push(a)
        s.add(a.root)
        a.root.position.x = (i - 1) * 2.65
      }
      const cues = [0, 125, 235, 404, 560, 656, 756],
        labels = ['GÅNG', 'LÖPNING', 'ANGREPP I', 'ANGREPP II', 'TRÄFF', 'TRÄFF  ·  ARM', 'FALL']
      window.sample = (frame) => {
        const t = frame / 60,
          j = cues.findLastIndex((i) => i <= frame),
          m = moves[Math.min(5, j === 5 ? 4 : j)]
        stage(t)
        for (const [i, a] of bodies.entries()) {
          if (frame === cues[j]) {
            a.play(m, j < 2 ? 0 : j === 2 ? 2.75 : j === 3 ? 2.54 : j === 6 ? 3.53 : 1.55)
            if (j === 4 || j === 5) a.flash(j === 4 ? 'body' : 'left')
            if (j === 5) a.detach('left', s, 2.1)
          }
          a.root.rotation.y =
            -0.36 + Math.sin(0.86 * t) * 0.46 + (j === 5 ? 0.63 * Math.sin((Math.PI * (frame - 656)) / 100) : 0)
          a.update(1 / 60)
        }
        const drop = Math.min(1, Math.max(0, (frame - 800) / 147))
        cam.position.set(Math.sin(t * 0.51) * 1.25, 2.45 + drop * 3.1, 9.83 - drop * 0.63)
        cam.lookAt(0, 1.64 - drop * 0.89, 0)
        r.render(s, cam)
        ctx.drawImage(r.domElement, 0, 0)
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
        ctx.fillText('ZERO POINT   /   SOLPORTEN', 932, 33)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffefd6'
        ctx.font = 'bold 19px serif'
        ;['KULTIST', 'KULTLEDARE', 'ANUNNAKI'].forEach((l, i) => ctx.fillText(l, 480 + (i - 1) * 268, 514))
        ctx.fillStyle = '#e7ae56'
        ctx.fillRect(0, 537, (960 * frame) / 993, 3)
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
      for (let n = 0; n < 994; n++) {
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
