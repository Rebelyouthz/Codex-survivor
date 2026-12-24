export type Speaker = 'Elias' | 'Liv' | 'Sera' | 'Inez' | 'Narrator'

// These lines are also used as subtitles. A changed line gets a new asset key.
export const narration = {
  controls:
    'Use the left stick to move, and the right stick to aim and attack. Flick past the rim of the left stick to dash. If Special Swipe is enabled, flick farther past the right stick to trigger a special. Time your block to parry, or dash just as a hit lands to trigger Timebreak.',
  cards: 'Choose one upgrade. Drawing the same card again raises its rank. Automatic powers activate on their own.',
  deploy:
    'Choose an expedition. Bring your equipment and powers with you, and follow the objective markers to find the next passage.',
  camp: 'This is the Hideout. Walk to a building and hold Interact to use it.',
  redRing: 'Red circle. Leave the area or dash.',
  aim: 'Move with the left stick. Push the right stick outward to strike.',
  harvest: 'Hold Interact to gather materials. Carry them back to the Hideout and build at the marked site.',
  settings:
    'Change audio, graphics, and touch controls here. Reset progress is under Graphics Quality and asks you to confirm before erasing your save.',
  reward:
    'Your supplies are secured. Open the journal in the Hideout to check completed quests and collect their rewards.',
} as const

export const merchantGreeting = 'The gold vein is northeast. Mint coins at the forge.'
export const seraLetterPreface = 'It’s Tuesday. Your turn to do the dishes. '
export const seraLetterAlternate = 'I read your letter this morning. '
export const inezLetterPreface = 'Sera has your note in her pocket. '

export function voiceAsset(speaker: Speaker, line: string): string {
  let hash = 2166136261
  for (let i = 0; i < line.length; i++) hash = Math.imul(hash ^ line.charCodeAt(i), 16777619)
  return `${speaker.toLowerCase()}-${(hash >>> 0).toString(36)}`
}

export const lensVoices: Record<string, string> = {
  'cinder-step': 'Cinder Step. Dash to ignite the ground.',
  'cold-front': 'Cold Front. Reload to freeze nearby enemies.',
  lode: 'Magnetic Seam. Hit cover to pull enemies in.',
  undertow: 'Undertow. Level up to form a gravity well.',
  fault: 'Fault Line. Chain kills to rupture the ground.',
  suture: 'Suture. Reload to heal.',
  'Steam Veil': 'Steam Veil. Freeze enemies where you land.',
  'Event Horizon': 'Event Horizon. Pull enemies into a blast.',
  'Blue Stitch': 'Blue Stitch. Reload to restore guard.',
}
