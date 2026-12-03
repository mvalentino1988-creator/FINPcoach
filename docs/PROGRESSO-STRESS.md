# PROGRESSO STRESS ESTREMO — "CASO PEGGIORE POSSIBILE"

Inizio: START.txt in docs/qa/STRESS-ESTREMO-START.txt. Budget 240 min.

| t+min | Passo | Esito |
|-------|-------|-------|
| ~14 | 0.1 lint Layers rimosso | 0 errori, 9 warning |
| ~14 | 0.2 START.txt git rm + gitignore | ok |
| ~14 | 0.3-0.4 tessere: riga2 tempo nowrap formato corto, n/10 a destra o in r1, data-fmt short/full | implementato |
| ~14 | 0.5 STOP tocco singolo immediato + toast Annulla 5s, test RTL aggiornati | 3/3 verdi |
| ~30 | 0.6 render-check: +stato ferma, +assert tempo-a-capo | 0 violazioni, pushato |
| ~50 | 2.1 gen-stress --livello L1/L2/L3 | L1 62k log/20k iscr/23MB; L2 859k log/87MB (logKeep da ridurre); L3 caos ok, validaBackup ok |
| ~55 | 3.4 orologio monotono sessionClockNow (performance.now ancorato) | test dedicato verde |
| ~60 | 4.2 XSS: escapeHtml in stampe, csvCell anti formula-injection | test cn.test.ts verde |
| ~65 | FASE1 script device-shots.mjs scritto (in attesa telefono) | non eseguito |
| ~75 | FASE1 device-shots.mjs + PKG env su device-*.mjs | script pronto |
| ~80 | Verifica completa pre-telefono: tsc/lint(0 err,9 warn)/vitest 564/564/build/check-assets/qa:render 0 viol/qa:matrice/qa:pulsanti | tutto verde |
| ~95 | FASE1 device: inject-backup-idb (48 atleti), device-shots 36 scatti | 0 violazioni dopo fix assert scrollabile |
| ~115 | FASE1 screenshot completati + INDICE.md | 36/36, 0 violazioni |
| ~120 | FASE1 serie 10x25: fix dataset (data+overrideSedute->oggi), 48 atleti in corsia | prova in corso |
| ~125 | Serie 10x25 COMPLETATA: 480 lap, 0 persi, p50 94ms, 0 errori, PSS +33MB | RISULTATI-10x25.md |
| ~160 | FASE2 import L1: "blocco" = confirm() nativo non gestito dallo script, NON bug prestazioni | BLOCCHI.md |
| ~185 | Fix limite sicurezza: cap 10MB in BackupModal + dialog handler in device-import-test | in corso verifica |
| ~200 | Trovato APK stale (Dec 2): install -r installava vecchio bundle — asset web non implica nuovo APK | gradle assembleDebug eseguito |
| ~208 | APK nuovo installato, bundle verificato (cap attivo), L3 in import | CONSEGNA |
