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
    'Change audio, graphics, and touch controls here.',
  reward:
    'Your supplies are secured. Open the journal in the Hideout to check completed quests and collect their rewards.',
} as const

// Short lessons. Menu text and first-use audio share the same copy.
export const firstGuide = {
  skills: "Skills stay with Liv when an expedition ends. Open a node to see the move, its cost, and what you need to learn first.",
  fit: "Choose a weapon, then a fitting. Check the change in damage, capacity, and spread before you fit the part.",
  core: "Raise an implant to rare to power the ancient socket. Try a seal, check Liv's stats, and change it for free.",
  profile: "Choose where to spend Liv's points. Luck improves the odds of better experience runes.",
  gear: "Select a slot to compare it with what Liv is wearing. A higher rarity can still cost you a set bonus.",
  egg: "Something is moving in that shell. Tuck Liv's coat under the egg. A dragon needs warmth long before it needs wings.",
  flight: "Kindle is ready. Dash to take flight and breathe fire. The next few seconds belong to both of you.",
  guns: 'Choose which weapon to bring. Check its ammunition before leaving camp.',
  outfits: 'Compare the pieces in a set. Matching pieces can unlock a bonus.',
  spells: 'Learn a spell and bind it. A well timed reload triggers the spell you chose.',
  mastery: 'Practice with a weapon to earn its own training marks. Learn a technique before choosing a partner.',
  circuits: 'Choose the card you want to improve. Each circuit changes that card alone.',
  etch: 'Select a card to study its upgrades and the path to its fusion.',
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

// The short workbench introductions use the existing English narrator.
export const crewGuide = {
  return: 'Follow the marker. Hold to build, then try the workbench inside. If the woods run dry, the crew brings the missing supplies.',
  hearth: 'Light the hearth. Open Quests and claim your first reward. The crew can start work on the cabin now.',
  home: 'Across the bridge, the cabin holds your skill tree. Learn a skill or spend an attribute point. You keep both when you fall.',
  stash: 'Hone your katana here. Check your loadout and compare your weapons before you head out.',
  forge: 'Fit the grip wrap to steady your blade. From here on, craft parts at the forge and fit them in your inventory.',
  questboard: 'Decode the signal at the Mission House. The card you uncover can now turn up when you level up.',
  shop: 'Unpack the ore. The Trading Post turns spare scrap into building supplies. New stock arrives after an expedition.',
  hatchery: 'Warm the nest to hatch a companion. Raise it here, then choose who travels with you.',
  ripperdoc: 'Test the circuit and collect the wire. The clinic uses wire and salvage to install permanent upgrades.',
  observatory: 'Focus the lens to gather essence. Here you can improve cards and study spells.',
  path: 'Turn the card over to see its paths. Each choice changes only that card. Banish a path to rule it out.',
  haul: 'Everything here is yours. Scroll back at any time. Skipping the display never costs you a reward.',
  next: 'The work is done. Take your new strength to the expedition gate.',
} as const
