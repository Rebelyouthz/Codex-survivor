# Codex Survivor – masterprompt för Codex

Läs hela filen innan du börjar. Den samlar allt Timmy (ägaren) har bett om, vad som redan är gjort och vad som återstår. Jobba i omgångar, testa varje omgång och committa den innan nästa.

---

## 0. Grundregler (gäller allt)

- **Målet är AAA+ på allt.** Ingenting får bli sämre än det som redan finns: ljus, skuggor, reflektioner, effekter, animationer, ljud, menyer och prestanda ska hålla samma eller högre nivå.
- **Prestanda:** object pooling, InstancedMesh, sammanslagna geometrier per material, delade texturer och inga allokeringar i heta loopar. Spelet måste flyta på mobil (iPhone, Android) och på Asus ROG Ally X.
- **Byt inte ut system som finns.** Bygg ut dem. Gamla sparfiler måste fungera (migrera, ta aldrig bort något spelaren har förtjänat).
- **Raritet överallt:** Common → Uncommon → Rare → Epic → Legendary → Mythical (Relic finns redan som extra steg i koden; behåll eller mappa det, men skalan ska alltid gå upp till **Mythical**). Allt (vapen, gear, equipment, implantat, artefakter, kort, kistor, XP-runor) ska kunna **levla upp och raritet-uppgraderas** (merge eller craft). Inget får bara finnas: allt ska förtjänas.
- **Balans:** räkna noga. Spelaren ska börja svag och långsam och ha mycket att uppgradera. Kör simuleringen (se nedan) efter balansändringar.
- **Tydlighet:** allt man får ska visas på reward screen. Nya system som låses upp visas med en stor skärm med bara logga och text (t.ex. "Artifacts unlocked") för dopamin.
- **Research:** titta på Grind Survivors (vapensmide/reforge, punch, blod, delning av fiender, grenade level-up-val), Skul (artefakter/föremål med specialare, grundstats och nackdelar, inskriptioner/setbonusar), Jotunnslayer (kartor i flera lager), Brotato/Vampire Survivors (evolutioner) och God of War (kombo-träd).

### Teknik

- Three.js r182 (WebGL2), TypeScript, Vite 7. Repo: `Rebelyouthz/Codex-survivor`, branch `main`.
- Tester: `npm test` (node `--experimental-strip-types`, så **inga parameter properties** i konstruktorer). Typkontroll: `npx tsc --noEmit -p .`. Alla tester ska vara gröna före commit (194 st i nuläget).
- Formatering: `npx prettier --no-semi --single-quote --print-width 120`. Formatera inte om `src/actors.ts` eller `src/expedition.css` i sin helhet, bara det du ändrar.
- Deterministisk 60 Hz-simulering i `src/combat.ts` (CombatSim). Huvudloopen matar `delta * PACE` (PACE = 0.85) i `src/main.ts`.
- Dev-krokar (endast DEV): `window.__visit(house)`, `__sim`, `__progression`, `__refresh()`, `__world`.
- GitHub Pages publiceras manuellt: `npx vite build --base=./` och sedan `python3 scripts/archive.py` (bäddar in bilder från `public/art/**` som CSS-variabler, så **bilder ska refereras via `url('/art/...')` i CSS**, inte via `<img>` i TS). Publicera bara när Timmy ber om det.
- Committa aldrig `lab/`-sidor.

### Viktiga filer

| Område | Filer |
| --- | --- |
| Strid, fiender, kort, skott | `src/combat.ts`, `src/actors.ts` (visuellt), `src/presentation.ts` |
| Hjälten (rigg, pose, block) | `src/livRig.ts` |
| Skillträd | `src/talents.ts` (noder, grenar), `src/constellation.ts` (layout efter beroendedjup) |
| Progression, sparfil, valv, quests | `src/progression.ts`, `src/story.ts` (rewardsSince), `src/rewards.ts` (ikoner, reward screen) |
| Utrustning och vapenmods | `src/equipment.ts` (GEAR-konstanter), `src/hideout.ts` (husmenyer) |
| Campet | `src/campLayout.ts` (PLOTS, keepOut), `src/campBuildings.ts` (Kit, byggfaser), `src/world.ts`, `src/stationArt.ts` (husens sigill) |
| Input och HUD | `src/input.ts` (touch-knappar), `index.html`, `src/expedition.css`, `src/viewport.css` |
| Ljud och berättare | `src/sound.ts`, `src/audioAssets.ts`, `src/audioIndex.ts`, `src/narrator.ts`, `public/audio/` |

