import { CombatSim, type CombatOptions, type WeaponId } from './combat.ts'
import { schools, techniques, type Disciplines, type Technique } from './discipline.ts'

export const lessons = ['grip','sight','craft','strike'] as const
export type Lesson = typeof lessons[number]

/** A single-technique comparison, separate from the three-post damage total.
 * The two samples share the kit, rank, random stream and starting condition.
 * Yield between lanes and every few ticks. The studio never needs a second
 * renderer, its own animation loop or a replay running in the background. */
export function* postProof(id: WeaponId, book: Disciplines, mark: Lesson, rank: number, kit?: CombatOptions) {
  if (!book.weapons[id]?.learned.includes(mark)) return
  const key = schools[id][mark]
  const [name, detail] = techniques[key]
  const before = yield* sample(id, mark, key, rank, false, kit)
  yield
  const after = yield* sample(id, mark, key, rank, true, kit)
  if (before === undefined || after === undefined) return
  const [subject, unit] = labels[key]
  const value = (n: number) => String(Math.round(n*100)/100)
  const diff = after - before
  const change = key === 'guard' || key === 'push' || key === 'spark' || key === 'mend' || key === 'dodge'
  const reading = change ? (diff > 0 ? '+' : '') + value(diff) + unit :
    value(before) + ' → ' + value(after) + unit
  return { name, subject, reading, before, after, detail }
}

export const labels: Record<Technique, [string,string]> = {
  tempo: ['Attack rate', '/s'], reload: ['Reload', ' s'], carry: ['Starting reserve', ''],
  swift: ['Flight', ' m/s'], puncture: ['Bodies per shot', ''], special: ['Special recovery', ' s'],
  fresh: ['Hit · full HP', ''], mercy: ['Hit · 35% HP', ''], heavy: ['Hit · brute', ''],
  steps: ['Hit · moving', ''], brace: ['Hit · still', ''], head: ['Head hit', ''],
  close: ['Hit · near', ''], far: ['Hit · 6.6 m', ''],
  push: ['Push on hit', ' m/s'], guard: ['Guard on hit', ''], spark: ['Charge on hit', ''],
  dodge: ['Dash delay on hit', ' s'], mend: ['On direct kill', ' HP'],
  chamber: ['Hit · first shot', ''], last: ['Hit · final shot', ''], power: ['Special II · hit', ''],
}

function* sample(id: WeaponId, mark: Lesson, key: Technique, rank: number, on: boolean, kit?: CombatOptions) {
  // A verified, reproducible head contact, not a change to the odds of a headshot.
  const seed = key === 'head' ? (id === 'longbow' ? 1 : 8) : 927
  const lesson = on ? { weapons: { [id]: { practice: 0, learned: [mark] } } } : undefined
  const lane = CombatSim.masteryLane(id, lesson, rank, false, id === 'katana' ? 1.55 : key === 'far' ? 6.6 : 2.7, kit, seed)
  const { sim, targets } = lane
  const p = sim.player
  yield
  if (key === 'reload') return lane.reload()
  if (key === 'tempo') return lane.rate()
  if (key === 'carry') return p.reserve
  if (key === 'last') lane.lastRound()
  if (key === 'guard') p.guard -= 20
  if (key === 'dodge') p.dashCooldown = 3
  if (key === 'spark') sim.charge = 1
  if (key === 'mercy') for (const foe of targets) foe.health = foe.maxHealth * .35
  if (key === 'heavy') for (const foe of targets) foe.kind = 'brute'
  if (key === 'mend') {
    // Use a breakaway peg on this disposable bench only. No kill events
    // are sent to the game, the visible rack or the player’s record.
    p.health = p.maxHealth / 2
    targets[0].health = .125
  }
  const special = key === 'special' || key === 'power'
  if (special && !sim.specialTier) return
  const input = { moveX: key === 'steps' ? .5 : 0, moveY: 0, aimX: 1, aimY: 0, special:false, attack:false }
  if (key === 'steps') for (let i=0; i<3; i++) sim.step(input)
  for (let i=0; i<90 && sim.status === 'active'; i++) {
    if (i && i % 4 === 0) yield
    input.attack = !i && !special
    input.special = !i && special
    sim.step(input)
    if (key === 'special') return p.specialCooldown
    if (key === 'swift' || key === 'puncture') {
      const shot = sim.projectiles.find(s => s.active && s.weapon === id)
      if (shot) return key === 'swift' ? Math.hypot(shot.vx, shot.vy) : shot.hitsRemaining
      continue
    }
    const hit = sim.events.find(e => e.type === 'hit' && e.weapon === id)
    if (!hit) continue
    if (key === 'head' && hit.zone !== 'head') return
    if (key === 'guard') return p.guard
    if (key === 'mend') return p.health
    if (key === 'dodge') return p.dashCooldown
    if (key === 'spark') return sim.charge
    if (key === 'push') return Math.hypot(targets[0].knockX,targets[0].knockY)
    return hit.power
  }
}
