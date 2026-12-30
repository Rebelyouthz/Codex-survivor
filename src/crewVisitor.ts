import * as T from 'three'
import { crewNames } from './crewLessons.ts'
import { CREW_SPOT } from './campPeople.ts'
import { Pattern } from './livRig.ts'

// The little lantern between the mill and the bridge. Stand a short step
// back from the prompt so there is room for Liv to face her guest.
export { CREW_SPOT }
type Point = { x: number; y: number }
type Guest = (typeof crewNames)[number]
type Finish = Parameters<Pattern['pad']>[1]
const { sin, cos, PI } = Math
const { damp, clamp, smoothstep } = T.MathUtils
const sides = [-1, 1]
const gold: Finish = [0xf2ae53, 0.58, 0.12],
  silver: Finish = [0xc0e2e8, 0.64, 0.12]
const ember: Finish = [0xffbd51, 0.16, 1.04],
  ice: Finish = [0x52d2df, 0.55, 0.44]
const ink = 0x1a2030,
  leather = 0x683c2d,
  dark = 0x38222a,
  ivory = 0xffecd0
// Match the cabin portraits, including the shared curls and compass brooch.
const wardrobe: Record<
  Guest,
  [face: number, hair: number, coat: number, trim: number, size: number, width: number, lead: number]
> = {
  Eilidh: [0xf6a064, 0xb64322, 0x186c71, 0xf5a333, 1, 0.203, 0.053],
  Cem: [0xffaf70, 0xb64322, 0x255075, 0xff9634, 0.69, 0.189, -0.062],
  Rúnar: [0xae6035, 0x37212a, 0x315c74, 0xffb349, 1.088, 0.243, -0.048],
  Alva: [0xad5d37, 0xf5d4ae, 0x8b3548, 0xffd089, 0.934, 0.198, 0.071],
  Renzo: [0xcd7549, 0x361d2c, 0x5b2548, 0xc68042, 1.044, 0.194, -0.087],
  Nura: [0x904737, 0x192036, 0xe5e2ce, 0x128980, 0.966, 0.201, 0.068],
  Bo: [0xd99056, 0xfbe9d1, 0x274876, 0xf6b746, 0.989, 0.227, -0.03],
  Tove: [0xffae78, 0xffde9d, 0xef511a, 0xffefd7, 1.024, 0.215, 0.085],
}

// Liv's tailor works in mm. Keep the fine stitching and flat brass inlays
// to eight vertices each, in the same skin as the garment.
function patch(
  p: Pattern,
  b: T.Bone,
  color: Finish,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tilt = 0,
) {
  p.loft(
    b,
    color,
    [
      [y - h, w, d, x, z, tilt],
      [y + h, w, d, x, z, tilt],
    ],
    4,
    -0.75 * PI,
    1.25 * PI,
    0.04,
  )
}

