# CHANGELOG

## 0.3.1 — Collaudo stress 3: guardia di confinamento (2026-12-14)

- **Confinamento sul dispositivo**: nuovo `scripts/qa/adb-safe.mjs` — unico punto di esecuzione adb, whitelist a regex esatte (devices, install -r, am start/force-stop solo sul componente dell'app produzione e `.qa`, logcat, pidof, dumpsys meminfo|gfxinfo, pm list/path, ls/pull/push solo `/sdcard/Download`, forward/reverse tcp, exec-out screencap -p), audit in `docs/qa/adb-audit.log`.
- **`npm run qa:confinamento`** (`check-no-system-cmds.mjs`): fallisce se in scripts/, package.json o docs/qa compaiono comandi vietati (settings, wm, input, monkey, KEYCODE, cmd, svc, am broadcast, pm distruttivi, setprop, run-as, su).
- **103 test unitari** (`src/qa/adbSafe.test.ts`) su casi ammessi/vietati del validatore.
- **Migrazione script device**: `device-interrupt`, `device-live-test`, `device-misc-test`, `device-pulsanti`, `device-serie-10x25`, `device-serie-96`, `device-shots`, `fase02/03-*`, `grafica-shots` instradati su adb-safe; rotazione/font/tema/display piccolo ora **emulati dentro la pagina** (CDP `Emulation` + ponte `NativeOrientation.setOrientation` + html font-size); `am send-trim-memory` sostituito da `Memory.simulatePressureNotification`; eliminati `settings.sh` e `_drift-bg.cjs`; `lib.sh`/`grafica-shot.sh` via adb-safe.
- **Documentazione**: `docs/MANUALE-ALLENATORE.md` (guida pratica), `docs/qa/CHECKLIST-TELEFONO.md`, `docs/qa/PROVE-MANUALI-UTENTE.md`, sezione confinamento in `docs/RILASCIO.md`.
- **Versione**: allineati package.json `0.3.1` = versionName, versionCode 3.
- **Fix critico backup cifrato**: `b64encode` in `backupCrypto.ts` usava chunk da 0x8000 byte non multipli di 3: ogni chunk chiudeva con padding `=` e i file `.finpbackup` oltre ~48 KB non erano più decifrabili (trovato sul dispositivo, round-trip export→import falliva sempre). Chunk ora 0xC000 (multiplo di 3) + test di regressione round-trip >300 KB.
- **Prove dispositivo (FASE 5)**: import STANDARD/L1/L2 OK (L2 89 MB in 46 s, PSS picco 1280 MB); 40/40 screenshot con asserzioni; serie 10×25 portrait 48 atleti (450 giri, lapError p50=81 ms); interruzioni HOME/force-stop/trim preservano la sessione; rotazione via ponte verificata; backup cifrato export/pull/decifra/reimport round-trip OK.

## 0.3.0 — Dati dimostrativi realistici, serie 10×25 e risultati (2026-11-30)

- **Contenuti demo realistici**: `src/data/nomi.ts` (137 nomi M + 134 F, 1287 cognomi deterministici con seme, verifica anti-omonimia contro `records.json`); seed e `gen-stress` senza marcatori "SIM-"; condizioni, note, gare ("Trofeo Città di Varese", "Coppa Italia Paralimpica - Fase regionale") e stagione "Stagione 2026/27" credibili.
- **Flag demo esplicito**: `meta.simulato` persistito nel backup; pillola "Demo" in intestazione solo con dati dimostrativi; import di backup simulato nell'app normale richiede doppia conferma + snapshot automatico.
- **Schermate essenziali**: Oggi (una card seduta, Attenzioni in bottom sheet, Dettagli in popup, riposo senza CTA), Squadra (barra unica ricerca+Filtri+⋯, riga atleta compatta, scheda con tab), Piano (intestazione compatta, ⋯ menu, gare in accordion), Dati/Fonti/Altro senza testi per sviluppatori.
- **Regia corsie compatta**: barra unica (stepper, Suggerisci, Svuota, ⋯), tray "Non assegnati" comprimibile, "Non presenti" in popup, suggerisci solo presenti con limite per corsia (`MAX_ATLETI_CORISIA`), "Presenti di oggi" in un tocco.
- **Cronometro serie**: popup "Serie" unico (preset 10×25 a 30 s, target ripetizioni, distanza 25/50/100, ripartenza generale, intervallo 0/5/10/15 s con scope tutti/non personalizzati); chip `n/target` e badge ↺ sulle tessere; auto-stop alla ripetizione target; "Serie completata" con apertura automatica dei risultati.
- **Risultati serie**: schermata dedicata (filtro corsia, ordinamenti, dettaglio atleta, riepilogo squadra, copia/condividi/CSV/stampa), storico persistente (`finp_serie_storico_v1`, max 50) in "Storico serie" del Vasca, "Salva nei tempi" idempotente per `serieId` (una Tempo per ripetizione).
- **QA**: `layout-audit.mjs` esteso (contrasto con alpha compositing corretto, contorno ≤25%, overflow orizzontale per elemento, simula ritagli `--safe-*`/`--cutout-*`); `device-serie-10x25.mjs` (prova 48 atleti × 10 lap con tap reali); `device-pulsanti.mjs` (click-through flussi principali); `PULSANTI.md` rigenerato (397 pulsanti); `PROVA-UTENTE.md` aggiornata.
- **Device .qa**: prova serie 10×25 portrait+font13 — 480/480 lap, errore lap p95=510 ms, 0 tocchi persi, 0 errori console, memoria stabile, salvataggio idempotente.

## 0.2.3 — Collaudo a pieno regime 100/48 (2026-11-19)

- **Stress test automatici**: dataset deterministico 100 atleti simulati / 48 presenti (`scripts/qa/gen-stress.mjs`, `src/test/stressDataset`); budget prestazione dominio e test di correttezza/corsie/piano atleta in `src/domain/stress.test.ts`.
- **Assenze con ambito**: `TUTTO|ALLENAMENTO|GARA` + `garaId` opzionale, funzioni unificate `assenzaCopreAmbito`/`isAssenteInData`; avvisi iscrizioni e tempi in assenza; assenti mai assegnati alle corsie.
- **Iscrizioni gara**: `IscrizioneGara` con eventi ammissibili per classe, pannello "Iscritti" per gara, stati ISCRITTO/RITIRATO/ASSENTE.
- **Biomeccanica su record reali**: benchmark da `records.json` (WR/EUR/ITA) con fonte e data; niente nomi inventati; modello energetico dichiarato "interno/indicativo"; fix classe `includes('S1')`.
- **Regolamenti**: ricerca con sinonimi/normalizzazione (viraggio/virata, protest/ricorso...); verifica gare ammissibili WPS 10.4.1 e integrità record con test.
- **Snapshot storage**: compressione gzip (CompressionStream) per dataset grandi, formato backward compatible.
- **Test**: 436 test su 38 file; componenti UI (testing-library+jsdom) e mock FirebaseSync aggiunti. Vitest esegue i file in sequenza (`fileParallelism: false`) per non falsare i budget di prestazione su macchine a 4 CPU.
- **Device .qa**: import 100 atleti ~18s, Regia 48/52 + persistenza post force-stop, import cifrato, import corrotto rifiutato, stampa senza eccezioni.
- **Fix**: asset Android ricostruiti senza `.env` (nessun `AIza` negli asset).

## 0.2.2 — Terzo giro post-collaudo (2026-11-18)

- **Cronometro live fullscreen**: `AndroidBridge.setImmersive` (barre di sistema nascoste, ripristino in onStop/onDestroy) + `body.vasca-live` che nasconde header/navbar/aside; griglia corsie da ~390 a **785 px** netti. Altezze tessere: 6×8=40,3px, 4×6=55px, 3×4=85,3px, 2×2=89,8px.
- **Tessere**: cognome senza overlap col bottone ■ (area ≥44px), font scalato con floor 12px, modalità compatta a due righe; test CDP con nomi 14-16 caratteri — 0 difetti su 3×4/4×6/2×2; 6×8 tronca nomi >~9 caratteri (limite geometrico dichiarato).
- **Regia corsie visibili**: in sola lettura su schermi <550px si celano i controlli disabilitati e si compatta l'intestazione — griglia da sotto-il-fold a 425px (portrait) / 274px (landscape).
- **Protezione dati**: snapshot automatici ruotati (ultimi 3) prima di import/seed/reset/migrazione; ripristino con anteprima in Dati; nessun seed demo su dati non vuoti; 13 test nuovi (321 totale).
- **Stampa**: `AndroidBridge.printHtml` — la stampa della composizione corsie non apre più Chrome.
- **Device (.qa)**: rotazione, font 1.3/1.5, tema scuro, display piccolo, tastiera, 2×2, latenza p50=42/p95=52ms verificati; uiautomator + check DOM (0 testi <12px).

## 0.2.1 — Fix bridge Android, build QA, collaudo Pixel (2026-11-18)

- **Fix critico Android**: i metodi `@JavascriptInterface` non leggono più la WebView da thread non-UI (stato `@Volatile` aggiornato solo su thread UI); nuovo wrapper sicuro `src/lib/nativeBridge.ts` per tutte le chiamate native. Risolve il crash "Si è verificato un imprevisto" all'avvio.
- **BUG DATI CRITICO**: `FINPStorage.getAtleti()` non risemina più il demo quando la rosa ha un numero di atleti diverso da 48 — prima cancellava qualsiasi import/squadra vuota al ricaricamento.
- **Build QA separata** (`.qa`, "FINPcoach QA") e script di collaudo in `scripts/qa/` (CDP/puppeteer, backup sintetici, impostazioni reversibili).
- **Sicurezza**: `firestore.rules` limitate al proprietario; caricamento Firebase solo con consenso+sync (zero rete all'avvio); backup cifrato AES-GCM verificato su device (export/import/password errata/rifiuti).
- **Accessibilità**: warning jsx-a11y azzerati; target touch ≥44px; font ≥12px; backdrop dei modali come bottoni.
- **Lint**: 0 errori (8 warning React Compiler accettati); TypeScript pulito; 308 test.
- **Collaudo Pixel 10**: vedi `docs/REPORT-CORREZIONI.md` — avvio 449ms, niente richieste di rete, persistenza sessione dopo force-stop, deriva timer −5ms/10s, gfxinfo p99=20ms.


## 0.2.0 — Quality pass completo (2026)

Lavoro di rifinitura in 10 blocchi: correttezza, sicurezza dei dati, accessibilità, prestazioni, manutenibilità. Nessuna funzionalità esistente rimossa.

### Vasca (Regia + Cronometro)
- `chromeV` calcolato sempre sul layout live, anche in stato "pronta"; mai ruotare durante una serie, isteresi 10%.
- Test di orientamento 411×923 (3×2, 3×4, 6×4 → landscape; 6×8, 4×6 → portrait).
- `refreshSession`: le partenze automatiche in ritardo dopo sospensione non vengono riallineate; l'atleta è marcato "partenza recuperata" (`autoLate`).
- Verifica: nessuna duplicazione di stato tra Regia e Cronometro.

### Integrità dei dati
- Registro migrazioni per chiave (`migrations.ts`), idempotente, con test.
- Import backup validato tipizzato + atomico (snapshot/ripristino); versioni future rifiutate.
- Backup cifrato `.finpbackup` (AES-GCM + PBKDF2); `iaConfig`/chiavi API mai esportate o importate.
- `finp_ultimo_backup`, avviso in Oggi oltre 14 giorni (soglia configurabile).
- `save()` non ingoia più gli errori: `STORAGE_ERROR_EVENT` + banner in App.
- ErrorBoundary con "Esporta dati di emergenza".

### Privacy e sicurezza
- Firebase lazy (import dinamico, chunk separato) e solo con consenso + credenziali + login.
- Chiave API IA: campo password con mostra/nascondi, avviso "solo su questo dispositivo", esclusa da backup/export.
- Android WebView: file access disabilitati, debugging solo debug, bridge limitato all'origine attesa, permessi inutili rimossi.
- `server.js`: path traversal bloccato + header di sicurezza.

### Correttezza scientifica
- ACWR unificato: 0.8–1.3 ottimale, 1.3–1.5 attenzione, >1.5 elevato — stessa soglia in dominio, Registro e README; disclaimer "indicatore di monitoraggio".
- Calendario FINP: import JSON validato, inserimento manuale, avviso "non aggiornato" per calendario/record/regolamenti.
- Test estesi: CSS, ripartenze, Festività (Pasqua 2024–2035), PianoValidator, classi S/SB/SM.

### Accessibilità
- Nessun testo funzionale <12px; touch target ≥44px; aria-label su bottoni icona; colori semantici con testo; `aria-live` per toast; feedback disattivabile.

### Prestazioni
- Tesseract lazy (solo all'OCR); `.gitattributes` per gli asset generati; misure chunk annotate.

### Versioni e ciclo di vita
- `versionName` allineato a `package.json` (0.2.0), versione+build visibili in Altro.
- `docs/RILASCIO.md`: procedura build, firma, versionCode.

### Qualità del codice
- ESLint (typescript-eslint, react-hooks, jsx-a11y, unused-imports): 0 errori.
- `any` ridotti e tipizzati; `import.meta.env` tipizzato; `console.log` di debug rimossi.
- `noImplicitReturns` attivato; bug latente in `puntiTabellariService.calcolaPuntiGara` riparato (record `tm` invece di campo inesistente).
- Test: da 101 a **300 test** su 26 file.

## 0.2.0 — Quarto giro stress-test (2026-11-24)
- Fix Regia: area corsie sempre visibile (padding forzato dock rimosso).
- Copertura test componenti+dominio: matrice collaudo senza gap
  (`npm run qa:matrice`).
- Avviso quota storage >70% + pulizia registro vecchio guidata.
- UI: badge A-race su una riga, cestino stagione con conferma+snapshot.
- Scomposizione: Regia, Registro, Atleti, Piano, Cronometro in moduli.
- Verifiche: regolamenti/fonti scritte (VERIFICA-REGOLAMENTI.md),
  quota LocalStorage misurata (QUOTA-STORAGE.md).

## 0.2.1 — Quinto giro "Scheggia" (2026-11-25)
- Storage migrato a IndexedDB (niente più tetto 5MB), migrazione automatica
  e sicura da localStorage con verifica checksum.
- Nuova funzione "Archivia stagione" (export .json.gz + snapshot + doppia
  conferma).
- Fix UI Regia (wrap corsie, cognomi lunghi), badge "QA · dati simulati"
  nella build .qa, +10 capitoli regolamento FINP 2026 (258 sezioni).
- Generatore stress esteso a N atleti x N stagioni (stress-300x3.json).
- Prestazioni: indici per atleta in Squadra/Registro; budget verificati
  su Pixel con 300 atleti x 3 stagioni.

## 0.2.4 — Giro grafico "4 ore" (2026-11-26)

- **Fondamenta**: scala tipografica unificata (label-sm/label-caps portati a 12px, nessun testo <12px), mappa semantica unica `src/lib/semantica.ts` (microcicli, fasi, stati vasca, classi S/SB/SM, ACWR), `PageHeader` con riga dedicata ai chip di stato, focus visibile sui `ds-btn-*`, colori semantici/ACWR ora a tema (varianti chiare in dark).
- **Oggi**: chip microciclo con colore semantico + fase, metrica "Volume sett." (era "Carico sett." ambiguo), sezione "Attenzioni" comprimibile ordinata per urgenza (medico > gara oggi > gara vicina > chiusura), CTA "Vai in vasca".
- **Squadra**: cognome+nome su due righe senza ellissi, badge classe + stato, icona presenza/assenza di oggi e pallino ACWR per atleta, toggle "Compatta/Estesa" persistito in localStorage, filtri con sfumatura sul bordo.
- **Piano**: `TimelineStagione` (macro/meso/micro come barre colorate, gare come marker, linea "oggi", tap riusa i selettori esistenti) + `GraficoVolumeSettimane` (barre con soglie +10%/+20% come PianoValidator); "Elimina/Archivia stagione" spostati nel menu "Altro" con conferma esplicita.
- **Vasca/Regia**: controlli touch portati a 48px, stati delle tessere da `STATO_VASCA` condiviso.
- **Verifiche**: audit DOM/CDP su .qa senza testi <12px, target <44px, ellissi o overflow; screenshot prima/dopo in `docs/qa/grafica/`.
- **Non fatto (tempo)**: FASE 4 scheda atleta come bottom sheet full-height con tab specifici (la scheda esistente è già un modal bottom-sheet con tab).

## 0.2.5 — Giro finale: fotocamera, difetti visivi, audit (2026-11-26)

- **Insets nativi completi**: `MainActivity` usa `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` (API 28+) e unisce `systemBars()` + `displayCutout()`; inietta `--safe-*`, `--cutout-*`, `window.__finpInsets` e l'evento `finp-insets` a ogni cambio (rotazione, immersive, tastiera, reload). Badge QA spostato sotto il ritaglio.
- **Safe-area web**: classi `.p*-safe`/`.m*-safe` = `max(env(safe-area-inset-*), var(--safe-*))` applicate a shell (laterali), PageHeader, overlay fissi (bottom sheet, modali), Toast, banner errore.
- **Fix visivi**: card "Seduta di oggi" non collassa più (flex-shrink in colonne scrollabili con overflow:hidden); header Squadra su tre righe (titolo intero, sottotitolo, chip+azione); titoli senza `break-words`/`truncate`; Gare e iscrizioni sotto timeline+volume nel Piano; nomi gara su due righe con badge a capo; stato "pronta" del cronometro con azione "Carica dalla Regia" al posto di sei "Aggiungi atleta"; controlli top-bar `shrink-0`.
- **Navbar**: etichette dock `whitespace-nowrap` e item `flex:1` (96px) — "Squadra" non si spezza più; contesto header senza truncate e marchio nascosto sotto 420px.
- **Audit geometrico**: `scripts/qa/layout-audit.mjs` (CDP) misura 8 classi di difetti su 10 schermate × 4 combinazioni tema/font/orientamento; report in `docs/qa/grafica/AUDIT-*.md` — bloccanti: 0 dopo i fix.
- **Inventario pulsanti**: `scripts/qa/inventory-buttons.mjs` → `docs/qa/PULSANTI.md` (337 occorrenze); `npm run qa:pulsanti` fallisce se un pulsante non è inventariato o senza esito.
- **Test**: `timelineStagione.test.tsx` (5 test) per TimelineStagione/GraficoVolumeSettimane.
- **Non fatto / non provato**: test RTL e click-through completo dei pulsanti (C.2/C.3), overlay cutout emulator non supportati dal dispositivo (verificato, documentato in RILASCIO.md), FASE D extra, contrasto WCAG misurato formalmente (l'audit segnala artefatti del parser su badge con colori CSS var).

## 0.2.6 — Giro correttivo "2 ore" (2026-11-30)

- **Render-check geometrico** (`npm run qa:render`): headless Chrome su `dist/`, 11 stati × 411×923 e 923×411, tema scuro, data finta 2026-11-19, font 1.3 via zoom CSS; asserzioni (a) testo spezzato per lettera, (b) testo tagliato da overflow nascosto (zone scrollabili escluse), (c) ellissi su titoli/intestazioni + interattivi fuori viewport. Report in `docs/qa/grafica/RENDER-AUDIT.md`; screenshot in `dopo2/`.
- **Risultati serie**: righe a due livelli a larghezza piena (badge corsia + cognome + BEST/MEDIA, griglia 5×2 delle ripetizioni, tap → dettaglio con delta/media/andamento); ordine default corsia + ordine di partenza.
- **Cronometro**: tessere compatte con cognome integrale e font ridotto (mai tagliato), formato "rip 12 s" leggibile, header corsia "C1 · 3/8 · 30s · +5s" con fallback a popup su celle strette, popup Serie senza duplicato "Spento" e scope "tutti / non personalizzati" esplicito, top bar compatta (Fine icon-only, timer ridotto) per font 1.3, strumentazione `__tapDelays` per p95 errore lap.
- **Regia**: chip atleta con indice/rimozione in overlay (cognome a larghezza piena, wrap per parole, font 11px clamp 3), header corsia senza overflow, titolo wrappabile.
- **Piano**: `TimelineStagione` a larghezza adattiva (pxPerDay misurato via ResizeObserver, nessuno scroll orizzontale), etichetta "oggi" corretta, etichette S# del grafico volume limitate a ~12, fix card microciclo (footer non più tagliato quando la card è stirata dalla griglia), chip macro/micro a capo.
- **Dati demo**: 18 cognomi con apostrofo escapato corretti ("D'Amato"), condizioni mediche coerenti per famiglia di classe (S1–S10 fisiche, S11–S13 visive, S14 intellettiva) con note tecniche da allenatore, società/allenatore nelle note, test di sicurezza nomi, "presenti" in Oggi allineato a `presentiEffettiviInData` (48 della seduta), storico serie su IndexedDB (era perso alla migrazione).
- **Verifiche**: 550+ test verdi, tsc/lint ok; violazioni render 326 → 118 (residuo documentato: chip Regia a 6 corsie portrait e tessere "pronta" dense a font 1.3).

## 0.2.7 — Giro correttivo 2: sicurezza asset, test, nomi nelle tessere, Regia, render-check (2026-12-01)

- **Sicurezza**: `scripts/check-assets.mjs` (guardia "AIza"/firebaseapp.com/.env) collegata a `postbuild`, `sync-android-assets` e hook `pre-commit`; asset Android rigenerati da build pulita senza `.env`; rimossa `index-DIoRrSAT.js` orfana che conteneva la chiave Firebase. La chiave resta nella cronologia git: da revocare in Google Cloud Console.
- **Test**: fix `timelineStagione.test.tsx` (manca `ResizeObserver` in jsdom → import `test/jsdomEnv`); suite completa 557/557 verde.
- **Cronometro**: tessera a due righe ("Cognome N." + `n/10` / tempo + `rip Xs` + stato), nome con priorità di spazio e font ridotto fino a 12px, mai spezzato; stato "pronta" usa la stessa vista live (chrome nascosto, tessere ≥40px, pulsante "Esci"); banner rotazione non copre i contenuti.
- **Regia**: chip atleta su una riga con font adattivo (mai a metà parola), intestazione corsia "N · count" + ⋯ sempre in riga, "Svuota" spostato nel menu ⋯, griglia 3×2 portrait / 6 colonne landscape con tutto in una schermata, spaziature compattate.
- **Grafico volume**: etichette "S#" estreme allineate ai bordi e `min-w-0` (niente più clip a destra con 40 settimane).
- **Render-check**: seed `finp_onboarded` + `finp_vasca_resume_asked` (niente onboarding/"Sessione interrotta" spurie), tempi di nuotata variati 15-90s, serie 10×25 reale, asserzioni (d) nuove: nome larghezza>0 e ≥4 caratteri, nessuna parola spezzata, nessun testo a larghezza 0 (esclusi `<option>`), tempi ≥1:00 su una riga; screenshot saltati se presente un dialogo non atteso.
- **Verifiche**: tsc/lint verdi, 557 test, `qa:render` su 28 stati senza violazioni.

## Stress estremo (2026-12-03)
- Cap import backup 10 MB con messaggio chiaro (BackupModal).
- Orologio di sessione monotono (sessionClockNow) — immune a salti orologio di sistema.
- XSS: escapeHtml/csvCell in cn.ts applicati a stampe/CSV/condivisioni.
- device-import-test: gestione dialog nativi; inject-backup-idb per seed IndexedDB.
- Fix tile cronometro a font_scale 2.0: `.tile-name` non collassa più a larghezza 0 (minWidth 3ch + layout flex del tile compatto); verificato su device con 91 atleti/8 corsie.
- backupValidate: test unitari import avversi (JSON troncato/non valido, tipi errati, NaN, numeri enormi, id duplicati/orfani, versione futura, cifrato con password errata) — 10/10.
- Device QA: `device-nav-barrage.mjs` (200 cambi tab + 51 cicli modali via `finp:navigate`, 0 errori), `device-interrupt.mjs`, `device-serie-96.mjs`, `inject-backup-idb.mjs`.

## STRESS 2 (2026-12-04)
- Backup: import/export fino a 250MB a blocchi con worker di validazione, progresso e annulla; fix worker WebView.
- Cronometro: tessere a 2 righe con nomi "Cognome N." senza troncamento, corsie senza vuoti.
- QA: 40 screenshot device reali con asserzioni di stato (0 duplicati); script import grandi, raffica tocchi, misura precisione lap in pagina.
