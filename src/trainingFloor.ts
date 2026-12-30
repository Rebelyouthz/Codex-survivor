import * as T from 'three'

// Retain the painted surface weakly across back-to-back visits. Each visit
// still owns and disposes its own GPU texture and shadow map.
let paving: WeakRef<HTMLCanvasElement> | undefined
function paintStone() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  let seed = 407
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  ctx.translate(512, 512)
  ctx.fillStyle = '#182127'
  ctx.fillRect(-512, -512, 1024, 1024)
  const tau = 2 * Math.PI
  for (let band = 0; band < 7; band++) {
    const n = band === 0 ? 1 : band * 6
    const phase = rand() * tau
    for (let i = 0; i < n; i++) {
      const a = phase + (i * tau) / n,
        end = a + tau / n
      ctx.beginPath()
      ctx.arc(0, 0, (band + 1) * 78, a, end)
      ctx.arc(0, 0, band * 78, end, a, true)
      ctx.closePath()
      ctx.fillStyle = 'hsl(' + (186 + rand() * 22) + ' 12% ' + (27 + rand() * 10) + '%)'
      ctx.fill()
      ctx.strokeStyle = '#121d20'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.strokeStyle = '#b9cac759'
      ctx.lineWidth = 0.85
      ctx.stroke()
    }
  }
  for (const r of [72, 82, 227, 235, 300, 306, 373, 382, 388]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, tau)
    ctx.strokeStyle = '#201d19'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.lineWidth = r === 306 ? 3 : 1.6
    ctx.strokeStyle = '#e7b577'
    ctx.stroke()
  }
  for (let i = 0; i < 64; i++) {
    ctx.rotate(tau / 64)
    ctx.beginPath()
    ctx.moveTo(0, 311)
    ctx.lineTo(-6, 323)
    ctx.lineTo(0, i % 8 === 0 ? 367 : 335)
    ctx.lineTo(6, 323)
    ctx.closePath()
    ctx.fillStyle = i % 8 ? '#283c3c' : '#f1bd76'
    ctx.fill()
    ctx.strokeStyle = '#c39855'
    ctx.stroke()
    if (i % 8 === 0) {
      ctx.beginPath()
      ctx.moveTo(-9, 55)
      ctx.lineTo(0, 19)
      ctx.lineTo(9, 55)
      ctx.lineTo(0, 46)
      ctx.closePath()
      ctx.fillStyle = '#b99561'
      ctx.fill()
    }
  }
  for (let j = 0; j < 6000; j++) {
    const x = rand() * 1024 - 512,
      y = rand() * 1024 - 512
    ctx.fillStyle = j % 3 ? '#131a1c33' : '#fff3d922'
    ctx.fillRect(x, y, rand() * 4, rand() * 2)
  }
  const pixels = ctx.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const k = (rand() - 0.5) * 31
    for (let j = 0; j < 3; j++) pixels.data[i + j]! += k
  }
  ctx.putImageData(pixels, 0, 0)
  paving = new WeakRef(canvas)
  return canvas
}

function floor() {
  const map = new T.CanvasTexture(paving?.deref() ?? paintStone())
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = new T.Mesh(
    new T.CircleGeometry(7.5, 96),
    new T.MeshStandardMaterial({ map, roughness: 0.83, metalness: 0.18, bumpMap: map, bumpScale: 0.14 }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  return mesh
}

/** Shared by the guard drill and the weapon workshop. Temporary figures
 * are detached by their owners before the floor is taken apart. */
export class TrainingFloor {
  readonly scene = new T.Scene()
  private readonly sunlight = new T.DirectionalLight(0xffdfae, 3.8)
  private readonly stone = floor()

  constructor() {
    this.scene.background = new T.Color(0x07141d)
    this.scene.fog = new T.FogExp2(0x09212c, 0.055)
    this.sunlight.position.set(-5, 9, 3)
    this.sunlight.castShadow = true
    this.sunlight.shadow.mapSize.set(1024, 1024)
    this.sunlight.shadow.normalBias = 0.018
    this.sunlight.shadow.bias = -0.0002
    const rim = new T.DirectionalLight(0x93deff, 3.5)
    rim.position.set(1, 3, -4)
    this.scene.add(this.sunlight, rim, new T.HemisphereLight(0xb7e6ff, 0xd39872, 1.15), this.stone)
    // Repeated bronze-banded boundary stones, one draw for each material.
    const rock = new T.InstancedMesh(
      new T.CylinderGeometry(0.24, 0.34, 1, 7),
      new T.MeshStandardMaterial({ color: 0x435155, roughness: 0.95 }),
      40,
    )
    const band = new T.InstancedMesh(
      new T.CylinderGeometry(0.29, 0.3, 0.072, 7),
      new T.MeshStandardMaterial({ color: 0xb18543, metalness: 0.48, roughness: 0.48 }),
      80,
    )
    const lamp = new T.InstancedMesh(new T.OctahedronGeometry(0.15), new T.MeshBasicMaterial({ color: 0xffe6a1 }), 10)
    const pose = new T.Object3D()
    for (let i = 0; i < 40; i++) {
      const a = (2 * Math.PI * i) / 40,
        x = 6.55 * Math.cos(a),
        z = 6.55 * Math.sin(a),
        h = (i % 4 === 0 ? 2.45 : 0.83) + 0.18 * Math.cos(i * 13)
      pose.position.set(x, h * 0.5, z)
      pose.rotation.y = a
      pose.scale.set(1, h, 1)
      pose.updateMatrix()
      rock.setMatrixAt(i, pose.matrix)
      pose.scale.setScalar(1)
      for (let j = 0; j < 2; j++) {
        pose.position.y = h - 0.08 - 0.21 * j
        pose.updateMatrix()
        band.setMatrixAt(i * 2 + j, pose.matrix)
      }
      if (i % 4 === 0) {
        pose.position.y = h + 0.16
        pose.scale.y = 1.7
        pose.updateMatrix()
        lamp.setMatrixAt(i / 4, pose.matrix)
      }
    }
    this.scene.add(rock, band, lamp)
  }

  dispose() {
    this.sunlight.shadow.dispose()
    this.stone.material.map?.dispose()
    for (const obj of this.scene.children)
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
        if (obj instanceof T.InstancedMesh) obj.dispose()
      }
  }
}
