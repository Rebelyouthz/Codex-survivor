# Zero Point Recalled · Från träff till trofé

**Aktuell masterplan 04** utgår från spelet vid `69af234`. Börja med [arbetsordning, gränssnitt och uppdrag](MASTERPLAN-v4.md) och paket **00–01**. Tre spår kan därefter gå samtidigt med en gemensam granskare. Planeringen är fristående från spelbygget.

| Underlag | Så använder du det |
|---|---|
| [Masterplan i PDF · 20 sidor](Zero-Point-Plan-v4.pdf) | Sidan 2 innehåller länkar. Sidorna 4–11 behandlar strid och rörelser, 12–15 kort, mål, meddelanden och sparning. På sidan 17 finns arbetsordningen. |
| [Arbetsbok · 18 blad](Zero-Point-Arbetsplan-v4.xlsx) | Följ 22 paket och 30 kontroller. Filtrera 89 källor, 194 kortval, 1 165 vägar och 125 utmaningar. Nya idéer ligger separat. |
| [Fristående menyprov](Zero-Point-Plan-v4.html) | Hämta HTML-filen och öppna i en webbläsare. Följ Sawthorn hela vägen till ett hämtat kort. Prova vad som händer med ett emblem vid strid, rotation och finisher. |

## Plan 3 · En väg hem

Plan 3.0 utgår från spelversion `63f5029`. **Börja på [sidan 42 i PDF:en](Zero-Point-Plan-v3.pdf#page=42)** för besluten efter kodgranskningen. Den föreslagna balansen, de nya menyerna och lägret finns i fristående prov. Inga spelarprofiler har ändrats.

| Underlag | Här börjar du |
|---|---|
| [Planen som PDF, 42 sidor](Zero-Point-Plan-v3.pdf) | Sidan 3 för sparning, 5 för starten, 11 för kort, 14 för lägret och 18 för bossarna. Sidorna 33–42 tar upp kodgranskningen och de nya mätningarna. |
| [Prova kort och lägermeny](Zero-Point-Plan-v3.html) | Hämta HTML-filen och öppna i en webbläsare. Välj tre eller fyra kort eller gå från elden till utrustningsjämförelsen. Skisserna fungerar lokalt. Samma exempel finns som stillbilder på sidorna 11 och 37. |
| [Lägerkartan som bild](Zero-Point-Lagerkarta-v3.png) | Följ vägen från kapseln via elden och bron till Minnesväven. Det är en planritning för den nya gläntan. |
| [Arbetsplan och beräkningar](Zero-Point-Arbetsplan-v3.xlsx) | Börja med **Läs först**, **Arbetsordning** och **Kodkontroll**. De 29 bladen innehåller bland annat 32 kontrollpunkter, 58 arbetspaket, 41 vapen, 128 kort och 737 valbara vägar. |
| [Prov, rådata och kontroller](Zero-Point-Prov-v3.zip) | Packa upp och läs README. Kör `python prov.py` för kontrollsummor och testloggar. Med en separat Git-kopia kan försöken återspelas mot den angivna versionen. |

### Hur serierna hänger ihop

A utgår från dagens regler. J, K och L är föreslagna balanskurvor. Rekommendationen på sidan 42 bygger på L med kortfördelningen i R. I första provet med tre kort tappade spelaren möjligheten att dra klasskort utan en upplåst fjärde plats. I R fick samtliga 230 vinnande försök som nådde nivå 16 minst ett sådant kort att välja. Simuleringarna använder två sätt att styra. Spelprov med människor, mätning på telefon och bedömning av rörelserna återstår.

Se [status för spelversionen](STATUS.md) för införda ändringar och fortsatta kontroller. Den äldre expansionsplanen finns kvar nedan och beskriver bland annat berättelsen och valven.

## Plan 2.1 · De dolda vägarna

Utgåva 2.1 av utvecklingsplanen bygger på spelet vid `a8d318d`. Den beskriver nästa arbete. Den körbara versionen och spelarnas sparfiler lämnas orörda.

- [Planen för mobil och dator](Zero-Point-Plan-v2.1.html) är en fristående HTML-fil. Hämta filen och öppna i en webbläsare. Avsnitten med berättelsens slut och gåtornas lösningar är stängda från början.
- [Hela planen i PDF](Zero-Point-Plan-v2.1.pdf) har 55 sidor. Nyheterna börjar på sidan 27. Sidorna 20–25 och 29–31 avslöjar handling och hemligheter.
- [Arbetsplan och balans i Excel](Zero-Point-Arbetsplan-v2.1.xlsx) har 16 blad. Börja med de gula cellerna i **Balans** och **Valvens tid**. **Etapper** innehåller 37 äldre och 21 nya arbetspaket. **Kortmatris** föreslår fem justeringar för vart och ett av 107 befintliga val, 21 tidigare kortförslag och fem valvkort.

**Vapenplanen börjar på sidan 47.** Varje vapen har fått en egen föreslagen attackform. I arbetsboken samlar **Attackformer** samtliga 19 manuella vapen, 16 automatiska krafter och sex planerade vapen. **Grundval** visar vilka förbättringar som passar varje manuellt vapen. **Eldtempo** jämför eldhastighet och omladdning för de befintliga vapnen. **Formprov** visar hur tredelad meteor och dubbelskär förändrar antalet träffar och skadan.

## Kontrollera jämförelsevärdena

Kör i projektets rot med Node 24 och projektets beroenden installerade.

```sh
node --experimental-strip-types scripts/sidepaths.mjs > sidepaths.local
diff -u docs/plan/reference.json sidepaths.local
node --experimental-strip-types scripts/weapon-forms.mjs > weapons.local
diff -u docs/plan/weapon-reference.json weapons.local
```

[Beräkningsskriptet](../../scripts/sidepaths.mjs) mäter den befintliga magasinrotationen i CombatSim. Det läser vapenvärden, fiendehälsa, hot och rangkurva från koden. Det sparar aldrig en profil. Beräknade skadevärden är nominella. Verklig skadeutdelning varierar bland annat med spridning, utrustning och rörelse.

De föreslagna ändringarna av SMG, blixt och meteor körs i separata räkneexempel. Fältförsöken använder 10 000 uppställningar per attack med slumpfrö 190483. Varje jämförelse återanvänder exakt samma mål för alla alternativ. Sidoblixtarnas modell omfattar endast nya mål i räckvidd efter grundkedjan. Meteormodellen mäter ett enda nedslag utan brännskada eller upprepningar.

[Vapenberäkningen](../../scripts/weapon-forms.mjs) jämför de två attackformerna vid rang 8 på 10 000 uppställningar vardera. Målen står stilla under attacken. För meteoren räknas bara huvudattacken, med ett gemensamt skadetak om flera stenar träffar samma mål. För lien jämförs ett vanligt svep med två motsatta svep. Siffrorna visar skada före rustning och utan sekundära effekter. Modellen för eldhastighet för över bråkdelar av bildsteg till nästa skott för att små bonusar ska märkas.

Leder och valv har antagna värden för effektiv skada och överlevnad. Byt ut dem mot mätningar när det finns spelbara rum. Ändringar i arbetsboken påverkar bara beräkningarna där. Vid ändrade spelregler ska värden, jämförelse och text stämmas av igen.