function face(p: Pattern, who: Guest, head: T.Bone, eyes: T.Bone) {
  const [skin, hair] = wardrobe[who]
  const child = who === 'Cem',
    beard = who === 'Rúnar' || who === 'Bo'
  const sailor = who === 'Tove',
    mask = who === 'Renzo'
  const jaw = child ? 97 : beard ? 102 : 82
  const brow = who === 'Alva' ? 0x897065 : who === 'Tove' ? 0x8b4123 : hair
  const face: Finish = [skin, 0.02, 0.132]
  p.loft(
    head,
    face,
    [
      [-131, 36, 49, 0, 55],
      [-113, 68, 76, 0, 37],
      [-83, jaw, 96, 0, 26],
      [-47, 111, 113, 0, 15],
      [-17, 116, 124, 0, 8],
      [42, 118, 119, 0, 5],
      [88, 102, 108],
      [124, 66, 79],
    ],
    16,
  )
  p.loft(
    head,
    hair,
    [
      [-102, 77, 52, 0, -74, 0, 54],
      [-34, 121, 112, 0, -42, 0, 66],
      [54, 131, 144, 0, -13, 0, 37],
      [121, 103, 116],
      [150, 62, 73],
      [154, 19, 23],
    ],
    12,
  )
  for (const s of sides) {
    p.pad(head, skin, s * 112, -33, 1, 18, 35, 23)
    if (!mask || s < 0) {
      patch(p, eyes, ivory, s * 49, 0, 124, child ? 25 : 22, child ? 11 : 8, 8, 2 * s)
      patch(p, eyes, ink, s * 45, 0, 132, child ? 12 : 10, child ? 13 : 10, 5)
      patch(p, eyes, ivory, s * 46 - 3, 4, 138, 3, 3, 2)
      patch(p, head, brow, s * 48, 1 + (s === 1 ? 2 : 0), 124, 27, beard ? 8 : 6, 8, (child ? -2 : 4) * s)
    }
    if (who === 'Eilidh' || child)
      for (let j = 0; j < 3; j++) patch(p, head, 0xb85730, s * (42 + j * 12), -48 + (j % 2) * 6, 123 - j * 6, 3, 2, 2)
  }
  p.loft(
    head,
    face,
    [
      [-67, 9, 10, 0, 131],
      [-58, 18, 18, 0, 136],
      [-51, 13, 16, 0, 138],
      [-18, 8, 8, 0, 129],
    ],
    7,
  )
  p.loft(
    head,
    0x7d3333,
    [
      [-100, 11, 6, 0, 112],
      [-94, 26, 8, 0, 116],
      [-88, 33, 6, 0, 119],
    ],
    8,
  )
  if (child || who === 'Alva' || sailor) patch(p, head, ivory, 0, -89, 125, 18, 4, 3)
  if (beard || mask) {
    const chin = mask ? -135 : who === 'Bo' ? -161 : -175
    p.loft(
      head,
      hair,
      [
        [chin, 26, 33, 0, 71],
        [-128, 78, 87, 0, 37],
        [-108, 97, 111, 0, 13],
        [-75, 110, 110, 0, 4, 0, -34],
      ],
      11,
    )
    for (const s of sides) {
      p.tuft(head, hair, [s * 14, -74, 128], [s * 73, -91, 100], 12)
      if (!mask) p.tuft(head, who === 'Bo' ? 0xeccaac : 0x754133, [s * 84, -86, 80], [s * 57, -128, 96], 11)
    }
  }
  if (who === 'Eilidh' || child || sailor || who === 'Alva' || mask) {
    const glint = child || who === 'Eilidh' ? 0xe66625 : mask ? 0x75352b : 0xffe6c6
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 43
      const sweep = mask ? 29 : who === 'Eilidh' ? 44 : 14
      p.loft(
        head,
        i === 1 || i === 4 ? glint : hair,
        [
          [child ? 19 + 3 * i : 24 + 10 * i, 5, 7, x - sweep, 126 - Math.abs(x) * 0.29],
          [child ? 49 : 78, 35, 32, x, 110 - Math.abs(x) * 0.28],
          [child ? 74 : 125, 44, 35, x * 0.81 + 16, 69],
          [child ? 111 : 157 + (mask ? 27 : 4), 21, 18, x * 0.4 + 31, 1],
        ],
        7,
      )
    }
  }
  switch (who) {
    case 'Eilidh':
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 54,
          y = -192 - (2 - Math.abs(j - 2)) * 44
        p.loft(
          head,
          j % 2 ? 0x832e27 : hair,
          [
            [y, 16, 14, x - 9, -108],
            [-129, 39, 45, x + 17, -105],
            [-42, 45, 46, x, -94],
            [69, 43, 33, x * 0.8, -88],
          ],
          7,
        )
      }
      p.loft(
        head,
        hair,
        [
          [-119, 42, 38, -166, -65],
          [-39, 82, 72, -140, -95],
          [29, 93, 76, -93, -102],
        ],
        9,
      )
      p.loft(
        head,
        gold,
        [
          [-131, 41, 38, -169, -64],
          [-104, 49, 46, -163, -73],
        ],
        8,
      )
      p.loft(
        head,
        hair,
        [
          [-292, 7, 6, -189, -9],
          [-222, 56, 52, -203, -37],
          [-167, 65, 56, -181, -65],
          [-124, 32, 31, -172, -62],
        ],
        8,
      )
      p.tuft(head, 0xe66625, [-139, -137, -44], [-230, -272, -12], 23)
      for (const s of sides) {
        p.tuft(head, hair, [s * 106, 81, 56], [s * 113, -111, 69], 25)
        p.loft(
          head,
          gold,
          [
            [-105, 3, 4, s * 125, 42],
            [-80, 14, 14, s * 123, 38],
            [-52, 8, 8, s * 122, 24],
          ],
          6,
        )
      }
      break
    case 'Cem':
      p.loft(
        head,
        0x227867,
        [
          [55, 148, 159],
          [113, 138, 144],
          [159, 110, 117],
          [187, 59, 64],
          [194, 21, 24],
        ],
        13,
      )
      p.loft(
        head,
        0x165461,
        [
          [38, 151, 156, 0, 1, -9],
          [56, 155, 162, 0, 2, -9],
          [91, 149, 155, 0, 2, -8],
        ],
        14,
      )
      for (let j = -4; j <= 4; j++) patch(p, head, 0x368276, 124 * sin(j * 0.316), 66, 160 * cos(j * 0.26), 7, 22, 6, -3)
      p.pad(head, gold, -21, 68, 160, 50, 48, 18)
      p.pad(head, ink, -21, 68, 178, 38, 38, 12)
      p.pad(head, ember, -21, 68, 190, 27, 27, 9)
      break
    case 'Rúnar':
      p.loft(
        head,
        leather,
        [
          [47, 136, 157, 0, 0, 7],
          [102, 138, 157, 0, 0, 6],
        ],
        12,
      )
      for (const s of sides) {
        p.pad(head, ink, 65 * s, 77, 134, 58, 56, 26)
        p.pad(head, gold, 65 * s, 77, 155, 51, 48, 21)
        p.pad(head, 0x12506c, 65 * s, 77, 175, 42, 41, 13)
        patch(p, head, ice, 65 * s - 9, 88, 189, 22, 7, 5, 19)
      }
      break
    case 'Alva':
      p.loft(
        head,
        hair,
        [
          [28, 43, 52, 31, -106],
          [66, 91, 86, 26, -129],
          [146, 85, 81, 33, -124],
          [186, 47, 45, 35, -110],
        ],
        10,
      )
      for (const s of sides) {
        p.pad(head, gold, s * 121, -62, 21, 16, 19, 14)
        p.pad(head, ivory, s * 123, -96, 23, 19, 19, 17)
      }
      p.tuft(head, 0x195845, [106, 78, 29], [156, 166, -41], 27)
      p.pad(head, 0x981332, 120, 67, 47, 54, 49, 43)
      p.pad(head, 0xf44b40, 117, 82, 73, 36, 28, 21, 9)
      break
    case 'Renzo':
      p.loft(
        head,
        silver,
        [
          [-61, 8, 8, 53, 128],
          [-19, 55, 26, 63, 122, 16],
          [38, 72, 29, 65, 123, 26],
          [63, 34, 14, 91, 118, 24],
        ],
        6,
      )
      patch(p, head, 0x143445, 53, -15, 154, 29, 7, 6, 6)
      patch(p, head, ice, 45, -15, 161, 10, 8, 4, 2)
      p.tuft(head, ivory, [35, 29, 153], [65, 148, 146], 19)
      p.tuft(head, silver, [99, 31, 128], [173, 90, 93], 20)
      p.tuft(head, 0xcf6330, [-61, 126, 78], [-133, 46, 99], 26)
      break
    case 'Nura':
      // Open folds around the cheeks, with a folded edge above the brow.
      p.loft(
        head,
        0x0c5d62,
        [
          [-155, 109, 91, 0, -37],
          [-85, 148, 143, 0, -14],
          [24, 150, 149],
          [115, 134, 138],
          [168, 61, 97],
          [174, 34, 52],
        ],
        14,
        0.73,
        2 * PI - 0.73,
      )
      p.loft(
        head,
        0x269683,
        [
          [55, 142, 146, 0, 0, 19],
          [109, 149, 152, 0, 0, 11],
          [156, 121, 124],
          [183, 67, 84],
        ],
        13,
      )
      for (const s of sides) p.tuft(head, 0x248073, [122 * s, 96, 47], [114 * s, -142, 66], 37)
      p.loft(
        head,
        gold,
        [
          [33, 6, 7, -112, 96],
          [81, 8, 7, -81, 132],
          [107, 8, 7, -51, 147],
          [131, 7, 8, -11, 149],
          [161, 6, 5, 66, 108],
        ],
        6,
      )
      p.tuft(head, ice, [-74, -49, 110], [-75, -91, 93], 8)
      break
    case 'Bo':
      p.loft(
        head,
        ink,
        [
          [0, 139, 32],
          [119, 127, 33],
          [162, 61, 32],
          [170, 25, 29],
        ],
        11,
      )
      for (const s of sides) {
        p.pad(head, ink, s * 135, -19, 2, 41, 74, 62)
        patch(p, head, 0x397595, s * 173, -17, 1, 11, 54, 48)
        if (s < 0) patch(p, head, gold, s * 184, -14, -9, 4, 14, 39, -6)
      }
      p.loft(
        head,
        ink,
        [
          [-109, 9, 9, 51, 141],
          [-86, 9, 11, 135, 88],
          [-42, 10, 11, 156, 34],
        ],
        6,
      )
      p.pad(head, ink, 44, -106, 147, 22, 21, 18)
      patch(p, head, ice, 43, -103, 165, 7, 7, 4)
      break
    case 'Tove':
      p.loft(
        head,
        0x233d60,
        [
          [53, 134, 146],
          [92, 146, 149],
          [128, 171, 166, 0, 0, 8, 19],
          [166, 149, 146, 0, 0, 9, 17],
          [180, 99, 106],
        ],
        16,
      )
      p.loft(
        head,
        ink,
        [
          [42, 139, 113, 0, 68, 0, -17],
          [59, 149, 143, 0, 51, 0, -13],
        ],
        14,
      )
      p.loft(
        head,
        gold,
        [
          [62, 141, 157],
          [80, 143, 159],
        ],
        15,
      )
      p.pad(head, gold, 0, 89, 158, 49, 50, 14)
      p.pad(head, 0x942c1c, 0, 88, 171, 37, 39, 9)
      p.pad(head, ivory, 0, 99, 180, 18, 17, 4)
      patch(p, head, 0x942c1c, 0, 100, 184, 7, 7, 2)
      patch(p, head, ivory, 4, 78, 184, 6, 16, 2, 8)
      for (const s of sides) p.tuft(head, hair, [s * 113, 24, 17], [s * 121, -137, 68], 24)
  }
}

