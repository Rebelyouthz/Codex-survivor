import type { Five } from './fieldPaths.ts'

export const traitPaths = new Map<string, Five>([
  [
    'executioner',
    [
      ['Short sentence', 'execution', '+1 percentage point to the execution threshold'],
      ['Red writ', 'vamp', 'Heal 1 HP per threshold execution'],
      ['Reap', 'focus', '+0.4 special charge per threshold execution'],
      ['No reprieve', 'keen', '+8% hit damage to foes below 30% HP, including bosses'],
      ['Headsman', 'katana', 'Katana executions trigger 2 percentage points earlier'],
    ],
  ],
  [
    'frenzy',
    [
      ['Long hunt', 'quick', '+0.5 s streak duration'],
      ['Higher pitch', 'rush', '+1 maximum streak stack'],
      ['First blood', 'execution', '+1 extra stack when starting a streak'],
      ['Hot feed', 'magazine', '−5% reload time if started during a streak'],
      ['Rage', 'keen', '+5% regular attack damage at 3 or more stacks'],
    ],
  ],
  [
    'scavenger',
    [
      ['Wide net', 'field', '+0.22 m pickup radius'],
      ['Gilded rune', 'scavenger', '+1 XP per XP pickup worth at least 12 before bonuses'],
      ['Small change', 'sling', '+1 coin every 5 coin pickups'],
      ['Rune current', 'rift', 'Pull XP pickups 15% faster'],
      ['Forager', 'heart', 'Heal 1 HP every 12 XP pickups'],
    ],
  ],
  [
    'second-wind',
    [
      ['New blood', 'vital', '+5% max HP recovered on revival, capped at full health'],
      ['Grace', 'dodge', '+0.5 s invulnerability on revival'],
      ['Break away', 'dash', 'Recover 1 s of dash cooldown on revival'],
      ['Rekindle', 'focus', '+3 special charge on revival, up to 12'],
      ['Rebirth', 'brace', 'Shield 10 damage from the next hit after revival'],
    ],
  ],
  [
    'still-hand',
    [
      ['Quick sight', 'quick', 'Focus 3 ticks (0.05 s) sooner, minimum 1 tick'],
      ['Vise grip', 'focus', '−8% remaining scatter while focused'],
      ['Bullseye', 'keen', '+6% regular ranged attack damage while focused'],
      ['Set brace', 'block', 'Take 4% less damage while focused'],
      ['Still air', 'horizon', '+8% projectile speed while focused'],
    ],
  ],
  [
    'two-breaths',
    [
      ['Deep breath', 'quick', '+0.20 s protection per perfect reload'],
      ['Iron lungs', 'brace', '+5 percentage points of damage resistance during protection'],
      ['Second guard', 'block', 'Restore 8 guard on a perfect reload'],
      ['Exhale', 'dash', 'Recover 0.25 s of dash cooldown on a perfect reload'],
      ['Rippling shot', 'keen', '+8% regular attack damage during protection'],
    ],
  ],
  [
    'last-rivet',
    [
      ['Early fracture', 'execution', 'Brute and boss impact window starts 5 HP percentage points earlier'],
      ['Loose plate', 'reachblade', '+20% bonus push strength in the impact window'],
      ['Breach', 'keen', '+10% hit damage in the impact window'],
      ['Counterweight', 'block', 'Restore 10 guard on crossing half HP against a brute or boss'],
      ['Recoil', 'dash', 'Recover 0.5 s of dash cooldown on crossing half HP against a brute or boss'],
    ],
  ],
  [
    'suture',
    [
      ['Clean stitch', 'heart', '+1 HP on reload'],
      ['Triage', 'vital', '+2 HP on reload below 35% health'],
      ['Fine thread', 'focus', '+2 HP on perfect reload'],
      ['Splint', 'block', 'Restore 4 guard on reload'],
      ['Needlework', 'quick', '−5% reload time if started below half HP'],
    ],
  ],
  [
    'reserve-core',
    [
      ['Flux loop', 'quick', '−3% automatic cooldown'],
      ['Overload', 'storm', '+4% automatic hit damage'],
      ['Emergency cell', 'vital', '−6% automatic cooldown when cast below half HP'],
      ['High capacity', 'focus', '+6% automatic hit damage at rank 5 or higher'],
      ['Cold start', 'rift', '−6% automatic cooldown on ranks 1–3'],
    ],
  ],
  [
    'horizon',
    [
      ['Tailwind', 'rush', '+5% base shot speed and flame and shell reach'],
      ['Broadhead', 'pierce', '+8% projectile hit radius'],
      ['Deadeye', 'focus', '−6% remaining shot scatter'],
      ['Long barrel', 'sling', '+4% projectile lifetime, excluding fixed-range solar shots'],
      ['Opening salvo', 'keen', '+9% projectile damage on first regular shot from a full magazine'],
    ],
  ],
])
