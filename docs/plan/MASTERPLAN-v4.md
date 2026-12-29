# Masterplan 04 · Från träff till trofé

Arbetsunderlag för Zero Point Recalled. Basen är `69af234`. Kontrollera förändringar på aktuell main före nästa etapp. Planen ändrar ingen spelkod och ger inga nya betalningsuppdrag.

- [20 sidor med beslut, spelresa och prov](Zero-Point-Plan-v4.pdf) · klicka i innehållsförteckningen på sidan 2.
- [18 blad med arbetspaket och kontrollfall](Zero-Point-Arbetsplan-v4.xlsx) · gå till **Etapper**. Följ paketnummer, beroenden, ansvar och bevis.
- [Fristående menyprov](Zero-Point-Plan-v4.html) · hämta och öppna i en webbläsare. Välj **Sawthorn → Visa utmaningen → Simulera hemkomst → Hämta i provet → Visa upplåst kort**. Prova **I strid** med **Finisher** och sedan **Visa liggande**. Skissen sparar ingenting. Text, statistik och framsteg blandar verkliga spelvillkor med en exempelprofil.
- [Tidigare plan, sidan 42](Zero-Point-Plan-v3.pdf#page=42) och [granskade ändringar](../POLISHPASS-e1e1ad7.md) ger bakgrunden.

## Första spelbara leveransen

En spelare ska kunna följa **Sawtooth** utan att autopilen för lägeruppdrag eller huvudmålet ändras. Rune Guard skär först mot ett nåbart stödben. Katanan träffar så som klingan går genom kroppen. Om sista skadan kommer från katanan får Sawtooth rätt poäng. Vid 90 kan priset hämtas efter registrerad hemkomst. Både såg och medalj överlever omladdning. Kortet kan dra nytta av Forked briar i en senare expedition. Inget behöver låsas upp i förväg för spelaren.

Detta är första kedjan att spela igenom och filma. Lägg ett separat utvecklarprov på 86 av 90 för upprepning. Håll alla genvägar utanför spelets menyer och sparfiler.

## Arbetsordning för nästa genomförande

| Paket | A · kontakt och regler | B · kort och spelare | C · visning | Ledning |
|---|---|---|---|---|
| 00–01 | Läs underlag | Läs underlag | Läs underlag | Versionskontroll, reproducerbar testprofil, skydd för sparning och frysta gränssnitt |
| 02–05 | 02 · stöd och lokala zoner | 03 · upplåsning och valbarhet | 04 · säkra HUD-ytor | 05 · integrera första aurafallet |
| 06–09 | 06 · kniv, såg, lie, svärd | 07 · arkiv, väg och tillbaka | 08 · emblem och kö | 09 · bevisa hela Sawthorn-flödet |
| 10–13 | 10 · projektilfamiljer | 11 · tavla, paus, bedrifter | 12 · träff- och dödsrörelser | 13 · huvud, skyddad boss och jakt |
| 14–17 | 14 · krafter, element och miljö | 15 · rörelser i små grupper | 16 · ytor, delar, ljud | 17 · särskilda kroppar samt kontroll över kartbyte |
| 18–21 | 18 · balans och ekonomi | 19 · begriplighet och pekskärm | 20 · bildtid och minne | 21 · granskning, rättningar och beslut om släpp |

Ledningen äger `combat.ts`, `main.ts`, `session.ts`, `progression.ts`, gemensamma typer och släpp. Ge varje annan deltagare namngivna filer, ett testområde och en avgränsad förändring. När två behöver samma fil får den ena lämna en testbar hjälpfunktion och förslag på inkoppling. Integrera en förändring i taget. Vid en återgång ska redan sparade framsteg fortfarande gå att läsa.

### Uppdragstext att återanvända

> Ta paket [ID] på [version]. Läs relevanta rader under Kontroller, Vapen, Kort eller Kroppar i arbetsboken. Återskapa felet med angivet prov och kontrollera att det kvarstår. Redigera bara [filer]. Bevara godkända rörelser, nivåval och sparade ID:n. Redovisa före och efter, ett gränsfall som kan gå fel, mätvärde eller film, tester, okända risker och hur ändringen tas tillbaka. Lämna integration, externa utgifter, commit och publicering till den som leder etappen.

## Gränssnitt som ska låsas i paket 01

Följande är föreslagna data. Återanvänd motsvarande befintliga fält och undvik att kopiera hela fiender eller modeller för varje skott.

| Data | Ansvar | Regel |
|---|---|---|
| Attack | Simulering | Frys runda, ägare, verklig källa, vapen, element, ammunition, rang, form, vägval, starttid och lokalt nummer. Ett lånat effekt-ID får aldrig själv bestämma skada. |
| Kontakt | Simulering | Ge varje tillåten kontakt en stabil nyckel med attack, delprojektil, mål, generation och träffomgång. Återgående blad och giltiga nya pulser kan få ny omgång. |
| Kroppsdel | Simulering med fasta steg | Bär sida, zon, del, lokalt läge, normal, stöd och material. Markera höjdassistans separat. Fäst i riggen först vid visning. |
| Skadebeslut | Simulering | Ordna lika tidpunkter stabilt. Räkna endast godkänd hälsoförlust. Två landade klingor får visa två kontakter även om ett enda sista slag avgör. |
| Rörelse och effekt | Bild och ljud | Ta ett begränsat, kopierat urval av värden från den återanvända händelsen. Ingen ändring av träffzon, belöningsräknare eller spelets slumpföljd. |
| Mål | Profil | Särskilj huvudkontakt, avslut med huvudet som direkt zon och avslut med manuellt vapen. Behåll nuvarande villkor för Red Eye och Sea Glass. Låt nya räknare börja utan gissad historik. |
| Kort | Profil och runda | Olika frågor avgör om kortet upptäckts, ägs, är redo att hämtas, ryms just nu och får ett nytt vägval. Dela en ren regel mellan arkivet och dragningen. Ingen förhandsvisning får dra ny slump. |
| Besked | HUD | Nyckel per profil, omgång, typ och mål. Alltid från bekräftad händelse. Inget besked äger en belöning. Spara inte skärmyta, timers eller en gammal kö. |

### Kropp och kontroll

- Verifiera snitt mot verklig egg och rörelse mot fiendens stöd. Låt en låg puls pröva kvarvarande kontakt med marken före allt annat. På en flygare som når marken prövas bara delar i skärplanet.
- Alla direkta vapen ska ha ett spelbart positivt huvudfall och en negativ kontroll. För markvapen kan det positiva fallet kräva en liggande kropp. En passiv bonus utan egen skadekontakt får inte tilldelas ett separat huvudskott. Jämför Gizas träffval separat.
- Pröva först mot en mänsklig fiende, en varelse med horn, Skinwalker, spindel, flygare och skyddad boss. Utöka sedan tills samtliga kroppar och verkliga attackvägar har ägare. Mät toppbelastning med svärm.
- För varje giltig profil provar vi rang 1–8 där systemet har dessa ranger och samtliga förändringar i projektil, delning, riktning, ammunition och kropp. Kräv minst fem olika godkända reaktioner för träff och fem för död. Logga nya fem separat från äldre material. Granska vikt, balans, kontakt, återgång och mark i två vinklar. Enbart klippnamn, spegling eller hastighet räcker inte.
- Inventera befintligt Meshy-material före nya jobb. Ingen lokal ersättningsmodell får smyga in som godkänt Meshy-original. Räkna av redan fakturerade jobb från relevant kreditram och använd aldrig tidigare tak som en ny tilldelning.

### Meddelanden som lämnar striden fri

Mät fasta områden vid storleksändring, ändrad synlighet och rotation. Använd spelmotorns projicerade hot, spelare och siktlinje för det rörliga provet. Kontrollera vald rektangel innan den visas och under tiden den är synlig. En marginal på 8 CSS-pixlar och ett emblem på 40 pixlar är provvärden.

Vid konflikt går beskedet direkt till väntan eller historiken. Visa aldrig fler än ett. Växla inte mellan platser på varje bildruta. Om ett besked varit osynligt i tio sekunder under pågående strid läggs det enbart i pausöversikten. Väntan på sparning följer den egna beständiga statusraden. Upprepa inte gamla utmärkelser efter profilbyte.

## Verifierat för planeringen

- Samma 96 frön, 101–196, för `ready` med `expert` gav exakt samma rapport som den sparade körningen vid `69af234`. 40 nådde slutbossen och 27 vann. Flikarna Frön nu och Frön förr skiljer rader och utfall åt. Data är simulerade.
- Det ordinarie kombinerade kortprovet ger 189 unika ID:n. Med `learnedCards` från `arcana.ts` tillkommer fem aktiva kort. Ett separat prov av `optionsFor(card, true)` vid första giltiga vägval med frö 12 gav totalt 1 165 alternativ. Det ger ingen garanti att varje enskilt alternativ kan visas under varje profil.
- Granskning av kod, 110 riktade befintliga tester och den fristående skissen utgör underlaget. Skissen kontrollerades i Chromium vid åtta bredder, inklusive 390 och 844 pixlar. Den använder fasta spelskärmar. Verklig animation, läsbarhet under spel och 60 fps på fysisk iPhone är öppna prov.
- När speländringar påbörjas körs `npm test`, `npx tsc --noEmit` och `npm run build` efter varje steg. Kör även `scripts/pacing.mjs` och `scripts/route-balance.mjs` vid ändrad strid, ekonomi eller belöning. Kontrollera de parade fröna och dödsorsakerna samt nya kontrollfrön.
- Efter godkänd integration görs versionshantering och publicering av spelet enligt överenskommen ordning. Kontrollera publicerad version, äldre sparfil, dubbel flik, mobil i båda lägena och återkomst efter kapitelbyte. Skicka ingen spelversion för en ren planändring.

De 25 idéerna på bladet **Senare kort** hör till E1–E5 när kärnan är verifierad. Särskilj idéer, godkända byggen och dokumenterad kvalitet i varje nästa rapport.
