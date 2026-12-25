# Zero Point Recalled · De dolda vägarna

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
