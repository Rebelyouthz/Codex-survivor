// Fixed survey points make the compass, reservations and 3D sites agree.
// The hero walks on from the previous door, so consecutive paths matter.
const surveys = [
  [
    [13, -8],
    [6, -19],
    [-7, -20],
    [-23, -7],
    [12, 18],
  ],
  [
    [-16, 2],
    [26, -10],
    [-6, -24],
    [19, 16],
    [-12, 17],
  ],
  [
    [-7, -15],
    [-19, -9],
    [21, 17],
    [25, 2],
    [2, 26],
  ],
  [
    [11, -11],
    [11, -25],
    [-20, 15],
    [-21, 0],
    [26, -5],
  ],
  [
    [-8, -14],
    [16, 13],
    [17, -13],
    [-27, 2],
    [-20, 19],
  ],
  [
    [8, -16],
    [-24, 12],
    [-14, -20],
    [17, 22],
    [23, -2],
  ],
  [
    [7, -15],
    [-20, 2],
    [-21, 18],
    [25, 10],
    [-4, 22],
  ],
  [
    [13, -9],
    [23, 0],
    [8, -24],
    [-24, -5],
    [-12, 23],
  ],
] as const

// Separate courses for the two optional fifth maps. Never address a berth
// or a keepsake slot with one of these numbers.
const harbour = [[-12,-11], [17,-17], [-6,-23], [19,10], [-21,15]] as const
const receiver = [[14,11], [-22,-4], [6,-21], [-10,-22], [22,13]] as const
const aeries = [
  [[-12,-9],[17,-12],[-9,-23],[18,10],[-19,15]],
  [[11,-11],[-15,-8],[13,-25],[-17,14],[22,9]],
  [[-13,-8],[15,-14],[-9,-23],[19,12],[-17,14]],
] as const

export function afterTargets(index: number) {
  const course = index >= 18 ? aeries[index - 18] : index === 16 ? harbour : index === 17 ? receiver : surveys[index]
  return course.map(([x, y]) => ({ x: Number(x), y: Number(y) }))
}

// Shared by the road builder and the two charts. A moving receiver may
// leave its mooring. The tracks and the old gate stay where they were.
export function sectorRoad(goals: ReturnType<typeof afterTargets>, phase: number) {
  const way = [phase === 1 ? { x: 0, y: 0 } : goals[phase + 1], goals[phase - 1]]
  if (phase < 3) way.push(goals[phase + 2])
  return way
}
