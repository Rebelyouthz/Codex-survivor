const paths: Record<string, string> = {
  block: 'M16 3 27 7v8q0 8-11 14Q5 23 5 15V7Z M16 7v17M9 10l7-3 7 3',
  interact:
    'M9 17V8a2 2 0 0 1 4 0v7-10a2 2 0 0 1 4 0v10-8a2 2 0 0 1 4 0v9-5a2 2 0 0 1 4 0v8q-1 9-9 9-5 0-8-5l-4-7q0-4 3-2l5 6',
  swap: 'M4 13a12 12 0 0 1 21-4L28 13M28 5v8h-8M28 19A12 12 0 0 1 7 23l-3-4m0 8v-8h8',
  katana: 'M10 19 26 3q0 7-6 13l-7 6M6 17l10 10M10 22l-6 6M7 25l2 2M4 22l6 6M15 5l1 4m-3-2h6',
  pistol: 'M13 5a11 11 0 1 0 6 0M16 2v8m0 12v8M2 16h8m12 0h8M14 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  shotgun: 'M14 26 5 12l8 3 3-11 3 11 8-3-9 14ZM6 6l3 3m17-3-3 3',
  machineGun: 'M4 23 18 9l4-1-1 4L7 26ZM11 25 25 11m-8 15 11-11M4 17 17 4',
  rocket: 'M13 21l-2-4Q16 6 28 4q-1 11-12 17ZM11 15l-7 1 6-7 6-1m1 13-1 7 7-7 1-7M10 22l-6 6m14-15 2-2',
  prism: 'M16 2 28 16 16 30 4 16ZM16 2l-4 14 4 14 4-14ZM4 16h24',
  sun: 'M8 16a8 8 0 1 0 16 0 8 8 0 1 0-16 0M16 12l4 4-4 4-4-4ZM13 8l6-6m2 8 8 2m-5 6 3 8m-8-2-6 6m-2-8-8-2m5-6L5 6',
  harpoon: 'M5 27 24 8M16 8 29 3 24 16 24 8 16 8M5 20l7 7M9 16l7 7',
  viper: 'M4 5l7 4h10l7-4-3 15-9 10-9-10ZM8 12l6 4M24 12l-6 4M12 19l1 5M20 19l-1 5',
  shard: 'M16 3 20 12 16 25 12 12ZM2 9l8 6 3 12-9-9ZM30 9l-8 6-3 12 9-9Z',
  storm: 'M4 28 17 15M14 13l5 5M12 5q-5 15 15 15-6 6-14-1M17 11l9-8-2 6 4 1-10 6 3-5Z',
  frost: 'M16 2v28M4 9l24 14M4 23 28 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-1-1-5m14 16-1-5 5-1',
  smg: 'M4 23 14 13m-4 14 13-13 5-9-9 5-4 4M4 14 12 6m5 21 9-9',
  rifle: 'M2 16h26l-6-5m6 5-6 5M6 11l4-4h6M6 21l4 4h6',
  goldOre: 'M6 24 2 17l8-10h12l8 10-5 7zM10 7l-4 10h20L22 7M15 5V2m9 2 3-3',
  wood: 'M16 2 7 14h5L5 23h22l-7-9h5ZM16 23v6',
  stone: 'M3 19 8 9l10-4 9 7 2 10-8 5-14-2ZM8 9l6 7 13-4m-13 4-2 9',
  ore: 'M4 19 8 6l6 3 4-6 8 5 2 11-11 9ZM14 9l3 19 5-15 4-5',
  scrap: 'M12 4h8v4l4 3 4-1 2 7-5 2-1 4 1 4-7 2-3-4-5-1-4 1-3-7 4-2 1-5-1-4ZM12 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  essence: 'M16 2Q14 10 8 14a9 9 0 1 0 16 0q-4 2-6 0ZM15 19l-2 5 3 3 4-4Z',
  vital: 'M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8Z',
  stride: 'm5 5 11 11L5 27m11-22 11 11-11 11',
  tempo: 'M5 8h16l-6 7h12L10 28l4-9H4ZM12 4h14',
  field: 'M9 6q-12 10 0 20M23 6q12 10 0 20M16 10l6 6-6 6-6-6Z',
  vamp: 'M4 7l12 6 12-6-4 14-8 7-8-7ZM10 15l6 6 6-6M16 5v8',
  armor: 'M6 3h6l4 5 4-5h6v9l3 3-4 13H7L3 15l3-3ZM8 16h16M8 21h16',
  blades: 'M16 3q9 3 9 12l-6-2-3-10ZM29 20q-7 7-15 3l5-4 10 1ZM4 24q-2-10 6-14l1 6-7 8Z',
  scythe: 'M9 29 19 5M18 6Q28 4 29 17 24 10 17 11M9 20l6 2',
  dodge: 'M13 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM16 11q-6 4-4 9l-4 7M13 19l6 3v7M3 12h5M2 17h5M3 22h4',
  span: 'M16 11v10M11 16h10M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M25 7l-3 3M7 25l3-3M25 25l-3-3',
  linger: 'M16 3Q26 15 26 21a10 9 0 0 1-20 0Q6 15 16 3ZM16 24q-5 0-5-5',
  barrel: 'M5 23 21 7l5 5-16 16ZM16 9l9 9M6 19l8 8',
  magazine: 'M10 4h12v10l-3 14-12-3 3-12ZM10 9h12m-12 5h12m-13 5h12',
}
const alias: Record<string, string> = {
  edge: 'katana',
  muzzle: 'shotgun',
  wrap: 'barrel',
  guard: 'block',
  sheath: 'katana',
  optic: 'pistol',
  focus: 'pistol',
  thorns: 'block',
  stock: 'magazine',
  nova: 'frost',
  rift: 'field',
  machinegun: 'machineGun',
  launcher: 'rocket',
  'frost-rune': 'frost',
  'ember-rune': 'essence',
}
export function glyph(id: string) {
  return (
    '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    (paths[alias[id] ?? id] ?? paths.prism) +
    '"/></svg>'
  )
}
