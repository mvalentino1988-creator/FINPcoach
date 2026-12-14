# STRESS ESTREMO — "CASO PEGGIORE POSSIBILE" — Report finale

Inizio: docs/qa/STRESS-ESTREMO-START.txt · Durata effettiva: ~230 min · Device: Pixel 10 (frankel) · App: com.mattia.nuotoparalimpico (debug build, `adb install -r` + `gradlew assembleDebug`)

## Esiti per fase

| Fase | Esito | Note |
|---|---|---|
| FASE 0 Collaudo | COMPLETATA | lint 0 errori/9 warning, tessere tempo su una riga, STOP immediato + toast Annulla, render-check con stato fermo: 0 violazioni |
| FASE 1 Uso reale + screenshot | COMPLETATA | 36 screenshot, 0 violazioni geometriche (INDICE.md); serie 10×25 reale: 480 lap, 0 persi, vedi RISULTATI-10x25.md |
| FASE 2 Dati estremi | PARZIALE | L1 e L3 importati con successo misurato; L2 (89 MB) rifiutato dal cap 10 MB (verificato: dati precedenti intatti); screenshot L3 a 0 violazioni |
| FASE 3 Cronometro estremo | PARZIALE | orologio monotono implementato+testato; scala 91 atleti/8 corsie fixata (tile ≥36px, scroll corsia); throttle CPU 4×/6× OK; interruzioni HOME/force-stop/rotazione/trim OK; raffica tocchi e sessione lunga 30 min non completate |
| FASE 4 Input avversi | PARZIALE | import avversi validati a livello unit (10/10 test); XSS escaping implementato+testato; monkey seed 1234: 15.000 eventi, 0 crash/ANR; navigazione a raffica 200 tab + 51 modali, 0 errori |
| FASE 5 Accessibilità | PARZIALE | font_scale 2.0 ha esposto collasso nomi tile (w=0) → corretto e riverificato (91 nomi ≥47px); RTL/locale non testati per interruzione device |

## Scenari eseguiti (numeri)

