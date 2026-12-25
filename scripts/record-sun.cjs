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
      r.shadowMap.enabled = false
      r.shadowMap.type = T.PCFSoftShadowMap
      const cam = new T.PerspectiveCamera(32, 16 / 9, 0.05, 90)
      const canvas = document.createElement('canvas')
      canvas.width = 960
      canvas.height = 540
      const ctx = canvas.getContext('2d')
      const stage = await sunStage(s, true),
        bodies = []
      cam.position.set(.35,3.55,11.86);cam.lookAt(0,1.56,0)
      stage(0)
      r.render(s,cam)
      const backdrop=document.createElement('canvas')
      backdrop.width=960;backdrop.height=540;backdrop.getContext('2d').drawImage(r.domElement,0,0)
      for(const o of s.children)if(!o.isLight)o.visible=false
      s.background=new T.CanvasTexture(backdrop);s.background.colorSpace=T.SRGBColorSpace
      for (const [i, k] of roles.entries()) {
        const a = new SunBody(await loadSun(k), k)
        bodies.push(a)
        s.add(a.root)
        a.root.position.x = (i - 1) * 3.18
        const shade=new T.Mesh(new T.CircleGeometry(i===2?1.12:.7,48),new T.MeshBasicMaterial({color:0x070806,transparent:true,opacity:.48}))
        shade.position.set(a.root.position.x,.03,0);shade.rotation.x=-Math.PI*.5;s.add(shade)
      }
      const cues = [0,119,215,359,517,600],
        labels = ['GÅNG', 'FÖRFLYTTNING', 'ANGREPP I', 'ANGREPP II', 'TRÄFF', 'DÖD']
      window.sample = (frame) => {
        const t = frame / 60,
          j = cues.findLastIndex((i) => i <= frame), m = moves[j]
        for (const [i,a] of bodies.entries()){
         if(frame===cues[j]){
           a.play(m,[[.99,2.4,2.86],[.63,2.1,2.48],[1.35,2.28,2.37],[1.43,2.53,2.55],[.75,1.35,1.27],[1.68,3.05,3.58]][j][i],frame===0?0:.19)
           if(j===4)a.flash('body')
         }
         a.root.rotation.y=[.21,-.19,-.71][i]+Math.sin(.77*t+i)*.12
         a.update(1/60)
        }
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
        ctx.fillRect(0, 537, (960 * frame) / 824, 3)
        return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]
      }
      return true
    })
    console.log(ok)
    if (process.argv[2] === 'test') {
      for (let n of [0, 50, 235, 300, 656, 700, 756, 810])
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
      for (let n = 0; n < 825; n++) {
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
