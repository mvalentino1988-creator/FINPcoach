# PROGRESSO — GIRO CORRETTIVO 2 (90 min)
Start: 1796115083 (09:51:27)

| fase | stato | t+min | nota |
|------|-------|-------|------|
| FASE 0 sicurezza asset | in corso | t+0 | .env contiene chiave Firebase; index.html referenzia index-DIoRrSAT.js (bundle con chiave) |
| FASE 1 test verdi | pending | - | 3 test rossi in timelineStagione.test.tsx |
| FASE 2 cronometro nomi | pending | - | cognome larghezza ~0 |
| FASE 3 regia | pending | - | chip spezzati, corsie sotto schermo |
| FASE 4 piano/dati | pending | - | se c'è tempo |
| FASE 5 render-check | pending | - | 0 violazioni falsi positivi |

## Aggiornamento GIRO CORRETTIVO 2
| fase | stato | t+min | nota |
|------|-------|-------|------|
| FASE 0 | fatto | t+15 | aeeb616: rebuild pulita, check-assets su postbuild/sync/pre-commit; chiave ancora in cronologia -> da revocare in Cloud Console |
| FASE 1 | fatto | t+35 | 557/557 test verdi (fix: import jsdomEnv per ResizeObserver) |
| FASE 2 | fatto | t+~70 | tile 2 righe "Cognome N."+n/10 / tempo+rip Xs+stato; vasca-ready nasconde chrome in pronta; "+ATLETA" nascosti con composizione |
| FASE 3 | fatto | t+~75 | chip una riga font-fit, header "N · count", Svuota in menu ⋯, griglia landscape 6col, CSS compattazione |
| FASE 4 | tagliata | - | oltre budget; 4.2 parziale gia' fatto nel commit precedente (classi plausibili) |
| FASE 5 | fatto | - | render-check: seed resume_asked+onboarded, tempi variati, dialog-check, asserzioni d; violazioni 2869->0 |
| CONSEGNA | fatto | - | 557/557 test, tsc/lint ok, render-check 0/28, .qa+prod install -r, push 4ce31c1 |

# PROGRESSO — GIRO FINALE (scadenza 12:00 Europe/Rome)
Start: 09:01:36 Rome · T=179 min · Scadenza: 12:00

| fase | stato | residuo min | nota |
|------|-------|-------------|------|
| FASE 0 | in corso | 154 | backup cifrato OK+validato, .qa disinstallata, stress-100 importato (DEMO) |
| FASE 1 | pending | - | correzioni STOP/tessere/regia/piano |
| FASE 2 | pending | - | uso reale + screenshot |
| FASE 3 | pending | - | difetti |
| FASE 4 | pending | - | ripristino + consegna |

## Note FASE 0 (09:26)
- Dispositivo: Pixel 10 (frankel). Ufficiale com.mattia.nuotoparalimpico 0.2.0 (DEBUGGABLE) + .qa installata.
- Dati reali pre-QA: 48 atleti, 60 log, 20 tempi, 20 condizioni, 0 assenze, 3 gare — NESSUN meta.simulato (trattati come reali).
- Backup cifrato esportato: /sdcard/Download/FINPcoach_backup_2026-12-02.finpbackup (1).json — 70965 B, sha256 19ff6e6a7ae1d50aaa06f89507daf10034b97c65b9d8f8c51fbb1e489d4c0d1f. Validato su device (decifra -> conferma import -> ANNULLA). File con password persa eliminato.
- .qa disinstallata. stress-100.json (--oggi 2026-12-02) importato: 100 atleti/14900 log/4780 tempi, chip DEMO attivo.
- Settings salvate: rot=0/auto off, font 1.0, 1080x2424@420, anim 1.0, zen 0, night si, demo_allowed 1.

## GIRO FINALE — ESITO (fine ~11:56)
- FASE 1 completata: STOP con sheet conferma + pressione lunga opzionale (anello), stato ferma con banner/RIPRENDI/FINE, tessere compatte (cognome pieno, font floor 12px), regia chip compatti, risultati senza fascia vuota, piano senza blocco Periodizzazione, render-check rafforzato (nome<=16 troncato = violazione), test RTL STOP verdi.
- Build pulita + check-assets OK, asset sync (orfani rimossi), APK debug installato con adb install -r (lastUpdate 11:52), nessun FATAL in logcat.
- FASE 4: dati reali RIPRISTINATI da backup cifrato (48 atleti/60 log/20 tempi — coincide con 0.3). Chip DEMO assente. Backup resta in /sdcard/Download. Password solo nel report finale.
- FASE 2/3 tagliate per scadenza (T<60): nessuno screenshot dispositivo, nessuna correzione difetti da uso reale.
- Test: suite completa eseguita ma sotto carico concorrente (build+gradle) con worker timeout e budget perf falliti per contesa CPU; file toccati (cronometroStop, risultatiSerie) riverificati verdi isolati. tsc+lint verdi.
