import type { Five } from './fieldPaths.ts'

// Each column is a separate repeat pick. Keep these keys stable for a run that visits a vault.
export const groundPaths = new Map<string, Five>([
  [
    'conductor',
    [
      ['Fork in the current', 'lightning', '+1 wet target per wave'],
      ['Bright wire', 'storm', '+3 base arc damage'],
      ['First strike', 'focus', '+35% damage on the first arc'],
      ['Floodgate', 'waterfall', 'Arcs push targets 1.4 m/s along the wave'],
      ['Ground loop', 'rift', 'Arcs chill targets for 0.6 s per pick'],
    ],
  ],
  [
    'windfall',
    [
      ['Crosscut', 'katana', '+15% base felling power'],
      ['Heartwood', 'keen', '+12% base trunk impact damage'],
      ['Broad crown', 'span', '+0.22 m hit radius at the crown, tapering to the base'],
      ['Rolling trunk', 'quake', '+20% tree knockback'],
      ['Underbrush', 'thorns', 'Fallen trees slow targets for 0.6 s per pick'],
    ],
  ],
  [
    'glass-path',
    [
      ['Shard seam', 'shard', '+1 shard beyond the end of the trail'],
      ['Frost bloom', 'nova', '+0.15 m per shard radius'],
      ['Hairline', 'quick', 'Shatter 0.05 s sooner'],
      ['Razor facets', 'blades', '+4 base shatter damage'],
      ['Splinter frost', 'frost', '+0.3 s ice duration on shard hits'],
    ],
  ],
  [
    'cinder-step',
    [
      ['Flame skirt', 'pyre', '+0.20 m ignition radius'],
      ['Hot heels', 'flame', '+4 base ignition damage'],
      ['Slow ash', 'linger', '+0.3 s burn duration'],
      ['Backblast', 'meteor', '+1.4 m/s outward push'],
      ['Kindling', 'firestorm', '+15% ignition damage in the inner half'],
    ],
  ],
  [
    'cold-front',
    [
      ['Ice shelf', 'frost', '+0.2 m reload ring radius'],
      ['Hoarfrost', 'nova', '+0.25 s ice duration'],
      ['Blue powder', 'magazine', '+4 base ring damage before evolution'],
      ['Breaking ice', 'quake', 'Reload ring pushes foes out at 1.4 m/s per pick'],
      ['Gold frost', 'focus', '+30% ring damage on a perfect reload'],
    ],
  ],
  [
    'lode',
    [
      ['Long seam', 'field', '+0.25 m pull radius'],
      ['Black iron', 'rift', '+12% pull force'],
      ['Live vein', 'quick', 'Trigger the next pull 0.05 s sooner'],
      ['Lodestone', 'lodestar', '+4 base pull damage'],
      ['Rust trap', 'linger', 'Slow pulled targets for 0.6 s per pick'],
    ],
  ],
  [
    'undertow',
    [
      ['Deep well', 'rift', '+0.35 m well radius'],
      ['Downpour', 'waterfall', '+14% pull force'],
      ['Heavy tide', 'quake', '+5 base well damage'],
      ['Low ebb', 'aura', '+20% damage in the inner half'],
      ['Breathing room', 'block', '+0.25 s protection when leaving the level-up wave'],
    ],
  ],
  [
    'fault',
    [
      ['Stress lines', 'execution', 'Require 1 fewer defeat per fracture'],
      ['Ground split', 'quake', '+0.25 m fracture radius'],
      ['Basalt', 'lodestar', '+5 base fracture damage'],
      ['Heave', 'meteor', '+1.6 m/s outward push'],
      ['Epicentre', 'focus', '+20% fracture damage in the inner half'],
    ],
  ],
  [
    'storm-tide',
    [
      ['Rapid current', 'quick', '−4% Chain Lightning cooldown'],
      ['Delta', 'waterfall', '+0.30 m base wave width'],
      ['Long arc', 'storm', '+0.35 m per lightning jump'],
      ['Flood season', 'field', '+0.60 m wave length'],
      ['Sheet lightning', 'lightning', '+1 target per chain'],
    ],
  ],
  [
    'firestorm',
    [
      ['Sun halo', 'aura', '+0.15 m Rune Guard pulse radius'],
      ['Hot coals', 'linger', '+0.25 s burn on Rune Guard pulses'],
      ['Feed the fire', 'pyre', '+7% Rune Guard pulse damage'],
      ['Falling sun', 'meteor', '+0.20 m Meteor radius before splitting'],
      ['Sky furnace', 'firestorm', '−4% Meteor cooldown'],
    ],
  ],
  [
    'shatterpoint',
    [
      ['Stress fracture', 'shard', '+6 percentage points to electric hits on frozen foes'],
      ['Deep freeze', 'frost', '+0.15 s ice duration'],
      ['Flash thaw', 'quake', 'Electric hits on frozen foes push them away at 2 m/s per pick'],
      ['Refreeze', 'nova', 'Chill foes after an electric shatter for 0.6 s per pick'],
      ['Cold steel', 'keen', '+6% direct ice damage'],
    ],
  ],
  [
    'convergence',
    [
      ['Harmonics', 'aura', '+0.3 percentage points damage per automatic power'],
      ['Resonator', 'quick', '−2% automatic power cooldown'],
      ['Close chorus', 'blades', '+5% automatic damage within 3 m of you'],
      ['Fading note', 'execution', '+6% automatic damage against foes below half HP'],
      ['Counterweight', 'lodestar', '+5% automatic damage against Brutes and Wardens'],
    ],
  ],
])