---

## 1. Redan gjort

### Tidigare omgångar (pushade)
- Campet byggt runt elden: husen står i en ring med dörrarna mot elden, varje hus byggs i egna realistiska faser och ser ut som det det är (forge, butik, uppdragshus med anslagstavla och antenn, lada, kläckeri, ripperdoc med generator, stuga).
- Varje hus har en egen meny med interiör som bakgrund och en egen logga/sigill. Menyerna låses upp först när huset är byggt.
- Card Vault (gacha för kort), nya skillgrenar Synergy och Evolution (8 grenar, 32 noder), attributen Haste/Grit/Fortune, runor, delning av fiender, inspelade vapenljud (ElevenLabs), berättaren en gång per replik med textning, 3D-knappar, automatisk uppdatering, anpassning till olika skärmar.
- Spelet går 15 % långsammare, svagare start, starkare uppgraderingar (4 nivåer per raritet), egna hylsor per vapen, reward screen för allt man får (byggnader, implantat, uppgraderingar, mods, ritningar).

### Den här omgången (commit `c1a0236`, pushad)
- HUD-knapparna använder Timmys målade badges: **Byt vapen** (pilar, ovanför vänster spak), **Block** (sköld), **Använd** (hand, större) och **Special** (kärna som blir en starburst när den är laddad, med vapnets ikon i hörnet). Block och Använd sitter till höger runt siktspaken. **Dash har ingen knapp** (svep förbi vänster spaks kant).
- **Block måste läras:** ny rotnod "Raise Guard" i Defence med sköldikonen. Riposte bygger nu på den. Gamla sparfiler som redan hade Defence-noder får noden automatiskt.
- **Auto-aim på block:** gardet vänder sig själv mot det skott eller den fiende som träffar först. Ingen båge på marken visar åt vilket håll.
- **Mätare vid Liv:** när man håller Block visas kvarvarande guard ovanför henne (rött när det är lite kvar). När man håller Använd fylls samma mätare med arbetets framsteg.
- Skillträdets layout följer nu beroendedjupet, så grenar kan bli längre än fyra noder.

---

## 2. Kvar att göra (allt Timmy har bett om)

### 2.1 Start, lås och profil
- Visa **TT Games / TIMMIETOOTH GAMES animerade logga** innan spelet startar. Animationen finns i Timmys repo `Rebelyouthz/unremembered` (mappen med TTgames/Timmietooth Games). Kopiera den in, gör en snygg intro som går att skippa.
- **Börja mycket svagare och långsammare.** Lås **dash** och **specialare** från start; de låses upp (skillträd eller profilnivå) med stor unlock-skärm (logga + text, t.ex. "Dash unlocked").
- **Startloadout:** 2 manuella vapen (1 melee + 1 pistol) och 2 auto (Meteor Strike + ett till). Fler platser för manuella och automatiska vapen köps i skillträdet.
- **Profilnivå med belöningar** som låser upp system (artefakter, dash, specialare, fler platser osv.).
- **Dödsskärm/slutskärm:** visa bars för profil-XP och level up, livet, och alla belöningar man fått i en reward screen. Nya saker markeras som nya.
- **Daily rewards, 7-dagars rewards och milestones** med kistor och nycklar till kistor.

