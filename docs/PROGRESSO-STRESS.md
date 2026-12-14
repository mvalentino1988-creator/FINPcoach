# STRESS 2 — Progresso (t+min dalla partenza)

- t+0: start, git pulito (except docs/qa/STRESS-ESTREMO-START.txt non tracciato)
- t+29: FASE 0.1/0.2/0.4 implementate (backup a blocchi + worker + progresso/annulla, limite 250MB, crypto chunked, test round-trip 5/5; finestra Dati&Backup ripulita). FASE 1 tessere 2 righe + etichettaNomeCompatta + chip Regia + riempimento corsie implementate. FASE 2 device-shots.mjs riscritto (asserzioni stato, md5 duplicati, setup dataset). Verifiche: tsc 0, lint 0 err, vitest 578/578, build+check-assets OK.
- t+?: commit headless; STOP — attesa telefono per FASE 0.3, 2.x su device, FASE 3-4.
- t+62: FASE 0.3 device — fix worker backup (Vite inline data: URL non supportato dai module worker -> ?worker emit asset vero, backupWorker-40r7mMVG.js). L1 24MB: IMPORT_FATTO ~3.5s, cold start 1.5s. L2 89MB: IMPORT_FATTO ~51s (let+valid 20.5s), atleti=500 log=311k tempi=65k, cold start 2.0s, picco RSS ~1038MB (proxy PSS, sopra obiettivo 700MB — nessun crash/blocco, feedback UI "Lettura file %"+"Validazione dati" verificato). device-shots.mjs fix: input+change event, PSS multi-process.
- t+~95: FASE 2 completata su device — 40/40 scatti con asserzioni OK, 0 duplicati md5, INDICE.md aggiornato; vecchie 49 immagini duplicate eliminate. Commit e36df3d.
- t+~100: FASE 0.3 riverificato dopo rebuild+install (bundle index-BdrRdTr-.js, hash OK via CDP): L1 24MB IMPORT_FATTO 5.7s picco PSS 824MB; L2 89MB IMPORT_FATTO 7.1s picco PSS 1215MB (sopra obiettivo 700MB — documentato); cold start <3s; stress-100 4MB 4.5s.
- t+~110: FASE 3.1 raffica: 714 tocchi CDP in 92s (6/s target, doppi 102, LAP GENERALE 12, STOP/RIPRENDI 8 cicli, ANNULLA 30), 104 lap, 0 pageerror, timer 118 campioni monotoni. Sessione serie 10x25 40 atleti.
- t+~112: FASE 3.4 precisione lap IN PAGINA: __tapDelays p50=10.5ms p95=19.8ms max=27.5ms (n=93) — il p95 2445ms precedente era latenza adb/CDP, non l'app. Nessun fix necessario.
- t+~118: FASE 3.5 monkey seed 5678: 15000 eventi 35.6s, 0 FATAL/ANR/crash. seed 999 in corso.
- t+123: CONSEGNA completata — verifica finale tsc=0 lint=0err/9warn vitest 578/578 build+check-assets OK qa:render 0 violazioni qa:matrice 276 qa:pulsanti 404 OK; pull --rebase pulito, push de9857c. Nessuna impostazione di sistema modificata (nulla da ripristinare).
- t+~35: FASE 1.2 guardia confinamento: adb-safe.mjs (whitelist+a+audit), check-no-system-cmds (qa:confinamento), 103 test adbSafe, migrazione script device (niente settings/wm/input/monkey/KEYCODE; rotazione+font via CDP/ponte), eliminati settings.sh/_drift-bg.cjs. tsc/lint/test pending.
- t+~60: FASE 2 verificata (gen-stress STANDARD ok, meta.simulato+conferma+snapshot già implementati). FASE 3.7 qa:render 0 violazioni, qa:matrice 276, qa:pulsanti 404. FASE 4: MANUALE-ALLENATORE, CHECKLIST-TELEFONO, PROVE-MANUALI-UTENTE scritti; versione 0.3.1/versionCode 3; build web OK; gradle assembleDebug in corso.
- t+~75: FASE 5.1 device: bundle index-d1KUtrNu.js verificato via CDP (hash ok), APK install -r. Import STANDARD ~15s.
- t+~90: FASE 5.2 import L1 24MB ~17s (300 atleti), L2 89MB 46s (500 atleti, PSS picco 1280MB). device-shots 40/40 asserzioni OK, 0 duplicati.
- t+~100: FASE 5.4 serie 10x25 portrait 48 atleti: 450 giri, 45 completati, 20 tocchi persi, lapError p50=81ms p95=992ms, 0 errori. 3 atlete corsia 6 a 0 giri = artefatto driver (tile fuori viewport), tap manuale reale OK.
- t+~110: FASE 5.5 interruzioni OK (HOME x3, force-stop x2, trim); rotazione via ponte verificata 411x923<->923x411. Backup cifrato export ok ma round-trip FAIL.
- t+~120: DIFETTO CRITICO trovato: b64encode chunk 0x8000 non multiplo di 3 -> .finpbackup >48KB illeggibile. Fix 0xC000 + test regressione. Rebuild+install, export->pull->decifra Node OK->reimport IMPORT_FATTO.
- t+~125: fix driver serie (scrollIntoView+elementFromPoint) e fix device-backup-test (button card). Serie landscape rilanciata dopo fix overlay "Sessione interrotta" (backdrop senza role=dialog blocca tutti i tap).
