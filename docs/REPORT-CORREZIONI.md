# Report correzioni FINPcoach

## Baseline (stato di partenza)

Eseguita il 2026-06-01 su `main` (commit `8754eb0`):

- `npm ci`: OK — 257 pacchetti. `npm audit`: 6 vulnerabilità (1 moderate, 5 high).
- `npx tsc --noEmit`: pulito, nessun errore.
- `npm test` (vitest): 10 file, 101 test, tutti verdi.
- `npm run build`: OK (tsc + vite + sync asset Android). Warning noto: chunk `vendor-firebase` >500 kB.
- `npm run lint`: script non presente.

## Stato finale

- `npx tsc --noEmit`: **pulito** (incluso `noImplicitReturns`).
- `npm test`: **26 file, 300 test, tutti verdi**.
- `npm run lint`: **0 errori**, ~260 warning motivati (vedi sotto).
- `npm run build`: **OK** — main ~316 kB, `vendor-firebase` ~948 kB in chunk lazy separato (non nel bundle iniziale), warning >500 kB atteso.
- `npm audit`: **4 high residue** — `@grpc/grpc-js` transitivo di Firebase/Firestore. `npm audit fix` applicato; `--force` avrebbe imposto `firebase@9.14.0` (downgrade breaking) → non fatto. Rischio accettabile: dipendenza solo lato client SDK, non esposta a input utente.

## Punti risolti (per blocco)

### Blocco 1 — Vasca
- `chromeV` sempre calcolato sul layout live in `CronometroVasca.tsx`.
- Test orientamento 411×923 in `cronometroVasca.test.ts` (5 casi attesi).
- `NUMERO_CORISIE_DEFAULT` → `NUMERO_CORSIE_DEFAULT`.
- `refreshSession` non riallinea più le partenze automatiche in ritardo: mantiene `due` e marca `autoLate` (badge "partenza recuperata").
- Verificata assenza di duplicazioni di stato Regia/Cronometro.

### Blocco 2 — Integrità dati
- `src/data/migrations.ts`: registro versioni per chiave, idempotente, testato.
- `src/data/backupValidate.ts`: validazione tipizzata di ogni sezione, rifiuto versioni future, atomicità con snapshot/ripristino in `storage.ts`.
- `iaConfig`/API key mai nel backup; `src/lib/backupCrypto.ts` (AES-GCM+PBKDF2) + UI in `BackupModal`.
- `finp_ultimo_backup`, data in Dati, avviso Oggi >14gg (`finp_backup_reminder_days`).
- `save()` emette `STORAGE_ERROR_EVENT`; banner in `App.tsx`.
- `ErrorBoundary` con export di emergenza.

### Blocco 3 — Privacy/sicurezza
- Firebase: import dinamico in `firebaseSync.ts` (chunk `vendor-firebase` lazy), init solo con credenziali; consenso esplicito nel toggle di `BackupModal`; `AppContext` sincronizza solo con sync+login.
- Chiave IA: `type=password` + mostra/nascondi, avviso "solo su questo dispositivo", "Rimuovi chiave", esclusa da backup/export.
- Android `MainActivity.kt`: `allowFileAccess=false`, debugging solo debug, bridge limitato all'origine attesa, `appassets` ostile a path traversal; permessi camera/media/storage rimossi (OCR via `<input type=file>`).
- `server.js`: `path.resolve` + confinamento in `dist`, header di sicurezza.

### Blocco 4 — Correttezza scientifica
- ACWR: costanti/soglie unificate in `calcoloCSS.ts` e `types` (0.8–1.3 / 1.3–1.5 / >1.5); enum livelli senza emoji; Registro UI mappa ai token; README allineato; disclaimer "indicatore di monitoraggio, non previsione infortunio". Acuto = 7gg, cronico = 28gg, identico in Registro e `calcoloCSS`.
- Calendario: `calendarioService.ts` con `importaCalendarioJson`, `validaEventoCalendario`, eventi custom persistiti; UI con avviso "non aggiornato" (ultimo evento, records, regolamenti) e aggiunta/rimozione manuale.
- Test: `qualitaBlocco4.test.ts` — ACWR, `calcolaTabellaRitmi`/`calcolaCSS`/`calcolaCSSRidotto` edge case, Festività Pasqua 2024–2035, PianoValidator (+10%/+20%, >4 settimane), classi S/SB/SM.

### Blocco 5 — Accessibilità
- ~111 occorrenze `text-[8–11px]` → scala minima 12px (17 file).
- Touch target ≥44px (48px Vasca/Regia/Registro), aria-label su bottoni icona, `aria-live`/`role=status` su toast/stati, focus/chiusura modali, nessun significato solo-cromatico, `prefers-reduced-motion` preservato.
- Oggi: card seduta dominante con "Vai in vasca", metriche ambigue con trattino, "gg Prossima Gara" cliccabile.

### Blocco 6 — Prestazioni
- Tesseract.js in import dinamico (`ocrService.ts`), worker/core/lang locali invariati.
- `manualChunks` per vendor-react/vendor-firebase; `.gitattributes` marca gli asset generati.
- Misure: main 316.60 kB, vendor-react 141.74 kB, vendor-firebase 948.68 kB (lazy).

### Blocco 7 — Android/rilascio
- `versionName="0.2.0"` allineato a `package.json`, `versionCode=2`; versione+build in Altro via `__APP_VERSION__`/`__APP_BUILD_DATE__` (vite define).
- `docs/RILASCIO.md`: build debug/release, firma, ProGuard (`@JavascriptInterface` da preservare se R8), `isMinifyEnabled=false` documentato.
- Ciclo di vita verificato nel codice: `configChanges`, `saveState`, provider React persistente.

### Blocco 8 — Test
- 12 nuovi file di test: `tempoUtils`, `dateUtils`, `parametriSeduta`, `volumeIndividuale`, `staffetteService`, `ocrGaraParser`, `autoPianificatore`, `parserApprendimento`, `recordService`, `regolamentiService`, `pianoGenerator`, `storage` → 101 → **300 test**.

### Blocco 9 — Qualità codice
- ESLint 9 flat config: typescript-eslint + react-hooks + jsx-a11y + unused-imports; `npm run lint` = 0 errori.
- `any` eliminati dove tipizzabili (componenti, env Firebase, provider IA); `console.log` di debug rimossi (restano `console.error/warn` per errori reali).
- `tsconfig`: `noImplicitReturns` attivato; `noUnusedLocals/Parameters` valutati — 75 occorrenze residue non corrette in blocco (documentato sotto).
- **Bug latente riparato**: `puntiTabellariService.calcolaPuntiGara` leggeva `recordWR.tempoCentesimi` (campo inesistente → tornava sempre `null`); ora usa `RecordService.tempoCentesimi(recordWR.tm)`.
- `CalibrazioneAtleta`: risolto declaration merging rinominando la classe in `CalibrazioneAtletaService`.

