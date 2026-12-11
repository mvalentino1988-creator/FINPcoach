# STRESS 2 — Progresso (t+min dalla partenza)

- t+0: start, git pulito (except docs/qa/STRESS-ESTREMO-START.txt non tracciato)
- t+29: FASE 0.1/0.2/0.4 implementate (backup a blocchi + worker + progresso/annulla, limite 250MB, crypto chunked, test round-trip 5/5; finestra Dati&Backup ripulita). FASE 1 tessere 2 righe + etichettaNomeCompatta + chip Regia + riempimento corsie implementate. FASE 2 device-shots.mjs riscritto (asserzioni stato, md5 duplicati, setup dataset). Verifiche: tsc 0, lint 0 err, vitest 578/578, build+check-assets OK.
- t+?: commit headless; STOP — attesa telefono per FASE 0.3, 2.x su device, FASE 3-4.
- t+62: FASE 0.3 device — fix worker backup (Vite inline data: URL non supportato dai module worker -> ?worker emit asset vero, backupWorker-40r7mMVG.js). L1 24MB: IMPORT_FATTO ~3.5s, cold start 1.5s. L2 89MB: IMPORT_FATTO ~51s (let+valid 20.5s), atleti=500 log=311k tempi=65k, cold start 2.0s, picco RSS ~1038MB (proxy PSS, sopra obiettivo 700MB — nessun crash/blocco, feedback UI "Lettura file %"+"Validazione dati" verificato). device-shots.mjs fix: input+change event, PSS multi-process.
