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
