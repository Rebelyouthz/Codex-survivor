import type { Course } from './voyageChoice.ts'
import type { Breed } from './bestiary.ts'
import type { EnemyKind } from './combat.ts'

// All offsets refer to one existing group and one random bearing. Never
// surround the player. A side step must still lead out of the entire rank.
type Rank = {
  spacing: number    // radians between neighbours
  gap: number        // clear channel between the two files
  trail: number      // signed delay across the rank, in metres
  flanks: number     // positive = point leads, negative = wings lead
}
const sweep: Rank  = { spacing: .14, gap: 0,   trail: 1.16,  flanks: 0 }
const returnSweep  = { ...sweep, trail: -sweep.trail }
const door: Rank   = { spacing: .15, gap: .36, trail: 0,     flanks: .7 }
const column: Rank = { spacing: .103, gap: 0,  trail: 1.84,  flanks: 0 }
const wedge: Rank  = { spacing: .18, gap: 0,   trail: 0,     flanks: 1.15 }
const net: Rank    = { spacing: .21, gap: 0,   trail: 0,     flanks: -1.2 }
const line: Rank   = { spacing: .21, gap: 0,   trail: .64,   flanks: 0 }
const port: Rank   = { spacing: .15, gap: .36, trail: -1.2, flanks: 0 }
const starboard    = { ...port, trail: -port.trail }

type Watch = {
  rank: Rank
  locals: 'hollow' | 'reptile' | 'draugr'
  robes: number
  sailors: number
  pistols?: number
}
// Shares in twelfths. Stay within the ordinary opening rigs of this stage.
// Rotate who holds the ground, without adding enemies or loading a second cast.
const watch = (rank: Rank, locals: Watch['locals'], robes: number, sailors = 0, pistols?: number): Watch =>
  ({ rank, locals, robes, sailors, pistols })
const watches = [
  // Callanish. The hour hand crosses the cut and turns back at the stone clock.
  [watch(sweep, 'hollow', 2), watch(column, 'hollow', 2), watch(returnSweep, 'hollow', 6)],
  // Derinkuyu. Pass between the doors before the line closes on the pump.
  [watch(door, 'reptile', 6), watch(column, 'reptile', 4), watch(wedge, 'reptile', 2)],
  // Surtsey. The fissure separates the files. Pistols guard the machinery.
  [watch(wedge, 'draugr', 2, 0, 6), watch(starboard, 'draugr', 7, 0, 2), watch(line, 'draugr', 2, 0, 9)],
  // Gotland. The wall, the procession of the abbey, the beam from the lighthouse.
  [watch(line, 'hollow', 6, 4), watch(wedge, 'hollow', 8, 1), watch(sweep, 'hollow', 5, 4)],
  // Venice. Clear the gangway, pass through the curtain, escape the tide.
  [watch(port, 'hollow', 4), watch(door, 'hollow', 5), watch(net, 'hollow', 2)],
  // Petra. A narrow file comes out of the Siq, then guards fan out at the treasury.
  [watch(column, 'reptile', 2), watch(line, 'reptile', 7), watch(port, 'reptile', 2)],
  // Svalbard. The cable cars cross. The vault opens down the centre.
  [watch(starboard, 'draugr', 4, 0, 8), watch(door, 'draugr', 1, 0, 10), watch(sweep, 'draugr', 5, 0, 2)],
  // Doggerland. The trawl closes, footprints lead out and the drowned take the quay.
  [watch(net, 'hollow', 6, 2), watch(returnSweep, 'hollow', 7, 1), watch(starboard, 'hollow', 5, 5)],
]

// The harbour watch closes from both quays. The last line spreads at the
// lighthouse. In the crater the two files leave a gap below the receiver.
const harbour = [watch(door,'hollow',4,6), watch(port,'hollow',6,3), watch(line,'hollow',5,4)]
const dish = [watch(column,'hollow',2,3), watch(starboard,'hollow',6,2), watch(door,'hollow',4,5)]

// The shore funnels soldiers in pairs, the salt plain opens, then the
// mountain narrows again. Each uses only rigs already warm for its stage.
const skyWatch = [
  [watch(net,'hollow',4), watch(port,'hollow',3,2), watch(door,'hollow',7)],
  [watch(returnSweep,'reptile',3), watch(wedge,'reptile',5), watch(column,'reptile',7)],
  [watch(line,'draugr',5,0,2), watch(starboard,'draugr',4,0,4), watch(door,'draugr',6,0,5)],
]
export function voyageWatch(index: number, phase: number) {
  if (index >= 18) return skyWatch[index - 18]?.[phase - 1]
  return (index === 16 ? harbour : index === 17 ? dish : watches[index])[phase - 1]
}

/** A newly arriving rank follows the signal. Never change a living
 * enemy, the mixed cast, spawn schedule or number of rolls. */
export function voyageRank(index: number, phase: number, course?: Course) {
  if (index === 1 && course === 'whistle') return column
  if (index === 1 && course === 'hush') return door
  if (phase === 3) {
    if (index === 0 && course === 'sun') return sweep
    if (index === 6 && course === 'forecast') return door
    if (index === 6 && course === 'apology') return column
    if (index === 7 && course === 'boat') return port
  }
  return voyageWatch(index,phase).rank
}

/** Plain slots only. A dedicated native, champion or runner keeps its own equipment. */
export function voyageBody(w: Watch, kind: EnemyKind, turn: number): Breed | undefined {
  const part = (Math.imul(turn, 2654435761) >>> 16) % 12
  if (kind === 'shooter' && w.pistols !== undefined) return part < w.pistols ? 'quiet' : 'hexer'
  if (kind === 'grunt') return part < w.robes ? 'acolyte' : part < w.robes + w.sailors ? 'draugr' : w.locals
}

/** Use the same entrance for everyone in a group. At the rim it is
 * possible for reflecting individuals to put both sides of a door on top
 * of one another. Keep the centre far enough in to admit the whole party. */
export function rankBearing(angle: number, px: number, py: number, rim: number) {
  // Six slots at most. Furthest possible entrant is 7.4 + 1.84 + .8 m away.
  const distance = Math.sqrt(px * px + py * py)
  if (distance + 11 <= rim) return angle
  const centre = Math.atan2(-py, -px)
  const half = Math.acos(Math.min(1, (distance * distance + 121 - rim * rim) / (22 * distance)))
  const room = Math.max(0, half - .56)
  const offset = Math.atan2(Math.sin(angle - centre), Math.cos(angle - centre))
  // Compress the circle uniformly instead of stacking outward waves at the endpoints.
  return centre + offset * (room / Math.PI)
}

export function rankAngle(rank: Rank, i: number, count: number) {
  const lane = i - (count - 1) / 2
  // Hounds can join files of up to four and need shoulder room.
  const spacing = count < 5 ? Math.max(.145, rank.spacing) : rank.spacing
  // Put the spare member of an odd file on the trailing side of the door.
  return lane * spacing + (lane < 0 || (!lane && rank.trail < 0) ? -.5 : .5) * rank.gap
}

/** Stagger contact by starting the rear file farther away. No acceleration
 * or steering once the group commits. The old minimum ranges still apply. */
export function rankTrail(rank: Rank, i: number, count: number) {
  const along = i / (count - 1)
  const edge = Math.abs(2 * along - 1)
  if (count === 2 && rank.flanks) return i * .72
  return rank.trail > 0 ? along * rank.trail : rank.trail < 0 ? (along - 1) * rank.trail
    : rank.flanks > 0 ? edge * rank.flanks : (edge - 1) * rank.flanks
}