### 2.2 Skillträd (minst dubbelt så stort, minst 64 noder, fler grenar)
- Inte bara tråkiga +stats. Noder för: **rörelser** (dash-varianter, glid, hopp/vägg-studs osv.), **vapenplatser** (fler manuella och auto samtidigt), **environment** (miljödödar, fällor, explosiva tunnor), **kombos** (attackkedjor som låses upp), **headshot**, **critical → super critical → mega critical**, piercing m.m.
- **Synergy och Evolution** ska fortsätta byggas ut (fler synergier mellan krafter, evolutioner av vapen och kort).
- Fler **attribut** och fler **grenar**. Behåll alla befintliga nod-ID:n (sparfiler).

### 2.3 Level-up-kort
- Nya kort av alla sorter: manuella, auto, environment-kills och passiva.
- **Piercing** och **fler projektiler** ska vara level-up-kort.
- **Grenade val som i Grind Survivors:** när man drar samma kort igen väljer man mellan flera vägar (t.ex. skada eller fler projektiler eller element), så varje level up ger fler val.
- Kortens raritet Common → Mythical med rolig gacha-känsla.
- **Berättaren säger alltid vad ett valt kort gjorde.** Kort som fortfarande saknar inspelad röst ska få röst (några har redan).

### 2.4 Utrustning, paperdoll och Ripperdoc
- **Riktig paperdoll** med slots runt Liv: skor, byxor, rustning, amulett, ringar och örhängen (inga hjälmar). Allt syns visuellt på 3D-modellen, har stats, raritet Common → Mythical, kan levla och raritet-uppgraderas.
- Man ska se vad man byter ut (som vapenmods): jämförelse av stats, förhandsvisning på modellen.
- **Ripperdoc med egen paperdoll:** delar från kistor och bossar som man sätter ihop till implantat/cyber-tech och sätter på Liv. Common → Mythical, tydligt flöde.
- Mer **vapen-, rustnings- och gear-modding**, mer **crafting** (material, recept, merge för raritet).
- **Fler kistor** Common → Mythical med öppningsanimation, gacha och dopamin-juice.
- Utöka **base core stats** och uppgraderingar.

### 2.5 Artefakter (som i Skul)
- Artefakter med olika specialare, grundstats och **nackdelar**, setbonusar/taggar som ger bonus när man samlar flera.
- Låses upp via profilnivå. När systemet låses upp: stor skärm med logga + "Artifacts unlocked".

### 2.6 XP-runor
- Raritet efter fiendens svårighet: lättaste fienden droppar Common, svårare droppar Uncommon och så vidare upp till Mythical.

### 2.7 Fiender
- **Hämta från `Rebelyouthz/unremembered`:** Skinwalker (färdig med animationer) och Rake (har troligen inga animationer).
- **Tripo3D:** ta skelettet som redan finns segmenterat med textur och gör det till **Skeleton Elite**. Gör ett **lätt skelett** utan ryggtaggarna som anfaller i klungor. Gör **Dogman**, **Varulv**, Skinwalker och Rake. Saknas en modell: text till bild → bild till 3D-modell **segmenterad** (så träffar, kills och delning blir enkla) → rigga i Tripo → animera med text-to-motion.
- Fler **humanoider, monster och bossar**. Flera **flygande**, även **svepande** dykare.
- **Nivåer:** extra light, light, light-medium, medium, medium elite, light elite, elite, elite+, light boss, boss, elite boss, boss elite+.
- **Typer:** sweep-fiender, flockar, armor-typer, spottande flygare, självsprängare, kamikaze, elites med mönster, bossar och elitbossar.
- **Bossar med helt unika attackmönster** som man måste lära sig, i flera faser där mönster och attacktyp byts.

### 2.8 Träffar, kills, blod och punch
- Varje vapen och projektil ska se unik ut och ge egna träff- och kill-animationer.
- **Pistol:** kulhål. **SMG:** band av hål över bröstet, ett hål per skott, och fienden rycker och vrider bröstet efter var träffarna landar. **Kulspruta:** går rakt igenom med större hål och spray ut på andra sidan. **Shotgun:** hål i bröstet.
- **Realistiskt blod:** splatter med stor variation, blod som pumpar ur halshuggna halsar och shotgunhål, fiender som glider på marken och lämnar blodspår. Alltid matchat mot vapnet och projektilen.
- **El:** fiender ska inte skaka hackigt. Visa skelettet (röntgenblixt), sedan bränd kropp som ryker.
- **Mer punch** (Grind Survivors-känsla): hitstop, skak, knockback, ljud, juice och dopamin-effekter.
- **Melee:** gör om så Liv slår en liten kombo från början och kan lära sig många kombos i skillträdet.

