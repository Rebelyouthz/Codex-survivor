import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { loadSun } from './sunBody.ts'

function paving() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  let seed = 39
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  c.fillStyle = '#25252c'
  c.fillRect(0, 0, 1024, 1024)
  for (let y = 0; y < 8; y++)
    for (let x = -1; x < 5; x++) {
      const u = x * 256 + (y % 2) * 128,
        v = y * 128
      c.fillStyle = 'hsl(32,14%,' + (38 + rand() * 12) + '%)'
      c.beginPath()
      c.roundRect(u + 2, v + 2, 252, 124, 3 + rand() * 9)
      c.fill()
      c.strokeStyle = '#c2abad'
      c.lineWidth = 1.5
      c.stroke()
      for (let i = 0; i < 36; i++) {
        c.fillStyle = 'rgba(12,10,8,' + rand() * 0.09 + ')'
        c.fillRect(u + 3 + rand() * 200, v + rand() * 115, rand() * 49, rand() * 8)
      }
    }
  const im = c.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < im.data.length; i += 4) {
    const n = (rand() - 0.5) * 36
    for (let j = 0; j < 3; j++) im.data[i + j] += n
  }
  c.putImageData(im, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
// Floor inlays. The carpet marks the way, the paired wings mark the priests,
// the rings of the astrolabe are the king's.
function inlay(stage: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.translate(512, 512)
  const gold = '#e8b665',
    ink = '#13242b',
    light = '#ffedb2'
  function disk(r: number, fill: string, w = 3) {
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
    c.lineWidth = w
    c.strokeStyle = gold
    c.stroke()
  }
  function wedge(n: number, r: number, deep: number, width: number, fill: string) {
    c.save()
    c.fillStyle = fill
    c.strokeStyle = gold
    c.lineWidth = 2
    for (let j = 0; j < n; j++) {
      c.rotate((Math.PI * 2) / n)
      c.beginPath()
      c.moveTo(-width, r)
      c.lineTo(0, r - deep)
      c.lineTo(width, r)
      c.lineTo(0, r - 4)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.restore()
  }
  if (!stage) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      for (let row = -12; row < 12; row++) {
        const y = row * 44
        c.fillStyle = ink
        c.fillRect(100, y, 47, 44)
        c.strokeStyle = gold
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(100, y)
        c.lineTo(135, y)
        c.lineTo(135, y + 32)
        c.lineTo(115, y + 32)
        c.lineTo(115, y + 15)
        c.lineTo(124, y + 15)
        c.stroke()
      }
      c.restore()
    }
    disk(117, ink)
    wedge(24, 111, 40, 10, gold)
    disk(62, '#924b32')
    disk(40, gold)
  } else if (stage === 1) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      for (let j = 0; j < 21; j++) {
        const u = 85 + 18 * j,
          v = -25 - 0.00053 * u * u
        c.beginPath()
        c.moveTo(u, v)
        c.lineTo(u + 31, v - 9)
        c.lineTo(u + 12, 55 + v + 5 * (20 - j))
        c.quadraticCurveTo(u, 100 + v + 5 * (20 - j), u - 13, 70 + v + 5 * (20 - j))
        c.closePath()
        c.strokeStyle = gold
        c.lineWidth = 3
        c.fillStyle = j % 3 ? '#143b47' : '#254a52'
        c.fill()
        c.stroke()
      }
      c.restore()
    }
    disk(132, ink, 8)
    wedge(40, 123, 33, 7, gold)
    disk(84, '#86442c')
    disk(74, '#612622')
    disk(53, gold)
    disk(44, light)
  } else {
    disk(433, ink, 6)
    disk(410, '#122a31')
    wedge(96, 406, 30, 9, light)
    for (let i = 0; i < 36; i++) {
      c.rotate(Math.PI / 18)
      c.strokeStyle = gold
      c.lineWidth = i % 3 ? 2 : 5
      c.strokeRect(-11, 289, 22, 57)
      c.fillStyle = i % 3 ? gold : light
      c.fillRect(-6, 300 + (i % 3) * 12, 12, 15)
    }
    disk(267, ink, 5)
    wedge(16, 261, 175, 38, '#947345')
    disk(104, '#115457')
    wedge(16, 98, 51, 14, light)
    disk(39, gold)
    disk(32, '#55e4d7')
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const plate = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.65,
      metalness: 0.18,
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
    }),
  )
  plate.rotation.x = -Math.PI * 0.5
  plate.position.y = 0.024
  plate.receiveShadow = true
  return plate
}

