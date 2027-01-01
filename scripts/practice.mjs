// The targets only replace rendering. Collision, health, timing and impulses come from CombatSim.
export function practice(T, scene, actor) {
  const targets = []
  const timber = 0x8c4a24,
    linen = 0xf2cc88,
    iron = 0x354449,
    red = 0xad3224
  function make() {
    const root = new T.Group(),
      body = new T.Group(),
      arm = new T.Group(),
      head = new T.Group()
    scene.add(root)
    root.add(body)
    body.add(head, arm)
    arm.position.y = 1.38
    head.position.y = 1.79
    const bag = new T.MeshStandardMaterial({ color: linen, roughness: 0.92 })
    const part = (group, shape, color, x, y, z = 0, tilt = 0, rx = 0) => {
      const mesh = new T.Mesh(
        shape,
        typeof color === 'number' ? new T.MeshStandardMaterial({ color, roughness: 0.77 }) : color,
      )
      mesh.position.set(x, y, z)
      mesh.rotation.set(rx, 0, tilt)
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)
      return mesh
    }
    const rod = (g, r, l, paint, x, y, z = 0, turn = 0) =>
      part(g, new T.CylinderGeometry(r, r, l, 14), paint, x, y, z, turn)
    const pad = (g, r, l, x, y) => part(g, new T.CapsuleGeometry(r, l, 5, 14), bag, x, y)
    const half = Math.PI * 0.5
    for (let i = 0; i < 3; i++) {
      let b = part(root, new T.BoxGeometry(0.8, 0.095, 0.15), timber, 0, 0.063)
      b.rotation.y = (i * Math.PI) / 3
    }
    rod(body, 0.103, 1.76, timber, 0, 0.92)
    for (const h of [0.14, 0.18, 0.58, 0.61, 0.65, 1.58]) rod(body, 0.122, 0.034, iron, 0, h)
    rod(arm, 0.084, 1.56, timber, 0, 0, 0, half)
    for (let s of [-1, 1]) {
      rod(arm, 0.121, 0.32, bag, s * 0.548, 0, 0, half)
      for (let i of [0.435, 0.473, 0.662]) rod(arm, 0.131, 0.026, red, s * i, 0, 0, half)
      rod(arm, 0.099, 0.063, iron, s * 0.755, 0, 0, half)
    }
    const torso = pad(body, 0.331, 0.326, 0, 1.14)
    torso.scale.z = 0.82
    pad(head, 0.218, 0.088, 0, 0)
    rod(head, 0.226, 0.103, red, 0, 0.046)
    for (const x of [-0.08, 0.08]) part(head, new T.BoxGeometry(0.045, 0.065, 0.028), iron, x, 0.05, 0.21)
    for (const y of [0.81, 1.47])
      for (let i = 0; i < 3; i++)
        rod(body, 0.312 - i * 0.014, 0.024, i === 1 ? timber : iron, 0, y + (y > 1 ? 1 : -1) * i * 0.022)
    for (let i = 0; i < 5; i++)
      part(
        body,
        new T.CylinderGeometry(0.293 - i * 0.058, 0.293 - i * 0.058, 0.027, 32),
        [iron, linen, red, linen, red][i],
        0,
        1.152,
        0.271 + i * 0.017,
        0,
        half,
      )
    for (const side of [-1, 1]) {
      const wing = new T.Group()
      body.add(wing)
      wing.position.set(side * 0.24, 1.45, -0.08)
      for (let i = 0; i < 6; i++)
        part(
          wing,
          new T.BoxGeometry(0.115, 0.62 - i * 0.044, 0.043),
          i % 2 ? 0xa05e28 : linen,
          side * (0.21 + i * 0.077),
          0.29 - i * 0.094,
          0,
          side * (-0.54 - 0.15 * i),
        )
      wing.name = 'fin'
    }
    return { root, body, bag, arm, head, last: 0 }
  }
  for (let i = 0; i < 4; i++) targets.push(make())
  actor.effects.blood = 0
  return (s, t) => {
    // sync restores nonempty batches every tick. Hide the source rigs
    // and their wounds after sync so only the practice targets appear.
    for (const batch of actor.foes.batches) batch.visible = false
    actor.impacts.visible = false
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i],
        { root, body, bag, arm, head } = target
      if (!t) {
        target.id = undefined
        target.dead = 0
        target.last = -90
      }
      const e = s.activeEnemies.find((a) => !a.bug && a.id === target.id)
      if (!e) {
        if (target.id !== undefined && !target.dead) target.dead = t
        root.visible = !!target.dead && t - target.dead < 31
        if (root.visible) body.rotation.x = -1.52 * Math.min(1, ((t - target.dead) / 24) ** 2)
      }
    }
    for (const e of s.activeEnemies) {
      if (e.bug) continue
      const a = targets.find((a) => a.id === e.id) ?? targets.find((a) => a.id === undefined)
      if (!a) continue
      const { root, body, bag, head, arm } = a
      a.id = e.id
      root.visible = true
      for (const ev of s.events) if (ev.type === 'hit' && ev.targetId === e.id) a.last = t
      const dt = (t - a.last) / 60,
        bend = Math.sin(dt * 24) * Math.exp(-dt * 5),
        side = e.x < s.player.x ? -1 : 1
      root.position.set(e.x, e.z, e.y)
      root.rotation.y = -side * 0.64
      const swing = e.telegraph > 0 ? Math.sin((Math.min(1, e.telegraph * 4) * Math.PI) / 2) : 0
      body.rotation.set(-bend * 0.47 - 0.22 * swing, side * bend * 0.31, -side * bend * 0.18)
      head.rotation.z = side * bend * 0.54
      arm.rotation.y = side * (0.68 * swing - 0.54 * bend)
      for (const part of body.children)
        if (part.name === 'fin') {
          part.visible = e.kind === 'wing'
          part.rotation.y = Math.sign(part.position.x) * 0.5 * Math.sin(t * 0.51)
        }
      bag.color.setHex(
        e.statusTime > 0 ? ({ ice: 0x68cde7, fire: 0xff6929, electric: 0xb6b8ff }[e.statusElement] ?? linen) : linen,
      )
      bag.emissive.setHex(0xff9f40)
      bag.emissiveIntensity = Math.max(0, 1 - dt * 7) * 1.6
    }
  }
}
