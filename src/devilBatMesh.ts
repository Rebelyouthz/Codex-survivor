import * as THREE from 'three'

type Point = [number, number, number]
type Ring = [number, number, number, number, number?]

// Local axes: +Z nose, +X right, +Y up. The last three channels of 'skin'
// carry the span and chord of each web and the heat of living tissue.
export function devilBatMesh() {
  const pos: number[] = [],
    color: number[] = [],
    skin: number[] = [],
    triangles: number[] = []
  const ivory = 0xfff3d9,
    fur = 0xd7d6cf,
    bone = 0xaf907d,
    sable = 0x37212d
  const blood = 0xa42031,
    gum = 0x600f20,
    ink = 0x160d17
  const tint = new THREE.Color()
  let side = 1,
    joint = 0
  function vertex(x: number, y: number, z: number, hex: number, u = 0, v = 0, glow = 0) {
    pos.push(side * x, y, z)
    tint.setHex(hex)
    color.push(tint.r, tint.g, tint.b)
    skin.push(joint, u, v, glow)
    return pos.length / 3 - 1
  }
  function face(a: number, b: number, c: number) {
    if (side > 0) triangles.push(a, b, c)
    else triangles.push(a, c, b)
  }
  /** Taper a chain of rings along its centreline, carrying the cross section around bends. */
  function spine(hex: number, rings: Ring[], n = 6, glow = 0) {
    const axis = new THREE.Vector3(),
      right = new THREE.Vector3(),
      up = new THREE.Vector3()
    const first = pos.length / 3
    for (let i = 0; i < rings.length; i++) {
      const [x, y, z, radius, shade] = rings[i]
      const a = rings[Math.max(i - 1, 0)],
        b = rings[Math.min(i + 1, rings.length - 1)]
      axis.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
      if (!i) right.set(1, 0, 0)
      if (Math.abs(axis.dot(right)) > 0.96) right.set(0, 1, 0)
      up.crossVectors(axis, right).normalize()
      right.crossVectors(up, axis)
      for (let j = 0; j < n; j++) {
        const c = radius * Math.cos((j * 2 * Math.PI) / n),
          s = radius * Math.sin((j * 2 * Math.PI) / n)
        vertex(
          x + c * right.x + s * up.x,
          y + c * right.y + s * up.y,
          z + c * right.z + s * up.z,
          shade ?? hex,
          0,
          0,
          glow,
        )
        if (!i) continue
        const k = first + i * n,
          l = k + ((j + 1) % n)
        face(k + j - n, l - n, k + j)
        face(l - n, l, k + j)
      }
    }
  }

  // Long keeled breast, a scruff of pale fur and a short, spined tail.
  spine(
    fur,
    [
      [0, 0, -1.34, 0.002, sable],
      [0, 0.03, -0.86, 0.09, bone],
      [0, -0.08, -0.59, 0.23],
      [0, 0, -0.21, 0.36],
      [0, 0.03, 0.13, 0.43, ivory],
      [0, 0.02, 0.37, 0.31],
      [0, 0, 0.51, 0.04],
    ],
    12,
  )
  for (let i = 0; i < 7; i++) {
    const z = 0.27 - i * 0.17,
      y = 0.4 - i * 0.046
    spine(
      fur,
      [
        [0, y - 0.12, z, 0.11],
        [0, y, z - 0.1, 0.07, ivory],
        [0, y + 0.11, z - 0.32, 0.002, bone],
      ],
      5,
    )
  }
  // Cranium, split muzzle, upturned nose leaf and the hollow below the fangs.
  spine(
    ivory,
    [
      [0, 0.09, 0.16, 0.17],
      [0, 0.14, 0.42, 0.355],
      [0, 0.13, 0.6, 0.324],
      [0, 0.06, 0.79, 0.19, bone],
      [0, 0.07, 0.87, 0.04],
    ],
    12,
  )
  spine(
    ink,
    [
      [0, -0.04, 0.47, 0.23],
      [0, -0.04, 0.7, 0.205, gum],
      [0, -0.07, 0.85, 0.155],
      [0, -0.09, 0.87, 0.01],
    ],
    10,
  )
  spine(
    sable,
    [
      [0, 0.08, 0.72, 0.125],
      [0, 0.12, 0.87, 0.125],
      [0, 0.24, 0.89, 0.06, blood],
      [0, 0.31, 0.83, 0.002],
    ],
    8,
  )
  joint = 2 // Hinge of the lower jaw.
  spine(
    bone,
    [
      [0, -0.14, 0.44, 0.17],
      [0, -0.22, 0.68, 0.15],
      [0, -0.2, 0.82, 0.11, gum],
      [0, -0.18, 0.88, 0.015],
    ],
    9,
  )
  for (side of [-1, 1]) {
    joint = 2
    spine(
      ivory,
      [
        [0.111, -0.22, 0.8, 0.034],
        [0.122, -0.056, 0.86, 0.002],
      ],
      5,
    )
    joint = 0
    // Cheek bones, heavy brow, red lid and white-hot pupil set deep in the socket.
    spine(fur, [
      [0.19, 0.11, 0.73, 0.079],
      [0.284, 0.06, 0.55, 0.124],
      [0.437, 0.121, 0.32, 0.003, ivory],
    ])
    spine(
      ink,
      [
        [0.034, 0.18, 0.81, 0.027],
        [0.158, 0.23, 0.718, 0.113],
        [0.296, 0.29, 0.56, 0.056],
        [0.34, 0.31, 0.43, 0.002],
      ],
      8,
    )
    spine(
      0xff1708,
      [
        [0.05, 0.178, 0.82, 0.003],
        [0.158, 0.25, 0.794, 0.053],
        [0.304, 0.329, 0.639, 0.004],
      ],
      7,
      1.4,
    )
    spine(
      0xffb650,
      [
        [0.146, 0.21, 0.839, 0.006],
        [0.158, 0.253, 0.846, 0.013],
        [0.169, 0.303, 0.828, 0.004],
      ],
      5,
      2,
    )
    spine(ivory, [
      [0.016, 0.246, 0.807, 0.044],
      [0.14, 0.345, 0.693, 0.076],
      [0.294, 0.386, 0.519, 0.072],
      [0.398, 0.4, 0.35, 0.002],
    ])
    spine(ink, [
      [0.032, 0.094, 0.974, 0.009],
      [0.077, 0.127, 0.953, 0.03],
      [0.094, 0.157, 0.932, 0.002],
    ])
    spine(gum, [
      [0.06, -0.007, 0.805, 0.056],
      [0.142, 0.022, 0.81, 0.068],
      [0.243, 0.046, 0.68, 0.055],
    ])
    spine(
      ivory,
      [
        [0.141, 0.03, 0.851, 0.053, bone],
        [0.159, -0.103, 0.907, 0.037],
        [0.113, -0.285, 0.861, 0.002, blood],
      ],
      7,
    )
    for (let i = 0; i < 3; i++)
      spine(
        ivory,
        [
          [0.063 + i * 0.062, -0.018, 0.851 - i * 0.024, 0.022],
          [0.07 + i * 0.061, -0.106, 0.868 - i * 0.027, 0.001],
        ],
        4,
      )
    // Tall ridged pinna with a concave red interior. Swept black horns wrap its base.
    const tip: Point = [0.625, 0.93, -0.079]
    const ear: Point[] = [
      [0.12, 0.29, 0.43],
      [0.38, 0.21, 0.38],
      [0.56, 0.42, 0.27],
      [0.633, 0.69, 0.089],
      tip,
      [0.31, 0.648, 0.203],
      [0.169, 0.51, 0.31],
    ]
    const center = vertex(0.358, 0.437, 0.24, gum)
    for (const [x, y, z] of ear) vertex(x, y, z, ivory)
    for (let i = 0; i < ear.length; i++) face(center, center + i + 1, center + ((i + 1) % ear.length) + 1)
    spine(
      ivory,
      [...ear, ear[0]].map(([x, y, z]) => [x, y, z, y > 0.875 ? 0.004 : 0.034]),
      5,
    )
    spine(blood, [
      [0.279, 0.353, 0.406, 0.078, sable],
      [0.4, 0.477, 0.341, 0.038],
      [0.531, 0.769, 0.076, 0.002, ivory],
    ])
    spine(
      sable,
      [
        [0.205, 0.34, 0.393, 0.114, bone],
        [0.218, 0.529, 0.411, 0.077],
        [0.274, 0.687, 0.32, 0.052],
        [0.277, 0.839, 0.248, 0.041],
        [0.216, 0.948, 0.215, 0.018, bone],
        [0.145, 0.98, 0.212, 0.001, ivory],
      ],
      8,
    )
    // Secondary fangs, torn lip and ridged bridge of the nose.
    spine(
      bone,
      [
        [0.239, 0.034, 0.722, 0.043, gum],
        [0.247, -0.087, 0.791, 0.031],
        [0.213, -0.171, 0.815, 0.001, ivory],
      ],
      5,
    )
    spine(
      gum,
      [
        [0.19, 0.093, 0.819, 0.028],
        [0.251, 0.032, 0.709, 0.043, blood],
        [0.28, -0.091, 0.665, 0.002],
      ],
      5,
    )
    spine(sable, [
      [0.067, 0.176, 0.85, 0.047],
      [0.077, 0.294, 0.796, 0.038, bone],
      [0.112, 0.389, 0.635, 0.019],
      [0.123, 0.463, 0.447, 0.001],
    ])
    for (let i = 0; i < 5; i++) {
      const z = 0.54 - 0.084 * i
      spine(
        0xe4cabc,
        [
          [0.227, 0.034, z, 0.061],
          [0.313, -0.023, z - 0.009, 0.049],
          [0.44 + 0.025 * i, -0.133 + 0.012 * i, z - 0.152, 0.001, ivory],
        ],
        5,
      )
    }
    for (let i = 0; i < 7; i++) {
      const z = 0.32 - i * 0.115,
        x = 0.33 - i * 0.015
      spine(
        fur,
        [
          [x - 0.09, 0.06, z, 0.118, bone],
          [x, 0.18, z, 0.09],
          [x + 0.09, 0.21, z - 0.234, 0.002, ivory],
        ],
        5,
      )
    }
    // Hind limbs and recurved talons.
    joint = 3
    spine(fur, [
      [0.14, -0.031, -0.331, 0.115],
      [0.329, -0.211, -0.437, 0.112, bone],
      [0.266, -0.37, -0.75, 0.067, sable],
      [0.268, -0.49, -0.715, 0.057],
    ])
    for (const d of [-1, 0, 1])
      spine(
        sable,
        [
          [0.268, -0.445, -0.737, 0.039],
          [0.268 + d * 0.062, -0.557, -0.633, 0.027],
          [0.268 + d * 0.073, -0.524, -0.527, 0.001, ivory],
        ],
        5,
      )

    joint = 1
    // Each of the four elongated fingers carries a scalloped web from the wrist.
    const wrist: Point = [1.01, 0.135, 0.65]
    const tips: Point[] = [
      [3.079, 0.018, 0.238],
      [2.332, -0.04, -0.706],
      [1.481, -0.149, -1.041],
      [0.762, -0.111, -1.109],
      [0.222, -0.08, -0.705],
      [0.257, 0.084, 0.162],
    ]
    function web(panel: number, t: number, f: number): Point {
      const a = tips[panel],
        b = tips[panel + 1]
      const arch = Math.sin(f * Math.PI)
      const u = t * (1 - arch * t * (panel === 4 ? 0.02 : 0.178))
      return [
        wrist[0] + (a[0] + (b[0] - a[0]) * f - wrist[0]) * u,
        wrist[1] + (a[1] + (b[1] - a[1]) * f - wrist[1]) * u + Math.sin(u * Math.PI) * (0.136 - 0.116 * arch),
        wrist[2] +
          (a[2] + (b[2] - a[2]) * f - wrist[2]) * u +
          0.205 * Math.sin(u * Math.PI) * Math.max(0, 1 - (panel + f) * 0.38),
      ]
    }
    const rows = 7,
      cols = 8
    for (let k = 0; k < 5; k++) {
      for (let j = 0; j <= rows; j++) {
        const t = j / rows
        for (let i = 0; i <= cols; i++) {
          const f = i / cols
          const p = web(k, t, f)
          const h = vertex(...p, 0xffebdc, t + 0.001, f)
          if (j && i) {
            if (j > 1) face(h - cols - 2, h - cols - 1, h)
            face(h - cols - 2, h, h - 1)
          }
        }
      }
      // The trailing edge catches a darker line wherever the skin doubles back.
      spine(
        sable,
        Array.from({ length: cols + 1 }, (_, i) => [...web(k, 1, i / cols), 0.012] as Ring),
        4,
      )
      if (k < 4)
        spine(
          ivory,
          [0, 0.25, 0.5, 0.75, 1, 1.055].map((t) => [...web(k, t, 0), 0.041 * (1.07 - t), t > 0.67 ? sable : bone]),
          5,
        )
    }
    // Upper arm, raised wrist, thumb claw and the hook at the elbow.
    spine(
      fur,
      [
        [0.21, 0.042, 0.101, 0.121],
        [0.554, 0.086, 0.221, 0.111],
        [0.74, 0.117, 0.45, 0.074, bone],
        [...wrist, 0.081, ivory],
      ],
      8,
    )
    spine(sable, [
      [...wrist, 0.091, bone],
      [1.081, 0.233, 0.843, 0.063],
      [1.145, 0.279, 0.946, 0.041],
      [1.246, 0.261, 0.929, 0.024, bone],
      [1.29, 0.19, 0.838, 0.002, ivory],
    ])
    spine(sable, [
      [0.57, 0.087, 0.234, 0.073, bone],
      [0.633, 0.218, 0.402, 0.032],
      [0.62, 0.243, 0.528, 0.002],
    ])
  }
  const g = new THREE.BufferGeometry()
  g.setIndex(triangles)
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
  g.setAttribute('skin', new THREE.Float32BufferAttribute(skin, 4))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}