function coat(p: Pattern, who: Guest, legs: T.Bone, b: T.Bone) {
  const [skin, , fabric, accent, , width, lead] = wardrobe[who]
  const lined = who === 'Rúnar' || who === 'Tove',
    long = who === 'Alva' || who === 'Nura'
  const w = width * 1000
  const child = who === 'Cem',
    captain = who === 'Tove',
    engineer = who === 'Rúnar'
  const scarf = who === 'Eilidh' || child
  const wool = engineer ? 0x304659 : child ? 0x49405a : who === 'Renzo' ? 0x342439 : ink
  const boot = child ? 0xb96222 : captain ? 0x1c3455 : dark
  const cuff = engineer ? 380 : captain ? 349 : who === 'Eilidh' ? 341 : child ? 257 : 227
  for (const s of sides) {
    const x = (0.59 * w + (lined ? 16 : 6)) * s,
      z = s * lead * 1000
    const radius = engineer ? 104 : child ? 95 : 83
    if (long)
      p.loft(
        legs,
        wool,
        [
          [189, 74, 79, x, z - 3],
          [375, 78, 79, x, z - 14],
        ],
        8,
      )
    else
      p.loft(
        legs,
        wool,
        [
          [156, 68, 72, x, z],
          [cuff, 82, 83, x, z - 11],
          [cuff + 26, radius, 94, x, z - 10, s * 9],
          [414, radius - 3, 81, x, z * 0.76],
          [446, radius, 93, x, 23 + z * 0.69],
          [489, radius + 4, 89, x, 26 + z * 0.69],
          [648, 99, 114, x * 0.86, z * 0.44],
          [869, 107, 115, x * 0.73, 0],
        ],
        9,
      )
    if (engineer) {
      p.pad(legs, ink, x, 457, 108 + z * 0.69, 63, 79, 23, 7 * s)
      for (let j = 0; j < 3; j++) patch(p, legs, 0x445462, x, 426 + j * 33, 132 + z * 0.69, 47, 9, 7)
      patch(p, legs, leather, x + s * 68, 634, z * 0.47, 53, 71, 68, -7 * s)
      patch(p, legs, gold, x + s * 74, 657, z * 0.47 + 68, 22, 9, 4)
    }
    p.loft(
      legs,
      boot,
      [
        [3, 76, 141, x + s * 14, z + 57],
        [39, 82, 152, x + s * 14, z + 62],
        [83, 75, 142, x + s * 11, z + 57],
        [117, 71, 98, x + s * 4, z + 27],
        [161, 79, 87, x, z + 2],
        [cuff, 90, 98, x, z - 11],
      ],
      9,
    )
    p.loft(
      legs,
      ink,
      [
        [1, 83, 147, x + s * 14, z + 57],
        [26, 86, 156, x + s * 14, z + 62],
      ],
      9,
    )
    p.loft(
      legs,
      lined ? accent : leather,
      [
        [cuff - 46, 90, 99, x, z - 9],
        [cuff - 14, 93, 103, x, z - 11],
      ],
      9,
    )
    patch(p, legs, gold, x, cuff - 29, z + 87, 21, 12, 7)
    if (!long) for (let i = 0; i < 2; i++) patch(p, legs, leather, x, 96 + i * 21, z + 134 - i * 26, 42, 7, 8, 6 * s)
  }
  if (long) {
    p.loft(
      legs,
      who === 'Nura' ? 0x184653 : 0x632341,
      [
        [244, 313, 232, 0, 0, 33],
        [422, 284, 202],
        [693, 237, 157],
        [761, 193, 118],
        [872, 149, 92],
      ],
      14,
    )
    p.loft(
      legs,
      accent,
      [
        [256, 315, 233, 0, 0, 33],
        [279, 311, 233, 0, 0, 31],
      ],
      14,
    )
  }
  const hem = who === 'Eilidh' ? -219 : captain ? -155 : engineer ? -69 : -115
  p.loft(
    b,
    fabric,
    [
      [hem, w + (long ? 74 : 50), long ? 205 : 184, 0, -6, 9],
      [14, w + 16, 164],
      [102, w - 12, 143],
      [193, w - 19, 145],
      [319, w + 6, 172],
      [397, w + 9, scarf ? 136 : 159],
      [444, w - 18, scarf ? 101 : 144],
      [467, 101, 93],
    ],
    14,
  )
  if (who === 'Eilidh' || captain)
    p.loft(
      b,
      accent,
      [
        [hem + 22, w + 52, 187, 0, -6, 9],
        [hem + 41, w + 49, 184, 0, -6, 8],
      ],
      14,
    )
  p.loft(
    b,
    skin,
    [
      [393, 73, 71],
      [537, 72, 78, 0, 17],
    ],
    10,
  )
  p.loft(
    b,
    leather,
    [
      [24, w + 19, 168, 0, 0, -17],
      [87, w + 9, 161, 0, 0, -16],
    ],
    13,
  )
  patch(p, b, gold, -28, 58, 167, 40, 25, 11)
  patch(p, b, dark, -28, 58, 176, 25, 14, 5)
  for (const s of sides) {
    p.loft(
      b,
      lined ? ink : fabric,
      [
        [124, 73, 29, s * 93, 126],
        [217, 67, 25, s * 86, 136],
      ],
      8,
      -PI,
      PI,
      0.55,
    )
    patch(p, b, lined ? accent : leather, s * 90, 205, 158, 63, 16, 6)
    patch(p, b, gold, s * 90, 205, 165, 11, 11, 4)
  }
  for (let j = 0; j < 4; j++)
    patch(p, b, who === 'Alva' ? [ivory, gold, dark, ivory][j] : gold, 0, 142 + j * 57, 146 + j * 10, 10, 9, 7)
  if (!scarf)
    p.loft(
      b,
      who === 'Nura' ? accent : fabric,
      [
        [344, w - 47, 148, 0, 0, 7, -63],
        [429, w, 161],
        [490, 128, 115, 0, 0, 12, -32],
      ],
      12,
    )
  if (scarf) {
    p.loft(
      b,
      accent,
      [
        [377, 109, 164, 0, 22, -11, -64],
        [424, 154, 171, 0, 24, 8, -39],
        [477, 125, 124, 0, 9, 5, -29],
        [495, 94, 83, 0, 8, 2, -27],
      ],
      13,
    )
    p.loft(
      b,
      0xd35823,
      [
        [412, 153, 176, 0, 27, 9, -38],
        [424, 157, 174, 0, 28, 8, -37],
      ],
      13,
    )
    p.tuft(b, accent, [118, 428, 118], [157, 256, 152], 31)
    const x = who === 'Cem' ? 108 : -117
    p.pad(b, gold, x, 346, 146, 43, 43, 14)
    p.pad(b, 0x19595b, x, 346, 160, 32, 31, 9)
    patch(p, b, ivory, x, 347, 171, 8, 24, 4, -3)
    patch(p, b, ivory, x, 346, 171, 22, 5, 4, 0)
  } else if (lined) {
    for (const s of sides) {
      const x = s * 148
      p.loft(
        b,
        accent,
        [
          [212, 26, 12, x * 0.91, 155],
          [322, 29, 13, x * 0.94, 165],
          [426, 36, 16, x, 158],
          [452, 32, 15, x, 106],
        ],
        6,
      )
      patch(p, b, ink, x, 291, 174, 31, 16, 6)
      patch(p, b, gold, x, 291, 182, 21, 6, 4)
      p.loft(
        b,
        fabric,
        [
          [377, 57, 38, s * 111, 113],
          [476, 66, 66, s * 139, 68],
          [522, 58, 51, s * 148, 49, s * 34],
        ],
        7,
      )
    }
    patch(p, b, ink, 0, 321, 174, 9, 106, 5)
  } else if (who === 'Bo' || who === 'Renzo') {
    for (const s of sides) {
      p.loft(
        b,
        fabric,
        [
          [317, 41, 23, 92 * s, 151],
          [448, 69, 52, s * 137, 77],
          [486, 46, 49, 133 * s, 83, s * 32],
        ],
        7,
      )
      patch(p, b, accent, s * 139, 425, 131, 73, 14, 9, s * 27)
      for (let j = 0; j < 3; j++)
        patch(p, b, who === 'Bo' ? ivory : silver, s * (119 + j * 22), 331 + j * 8, 176 - j * 4, 7, 18, 4, 3)
    }
  } else if (who === 'Alva') {
    p.loft(
      b,
      accent,
      [
        [329, 248, 184, 0, 0, -12, -29],
        [363, 245, 188, 0, 0, -11, -24],
        [434, 229, 174],
        [462, 108, 116],
      ],
      14,
    )
    p.loft(
      legs,
      0xc9794a,
      [
        [333, 264, 224, 0, 0, 17],
        [522, 247, 205],
        [701, 213, 167],
        [795, 162, 140],
      ],
      7,
      -0.576,
      0.576,
    )
    for (const s of sides) patch(p, legs, accent, s * 65, 371 + s * 4, 223, 13, 16, 6)
    p.pad(b, fabric, 112, 355, 161, 34, 32, 14)
    patch(p, b, gold, 112, 355, 178, 20, 4, 6, 16)
    patch(p, b, gold, 112, 355, 179, 20, 4, 6, -16)
  } else {
    p.loft(
      b,
      0x175e63,
      [
        [333, 208, 184, 0, 17, 7, -48],
        [423, 228, 190, 0, 6],
        [499, 148, 128, 0, -15],
      ],
      14,
    )
    p.tuft(b, accent, [-82, 397, 184], [-141, 123, 143], 48)
    p.loft(
      b,
      accent,
      [
        [339, 135, 202, 0, 0, -33, -34],
        [356, 164, 203, 0, 0, -34, -38],
      ],
      12,
      0.017,
      1.336,
    )
    p.pad(b, silver, 114, 357, 155, 41, 39, 13)
    p.pad(b, ice, 114, 357, 168, 24, 23, 7)
  }
}

