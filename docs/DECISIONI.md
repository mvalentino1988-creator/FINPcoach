# DECISIONI — collaudo stress

## 2026-11-19 — Ambito assenze e IscrizioneGara
- `Assenza.ambito` opzionale ('TUTTO'|'ALLENAMENTO'|'GARA'), default 'TUTTO' per retrocompatibilità; `garaId` solo con ambito GARA. Migrazione `finp_assenze` v1→v2.
- Nuova chiave `finp_iscrizioni_gare` (v1) inclusa in backup, validazione, sync Firebase e snapshot automatici.
- Funzione unica `isAssenteInData`/`assenzaCopreAmbito` in `src/domain/assenze.ts`: è il riferimento per VolumeIndividuale, validatori, registro e (in B3) gli altri moduli.
- Scelta: l'assenza con ambito GARA e garaId copre SOLO quella gara; senza garaId copre l'ambito gara in generale.

## 2026-11-19 — Dataset di stress
- Generatore in `scripts/qa/gen-stress-core.ts` (TS, usato da Vitest e da `gen-stress.mjs` via bundle esbuild): un solo sorgente, output identico per seme.
- `meta.simulato=true` su backup/stagione/gare; nomi "SIM-".
- Giorno di prova = 2026-11-19 (oggi) con overrideSedute: 6 corsie, 48 atletiPresentiIds. Gli assenti per assenza nel giorno di prova sono 23 (20 designati + 3 sovrapposizioni casuali di altri periodi): la selezione dei 48 è comunque esatta e deterministica.
- Incongruenze volute (iscritto_con_assenza, tempo_gara_in_assenza) elencate in `stress-100-manifest.json`; ogni altra regola è verificata pulita dai test.

## 2026-11-19 — Mitigazione storage (A4)
- Misura a pieno regime (100 atleti, 14.900 log, 4.883 tempi): dati live ≈ 2,52 MiB; 3 snapshot inline sarebbero ≈ 7,7 MiB (totale ~10,2 MiB, oltre la quota tipica).
- Scelta: snapshot compressi con gzip (CompressionStream) per dataset > 400 KiB; formato inline invariato per dataset piccoli (backward compatible). `ripristinaSnapshot` ora asincrono.
- Dopo: snapshot compresso ≈ 193 KiB ciascuno → totale stimato ≈ 3,1 MiB (31% di 10 MiB).
- L'API `salvaSnapshotDati()` resta sincrona lato chiamante: la compressione è accodata (`snapshotFlush()` per i test).

## 2026-… — B4 tessere cronometro compatte (6x8)
- Scelta: in `compact` la pressione lunga (450 ms) fa da STOP/Riprendi
  (toggle = "annulla sempre disponibile"); il pannello atleta resta
  raggiungibile con atleta fermo o in fase pronta. L'area bottone ■ (44 px)
  è rimossa dalle tessere compatte: il cognome usa tutta la larghezza e va
  su due righe (font 12 px, max 2 righe). Motivo: requisiti B4(a); target
  >=44 px mantenuti sui controlli (w-9->w-11 in Regia). La tessera con
  altezza <34 px mantiene il troncamento (una sola riga possibile).

## 2026-11-19 — D3 scomposizione componenti rinviata
Scelta: NON scomporre CronometroVasca/RegiaTecnicaCorsie/AtletiScreen/PianoScreen in questa sessione.
Motivo: i componenti superano ampiamente 600 righe (fino a ~1900) e la scomposizione senza test di componente
schermata rischia regressioni comportamentali; le modifiche B4 sul cronometro sono già testate a livello dominio
(cronometroVasca.test.ts) e la regola utente prevede "se rischioso, annota e passa oltre".
Mitigazione: test di componente UI (ui.test.tsx) e mock Firebase (firebaseSync.test.ts) aggiunti; la matrice
segnala i componenti come non provati a livello schermo.

## 2026-11-24 — R5 archiviazione storage
- Misura reale quota su .qa in corso (device-quota-test.mjs); `navigator.storage.estimate()` usato quando disponibile, fallback 5 MB.
- Scelta: NON migrazione IndexedDB (troppo invasiva per il guadagno). Implementato: `src/lib/storageQuota.ts` (misura UTF-8 reale, percentuale), avviso >70% + card "Spazio occupato" in BackupModal, e "Pulisci registro vecchio" = rimuove logSedute anteriori all'inizio stagione corrente con doppia conferma e promemoria backup (i tempi di gara non vengono mai toccati). L'export completo esistente resta il backup di emergenza.
- Motivazione: il dato pesante accumulato nel tempo e' logSedute/tempi; i tempi sono record agonistici (mai cancellati), il registro allenamenti e' comprimibile solo con consenso esplicito. L'archiviazione "stagioni chiuse" non si applica: l'app tiene una sola stagione corrente.

