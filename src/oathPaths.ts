import { CALLINGS } from './callings.ts'
import type { CallingId } from './callings.ts'
import type { Five } from './fieldPaths.ts'

// Order is shared with the simulation. The first two choices belong to the
// specific calling. The last three let a player invest in a gift or rite.
type Path = Five[number]
type Pair = [Path, Path]
const starts: Record<CallingId, Pair> = {
  huntress: [
    ['Opening flight', 'pierce', 'Loose four spirit arrows now'],
    ['Lookout', 'horizon', 'Spirit arrows search 2 m farther'],
  ],
  herald: [
    ['Distant thunder', 'storm', 'Start 7 hits closer to the first Answering Sky'],
    ['Conductor', 'lightning', '+5% electric impact damage'],
  ],
  reaver: [
    ['Transfusion', 'vital', 'Heal 26 HP now. Excess shields the next hit.'],
    ['Red iron', 'heart', '+9 maximum HP and heal 9 HP'],
  ],
  keeper: [
    ['Gatehouse', 'block', 'Absorb 14 damage from the next hit that gets past your ward'],
    ['Keystone', 'brace', 'Standing Ward bursts reach 0.6 m farther'],
  ],
  winter: [
    ['Cold snap', 'nova', 'Freeze nearby foes within 7 m for 2 s now. Kings and Wardens slow.'],
    ['White trail', 'frost', 'Bitter Cold reaches 0.6 m farther'],
  ],
  ember: [
    ['Firebrand', 'flame', 'Start two kills closer to the first Wildfire burst'],
    ['Hot ash', 'pyre', '+5% fire impact damage'],
  ],
  singer: [
    ['Pale lanterns', 'rift', 'Release three hunting wisps now'],
    ['Grave light', 'field', 'All hunting wisps search 2 m farther'],
  ],
}

const gifts: Record<CallingId, Five> = {
  huntress: [
    ['Split shaft', 'split', '+1 spirit arrow per flight at 50% damage'],
    ['Barbs', 'pierce', '+2 base damage per arrow'],
    ['Wind rider', 'quick', '+2 m/s arrow pursuit speed'],
    ['Long flight', 'horizon', '+0.3 s arrow lifetime'],
    ['Falcon', 'focus', '+0.03 steering strength per step'],
  ],
  herald: [
    ['Forked sky', 'split', '+1 Answering Sky target'],
    ['Bright arc', 'lightning', '+3 base bolt damage'],
    ['Cloud line', 'storm', '+0.5 m per jump'],
    ['Gathering storm', 'rift', '+0.5 m to find the initial target'],
    ['Nine bells', 'quick', 'Trigger one weapon hit sooner'],
  ],
  reaver: [
    ['Thirst', 'heart', '+0.08 base healing per hit'],
    ['Quick pulse', 'quick', 'Shorten the healing interval by 2 ticks (33 ms)'],
    ['Deep red', 'vamp', '+6% base damage at full missing life, scaled by life missing'],
    ['Clot', 'block', 'Take 4% less damage below half HP'],
    ['Last drop', 'vital', 'Heal another 0.25 HP per eligible hit below 30% HP'],
  ],
  keeper: [
    ['Rebuild', 'quick', 'Ward returns 0.5 s sooner'],
    ['Afterwall', 'block', '+0.1 s invulnerability when the ward breaks'],
    ['Fault', 'quake', '+0.4 m ward burst radius'],
    ['Gravel', 'blades', '+4 base burst damage'],
    ['Stone salve', 'heart', 'Heal 3 HP when the ward breaks'],
  ],
  winter: [
    ['Snow line', 'frost', '+0.35 m Bitter Cold radius'],
    ['Rime', 'nova', 'Chill persists 0.2 s longer'],
    ['Cold grip', 'rift', 'Chilled foes lose 3 more percentage points of movement speed'],
    ['Brittle', 'ice-shard', '+2 percentage points of base vulnerability on chilled foes'],
    ['Flurry', 'quick', 'Spread chill 3 ticks (50 ms) more often'],
  ],
  ember: [
    ['Firebreak', 'pyre', '+0.25 m base burst radius'],
    ['Charcoal', 'flame', '+3 base burst damage'],
    ['Backdraft', 'quake', '+1.5 outward impulse on bursts'],
    ['Oil', 'linger', 'Burns last 0.2 s longer'],
    ['Warmth', 'heart', 'Recover 0.5 HP per Wildfire burst'],
  ],
  singer: [
    ['Return', 'quick', 'Wisps begin hunting 0.06 s sooner'],
    ['Lantern wick', 'field', '+0.5 s wisp lifetime'],
    ['Pursuit', 'stride', '+1.5 m/s wisp pursuit speed'],
    ['Dirge', 'vamp', '+4 base damage per Restless Dead wisp'],
    ['Bloodhound', 'focus', '+0.025 steering strength per step for wisps'],
  ],
}

