import {
  type Mason,
  type Survey,
  bone,
  brass,
  copper,
  gold,
  iron,
  oak,
  PI,
  pitch,
  rope,
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'

/** Inset studs, never another billboard over the floor. */
export function compass(p: Mason, x: number, z: number, r: number, count: number, metal: number, notch: number, day = 4) {
  for (let i = 0; i < count; i++) {
    const t = (i * turn) / count
    p.arc('metal', metal, x, z, t, r, -0.029, ((r * turn) / count) * 0.988, 0.033, r * 0.065)
    p.arc(
      'metal',
      i % day === 0 ? notch : metal,
      x,
      z,
      t,
      r * 0.873,
      -0.027,
      i % day === 0 ? 0.086 : 0.043,
      0.038,
      r * (i % day === 0 ? 0.18 : 0.089),
    )
  }
}

/** Mortised piers, paired string courses and individually cut voussoirs. */
export function arch(
  p: Mason,
  color: number,
  trim: number,
  width: number,
  spring: number,
  band: number,
  depth: number,
  segments = 11,
) {
  const r = width * 0.5,
    shelf = 1.44 * band
  for (const sign of sides) {
    const x = r * sign
    p.add('block', color, x, spring * 0.5, 0, band, spring, depth)
    p.add('slab', color, x, 0.13, 0, shelf, 0.33, depth + 0.2)
    p.add('block', trim, x, spring, 0, shelf, 0.12, depth + 0.16)
    p.add('block', trim, x, spring - 0.109, 0, band + 0.09, 0.07, depth + 0.09)
  }
  for (let i = 0; i < segments; i++) {
    const a = PI * ((i + 0.5) / segments - 0.5),
      key = i * 2 === segments - 1
    p.add(
      'slab',
      key ? trim : color,
      r * sin(a),
      spring + r * cos(a),
      0,
      (1.116 * r * PI) / segments,
      key ? band * 1.52 : band * 1.08,
      key ? depth + 0.19 : depth,
      0,
      -a,
    )
  }
}

/** A drum, a bronze flywheel or a measuring circle seen in elevation. */
export function spokes(p: Mason, r: number, teeth: number, rim: number, hub: number) {
  p.add('ring', rim, 0, 0, 0, r * 2, r * 2, r * 2.7)
  p.add('drum', hub, 0, 0, 0.03, 0.35 * r, 0.33 * r, 0.35 * r, 0, 0, PI / 2)
  for (let i = 0; i < teeth; i++) {
    const t = (i * turn) / teeth
    p.add('metal', rim, sin(t) * r * 0.51, cos(t) * r * 0.51, 0, 0.065 * r, 0.86 * r, 0.118 * r, 0, -t)
  }
}

export function marker(p: Mason, x: number, z: number, h: number, tint: number = 0xffbd70) {
  p.add('drum', iron, x, h * 0.43, z, 0.132, h * 0.9, 0.132)
  p.add('drum', brass, x, h - 0.14, z, 0.316, 0.073, 0.316)
  p.add('light', tint, x, h, z, 0.149, 0.206, 0.149, 0.57)
  p.add('cone', iron, x, h + 0.19, z, 0.391, 0.17, 0.391)
  p.add('drum', gold, x, h + 0.272, z, 0.062, 0.1, 0.062)
  p.lamp(tint, x, h, z, 6.8, 4.7)
}

/** Catenary from one mooring to the next. */
export function line(
  p: Mason,
  color: number,
  x: number,
  y: number,
  z: number,
  bx: number,
  by: number,
  bz: number,
  sag: number,
  w = 0.038,
  n = 9,
) {
  let a = x,
    b = y,
    c = z
  for (let i = 1; i <= n; i++) {
    const f = i / n,
      u = x + (bx - x) * f,
      v = y + (by - y) * f - 4 * sag * f * (1 - f),
      j = z + (bz - z) * f
    p.bar('pipe', color, a, b, c, u, v, j, w)
    a = u
    b = v
    c = j
  }
}

/** Remnants of an old paving. A raised lip lies outside the road. */
export function flagstones(s: Survey, base: number, light: number, trim: number) {
  s.path(0.94, (p, i) => {
    const bend = 0.184 * sin(i * 0.36)
    for (const sign of sides) {
      p.add(
        'block',
        s.random() > 0.72 ? light : base,
        sign * 0.564 + bend,
        -0.058,
        0,
        1.102,
        0.067,
        0.88 + 0.04 * s.random(),
        0.017 * cos(i),
      )
      if (s.random() > 0.29) p.add('block', trim, sign * 1.236 + bend, -0.047, 0, 0.191, 0.08, 0.891)
      if (i % 6 === 2) p.add('metal', brass, sign * 1.235 + bend, -0.007, 0, 0.091, 0.012, 0.516)
    }
  })
}

/** Weathered duckboards, stakes and iron dogs. The plank tops lie
 * below the field marks, so footsteps and warnings still show. */
export function boards(s: Survey, tired = false) {
  s.path(0.39, (p, i, t) => {
    if (tired && i % 5 === 3 && s.random() < 0.66) return
    const width = 1.85 + 0.17 * cos(i * 1.684),
      bend = 0.24 * sin(t * turn)
    p.add(
      'timber',
      [oak, 0x76513a, 0x9a704a, 0x785640][Math.floor(s.random() * 4)],
      bend,
      -0.054,
      0,
      width,
      0.078,
      0.358,
      0.019 * sin(i),
    )
    if (i % 2 === 0) for (const sign of sides) p.add('metal', iron, sign * 0.724 + bend, -0.012, 0, 0.067, 0.013, 0.067)
    if (i % 7 === 2) {
      for (const sign of sides) {
        const x = bend + 1.079 * sign
        p.add('wood', tar, x, 0.081, 0, 0.21, 0.32, 0.21, 0, 0.082 * sign)
        p.add('wood', rope, x, 0.18, 0, 0.233, 0.057, 0.233)
      }
    }
  })
}

export function waterline(p: Mason, x: number, z: number, w: number, d: number, blue: number, offset = 0) {
  p.add('water', blue, x, -0.016 + offset, z, w, 0.032, d)
  const n = Math.round(Math.sqrt(w * d) * 1.71)
  for (let j = 0; j < n; j++)
    p.add(
      'metal',
      j % 3 ? copper : 0x8dbfbb,
      x + sin(11 * j + 2.35) * w * 0.36,
      0.003 + offset,
      z + cos(7.43 * j) * d * 0.44,
      w * (0.061 + 0.042 * cos(j * 2.1)),
      0.009,
      0.022,
      0.18 * sin(j * 1.65),
    )
}

/** Keeps a warm signal visible even when the most distant lamp falls outside the light pool. */
export function buoy(p: Mason, x: number, z: number) {
  p.add('wood', tar, x, 0.483, z, 0.247, 1.064, 0.247)
  p.add('pipe', rope, x, 0.777, z, 0.266, 0.16, 0.266)
  p.add('pipe', bone, x, 0.97, z, 0.238, 0.082, 0.238)
  p.add('lens', 0xffc778, x, 1.112, z, 0.126, 0.184, 0.126)
}

export function tank(p: Mason, x: number, z: number, r: number, height: number, body: number, trim = iron) {
  p.add('drum', body, x, height * 0.5, z, 2 * r, height, 2 * r)
  for (const f of [0.06, 0.81, 0.97]) p.add('drum', trim, x, f * height, z, 2.1 * r, 0.084, r * 2.1)
  p.add('ball', body, x, height, z, r * 1.935, r * 0.68, r * 1.935)
  p.add('drum', pitch, x, height + 0.303 * r, z, r * 0.62, 0.099, r * 0.62)
}

/** A broad causeway from tide-dark wood, with curved strips of iron. */
export function capstan(p: Mason, x: number, z: number, h: number) {
  p.add('drum', tar, x, h * 0.49, z, 0.467, h, 0.467)
  for (const f of [0.16, 0.77, 0.94]) p.add('drum', f === 0.77 ? brass : iron, x, h * f, z, 0.602, 0.1, 0.602)
  for (const sign of sides) p.add('timber', rope, x, h * 0.849, z, 0.127, 0.097, 1.77, (sign * PI) / 4)
  p.add('drum', brass, x, h + 0.032, z, 0.264, 0.14, 0.264)
}
