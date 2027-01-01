import { isFieldArm } from './fieldArms.ts'
import { fieldProfile } from './fieldStrikes.ts'
import { isTrialPower } from './trialArms.ts'
import { trialProfile } from './trialPowers.ts'
import { CRASH_FIRST, CRASH_GAP, CRASH_STRIDE, isTerrainPower, PULSE_GAP, SWEEP_TICKS, terrainProfile } from './terrainPowers.ts'
import { DIVE, FLOCK, GRASP, HEX_ARM, TOLL_SPEED } from './arsenal.ts'
import { isAutoRelic, relicStats } from './autoRelics.ts'
import type { SurvivorPowerId } from './combat.ts'
import { beeRange, beeTime, grainReach, grains, orbitRadius, skyDamage, skyWait } from './eclipse.ts'
import { fused } from './mastery.ts'
import { powerWeight, type PathId } from './refinement.ts'
import { bladeCount, REAP_TICKS } from './steel.ts'

export const value = (n: number) => String(Number(n.toFixed(2)))
export const metres = (n: number) => value(n) + ' m'
export const seconds = (ticks: number) => value(ticks / 60) + ' s'

/** Capacity and healing are independent, and only the latter is clipped by missing health. */
export function vitalGain(rank: number, strength: number, branch?: PathId) {
  return {
    capacity: Math.round((rank > 4 ? 9 : 18) * strength) + (branch === 'p1' ? 8 : 0),
    healing: Math.round((rank > 4 ? 14 : 24) * strength) + (branch === 'p2' ? 10 : 0),
  }
}

type PowerView = {
  levels: Readonly<Record<string, number>>
  path: (id: string, key: PathId) => number
  form: boolean
  mask: number
  area: number
  multiplier: number
  recovery: number
}

/** Common display model for the face, rank table, inspection and individual path previews.
 * Damage is per contact, before enemy modifiers. Only the attack's actual cast clock is rounded. */
