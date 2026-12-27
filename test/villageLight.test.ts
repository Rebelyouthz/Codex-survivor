import test from 'node:test'
import assert from 'node:assert/strict'
import { type BufferGeometry, InstancedMesh, Mesh, Scene, type ShaderMaterial } from 'three'
import { World } from '../src/world.ts'
import { BRIDGES, MILL } from '../src/campBrook.ts'
import { GUIDE_LAMPS, MILL_PADDLES, MILL_SPEED } from '../src/routeView.ts'

test('light from the posts reaches the actual forks without new light meshes or a second ground pass', t => {
  const scene = new Scene(), world = new World(scene)
  t.after(() => world.dispose())
  world.setBiome('hideout', 11)
  const ground = scene.getObjectByName('terrain') as Mesh
  const { position, lanternSpill } = ground.geometry.attributes
  assert.ok(lanternSpill && lanternSpill.count === position.count)
  const intensity = (x: number,z: number) => {
    let peak = 0
    for (let i=0;i<position.count;i++) {
      if ((position.getX(i)-x)**2+(position.getZ(i)-z)**2<.46**2)
        peak = Math.max(peak,lanternSpill.getX(i))
    }
    return peak
  }
  for (const [x,z] of GUIDE_LAMPS) assert.ok(intensity(x,z) > .67)
  for (const side of [-1,1]) for (const end of [-1,1])
    assert.ok(intensity(BRIDGES[0]+side,MILL.z+end*1.25) > .67)
  assert.equal(intensity(0,0),0)
  assert.equal(intensity(0,-18),0)
  const bank = scene.getObjectByName('mill-banks')!
  assert.ok(bank.children.every(m => m instanceof InstancedMesh))
  assert.ok(bank.children.length <= 5)
  world.setBiome('salisbury')
  const field = scene.getObjectByName('terrain') as Mesh
  assert.equal(field.geometry.attributes.lanternSpill,undefined)
})

test('the paddle wash runs at the actual wheel speed and turns off with the mill', t => {
  const scene = new Scene(), world = new World(scene)
  t.after(() => world.dispose())
  world.setBiome('hideout',11)
  const brook = scene.getObjectByName('brook') as Mesh<BufferGeometry, ShaderMaterial>
  const wheel = scene.getObjectByName('mill-wheel')!
  const { working } = brook.material.uniforms
  assert.ok(brook.material.fragmentShader.includes((MILL_SPEED*MILL_PADDLES).toFixed(3)))
  assert.equal(working.value,0)
  for (const stash of [1,2,3,0]) {
    world.setBuildings({stash})
    world.update(10+stash)
    assert.equal(working.value,Number(wheel.visible))
    if (stash) assert.equal(wheel.rotation.z,(10+stash)*MILL_SPEED)
  }
})

test('each working chimney keeps all its smoke in one quad batch after construction', t => {
  const scene = new Scene(), world = new World(scene)
  t.after(() => world.dispose())
  world.setBiome('hideout',11)
  world.setBuildings({hearth:3,forge:4,home:4})
  for (const [site,count] of [['forge',7],['home',5],['hearth',5]] as const) {
    const stack = scene.getObjectByName(site)!
    const plumes = stack.children.filter(part => part.name === 'Chimney smoke')
    assert.equal(plumes.length,1)
    assert.equal((plumes[0] as Mesh).geometry.getIndex()!.count,count*6)
    assert.ok(plumes[0].userData.live)
  }
})