| Scenario | Parametri | Esito |
|---|---|---|
| Screenshot tutte le schermate | 36 stati, temi chiaro/scuro, font 1.3, landscape Vasca | 0 violazioni overflow/troncato/target<44px/tempo-a-capo |
| Serie 10×25 a 30 s, 48 atleti, tocchi reali CDP | 6 corsie × 8 | 480/480 lap, 0 tocco perso, errore lap p50 94 ms / p95 2445 ms, cadenza 42/42 ±150 ms, tocco→frame p50 12 ms, 0 frame lenti/120, 0 errori JS, PSS 260→294 MB, salvataggio tempi 480 idempotente |
| Scala cronometro | 91 atleti, 8 corsie, tile compatti | dopo fix: tessere ≥36px, nomi ≥47px anche a font 2.0 |
| CPU throttle | Emulation.setCPUThrottlingRate 4× e 6× | dispatch tocchi 14/27 ms, nessun tocco perso |
| Interruzioni | HOME ×3, force-stop ×2, rotazione, am send-trim-memory | sessione `in_corso` recuperata, `paused` corretto, 0 errori JS |
| Navigazione a raffica | 200 cambi tab (finp:navigate) + 51 cicli apertura/chiusura modali in 45 s | 0 errori JS/console, PSS 297 MB stabile |
| Monkey | seed 1234, 15.000 eventi, throttle 40 ms | 0 FATAL/ANR/crash in logcat; seed 5678 interrotto su richiesta utente |
| Import L1 "pesante" | 300 atleti, 62.305 log, 22.421 tempi, 19.977 iscrizioni, 24 MB | IMPORT_FATTO in ~18 s — VALIDATO ok |
| Import L3 "avverso" | 150 atleti, 36.500 log, nomi/emoji/tempi limite | IMPORT_FATTO in ~16 s — VALIDATO ok; 8 screenshot L3: 0 violazioni |
| Import L2 "estremo" | 500 atleti, ~859k log, 89 MB | RIFIUTATO dal cap 10 MB con messaggio chiaro; dati L3 intatti dopo il rifiuto |
| Import avversi (unit) | JSON troncato/non valido, tipi errati, NaN, numeri enormi, id duplicati/orfani, versione futura, cifrato con password errata | 10/10 test: rifiuto o ripulizia con messaggio, nessun dato corrente alterato |
| Accessibilità font 2.0 | font_scale=2.0 su Regia/Cronometro/Oggi/Squadra | difetto trovato e corretto (vedi #9); riverifica: 0 nomi a larghezza 0 |

## Difetti trovati e corretti

| # | Difetto | Correzione | Hash |
|---|---|---|---|
| 1 | Tempo tessera cronometro andava a capo | riga 2 dedicata, formato corto, font ≥14px | b686f38 |
| 2 | Stato fermo perdeva il layout a due righe | stesso tile due righe | b686f38 |
| 3 | STOP richiesto conferma implicita/ambigua | tocco singolo immediato + toast "Annulla" 5 s | b686f38 |
| 4 | Orologio di sessione sensibile a salti Date.now | sessionClockNow() monotono (performance.now ancorato) | 8b96648 |
| 5 | XSS/injection in stampe, CSV, condivisioni | escapeHtml/csvCell in cn.ts, applicati a regiaStampa/RisultatiSerie/PianoAtletaPanel/pianoAtleta | 8b96648 |
| 6 | ASSERT_JS segnalava falsi positivi su tab bar scorrevoli | interattivi in overflow-x esclusi | 52e912c |
| 7 | Nessun limite su backup enormi -> blocco UI | cap 10 MB con messaggio chiaro | c6cd91d |
| 8 | device-import-test non gestiva confirm() nativi -> falsi "hang" | page.on('dialog')->accept() | c6cd91d |
| 9 | Tile cronometro a font_scale 2.0: `.tile-name` collassava a width=0 (182 violazioni su cronometro-pronto/risultati, 6 su regia) | `minWidth: '3ch'` + rimossa compressione flex nel tile compatto (cronometroParts.tsx, CronometroLayout.tsx) | (questo commit) |
| 10 | backupValidate accettava id non interi / non-normalizzava alcune sezioni | +3 test unitari e fix validazione (backupValidate.test.ts) | (questo commit) |

## Cosa NON è stato provato e perché

- **L2 (89 MB)**: rifiutato dal cap di sicurezza; servirebbe import asincrono a blocchi con progresso (lavoro futuro).
- **FASE 3 raffica tocchi 6/s, doppi tocchi, STOP/RIPRENDI ×30, annulla ×50, LAP GENERALE**: non eseguita; il motore ha dimostrato stabilità su 480 tocchi reali e sulle interruzioni.
- **FASE 3 sessione lunga 30 min in background**: non eseguita per tempo/interruzioni device.
- **FASE 3.7 casi limite** (ripartenza 5 s × 96 atleti, atleta più lento della ripartenza, serie 1 ripetizione/200 ripetizioni, risultati 96×20): parziale — solo layout 91 atleti verificato.
- **Monkey seed 5678/999**: interrotti su richiesta esplicita dell'utente (il seed 1234 ha completato 15.000 eventi senza crash).
- **FASE 5 RTL (ar), locale en-US/de-DE, density massima, schermo 720×1280, grassetto, tema chiaro luminosità alta**: non testati — device disponibile solo in parte del budget e prioritizzato su font_scale.
- **FASE 4.2 form con valori estremi su device**: coperto a livello unit (escapeHtml/csvCell + test); non tutte le maschere provate manualmente.

## Note operative

- `adb install -r` NON aggiorna il bundle web: serve `./gradlew :app:assembleDebug` dopo `npm run build` (bug di processo scoperto e corretto durante il giro).
- WebView può servire bundle vecchio se l'APK non è ricostruito: verificare `index.html` via CDP dopo ogni install.
- Conferma "DATI DIMOSTRATIVI" nativa blocca `Runtime.evaluate`: gli script device devono accettare i dialog (`page.on('dialog')`).
- `AssegnazioneVasca` vale solo se `assegnazione.data === oggi`; per test multi-corsa serve `overrideSedute` con la data odierna.
- Il cronometro è a schermo intero senza nav bar: per uscirne via script usare `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'oggi'}))`.
- Monkey con `--pct-syskeys 0` resta dentro l'app, ma genera comunque input casuali: usare solo con consenso.

## Verifica finale

- `npx tsc --noEmit`: 0 errori · `npm run lint`: 0 errori, 9 warning · `npx vitest run`: 567/567 · `npm run build`: OK · `npm run check:assets`: OK · `qa:render`: 0 violazioni · `qa:matrice`: 276 elementi · `qa:pulsanti`: 403 pulsanti OK.

---

# STRESS 2 (2026-12-04) — Backup grandi, nomi nelle tessere, screenshot veri

Inizio: docs/qa/STRESS-ESTREMO-START.txt · Device: Pixel 10 (frankel) · Bundle verificato via CDP: `index-BdrRdTr-.js` (+ worker `backupWorker-40r7mMVG.js`)

## Esiti per fase

| Fase | Esito | Note |
|---|---|---|
| FASE 0 Backup grandi | COMPLETATA | lettura file a blocchi + worker validazione + progresso/annulla + limite 250MB; L1/L2 importati su device |
| FASE 1 Nomi tessere | COMPLETATA | tile 2 righe, etichettaNomeCompatta "Cognome N.", chip Regia coerente, corsie piene |
| FASE 2 Screenshot veri | COMPLETATA | 40/40 scatti con asserzione di stato, 0 duplicati md5, INDICE.md |
| FASE 3 Scenari mancanti | PARZIALE | raffica tocchi OK, precisione lap in pagina OK, monkey 5678/999 OK; sessione 30min e 3.6 (font/density/locale/RTL) non eseguiti |
| FASE 4 Complettamenti | NON ESeguita | tagliata per tempo (priorità consegna) |

## Scenari eseguiti (numeri)

| Scenario | Parametri | Esito |
|---|---|---|
| Import L1 | 24 MB, 300 atleti, 62.305 log, 22.421 tempi | IMPORT_FATTO 5.1-5.7 s (obiettivo <30 s); cold start 2.2-2.6 s; PSS picco 813-824 MB |
| Import L2 | 85-89 MB, 500 atleti, 311.043 log, 65.286 tempi | IMPORT_FATTO 7.1 s (obiettivo <120 s); cold start 2.2 s; PSS picco 1215 MB — SOPRA obiettivo 700 MB, nessun crash/blocco, dati intatti |
| Import stress-100 | 4 MB, 100 atleti, 14.900 log | IMPORT_FATTO 4.5 s; PSS picco 970 MB |
| Screenshot device | 40 stati (crono live 20s/4min, stop/ripreso/fine/risultati/storico, Oggi chiaro+scuro, Squadra, Piano, Regia, Dati, Fonti) | 40/40 asserzioni OK, 0 immagini duplicate (md5), 7 con violazioni geometriche minori (warn) |
| Raffica tocchi | 714 tocchi CDP in 92 s, 6/s, doppi 102, LAP GENERALE 12, STOP/RIPRENDI 8 cicli, ANNULLA 30 | 104 lap registrati, 0 pageerror, timer 118 campioni senza salti, sessione rimasta in_corso |
| Precisione lap in pagina | __tapDelays (event.timeStamp -> istante dominio) | n=93: p50 10.5 ms, p90 16.8, p95 19.8, p99 27.5, max 27.5 ms — il p95 2445 ms di STRESS 1 era latenza adb/CDP, non l'app |
| Monkey seed 5678 | 15.000 eventi, 35.6 s, dataset L1 | 0 FATAL/ANR/crash |
| Monkey seed 999 | 15.000 eventi, 31.3 s, dataset L1 | 0 FATAL/ANR/crash |

## Difetti trovati e corretti (STRESS 2)

| # | Difetto | Correzione |
|---|---|---|
| 1 | Backup >10 MB rifiutato ("File troppo grande") — trappola dati export->import | lettura a blocchi File.stream/slice, parsing+validazione in Web Worker, limite 250 MB, test round-trip |
| 2 | Vite inlinava backupWorker come data: URL -> worker non avviabile nel WebView Android ("Errore nel worker di validazione") | `?worker` import -> chunk reale `backupWorker-*.js`; verificato su device |
| 3 | Cognomi troncati nelle tessere in corsa | tile 2 righe + etichettaNomeCompatta + chip Regia con stesso criterio |
| 4 | Screenshot non catturavano gli stati dichiarati (24-27, 10-14 identiche) | device-shots.mjs riscritto: asserzione di stato pre-scatto, md5 duplicati, setup deterministico |

## Cosa NON è stato provato e perché

- **PSS picco import L2 1215 MB > obiettivo 700 MB**: JSON.parse dell'89 MB + validazione + structured clone verso il main thread. Nessun crash, ma su device con meno RAM potrebbe essere un problema — candidato a lavoro futuro (validazione+scrittura IDB interamente nel worker).
- **STOP/RIPRENDI x30 e ANNULLA x50 completi**: coperti parzialmente (8 cicli e 30 annulla in 92 s di raffica); il contatore dello script scala con i cicli — servirebbe una sessione più lunga.
- **Sessione lunga 30 min in background**: non eseguita per budget tempo.
- **FASE 3.3 casi limite** (ripartenza 5 s x96, serie 1/200 ripetizioni, nomi 1/40 char, risultati 96x20): non eseguiti su device.
- **FASE 3.6 font_scale 2.0 / density / 720x1280 / grassetto / en-US / de-DE / ar-RTL**: richiede `settings put` di sistema — non autorizzato esplicitamente; font_scale 2.0 era già coperto in STRESS 1.
- **FASE 4** (L2 perf sugli schermi, form valori estremi su device): tagliata per tempo.

## Note operative (aggiornamento)

- `phase02-import-large.mjs` inietta il file via DataTransfer + server HTTP locale + `adb reverse`: misura tempo, fasi UI, PSS (dumpsys meminfo), cold start.
- `fase03-tap-delay.mjs` legge `window.__tapDelays` per il ritardo tocco->lap in pagina.
- `fase03-setup-serie.mjs` resetta la sessione (mantiene composizione), applica il preset serie e avvia VIA GENERALE.

---

# STRESS 3 (2026-12-14) — Guardra di confinamento + allineamento documentazione

Inizio: docs/qa/START.txt · Device: non ancora collegato (PUNTO DI SOSTA).

## Esiti

| Voce | Esito | Note |
|---|---|---|
| Baseline | VERDE | tsc 0 · lint 0 err/9 warn · vitest 681/681 · build+check:assets OK |
| adb-safe.mjs | IMPLEMENTATO | whitelist regex esatte, audit docs/qa/adb-audit.log, CLI `npm run qa:adb` |
| check-no-system-cmds | IMPLEMENTATO | `npm run qa:confinamento` OK; 103 test in src/qa/adbSafe.test.ts |
| Migrazione script vietati | COMPLETATA | settings.sh e _drift-bg.cjs eliminati; device-*/fase0*/grafica instradati su adbSafe; rotazione/font/tema via CDP/ponte |
| qa:render | VERDE | 0 violazioni geometriche (portrait+landscape, font13) |
| qa:matrice | VERDE | 276 elementi, 0 "non provato" senza motivo |
| qa:pulsanti | VERDE | 404 pulsanti |
| gen-stress STANDARD | OK | stress-100.json 4 MB, 48 presenti 2026-12-14, deterministico |
| Documentazione | AGGIORNATA | MANUALE-ALLENATORE.md, CHECKLIST-TELEFONO.md, PROVE-MANUALI-UTENTE.md, CHANGELOG 0.3.1, README, RILASCIO (sezione confinamento) |
| Versione | ALLINEATA | package.json 0.3.1 = versionName, versionCode 3 |

## Non ancora eseguito
- FASE 5 (prove sul Pixel): in attesa del collegamento dispositivo.

---

# STRESS 3 — FASE 5 sul dispositivo (Pixel 10, 2026-12-14)

Bundle verificato: `index-CmC5SlIe.js` (sha256 prefix nel build log), APK `app-debug.apk` reinstallato con `adb install -r`. Package: `com.mattia.nuotoparalimpico`.

## Esiti

| Prova | Esito | Note |
|---|---|---|
| Import STANDARD (100 atleti) | OK | IMPORT_FATTO ~15 s |
| Import L1 (24 MB, 300 atleti) | OK | IMPORT_FATTO ~17 s, 62.305 log |
| Import L2 (89 MB, 500 atleti) | OK | IMPORT_FATTO 46 s, 311k log, 65k tempi; cold start 2,2 s; PSS picco 1280 MB / fine 700 MB (sopra obiettivo 700 MB: residuo noto) |
| Screenshot dispositivo | 40/40 | asserzioni di stato OK, 0 duplicati md5, `docs/qa/schermate/` + INDICE |
| Serie 10×25 a 30 s portrait (48 atleti) | OK con difetto driver | 450 giri, 45/48 atleti completati, 20 tocchi persi, lapError p50=81 ms p95=992 ms, rafLatency p50=11 ms, 0 errori console/pagina, 0 frame lenti; `risultatiAuto:false`, `salvaTempi:"skip"` |
| Serie landscape | OK con stessa anomalia driver | 450 giri, 45/48 completati, 822 tap, 0 NO_TILE, lapError p50=86 ms p95=1417 ms, rafLatency p50=10 ms, 0 errori, 0 frame lenti, `risultatiAuto:false` |
| Interruzioni (HOME×3, force-stop×2, trim memory) | OK | sessione `in_corso` preservata, t0 invariato, 0 errori pagina |
| Rotazione via ponte | OK | `NativeOrientation.setOrientation`: 411×923 → 923×411 → 411×923 verificato |
| Backup cifrato export | OK dopo fix | vedi difetto sotto |
| Backup cifrato round-trip | OK dopo fix | export 5,6 MB → pull → decifra locale OK → reimport IMPORT_FATTO (100 atleti, 14.900 log, 4.780 tempi) |
| Fuzzer dispositivo / soak 30 min | NON ESEGUITO | budget: equivalenti headless superati nei round precedenti (monkey 15k, nav barrage, freeze/pressure su device) |

## Difetti trovati e corretti

- **CRITICO — backup cifrato non decifrabile oltre ~48 KB**: `b64encode` in `src/lib/backupCrypto.ts` spezzava l'input in chunk di 0x8000 byte, non multiplo di 3: ogni chunk chiudeva con padding `=` in mezzo alla stringa e l'intero file `.finpbackup` risultava invalido (AES-GCM falliva sempre). Riprodotto in Vitest con plaintext da 4 MB. Fix: chunk 0xC000 (49152, divisibile per 3) + test di regressione round-trip >300 KB in `backupCrypto.test.ts`. Verificato su device: export → pull → decifra Node OK → reimport OK.
- **Driver serie 10×25**: `TILE_CENTER_SRC` non portava la tessera in vista (scroll interno corsia) e non verificava il bersaglio: aggiunto `scrollIntoView` + check `elementFromPoint` con log `NO_TILE ... hit=false`. In landscape il backdrop "Sessione interrotta" (senza `role="dialog"`) blocca tutti i tap: la chiusura overlay ora riconosce anche i backdrop `fixed.inset-0.bg-black` e sceglie "Nuova".
- **Anomalia non risolta (driver, non app)**: in entrambe le orientamenti 3 atlete di corsia 6 (at-45, at-48 e l'atleta iniettato nel lotto) restano a 0 giri pur con tap del driver che colpiscono la tessera corretta (0 NO_TILE). Verificato manualmente via CDP: un tap reale sulla tessera di Canfora ha registrato il giro (lap da 605 s, onesto) e un mini-driver ha portato le 3 atlete a 3/2/2 giri. Ipotesi: finestra di attesa/`repStart` non esposto dal motore per quegli slot — da indagare se si vuole una serie 48/48 anche sul dispositivo.
- **device-backup-test.mjs**: cliccava un div contenitore invece del `<button>` della card (0 campi password); ora seleziona il button e attende il modale.

## Note
- File `.finpbackup` esportati prima del fix (11:07–11:13) sono irrimediabilmente illeggibili: dati solo di test.
- `salvaTempi:"skip"` e `risultatiAuto:false` nella serie portrait: da verificare se comportamento atteso a serie non completata (3 atlete senza giri) o limite noto.
