import type { Five } from './fieldPaths.ts'

// Order is part of the run state. The first entry maps to p1, the last to p5.
export const strikePaths = new Map<string, Five>([
  [
    'opener',
    [
      ['First blood', 'opener', '+5% opening volley damage'],
      ['Long barrel', 'horizon', '+10% opening round flight time, excluding mortar and solar weapons'],
      ['Breach', 'pierce', 'Opening rounds pierce one more target, except rockets and mortar'],
      ['Cold chamber', 'focus', '+0.5 special charge when firing from a full magazine'],
      ['Perfect start', 'opener', '+12% base opening volley damage after a perfect reload'],
    ],
  ],
  [
    'pierce',
    [
      ['Drill point', 'pierce', 'One extra penetration on non-rocket rounds'],
      ['Through and through', 'rifle', '+5% damage after each pierced foe, up to three boosts'],
      ['Rifling', 'quick', '+5% round speed, excluding mortar, solar weapons and rockets'],
      ['Hollow core', 'shotgun', '+3% non-rocket round damage'],
      ['Long needle', 'horizon', '+0.06 s flight time, excluding mortar, solar weapons and rockets'],
    ],
  ],
  [
    'split',
    [
      ['Loaded wings', 'split', '+5 percentage points to Split side shot damage'],
      ['Outer fan', 'shotgun', 'Spread side shots 3° farther out'],
      ['Fast flanks', 'quick', '+8% side shot speed, excluding mortar and solar weapons'],
      ['Barbed tips', 'pierce', 'Side rounds pierce one more foe, except rockets and mortar'],
      ['Broadheads', 'harpoon', '+0.025 m side shot hit radius'],
    ],
  ],
  [
    'dodge',
    [
      ['Feather step', 'dodge', '+1 percentage point dodge chance, up to 45%'],
      ['Slip away', 'afterimage', '+0.06 s protection on an automatic dodge'],
      ['Long slip', 'dash', '+0.15 m sidestep on an automatic dodge'],
      ['Sure footing', 'block', 'Recover 4 guard on an automatic dodge'],
      ['Reset', 'quick', 'Cut dash cooldown by 0.18 s on an automatic dodge'],
    ],
  ],
  [
    'span',
    [
      ['Broad reach', 'span', '+3% area rating'],
      ['Long edge', 'reachblade', '+0.12 m katana reach'],
      ['Flail', 'censer', '+0.20 m on censer sweeps'],
      ['Siege', 'mortar', '+0.20 m mortar blast radius before area bonuses'],
      ['Sun wheel', 'blades', '+0.20 m blade orbit radius before area bonuses'],
    ],
  ],
  [
    'linger',
    [
      ['Ragged cut', 'linger', '+5% of direct weapon damage as bleeding'],
      ['Banked coals', 'pyre', '+0.20 s burning'],
      ['Slow venom', 'viper', '+0.25 s poison'],
      ['White heat', 'flame', '+6% burn damage per second'],
      ['Virulence', 'shard', '+7% poison damage per second'],
    ],
  ],
  [
    'vamp',
    [
      ['Rich blood', 'heart', 'Heal 2 extra HP on each Lifeline pulse'],
      ['Quick pulse', 'quick', 'Need one fewer defeat for Lifeline, minimum four'],
      ['Red guard', 'block', 'Restore 4 guard on each Lifeline pulse'],
      ['Triage', 'suture', 'Heal 4 extra HP on pulses below 30% health'],
      ['Transfusion', 'vamp', 'Gain 0.5 special charge per pulse'],
    ],
  ],
  [
    'focus',
    [
      ['Live wire', 'focus', '+6% base special charge on kills'],
      ['Giant spark', 'execution', '+0.75 special charge for each Brute or boss defeated'],
      ['Reclaim', 'siphon', 'Keep 0.5 charge after using a special'],
      ['Quick fuse', 'quick', '−5% special cooldown'],
      ['Discharge', 'storm', '+4% base special attack damage'],
    ],
  ],
  [
    'thorns',
    [
      ['Halo', 'aura', '+0.25 m parry pulse radius'],
      ['Mirror edge', 'thorns', '+5 damage to the parry pulse'],
      ['Rebuff', 'quake', '+12% knockback on parry pulses'],
      ['Bastion', 'block', 'Recover 3 extra guard per parry'],
      ['Conduct', 'focus', 'Gain 0.5 special charge per parry'],
    ],
  ],
  [
    'shock',
    [
      ['Branch', 'lightning', 'Shock can arc to one more foe'],
      ['Bridge', 'storm', '+0.45 m between Shock targets'],
      ['High tension', 'shock', '+4 base damage per Shock arc'],
      ['Short circuit', 'quick', '−0.05 s between Shock triggers'],
      ['Pilot spark', 'field', '+0.65 m search radius for the first Shock target'],
    ],
  ],
  [
    'electric-shot',
    [
      ['Live rounds', 'electric-shot', '+6% base electric round damage'],
      ['Overload', 'storm', '+8% electric round damage to Brutes and bosses'],
      ['Conductor', 'pierce', 'Electric rounds pierce one more foe, except rockets and mortar'],
      ['Static field', 'field', '+0.02 m electric round hit radius, except mortar'],
      ['Ion trail', 'horizon', '+0.07 s electric round flight, excluding mortar and solar weapons'],
    ],
  ],
])
