import { DANAKIL, SOCOTRA, TIANMEN, isAerie, type AerieIndex } from './aerie.ts'
import { ARECIBO, PHAROS, isStation, type Station } from './farStations.ts'
import type { Breed } from './bestiary.ts'
import type { Volley } from './wardens.ts'

export type KeeperMotion = 'slam' | 'swing' | 'sword' | 'chop' | 'scythe' | 'cast' | 'howl' | 'slash' | 'pounce' | 'cut'
type Cast = Volley & { cue: string; motion: KeeperMotion }
type Call = { forward: readonly Cast[]; reverse: readonly Cast[] }
type Phrase = Call & { reply?: Call }
export type Finisher = {
  weapon: 'katana' | 'pistol'
  element: 'physical' | 'electric' | 'fire' | 'ice'
  zone: 'core' | 'head'
}

type Keeper = {
  stage: number
  body: Breed
  height: number
  colour: number
  name: string
  intro: string
  hints: readonly [string, string, string]
  // Movement between phrases. Once the first mark appears the whole
  // sequence uses the same bearing, even if Liv dashes through the keeper.
  range: number
  orbit: number
  pace: number
  lead: number
  footwork: 'circle' | 'tack' | 'cutoff' | 'evade' | 'pincer' | 'bank' | 'shuttle'
  phrases: readonly [Phrase, Phrase, Phrase]
  distant?: Cast
  first: string
  last: string
  wind: number
  hit: number
  reach: number
  side: -1 | 1
  source: string
  contact: number
  swing: number
  follow: number
  leap: number
  prism?: { radius: number; height: number }
  finisher: Finisher
}

// Use the existing bolt budget and physical projectile shapes. A full
// circle leaves at least two gaps. Doorways are open even at sword range.
const fan = (n: number, step: number, centre = 0) =>
  Array.from({ length: n }, (_, i) => centre + (i - (n - 1) / 2) * step)
const gate = (gap: number, n: number, step: number) => {
  const edge = Array.from({ length: n }, (_, i) => gap + step * i)
  return [...edge.map(x => -x), ...edge]
}
const dial = (teeth: number, turn = 0) =>
  Array.from({ length: teeth }, (_, i) => i * 2 * Math.PI / teeth + turn)
    .filter((_, i) => i % (teeth / 2) !== 0)

// The short interval links casts. Only a long interval at the end of a
// phrase can invite a manual counter. Compile the other hand once here.
const shot = (
  motion: KeeperMotion, element: 'electric' | 'ice' | 'fire', cue: string, offsets: number[],
  windup: number, delay: number, options?: { flank?: number; inward?: boolean; speed?: number },
): Cast => ({ motion, element, cue, offsets, windup, delay, speed: element === 'ice' ? 8 : 9.1, ...options })
const stepIn = (motion: KeeperMotion, cue: string, windup: number, delay: number): Cast =>
  ({ motion, cue, element: 'electric', offsets: [], windup, delay, speed: 0, slam: true })
const phrase = (...casts: Cast[]): Call => ({
  forward: casts,
  reverse: casts.map(c => ({
    ...c, offsets: c.offsets.map(n => -n), flank: c.flank ? -c.flank : undefined,
    ...(c.aim === undefined ? {} : { aim: -c.aim }),
  })),
})

// Second pass through a long phase. Trade its rhythm for another of
// the same length instead of adding extra attacks or stacking waves.
const exchange = (call: Call, reply: Call): Phrase => ({ ...call, reply })

