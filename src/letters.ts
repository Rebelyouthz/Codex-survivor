import type { ProgressionState } from './progression.ts'

// Choices are written atomically with their reward. The archive only replays the dialogue.
export const letters = [
  {
    title: 'The Yellow Envelope',
    gate: 'Build the hearth',
    building: 'hearth',
    speaker: 'Sera',
    picture: 2,
    text: 'I wrote you a letter on every birthday until I was older than you. Then I started writing replies, too. This is the only envelope I never opened. Will you read it out loud?',
    options: [
      {
        title: 'Read to her',
        bonus: '+6 max HP',
        key: 'vitality',
        reply:
          "“Dear Sera. I came home on a Tuesday. We argued over who would do the dishes.” She takes the letter from my hand. “I couldn't think of anything I'd rather do.”",
        hp: 6,
      },
      {
        title: 'Write a real answer',
        bonus: '+3% damage',
        key: 'keen',
        reply:
          "I write, “I'm afraid you've learned to live without me.” Sera reads it twice. Then she adds one word in her own handwriting. “Same.”",
        damage: 3,
      },
    ],
  },
  {
    title: 'The Handprint',
    gate: 'Build the forge',
    building: 'forge',
    speaker: 'Inez',
    picture: 3,
    text: "Under the anvil I found a plate with a child's handprint in soot. Meridian scanned it to build a voice that could lure you back into the capsule. The first recording survived.",
    options: [
      {
        title: 'Let Sera Listen First',
        bonus: '+0.12 speed',
        key: 'slip',
        reply:
          "The girl on the tape whispers that she's lost a tooth. Sera laughs. “Listen to the background, Mum.” Someone is singing off-key in the kitchen. It's me.",
        speed: 12,
      },
      {
        title: 'Melt down the copy',
        bonus: '+8 max HP',
        key: 'brace',
        reply:
          "The face in the metal cracks. We cast a little spoon. “It's crooked,” Sera says. She uses it anyway when we eat soup.",
        hp: 8,
      },
    ],
  },
  {
    title: 'Tuesday',
    gate: 'Finish the cabin',
    building: 'home',
    speaker: 'Sera',
    picture: 2,
    text: 'Inez says we have nine minutes until the next passage opens. Just enough time. There is one thing I never managed to write to you. Where would you like to sit?',
    options: [
      {
        title: 'by her side',
        bonus: '+10 max HP',
        key: 'shelter',
        reply:
          "We sit shoulder to shoulder. When the timer rings, we both flinch. Sera turns it off and slides the bread toward me. This time we open the passage after we've eaten.",
        hp: 10,
      },
      {
        title: 'Across from her',
        bonus: '+4% damage',
        key: 'crescendo',
        reply:
          'She draws my face on the back of the shopping list. “If the Anchor ever brings back the wrong one, I want to know you.” For the first time, she draws lines around my eyes.',
        damage: 4,
      },
    ],
  },
] as const
export function nextLetter(state: ProgressionState) {
  return letters.findIndex(
    (_, i) => !state.memories.some((k) => k === 'letter-' + i + '-0' || k === 'letter-' + i + '-1'),
  )
}
export function letterBonus(state: ProgressionState) {
  const gains = { health: 0, damage: 0, speed: 0 }
  for (let i = 0; i < letters.length; i++) {
    const choice = letters[i].options.find((_, option) => state.memories.includes('letter-' + i + '-' + option))
    if (!choice) continue
    if ('hp' in choice) gains.health += choice.hp
    if ('damage' in choice) gains.damage += choice.damage / 100
    if ('speed' in choice) gains.speed += choice.speed / 100
  }
  return gains
}
