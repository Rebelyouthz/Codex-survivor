import type { Campaign } from './campaign.ts'
import type { Scene } from './story.ts'
import { voyageIndex, voyagePrefix } from './voyage.ts'
import type { Course } from './voyageChoice.ts'

// The two sides of a tape share one archive entry. An alternate recovered
// on a later trip plays only its own words, never a second rescue.
const tape: Record<Course, { title:string; line:Scene['lines'][number] }> = {
  moon: {
    title: 'Moon',
    line: ['Liv', 'We turn the dial against the sun. Eilidh stops it with her thumb. Under the lid are four tiny scratches, a space and four more. “That’s where he takes a breath.”'],
  },
  sun: {
    title: 'Sun',
    line: ['Sera', 'I turn the dial with the sun. A little patch of light runs up Eilidh’s sleeve. “I used to chase him round the kitchen with that,” she says. “He always let me catch him.”'],
  },
  hush: {
    title: 'Hush',
    line: ['Liv', 'Cem puts his head on Eilidh’s knee. “That’s what I heard when the pump stopped.” She hadn’t noticed she was humming.'],
  },
  whistle: {
    title: 'Whistle',
    line: ['Sera', 'I whistle the eight notes back to him. “Leave a bigger gap,” he says. I try again. His mother puts two fingers in her mouth and fills it.'],
  },
  sea: {
    title: 'Sea',
    line: ['Sera', 'Rúnar rocks my hands on the pump, left, right. “Your turn,” he says. For nine minutes that night he had two jobs. Keep the water out and knock so she knew he was there.'],
  },
  rift: {
    title: 'Rift',
    line: ['Liv', 'Rúnar taps out the engine’s double beat. “A little longer between the two,” I tell him. His spanner hits the floor. “You heard that too?”'],
  },
  button: {
    title: 'Button',
    line: ['Sera', 'Alva turns the button a quarter turn. There’s Cem, both hands against the glass. For a second I think he’s holding the crack together. Then a hand on the inside copies him.'],
  },
  toggle: {
    title: 'Toggle',
    line: ['Inez', 'Eilidh is steering with her knees. I stop the film. There’s a line of thread running all the way from her sleeve to a small boy in a life jacket.'],
  },
  lips: {
    title: 'Lips',
    line: ['Sera', 'Renzo takes the pencil back. “She smiled on the word boat,” he says. “You can’t hear a smile through glass.” He draws a little one underneath.'],
  },
  hand: {
    title: 'Hand',
    line: ['Inez', 'Cem puts his hand over the print on the screen. In the reflection I can see his other hand reaching under the seat. The emergency lever drops.'],
  },
  ford: {
    title: 'Ford',
    line: ['Inez', 'Nura takes a damp coin out of the hem of her skirt. “The boy asked for a receipt.” She gives Cem the cup. He puts the coin back in her pocket.'],
  },
  shelf: {
    title: 'Shelf',
    line: ['Sera', 'Under Nura’s cuff there’s a little line of ink, rising and falling like the steps in the rock. She copied the last trace of Liv’s pulse while the paper was still dry.'],
  },
  forecast: {
    title: 'Forecast',
    line: ['Sera', 'Bo plays us the forecast from the vault. I know that little pause Inez makes before “six”. This time there’s a voice in it. “Still here.”'],
  },
  apology: {
    title: 'Apology',
    line: ['Inez', 'Bo plays me the other side of my call. “I’m sorry,” I hear myself say. Four seconds of wind. “That’s where I had to sit down,” he tells me.'],
  },
  boat: {
    title: 'Boat',
    line: ['Liv', '“I felt the second knock before I heard it,” I tell Tove. She puts my palm flat on the breakfast table and taps once at her end. The teaspoon at mine jumps.'],
  },
  shore: {
    title: 'Shore',
    line: ['Sera', 'Tove sets a little stone on the sill. “You kicked it bringing me up the bank. I went back for it.” The tide has already taken the rest of that shore.'],
  },
}

export function newTape(before: Campaign, after: Campaign, stage: number) {
  const index = voyageIndex(before,stage)
  if (index === undefined) return
  const old = before.log?.pages[index], next = after.log?.pages[index]
  if (old?.time && next?.time && (next.courses?.length ?? 0) > (old.courses?.length ?? 0))
    return voyagePrefix(index) + 'won'
}

export function tapeLabel(scene: Scene, campaign: Campaign) {
  if (scene.vista === undefined) return ''
  return campaign.log?.pages[scene.vista]?.courses?.map(course => tape[course].title).join(' + ') ?? ''
}

export function recording(scene: Scene, campaign: Campaign, extra: boolean): Scene {
  if (scene.vista === undefined) return scene
  const courses = campaign.log?.pages[scene.vista]?.courses
  if (!courses?.length) return scene
  if (extra) {
    const take = tape[courses[courses.length-1]]
    return { ...scene, title: 'THE OTHER SIDE / ' + take.title, lines: [take.line], action:'Go home' }
  }
  const lines = [...scene.lines]
  // Bo cannot hear the apology and remember a call that never came.
  if (courses.includes('apology'))
    lines[0] = ['Inez', 'Bo hands me the radio. “When does the fog lift?” he asks. I know this part by heart. “At six.”']
  // Keep the first words Nura hears and Sera’s immediate reply together.
  lines.splice(scene.vista === 5 ? 0 : lines.length - 1, 0, ...courses.map(course => tape[course].line))
  return { ...scene, title: scene.title + ' · ' + tapeLabel(scene, campaign), lines }
}
