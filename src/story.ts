import { letters } from './letters.ts'
import { CIRCUITS } from './talents.ts'
import { ITEMS, SKILLS, type ProgressionState, type Resource } from './progression.ts'
import { deposits } from './field.ts'
import type { Reward } from './rewards.ts'

export const introSteps = [
  { target: 'antenna', zone: 'RADIOSKUGGA', goal: 'Väck den fallna antennen', use: 'Koppla in radion' },
  { target: 'blade', zone: 'STIGEN', goal: 'Hitta katanan vid stigen', use: 'Ta upp katanan' },
  { target: 'stone', zone: 'STONEHENGE', goal: 'Tryck in runan i stenen', use: 'Lägg handen mot runan' },
  { target: 'capsule', zone: 'JAKTEN', goal: 'Tillbaka till kapseln!', use: 'Öppna nödpanelen' },
] as const
export function canReturn(state: ProgressionState) {
  return !!(
    state.stats.deaths ||
    state.stats.victories ||
    state.stats.extractions ||
    Object.values(state.buildings).some(Boolean)
  )
}
type Line = readonly [speaker: 'Sera' | 'Liv' | 'Inez', text: string]
type Scene = { title: string; picture: number; action: string; lines: Line[] }
function page(title: string, picture: number, action: string, ...lines: Line[]): Scene {
  return { title, picture, action, lines }
}
export const scenes: Record<string, Scene> = {
  wake: page(
    'PROLOG  ·  01    /    Sjutton streck',
    0,
    'Kliv ur kapseln',
    [
      'Liv',
      'Glaset är immigt på insidan. Jag torkar av det med ärmen. Sjutton streck. Ett namn, ristat med en nyckel. Liv. Det står på min jacka också.',
    ],
    [
      'Liv',
      'Någon knackar tre korta slag i hörsnäckan. Utanför reser sig en antenn över gräset. Den blinkar i samma takt.',
    ],
  ),
  radio: page(
    'PROLOG  ·  02    /    Tre korta',
    0,
    'Följ stigen',
    ['Sera', 'Tre knackningar genom väggen. Du svarade alltid med två. Prova.'],
    ['Liv', 'Två slag med nageln. Kvinnan börjar gråta. Jag kan höra att hon försöker skratta bort det.'],
    [
      'Sera',
      'Följ stigen uppför backen. Jag lämnade en sak åt dig där träden glesnar. Du kommer känna igen det orange bandet.',
    ],
  ),
  blade: page(
    'PROLOG  ·  03    /    Knuten',
    0,
    'Bär katanan till ringen',
    [
      'Liv',
      'En katana. Den röda lindningen har gått upp i ena änden. Mina fingrar gör en knut som jag aldrig har sett förut.',
    ],
    [
      'Sera',
      'När jag var sexton lärde du mig knyta så där med vänster hand. Du hade den högra i gips. Framför dig ligger Stonehenge. Leta efter spiralen.',
    ],
  ),
  stone: page(
    'PROLOG  ·  04    /    Handavtrycket',
    1,
    'Spring till kapseln',
    [
      'Liv',
      'Under handflatan ger stenen efter. En metallskiva skruvar sig ett halvt varv. Hela blocket sjunker. I springan under det står någon på andra sidan och trycker sin hand mot min.',
    ],
    [
      'Sera',
      'Hör du ropen? »!!#^!#« … översättaren har fastnat. De säger ditt namn, Liv. Jag håller ankaret öppet. Hugg med höger spak eller spring förbi dem!',
    ],
  ),
  capsule: page(
    'PROLOG  ·  05    /    Den som väntade',
    0,
    'Sätt in minnesnyckeln',
    [
      'Liv',
      'Nödluckan sitter fast. En kvinna med silverfläta slår undan väktaren bakom mig. Hon vet precis var hon ska trycka. Ur kapseln tar hon ett litet svart frö.',
    ],
    [
      'Sera',
      'Det här satt i din nacke när du reste. Jag tog ut det förra gången. Om du vill veta vad du lovade mig måste du låta mig sätta tillbaka det.',
    ],
  ),
  flash: page(
    'MINNESFRAGMENT    /    Avresan',
    1,
    'Försvara ringen',
    [
      'Liv',
      'Vit korridor. En flicka i för stor jacka räknar ner från tio. Jag har arbetat åt Meridian i tolv år. Den här resan genom tiden skulle ta nio minuter. Hämta plattan under Stonehenge. Tillbaka i tid till middagen.',
    ],
    ['Liv', 'Sera. Min dotter. Du har fått min mammas grå hår.'],
    ['Sera', 'Och du har fortfarande gipsdammet på kragen. Vi tar middagen sen. De kommer.'],
  ),
  anchor: page(
    'TIDSANKARE 02    /    Ett andetag senare',
    2,
    'Se dig omkring',
    ['Liv', 'Jag kände marken mot ansiktet. Sedan vaknade jag här med gräs i munnen och en hacka i handen. Jag dog.'],
    [
      'Sera',
      'När din puls stannar hämtar kapseln den sista levande versionen av dig. Jag kopplade om mottagaren till kalkbrottet. Sjutton gånger har Meridian fått dig tillbaka. Nu fick jag dig.',
    ],
    [
      'Liv',
      'Två koppar på en sten. Hon håller handen över den ena för att behålla värmen. Jag vågar inte fråga hur länge hon har suttit där.',
    ],
  ),
  'return-2': page(
    'ANDRA HEMKOMSTEN   /   Den andra fickan',
    2,
    'Följ pilen',
    [
      'Liv',
      'Jag trevar efter en sak vid bältet. Sera lägger sin hand ovanpå min. I handflatan ligger en liten mässingsnyckel med två hål.',
    ],
    [
      'Sera',
      'Till väskan. Katanan i ena facket, pistolen i det andra. Byt med pilarna. Det du smider här kan du bära med dig från start eller hitta som kort.',
    ],
  ),
  'return-3': page(
    'TREDJE HEMKOMSTEN   /   Första natten',
    2,
    'Till gläntan',
    [
      'Liv',
      'Jag vaknar av att någon syr i min ärm. Varje gång jag kommer tillbaka är revan där igen. Sera sprättar bort den gamla tråden och börjar om.',
    ],
    [
      'Sera',
      'Vi kan ändra det som följer med dig. Gör en lindning i smedjan och fäst den på katanan under Utrustning. Då minns handen lite snabbare.',
    ],
  ),
  'return-4': page(
    'FJÄRDE HEMKOMSTEN   /   Störd mottagning',
    3,
    'Lyssna efter signalen',
    [
      'Inez',
      'I går kom ett meddelande från din radio. Det var medan du satt här med mig. Rösten bad oss göra plats för en tredje stol.',
    ],
    [
      'Liv',
      'Tre ekoskärvor räcker för att skilja rösterna åt. I missionshusets arkiv kan vi göra om den ena till en kraft som dyker upp i kortleken.',
    ],
  ),
  'return-5': page(
    'FEMTE HEMKOMSTEN   /   Min egen karta',
    2,
    'Välj din väg',
    [
      'Sera',
      'När du var borta flyttade jag kartan. Den hängde för högt för mig när jag var liten. Det slog mig att du kanske hade hängt den precis lagom för dig.',
    ],
    [
      'Liv',
      'Vi lägger den på bordet. Det finns plats för oss båda. Nu bestämmer jag själv vilka spår vi följer. Jag kan stänga av byggpilen i lägret.',
    ],
  ),
  refuge: page(
    'KALKBROTTET    /    Den första elden',
    2,
    'Röj platsen vid pilen',
    [
      'Sera',
      'Pistolen finns nu i väskan. Byt med pilarna. Här är ankarets skyddsring. Utanför finns väktare. Röj härden här först. Följ sedan pilen ut, bryt kalksten och kom hem med den. När stenringen är klar behöver vi virke.',
    ],
    [
      'Sera',
      'Hackan och yxan hänger i bältet. Håll in handen vid fyndet tills det lossnar. Materialet skickas hit direkt, även om du själv faller på vägen.',
    ],
  ),
  hearth: page(
    'HÄRDEN    /    Två koppar',
    2,
    'Hämta belöningen vid elden',
    ['Sera', 'Titta på kanten av din kopp. Där är märket efter min första tand. Jag trodde att du hade slängt den.'],
    ['Liv', 'Jag tog med den hemifrån. Jag skulle ju bara vara borta i nio minuter.'],
    [
      'Sera',
      'Din hand skakar precis som min gjorde efter min första återkomst. Det är ett dödseko. Vid elden kan du växla varje eko mot en färdighetspoäng eller två attributpoäng. Öppna Minnesväven för att välja.',
    ],
    [
      'Sera',
      'Elden håller ankaret stabilt. Nästa gång tål du 12 mer skada. Hämta dina mynt här vid elden. Följ sedan lyktorna i väster till Inez.',
    ],
  ),
  trader: page(
    'VÄSTRA STIGEN    /    Vandraren',
    3,
    'Se Inez varor',
    [
      'Inez',
      'Förra gången bad du mig sälja din klocka. Jag vägrade. Den går baklänges. I dag har den börjat gå framåt igen.',
    ],
    [
      'Inez',
      'Jag tar guldmynt. Du får dem för uppdrag och besegrade väktare. I nordost går en guldåder genom berget. Bygg smedjan så kan du prägla egna mynt.',
    ],
  ),
  forge: page(
    'SMEDJAN    /    Ett namn i stålet',
    2,
    'Gå till elden',
    [
      'Liv',
      'När järnet blir varmt träder ett namn fram i bladet. Inez var med när Meridian sände iväg mig. Hon stod på andra sidan glaset.',
    ],
    [
      'Sera',
      'Nu gör du 10 procent mer skada på nästa försök. Hämta belöningen vid elden och bygg missionshuset. Jag behöver en antenn som når under stenarna.',
    ],
  ),
  questboard: page(
    'MISSIONSHUSET    /    Frekvens 17',
    2,
    'Öppna journalen vid elden',
    [
      'Sera',
      'Du hör sjutton versioner av din egen röst. Någon har spelat in alla dina sista ord. I den sista inspelningen säger du åt mig att leta efter tre sånger i berget.',
    ],
    [
      'Liv',
      'En åder på varje plats. Vi tar dem en i taget. Signalen ger oss ytterligare 5 procent skada på nästa försök.',
    ],
  ),
  home: page(
    'STUGAN    /    Karmen',
    2,
    'Gå till härden',
    ['Liv', 'Hon ställer sig med ryggen mot dörrposten för att jag ska markera hur lång hon är. Jag får stå på tå.'],
    ['Sera', 'Skriv dagens datum. Vi kan börja räkna härifrån. Nu får du 10 till i liv när du ger dig av.'],
  ),
  stash: page('FÖRRÅDET    /    Namnlappar', 2, 'Fortsätt bygga', [
    'Sera',
    'Jag har märkt alla lådor. På den översta står det Livs saker. De ska stå där tills du själv vill flytta dem. Du får 6 extra liv på nästa resa.',
  ]),
  shop: page('HANDELSBODEN    /    En grön duk', 3, 'Fortsätt', [
    'Inez',
    'Jag lämnar material här som du kan byta mot skrot. Mig hittar du fortfarande ute på stigen. Prova de nya sulorna. De borde ge dig lite extra fart.',
  ]),
  hatchery: page('KLÄCKERIET    /    Ett hjärtslag', 2, 'Se till äggen', [
    'Sera',
    'Ägget svarar på ljudet av min röst. Det knackade tre gånger. Det här är första gången jag får lära någon annan att svara.',
  ]),
  ripperdoc: page('KLINIKEN    /    Den artonde platsen', 2, 'Besök kliniken', [
    'Liv',
    'Under minnesnyckeln finns en ledig kontakt. Meridians tekniker trodde väl att de skulle få en chans till. Den här gången väljer jag vad som får sitta där.',
  ]),
  'a1-entry': page('SALISBURY    /    På nytt', 1, 'Sök runstenen', [
    'Sera',
    'Väktarna håller passagen stängd. Ladda runstenen för att hitta kalkgången. En lila ekoskärva där inne bär ett gammalt minne.',
  ]),
  'a1-veil': page(
    'KALKGÅNGARNA    /    Barnet',
    4,
    'Sök kalkådern',
    [
      'Liv',
      'Små händer i den vita kalken. Ett avtryck med krokigt lillfinger. Sera bröt sitt när hon var sju. Hon har varit här förut.',
    ],
    ['Sera', 'Följ avtrycken. Varje gång de skickade tillbaka dig gick jag ner ett stycke till.'],
    [
      'Sera',
      'Bryt kalkådern för att öppna vägen. Om du hinner, följ tonen i den lila skärvan också. Jag har försökt minnas hur sången börjar.',
    ],
  ),
  'a1-shard': page('SÅNG I    /    Kökstimern', 4, 'Spara första tonen', [
    'Liv',
    'I sprickan hör jag en timer ringa. En flicka stänger av den och väntar vid ett köksbord. När ljuset slocknar ställer hon fram en tallrik till.',
  ]),
  'a1-vault': page('UNDER STENARNA    /    Arkivet', 4, 'Håll passagen öppen', [
    'Sera',
    'På plattan står namnen på dem som Meridian hämtat ur tiden. Det sista är överstruket. Inuti strecket finns en karta. Göbekli Tepe.',
  ]),
  'a1-boss': page('RINGVÄKTAREN    /    Uniformen', 4, 'Bryt sigillet', [
    'Liv',
    'Under benmasken sitter en namnbricka från Meridian. Nummer ett. Väktaren har samma gipsdamm på kragen som jag.',
  ]),
  'a1-won': page(
    'FÖRSTA PLATTAN    /    Vittnet',
    4,
    'Bär plattan hem',
    [
      'Liv',
      'Jag vänder plattan. På baksidan står min egen begäran om att få glömma. Under den har Inez skrivit ett enda ord. Nekas.',
    ],
    ['Sera', 'Det finns ett vittne till. En av de långa grå. Hitta henne vid pelarna i Turkiet.'],
  ),
  'a2-entry': page('GÖBEKLI TEPE    /    Djuren', 5, 'Väck prismastenen', [
    'Sera',
    'Räven, ormen, gamen. Varje pelare pekar mot en annan himmel. Den långa grå väntar där skuggorna möts.',
  ]),
  'a2-veil': page('GLASÖKNEN    /    Budbärarna', 5, 'Sök glasmalmen', [
    'Liv',
    'De korta grå går under glaset. Den långa lägger två fingrar på sin strupe. Ur min radio kommer en röst som jag känner från de gamla banden. Inez.',
  ]),
  'a2-shard': page('SÅNG II    /    Den lediga stolen', 5, 'Spara andra tonen', [
    'Inez',
    'Jag hade lovat att hämta din dotter vid köksbordet. När jag kom dit var hon redan vuxen. Vi gick tillbaka dit varje födelsedag och bytte vattnet i vasen.',
  ]),
  'a2-vault': page('PYRAMIDKOMPLEXET    /    Spegeln', 5, 'Hitta prismats kärna', [
    'Sera',
    'Pyramiderna speglar ljuset rakt genom jordskorpan. Meridian kallar byggarna Anunnaki. I deras egen skrift betyder tecknet ungefär de som minns åt andra.',
  ]),
  'a2-boss': page('PRISMAN    /    Lånad röst', 5, 'Följ den riktiga signalen', [
    'Sera',
    'Den kan prata som jag. Lyssna på rytmen mellan orden. Den svarar med tre slag. Vi svarar alltid med två.',
  ]),
  'a2-won': page('ANDRA PLATTAN    /    Mottagaren', 5, 'Förbered polarresan', [
    'Liv',
    'Under glaset hittar jag min klocka. Inez har ställt den på nio minuter. En sekund återstår. På urtavlan speglas polarskenet.',
  ]),
  'a3-entry': page('ANTARKTIS    /    Sista skiftet', 6, 'Väck ekostenen', [
    'Liv',
    'Stationen är öde. En kaffebryggare står fortfarande på. Över radion hörs sjutton kvinnor som räknar ner i otakt.',
  ]),
  'a3-veil': page('ISSCHAKTET    /    Reservplanen', 6, 'Sök isotopådern', [
    'Inez',
    'Jag skrev återställningsordern. Meridian vill rädda alla de förlorade genom att radera tiden efter din avresa. En människas nittonde födelsedag är ett rätt högt pris. Fråga Sera.',
  ]),
  'a3-shard': page('SÅNG III    /    Sista takten', 6, 'Spara tredje tonen', [
    'Sera',
    'På min nittonårsdag slutade jag duka för två. Jag tog din plats i expeditionen och började leta. Du behöver inte ge mig de åren tillbaka. De är mina.',
  ]),
  'a3-vault': page('HOLLOW EARTH    /    Den inre solen', 7, 'Sök Kuratorn', [
    'Liv',
    'Under våra fötter en himmel. Över våra huvuden tusen floder. I varje flod ser jag ett liv där jag kom hem i tid. Sera ser inget av dem.',
  ]),
  'a3-boss': page('KURATORN    /    Sista sekunden', 7, 'Försvara ankaret', [
    'Sera',
    'Om han får ihop plattorna blir jag sexton igen. Den flickan skulle ge vad som helst för att få hem dig. Jag är rädd för hur mycket jag fortfarande håller med henne.',
  ]),
  'a3-won': page('NOLLPUNKTEN    /    Vad får finnas kvar?', 7, 'Välj vad Liv gör', [
    'Liv',
    'Klockan i min hand går att vrida åt båda håll. För första gången kan jag se kvinnan vid min sida och flickan i köket på samma gång.',
  ]),
  anchorend: page('SLUT    /    Den nya dörrposten', 2, 'Till gläntan', [
    'Liv',
    'Jag lägger klockan i elden. Alla kök slocknar utom vårt. Sera tar en kniv och skär ett nytt streck i dörrposten. Strax nedanför sitt eget.',
  ]),
  rewindend: page('SLUT    /    Nio minuter', 0, 'Till gläntan', [
    'Liv',
    'Jag öppnar dörren till köket. Sera är sexton och arg för att jag är sen. När jag kramar henne hittar jag ett silvergrått hår på min ärm. Ingen av oss vet vems det är.',
  ]),
  chorusend: page(
    'DOLT SLUT    /    En tredje kopp',
    7,
    'Till gläntan',
    [
      'Liv',
      'Jag spelar de tre tonerna i stället för att vrida om. Från andra sidan väggen knackar ett barn tre gånger. Vi svarar med två, tillsammans.',
    ],
    [
      'Sera',
      'Jag tar ner en kopp till. På andra sidan bordet ser en sextonårig flicka upp på mig och frågar om det gör ont att bli gammal. Jag säger att hon ska få se.',
    ],
  ),
}
for (const [i, l] of letters.entries()) {
  for (const [j, option] of l.options.entries()) {
    scenes['letter-' + i + '-' + j] = page(
      'BREV 0' + (i + 1) + '    /    ' + l.title,
      l.picture,
      'Stäng brevet',
      [l.speaker, l.text],
      ['Liv', option.reply],
    )
  }
}
export function chapterKey(stage: number, beat: 'entry' | 'veil' | 'vault' | 'boss' | 'shard' | 'won') {
  return 'a' + stage + '-' + beat
}
export function endingOptions(memories: readonly string[]) {
  const endings = [
    { id: 'anchorend', label: 'Stanna med Sera' },
    { id: 'rewindend', label: 'Vrid tillbaka klockan' },
  ]
  if ([1, 2, 3].every((s) => memories.includes(chapterKey(s, 'shard'))))
    endings.push({ id: 'chorusend', label: 'Spela de tre tonerna' })
  return endings
}
export function rewardsSince(before: ProgressionState, after: ProgressionState): Reward[] {
  const result: Reward[] = []
  const add = (key: string, label: string, amount: number, rarity?: string) => {
    if (amount > 0) result.push({ key, label, amount, rarity })
  }
  for (const key of Object.keys(deposits) as Resource[])
    add(
      key,
      deposits[key].name,
      after.resources[key] - before.resources[key],
      key === 'goldOre' ? 'Legendary' : key === 'essence' ? 'Epic' : 'Common',
    )
  add('echoes', 'Dödseko', after.echoes - before.echoes, 'Epic')
  for (const key of Object.keys(CIRCUITS) as (keyof typeof CIRCUITS)[]) {
    const added = (after.tuning[key] ?? 0) & ~(before.tuning[key] ?? 0)
    for (const i of [0, 1]) if (added & (1 << i)) add(key, CIRCUITS[key][1 + i].split(' · ')[0], 1, 'Legendary')
  }
  add('coins', 'Guldmynt', after.coins - before.coins, 'Legendary')
  add('xp', 'Profil-XP', after.hero.xp - before.hero.xp, 'Rare')
  add('attribute', 'Attributpoäng', after.hero.attributePoints - before.hero.attributePoints, 'Epic')
  add('skill', 'Färdighetspoäng', after.hero.skillPoints - before.hero.skillPoints, 'Epic')
  for (const id of after.hero.skills)
    if (!before.hero.skills.includes(id))
      result.push({ key: id, label: SKILLS[id].label, amount: 1, rarity: 'Epic', detail: SKILLS[id].desc })
  for (const item of after.inventory.items) {
    const old = before.inventory.items.find((i) => i.id === item.id)
    if (!old || item.rarity !== old.rarity || item.tier > old.tier || item.level > old.level)
      add(item.kind, ITEMS[item.kind].label + ' · Nivå ' + item.level, 1, item.rarity)
  }
  for (const pet of after.pets)
    if (!before.pets.some((p) => p.id === pet.id))
      add(pet.species, pet.species === 'sparkwing' ? 'Gnistvinge' : 'Mossling', 1, 'Rare')
  for (const r of after.research)
    if (!before.research.some((s) => s.id === r.id))
      add(r.id, r.id === 'rift' ? 'Gravitationsbrunn' : 'Polstjärna', 1, r.rarity)
  return result
}