const down = new T.Vector3(0, -1, 0),
  fore = new T.Vector3(),
  reach = new T.Vector3(),
  pole = new T.Vector3()
const upperLength = 0.293,
  lowerLength = 0.252
class Sleeve {
  readonly upper: T.Bone
  readonly elbow: T.Bone
  readonly wrist: T.Bone
  readonly side: number
  constructor(p: Pattern, who: Guest, s: number) {
    this.side = s
    const name = s < 0 ? 'right' : 'left'
    const links = p.chain(name, 1, upperLength * 1000)
    this.upper = links[0]
    this.elbow = links[1]
    this.upper.name = name + ' shoulder'
    this.elbow.name = name + ' elbow'
    this.wrist = p.bone(name + ' hand')
    const [skin, , cloth, trim] = wardrobe[who]
    const fingers = who === 'Rúnar' ? 0x57312a : skin
    p.loft(
      links,
      cloth,
      [
        [-529, 46, 47],
        [-449, 62, 68],
        [-351, 78, 79],
        [-292, 75, 77],
        [-242, 77, 76],
        [-163, 80, 85],
        [-49, 87, 89],
        [18, 87, 83],
        [57, 63, 59],
        [70, 32, 36],
      ],
      9,
    )
    p.loft(
      links,
      trim,
      [
        [-173, 85, 91],
        [-143, 86, 94],
      ],
      9,
    )
    p.loft(
      links,
      who === 'Tove' ? ink : leather,
      [
        [-546, 61, 65],
        [-488, 64, 69],
        [-458, 69, 74],
      ],
      9,
    )
    p.loft(
      links,
      trim,
      [
        [-511, 67, 71],
        [-493, 68, 73],
      ],
      9,
    )
    const grip = who === 'Renzo' || (s < 0 && who !== 'Eilidh') || (s > 0 && (who === 'Rúnar' || who === 'Nura'))
    p.pad(this.wrist, fingers, 0, 0, 36, 46, 31, 56)
    for (let i = 0; i < 4; i++) {
      const bend = grip ? 29 : 9
      const x = (i - 1.5) * 22
      patch(p, this.wrist, fingers, x, -bend * 0.5, 97, 10, grip ? 27 : 16, grip ? 16 : 36 - 6 * Math.abs(i - 1.5))
    }
    p.pad(this.wrist, fingers, -s * 44, 14, 46, 18, 21, 32)
  }
  attach(chest: T.Bone, width: number) {
    chest.add(this.upper, this.elbow, this.wrist)
    this.upper.position.set(this.side * width, 0.394, 0.012)
  }
  // Wrist targets use chest space. When precision matters (brim, lens,
  // receiver), aim the point of contact on the hand rather than its pivot.
  at(x: number, y: number, z: number, pitch: number, yaw = 0, roll = 0, tip = 0, lift = 0) {
    const base = this.upper.position
    this.wrist.rotation.set(pitch, yaw, roll, 'YXZ')
    fore.set(0, lift, tip).applyQuaternion(this.wrist.quaternion)
    reach.set(x, y, z).sub(base).sub(fore)
    const d = clamp(reach.length(), 0.094, upperLength + lowerLength - 0.003)
    reach.normalize()
    const mid = (d * d + upperLength * upperLength - lowerLength * lowerLength) / (2 * d)
    // Keep the elbows out of the torso even while reaching across a book.
    pole.set(this.side * 0.77, -1, -0.38)
    pole
      .addScaledVector(reach, -pole.dot(reach))
      .setLength(Math.sqrt(Math.max(0, upperLength * upperLength - mid * mid)))
      .addScaledVector(reach, mid)
    this.elbow.position.copy(base).add(pole)
    this.wrist.position.copy(base).addScaledVector(reach, d)
    this.upper.quaternion.setFromUnitVectors(down, pole.normalize())
    this.elbow.quaternion.setFromUnitVectors(down, fore.subVectors(this.wrist.position, this.elbow.position).normalize())
  }
}