const openShaft = dial(10, 2 * Math.PI / 10)
const foghorn = dial(12, Math.PI / 12)
export const afterWardens: readonly Keeper[] = [
  {
    stage: 1, body: 'goatman', height: 3.78, colour: 0xffb761, name: 'The Daykeeper',
    intro: 'I cut nine minutes out of the copper. You can still see the file marks between the hours.',
    hints: ['Find the missing hour.', 'Phase II · Reverse as the hand swings.', 'Sidestep the staff. Hold the open lane.'],
    range: 3.6, orbit: .64, pace: 3.24, lead: .4, footwork: 'circle',
    phrases: [
      exchange(
        phrase(
          shot('swing', 'electric', 'Sun dial · Take the wide gap', dial(12), .84, .32),
          shot('slam', 'electric', 'Hour hand · Shift one notch', dial(12, Math.PI / 6), .78, 1.65),
        ),
        phrase(
          shot('chop', 'electric', 'Twelve · Cross the hour hand', dial(8, Math.PI / 4), .92, .4),
          shot('swing', 'electric', 'Six · Return to the centre', gate(.58, 3, .31), .76, 1.62),
        ),
      ),
      phrase(
        shot('swing', 'electric', 'Pendulum · Reverse at the flash', fan(5, .2, .28), .69, .28),
        shot('chop', 'electric', 'Backswing · Slip behind', fan(4, .24, -.35), .61, .3),
        shot('swing', 'electric', 'Equinox · Hold the centre', gate(.51, 4, .24), .74, 1.56),
      ),
      phrase(
        stepIn('slam', 'Gnomon · Dodge the staff', 1.07, .35),
        shot('swing', 'electric', 'Solstice · Two open lanes', dial(10), .73, 1.62),
      ),
    ],
    distant: shot('chop', 'electric', 'Long shadow · Step aside', fan(3, .19), .76, .35, { speed: 10.1 }),
    first: 'Catch the shadow', last: 'Cut the hour loose',
    wind: 54, hit: 23, reach: 1.24, side: -1, source: 'dial-cut',
    contact: 3.08, swing: -.69, follow: .53, leap: 1.36,
    finisher: { weapon: 'katana', element: 'electric', zone: 'head' },
  },
  {
    stage: 2, body: 'ashguard', height: 3.52, colour: 0xe9a062, name: 'The Doorward',
    intro: 'I sealed the lower shaft. Then someone on the other side asked me to count the breaths.',
    hints: ['Pass between the doors. Dodge the lock.', 'Phase II · Cross behind the third door.', 'Follow the draft back down the shaft.'],
    range: 5.85, orbit: -.43, pace: 2.64, lead: .12, footwork: 'tack',
    phrases: [
      phrase(
        shot('sword', 'fire', 'Door 1/3 · Keep to the middle', fan(4, .16, .08), .79, .29, { flank: 2.48 }),
        shot('chop', 'fire', 'Door 2/3 · Hold that line', fan(4, .16, -.08), .68, .28, { flank: -2.48 }),
        shot('swing', 'electric', 'Lock 3/3 · Break sideways', fan(3, .18), .68, 1.62),
      ),
      exchange(
        phrase(
          shot('chop', 'fire', 'Stone 1/3 · Leave the crossing', fan(4, .17, -.44), .74, .26, { flank: 3.1 }),
          shot('sword', 'fire', 'Stone 2/3 · Watch the far wall', fan(4, .17, .44), .67, .27, { flank: -3.1 }),
          shot('swing', 'electric', 'Stone 3/3 · Pass behind', fan(5, .23), .69, 1.62),
        ),
        phrase(
          shot('cast', 'ice', 'Draught · Pass through the gap', gate(.57, 2, .38), .77, .39),
          shot('sword', 'fire', 'Jam · Leave the centre', fan(3, .17), .69, .28),
          shot('chop', 'fire', 'Latch · Cross behind the door', fan(4, .21, .5), .7, 1.68, { flank: -2.63 }),
        ),
      ),
      phrase(
        shot('cast', 'ice', 'Draft in · Find an air shaft', openShaft, .94, .38, { inward: true }),
        shot('swing', 'fire', 'Draft out · Stay in that shaft', openShaft, .8, 1.73),
      ),
    ],
    first: 'Wedge the wheel', last: 'Shoot the hinge',
    wind: 49, hit: 36, reach: 3.98, side: 1, source: 'gate-pin',
    contact: 2.93, swing: 1.11, follow: 0, leap: 0, prism: { radius: 1.49, height: 1.86 },
    finisher: { weapon: 'pistol', element: 'physical', zone: 'head' },
  },
  {
    stage: 3, body: 'devil', height: 4.19, colour: 0xff713b, name: 'The Kilnhand',
    intro: 'The hull was still warm when it came through the basalt. I could read the name in reverse.',
    hints: ['Cut across the fissure.', 'Phase II · Move into the cooling seam.', 'Dodge the vent. Circle the crater.'],
    range: 4.32, orbit: .75, pace: 3.06, lead: .52, footwork: 'cutoff',
    phrases: [
      exchange(
        phrase(
          shot('scythe', 'fire', 'Fissure · Cross the hot seam', fan(3, .15), .68, .39, { speed: 10 }),
          shot('slam', 'fire', 'Cooling seam · Move back in', gate(.5, 3, .21), .77, 1.57),
        ),
        phrase(
          shot('howl', 'fire', 'Fault · Hold the quiet seam', gate(.58, 2, .48), .79, .37),
          shot('scythe', 'fire', 'Cinder arc · Cross behind', fan(5, .25, .5), .79, 1.62),
        ),
      ),
      phrase(
        shot('scythe', 'fire', 'Rift 1/3 · Step across', fan(3, .21, -.18), .64, .25, { flank: 1.3 }),
        shot('swing', 'fire', 'Rift 2/3 · Cross back', fan(3, .2, .22), .62, .28, { flank: -1.35 }),
        shot('slam', 'fire', 'Rift 3/3 · Cooling seam', gate(.54, 4, .32), .81, 1.55),
      ),
      phrase(
        stepIn('slam', 'Vent · Leave the blast', 1.03, .31),
        shot('scythe', 'fire', 'Rim · Cross behind the arc', fan(7, .33), .7, .31),
        shot('howl', 'fire', 'Aftershock · Find a gap', dial(8, .37), .69, 1.67, { speed: 7.6 }),
      ),
    ],
    distant: shot('slam', 'fire', 'Vent · Move off the line', fan(3, .27), .73, .31, { speed: 10.5 }),
    first: 'Vault the fissure', last: 'Split the furnace',
    wind: 68, hit: 30, reach: 1.44, side: 1, source: 'basalt-split',
    contact: 3.25, swing: .51, follow: -.24, leap: 1.82,
    finisher: { weapon: 'katana', element: 'fire', zone: 'core' },
  },
  {
    stage: 4, body: 'cantor', height: 3.65, colour: 0xffde9c, name: 'The Lamplighter',
    intro: 'I turned the light inland just once. Every window in the abbey answered from out at sea.',
    hints: ['Follow the beam around its back.', 'Phase II · The beam sweeps twice.', 'Cross behind before the lens shuts.'],
    range: 6.72, orbit: -.79, pace: 2.94, lead: .2, footwork: 'evade',
    phrases: [
      exchange(
        phrase(
          shot('cast', 'fire', 'Beacon 1/2 · Cross behind', fan(5, .26, -.43), .77, .31),
          shot('howl', 'fire', 'Beacon 2/2 · Keep circling', fan(5, .26, .64), .65, 1.61),
        ),
        phrase(
          shot('swing', 'electric', 'Far lens · Reverse at the flash', fan(4, .28, .82), .73, .37),
          shot('cast', 'fire', 'Afterimage · Wait for the gap', dial(8, Math.PI / 4), .83, 1.65),
        ),
      ),
      phrase(
        shot('cast', 'electric', 'Lens 1/3 · Pass the first ray', fan(4, .21, -.72), .68, .25),
        shot('swing', 'fire', 'Lens 2/3 · Cross behind', fan(5, .21), .6, .25),
        shot('howl', 'electric', 'Lens 3/3 · Watch the last ray', fan(4, .21, .72), .62, 1.59),
      ),
      phrase(
        shot('howl', 'electric', 'Rose window · Take the gap', dial(12), .78, .36),
        shot('cast', 'fire', 'Flash · Cross behind the lens', fan(5, .27), .72, .3),
        shot('swing', 'fire', 'Shutters · Keep to the rear', gate(.42, 3, .31), .65, 1.58),
      ),
    ],
    first: 'Turn the lantern', last: 'Sever the wick',
    wind: 59, hit: 21, reach: 1.1, side: 1, source: 'lens-rift',
    contact: 1.31, swing: 1.03, follow: 0, leap: .4,
    finisher: { weapon: 'katana', element: 'electric', zone: 'core' },
  },
  {
    stage: 1, body: 'vampire', height: 3.46, colour: 0x6ee5e2, name: 'The Counterweight',
    intro: 'The orchestra played for an empty house. Then I heard wet shoes climbing to the gallery.',
    hints: ['Wait for the tide to turn.', 'Phase II · Return on the same line.', 'Watch the wake behind each wave.'],
    range: 3.44, orbit: -.94, pace: 3.68, lead: .34, footwork: 'tack',
    phrases: [
      exchange(
        phrase(
          shot('slash', 'ice', 'High tide · Cross the wake', fan(5, .29), .73, .27),
          shot('cast', 'ice', 'Low tide · Back through the gap', gate(.49, 3, .29), .87, 1.88, { inward: true, speed: 8.6 }),
        ),
        phrase(
          shot('swing', 'ice', 'Swell · Hold between crests', gate(.54, 2, .3), .84, .39),
          shot('cast', 'ice', 'Undercurrent · Cross the wake', fan(5, .31, .62), .93, 1.93, { inward: true, speed: 8.6 }),
        ),
      ),
      phrase(
        shot('cast', 'ice', 'Ebb · Find the wide gate', foghorn, .87, .31, { inward: true }),
        shot('slash', 'electric', 'Flood · Hold that line', foghorn, .67, .29),
        shot('swing', 'ice', 'Wake · Shift half a mark', dial(12, .53), .67, 1.61),
      ),
      phrase(
        stepIn('pounce', 'Drop · Dodge the weight', .99, .28),
        shot('slash', 'ice', 'Surge · Slip behind', fan(7, .25), .64, .26),
        shot('cast', 'ice', 'Undertow · Stay astern', fan(6, .41), .86, 1.94, { inward: true, speed: 8.9 }),
      ),
    ],
    distant: shot('slash', 'electric', 'Pendulum · Break sideways', fan(3, .23), .66, .28, { speed: 10.6 }),
    first: 'Ride the pendulum', last: 'Cut the mooring',
    wind: 46, hit: 19, reach: 1.12, side: 1, source: 'tide-cut',
    contact: 2.84, swing: .9, follow: -.66, leap: 1.12,
    finisher: { weapon: 'katana', element: 'ice', zone: 'head' },
  },
  {
    stage: 2, body: 'draconian', height: 3.82, colour: 0xff9473, name: 'The Tollkeeper',
    intro: 'For every passenger I took one coin. In the cistern there is still a small hand holding two.',
    hints: ['Leave the mouth of the canyon.', 'Phase II · Duck through the crossing.', 'The cistern empties into two lanes.'],
    range: 5.52, orbit: .69, pace: 3.41, lead: .53, footwork: 'evade',
    phrases: [
      exchange(
        phrase(
          shot('howl', 'fire', 'Canyon · Break the centre line', fan(3, .22), .68, .26, { speed: 10.4 }),
          shot('swing', 'fire', 'Echo · Pass behind the arch', fan(5, .24, -.62), .76, 1.66, { flank: 3.67 }),
        ),
        phrase(
          shot('cast', 'ice', 'Tribute · Dodge the first coin', fan(3, .23, .43), .77, .39, { flank: -2.8 }),
          shot('howl', 'electric', 'Change · Step back across', fan(4, .24, -.35), .78, 1.68, { flank: 2.8 }),
        ),
      ),
      phrase(
        shot('swing', 'fire', 'High gate · Leave the crossing', fan(5, .22, -.44), .66, .24, { flank: 2.8 }),
        shot('cast', 'ice', 'Spillway · Clear the centre', fan(4, .27, .49), .73, .28, { flank: -2.9 }),
        shot('howl', 'electric', 'Bridge · Hold the middle', gate(.58, 4, .25), .68, 1.61),
      ),
      phrase(
        shot('cast', 'ice', 'Cistern · Follow the water', dial(10, .31), .9, .3, { inward: true }),
        shot('howl', 'fire', 'Spout 1/2 · Cross behind', fan(5, .33, .71), .68, .24, { flank: -2.34 }),
        shot('swing', 'fire', 'Spout 2/2 · Stay behind', fan(5, .33, -.71), .64, 1.63, { flank: 2.34 }),
      ),
    ],
    first: 'Raise the sluice', last: 'Fire through the seal',
    wind: 57, hit: 29, reach: 3.31, side: -1, source: 'sluice-tap',
    contact: 2.62, swing: -1.33, follow: 0, leap: 0, prism: { radius: 1.41, height: 2.43 },
    finisher: { weapon: 'pistol', element: 'fire', zone: 'core' },
  },
  {
    stage: 3, body: 'frostseer', height: 3.87, colour: 0x9fe0ff, name: 'The Relay',
    intro: 'Someone kept transmitting from below the ice. I had to bury the receiver to get any sleep.',
    hints: ['The signal returns on its own tracks.', 'Phase II · Alternate the two channels.', 'Keep the gap through the static.'],
    range: 6.8, orbit: .51, pace: 2.94, lead: .18, footwork: 'circle',
    phrases: [
      phrase(
        shot('cast', 'electric', 'Call · Find a clear channel', dial(10, .63), .74, .27),
        shot('scythe', 'ice', 'Reply · Hold that channel', dial(10, .63), .85, 1.93, { inward: true, speed: 8.35 }),
      ),
      exchange(
        phrase(
          shot('cast', 'electric', 'One · Cross the narrow pulse', fan(3, .18), .64, .23, { speed: 10.15 }),
          shot('scythe', 'ice', 'Two · Return to the centre', gate(.52, 3, .31), .65, .25),
          shot('howl', 'electric', 'Three · Clear the centre', fan(3, .31), .69, 1.57, { speed: 10.75 }),
        ),
        phrase(
          shot('howl', 'electric', 'Distress · Leave the signal', fan(3, .29, .29), .7, .27),
          shot('cast', 'electric', 'Bearing · Reverse across the arc', fan(4, .35, 1.48), .72, .32),
          shot('scythe', 'ice', 'Silence · Find the open channel', dial(8, Math.PI / 4), .87, 1.68),
        ),
      ),
      phrase(
        shot('cast', 'electric', 'Static 1/3 · Find the gap', dial(14, .45), .78, .24),
        shot('scythe', 'ice', 'Static 2/3 · Hold that gap', dial(14, .45), .87, .33, { inward: true }),
        shot('howl', 'electric', 'Static 3/3 · Shift one notch', dial(14, .9), .79, 1.66),
      ),
    ],
    first: 'Catch the carrier', last: 'Ground the signal',
    wind: 61, hit: 26, reach: 1.4, side: -1, source: 'carrier-break',
    contact: 3.05, swing: -.48, follow: .38, leap: 1.49,
    finisher: { weapon: 'katana', element: 'ice', zone: 'core' },
  },
  {
    stage: 4, body: 'draugr', height: 3.62, colour: 0x89e2bd, name: 'The Last Pilot',
    intro: 'I made the crossing nine times. On the tenth, I could hear them knocking under my deck.',
    hints: ['Read both sides of the wake.', 'Phase II · Go astern before the return.', 'Three bells. Board through the gap.'],
    range: 3.88, orbit: -.63, pace: 3.35, lead: .46, footwork: 'cutoff',
    phrases: [
      exchange(
        phrase(
          shot('cut', 'ice', 'Bow · Thread the wake', gate(.54, 2, .37), .73, .32),
          shot('swing', 'ice', 'Stern · Stay clear of his back', fan(5, .34, Math.PI), .79, .29),
          shot('cast', 'electric', 'Flare · Break off the line', fan(3, .3), .66, 1.61, { speed: 10.2 }),
        ),
        phrase(
          shot('swing', 'fire', 'Port · Hold the wake', fan(4, .24, .24), .76, .27, { flank: 1.97 }),
          shot('cut', 'ice', 'Starboard · Cross the wake', fan(4, .21, .41), .68, .32, { flank: -1.97 }),
          shot('cast', 'electric', 'Flare · Take the centre lane', gate(.52, 3, .29), .74, 1.64),
        ),
      ),
      phrase(
        shot('swing', 'fire', 'Broadside · Run astern', fan(7, .35), .69, .23),
        shot('cut', 'electric', 'Searchlight · Watch the turn', fan(4, .24, 1.42), .68, .25),
        shot('cast', 'ice', 'Return · Stay astern', fan(7, .37), .86, 1.95, { inward: true, speed: 8.7 }),
      ),
      phrase(
        stepIn('chop', 'Bell 1/3 · Leave the drop', .98, .27),
        shot('cast', 'ice', 'Bell 2/3 · Find the gangway', dial(12), .92, .37, { inward: true }),
        shot('swing', 'electric', 'Bell 3/3 · Board through the gap', dial(12), .77, 1.72),
      ),
    ],
    distant: shot('cut', 'electric', 'Bell 1/3 · Cross the bow', fan(4, .23), .7, .27, { speed: 10.75 }),
    first: 'Board the ship', last: 'Cut the towing line',
    wind: 65, hit: 24, reach: 1.07, side: -1, source: 'pilot-line',
    contact: 1.16, swing: -.74, follow: 0, leap: .61,
    finisher: { weapon: 'katana', element: 'physical', zone: 'core' },
  },
]

