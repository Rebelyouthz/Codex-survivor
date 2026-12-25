# Zero Point Recalled · De dolda vägarna

Utgåva 2 av utvecklingsplanen bygger på spelet vid `a8d318d`. Den beskriver nästa arbete. Den körbara versionen och spelarnas sparfiler lämnas orörda.

- [Planen för mobil och dator](Zero-Point-Plan-v2.html) är en fristående HTML-fil. Hämta filen och öppna i en webbläsare. Avsnitten med berättelsens slut och gåtornas lösningar är stängda från början.
- [Hela planen i PDF](Zero-Point-Plan-v2.pdf) har 46 sidor. Nyheterna börjar på sidan 27. Sidorna 20–25 och 29–31 avslöjar handling och hemligheter.
- [Arbetsplan och balans i Excel](Zero-Point-Arbetsplan-v2.xlsx) har 12 blad. Börja med de gula cellerna i **Balans** och **Valvens tid**. **Etapper** innehåller 37 äldre och 21 nya arbetspaket. **Kortmatris** föreslår fem justeringar för vart och ett av 107 befintliga val, 21 tidigare kortförslag och fem valvkort.

## Kontrollera jämförelsevärdena

Kör i projektets rot med Node 24 och projektets beroenden installerade.

```sh
node --experimental-strip-types scripts/sidepaths.mjs > sidepaths.local
diff -u docs/plan/reference.json sidepaths.local
```

[Beräkningsskriptet](../../scripts/sidepaths.mjs) mäter den befintliga magasinrotationen i CombatSim. Det läser vapenvärden, fiendehälsa, hot och rangkurva från koden. Det sparar aldrig en profil. Beräknade skadevärden är nominella. Verklig skadeutdelning varierar bland annat med spridning, utrustning och rörelse.

De föreslagna ändringarna av SMG, blixt och meteor körs i separata räkneexempel. Fältförsöken använder 10 000 uppställningar per attack med slumpfrö 190483. Varje jämförelse återanvänder exakt samma mål för alla alternativ. Sidoblixtarnas modell omfattar endast nya mål i räckvidd efter grundkedjan. Meteormodellen mäter ett enda nedslag utan brännskada eller upprepningar.

Leder och valv har antagna värden för effektiv skada och överlevnad. Byt ut dem mot mätningar när det finns spelbara rum. Ändringar i arbetsboken påverkar bara beräkningarna där. Vid ändrade spelregler ska värden, jämförelse och text stämmas av igen.