### 2.9 Kartor och miljö
- **Flera kartor**, alla i flera lager som i Jotunnslayer: längre in, djupare ner, högre upp eller längre fram, med saker som överraskar.
- **Trappan under Stonehenge:** för att öppna passagen gör man som nu, men en sten höjs och visar en spiraltrappa i sten. Liv springer ner och kameran följer med till nästa våning utan avbrott.
- **Gräset** och miljön ska bli ännu mer realistiska (gräs som böjs när man går igenom).
- **Ljus, skuggor och reflektioner** top notch överallt.
- **Känslan:** en blandning av Grind Survivors och Jotunnslayer, med camp building och roguelike.

### 2.10 Campet
- **Större och cozy:** fler hus, mer saker i husen som finns så att de blir djupare, allt ska se ut som det ska.
- Föreslå och bygg nya hus (t.ex. smedja för artefakter, alkemist, träningsplats för kombos, kistkammare, fyr/utkikstorn för kartor).
- **Resursgräns utanför campet:** man kan inte samla hur mycket som helst ute. Man samlar det som finns, bygger, och kör sedan en run.
- Menyer och byggande ska vara organiserade och tydliga.

### 2.11 Mantel och animationer
- Livs sjal/mantel ska ha **riktig fysik** (t.ex. verlet-kedja eller cloth mot kroppskapslar), och alla spelaranimationer ska förbättras.

### 2.12 Berättare och röster
- Säger alltid vad ett valt kort gjorde, och vad saker gör när man markerar, köper eller låser upp dem i menyer.
- **Upprepar inte instruktioner** (t.ex. hur level up fungerar varje gång). Variation i repliker.
- Kommenterar vad man gör ingame.
- **Val i inställningar för att stänga av berättaren.**
- **Liv pratar ibland:** träff, kill, taunt och dash.
- **Fotsteg låter olika beroende på underlag** (gräs, sten, trä, grus, vatten).

### 2.13 Städning
- Leta efter saker som inte är bra och gör dem bättre. Organisera kod, menyer och system ordentligt.

---

## 3. Föreslagen ordning

1. TT-logga i början, lås dash och specialare, ny startloadout och vapenplatser i skillträdet.
2. Skillträdet till minst 64 noder (rörelser, kombos, crits, headshot, platser, environment), melee-kombo.
3. Level-up-kort: piercing, fler projektiler, grenade val, nya kort, röster.
4. Raritet Common → Mythical överallt, XP-runor efter fiendens svårighet, merge och craft.
5. Paperdoll och Ripperdoc med delar, kistor med gacha, daily/7-dagar/milestones, slutskärm med bars.
6. Artefakter med unlock-skärm, profilnivåbelöningar.
7. Fiender: nya modeller (Unremembered, Tripo), nivåer, typer och bossmönster.
8. Träffar, sår, blod, el-skelett, punch.
9. Kartor i lager, trappan under Stonehenge, gräs, ljus och skuggor.
10. Större cozy camp med nya hus och resursgräns.
11. Mantelfysik, berättarregler, Livs repliker, fotsteg.

---

## 4. Före varje commit

- `npx tsc --noEmit -p .` och `npm test` gröna, och nya tester för nya system.
- `npx vite build --base=./` och `python3 scripts/archive.py` utan fel.
- Kontrollera i webbläsaren på telefon (stående och liggande), surfplatta och dator: inget får hamna utanför skärmen och inga konsolfel får finnas.
- Uppdatera `SPELGUIDE.md` för allt spelaren märker.
- Committa som `Rebelyouthz <275074317+Rebelyouthz@users.noreply.github.com>` med ett beskrivande meddelande.
