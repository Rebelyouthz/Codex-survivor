import type { Five } from './fieldPaths.ts'

// The pet command and reaction occupy separate slots. Each path belongs
// to one card, even when two cards both influence the same pet.
export const packPaths = new Map<string, Five>([
  [
    'fetch-find',
    [
      ['Long leash', 'fetch-find', '+1 m fetch range'],
      ['Wide search', 'field', 'Widen the search cone by 14°'],
      ['Double carry', 'scavenger', 'Fetch one extra drop per call'],
      ['Care package', 'heart', 'Heal 3 HP on a successful fetch'],
      ['Return whistle', 'focus', 'Refund 5% pet call charge on a successful fetch'],
    ],
  ],
  [
    'fell-joint',
    [
      ['Bound', 'fell-joint', '+0.6 m strike range'],
      ['Tendon bite', 'keen', '+9 base damage to the targeted leg'],
      ['Winter jaw', 'frost', '+0.4 s slow on the leg strike'],
      ['Hooked teeth', 'reachblade', '+0.15 m targeting margin on either side'],
      ['Shoulder check', 'block', 'Push non-boss targets back at +3 m/s'],
    ],
  ],
  [
    'lead-home',
    [
      ['Wide passage', 'lead-home', '+0.4 m total lane width'],
      ['Far shore', 'field', '+0.5 m lane length'],
      ['Hard flank', 'quick', '+15% sideways impulse'],
      ['Snow trail', 'frost', 'Slow displaced enemies for 0.6 s per pick'],
      ['Head start', 'rush', '+0.12 s invulnerability when the lane displaces a foe'],
    ],
  ],
  [
    'watch-eye',
    [
      ['Night sight', 'watch-eye', '+1 m rear detection range'],
      ['Peripheral vision', 'field', 'Widen the rear detection arc by 20°'],
      ['Red trace', 'suture', 'Danger rings linger 0.2 s longer'],
      ['Duck low', 'block', 'Take 5% less damage while the red warning is visible'],
      ['On alert', 'quick', 'Recover 6 extra guard per second while warned and not blocking'],
    ],
  ],
  [
    'trail-nose',
    [
      ['Upwind', 'trail-nose', '+1.5 m scent range'],
      ['Gold thread', 'scavenger', 'Scent markers linger 0.3 s longer'],
      ['Quick sniff', 'quick', 'Shorten the scent scan interval by 1 frame at 60 Hz'],
      ['Closer haul', 'field', '+0.25 m pickup radius during a scent signal'],
      ['Eager steps', 'stride', '+4% speed rating during a scent signal'],
    ],
  ],
  [
    'wing-guard',
    [
      ['Pinned', 'wing-guard', '+0.15 s hold on an intercepted Shrike'],
      ['Heavy landing', 'quake', '+0.3 s delay before the intercepted Shrike can dive again'],
      ['Rebuff', 'stride', 'Knock the intercepted Shrike back at +3 m/s'],
      ['Feather shield', 'brace', 'Restore 6 guard on an interception'],
      ['Second watch', 'quick', '−7% interception recovery'],
    ],
  ],
  [
    'flareguard',
    [
      ['Halo', 'flareguard', '+0.5 m deflection radius'],
      ['Scatter', 'storm', 'Deflected shots travel away 12% faster'],
      ['Sun shield', 'brace', 'Restore 5 guard per successful flash'],
      ['Afterglow', 'dodge', 'Gain 0.1 s invulnerability per pick after a successful flash'],
      ['Bright wick', 'quick', '−5% Backlight cooldown'],
    ],
  ],
  [
    'backtrace',
    [
      ['Deep imprint', 'backtrace', 'Rewind 0.1 s further into the past'],
      ['Fade out', 'dodge', '+0.05 s invulnerability on arrival'],
      ['Loose footing', 'stride', 'Reduce remaining dash cooldown by 0.2 s on arrival'],
      ['Safe return', 'brace', 'Restore 6 guard on arrival'],
      ['Short echo', 'quick', '−5% Retrace cooldown'],
    ],
  ],
  [
    'tuningfork',
    [
      ['Sounding', 'tuningfork', '+0.8 m search radius for deposits and enemies'],
      ['Overtone', 'keen', '+8 base pulse damage'],
      ['Broad frequency', 'field', '+0.3 m pulse radius'],
      ['Kickback', 'quake', '+1.5 m/s outward impulse against non-boss targets'],
      ['Resonator', 'quick', '−5% Tuning Fork cooldown'],
    ],
  ],
])
