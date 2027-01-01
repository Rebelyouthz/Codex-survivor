import { buildAdvice, firstFitting, phaseCost } from './field.ts'
import { BUILDINGS, type Progression } from './progression.ts'

export function readinessLines(progression: Progression) {
  const { hero, weapon } = progression.state.preparation
  const active = progression.state.workshop.homecoming
  function where(site: 'home' | 'forge', action: string) {
    const { info, lock } = buildAdvice(progression, site)
    const name = BUILDINGS[site].label
    if (!info.completed && lock) return name + ' · ' + lock
    return info.completed ? name + ' · ' + action : 'Build ' + name + ' · ' + phaseCost(progression, info.cost)
  }
  return [
    hero ? '✓ Liv trained' : where('home', 'Learn a skill or spend an attribute point'),
    weapon ? '✓ Weapon ready' : active && !progression.buildInfo('stash').completed
      ? 'Return after a field objective or combat to open the next workshop.'
      : firstFitting(progression)?.line ?? where('forge', 'Fit a mod or raise a weapon to Lv 2'),
  ]
}

/** How to use what was just unlocked: with keys and mouse, touch or a controller. */
const gateHints: Record<string, [keyboard: string, touch: string, pad: string]> = {
  dash: [
    'Press Space while you move',
    'Swipe the left stick past its rim, the way you want to go. The dash badge does the same.',
    'Press L1 / LB while moving',
  ],
  katana: ['Press F when a charge tier is full', 'Tap the glowing core when a charge tier is full', 'Press R1 / RB when charged'],
}

export type LessonCard = [icon: string, title: string, line: string]

/** Consume only the lessons this panel actually explains. The first recall
 * can teach both Dash and one-hand mode, but a further unlock needs its own turn. */
export function nextLesson(gates: LessonCard[], pad: boolean, touch: boolean) {
  const extra = gates[0]?.[0] === 'focus' && gates[1]?.[0] === 'dash' ? gates.shift() : undefined
  const gate = gates.shift()
  if (!gate) return
  const [icon, title, line] = gate
  const how = Object.hasOwn(gateHints, icon) ? gateHints[icon][pad ? 2 : touch ? 1 : 0] : undefined
  const points: [string, string][] = []
  if (extra) points.push([extra[0], extra[2]])
  else if (how) points.push([icon, how])
  return {
    icon, title, line, points,
    kicker: extra ? 'Two controls unlocked' : 'Unlocked',
    text: extra && how ? how : line,
  }
}