function kit(p: Pattern, who: Guest, right: T.Bone, left: T.Bone) {
  switch (who) {
    case 'Eilidh':
      p.loft(
        right,
        gold,
        [
          [21, 89, 89, 0, 85],
          [47, 93, 93, 0, 85],
          [58, 88, 88, 0, 85],
        ],
        14,
      )
      p.loft(
        right,
        0x12525c,
        [
          [54, 78, 78, 0, 85],
          [63, 78, 78, 0, 85],
        ],
        12,
      )
      for (const s of sides) {
        patch(p, right, s > 0 ? ivory : 0xf3371a, 0, 67, 85 + 31 * s, 11, 5, 32)
        patch(p, right, gold, 59 * s, 66, 85, 11, 5, 7)
      }
      break
    case 'Cem':
      for (const s of sides) {
        patch(p, right, gold, 52 * s, -54, 72, 6, 56, 6)
        for (const z of [-38, 38]) patch(p, right, leather, 45 * s, -197, 72 + z, 7, 67, 7)
      }
      patch(p, right, gold, 0, -6, 72, 57, 6, 8)
      p.loft(
        right,
        0x16706a,
        [
          [-137, 87, 87, 0, 72],
          [-114, 66, 66, 0, 72],
          [-88, 46, 46, 0, 72],
        ],
        9,
      )
      p.loft(
        right,
        ember,
        [
          [-258, 48, 48, 0, 72],
          [-241, 64, 64, 0, 72],
          [-139, 55, 55, 0, 72],
          [-131, 51, 51, 0, 72],
        ],
        10,
      )
      p.loft(
        right,
        0x185456,
        [
          [-304, 69, 69, 0, 72],
          [-281, 84, 84, 0, 72],
          [-248, 73, 73, 0, 72],
        ],
        9,
      )
      p.loft(
        right,
        gold,
        [
          [-268, 83, 83, 0, 72],
          [-257, 79, 79, 0, 72],
        ],
        9,
      )
      break
    case 'Rúnar':
      p.loft(
        right,
        0xcf6725,
        [
          [-124, 43, 43, 0, 74],
          [-94, 55, 55, 0, 74],
          [-71, 41, 41, 0, 74],
          [113, 37, 37, 0, 74],
        ],
        9,
      )
      p.loft(
        right,
        ink,
        [
          [93, 72, 72, 0, 74],
          [117, 72, 72, 0, 74],
        ],
        10,
      )
      p.loft(
        right,
        gold,
        [
          [117, 32, 32, 0, 74],
          [148, 32, 32, 0, 74],
        ],
        6,
      )
      patch(p, left, silver, 0, 29, 116, 22, 12, 105)
      patch(p, left, leather, 0, 28, 65, 26, 16, 56)
      for (const s of sides) patch(p, left, silver, s * 37, 28, 226, 11, 15, 37)
      patch(p, left, silver, 0, 28, 202, 41, 15, 14)
      break
    case 'Alva':
      patch(p, right, 0x2d6834, 0, 38, 77, 5, 143, 6)
      p.tuft(right, 0x428354, [0, 76, 77], [83, 138, 69], 19)
      p.tuft(right, 0x2b7746, [0, 86, 77], [-74, 142, 88], 21)
      for (let j = 0; j < 5; j++) {
        const a = (2 * PI * j) / 5
        p.pad(right, j % 2 ? 0xef3441 : 0xc41c31, 33 * sin(a), 173 + 11 * sin(a), 77 + 33 * cos(a), 31, 31, 34, 8)
      }
      p.pad(right, ivory, 0, 204, 77, 24, 12, 24)
      patch(p, right, leather, -6, 217, 77, 3, 2, 6)
      patch(p, right, leather, 6, 217, 77, 3, 2, 6)
      break
    case 'Renzo':
      patch(p, right, 0x301b24, 128, 24, 76, 136, 65, 8)
      for (let j = 0; j < 3; j++) {
        const x = 52 + 76 * j
        patch(p, right, 0xba6b2e, x, 24, 85, 34, 41, 3)
        patch(p, right, ember, x, 26, 90, 25, 22, 2, 7)
      }
      for (const sign of sides) for (let i = 0; i < 8; i++) patch(p, right, ivory, 16 + 32 * i, 24 + sign * 53, 85, 7, 6, 3)
      break
    case 'Nura':
      p.loft(
        right,
        0x224e84,
        [
          [-101, 44, 44, 0, 71],
          [-71, 61, 61, 0, 71],
          [62, 56, 56, 0, 71],
          [121, 31, 31, 0, 71],
          [159, 29, 29, 0, 71],
        ],
        9,
      )
      p.loft(
        right,
        gold,
        [
          [133, 37, 37, 0, 71],
          [158, 38, 38, 0, 71],
        ],
        9,
      )
      p.loft(
        right,
        0x3cc4ba,
        [
          [46, 60, 60, 0, 71],
          [75, 56, 56, 0, 71],
        ],
        9,
      )
      p.loft(
        left,
        ivory,
        [
          [-64, 38, 38, 0, 67],
          [69, 53, 53, 0, 67],
        ],
        10,
      )
      p.loft(
        left,
        0x317781,
        [
          [67, 44, 44, 0, 67],
          [71, 44, 44, 0, 67],
        ],
        10,
      )
      break
    case 'Bo':
      patch(p, right, 0x834326, 52, 27, 83, 84, 9, 119)
      patch(p, right, ivory, 52, 39, 83, 76, 5, 109)
      for (let i = 0; i < 5; i++) patch(p, right, ink, 44, 46, 28 + 26 * i, 56 - i * 4, 2, 4)
      break
    case 'Tove':
      for (const s of sides) {
        patch(p, right, 0x213447, 72 + s * 73, 26, 93, 78, 12, 100, s * 21)
        patch(p, right, ivory, 72 + s * 71, 48, 93, 73, 12, 93, s * 21)
        for (let i = 0; i < 4; i++) patch(p, right, 0x853825, 72 + s * 71, 62, 47 + i * 27, 45, 2, 4, 13 * s)
      }
      patch(p, right, 0xce4626, 71, 55, 121, 7, 7, 99)
  }
}