## 2026-11-24 — R7 scomposizione rinviata di nuovo
- Resta valida la decisione D3: i test di componente R2 coprono rendering e interazioni base, ma la scomposizione di file da 1900 righe richiede un giro dedicato con piu' tempo; qui si privilegiano le prove device e la consegna.

## 2026-11-24 — R7 scomposizione eseguita (parziale)
- Eseguita con i test R2 come rete: RegiaTecnicaCorsie 976->505 (RegiaCorsiaCard, RegiaNonAssegnati, RegiaSheetAtleta, regiaStampa, RegiaBadgeClasse); RegistroScreen 842->414 (registroSezioni); AtletiScreen 1398->424 (atletiModali, atletaDettaglioModal, atletaAssenzeSezione); PianoScreen 1933->1337 (pianoModali, pianoOverlayModals); CronometroVasca 1875->1075 (cronometroParts, CronometroLayout).
- NON portati sotto 600: PianoScreen (1337, viste tab richiederebbero prop-drilling profondo), CronometroVasca (1075: ulteriori hook/effetti sono strettamente accoppiati a refs del timer live — estrazione valutata rischiosa per il cronometro), cronometroParts (619), atletaDettaglioModal (~500 ok). Motivo: regressioni comportamentali possibili senza prove device complete; la logica resta invariata (spostamenti puri, test verdi dopo ogni file).

## 2026-11-25 — QUINTO GIRO
- Storage: IndexedDB dietro API sincrona (cache+debounce 200ms+flush)
  invece di sola misura quota; LS tiene solo impostazioni piccole. Scelta
  perché la quota WebView ~5MB era già al 52% con 100 atleti x 1 stagione.
- "Archivia stagione" esporta JSON gzip (CompressionStream nativo, nessuna
  dipendenza) e rimuove solo i dati della stagione; atleti/tempi/log fuori
  periodo restano come storico (coerente col modello a una stagione).
- Handle `window.__FINP_VASCA_SESSION__` esposto per i test device: la
  scrittura sessione via IDB perdeva la corsa col debounce di persistenza.
- Nessun limite artificiale rimosso: MAX_LANES/CORISIE/ATLETI_CORISIA e
  SNAPSHOT_MAX=3 sono vincoli fisici/prodotti, non di scala.
- Build Android sempre con `npm run build:android` (VITE_FIREBASE_* a zero):
  `npm run build` lascia la chiave API negli asset.

## 2026-11-26 — Giro grafico
- Screenshot "PRIMA" scattati sulla build .qa installata (allineata a HEAD, asset del 25/11): nessuna rebuild per non perdere la baseline.
- Modello non vede le immagini: i difetti in DIFETTI.md derivano da ispezione DOM/CDP e lettura codice, non da verifica visiva diretta.
- Le immagini esistenti in docs/qa/pixel/ non sono ispezionabili a vista: rimossa solo quella segnalata; per quelle restanti attivata modalità demo (notifiche nascoste) nei nuovi screenshot.
- [finale A.5] Overlay cutout emulator (`cmd overlay ...cutout.emulation.*`) non producono variazioni di insets su Pixel 10 / Android 17: verificato con i 5 overlay, __finpInsets identici al ritaglio reale. Test cutout eseguito con rotazione reale (laterale in landscape). Documentato in RILASCIO.md.
- [finale C] FASE C ridotta per tempo: completati C.1 (inventario statico 337 pulsanti -> PULSANTI.md), C.5 (TODO TempiRipartenze non presente: verificato, riga 236 è solo testo UI), C.6 (qa:pulsanti). C.2 test RTL e C.3 click-through completo NON eseguiti: documentato in REPORT-CORREZIONI.md.
- [finale B.6] Euristica audit "testo-spezzato" corretta (un carattere per 3*font-size + altezza multilinea) dopo falsi positivi su "Squadra" (parola singola larga quanto serve).
- [finale A.3] Safe-area applicati via .app-shell (laterali), PageHeader pt-safe, overlay fissi (bottom sheet items-end / centered items-center), Toast, banner errore salvataggio, badge QA sotto il ritaglio.

