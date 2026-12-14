# Checklist telefono — prove da fare sul Pixel (FASE 5)

Eseguite dall'agente via `adb-safe` + CDP dentro la sola WebView dell'app.
Prerequisito: Pixel collegato, debug USB attivo, `adb devices` → "device".

## 0. Preparazione
- [ ] `adb devices` → dispositivo autorizzato
- [ ] `npm run build` + `./gradlew :app:assembleDebug` (o `npm run build:android`)
- [ ] `node scripts/qa/adb-safe.mjs install -r app/build/outputs/apk/debug/app-debug.apk`
- [ ] `node scripts/qa/adb-safe.mjs shell am start -n com.mattia.nuotoparalimpico/.MainActivity`
- [ ] `adb forward tcp:9222 localabstract:webview_devtools_remote_<pid>`
      (via adb-safe) e verifica che il bundle servito coincida con `dist/`
      (hash di `index-*.js` via CDP)

## 1. Import dataset
- [ ] STANDARD (stress-100.json, ~4 MB): tempo import, nessun errore
- [ ] L1 (~24 MB): tempo import, PSS, cold start
- [ ] L2 (~89 MB): import riuscito O rifiuto con messaggio chiaro, dati intatti
- [ ] Logcat senza eccezioni; `dumpsys meminfo` per PSS

## 2. Screenshot dispositivo
- [ ] Tutte le schermate/stati con asserzioni di stato e controllo md5
      → `docs/qa/schermate/dispositivo/` + INDICE.md
- [ ] Asserzioni geometriche su font reali e variabili `--safe-*`/`--cutout-*`
      del ponte nativo

## 3. Serie 10×25 a 30 s — 48 atleti (6×8)
- [ ] Tocchi reali CDP (Input.dispatchTouchEvent), tempi variati
- [ ] STOP/RIPRENDI/FINE, Risultati, salva nei tempi, storico
- [ ] Errore lap misurato in pagina: p50/p95/max (obiettivo p95 < 200 ms)
- [ ] Nessun lap perso; frame lenti (gfxinfo); PSS
- [ ] Landscape (ponte setOrientation) e CPU throttle 4×

## 4. Interruzioni (sole voci consentite)
- [ ] force-stop + riavvio con sessione in corso → sessione recuperata
- [ ] Page.setWebLifecycleState frozen/active → "partenza recuperata"
- [ ] Memory.simulatePressureNotification
- [ ] Esportazione backup (semplice + cifrato) → `adb pull` del file da
      /sdcard/Download, verifica, round-trip reimport con conteggi uguali
- [ ] Stampa nativa senza eccezioni

## 5. Sessione lunga
- [ ] 30 min continua: campioni ogni 30 s di PSS, timer vs performance.now,
      nodi DOM, frame lenti — obiettivo deriva < 100 ms, memoria < +50 MB

## 6. Fuzzer in pagina
- [ ] 15.000 azioni casuali (seme fisso) solo su elementi interattivi:
      zero eccezioni, zero ErrorBoundary, logcat pulito

## 7. Chiusura
- [ ] Correzioni + rebuild + reinstall + ripetizione prove fallite
- [ ] L'utente può scollegare il telefono; nessuna impostazione di sistema
      modificata (verificato: il confinamento le vieta)