const contact = new T.Vector3()
function pulse(t: number, from: number, peak: number, end: number) {
  return smoothstep(t, from, peak) * (1 - smoothstep(t, peak, end))
}
class Passenger {
  readonly body: ReturnType<Pattern['sew']>
  private readonly water?: T.Bone
  private readonly head: T.Bone
  private readonly eyes: T.Bone
  private readonly chest: T.Bone
  private readonly right: Sleeve
  private readonly left: Sleeve
  readonly who: Guest
  private gaze = 0
  private attention = 0
  private last = -Infinity
  private greeting = -Infinity
  private close = false
  constructor(who: Guest) {
    this.who = who
    const [, , , , size, width] = wardrobe[who]
    const p = new Pattern(),
      legs = p.bone('boots')
    this.chest = p.bone('chest')
    this.head = p.bone('head')
    this.eyes = p.bone('eyes')
    coat(p, who, legs, this.chest)
    face(p, who, this.head, this.eyes)
    this.right = new Sleeve(p, who, -1)
    this.left = new Sleeve(p, who, 1)
    kit(p, who, this.right.wrist, this.left.wrist)
    if (who === 'Nura') {
      this.water = p.bone('water')
      p.loft(
        this.water,
        ice,
        [
          [-100, 5, 5],
          [-48, 7, 7],
          [0, 9, 9],
        ],
        5,
      )
    }
    this.body = p.sew()
    this.body.name = who
    this.body.receiveShadow = true
    this.body.scale.setScalar(size)
    this.body.position.set(CREW_SPOT.x + 0.135, 0, CREW_SPOT.y - 0.258)
    this.body.rotation.y = -0.584
    this.chest.add(this.head)
    if (this.water) this.chest.add(this.water)
    this.head.add(this.eyes)
    this.eyes.position.y = -0.022
    this.head.position.set(0, who === 'Cem' ? 0.665 : 0.636, 0.026)
    if (who === 'Cem') this.head.scale.setScalar(1.235)
    this.right.attach(this.chest, width)
    this.left.attach(this.chest, width)
  }

