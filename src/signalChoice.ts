import type { Course } from './voyageChoice.ts'

export const moonrise = .12, shadowLock = .22, shadowRadius = 2.25
export const replyReach = 2.6
export const cistern = Math.SQRT1_2 * 2.45
export const choosingShadow = (fraction: number) => fraction >= moonrise && fraction < shadowLock

// The plate is fixed to the surveyed location. The sight can travel.
// An optional plate leaves the original route through the centre open.
export type Plate = { id: Course; x: number; y: number; cool?: boolean }
export type SignalChoice = {
  name: string; phase: number; title: string; marks: Plate[]
  start?: number; lock?: number; centre?: Course
}
export const bearings: Partial<Record<number, SignalChoice>> = {
  0: { name: 'Stone clock', phase: 3, title: '← Moon · Sun →', start: moonrise, lock: shadowLock, marks: [
    {id:'moon', x:-shadowRadius, y:0, cool:true}, {id:'sun', x:shadowRadius, y:0},
  ] },
  1: { name: 'Cem’s call', phase: 1, title: 'Hush · Whistle →', centre: 'hush', start: .40, lock: .85,
    marks: [{id:'whistle', x:2.6, y:0}] },
  2: { name: 'Rúnar’s condenser', phase: 2, title: '← Sea · Rift →', marks: [
    {id:'sea', x:-2.4, y:-1, cool:true}, {id:'rift', x:2.4, y:1},
  ] },
  3: { name: 'Alva’s garden', phase: 2, title: 'Cem · Eilidh →', centre: 'button', start: .08, lock: .9,
    marks: [{id:'toggle', x:2.6, y:0}] },
  4: { name: 'Renzo’s film', phase: 2, title: 'Lips · Hand ↓', centre: 'lips', start: .30, lock: .78,
    marks: [{id:'hand', x:0, y:2.6, cool:true}] },
  5: { name: 'Nura’s channel', phase: 3, title: 'Shelf ↑ · Ford ↓', start: .25, lock: .5, marks: [
    {id:'ford', x:cistern, y:cistern, cool:true}, {id:'shelf', x:cistern, y:-cistern},
  ] },
  6: { name: 'Bo’s radio', phase: 2, title: '← Forecast · Apology →', marks: [
    {id:'forecast', x:-replyReach, y:0, cool:true}, {id:'apology', x:replyReach, y:0},
  ] },
  7: { name: 'The last call', phase: 3, title: '← Boat · Shore →', marks: [
    {id:'boat', x:-2.08, y:-1.56, cool:true}, {id:'shore', x:2.08, y:1.56},
  ] },
}

export function shown(c: SignalChoice, progress: number, retreat: boolean) {
  return c.start === undefined ? retreat : progress >= c.start && progress < c.lock!
}

// The forecast is a continuous sweep. An apology is a conversation.
// Same 9.8 metres and same charge, but the reply has two listening stops.
export const listening = (t: number) =>
  (t >= 1/6 && t < 1/4) || (t >= 7/12 && t < 2/3) || t >= 5/6

export function replyCue(t: number) {
  if (t < 1/6) return 'Send right · Follow dial'
  if (t < 1/4) return 'Stand still · Bo answers'
  if (t < 7/12) return 'Trace his reply left'
  if (t < 2/3) return 'Stand still · Listen'
  if (t < 5/6) return 'Return to centre'
  return 'Stand still to lock north'
}

export function fieldNote(course: Course | undefined, index: number) {
  if (index === 0)
    return course === 'moon' ? 'Against the sun. The watch sweeps with the moon.'
      : course === 'sun' ? 'With the sun. The watch follows its turn.'
      : 'Take the left seal to turn against the sun or the right to follow it. The watch will turn with you.'
  if (index === 1)
    return course === 'hush' ? 'Watch for two files. Hold the pump between them.'
      : course === 'whistle' ? 'Follow each breath of the pump. The whistle draws a single column.'
      : 'Wait here for quiet and two files of guards. Stop on the brass note to answer. The whistle draws a single column.'
  if (index === 2)
    return course === 'sea' ? 'Switch pistons between beats. Each pulse washes the watch away from the piston.'
      : course === 'rift' ? 'Hold the lever for a quick pair and a pause. The steam drives the watch to either side.'
      : 'Back out to sea for alternating pistons and a circular wash. Take the rift to split the watch with a double beat.'
  if (index === 3)
    return course === 'button' ? 'Follow the four holes of Cem’s button to focus the light.'
      : course === 'toggle' ? 'Take Eilidh’s thread through both loops of the figure eight.'
      : 'Protect Cem’s rose here for four stops at the lamp. Take the wooden toggle to trace Eilidh’s thread instead.'
  if (index === 4)
    return course === 'lips' ? 'Renzo reads the last frame. Wind the clock forward.'
      : course === 'hand' ? 'Follow the little hand across the glass. Rewind from the lower handle.'
      : 'Stand still to read Liv’s lips. Walk down to the reflection to follow Cem’s hand and rewind.'
  if (index === 5)
    return course === 'ford' ? 'Cut across the cistern first. Finish on the high ledge.'
      : course === 'shelf' ? 'Climb along the ledge. Cross the water last.'
      : 'Take the lower drop to cross first or the upper steps to keep to the ledge. All four marks must fill.'
  if (index === 7)
    return course === 'boat' ? 'Stand still for Tove’s second reply. The sentries leave the way to the boat clear.'
      : course === 'shore' ? 'Stay out for both flashes. Sera draws the sentries away from the shore.'
      : 'Step left to hear the deck. Stand still for the second reply. Step right to follow Sera on the move.'
  return course === 'forecast' ? 'Follow the forecast in one sweep. Pass between the two files.'
    : course === 'apology' ? 'Stop twice to hear Bo. The watch closes in single file.'
    : 'Back away left to send the forecast and sweep the dial. Right to apologise and stop twice for his reply.'
}
