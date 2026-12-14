import type { ProgressionState } from './progression.ts'

// Choices are written atomically with their reward. The archive only replays the dialogue.
export const letters = [
  {
    title: 'Det gula kuvertet',
    gate: 'Bygg härden',
    building: 'hearth',
    speaker: 'Sera',
    picture: 2,
    text: 'Jag skrev till dig varje födelsedag tills jag blev äldre än du. Sedan började jag skriva svaren också. Det här är det enda kuvertet jag aldrig öppnat. Vill du läsa det högt?',
    options: [
      {
        title: 'Läs för henne',
        bonus: '+6 maxliv',
        key: 'vitality',
        reply:
          '”Kära Sera. Jag kom hem på en tisdag. Vi bråkade om vem som skulle diska.” Hon tar brevet ur handen på mig. ”Jag kunde inte komma på något jag hellre ville.”',
        hp: 6,
      },
      {
        title: 'Skriv ett riktigt svar',
        bonus: '+3 % skada',
        key: 'keen',
        reply:
          'Jag skriver ”Jag är rädd för att du har lärt dig leva utan mig.” Sera läser två gånger. Sedan lägger hon till ett ord med sin egen penna. ”Också.”',
        damage: 3,
      },
    ],
  },
  {
    title: 'Avtrycket',
    gate: 'Bygg smedjan',
    building: 'forge',
    speaker: 'Inez',
    picture: 3,
    text: 'Under städet hittade jag en plåt med en liten hand i sot. Meridian skannade den för att bygga en röst som kunde få dig att gå tillbaka in i kapseln. Den första inspelningen finns kvar.',
    options: [
      {
        title: 'Låt Sera lyssna först',
        bonus: '+0,12 fart',
        key: 'slip',
        reply:
          'Flickan på bandet viskar att hon tappat en tand. Sera skrattar. ”Lyssna i bakgrunden, mamma.” Någon sjunger falskt i köket. Jag känner igen min egen röst.',
        speed: 12,
      },
      {
        title: 'Smält ned kopian',
        bonus: '+8 maxliv',
        key: 'brace',
        reply:
          'Ansiktet i metallen spricker. Vi gjuter en liten sked. ”Den är sned”, säger Sera, och använder den ändå när vi äter soppa.',
        hp: 8,
      },
    ],
  },
  {
    title: 'Tisdag',
    gate: 'Färdigställ stugan',
    building: 'home',
    speaker: 'Sera',
    picture: 2,
    text: 'Inez säger att vi har nio minuter tills nästa passage öppnar. Det räcker precis. Det finns en sak jag aldrig kunnat skriva åt dig. Var vill du sitta?',
    options: [
      {
        title: 'Vid hennes sida',
        bonus: '+10 maxliv',
        key: 'shelter',
        reply:
          'Vi sitter axel mot axel. När timern ringer rycker vi båda till. Sera stänger av den och skjuter brödet mot mig. Den här gången öppnar vi nästa passage när vi har ätit klart.',
        hp: 10,
      },
      {
        title: 'Mitt emot henne',
        bonus: '+4 % skada',
        key: 'crescendo',
        reply:
          'Hon ritar mitt ansikte på baksidan av inköpslistan. ”Om ankaret någon gång tar fel vill jag känna igen dig.” För första gången ritar hon mig med rynkor.',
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
