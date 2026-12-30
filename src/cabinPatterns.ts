// Same passenger order as Nine's log. Each course reads from the eave's
// left edge to its centre, reflected on the other side. Odd rows have two
// centre tiles and two half-width ends. The roof and the loom share the draft.
export const cedar = 0x805039
export type CabinPattern = {
  name: string
  dye: readonly [number, number, number, number]
  rows: readonly string[]
}

export const cabinPatterns: readonly CabinPattern[] = [
  {
    name: 'Lewis check', dye: [0x273b56, 0x357366, 0xa65761, 0xffc36a],
    rows: [
      '0030100', '0030110', '3332333', '0020100',
      '1112121', '1122121', '0030100', '0030100',
    ],
  },
  {
    name: 'Ember moth', dye: [0x1d385a, 0x367aa7, 0xf4913f, 0xffdb76],
    rows: [
      '1000003', '0113022', '0122103', '0112311',
      '1001223', '0101313', '1002103', '0010002',
    ],
  },
  {
    name: 'Hot seam', dye: [0x383344, 0x693546, 0xd95125, 0xffb225],
    rows: [
      '0000102', '0000123', '0111230', '0123201',
      '0120112', '0001232', '1123210', '3211000',
    ],
  },
  {
    name: 'Abbey rose', dye: [0x6a364b, 0x376454, 0xe16a71, 0xffdba6],
    rows: [
      '1100002', '0311023', '1002230', '0002302',
      '0112023', '0102320', '1010202', '0100011',
    ],
  },
  {
    name: 'Canal silk', dye: [0x422653, 0x8e4175, 0x30a8aa, 0xf9cd73],
    rows: [
      '0001000', '0120013', '0322013', '0120013',
      '1001000', '3012001', '3013201', '2012001',
    ],
  },
  {
    name: 'Blue well', dye: [0x873944, 0xd3784e, 0xffbf79, 0x3eacaa],
    rows: [
      '1122211', '0001000', '1112112', '0012211',
      '1121100', '1221003', '2211303', '2113333',
    ],
  },
  {
    name: 'First leaf', dye: [0x143965, 0x287978, 0x7dc882, 0xd4fadc],
    rows: [
      '0011131', '0100113', '0031011', '1113220',
      '2031221', '1210132', '0110012', '0000003',
    ],
  },
  {
    name: 'Home waters', dye: [0x15404d, 0x167b85, 0xf28242, 0xffebc0],
    rows: [
      '0000033', '1010322', '0102310', '0013100',
      '0103101', '1002301', '0110321', '0000033',
    ],
  },
]

export function cabinPattern(index?: number) {
  return index !== undefined && Number.isInteger(index) ? cabinPatterns[index] : undefined
}

export function shingleDye(pattern: CabinPattern, row: number, col: number, across: number, courses: number) {
  const part = Math.min(col, across - 1 - col)
  const half = pattern.rows[Math.floor((row + .5) * 8 / courses)]
  return Number(half[Math.floor(part * 7 / Math.ceil(across / 2))])
}