export async function sunStage(scene: T.Scene, studio = false) {
  const bull = (await loadSun('lamassu')).scene
  const map = paving(),
    stone = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.14 })
  const teal = new T.MeshStandardMaterial({ color: 0x193239, metalness: 0.27, roughness: 0.48 })
  const gold = new T.MeshStandardMaterial({ color: 0xd5994b, roughness: 0.38, metalness: 0.48 })
  const lamp = new T.MeshBasicMaterial({ color: 0xffe6a1 })
  const grid = new Map<T.Material, T.BufferGeometry[]>()
  function put(mat: T.Material, geom: T.BufferGeometry, x: number, y: number, z: number, angle = 0) {
    geom.rotateY(angle)
    geom.translate(x, y, z)
    if (!grid.has(mat)) grid.set(mat, [])
    grid.get(mat)!.push(geom)
  }
  function block(mat: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) {
    const g = new T.BoxGeometry(w, h, d)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * (i < 8 ? d : w)) / 6, (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / 6)
    put(mat, g, x, y, z, a)
  }
  const gate = studio ? -5 : -9.6,
    span = studio ? 4.7 : 8.6
  block(stone, 0, -0.37, 0, span * 2 + 2, 0.74, 21)
  if (!studio) {
    // The wider portrait view sees the approach below the playable platform.
    // Carry the temple down to the near edge in the existing material batches.
    block(stone, 0, -1.92, 17, 26, .8, 15)
    for (let step = 0; step < 8; step++) {
      const z = 10.85 + .7 * step, y = -.18 * (step + 1)
      block(stone, 0, y - .18, z, 8.6, .36, .7)
      if (step % 2 === 0) block(gold, 0, y + .005, z + .26, 8.5, .012, .04)
      for (const sign of [-1, 1]) {
        block(teal, sign * 4.54, y, z, .5, .62, .7)
        block(gold, sign * 4.54, y + .32, z, .1, .03, .7)
      }
    }
    block(teal, 0, .012, 10.25, 19.2, .03, .4)
    for (const z of [10.08, 10.42]) block(gold, 0, .03, z, 19.2, .018, .035)
    for (let i = -7; i <= 7; i++)
      block(gold, i * .55, .032, 10.25, .14, .02, .14, Math.PI / 4)
  }
  for (const i of [1.32, 1.4, 3.8, 4, 6.6, 6.72, 7.3]) {
    put(gold, new T.RingGeometry(i, i + 0.038, 128).rotateX(-Math.PI / 2), 0, 0.009, 0)
  }
  for (let i = 0; i < 64; i++) {
    const a = (i / 32) * Math.PI
    block(gold, Math.sin(a) * 7, 0.017, Math.cos(a) * 7, 0.084, 0.013, i % 4 ? 0.22 : 0.49, a)
    if (i % 4 === 0) block(teal, Math.sin(a) * 3.9, 0.018, Math.cos(a) * 3.9, 0.19, 0.018, 0.19, a + Math.PI / 4)
  }
  const carpets = studio ? [] : [0, 1, 2].map(inlay)
  for (const c of carpets) scene.add(c)
  const shadows = 1024
  const sun = new T.DirectionalLight(0xffdfae, 3.65)
  sun.position.set(-5, 9, 6)
  sun.castShadow = true
  const d = studio ? 5 : 12
  Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 0.1, far: 35 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.018
  sun.shadow.mapSize.set(shadows, shadows)
  const rim = new T.DirectionalLight(0x84e8ff, 3.6)
  rim.position.set(1, 4, -7)
  const sky = new T.HemisphereLight(0xfff1de, 0x9399ba, 1.54)
  scene.add(sun, rim, sky)
  const fog = new T.FogExp2(0x172a36, studio ? 0.054 : 0.034)
  scene.background = fog.color
  scene.fog = fog
  const moon = new T.Mesh(new T.SphereGeometry(3, 48, 32), new T.MeshBasicMaterial({ color: 0xffc97a, fog: false }))
  moon.position.set(-7, 10, -36)
  scene.add(moon)
  for (let i = 0; i < 16; i++) {
    const l = 28 - i * 1.6
    block(stone, 0, i * 0.68, -24, l, 0.75, l * 0.68)
    block(gold, 0, i * 0.68 + 0.37, -24, l + 0.1, 0.054, l * 0.68 + 0.1)
  }
  block(teal, 0, 11.8, -24, 4, 2.4, 4)
  block(gold, 0, 13, -24, 5, 0.25, 5)
  for (let i = 0; i < 22; i++) block(stone, 0, i * 0.33 - 0.16, gate - 0.65 * i, 4.7, 0.34, 0.68)
  const light: T.PointLight[] = []
  const size = new T.Box3().setFromObject(bull)
  bull.position.sub(size.getCenter(new T.Vector3()))
  bull.position.y = -size.min.y
  for (const sign of [-1, 1]) {
    const pedestal = new T.Group()
    pedestal.add(bull.clone())
    pedestal.scale.setScalar((studio ? 2.45 : 3.85) / (size.max.y - size.min.y))
    pedestal.position.set(sign * span, 0.68, gate + 0.65)
    pedestal.rotation.y = -sign * 0.65
    scene.add(pedestal)
    block(teal, sign * span, 0.33, gate + 0.6, 3, 0.68, 3.6)
    block(gold, sign * span, 0.57, gate + 0.6, 3.12, 0.06, 3.68)
    for (const z of [gate - 2, gate + 5, gate + 10, gate + 15, gate + 20]) {
      const x = (span + 1.6) * sign
      block(stone, x, 3.4, z, 1.46, 7, 1.46)
      for (const y of [0.23, 0.7, 5.63, 6.6]) block(teal, x, y, z, 1.92, 0.56, 1.92)
      for (const y of [0.6, 1.04, 5.31, 5.9, 6.22]) block(gold, x, y, z, 1.98, 0.074, 1.98)
      block(stone, x, 7, z, 2, 1.1, 5.2)
      block(teal, x, 0.26, z, 2, 0.56, 5.2)
    }
    for (const z of [gate + 1.9, ...(studio ? [] : [-2, 5])]) {
      const x = (z === gate + 1.9 ? span - 1.6 : span + 0.46) * sign
      put(teal, new T.CylinderGeometry(0.13, 0.21, 1.14, 8), x, 0.57, z)
      put(gold, new T.CylinderGeometry(0.38, 0.115, 0.3, 12), x, 1.19, z)
      put(lamp, new T.SphereGeometry(0.21, 12, 10).scale(0.9, 1.92, 0.9), x, 1.49, z)
      const torch = new T.PointLight(0xff8125, 10, 6)
      torch.position.set(x, 1.8, z)
      scene.add(torch)
      light.push(torch)
    }
  }
  for (const [mat, list] of grid) {
    const m = new T.Mesh(mergeGeometries(list), mat)
    m.receiveShadow = true
    m.castShadow = mat === stone
    scene.add(m)
    list.forEach((g) => g.dispose())
  }
  if (!studio) {
    // Amber halos sit just above the bronze dishes. Sprites face the camera at every elevation.
    const source = document.createElement('canvas')
    source.width = source.height = 128
    const p = source.getContext('2d')!,
      glow = p.createRadialGradient(64, 64, 0, 64, 64, 64)
    glow.addColorStop(0, '#ffec92fd')
    glow.addColorStop(0.24, '#ff992395')
    glow.addColorStop(1, '#ff6a0900')
    p.fillStyle = glow
    p.fillRect(0, 0, 128, 128)
    const flame = new T.SpriteMaterial({
      map: new T.CanvasTexture(source),
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    for (const torch of light) {
      const halo = new T.Sprite(flame)
      halo.scale.set(2.34, 2.94, 1)
      halo.position.copy(torch.position)
      scene.add(halo)
    }
  }
  const dust = new T.BufferGeometry(),
    pts = []
  for (let i = 0; i < 1000; i++) pts.push(Math.sin(i * 37.4) * 12, (i * 7.45) % 14, Math.cos(i * 13.8) * 14 - 4)
  dust.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({ color: 0xffd690, size: 0.029, transparent: true, opacity: 0.73 }),
  )
  scene.add(stars)
  const vault = new T.Group()
  for (let j = 0; j < 3; j++) {
    const m = new T.Mesh(new T.TorusGeometry(3 + j * 0.58, 0.078, 8, 90), gold)
    m.position.set(0, 3, -12)
    vault.add(m)
  }
  const wall = new T.Mesh(new T.BoxGeometry(28, 16, 1), teal)
  wall.position.set(0, 6, -13)
  vault.add(wall)
  scene.add(vault)
  const haze = fog.density
  return (t: number, stage = 0, surveyDistance = 1) => {
    // Exponential fog otherwise obscures nearby objects on taller phones.
    fog.density = haze / Math.max(1, surveyDistance)
    light.forEach((l, i) => (l.intensity = 10 + Math.sin(8 * t + i) + 1.4 * Math.cos(17 * t + i)))
    stars.rotation.y = t * 0.016
    stars.position.y = 0.35 * Math.sin(t * 0.7)
    fog.color.setHex([0x182b39, 0x351b21, 0x0b2833][stage])
    carpets.forEach((c, i) => (c.visible = i === stage))
    vault.visible = stage > 0
    moon.visible = !stage
    rim.color.setHex([0x84e8ff, 0xff8844, 0x49ffdd][stage])
    sun.intensity = [3.65, 2.42, 2.06][stage]
  }
}
