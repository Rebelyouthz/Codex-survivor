import { PLOTS, plotPoint } from './campLayout.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function makeSurveyDesk() {
  const desk = new T.Group()
  desk.name = 'Nadir'
  // Under the west eave, opposite the notice board and clear of the steps.
  const plot = PLOTS.questboard
  const [x, z] = plotPoint(plot, -1.65, plot.depth / 2 + 0.52)
  desk.position.set(x, 0, z)
  desk.rotation.y = -plot.angle - 0.08
  const piles: T.BufferGeometry[][] = [[], [], [], []]
  function add(i: number, g: T.BufferGeometry, x: number, y: number, z: number, r = 0, a = 0) {
    piles[i].push(g.rotateZ(a).rotateY(r).translate(x, y, z))
  }
  function board(i: number, w: number, h: number, d: number, x: number, y: number, z: number, r = 0) {
    add(i, new T.BoxGeometry(w, h, d), x, y, z, r)
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) board(0, 0.085, 0.79, 0.085, s * 0.56, 0.36, t * 0.26)
    board(0, 0.07, 0.07, 0.61, s * 0.56, 0.24, 0)
    board(0, 1.27, 0.1, 0.07, 0, 0.68, s * 0.26)
    add(1, new T.CylinderGeometry(0.053, 0.053, 0.56, 10).rotateX(Math.PI / 2), s * 0.36, 0.869, 0, -0.08)
  }
  board(0, 1.42, 0.09, 0.75, 0, 0.77, 0)
  board(1, 0.8, 0.013, 0.51, 0, 0.823, 0, -0.08)
  for (let i = 0; i < 3; i++)
    add(2, new T.TorusGeometry(0.045 + i * 0.039, 0.005, 4, 22).rotateX(-Math.PI / 2), -0.08, 0.833, -0.03)
  board(2, 0.48, 0.008, 0.01, -0.02, 0.834, 0, 0.42)
  for (const y of [0.84, 1.1]) add(2, new T.CylinderGeometry(0.085, 0.124, 0.06, 8), -0.54, y, -0.15)
  add(3, new T.CylinderGeometry(0.074, 0.092, 0.225, 8), -0.54, 0.972, -0.15)
  add(2, new T.TorusGeometry(0.046, 0.009, 5, 12), -0.54, 1.17, -0.15)
  for (const s of [-1, 1]) add(1, new T.ConeGeometry(0.076, 0.224, 3), 0.52 + s * 0.078, 0.952, 0.07, 0.3, -s * 0.85)
  add(1, new T.ConeGeometry(0.075, 0.26, 3).rotateX(1.34), 0.52, 0.88, 0.12)
  piles.forEach((batch, i) => {
    const material =
      i === 3
        ? new T.MeshBasicMaterial({ color: 0xffe6a3 })
        : new T.MeshStandardMaterial({
            color: [0x683824, 0xf5dfaa, 0xb68746][i],
            metalness: i === 2 ? 0.54 : 0,
            roughness: 0.7,
          })
    const mesh = new T.Mesh(mergeGeometries(batch), material)
    mesh.castShadow = mesh.receiveShadow = true
    desk.add(mesh)
    batch.forEach((g) => g.dispose())
  })
  return desk
}