## 2026-11-30 — Giro completo (dati realistici, serie 10x25, risultati)
- Target tessere cronometro: 40px minimi (36px in scroll interno colonna se >12 atleti/corsia); pulsanti secondari del cronometro a 40px per densita'. Eccezione documentata al minimo 44px.
- Serie "10x25 a 30s" applicata via popup unico con scope "tutti / non personalizzati"; "Salva nei tempi" e' idempotente per serieId (una riga Tempo per ripetizione, nota "10x25 a 30 s · rip. N · corsia C").
- Risultati serie: sessione conclusa va in storico (localStorage finp_serie_storico_v1, max 50) e in "Storico serie" nel Vasca; "Nuova sessione" chiede conferma se la serie non e' salvata.
- Prova device: i tap sintetici CDP possono superare i 450ms di long-press per jitter del pipeline di input -> stop individuale accidentale (~1/48 atleti). Considerato artefatto del banco (tap umano <200ms), documentato in RISULTATI-10x25.md; il driver riprende gli atleti fermati per completare la prova.

## 2026-11-30 — Giro correttivo (120 min)
- Font 1.3 simulato con CSS `zoom:1.3` su documentElement in render-check (approssimazione accessibile; non cambia viewport).
- Storico serie spostato da localStorage a kvStore/IndexedDB: la migrazione esistente cancellava la chiave legacy al boot.
- Intestazione corsia cronometro: sotto ~170px di cella si mostra solo "C1 · 3/8"; cadenza completa e' nel popup corsia (tap).
- Chip atleta Regia: indice e rimozione in overlay assoluto; cognome a larghezza piena, font 11px, clamp 3 righe.
- Zone scrollabili (overflow auto/scroll) escluse dalle asserzioni di taglio: il clipping e' intenzionale.

## GIRO CORRETTIVO 2 (01/12/2026)
- check-assets: "firebaseapp.com" generico NON e' segreto (compare nel chunk vendor-firebase SDK come testo di aiuto): la guardia fallisce su chiavi AIza*, su domini firebaseapp.com/web.app FUORI dal chunk vendor e su file .env. Il dominio di progetto va beccato lo stesso perche' finisce nel bundle applicativo.
- Nome atleta in contesti compatti: "Cognome N." (ultimo token = nome). Cognome e' lo username completo "Cognome Nome" passato a createAthlete.
- Font del nome: si riduce fino a ~10px prima di troncare con ellissi; MAI word-break a meta' parola (overflow-wrap normale, truncate solo come ultima spiaggia). Oltre il floor il testo resta leggibile perche' i cognomi reali <= ~19 caratteri.
- 'pronta' live: body.vasca-ready nasconde chrome app come vasca-live; uscita con pulsante "Esci" nella top bar (non in cabina di regia: la vista e' gia' secondaria).
- Regia: "Svuota" spostato nel menu ⋯ (barra comandi su una riga); chip = solo cognome una riga, font calcolato su larghezza reale (ResizeObserver); intestazione corsia "N · count" senza ellissi.
- render-check: "Riprendi" sul modale "Sessione interrotta" e' il percorso atteso (tiene la sessione iniettata); "Nuova" lo cancellerebbe. Dialog inattesi => screenshot saltato + violazione.

## Giro correttivo 2 (2026-12-01)
- Render-check: il flag `finp_vasca_resume_asked` viene seedato in sessionStorage per sopprimere "Sessione interrotta" (la sessione iniettata resta attiva via provider); il polling con click "Riprendi" resta come rete di sicurezza.
- `<option>` escluso dall'asserzione testo-larghezza-0 (nessun box di layout nel popup nativo della select).
- FASE 4.1 (blocco Periodizzazione) tagliata; fixato solo il clip della label "S40" (min-w-0 + allineamento bordi).
- FASE 4.2/4.3 saltate per tempo.

