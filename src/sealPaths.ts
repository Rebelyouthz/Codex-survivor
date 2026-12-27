import { omenPaths } from './omenCards.ts'
import type { Five } from './fieldPaths.ts'

export const sealPaths = new Map<string, Five>([
  ...omenPaths,
  [
    'cornered',
    [
      ['Bared teeth', 'cornered', '+0.3% damage per nearby foe'],
      ['Scent', 'field', '+0.45 m to the radius that counts nearby foes'],
      ['Pack hunter', 'execution', 'Count up to 2 more nearby foes'],
      ['Stand firm', 'brace', 'Take 4% less damage with at least 4 foes nearby'],
      ['Bloodied', 'vamp', '+0.5% damage per nearby foe below half HP'],
    ],
  ],
  [
    'splinters',
    [
      ['Sharp ends', 'keen', '+5 base splinter damage'],
      ['Long bones', 'reachblade', '+1 m splinter targeting range and longer flight'],
      ['Sling', 'quick', '+25% splinter speed'],
      ['Barbs', 'splinters', '+0.12 m splinter hit radius'],
      ['Split plate', 'pierce', '+30% splinter damage to Brutes and bosses'],
    ],
  ],
  [
    'hourglass',
    [
      ['Fine sand', 'hourglass', '+0.20 s slow duration'],
      ['Wide wake', 'field', '+0.65 m base slow radius'],
      ['Deep sand', 'rift', 'Slowed non-boss foes lose 5 more percentage points of speed'],
      ['Stolen time', 'focus', '+5% hit damage against foes slowed by Black Hourglass'],
      ['Rewind', 'dash', 'Recover 0.06 s of dash cooldown if the slow catches a foe, down to 0.37 s'],
    ],
  ],
  [
    'tooth',
    [
      ['Gold crown', 'tooth', 'Raise the Golden Tooth damage cap by 4 percentage points'],
      ['Bargain', 'scavenger', 'Each damage step costs 4 fewer coins found'],
      ['Coin pull', 'field', '+1 m pickup radius for coins'],
      ['Bread money', 'heart', 'Heal 1 HP per coin pickup'],
      ['Full purse', 'keen', '+2% damage outside the cap after finding 50 coins'],
    ],
  ],
  [
    'momentum',
    [
      ['Flying start', 'quick', 'Build stride 20% faster'],
      ['Coast', 'stride', 'Lose stride 25% slower'],
      ['Running blow', 'momentum', '+2.5% damage at full stride, scaling with stride'],
      ['Easy pace', 'rush', 'Build stride at 10 percentage points less of base running speed'],
      ['Rolling guard', 'block', 'Take 4% less damage at full stride'],
    ],
  ],
])