const rites: Record<CallingId, [Path, Path, Path]> = {
  huntress: [
    ['Wider rain', 'field', '+5% Arrowfall reach and radius'],
    ['Pinpoint', 'focus', '+8 percentage points to target a crowd'],
    ['Heavy shafts', 'pierce', '+0.6 knockback impulse per arrow'],
  ],
  herald: [
    ['Far judgement', 'horizon', '+1.5 m bolt targeting reach'],
    ['Double sentence', 'storm', '+1 secondary jump per bolt'],
    ['Reprieve', 'block', '+0.12 s protection when casting'],
  ],
  reaver: [
    ['Blood tide', 'frenzy', '+6 percentage points to Blood Moon attack rate'],
    ['Sustain', 'vamp', '+1 HP per Blood Moon kill'],
    ['Surge', 'quake', '+5% opening blast radius'],
  ],
  keeper: [
    ['Stone teeth', 'quake', '+6% rise and collapse blast radii'],
    ['Rampart', 'block', 'Take 4 percentage points less damage inside the circle'],
    ['Final slab', 'execution', '+12 base collapse damage'],
  ],
  winter: [
    ['Ice shelf', 'frost', '+5% freeze and shatter radius'],
    ['Heavy snow', 'nova', '+0.3 s to the opening hold or slow'],
    ['Breakaway', 'quake', '+2 shatter impulse'],
  ],
  ember: [
    ['Crater', 'meteor', '+5% stone impact radius'],
    ['Star chart', 'horizon', '+1 m crowd search radius'],
    ['Sunfall', 'quake', '+2 stone impact impulse'],
  ],
  singer: [
    ['Counterpoint', 'split', '+2 Choir wisps per cast'],
    ['Wide chorus', 'field', '+0.4 m wisp spawn radius'],
    ['Sanctuary', 'block', '+0.12 s protection when casting'],
  ],
}

const oaths: Record<CallingId, Five> = {
  huntress: [
    ['Fletching', 'pierce', '+3 percentage points to ranged damage'],
    ['Sky hunter', 'horizon', '+7% ranged hit damage to winged enemies'],
    ['Deep quiver', 'magazine', 'Restore 12% reserves now'],
    ['Deadeye', 'focus', '+5% ranged headshot damage'],
    ['Moon sight', 'opener', '+4% ranged damage to full-health enemies'],
  ],
  herald: [
    ['Rhythm', 'quick', '+2 percentage points to attack speed'],
    ['Rapid volley', 'pistol', '+3 percentage points to ranged attack speed'],
    ['Flash cut', 'katana', '+3 percentage points to katana attack speed'],
    ['Last spark', 'heart', '+4 percentage points to attack speed below half HP'],
    ['Tempest', 'frenzy', '+4 percentage points to attack speed at a 10-hit combo'],
  ],
  reaver: [
    ['Bone marrow', 'heart', '+5 maximum HP and heal 5 HP'],
    ['Red feast', 'vamp', 'Heal 10 HP now. Excess shields the next hit.'],
    ['Red drops', 'vital', '+10% healing from health pickups'],
    ['Thick skin', 'block', 'Take 3% less damage below half HP'],
    ['Staunch', 'brace', 'Absorb 7 damage from the next hit'],
  ],
  keeper: [
    ['Granite', 'block', '+1.5 percentage points to mitigation, capped at 50%'],
    ['Mason', 'brace', '+5 maximum guard and restore 5 guard'],
    ['Rebound', 'thorns', 'Recover 4 additional guard on parry'],
    ['Bedrock', 'vital', '+4 maximum HP and heal 4 HP'],
    ['Counterweight', 'block', '+2.5 points of mitigation at full guard, capped at 50%'],
  ],
  winter: [
    ['Snow Blind', 'dodge', '+1 percentage point to dodge, capped at 45%'],
    ['Black ice', 'frost', '+2 points of dodge chance below half HP, capped at 45%'],
    ['Hushed', 'stride', '+0.15 m sidestep on an automatic dodge'],
    ['Drift', 'dash', '+0.06 s protection on an automatic dodge'],
    ['Shelter', 'brace', 'Restore 4 guard on an automatic dodge'],
  ],
  ember: [
    ['Fuel', 'pyre', '+3 percentage points to damage over time'],
    ['Bellows', 'field', '+2 percentage points to area scale'],
    ['Cinders', 'flame', '+4% fire impact damage'],
    ['Corrosion', 'viper', '+5% poison impact damage'],
    ['Flashpoint', 'meteor', '+6% damage to burning enemies'],
  ],
  singer: [
    ['Refrain', 'quick', '−1 percentage point to automatic cooldown, capped at 40%'],
    ['Overtone', 'aura', '+3% base power damage modifier'],
    ['Echo', 'quick', '−2 points of automatic cooldown at ranks 1–3, capped at 40%'],
    ['Verse', 'focus', '−2 points of automatic cooldown at ranks 4–8, capped at 40%'],
    ['Lullaby', 'heart', '−2 points of automatic cooldown below half HP, capped at 40%'],
  ],
}

export const oathPaths = new Map<string, Five>()
for (const { id, gift, riteName } of CALLINGS) {
  oathPaths.set(id, [
    ...starts[id],
    [gift, 'keen', '+8% base gift strength'],
    [riteName, 'focus', '+10% base rite damage'],
    ['Fast return', 'quick', '+6% base rite charge rate'],
  ])
  oathPaths.set(id + '-gift', gifts[id])
  oathPaths.set(id + '-rite', [
    [riteName + ' · Force', 'keen', '+8% base rite damage'],
    [riteName + ' · Rhythm', 'quick', '+4% base rite charge rate'],
    ...rites[id],
  ])
  oathPaths.set(id + '-oath', oaths[id])
}
