# Report finale FINPcoach

## Funzionalità

- Hub Vasca con avvio libero, esercizio rapido filtrato sui presenti e caricamento della seduta odierna; la corsia non viene riassegnata automaticamente tra gli esercizi.
- Regia con stabilità delle corsie, priorità logistica laterale e suggerimento di cambio subordinato alla conferma dell'allenatore.
- Piano con assistenza offline contestuale e Schede Vasca con parser della seduta, blocchi strutturati/liberi e salvataggio nel formato dati esistente.
- Il comando «Salva e apri cronometro» porta alla tab Vasca e apre la vista cronometro dopo il montaggio; coperto da test.
- Nessuna modifica a `src/domain/`, ai formati persistiti o al backup JSON.

## Verifiche

- `npm run build`: OK; `npm run build:android`: OK; TypeScript incluso nella build.
- `npx tsc --noEmit`: OK.
- `npm run lint`: OK, zero errori e zero warning.
- `npm test`: 56 file e 698 test superati.
- `npm run qa:confinamento`, `npm run check:assets` e `git diff --check`: OK.
- Browser: 360×800, 412×915, 800×360 e 1024×768, temi chiaro/scuro. Stress test sintetico 4 corsie × 8 atleti: 32 atleti visibili senza scroll nel Cronometro; focus singola corsia verificato, nessun errore browser osservato.

## Android e sicurezza

- `.\gradlew.bat :app:assembleDebug`: BUILD SUCCESSFUL. APK: `app/build/outputs/apk/debug/app-debug.apk`.
- Nessun comando ADB eseguito. Gli asset Android sono stati ricostruiti con `npm run build:android`; il controllo asset non ha trovato segreti.
- Rimosso `.env.example` per rispettare il vincolo di non versionare file `.env*`; nessuna chiave Firebase è stata aggiunta.
- Gradle segnala due opzioni Android sperimentale/deprecata già presenti nella configurazione, senza bloccare la build.
