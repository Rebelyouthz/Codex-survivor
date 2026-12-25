import { WEAPON_SPECS } from './combat.ts'
import { FEATS } from './feats.ts'
import {
  gain,
  settleTicks,
  plateDamage,
  stoneHit,
  callRate,
  lensTime,
  recoveryRate,
  swordCadence,
  type Discipline,
} from './stationRanks.ts'

export const disciplines = {
  breaker: [
    'Plate breaker',
    'guard',
    'More damage to brutes and intact stone hides. Ordinary targets take the same damage.',
  ],
  steady: [
    'Steady grip',
    'optic',
    'Less gun spread and faster recoil recovery. Still Hand settles sooner if you draw it.',
  ],
  return: ['Quick return', 'katana', 'Recover sooner between katana strikes. Damage and reach stay the same.'],
  cooling: ['Lens coolant', 'frost', 'Cool the glass gun faster on reload. Each shot still adds 20 heat.'],
  footing: ['Sure footing', 'boots', 'Recover guard faster when lowered. Liv regains her stance sooner after a hit.'],
  bond: [
    'Bond',
    'mossling',
    'Your companion’s command charges faster from both time and kills. Its independent reaction stays the same.',
  ],
} as const

// Fixed reference equipment, with no outside effects, so a change at the station is isolated.
export function example(mode: Discipline, rank: number) {
  const bonus = gain(rank)
  switch (mode) {
    case 'breaker':
      return ['100 damage against intact stone', Math.round(stoneHit(plateDamage(100, 0, bonus), true)) + ' dmg']
    case 'steady':
      return ['Still Hand · time to focus', Math.round((settleTicks(bonus) * 1000) / 60) + ' ms']
    case 'return':
      return ['Katana · average interval', Math.round(swordCadence(WEAPON_SPECS.katana.cadence, bonus) * 1000) + ' ms']
    case 'cooling':
      return ['Glass gun · full cooling cycle', lensTime(WEAPON_SPECS.glassgun.reload, bonus).toFixed(2) + ' s']
    case 'footing':
      return ['Guard restored per second', recoveryRate(false, bonus).toFixed(2)]
    case 'bond':
      return [
        'Foxfire · empty to full without kills',
        (FEATS.foxfire.recharge / callRate(1, 0, bonus)).toFixed(2) + ' s',
      ]
  }
}