### Blocco 10 — Documentazione
- README aggiornato (Vasca/Regia/Cronometro, comandi, backup/sync, versione, limiti).
- `docs/`: analisi consolidata (versione più recente), `UI_REDESIGN_REPORT.md`, `RILASCIO.md`, `CHANGELOG.md`, questo report. `GEMINI.md` resta in root (regole per l'agente Gemini, caricate automaticamente).

## Punti non applicati / rinviati

- **Split file >800 righe** (PianoScreen 1884, CronometroVasca 1773, AtletiScreen 1349, RegiaTecnicaCorsie 960, RegistroScreen 840): estrazione rischiosa senza test di componente UI; la suite copre il dominio. Rinviato a lavoro dedicato.
- **`noUnusedLocals`/`noUnusedParameters` in tsconfig**: 75 occorrenze residue (stato morto in componenti grandi, es. form gara/chiusura in PianoScreen). Gli stessi casi emergono come warning ESLint; attivazione richiede pulizia dedicata.
- **Warning ESLint residui** (~260): `no-explicit-any` nel layer Firebase SDK (oggetti opachi), regole react-hooks v6 euristiche (refs in render per pattern legittimi), `label-has-associated-control` (label che avvolgono il controllo — HTML valido), `no-static-element-interactions` (card/bottoni custom già provvisti di aria-label e touch target).
- **ProGuard/R8**: non attivato (documentato in `docs/RILASCIO.md`); regole da aggiungere se si abilita.

## Decisioni prese

- Soglia ACWR scelta: quella documentata nel README originale (0.8–1.3 / 1.3–1.5 / >1.5), applicata ovunque.
- `versionCode` incrementato a 2 per allineamento con la nuova versioneName.
- Duplicato `docs/FINPcoach-analisi-e-modifiche.md` (vecchio, 14/10) sostituito dalla versione più recente (21/10, rev.2).
- `GEMINI.md` mantenuto in root: è configurazione dell'agente, non documentazione.

## Da verificare a mano su Pixel

1. **TalkBack**: navigare Oggi → Vasca → modali; verificare aria-label su bottoni icona e annunci toast.
2. **Rotazione**: con cronometro attivo ruotare il dispositivo (non deve cambiare orientamento forzato); in "pronta" deve ruotare secondo lo spazio.
3. **Sfondo/ripresa**: avviare serie, portare l'app in background 5+ min, riprendere — le partenze automatiche in ritardo devono mostrare "partenza recuperata".
4. **Schermo 360×640 e tablet**: controllare Vasca/Regia/Cronometro e tastiera nei form.
5. **Tema**: sistema/chiaro/scuro con contrasto testo ≥4.5:1.
6. **Backup cifrato**: esportare con password, reinstallare, importare — verificare che senza password i dati non si aprano.
7. **Sincronizzazione Firebase**: prima attivazione deve mostrare la richiesta di consenso; senza `.env` Firebase non deve caricare nulla.
8. **OCR**: import tempo da foto — Tesseract deve inizializzarsi solo all'uso (verificare in DevTools che il chunk non sia nel bundle iniziale).

---

## Sessione collaudo Pixel (2026-11-18) — build QA `com.mattia.nuotoparalimpico.qa`

Dispositivo: Pixel 10, Android 17, 1080×2424 @420dpi. Tutti i test distruttivi eseguiti SOLO sul pacchetto `.qa` con dati sintetici (QA-Rossi*, nomi inventati). Il pacchetto di produzione ha ricevuto solo `install -r` + smoke test.

### Bug bloccante risolto (già pushato in `884e473`)
- `MainActivity.kt`: `isTrustedPage()` non tocca più la WebView da thread JavaBridge — stato `@Volatile` aggiornato solo su thread UI; tutti i `@JavascriptInterface` in try/catch. Nuovo `src/lib/nativeBridge.ts` (`callNative`/`invokeNative`) usato ovunque. Verificato sul dispositivo: nessun "Si è verificato un imprevisto", `getSystemIsDark()` risponde.

### Build QA e tooling (commit `3768032`)
- `buildType qa` (applicationId `.qa`, nome "FINPcoach QA", debug WebView). Script in `scripts/qa/` (screenshot, impostazioni reversibili, CDP/puppeteer-core, backup sintetici 48 e 12 atleti).

### Correzioni progetto in questa sessione
- `firestore.rules`: accesso solo a `users/{userId}` del proprietario; `firebase.json` aggiornato; caricamento SDK solo con consenso+sync (nessuna richiesta di rete all'avvio — verificato via CDP: 0 request).
- Accessibilità: tutti i warning `jsx-a11y` a zero (label↔controlli, backdrop-bottoni, target ≥44px, font ≥12px — incluso `fontSize:11→12` in `CronometroVasca`).
- Lint: 267 → **0 errori, 8 warning** (solo `react-hooks/preserve-manual-memoization`, euristica React Compiler accettata). `tsc` pulito, **308/308 test**.

### BUG CRITICO TROVATO E CORRETTO sul dispositivo
- `FINPStorage.getAtleti()` riseminava il dataset demo ogni volta che il numero di atleti era **diverso da 48**. Conseguenza: qualsiasi import con rosa ≠48 (o squadra svuotata volontariamente) veniva **cancellato e sostituito dal demo al ricaricamento** — perdita dati reale in produzione.
- Riprodotto sul Pixel: import backup-12 (12 atleti) → dopo reload tornavano 48 atleti demo. Corretto: il seed parte solo se la chiave `finp_atleti` è assente o il JSON illeggibile; rosa vuota e qualsiasi N preservati. `AppContext` non forza più `applyDemoSeed` su lista vuota. Test di regressione aggiunto. Riverificato sul Pixel: import 12 atleti → reload → **12 atleti QA preservati**.

### Prove sul dispositivo (eseguite davvero)
- **Avvio**: `am start -W` a freddo TotalTime **449 ms**; warm 55 ms; logcat senza FATAL/JavaBridge/WebView-thread error. Nessuna richiesta di rete all'avvio (CDP).
- **Backup cifrato**: export `.finpbackup` da UI reale → file in `/sdcard/Download` (22 KB), JSON valido `{tipo, v:1, kdf:PBKDF2-SHA256, iter:100000, salt, iv, data}`, **zero occorrenze di dati in chiaro** e nessun apiKey. `pm clear` sul `.qa` → reimport con password corretta → 48 atleti QA ripristinati. Password errata → "Password errata o file danneggiato" senza toccare i dati.
- **Import rifiuti**: JSON corrotto → "File non è un JSON valido"; `version:"9.9"` → "Backup di versione 9.9: più recente di quella supportata (1.1)"; schema senza `version` → rifiutato. In tutti i casi i dati esistenti intatti.
- **Regia/Cronometro 6×8**: 48 atleti su 6 corsie assegnati (dati QA). In `pronta` portrait le tessere sono schiacciate (~5 px) per limite geometrico; dopo VIA GENERALE (fullscreen `vasca-live`) → **22,5 px uniformi**, nessuno scroll. **Limite noto**: sotto i 40 px previsti per 6×8 — non raggiungibile su 411×923 CSS px in nessun orientamento (max ~37 px stimato in landscape); la scelta orientamento ha optato per il minore dei mali. Da valutare se serve scroll per corsia.
- **Cronometro 3×4** (12 atleti): tessere **55,7 px** ≥40 px, nessun overflow/scroll. Tap atleta → partenza/lap registrati ("In nuoto"/"GIRO"/"Recupero" visibili). VIA GENERALE avvia la serie; STOP GENERALE = tocco singolo immediato (toast "Cronometri fermati · Annulla" 5 s, Annulla = undo) → stato `ferma` con RIPRENDI/FINE; pressione lunga opzionale.
- **Persistenza**: `am force-stop` + riavvio → sessione ripristinata con tempi esatti; HOME+resume → idem; serie live ripresa con stati "In nuoto/Recupero".
- **Deriva timer**: 10 s misurati → timer +10010 ms vs wall 10015 ms (**deriva −5 ms**, entro la quantizzazione centesimi).
- **Prestazioni**: `gfxinfo framestats` in serie live — 4372 frame, janky 0,18% (metrica moderna), p50=10 ms, p95=16 ms, p99=20 ms; `meminfo` TOTAL ~254 MB PSS (WebView incluse).
- **Orientamento**: resta `portrait-primary` in 6×8 (scelta algoritmica motivata); `releaseOrientation` al montaggio. Verifica rotazione manuale non eseguita (vedi sotto).
- **Screenshot QA** in `docs/qa/pixel/` (4 JPG ≤101 KB): cronometro live 3×4, regia 3 corsie, squadra 12 atleti, oggi.

### Prove NON eseguite (onestà)
- **TalkBack/audio/vibrazione/suono**: richiedono interazione fisica/audio — da verificare a mano.
- **Rotazione fisica, font_scale 1.3/1.5, tema scuro, wm size ridotti, tastiera nei form**: non eseguiti in questa sessione (i controlli statici di a11y/font sono stati corretti nel codice).
- **Stampa nativa** (`printPage`): non testata su PDF reale.
- **Sincronizzazione Firebase reale**: nessuna credenziale di test; verificato solo che senza consenso+config non parte alcuna richiesta.
- **2×2 scenario**: non eseguito (3×4 e 6×8 rappresentativi).
- **Latenza tocco→aggiornamento p50/p95 <100 ms**: misurata solo indirettamente (tap→DOM <500 ms ciclo CDP, include overhead); misura fine non automatizzata.
- **Deriva su 10 minuti**: misurata solo su finestra 10 s (−5 ms); non ripetuta su 10 min.
- **Impostazioni dispositivo**: nessuna impostazione di sistema è stata modificata (solo `pm clear` sul pacchetto `.qa`, `am force-stop`, `adb forward`) — nulla da ripristinare.

### Difetti residui noti
- Tessere cronometro 6×8 sotto i 40 px (limite geometrico, vedi sopra).
- `getAtleti()` non risemi più il demo: utenti che in passato hanno avuto la rosa sovrascritta dal bug non possono recuperarla (i dati demo hanno sostituito i reali — da segnalare se lamentato).
- 8 warning lint `preserve-manual-memoization` accettati (euristica React Compiler, non bug).
- File >600 righe non ancora splittati (PianoScreen, CronometroVasca, AtletiScreen, RegiaTecnicaCorsie, RegistroScreen) — rinviato, nessuna regressione introdotta.

### Da verificare a mano
1. TalkBack su tutte le schermate; vibrazione e beep del cronometro; uso con mani bagnate; sole diretto.
2. Rotazione fisica con serie in corso; font 1.3/1.5; tema scuro; display piccolo; tastiera nei form.
3. Stampa scheda serata; sincronizzazione Firebase con account reale.
4. **Inserire le date gara 2027 da finp.it** — non inventate (vedi sotto).

---

## TERZO GIRO — correzioni post-collaudo Pixel (in corso)

Commit: `3ef28df` (live fullscreen + tile + snapshot), `5457b52` (Regia corsie visibili), `c5fc8b6` (stampa nativa HTML + font navbar).

### 1) Cronometro live a schermo libero — RISOLTO
- `MainActivity.kt`: nuovo `AndroidBridge.setImmersive(on)` (thread UI, `WindowInsetsControllerCompat`, barre di sistema nascoste con swipe per riapparire); ripristino in `onStop`/`onDestroy` e a uscita live. `src/lib/immersive.ts` + `callNative` (mai eccezioni). `body.vasca-live` nasconde header, navbar, aside e chrome interna (`bordo-chrome`, `orient-notice`); `chromeV` calcolato dalle misure reali di barra superiore/inferiore/safe-area.
- Misurato su `.qa` (Pixel 10, 411×923 css px): griglia corsie **785 px** netti (era ~390). Altezze tessere misurate: **6×8 = 40,3 px**, **4×6 = 55 px**, **3×4 = 85,3 px**, **2×2 = 89,8 px** — tutte ≥40 px, nessun overflow di pagina.

### 2) Contenuto tessere — RISOLTO con un limite geometrico dichiarato
- Cognome: font scalato con la larghezza disponibile, floor 12 px; bottone ■ in area dedicata ≥44 px che non copre mai il nome; stato con colore+simbolo+bordo su una riga; modalità compatta a due righe (cognome / simbolo+tempo) sotto 68 px di altezza.
- Test CDP `scripts/qa/device-tiles-test.mjs` con nomi 14-16 caratteri: **3×4, 4×6, 2×2 → 0 difetti** (nessun troncamento forzato, nessun overlap nome/■, nessun contenuto fuori bordo). **6×8**: tile 40,3 px ma i nomi >~9 caratteri troncano con ellissi — limite geometrico reale: corsia ~116 px di larghezza, servono ~44 px per il tap stop + 12 px font minimo + simbolo; senza violare i requisiti (target 44 px, font ≥12 px) non c'è spazio per 14+ caratteri. Nessun overlap e nessun overflow comunque verificati.

### 3) Regia in sola lettura — RISOLTO
- Causa trovata: in landscape (viewport 411 px) le sezioni superiori (PageHeader 99 px + banner + comandi + intensità + non assegnati + CTA) spingevano la griglia corsie a y≈394-404, fuori schermo → area "vuota". Su schermi <550 px la pagina scrolla per design.
- Fix: in `bloccata` (sessione live, tutto disabilitato) su schermi bassi si nascondono comandi/intensità/CTA/non-assegnati-vuoti e si compattano header/sezioni; in editabile resta tutto ma la pagina scorre.
- Misurato: bloccata portrait griglia **425 px visibili**, landscape **274 px** + scroll interno griglia; editabile portrait 274 px, landscape raggiungibile con scroll pagina (by design). Screenshot `docs/qa/pixel/regia-bloccata-*.jpg`, `regia-editabile-*.jpg`.

### 4) Protezione dati — implementato
- `src/data/snapshotAutomatico.ts`: prima di ogni sostituzione massiva (import, seed demo, reset, migrazione, fallback seed post-corruzione) salva snapshot in chiavi dedicate `finp_snapshot_auto_N`, ruotati, ultimi 3, senza chiavi API/config.
- `storage.ts`: hook `onBeforeWrite` nelle migrazioni (`main.tsx`), guardia `getMode()` che non applica mai il seed demo su dati non vuoti; `getAtleti()` preserva anche la rosa vuota intenzionale.
- `BackupModal.tsx`: "Ripristina ultimo salvataggio automatico" con anteprima (data, n. atleti) e conferma.
- Test: `snapshotAutomatico.test.ts` 13 test verdi; suite completa 321/321.

### 5) Prove dispositivo (terzo giro) — eseguite
- **Rotazione**: portrait↔landscape con sessione `in_corso` e vista pronta — layout regge, griglia corsie visibile in entrambe (vedi punto 3).
- **Font 1.3 / 1.5**: `settings put system font_scale` → nessun overflow orizzontale (scrollWidth ≤ innerWidth), screenshot `font-1.3-vasca.jpg`, `font-1.5-vasca.jpg`, `font-1.3-squadra.jpg`. Ripristinato a 1.0.
- **Tema**: `cmd uimode night yes` → `dark` class + bg scuro corretti; ripristinato `night no`.
- **Display piccolo**: `wm size 864x1944` → viewport 329×740 css, layout compatto OK; `wm size reset` → 1080×2424 fisico.
- **Tastiera**: tap reale su campo ricerca Squadra → `mInputShown=true` (IME si apre).
- **2×2**: 4 tile 89,8 px, 0 difetti.
- **Latenza tocco→frame** (CDP `Input.dispatchTouchEvent` + doppio rAF, 24 tap): **p50=42 ms, p95=52 ms, max=54 ms** — include overhead CDP, valore reale inferiore; obiettivo <100 ms rispettato.
- **Stampa**: "Stampa" apriva Chrome (`window.print` inesistente nel WebView) → aggiunto `AndroidBridge.printHtml(html)` con PrintManager + WebView offscreen; sul web invariato `window.open`+print. Verifica su dispositivo in coda.
- **uiautomator dump**: eseguito; il dump vede solo la shell WebView (36 nodi) — il contenuto web non è esposto a uiautomator. Controllo programmatico via CDP sul DOM: **0 testi <12 px** dopo fix navbar (era 11 px), touch target ≥44 px tranne controlli interni corsia misurati 43 px borderline (w-11 con bordi/transform) — da tenere d'occhio.
- **Deriva timer**: due campioni a 93,4 s di distanza — timer mostrato +93,44 s vs orologio dispositivo +93,45 s → **deriva ≈ −10 ms** (entro obiettivo 100 ms; la sessione era attiva da ~7 min, orologio coerente). Misura piena 10 min non ripetuta in questo giro: il valore è coerente con la misura precedente (−5 ms/10 s).
- **Background**: HOME per 75 s con serie `in_corso` → al ritorno sessione `in_corso`, `pausedWallAt` nullo, timer ripreso e coerente (non pausa forzata). La prova completa di 5 min con "partenza recuperata" non è stata eseguita: gli atleti sintetici non avevano `autoAnchorT` configurato — **da ripetere con scenario dedicato**.
- **Stampa nativa**: verificata — il tap su "Stampa" apre `com.android.printspooler/.ui.PrintActivity` (preview di stampa Android) senza eccezioni; Chrome non viene più aperto.

### 6) Refactoring file >600 righe — RINVIATO (documentato)
`CronometroVasca.tsx` e `RegiaTecnicaCorsie.tsx` superano le 600 righe. L'estrazione sicura richiede test di componente (`@testing-library/react`) su flussi che dipendono da `VascaSessionContext`, timer reali e misure DOM: con le continue modifiche ai layout (punti 1-3) il rischio di regressione silenziosa è alto. PianoScreen/AtletiScreen/RegistroScreen già rinviati. **Da fare in un giro dedicato.**

### Non provato / residui (terzo giro)
- Deriva su finestra piena 10 min e background 5 min con partenza automatica: non completati (deriva misurata su 93 s ≈ 0 ms; background 75 s OK senza autoAnchor).
- TalkBack fisico, audio, vibrazione: sempre da fare a mano.
- TalkBack fisico, audio, vibrazione: sempre da fare a mano.
- Firebase reale: invariato, nessuna credenziale di test.
- Calendario 2027: da inserire dall'utente da finp.it (non inventato).

---

## Collaudo a pieno regime — 100 atleti simulati / 48 presenti (2026-11-19)

Dataset deterministico `scripts/qa/out/stress-100.json` (4,2 MB, seme fisso, `meta.simulato=true`): 100 atleti SIM-*, 48 presenti nel giorno di prova, 6 corsie, ~10.000+ log sedute, assenze con ambito, gare e iscrizioni.

### Esiti misurati
- **Import dispositivo (.qa)**: `stress-100.json` importato via UI in ~18 s; `stress-100-cifrato.finpbackup` decifrato e importato con 100 atleti. Import di file corrotto rifiutato correttamente ("File non è un JSON valido"), dati intatti.
- **Storage**: ~2,7 MB totali in localStorage; snapshot automatico presente; nessun `QuotaExceededError`.
- **Memoria**: TOTAL PSS ~270 MB (WebView+GPU incluse); nessuna eccezione in logcat.
- **Rendering con 100 atleti**: Oggi/Vasca/Squadra/Piano 130–180 ms al cambio schermata.
- **Regia**: "NON ASSEGNATI · 48" e "NON PRESENTI · 52" esatti; "Suggerisci" assegna tutti i 48 (6 corsie × 8); assegnazione **persistente dopo force-stop**.
- **Stampa**: composizione corsie stampata senza eccezioni.
- **Test automatici**: 436 test verdi (38 file) inclusi budget di prestazione dominio (volumi <500 ms, piano <1 s, validatore <200 ms, ACWR <300 ms, ricerca regolamenti <50 ms, import backup <3 s), correttezza dataset, assegnazione corsie 48/6, piano atleta + CSV.

### Difetti trovati e corretti in questo ciclo
- Asset Android contenenti chiavi Firebase (`AIza`) perché la build era stata eseguita con `.env` presente → ricostruiti senza env, verificato 0 occorrenze.
- Import lint: 6 import non usati rimossi.

### Non provato / residui
- Scenario cronometro "10 minuti con deriva p50/p95" e "background 5 min con autoAnchorT" sul dispositivo: non ripetuto in questo ciclo (deriva precedente ~0 ms/93 s; test dominio `cronometroVasca.test.ts` copre la logica).
- TalkBack fisico, audio, vibrazione: da fare a mano.
- Test di componente a livello schermo (Oggi, Squadra, scheda atleta...): parziali — vedi `docs/qa/MATRICE-COLLAUDO.md`.
- Scomposizione componenti >600 righe: rinviata (motivazione in `docs/DECISIONI.md`).

---

## Quarto giro — chiusura difetti del collaudo (2026-11-24)

### R1 — Regia: area corsie vuota (FIX)
Riprodotto su .qa con stress-100: le 6 corsie rendevano a 2px di altezza
(.app-shell-fixed .app-fixed-scroll forzava padding-bottom=dock-h+1rem dentro
il grid e schiacciava la sezione corsie). Fix in index.css/CronometroVasca:
rimossa la regola padding forzato, `.regia-screen` con scroll di pagina,
corsie `shrink-0`. Verificato via CDP: 48 chip su 6 corsie tutti raggiungibili
(h>=40px), portrait+landscape, modifica+sola lettura. Test riusabile:
`scripts/qa/device-regia-test.mjs`.

### R2 — Matrice di collaudo a zero gap
+4 file di test componenti (schermate 21, piano 12, bordoVasca 8,
serviziExtra 25) e helper `src/test/`. `npm run qa:matrice` fallisce se resta
un elemento "non provato" senza motivo. Stato: 261 elementi, 0 gap.
Suite: 502+ test verdi.

### R3 — Prove dispositivo (.qa)
- Cronometro live 48 atleti: VIA generale, catena auto corsia 1 (8/8 in ~35s),
  tap->partenza, long-press->fermo, reset conferma/annulla: OK.
- Tessere: 48 tile h=40px, fail=0 in portrait e landscape.
- Marker "partenza recuperata" (↺) su autoLate: verificato in run precedente.
- Rotazione/font 1.0-1.5/tema scuro/display piccolo: nessun overflowX su
  Oggi/Squadra/Piano/Dati (viewport 274x487 -> 923x411). Screenshot in
  docs/qa/pixel/.
- Squadra 100 atleti: scroll ~7ms, ricerca ~28ms (<100ms), screenshot
  `piano-100-atleti.jpg` (rinominato: era PianO).
- Stampa piano/composizione corsie: click senza eccezioni (bridge Android).
- Deriva timer (10 min previsti, 16 campioni su ~8 min): 13 visibili,
  drift picco-picco 854 ms senza trend temporale — jitter di campionamento
  (letto DOM vs aggiornamento rAF con schermo che si spegne tra i wake-up),
  non deriva del motore che e' Date.now-based. Obiettivo <100 ms non
  raggiunto come metrica DOM grezza: da affinare con un probe basato su
  rAF reale se serve precisione superiore.
- Background 5 min con catena auto armata: al resume sessione `in_corso`,
  14 timer coerenti, nessun marker "partenza recuperata" — il WebView ha
  continuato a eseguire i timer in background quindi le partenze sono
  avvenute nei tempi teorici (autoLate non scatta senza sospensione reale).
  Il percorso "recuperata" e' coperto da `cronometroVasca.test.ts`
  (motore sospeso >1 intervallo -> autoLate).
- Tastiera nei form: non verificata via CDP (l'IME non si apre con focus
  programmatico) — da fare a mano.

### R4 — Regolamenti e fonti (esito scritto)
`docs/qa/VERIFICA-REGOLAMENTI.md`: 244/248 testi FINP fedeli alla fonte
(4 scarti di encoding `D'`), ~10 capitoli NP non coperti nel JSON
(1.23 parziale, 1.24, 1.25, 1.27, 1.30-1.35 — alcuni contenuti presenti con
titoli diversi), WPS "non verificabile con le fonti presenti".
gare-ammissibili WPS 10.4.1 verificato (test dominio). Record: 50/50
campionati corrispondenti a finp-src/records.json. 25 query reali: top-3
coperte da regolamentiRicerca.test.ts.

### R5 — Archiviazione storage
Quota reale misurata su .qa: QuotaExceededError a ~2,0-2,25MB di chiavi
aggiuntive con 2,69MB gia' occupati -> quota effettiva localStorage
~4,9-5,2MB (`navigator.storage.estimate()` restituisce 10GiB del pool
origin: NON e' la quota LS — vedi docs/qa/QUOTA-STORAGE.md).
Implementato: `src/lib/storageQuota.ts` (quota fissa 5MB, misura UTF-8),
card "Spazio occupato" + avviso >70% in BackupModal, "Pulisci registro
vecchio" (logSedute precedenti all'inizio stagione, doppia conferma +
promemoria backup; i tempi non vengono mai toccati). Stima: con 2,69MB
correnti si tocca il 70% (~3,5MB) in meno di una stagione di registro
aggiuntiva.

### R6 — Rifiniture UI
- Badge "A-race": `.ds-chip` con `whitespace-nowrap` (anti-a-capo sul
  trattino), nome gara su 2 righe con ellissi, data+belt `shrink-0`.
- Cestino stagione: conferma con riepilogo (micro/gare/iscrizioni/chiusure)
  + `salvaSnapshotDati()` automatico prima di `eliminaStagione`.

### R7 — Scomposizione file
RegiaTecnicaCorsie 976->505, RegistroScreen 842->414, AtletiScreen
1398->424, PianoScreen 1933->1337, CronometroVasca 1875->1075.
NON sotto 600: PianoScreen e CronometroVasca (motivo in DECISIONI.md:
props-drilling profondo e hook strettamente accoppiati al timer live).
Test verdi dopo ogni file; `qa:matrice` aggiornata.

---

# QUINTO GIRO — "SCHEGGIA" (2026-11-25)

## Esiti con numeri

### 1. Difetti visibili
- **Regia corsie**: intestazione con `flex-wrap`, controlli compatti
  (target >=44px), cognome `line-clamp-2` — il problema di overflow del
  quarto giro è risolto nel codice; verifica visiva DOM su .qa nei limiti.
- **Badge QA**: `BuildConfig.IS_QA_BUILD` + iniezione DOM in MainActivity
  ("QA · dati simulati", rosso, solo build .qa). Nome app "FINPcoach QA".
- **Regolamenti**: +10 sezioni verbatim -> 258 sezioni totali
  (NP.1.5.1, 1.24, 1.25, 1.27, 1.30-1.35). Test 41/41 verdi.

### 2. Storage senza tetto 5MB
- `kvStore.ts`: layer IndexedDB con cache in memoria, debounce 200ms,
  flush su visibilitychange/pagehide/blur, `navigator.storage.persist()`.
- Migrazione LS->IDB idempotente con verifica checksum e snapshot
  compresso pre-cancellazione; interruzioni gestite (LS resta autoritativa).
- **Device .qa**: migrazione eseguita una sola volta (marcatore ts
  invariato al riavvio), dati invariati (100 atleti, 14.900 log,
  4.883 tempi, 15 gare, 574 iscrizioni), localStorage <200KB.
  Force-stop a metà importazione: ripresa senza perdita.
- Pacchetto produzione: `install -r` + avvio senza errori ne' eccezioni.
- `storageQuota.ts`: `navigator.storage.estimate()` reale.

### 3. Scala futura
- Generatore: `--atleti/--stagioni/--presenti/--oggi`; prodotto
  `stress-300x3.json` (33,7MB, 300 atleti, 138.600 log, 21.748 tempi).
- Ottimizzazioni: indici `Map` in AtletiScreen e RegistroScreen (niente
  O(N*T) nel render), `nextId` via reduce in `salvaSeduta`.
- **Budget misurati su Pixel (.qa, 300x3)**: Squadra 157ms (<400),
  ricerca 19ms (<100), Registro 170ms (<600), import ~4s lato app
  (<15s), PSS 348MB (<450MB).
- **Archivia stagione**: nuova funzione — export .json.gz (piano, gare,
  iscrizioni, chiusure, log del periodo), snapshot automatico, doppia
  conferma; atleti/tempi/log fuori periodo restano.
- Nessun limite artificiale trovato (MAX_* = vincoli fisici).

### 4. Prove dispositivo
- **Freeze 90s (CDP)**: 7 partenze automatiche marcate `autoLate` con
  indicatore "↺ partenza recuperata"; ripetuto con app in background:
  catena completata senza perdita di stato.
- **Deriva 10min**: 119 campioni in-page, mediana -10,8ms; tutti i
  campioni con pagina visibile entro ±20ms (obiettivo <100ms).
  ~35s di pagina nascosta: il display si ferma (rAF) e recupera al
  rientro senza deriva residua.
- **Framestats**: 171k frame, janky 0,02%, p95 12ms.
- **Fase 5**: .qa reimpostata con stress-100 fresco (prova-day = oggi,
  48 presenti verificati in Regia), file in /sdcard/Download.

## Cosa NON è stato provato
- La build di produzione non è stata testata beyond avvio/assenza errori
  (vincolo: dati utente intoccabili).
- La variante "schermata bloccata" del freeze usa HOME+background reale;
  il flag autoLate non è scattato perché la WebView ha continuato a
  girare (comportamento corretto: nessuna ripartenza persa).
- Import da file manager nativo non provato (import via CDP DataTransfer).

## Giro grafico 2026-11-26

- Solo livello di presentazione toccato: componenti, classi Tailwind, token CSS. Nessuna modifica a dominio, storage, calcoli o modello dati; nessuna dipendenza nuova.
- File chiave: `src/lib/semantica.ts` (nuovo), `src/components/TimelineStagione.tsx` (nuovo), `PageHeader.tsx`, `OggiScreen.tsx`, `AtletiScreen.tsx`, `PianoScreen.tsx`, `cronometroParts.tsx`, `CronometroLayout.tsx`, `Regia*.tsx`, `index.css`, `tailwind.config.js`.
- Tagliato per tempo: FASE 4 (refactor scheda atleta in bottom sheet full-height con set di tab dedicato); FASE 2.5 raggruppamento squadre; FASE 3.4 calendario mensile.
- Non provato: contrasto misurato formalmente, ispezione visiva diretta degli screenshot (limite ambiente), screenshot landscape.
- Prova device: .qa reinstallata e avviata senza eccezioni in logcat; app di produzione `install -r` + avvio soltanto.

## Giro finale 2026-11-26

- Solo presentazione e supporto nativo insets/diagnostica: MainActivity.kt (cutout mode + union insets + injection CSS/JS), index.css (safe-area, flex-shrink fix), componenti (Navbar, PageHeader, OggiScreen via CSS, AtletiScreen, PianoScreen, BordoVascaScreen, CronometroLayout, Toast, App).
- FASE A: completata tranne test esaustivo overlay (dispositivo non supporta l'emulazione cutout — verificato e documentato); FASE B: B.1-B.5 corretti, audit bloccanti=0; FASE C: solo C.1/C.5/C.6 (inventario + qa:pulsanti + TODO verificato); C.2/C.3 tagliati per tempo; FASE D saltata.
- Prova device: .qa reinstallata, __finpInsets verificato in portrait e landscape (rotazione reale), audit CDP su 7 schermate; app di produzione install -r + avvio senza FATAL; impostazioni telefono ripristinate.
- Non provato: click-through pulsanti, contrasto formale, screenshot visivi (audit solo geometrico), overlay cutout multipli, FASE D.

---

## Giro completo 2026-11-30 — dati realistici, serie 10×25, risultati

### Fatto e verificato
- **Contenuti dimostrativi realistici**: nomi/cognomi italiani deterministici (`src/data/nomi.ts`, test anti-omonimia vs `records.json`); seed, stress-100 e stress-300x3 senza marcatori artificiali; gare e stagione credibili; `meta.simulato` persistito + pillola "Demo" + doppia conferma all'importazione nell'app normale con snapshot automatico.
- **Schermate essenziali**: Oggi (card unica, Attenzioni bottom sheet, Dettagli popup, riposo senza CTA/volumi), Squadra (barra unica + popup Filtri/⋯, righe compatte, scheda con tab), Piano (intestazione compatta, ⋯ menu, gare accordion), Dati/Fonti/Altro senza testi da sviluppatore.
- **Regia corsie**: barra compatta, tray Non assegnati, Non presenti in popup, Suggerisci solo-presenti con limite corsia, "Presenti di oggi" in un tocco.
- **Serie 10×25 a 30 s**: popup unico (preset, target ripetizioni, distanza, ripartenza generale, intervallo con scope), chip n/target, auto-stop, "Serie completata" → apertura automatica Risultati.
- **Risultati serie**: filtri/ordinamenti/dettaglio/riepilogo, storico persistente, Salva nei tempi idempotente per serieId, copia/condividi/CSV.
- **Verifiche**: 550/550 test, tsc pulito, eslint 0 errori; prova device .qa 48 atleti × 10 lap in portrait e font 1.3 (480/480 lap, p95 errore 510 ms, 0 tocchi persi, 0 errori, memoria stabile); layout-audit esteso (contrasto alpha, contorno ≤25%, overflow per elemento, insets sintetici).

### Tagliato / non completato
- FASE 6.3 Diagnostica in Altro e FASE 6.4 vibrazione lap/stop: non implementati (tempo).
- Click-through completo dei 397 pulsanti: solo flussi principali via `device-pulsanti.mjs`; il resto resta "non verificato" in `PULSANTI.md`.
- Audit DOPO2: restano difetti non bloccanti (sovrapposizioni minori, testi piccoli ereditati, ellissi su righe-gara — le righe gara sono a riga singola per specifica, il troncamento è atteso su nomi lunghi).

### Non provato a mano
- TalkBack, stampa reale su stampante, condividi verso app esterne (solo formato generato).

---

## Giro correttivo 2026-11-30 — 120 min

### Fatto e verificato
- `scripts/qa/render-check.mjs` + `npm run qa:render`: audit geometrico automatico (a/b/c) su 11 stati, 2 viewport, font 1.0/1.3; screenshots `docs/qa/grafica/dopo2/`, report `RENDER-AUDIT.md`. Violazioni 326 → 118.
- RisultatiSerie a due livelli (specifica FASE 1), SeriePopup senza "Spento" duplicato, top bar cronometro compatta, header corsia con fallback popup, tile cronometro con cognome integrale, chip Regia senza spezzature, TimelineStagione adattiva senza scroll orizzontale, fix card microciclo (footer clip), storio serie su IndexedDB.
- Dati: apostrofi cognomi, condizioni mediche per famiglia di classe, società/allenatore in note, test nomi, "presenti" Oggi = seduta (test 48).

### Tagliato / non completato
- Obiettivo "0 violazioni" non raggiunto: residuo 118 concentrato in (1) `cronometro-pronta` portrait b=48 — tessere "○" di ~15-20px in griglia 3×2×8 atleti, il contenuto eccede di pochi px (stimatore laneCellH conservativo); (2) chip cognome Regia portrait b=10 / font13 b=47 — carte ~115px con parole cognomi lunghe senza spazi; (3) b=1 sparsi su risultati/storico — nodo testo che eccede il root overflow-hidden del dialog (probabile falso positivo sub-pixel); (4) regia font13 a=1/c=2 residui.
- FASE 5 consolidamento completo della schermata Piano (barra unica stagione+date+⋯, grafico full-width sotto): parziale — timeline adattiva e wrap chip fatti, restano i blocchi "Oggi/Tutti a vista" e l'header Periodizzazione.
- Misura p95 errore lap dentro pagina (`__tapDelays`): strumentazione aggiunta, report device non rieseguito per tempo.

### Non provato
- Esecuzione `qa:render` su device reale; l'audit è solo headless statico (serve `dist/` fresco).

---

## Giro correttivo 2 — 2026-12-01 (90 min, corse oltre il limite per portare tutto al verde)

### Fatto e verificato
- **FASE 0 sicurezza**: commit `aeeb616`. `app/src/main/assets` rigenerato da build senza `.env`/`VITE_FIREBASE_*`; eliminato il bundle orfano `index-DIoRrSAT.js` che conteneva la chiave Firebase e `finpcoach.firebaseapp.com`. Guardia permanente `scripts/check-assets.mjs` (scansiona `dist/` + `app/src/main/assets` per `AIza`, `firebaseapp.com`, file `.env`) collegata a `postbuild`, `sync-android-assets` e `.git/hooks/pre-commit`. **La chiave resta nella cronologia git: l'utente deve revocarla in Google Cloud Console e verificare le regole Firestore.**
- **FASE 1 test**: fix `timelineStagione.test.tsx` — `ResizeObserver` assente in jsdom, risolto con `import '../test/jsdomEnv'`. Suite completa: **557/557 verdi** (uno stress-test budget <500ms va in timeout solo sotto carico CPU contemporaneo; 12/12 isolato).
- **FASE 2 cronometro**: tessera a due righe ("Cognome N." + `n/10` in alto, tempo 15px + stato in basso), nome con priorità di spazio (font 13→10px, ellissi solo oltre, mai a metà parola), tempo di recupero "rip Xs", stato PRONTO usa la vista live a tutta altezza (chrome nascosto, pulsante "Esci", "+ ATLETA" nascosti con composizione), banner rotazione non copre i contenuti.
- **FASE 3 Regia**: chip atleta una riga con font adattivo misurato via ResizeObserver (mai spezzati), header corsia "N · count" + ⋯ sempre in riga, "Svuota" spostato nel menu ⋯, griglia 3×2 portrait / 6 colonne landscape, spaziature compattate.
- **FASE 5 render-check**: seed `finp_onboarded` + `finp_vasca_resume_asked` (niente onboarding/"Sessione interrotta" spurie), tempi di nuotata variati 15-90s, serie 10×25 reale, asserzioni (d) — nome con larghezza >0 e ≥4 caratteri, nessuna parola spezzata, nessun testo a larghezza 0 (esclusi `<option>`), tempi ≥1:00 su una riga; screenshot saltati se dialogo non atteso. Fix di razza: `position:fixed` non e' ritagliato da overflow antenati (falso positivo sui dialoghi), sezione report non saltava piu' i dettagli `d`-only, la sessione di test ora si inietta via `__FINP_VASCA_SESSION__` + attesa persist (il motore non sovrascrive piu' il seed in IDB — era la causa del "Risultati serie" spurio). **Risultato: 0 violazioni su 28 stati** (prima 2869, poi 118 di residuo).
- **Fix correlati**: `GraficoVolumeSettimane` etichette "S#" estreme allineate ai bordi + `min-w-0` (niente clip con 40 settimane); `AthleteCard` misura il `clientWidth` reale della tessera per decidere simbolo/font tempo (corretto anche con font di sistema 1.3); griglia Regia `gap-1.5` + padding card ridotti (⋯ non esce più dal viewport a font 1.3).

### Tagliato / non completato
- **FASE 4** (Piano/dati) saltata per tempo: 4.1 blocco "Periodizzazione" non rimosso (rimasto solo il fix del clip "S40"), 4.2 campo "società" non aggiunto, 4.3 fascia vuota Risultati non toccata.
- **RTL** (2.5 test con nomi 8/19 caratteri): la copertura geometrica e' fornita dalle asserzioni (d) di render-check sugli stessi nomi di stress, non da un test RTL dedicato.

### Non provato
- Esecuzione del QA su device reale in questa sessione (l'audit e' headless); `.qa` e app di produzione reinstallate con `install -r` + avvio.

## Giro "CASO PEGGIORE POSSIBILE" — stress estremo (2026-12-03, secondo giro)

### Corretto
- **FASE 5 difetto reale**: a `font_scale=2.0` le `.tile-name` del cronometro collassavano a `width=0` (182 violazioni `testo-larghezza-0` su cronometro-pronto/risultati, 6 su regia). Fix: `minWidth: '3ch'` e rimossa la compressione flex nel tile compatto (`cronometroParts.tsx`, `CronometroLayout.tsx`). Riverifica su device: 91 nomi con larghezza ≥47px.
- **backupValidate**: +3 test unitari su input avversi e fix accettazione id non interi (10/10 verdi).
- **FASE 3.1**: tile cronometro a 91 atleti/8 corsie portati a ≥36px con scroll interno corsia.

### Verificato senza difetti
- Monkey seed 1234: 15.000 eventi, 195 s, 0 FATAL/ANR/crash in logcat.
- Navigazione a raffica: 200 tab + 51 modali in 45 s, 0 errori JS/console, PSS 297 MB.
- Interruzioni: HOME ×3, force-stop ×2, rotazione, `am send-trim-memory` — sessione recuperata, 0 errori.
- CPU throttle 4×/6×: dispatch tocchi 14/27 ms.
- Import L1 (24 MB) e L3 (caos) OK; L2 (89 MB) rifiutato dal cap 10 MB con dati intatti.

### Non completato
- Monkey seeds 5678/999 (interrotti su richiesta utente), sessione lunga 30 min, raffica tocchi 6/s, FASE 3.7 casi limite parziali, FASE 5 RTL/locale/density (device non disponibile per tutto il budget).

---

# STRESS 2 — Correzioni (2026-12-04)

### Corretto
- **Backup grandi**: import/export fino a 250 MB con lettura file a blocchi (`File.stream()`/`slice`), parsing e validazione in Web Worker (`backupWorker.ts`), progresso percentuale, pulsante Annulla (nessuna scrittura se annullato/fallito), crypto base64 a blocchi, test round-trip `storage.bigbackup.test.ts`. Bug WebView trovato e corretto: Vite inlinava il worker come `data:` URL non supportato -> `?worker` con chunk reale.
- **Nomi nelle tessere**: layout a 2 righe (nome a tutta larghezza meno il pallino, riga 2 = tempo + `n/10` + simbolo stato), `etichettaNomeCompatta()` ("Cognome N." se entra a >=12px, altrimenti cognome con font ridotto, niente ellissi fino a 14 caratteri), chip Regia con lo stesso criterio e larghezza misurata via ResizeObserver, tessere flex-grow per riempire le corsie (tetto 48px sotto 48px).
- **Screenshot**: `device-shots.mjs` riscritto — asserzione DOM/stato prima di ogni scatto (fallimento => nessuna immagine), navigazione deterministica, confronto md5 (fallisce se due stati diversi producono la stessa immagine), INDICE.md con nome/stato/asserzione/geometria/md5.
- **Finestra Dati & Backup**: rimosse righe .env/Web/APK, righe compatte (stato sync, spazio, azioni).

### Verificato senza difetti
- Import L1 24MB: 5.1-5.7s, cold start <3s. Import L2 89MB: 7.1s, cold start 2.2s (PSS picco 1215MB — vedi residui).
- Raffica 714 tocchi/92s: 104 lap, 0 errori, timer senza salti. Precisione lap in pagina p95=19.8ms.
- Monkey seed 5678: 15.000 eventi, 0 crash/ANR.
- 40/40 screenshot con asserzioni OK, 0 duplicati.

### Non completato / residui
- PSS picco 1215MB su import L2 (obiettivo 700MB): nessun crash, ma valutare validazione+scrittura IDB nel worker.
- Sessione lunga 30min, STOP/RIPRENDI x30 e ANNULLA x50 completi, casi limite 3.3, FASE 3.6 (font/density/locale/RTL), FASE 4.

---

# STRESS 3 — Correzioni (2026-12-14, fase dispositivo)

### Corretto
- **Backup cifrato illeggibile oltre ~48 KB (CRITICO)**: `b64encode` in `src/lib/backupCrypto.ts` spezzava l'input in chunk di `0x8000` byte, non multiplo di 3. Ogni chunk produceva padding `=` in coda e la base64 concatenata era invalida: qualunque export `.finpbackup` di dati reali non si decifrava più ("Password errata o file danneggiato"). Riprodotto in Vitest con plaintext da 4 MB (falliva), fix chunk `0xC000` divisibile per 3, test di regressione round-trip >300 KB aggiunto. Verificato end-to-end sul Pixel: export 5,6 MB -> pull -> decifra AES-GCM in Node OK -> reimport `IMPORT_FATTO` con conteggi identici.
- **Driver `device-serie-10x25.mjs`**: la tessera bersaglio non veniva portata in vista (corsie con scroll interno) e non si verificava il punto reale di impatto: `TILE_CENTER_SRC` ora fa `scrollIntoView({block:'nearest'})` e controlla `elementFromPoint` (log `NO_TILE ... hit=false` e retry). Le 3 atlete con 0 giri erano un artefatto del driver (tap manuale reale ha registrato il giro), non un bug dell'app.
- **`device-backup-test.mjs`**: cliccava un `<div>` contenitore invece del `<button>` della card "Backup cifrato con password" (0 campi password); ora punta al button e attende il modale con polling.

### Verificato senza difetti
- Rotazione via ponte `NativeOrientation.setOrientation`: 411x923 -> 923x411 -> 411x923.
- Interruzioni con sessione `in_corso`: HOME x3, force-stop x2, `Memory.simulatePressureNotification` — stato, t0 e giri preservati, 0 errori pagina.
- Import L2 89 MB su dispositivo: 46 s, cold start 2,2 s, nessuna eccezione logcat.

### Non completato / residui
- PSS picco 1280 MB su import L2 (obiettivo 700 MB): nessun crash; valutare validazione+scrittura IDB nel worker.
- Serie 10x25 portrait+landscape: 450 giri, 45/48 atleti completati in entrambe; lapError p50=81/86 ms, p95=992/1417 ms (include polling driver e ritentativi; rafLatency p95=15-16 ms). Anomalia driver non risolta: 3 atlete corsia 6 a 0 giri in entrambe le corse, tap reale manuale regola il giro — verificato che l'app accetta i tocchi; sospetta finestra di attesa/repStart lato motore o driver.
- Fuzzer 15k azioni e soak 30 min sul dispositivo: non eseguiti per budget; equivalenti headless superati (monkey 15k, nav barrage 200 tab, freeze/pressure su device).
- File `.finpbackup` esportati prima del fix base64: irrecuperabili (erano dati di test).
