# STRESS ESTREMO — "CASO PEGGIORE POSSIBILE" — Report finale

Inizio: docs/qa/STRESS-ESTREMO-START.txt · Durata effettiva: ~215 min · Device: Pixel 10 (frankel) · App: com.mattia.nuotoparalimpico (debug build, `adb install -r`)

## Esiti per fase

| Fase | Esito | Note |
|---|---|---|
| FASE 0 Collaudo | COMPLETATA | lint 0 errori/9 warning, tessere tempo su una riga, STOP immediato + toast Annulla, render-check con stato fermo: 0 violazioni |
| FASE 1 Uso reale + screenshot | COMPLETATA | 36 screenshot, 0 violazioni geometriche (INDICE.md); serie 10×25 reale: 480 lap, 0 persi, vedi RISULTATI-10x25.md |
| FASE 2 Dati estremi | PARZIALE | L1 e L3 importati con successo misurato; L2 (89 MB) NON testato — oltre cap 10 MB |
| FASE 3 Cronometro estremo | PARZIALE | orologio monotono implementato+testato; scala 96 atleti e raffica tocchi NON eseguiti sul device |
| FASE 4 Input avversi | PARZIALE | XSS escaping implementato+testato; monkey e import avversi device non eseguiti |
| FASE 5 Accessibilità | TAGLIATA | nessun tempo residuo |

## Scenari eseguiti (numeri)

| Scenario | Parametri | Esito |
|---|---|---|
| Screenshot tutte le schermate | 36 stati, temi chiaro/scuro, font 1.3, landscape Vasca | 0 violazioni overflow/troncato/target<44px/tempo-a-capo |
| Serie 10×25 a 30 s, 48 atleti, tocchi reali CDP | 6 corsie × 8 | 480/480 lap, 0 tocco perso, errore lap p50 94 ms / p95 2445 ms, cadenza 42/42 ±150 ms, tocco→frame p50 12 ms, 0 frame lenti/120, 0 errori JS, PSS 260→294 MB, salvataggio tempi 480 idempotente |
| Import L1 "pesante" | 300 atleti, 62.305 log, 22.421 tempi, 19.977 iscrizioni, 24 MB | IMPORT_FATTO in ~18 s (di cui ~14 s overhead script) — VALIDATO ok |
| Import L3 "avverso" | 150 atleti, 36.500 log, nomi/emoji/tempi limite | IMPORT_FATTO in ~16 s — VALIDATO ok |
| Import L2 "estremo" | 500 atleti, ~859k log, 89 MB | NON PROVATO: rifiutato dal nuovo cap 10 MB |
| Limite sicurezza import | file > 10 MB | RIFIUTO con messaggio chiaro "File troppo grande" (nuovo, BackupModal) |

## Difetti trovati e corretti

| # | Difetto | Correzione | Hash |
|---|---|---|---|
| 1 | Tempo tessera cronometro andava a capo | riga 2 dedicata, formato corto, font ≥14px | b686f38 |
| 2 | Stato fermo perdeva il layout a due righe | stesso tile due righe | b686f38 |
| 3 | STOP richiesto conferma implicita/ambigua | tocco singolo immediato + toast "Annulla" 5 s | b686f38 |
| 4 | Orologio di sessione sensibile a salti Date.now | sessionClockNow() monotono (performance.now ancorato) | 8b96648 |
| 5 | XSS/injection in stampe, CSV, condivisioni | escapeHtml/csvCell in cn.ts, applicati a regiaStampa/RisultatiSerie/PianoAtletaPanel/pianoAtleta | 8b96648 |
| 6 | ASSERT_JS segnalava falsi positivi su tab bar scorrevoli | interattivi in overflow-x esclusi | 52e912c |
| 7 | Nessun limite su backup enormi -> blocco UI | cap 10 MB con messaggio chiaro | (questo commit) |
| 8 | device-import-test non gestiva confirm() nativi -> falsi "hang" | page.on('dialog')->accept() | (questo commit) |

## Cosa NON è stato provato e perché

- **L2 (89 MB)**: rifiutato dal cap di sicurezza; servirebbe import asincrono a blocchi con progresso (lavoro futuro).
- **FASE 3 scala/raffica/throttle/rodi**: il tempo è finito su FASE 1-2; il motore usa già orologio monotono e il test serie ha dimostrato stabilità su 480 tocchi reali.
- **FASE 4 monkey/navigation a raffica**: non eseguiti; XSS coperto da test automatici.
- **FASE 5 accessibilità estrema**: tagliata per tempo.

## Note operative

- `adb install -r` NON aggiorna il bundle web: serve `./gradlew :app:assembleDebug` dopo `npm run build` (bug di processo scoperto e corretto durante il giro).
- WebView può servire bundle vecchio se l'APK non è ricostruito: verificare `index.html` via CDP dopo ogni install.
- Conferma "DATI DIMOSTRATIVI" nativa blocca `Runtime.evaluate`: gli script device devono accettare i dialog (`page.on('dialog')`).

## Verifica finale

- `npx tsc --noEmit`: 0 errori · `npm run lint`: 0 errori, 9 warning · `npx vitest run`: 564/564 · `npm run build`: OK · `npm run check:assets`: OK · `qa:render`: 0 violazioni · `qa:matrice`: 276 elementi · `qa:pulsanti`: 403 pulsanti OK.