  animate(seconds: number, hero: Point, still: boolean) {
    const { body, who } = this
    const dx = hero.x - body.position.x,
      dz = hero.y - body.position.z
    const distance = Math.hypot(dx, dz)
    const reset = !body.visible || seconds < this.last
    const dt = reset ? 0.1 : clamp(seconds - this.last, 0, 0.1)
    this.last = seconds
    if (reset) {
      this.close = false
      this.gaze = this.attention = 0
      this.greeting = -Infinity
      body.visible = true
    }
    const a = body.rotation.y
    const side = dx * cos(a) - dz * sin(a),
      front = dx * sin(a) + dz * cos(a)
    const seen = (1 - smoothstep(distance, 1.76, 3.8)) * smoothstep(front, -1.45, -0.08)
    if (!this.close && seen > 0.55) {
      this.close = true
      this.greeting = seconds
    } else if (seen < 0.09) this.close = false
    const turn = clamp(Math.atan2(side, Math.max(front, 0.23)), -1.21, 1.21) * seen
    this.gaze = still ? turn : damp(this.gaze, turn, 7, dt)
    this.attention = still ? seen : damp(this.attention, seen, 5.4, dt)
    const t = still ? 1.42 : seconds
    const age = still ? 10 : seconds - this.greeting
    const greet = smoothstep(age, 0.12, 0.65) * (1 - smoothstep(age, 1.36, 2.1))
    const nod = pulse(age, 0.21, 0.45, 0.82)
    const work = 1 - this.attention
    const [, , , , size, , step] = wardrobe[who]
    const inhale = sin(t * (who === 'Cem' ? 2.43 : 1.9 / size))
    const lean = cos((t * 0.74) / size + step * 17)
    const load = cos(t * 0.62 + size * 10)
    this.chest.position.set(0.018 * load, 0.89 + 0.005 * inhale, 0)
    this.chest.rotation.set(
      0.052 * work - 0.01 * inhale - 0.031 * greet,
      0.32 * this.gaze + 0.024 * lean,
      -0.023 * load,
      'YXZ',
    )
    const blink = still ? 0 : pulse((seconds + size * 1.9) % (3.3 + size * 0.81), 0, 0.072, 0.178)
    this.eyes.scale.y = 1 - 0.96 * blink
    this.head.rotation.set(
      0.222 * work + inhale * 0.013 - (who === 'Cem' ? 0.48 : 0.219) * this.attention + 0.15 * nod,
      0.68 * this.gaze + (0.041 * lean - 0.07) * work,
      -0.063 * greet + 0.022 * lean,
      'YXZ',
    )
    this.activity(t, work, greet)
  }

