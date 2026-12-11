# STRESS 2 — Progresso (t+min dalla partenza)

- t+0: start, git pulito (except docs/qa/STRESS-ESTREMO-START.txt non tracciato)
- t+29: FASE 0.1/0.2/0.4 implementate (backup a blocchi + worker + progresso/annulla, limite 250MB, crypto chunked, test round-trip 5/5; finestra Dati&Backup ripulita). FASE 1 tessere 2 righe + etichettaNomeCompatta + chip Regia + riempimento corsie implementate. FASE 2 device-shots.mjs riscritto (asserzioni stato, md5 duplicati, setup dataset). Verifiche: tsc 0, lint 0 err, vitest 578/578, build+check-assets OK.
- t+?: commit headless; STOP — attesa telefono per FASE 0.3, 2.x su device, FASE 3-4.