// Two opposed openings in the lighthouse housing. The blade points at
// the near beam, leaving its reflection behind the keeper.
function lens(motion: KeeperMotion, cue: string, turn: number, wind: number, delay: number, width = .21) {
  const rays = fan(3, width, turn)
  return { ...shot(motion, 'fire', cue, [...rays, ...rays.map(n => n + Math.PI)], wind, delay), aim: turn }
}
const shutter = gate(.62, 2, .22)
const split = [...shutter, ...shutter.map(n => n + Math.PI)]

// Each feed is a 120° turn from the previous one. The two outriggers
// point at a common focus 6 m down the dish, not at Liv's new position.
const feeds = (turn: number) => [0, 1, -1].flatMap(i => fan(3, .25, turn + i * 2 * Math.PI / 3))
const focus = Math.atan2(2.55, 6)
const stationWardens: Record<Station, Keeper> = {
  [PHAROS]: {
    stage: 4, body: 'skeleton', height: 3.74, colour: 0xffb343, name: 'The Lenswright',
    intro: 'Eilidh left me one lamp. I turn it out to sea. Every night a little window on the hill answers in green.',
    hints: ['Two beams. Move beside the blade.', 'Phase II · Follow the turning shade.', 'Find the shadow between the reflections.'],
    range: 4.23, orbit: .86, pace: 3.23, lead: .39, footwork: 'circle',
    phrases: [
      exchange(
        phrase(
          lens('sword', 'Twin flame · Step off the line', 0, .85, .36),
          lens('swing', 'Sun vane · Follow the blade', 1.15, .81, 1.72),
        ),
        phrase(
          lens('chop', 'Brass vane · Watch the turn', -.97, .81, .34),
          lens('sword', 'Bright edge · Leave the centre', 0, .71, 1.71, .32),
        ),
      ),
      phrase(
        lens('sword', 'Arc 1/3 · Find the shade', -.74, .83, .31),
        lens('swing', 'Arc 2/3 · Cross the beam', 0, .69, .27),
        lens('chop', 'Arc 3/3 · Follow the shade', .74, .71, 1.67),
      ),
      phrase(
        lens('swing', 'White heat · Move to the side', 0, .75, .32, .33),
        shot('chop', 'fire', 'Mirrors · Step back in line', split, .94, .42, { inward: true }),
        shot('sword', 'fire', 'Split light · Hold the line', split, .79, 1.78),
      ),
    ],
    first: 'Slip under the beam', last: 'Cut the lens free',
    wind: 62, hit: 27, reach: 1.23, side: -1, source: 'pharos-edge',
    contact: 1.54, swing: -1.14, follow: 0, leap: 0,
    finisher: { weapon: 'katana', element: 'fire', zone: 'core' },
  },
  [ARECIBO]: {
    stage: 4, body: 'hexer', height: 3.58, colour: 0x98b9ff, name: 'The Listener',
    intro: 'In 1974 we sent a picture of a person into the dark. Tonight it sent back a picture of your house.',
    hints: ['Step clear of the focus.', 'Phase II · Three signals. Switch gaps.', 'Read the year. Return between the last pulses.'],
    range: 6.14, orbit: -.72, pace: 3.45, lead: .42, footwork: 'tack',
    phrases: [
      exchange(
        phrase(
          shot('cast', 'electric', 'Feed 1/3 · Leave the focus', fan(3, .16, -focus), .82, .33, { flank: 2.55 }),
          shot('scythe', 'electric', 'Feed 2/3 · Watch the other arm', fan(3, .16, focus), .74, .31, { flank: -2.55 }),
          shot('slam', 'electric', 'Lock 3/3 · Stand between arms', feeds(0), .79, 1.76),
        ),
        phrase(
          shot('scythe', 'electric', 'High gain · Find a quiet arc', feeds(0), .81, .35),
          shot('cast', 'electric', 'Return · Cross the signal', fan(3, .2, focus), .78, .32, { flank: -2.55 }),
          shot('chop', 'electric', 'Ground · Clear the focus', fan(3, .2, -focus), .77, 1.86, { flank: 2.55 }),
        ),
      ),
      phrase(
        shot('cast', 'electric', 'Receive · Find the wide gap', feeds(0), .91, .39, { inward: true, speed: 9.6 }),
        shot('scythe', 'electric', 'Relay · Shift half a gap', feeds(Math.PI / 3), .87, 1.84),
      ),
      // The four pulses spell the year of the transmission, 1–9–7–4.
      phrase(
        shot('cast', 'electric', '1 · Cross the tone', [0], .68, .25, { speed: 11 }),
        shot('scythe', 'electric', '9 · Between the arms', feeds(0), .78, .27),
        shot('chop', 'electric', '7 · Clear the fan', fan(7, .23), .72, .29),
        shot('slam', 'electric', '4 · Return to centre', gate(.61, 2, .28), .79, 1.8),
      ),
    ],
    first: 'Vault the feed', last: 'Ground the echo',
    wind: 56, hit: 28, reach: 1.27, side: 1, source: 'arecibo-return',
    contact: 1.26, swing: .77, follow: 0, leap: 1.07,
    finisher: { weapon: 'katana', element: 'electric', zone: 'core' },
  },
}