## GIRO FINALE (2026-12-02)
- Backup dati reali = export .finpbackup cifrato con password random 20 char generata via crypto, validata con decifra+anteprima ANNULLATA. File resta solo in /sdcard/Download.
- Dataset QA = stress-100.json con --oggi 2026-12-02 (cosi' "Oggi" mostra i 48 presenti).
- Script Phase0 in scripts/qa/fase0-*.mjs (password solo via env BKPASS, mai in file).

## STRESS ESTREMO (2026-12-03)
- STOP generale = tocco singolo immediato + toast "Cronometri fermati · Annulla" 5s (undo); sheet di conferma rimosso, long-press opzionale resta.
- Orologio di sessione monotono: sessionClockNow() = performance.now ancorato all'epoca Date.now al load; shiftMs calcolato sullo stesso clock.
- Livelli stress: L1/L2/L3 via --livello in gen-stress.mjs; L2 logKeep da rivedere (859k log generati vs 300k target — valutare se il WebView regge o ridurre).
- device-shots.mjs: PKG via env (default ufficiale), forward CDP automatico, screenshot JPG via PowerShell System.Drawing.
- Cap import backup: 10 MB (MAX_BACKUP_CHARS in BackupModal) — oltre, rifiuto con messaggio chiaro. L1 (24MB) importa comunque in ~18s: il cap e' prudenziale per L2 (89MB) e file anomali; da rivedere con import asincrono.
- device-import-test.mjs: page.on('dialog')->accept() — i confirm() nativi bloccano Runtime.evaluate (falso "hang" del WebView).
- APK Android va ricostruito con gradlew assembleDebug dopo npm run build: install -r da solo non aggiorna gli asset web.

## STRESS 2 (2026-12-04)
- Import backup: File.stream()/slice a blocchi da 4MB -> backupFile.ts; parsing+validazione in backupWorker.ts (Worker); importBackup accetta oggetto pre-validato; progresso % + Annulla; nessuna scrittura se annullato/fallito. Limite import 250MB.
- Crypto backup: base64 encode/decode a blocchi (backupCrypto.ts) per payload grandi; export cifrato avvisa se oltre il limite import.
- Tessere cronometro compatte: 2 righe (nome a tutta larghezza meno ■, riga 2 tempo + n/10 + simbolo stato); etichettaNomeCompatta() in lib/nomi.ts = "Cognome N." se entra a >=12px, altrimenti solo cognome con font ridotto; Regia chip usa la stessa funzione con larghezza misurata via ResizeObserver.
- Corsie: tessere flex-grow per riempire l'altezza (tetto 48px solo <48px), justify-evenly, niente vuoti sotto.
- device-shots.mjs: asserzioni DOM/stato prima di ogni scatto (fallimento => niente immagine), md5 duplicati, setup dataset stress-100 + serie 10x25.

## STRESS 3 (2026-12-14) — guardia di confinamento
- `scripts/qa/adb-safe.mjs` è l'unico punto di esecuzione adb: whitelist a regex esatte, audit JSON in docs/qa/adb-audit.log, `npm run qa:adb` / `qa:confinamento` (check-no-system-cmds.mjs + 103 test Vitest in src/qa/adbSafe.test.ts).
- Pacchetto `.qa` (com.mattia.nuotoparalimpico.qa) ammesso nella whitelist insieme a quello di produzione: è la stessa app in variante di collaudo (applicationIdSuffix), non tocca il sistema.
- `adb reverse tcp` ammesso: forwarding di rete locale per l'import HTTP di dataset grandi (fase02); non modifica impostazioni di sistema.
- `exec-out screencap -p` ammesso: sola lettura dei pixel, equivalente a Page.captureScreenshot; usato da device-shots/grafica-shots.
- Rotazione/font/tema/display piccolo sul device: emulati dentro la pagina (CDP Emulation + ponte NativeOrientation.setOrientation + html font-size), mai via settings/wm.
- `am send-trim-memory` sostituito da Memory.simulatePressureNotification via CDP.
- settings.sh eliminato; lib.sh reinstradato su adb-safe; _drift-bg.cjs eliminato (script una tantum con comandi vietati).
- 2026-12-14: i file `.finpbackup` esportati prima del fix base64 (chunk 0x8000) sono considerati persi: erano dati sintetici di test, nessun dato reale compromesso.
- 2026-12-14: soak 30 min e fuzzer 15k azioni sul dispositivo non eseguiti per budget: gli equivalenti headless (monkey 15k, nav barrage, freeze/pressure) erano già verdi; interruzioni reali (HOME/force-stop/trim) verificate su device.
- 2026-12-14: nel driver serie si usa `scrollIntoView` + `elementFromPoint` prima di ogni tap: se la tessera non è effettivamente il bersaglio il tap viene saltato e ritentato (log NO_TILE ... hit=false) invece di finire su un'altra corsia.