export function powerMetric(id: SurvivorPowerId, rank: number, view: PowerView) {
  const { levels, path, form, mask, area, multiplier, recovery } = view
  const n = powerWeight(rank)
  const sig = path(id, 'signature'), tech = path(id, 'technique'), echo = path(id, 'echo')
  const wide = !!(mask & 1), strong = !!(mask & 2)
  const tuned = strong ? 1.16 : 1
  const evolved = tuned * (n === 5 ? 1.15 : 1)
  const paired = fused(levels, id)
  const radius = (r: number) => metres(r * area)
  const result = (base: number, ticks: number, unit: string, summary: string, trigger: string, details = '') => {
    const damage = base * multiplier
    const wait = recovery === 1 ? Math.ceil(ticks) : Math.round(ticks * recovery)
    const interval = id === 'blades' && n === 5 ? 'Always active' : seconds(wait)
    const metric = value(damage) + ' ' + unit + ' · ' + summary
    const facts = [
      ['Trigger', trigger],
      ['Hit', value(damage) + ' ' + unit + ' · ' + value(base) + ' base · before target modifiers'],
      ['Recovery', interval],
    ]
    if (details) facts.push(['Effect', details])
    return { metric, damage, interval, facts }
  }
  if (isFieldArm(id)) {
    const p = fieldProfile(id,n,area,wide,strong,sig,tech,echo,form)
    const range = metres(p.reach), r = metres(p.r), width = metres(p.r*2)
    const trigger = (id === 'stormheron' || id === 'skyaxe' || id === 'ghostbow' ? 'Most HP within ' : 'Nearest foe within ') + range
    const show = (unit: string, summary: string, effect: string) => result(p.damage,p.wait,unit,summary,trigger,effect)
    switch (id) {
      case 'knifeflight':
        return show('per knife',p.count+' knives',width+' wide · '+p.span+' per blade · once per foe'+
          (echo ? ' · +35% below half HP' : '')+(form ? ' · +25% on first body' : ''))
      case 'stormlash':
        return show('per sweep',p.span+'° · '+range,'Outer third +45%'+(echo ? ' · 0.42 s hold on light foes' : '')+
          (form ? ' · 45% reverse sweep' : ''))
      case 'fusepot':
        return show('per blast',r+' radius',seconds(p.duration)+' fuse · pushes light foes'+
          (echo ? ' · +40% in inner half' : '')+(form ? ' · second blast at 40% after 0.18 s' : ''))
      case 'skyaxe':
        return show('per cut',width+' wide',seconds(p.duration)+' flight · extends '+metres(p.span)+
          (form ? ' both ways' : ' ahead, 0.95 m behind')+(echo ? ' · +40% on landing point' : ''))
      case 'stormheron':
        return show('outward', width+' lane', 'Return hit '+(form ? 80 : 45)+'% · once per pass'+
          (echo ? ' · +35% vs Brutes and bosses' : ''))
      case 'saltspire':
        return show('per spire', p.count+' spires', r+' radius · once per foe · holds light foes '+(form ? '.95' : '.45')+' s'+
          (echo ? ' · inner half +40%' : ''))
      case 'ghostbow':
        return show('per arrow',p.count+' arrows',width+' wide · '+p.span+' bodies per arrow'+
          (echo ? ' · last arrow +40%' : '')+(form ? ' · +50% past first body' : ''))
      case 'ramshead':
        return show('on contact',width+' lane','Accelerates up to +50% over '+range+
          (echo ? ' · +35% vs Brutes and bosses' : '')+(form ? ' · pin light foes 0.65 s' : ''))
      case 'glassharp':
        return show('first wave',p.count+' notes',range+' radius · extra notes 55%'+
          (echo ? ' · outer third +40%' : '')+(form ? ' · all chill 1.45 s' : ' · extra notes chill 0.78 s'))
      case 'stonehail':
        return show('per stone',p.count+' stones',r+' radius · once per foe'+
          (echo ? ' · +35% vs Brutes and bosses' : '')+(form ? ' · centre stone +30%' : ''))
      case 'dustdevil':
        return show('per pulse',p.count+' pulses',r+' radius · pulls light foes at '+(form ? '8' : '4.5')+
          ' m/s'+(echo ? ' · final pulse +55%' : ''))
      case 'waspnest':
        return show('per sting',p.count+' wasps',r+' hunt radius · one wasp per foe'+
          (echo ? ' · +45% vs poisoned' : '')+(form ? ' · first wasp +60%' : ''))
    }
  }
  if (isTrialPower(id)) {
    const p = trialProfile(id,n,area,wide,strong,sig,tech,echo,form)
    const range = metres(p.reach), r = metres(p.radius)
    const target = 'Nearest foe within ' + range
    const impact = (summary: string, trigger: string, detail: string) =>
      result(p.damage,p.wait,'damage',summary,trigger,detail)
    switch (id) {
      case 'emberkite':
        return impact(r + ' radius','Farthest foe within ' + range,form ? '+30% across the blast' : '+30% in outer half')
      case 'hailwheel':
        return impact(r + ' radius','Foe within ' + r,value(.75 + .65*tech) + ' s chill · ' +
          (form ? 'repel and hold light foes for 0.45 s' : 'repel light foes in inner half') + (echo ? ' · +35% in inner half' : ''))
      case 'thornshot':
        return impact((form ? '2 × ' : '') + p.width + '° cone','Nearest foe within ' + r,'+30% below half health')
      case 'voltlance':
        return impact(metres(p.radius*2) + ' width','Highest HP within ' + range,
          (form ? 'Fires both ways' : 'Pierces the line') + (echo ? ' · +35% on primary target' : ''))
      case 'gravechoir':
        return impact(p.count + ' targets','Lowest HP within ' + r,'Double below ' + (form ? 50 : 30) + '% HP' +
          (echo ? ' · +35% on first target' : ''))
      case 'firefault':
        return impact(p.count + ' pillars',target,r + ' radius · once per foe' +
          (echo ? ' · +40% in centre pillar' : '') + (form ? ' · launches lighter foes' : ''))
      case 'glacialrift':
        return impact(metres(2*p.radius) + (form ? ' cross' : ' wall'),target,
          metres(2*p.width) + ' thick · ' + value(1.4 + .9*echo) + ' s chill')
      case 'briarwell':
        return impact(r + ' radius',target,'Pulls lighter foes' + (tech ? ' 75% harder' : '') +
          (form ? ' · 0.65 s hold' : '') + (echo ? ' · 1 s slow' : ''))
      case 'thunderhead':
        return impact(p.count + ' targets','Highest HP within ' + range,r + ' per jump · −' + (echo ? 4 : 10) +
          '% per jump' + (form ? ' · +40% on first strike' : ''))
      case 'twinfall':
        return impact('2 × ' + r,'Nearest and farthest within ' + range,'One hit per foe' +
          (form ? ' · +45% in overlap' : '') + (echo ? ' · +30% in inner half' : ''))
      case 'razorwing':
        return impact(p.count + ' blades · ' + metres(2*p.radius),target,'Overlap 100% / 45%' +
          (form ? ' / 35%' : '') + (echo ? ' · +35% at the crossing' : '') + ' · bleed +22% over 1.5 s')
      case 'soulfang':
        return impact(p.count + ' bites','Highest HP within ' + r,
          'Heal 3% of HP removed' + (form ? ' · +55% against a lone target' : ''))
      case 'tidefork':
        return impact(p.count + ' jets · ' + range,target,metres(2*p.radius) + ' per jet · 35% on extra hits' +
          (form ? ' · centre +40%' : '') + ' · push light foes ' + value(3.3 + echo*3) + ' m/s · +25% ice and electric for 3 s')
      case 'voidloom':
        return impact(p.count + ' links',target,'Link highest HP within ' + r + ' of each victim' +
          (echo ? ' · +45% on last' : '') + (form ? ' · hold light foes 0.45 s' : '') + ' · +12% direct damage for 3 s')
      case 'cindercoil':
        return impact(r + ' radius',target,metres(2*p.width) + ' burning trail' +
          (echo ? ' · +35% in outer half' : '') + (form ? ' · twin trail hits for 50% on overlap' : ''))
      case 'bloodmill':
        return impact(r + ' radius',target,metres(2*p.width) + ' rim · bleed +22% over 1.5 s' +
          (echo ? ' · +35% below half HP' : '') + (form ? ' · centre hits for 60%' : ' · hollow centre'))
      case 'redtithe':
        return impact(p.count + ' victims','Lowest HP within ' + range,'Drain within ' + r + ' · heal 3% of HP removed' +
          (echo ? ' · +40% on first' : '') + (form ? ' · 1.25 s slow' : ''))
      case 'floodgate':
        return impact(metres(2*p.radius) + ' wide',target,'Push light foes ' + value(5.8 + echo*3) + ' m/s' +
          (form ? ' · +35% in last third' : '') + ' · +25% ice and electric for 3 s')
      case 'nightveil':
        return impact(r + ' radius','Highest HP within ' + range,'Rim repels light foes · core slows for 0.8 s' +
          (form ? ' and deals +50%' : '') + ' · +12% direct damage taken for 3 s')
      case 'blightpool':
        return impact(p.count + ' pools · ' + r,target,'Poison once per foe' +
          (echo ? ' · 0.9 s slow' : '') + (form ? ' · +35% in overlap' : ''))
    }
  }
  if (isTerrainPower(id)) {
    const p = terrainProfile(id, n, area, wide, strong, sig, tech, echo, form, !!paired)
    const target = 'Nearest foe within 10 m · strikes after ' + seconds(p.delay)
    switch (id) {
      case 'bramble':
        return result(p.damage, p.wait, 'damage', metres(p.radius * 2) + (form ? ' cross' : ' hedge'),
          'Ground foe within 10 m · stands for ' + seconds(p.duration),
          seconds(p.hold) + ' root · bosses and kings resist' + (paired ? ' · 1.5 s chill' : ''))
      case 'geyser':
        return result(p.damage, p.wait, 'per vent', metres(p.radius) + ' radius', target,
          'Launches lighter foes' + (tech ? ' · +40% within ' + metres(p.radius / 2) : '') +
          (form ? ' · second burst at 45%' : ''))
      case 'sundial':
        return result(p.damage * (form ? 0.7 : 1), p.wait, form ? 'out' : 'damage', p.arc + '° sweep',
          'Foe within ' + metres(p.radius) + ' · ' + seconds(SWEEP_TICKS) + ' per sweep',
          metres(p.width * 2) + ' width' + (form ? ' · ' + value(p.damage * multiplier / 2) + ' back' : '') +
          (echo ? ' · +35% beyond ' + metres(p.radius / 2) : ''))
      case 'mire':
        return result(p.damage, p.wait, 'per pulse', p.count + ' pulses', target,
          metres(p.radius) + ' radius · ' + seconds(PULSE_GAP) + ' apart · ' + seconds(p.hold) + ' slow' +
          (form ? ' · pulls inward' : ''))
      case 'avalanche':
        return result(p.damage, p.wait, 'damage', (form ? '3 × ' : '') + p.count + ' boulders',
          'Foe within ' + metres(CRASH_FIRST + CRASH_STRIDE * (p.count - 1) + p.radius) + ' · one hit per foe',
          metres(p.radius) + ' radius · ' + seconds(CRASH_GAP) + ' apart' +
          (tech ? ' · +35% first hit in each lane' : '') + (echo ? ' · knockback' : ''))
    }
  }
  if (isAutoRelic(id)) {
    const s = relicStats(id,rank,sig,tech,echo,wide,strong,form,paired,area)
    const range = metres(s.reach), first = 'Nearest foe within '+range
    switch (id) {
      case 'sunwheel':
        return result(s.damage,s.wait,'outward',metres(s.r)+' radius',first,
          'Returns to Liv · '+value(s.damage*s.back*(form ? 1.3 : 1)*multiplier)+' damage · once each way')
      case 'bonefan':
        return result(s.damage,s.wait,'per spike',s.count+' spikes',first,
          Math.round(s.sweep*360/Math.PI)+'° fan · '+s.pierce+' foes per spike · one hit per foe'+(form ? ' · +25% after first pierce' : ''))
      case 'frostchain':
        return result(s.damage,s.wait,'per hook',s.count+(s.count === 1 ? ' hook' : ' hooks'),'Closest foes within '+range,
          value(s.chill)+' s chill · pulls light foes'+(form ? ' and pins for 0.4 s' : ''))
      case 'scarab':
        return result(s.damage,s.wait,'per bite',s.count+' beetles','Lowest health fraction within '+range,
          'Poison · one beetle per foe'+(echo ? ' · +25% below half health' : '')+(form ? ' · +40% against poisoned foes' : ''))
      case 'prismray':
        return result(s.damage,s.wait,'per hit',metres(2*s.r)+' wide','Most health within '+range,
          'Electric · pierces the entire lane'+(echo ? ' · +25% to chosen foe' : '')+(form ? ' · +30% to Brutes and Wardens' : ''))
    }
  }
  const nearest = 'Nearest foe within 13 m'
  switch (id) {
    case 'ravens': {
      const count = Math.min(FLOCK, 2 + Number(rank >= 3) + Number(rank >= 6) + sig + Number(wide) + Number(paired))
      return result((12 + 3.5 * n) * tuned, Math.round(150 - 8 * n), 'per dive', count + ' ravens',
        'Foes within 10 m · ' + seconds(DIVE) + ' per dive',
        'Up to ' + (2 + Math.floor(n / 2) + 2 * tech) + ' dives per raven · 5.5 m between targets')
    }
    case 'hands': {
      const hold = 0.75 + 0.1 * n + 0.5 * tech + 0.5 * Number(paired)
      return result((15 + 4.6 * n) * tuned, Math.round(250 - 15 * n), 'damage',
        radius(1.9 + 0.16 * n + 0.45 * sig + (wide ? 0.4 : 0)) + ' radius',
        'Crowd within ' + metres(Math.sqrt(90)) + ' · strikes after ' + seconds(GRASP),
        value(hold) + ' s root · bosses and kings take damage but resist the hold')
    }
    case 'totem':
      return result((11 + 3.3 * n) * tuned * (paired ? 1.25 : 1), Math.round(500 - 22 * n), 'per shot',
        seconds(Math.round((40 - 2.6 * n) * (tech ? 0.75 : 1))) + ' per volley',
        'Foe within 12 m · first shot after ' + seconds(26) + ' · lasts ' + seconds(wide ? 510 : 390),
        'Poison · ' + (1 + sig) + (sig ? ' targets' : ' target') + ' within ' + metres(8 * Math.sqrt(area)))
    case 'hexes':
      return result((18 + 5.4 * n) * tuned, Math.round(62 - 4 * n), 'per burst',
        (4 + Math.floor(n) + 2 * sig) + ' signs',
        'Move ' + metres(Math.sqrt(1.5)) + ' between signs · arms in ' + seconds(HEX_ARM) + ' · lasts 11 s',
        'Foe within 0.95 m · fire burst over ' + radius(1.6 + 0.4 * tech + (wide ? 0.3 : 0) + 0.4 * Number(paired)))
    case 'bell': {
      const r = 4.9 + 0.35 * n + 0.9 * sig + Number(wide)
      const great = (14 + 4.3 * n) * tuned * (paired ? 1.2 : 1) * multiplier * 1.8
      return result((14 + 4.3 * n) * tuned * (paired ? 1.2 : 1), Math.round(262 - 15 * n), 'per toll',
        radius(r) + ' reach', 'Foe within 6.5 m · wave travels at ' + TOLL_SPEED + ' m/s',
        'Every ' + (tech ? 'second' : 'third') + ' toll reaches ' + radius(r + 1.4) + ' · ' +
        (form ? value(great * 0.7) + ' out + ' + value(great * 0.45) + ' back' : value(great) + ' damage'))
    }
    case 'meteor': {
      const r = meteorRadius(n, path, wide, form, area)
      const raw = 53 + 10 * n
      const extra = [
        form ? '3 stones · ' + value(raw * 1.05 * multiplier) + ' combined cap per foe' : '',
        strong ? 'echo ' + value(raw * 0.72 * multiplier) + ' after 0.35 s' : '',
        n === 5 ? 'extra hit ' + value(66 * multiplier) + ' over ' + radius(2.7) : '',
      ]
      const hit = result(raw * (form ? 0.62 : 1), 298 - 19 * n, form ? 'per stone' : 'damage',
        metres(r) + ' radius', nearest + ' · impact after ' + seconds(19),
        ['−12% per metre · minimum 55%', ...extra].filter(Boolean).join(' · '))
      if (echo) hit.facts.push(['Aftershock', value(raw * 0.22 * multiplier) + ' damage · ' + radius(2.1) + ' radius · 0.5 s later'])
      return hit
    }
    case 'lightning': {
      const tide = (key: PathId) => path('storm-tide', key)
      const fast = (levels.waterfall >= 3 && rank >= 3) || (levels.waterfall > 0 && levels['storm-tide'] > 0)
      const count = 2 + Math.floor(n) + (n === 5 ? 3 : 0) + (wide ? 2 : 0) + sig + tide('p5')
      return result(17 + 6 * n, (fast ? 142 : 207) - 14 * n, 'first hit', count + ' targets',
        nearest + ' · ' + metres(3.8 + 0.35 * tide('p3') + 0.25 * n + (strong ? 1.8 : 0) + 0.9 * echo) + ' per jump',
        '−11% per jump · minimum 55%' + (tech ? ' · extra bolt at 45%' : '') + (fast ? ' · Waterfall synergy active' : ''))
    }
    case 'waterfall': {
      const reach = 7.5 + 0.6 * path('storm-tide', 'p4') + 0.6 * n + 1.6 * echo + (strong ? 3 : 0)
      const width = 2 * (0.95 + 0.26 * n + 0.15 * path('storm-tide', 'p2')) * (1 + 0.22 * sig) * (wide ? 1.45 : 1)
      return result(12 + 5 * n, 222 - 16 * n, 'damage', radius(width) + ' wide',
        'Nearest foe within ' + (strong ? 11 : 8) + ' m · ' + metres(reach) + ' lane',
        'Pushes every foe in the lane' + (form ? ' · split wave 60% per side, 110% cap' : ''))
    }
    case 'rift':
      return result(15 + 5 * n, 245 - 15 * n, 'damage',
        radius((4 + 0.4 * n + 0.8 * echo + (wide ? 1.5 : 0)) * (form ? 0.7 : 1)) + ' radius', nearest,
        (paired ? 'Fire' : 'Electric') + ' · pulls all foes inward' + (tech ? ' · +25% within 2 m' : ''))
    case 'nova':
      return result((15 + 5 * n + (strong ? 12 : 0)) * (form ? 0.7 : 1), 245 - 15 * n, 'damage',
        radius(4 + 0.4 * n + 0.65 * sig + (wide ? 1.5 : 0)) + ' radius', nearest + ' · centred on Liv',
        'Ice · all foes in range' + (echo ? ' · +22% in the outer third' : '') + (form ? ' · 70% then 45% on marked foes' : ''))
    case 'aura': {
      const r = 2.35 + 0.15 * path('firestorm', 'p1') + 0.3 * n + 0.4 * sig + Number(wide)
      return result(8 + 5.2 * n + (strong ? 6 : 0), 83 - 6 * n, 'per pulse', radius(r) + ' radius',
        'Pulses around Liv even without a target', 'All foes in range' + (echo ? ' · every third pulse reaches ' + radius(r + 1.1) : ''))
    }
    case 'orbit':
      return result((10 + 3.1 * n) * evolved, 96 - 7 * n, 'per moon', (2 + sig) + ' moons', nearest,
        radius(1.35 + 0.12 * n + 0.55 * echo + (wide ? 0.35 : 0)) + ' ice radius each')
    case 'pyre':
      return result((12 + 3 * n) * evolved, 184 - 10 * n, 'per fire', (3 + sig) + ' fires', nearest,
        radius(1.2 + 0.08 * n + 0.45 * tech + (wide ? 0.25 : 0) + 0.35 * Number(paired)) + ' radius · 2.35 m apart' + (echo ? ' · +50% first burst' : ''))
    case 'quake':
      return result((22 + 5 * n) * evolved * (paired ? 1.2 : 1), 195 - 11 * n, 'first hit',
        radius(1.65 + 0.15 * n + 0.6 * sig + (wide ? 0.4 : 0)) + ' radius', nearest,
        metres(3.5 - 1.2 * echo) + ' to next impact · ' + (form ? 'two hits sharing a ' : '') + value(70 + 24.5 * tech) + '%' + (form ? ' cap' : ' damage'))
    case 'blades': {
      const duration = 230 + 18 * Math.floor(n)
      return result((7.5 + 2.7 * n) * tuned, duration + 190 - 16 * n, 'per contact',
        bladeCount(rank, sig + Number(levels.split > 0)) + ' blades', nearest,
        radius(1.95 + 0.13 * n + 0.2 * path('span', 'p5') + 0.6 * tech + (wide ? 0.5 : 0)) + ' orbit · ' + (n === 5 ? 'permanent' : seconds(duration)))
    }
    case 'scythe':
      return result((27 + 7.5 * n) * tuned * (form ? 0.9 : 1), 178 - 11 * n, 'per sweep',
        radius(3.05 + 0.2 * n + 0.55 * sig + (wide ? 0.6 : 0)) + ' reach', nearest + ' · ' + seconds(REAP_TICKS) + ' sweep',
        'Executes lesser foes below ' + (12 + 10 * echo) + '% HP' + (tech ? ' · 60% on return' : ''))
    case 'lodestar':
      return result(skyDamage(id, n) * tuned * (form ? 0.75 : 1), skyWait(id, n), 'first hit',
        radius(orbitRadius(n, sig, wide)) + ' radius', '12 m search · 0.4 s drop', form ? '75% out · 40% back · push once' : '')
    case 'sandclock':
      return result(skyDamage(id, n) * tuned, skyWait(id, n), 'per grain', grains(n, sig) + ' grains',
        'Nearest foe within ' + metres(grainReach(tech, wide)), 'Up to two grains per foe each way')
    case 'sunbee':
      return result(skyDamage(id, n) * tuned, skyWait(id, n), 'damage', metres(beeRange(sig, wide)) + ' range',
        'One target · favours armour · 0.3 s flight', '+' + ((form ? 15 : 10) + 5 * echo) + '% vs armour for ' + seconds(beeTime(tech)))
  }
}

export function meteorRadius(n: number, path: PowerView['path'], wide: boolean, form: boolean, area: number) {
  return (2.45 + 0.2 * path('firestorm', 'p4') + 0.32 * n + 0.45 * path('meteor', 'signature') + (wide ? 0.9 : 0)) *
    (form ? 0.69 : 1) * area
}