// The three roosts have no crew slot. Each keeper teaches a different
// reading of the floor. All geometry is baked here, including the reply
// and its reflection, so the encounter loop only selects a cast.
const resinFork = (spread: number, turn = 0) =>
  [-1, 0, 1].flatMap(branch => fan(3, spread, turn + branch * 2 * Math.PI / 3))
// The tall columns of the hot spring stand on opposite sides of its
// axis. Their jets cross 4.8 m from the collector, leaving open flanks.
const brine = Math.atan2(2.24, 4.8)
const vent = (side: -1 | 1, cue: string, wind: number, wait: number) =>
  shot(side === 1 ? 'swing' : 'scythe', 'fire', cue, fan(3, .145, -side * brine), wind, wait,
    { flank: side * 2.24, speed: 9.8 })
// A shuttle passes on each side of the arch. The safe path changes
// from outside both threads to the gap *between* the rows of stitches.
const stitch = (side: -1 | 1, cue: string, wind: number, wait: number) =>
  shot(side === 1 ? 'slash' : 'swing', 'electric', cue, [-.115, .146, .285, .55].map(n => side * n), wind, wait,
    { flank: -side * 1.56, speed: 10.6 })
const eye = gate(.63, 3, .32)
const arch = [...eye, ...eye.map(a => a + Math.PI)]
const aerieWardens: Record<AerieIndex, Keeper> = {
  [SOCOTRA]: {
    stage: 1, body: 'mantid', height: 3.64, colour: 0xff6239, name: 'The Resin Thief',
    intro: 'Listen to the red bead between my blades. That was the first beat of its heart.',
    hints: ['Move between the branches.', 'Phase II · Step outside the shears.', 'Dodge the hook. Follow the open trunk.'],
    range: 3.17, orbit: .93, pace: 3.54, lead: .32, footwork: 'pincer',
    phrases: [
      exchange(
        phrase(
          shot('scythe', 'fire', 'Sap · Leave the trunk', resinFork(.24), .9, .37),
          shot('slash', 'electric', 'Crown · Keep between branches', resinFork(.19, .37), .76, 1.82),
        ),
        phrase(
          shot('swing', 'electric', 'Resin · Wait in the gap', gate(.58, 3, .22), .8, .35),
          shot('scythe', 'fire', 'Roots · Cut across the trunk', resinFork(.3), .84, 1.81),
        ),
      ),
      exchange(
        phrase(
          shot('slash', 'electric', 'Shears 1/3 · Sidestep', fan(3, .165), .72, .29, { speed: 10.1 }),
          shot('scythe', 'fire', 'Shears 2/3 · Slip behind', fan(4, .23, .62), .73, .34),
          shot('swing', 'fire', 'Shears 3/3 · Stay behind', fan(4, .23, -.62), .71, 1.8),
        ),
        phrase(
          shot('scythe', 'fire', 'Bough · Leave the split', resinFork(.19, -.32), .84, .33),
          shot('swing', 'electric', 'Stem · Step sideways', fan(3, .21), .71, .35),
          shot('slash', 'fire', 'Fork · Keep the centre', gate(.56, 4, .28), .76, 1.84),
        ),
      ),
      exchange(
        phrase(
          stepIn('pounce', 'Hook · Leave the circle', 1.07, .35),
          shot('scythe', 'fire', 'Canopy · Hold an opening', dial(10), .89, 1.79, { speed: 9.1 }),
        ),
        phrase(
          shot('swing', 'electric', 'Root snare · Shift one branch', resinFork(.17), .98, .41, { inward: true, speed: 8.1 }),
          shot('slash', 'fire', 'Sap rush · Stay in that gap', resinFork(.17), .81, 1.81),
        ),
      ),
    ],
    distant: shot('pounce', 'electric', 'Long hook · Cut sideways', fan(3, .26), .81, .35, { speed: 10.85 }),
    first: 'Slip inside the shears', last: 'Cut the resin free',
    wind: 59, hit: 26, reach: 1.3, side: 1, source: 'resin-shear',
    contact: 2.48, swing: .86, follow: -.43, leap: 1.21,
    finisher: { weapon: 'katana', element: 'physical', zone: 'core' },
  },
  [DANAKIL]: {
    stage: 2, body: 'troll', height: 4.12, colour: 0xffc553, name: 'The Brine Collector',
    intro: 'A minute of warmth from the spring buys me another year. How many can that little shell spare?',
    hints: ['Keep out of the boiling cross.', 'Phase II · Follow the cooling vent.', 'Dodge the mallet. Find a dry seam.'],
    range: 4.5, orbit: -.62, pace: 2.53, lead: .13, footwork: 'bank',
    phrases: [
      exchange(
        phrase(
          vent(1, 'Jet 1/3 · Leave the crossing', .91, .35),
          vent(-1, 'Jet 2/3 · Watch the far vent', .77, .31),
          shot('slam', 'ice', 'Crust · Step off the line', fan(3, .18), .89, 1.84, { speed: 9.1 }),
        ),
        phrase(
          shot('howl', 'ice', 'Salt ring · Follow the gap', dial(8), .98, .41, { inward: true, speed: 8.6 }),
          shot('chop', 'fire', 'Scald · Leave the middle', fan(3, .25), .71, .37),
          shot('swing', 'fire', 'Runoff · Return to centre', gate(.64, 3, .26), .82, 1.8),
        ),
      ),
      exchange(
        phrase(
          shot('swing', 'ice', 'Brine · Leave the cold seam', dial(8, Math.PI / 4), 1.01, .42, { inward: true, speed: 7.9 }),
          shot('chop', 'fire', 'Steam · Hold the dry seam', dial(8, Math.PI / 4), .83, 1.8),
        ),
        phrase(
          stepIn('slam', 'Mallet · Dodge the drop', 1.16, .37),
          shot('howl', 'fire', 'Pressure · Turn with the gaps', dial(12, .23), .82, 1.88),
        ),
      ),
      exchange(
        phrase(
          stepIn('chop', 'Deep well · Dodge the mallet', 1.09, .3),
          vent(-1, 'Steam · Cross the first jet', .73, .33),
          vent(1, 'Return · Pass behind the well', .78, 1.92),
        ),
        phrase(
          shot('swing', 'fire', 'Furnace · Break sideways', fan(5, .21), .77, .33),
          shot('howl', 'ice', 'Intake · Seek a dry spoke', dial(10, .31), .96, .44, { inward: true }),
          shot('slam', 'fire', 'Geyser · Hold that spoke', dial(10, .31), .78, 1.8),
        ),
      ),
    ],
    distant: shot('chop', 'fire', 'Long vent · Run sideways', fan(5, .18), .87, .35, { speed: 11 }),
    first: 'Turn the salt valve', last: 'Shoot the pressure lock',
    wind: 63, hit: 32, reach: 3.62, side: -1, source: 'brine-valve',
    contact: 2.21, swing: -1.05, follow: 0, leap: 0, prism: { radius: 1.58, height: 1.91 },
    finisher: { weapon: 'pistol', element: 'fire', zone: 'core' },
  },
  [TIANMEN]: {
    stage: 3, body: 'veil', height: 3.49, colour: 0xb9a0ff, name: 'The Skybinder',
    intro: 'I sewed the sky shut with the years of its first flight. Pull one thread and hear its wings.',
    hints: ['Stay clear of the needle.', 'Phase II · Pass through the eye.', 'Follow the seam. Cut through the knot.'],
    range: 5.34, orbit: -.96, pace: 3.71, lead: .37, footwork: 'shuttle',
    phrases: [
      exchange(
        phrase(
          shot('slash', 'electric', 'Needle · Step off the stitch', fan(3, .125), .76, .38, { speed: 10.8 }),
          shot('swing', 'ice', 'Eye · Slip between threads', arch, .89, 1.82, { speed: 9.1 }),
        ),
        phrase(
          shot('cast', 'ice', 'Knots · Find the open arch', arch, .99, .42, { inward: true, speed: 8.9 }),
          shot('cut', 'electric', 'Thread · Cross the needle', [0, Math.PI], .76, 1.78),
        ),
      ),
      exchange(
        phrase(
          stitch(1, 'Shuttle 1/3 · Pass the needle', .78, .32),
          stitch(-1, 'Shuttle 2/3 · Keep crossing', .72, .28),
          shot('cut', 'ice', 'Eye 3/3 · Take the centre', eye, .73, 1.78, { speed: 9.1 }),
        ),
        phrase(
          shot('cast', 'ice', 'Knot · Move through the eye', arch, .88, .33),
          shot('slash', 'electric', 'Needle · Switch sides', fan(3, .23), .73, .36),
          shot('swing', 'ice', 'Stitch · Leave the arch', fan(5, .29, .45), .72, 1.79, { speed: 9.1 }),
        ),
      ),
      exchange(
        phrase(
          shot('swing', 'electric', 'Silk · Slip off the line', [0, Math.PI], .72, .32, { speed: 11.1 }),
          shot('cast', 'ice', 'Draw tight · Through the eye', arch, .96, .43, { inward: true, speed: 9 }),
          shot('cut', 'electric', 'Unwind · Follow the eye', arch, .76, .29),
          shot('slash', 'electric', 'Last knot · Step sideways', fan(3, .17), .72, 1.91),
        ),
        phrase(
          stitch(-1, 'Turn · Clear the needle', .77, .32),
          shot('cut', 'ice', 'Seam · Cross behind', fan(4, .22, .39), .71, .33),
          stitch(1, 'Return · Change sides', .7, .33),
          shot('cast', 'electric', 'Open sky · Hold the centre', eye, .78, 1.79),
        ),
      ),
    ],
    first: 'Follow the thread', last: 'Sever the sky knot',
    wind: 67, hit: 34, reach: 1.36, side: -1, source: 'sky-knot',
    contact: 2.93, swing: -.75, follow: .64, leap: 1.55,
    finisher: { weapon: 'katana', element: 'electric', zone: 'head' },
  },
}

/** No fallback across chapters. A bad or absent route cannot change a
 * legacy encounter, its reward or its finisher. Index zero is a real map. */
export function afterWarden(afterIndex?: number, stage?: number) {
  if (afterIndex === undefined || !Number.isInteger(afterIndex)) return
  const keeper = isAerie(afterIndex) ? aerieWardens[afterIndex] : isStation(afterIndex) ? stationWardens[afterIndex] : afterWardens[afterIndex]
  return keeper && (stage === undefined || keeper.stage === stage) ? keeper : undefined
}