  private activity(t: number, work: number, greet: number) {
    const { left, right, head } = this
    switch (this.who) {
      case 'Eilidh': {
        // Follow a bearing on the dial, then point back toward the jetty.
        const arc = sin(t * 1.74) * work
        right.at(-0.105, 0.206 + 0.057 * greet, 0.351, 0.024, 0.22, -0.09, 0.085)
        left.at(
          -0.081 + 0.046 * arc + 0.412 * greet,
          0.305 + 0.032 * cos(t * 2.35) + 0.104 * greet,
          0.353 + 0.134 * greet,
          0.21 - 0.31 * greet,
          -1.25 + 0.98 * greet,
          0.005 - 1.09 * greet,
          0.115,
        )
        head.rotation.y -= 0.107 * work
        break
      }
      case 'Cem': {
        // Lift the inspection lamp by its bail, then wave with a free hand.
        const raise = pulse(t % 5.8, 0.4, 1.86, 4.71) * work
        const wave = sin(t * 10.4) * greet
        right.at(
          -0.287 - 0.052 * raise,
          0.317 + 0.259 * raise,
          0.377 + 0.041 * raise,
          0.033,
          0.014,
          0.028 * sin(t * 2.93),
          0.072,
        )
        left.at(
          0.131 + 0.187 * greet + 0.083 * wave,
          0.109 + 0.401 * greet,
          0.227 + 0.08 * greet,
          0.34 - 1.78 * greet,
          0.2 * wave,
          0.104 + 0.17 * wave,
        )
        head.rotation.y -= raise * 0.38
        head.rotation.x -= 0.113 * raise
        break
      }
      case 'Rúnar': {
        // One short turn on the coupling. Release the tool before the return.
        const phase = t % 3.82
        const turn = pulse(phase, 0.32, 1.46, 2.77) * work
        const off = pulse(phase, 1.48, 1.93, 2.88) * work
        const inspect = 0.097 * greet
        right.at(-0.086, 0.164 + inspect, 0.382, 0, 0.033, 0, 0.074)
        left.at(
          -0.086 + 0.197 * greet,
          0.296 + inspect + 0.056 * off,
          0.382 + 0.074 * greet,
          0,
          -1.82 + 0.95 * turn + 0.9 * greet,
          0.04,
          0.241,
          0.028,
        )
        head.rotation.x += 0.057 * turn
        break
      }
      case 'Alva': {
        // Lift the rose to her nose, then offer it, button sewn in place.
        const scent = pulse(t % 7.8, 1.64, 3.65, 5.61) * work
        right.at(
          -0.107 + 0.047 * scent - 0.04 * greet,
          0.211 + 0.197 * scent + 0.029 * greet,
          0.334 - 0.107 * scent + 0.173 * greet,
          0.043 - 0.087 * scent,
          0.104,
          -0.185 * greet,
          0.077,
        )
        const finger = 0.022 * sin(t * 3.06) * work * (1 - scent)
        left.at(
          0.036 + 0.164 * scent + 0.153 * greet + finger,
          0.292 - 0.208 * scent - 0.183 * greet,
          0.334 - 0.127 * scent - 0.156 * greet,
          0.077 + 0.45 * scent,
          -0.58,
          0.16,
        )
        head.rotation.x -= 0.078 * scent
        head.rotation.y -= 0.166 * scent
        break
      }
      case 'Renzo': {
        const assess = pulse(t % 6.8, 0.42, 2.31, 5.53) * work
        const tilt = sin(t * 2.29) * 0.091
        right.at(
          -0.132,
          0.25 + 0.297 * assess,
          0.373 - 0.037 * assess + 0.079 * greet,
          -0.42 + 0.47 * assess,
          tilt,
          0.112 * assess,
          0.076,
          0.024,
        )
        // The opposite sprocket is the moving target, not a second film.
        contact.set(0.256, 0.024, 0.076).applyQuaternion(right.wrist.quaternion).add(right.wrist.position)
        left.at(contact.x, contact.y, contact.z, -0.37 + 0.39 * assess, -0.13, 0, 0.077, 0.023)
        head.rotation.x -= 0.247 * assess
        head.rotation.z -= 0.122 * assess
        break
      }
      case 'Nura': {
        const pour = pulse(t % 7.67, 0.65, 2.71, 4.6) * work
        const tip = smoothstep(pour, 0.16, 0.99)
        right.at(-0.219 + 0.153 * pour, 0.193 + 0.167 * pour, 0.308 + 0.077 * pour, 0, 0.073, -1.824 * tip, 0.071)
        left.at(0.093 + 0.062 * greet, 0.18 + 0.097 * greet, 0.377 + 0.143 * greet, -0.008, -0.064, 0.01, 0.067)
        // The stream joins the lip to the inside of the cup. It is sewn
        // into the same skin, with no transparent material or particles.
        const stream = this.water!
        stream.position.set(0, 0.156, 0.071).applyQuaternion(right.wrist.quaternion).add(right.wrist.position)
        fore.set(0, 0.061, 0.067).applyQuaternion(left.wrist.quaternion).add(left.wrist.position).sub(stream.position)
        const flow = smoothstep(pour, 0.839, 0.973)
        stream.scale.set(flow, flow * 10 * fore.length(), flow)
        stream.quaternion.setFromUnitVectors(down, fore.normalize())
        head.rotation.y += 0.125 * pour
        break
      }
      case 'Bo': {
        const listen = Math.max(greet, pulse(t % 6.11, 0.36, 1.71, 3.83) * work)
        right.at(-0.157, 0.19 + 0.069 * listen, 0.331, 0.278, 0.154, -0.095)
        head.rotation.z += 0.123 * listen
        this.touch(0.194, -0.019, 0.025, listen, false)
        break
      }
      case 'Tove': {
        const salute = Math.max(greet, pulse(t % 9.24, 2.56, 3.83, 5.01) * work)
        right.at(-0.132, 0.222 + 0.019 * cos(t * 1.6), 0.32, 0.293, 0.109, -0.13, 0.089)
        this.touch(0.094, 0.082, 0.182, salute, true)
      }
    }
  }

  private touch(x: number, y: number, z: number, amount: number, brim: boolean) {
    contact.set(x, y, z).applyQuaternion(this.head.quaternion).add(this.head.position)
    const arc = 0.67 * amount * (1 - amount)
    this.left.at(
      0.128 + (contact.x - 0.128) * amount + arc,
      0.172 + (contact.y - 0.172) * amount,
      0.31 + (contact.z - 0.31) * amount + 0.39 * arc,
      0.11 - (brim ? 1.07 : 1.39) * amount,
      -0.54 - 0.37 * amount,
      0.12 + 0.71 * amount,
      0.109,
    )
  }

  dispose() {
    this.body.removeFromParent()
    this.body.geometry.dispose()
    this.body.material.dispose()
    this.body.skeleton.dispose()
  }
}

/** At most one skin per camp, even after the whole crew has come home. */
export class CrewVisitor {
  private scene: T.Object3D
  private guest?: Passenger
  constructor(scene: T.Object3D) {
    this.scene = scene
  }
  update(index: number | undefined, seconds: number, hero: Point, reducedMotion: boolean) {
    const who = index === undefined || !Number.isInteger(index) ? undefined : crewNames[index]
    if (!who) {
      if (this.guest) this.guest.body.visible = false
      return
    }
    if (this.guest?.who !== who) {
      this.dispose()
      this.guest = new Passenger(who)
      this.scene.add(this.guest.body)
    }
    this.guest.animate(seconds, hero, reducedMotion)
  }
  dispose() {
    this.guest?.dispose()
    this.guest = undefined
  }
}
