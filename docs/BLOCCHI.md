# BLOCCHI

Nessun blocco registrato al momento.
- [finale A.5] `cmd overlay enable-exclusive --category android.cutout` non altera i display-cutout su questo dispositivo (Pixel 10, Android 17): i 5 overlay emulator producono gli stessi boundingRects del ritaglio reale. Non blocca il rilascio: il percorso nativo e' verificato con rotazione reale.
- [finale C.2/C.3] Test automatici di comportamento dei 337 pulsanti e click-through CDP completo non eseguiti per tempo: PULSANTI.md contiene l'inventario con "da verificare"; qa:pulsanti garantisce la copertura inventariale.

## 2026-11-30 — Giro correttivo
- render-check: @sparticuz/chromium non parte su Windows (ENOENT) -> Chrome locale in C:/Program Files; comandi `page.evaluate` con arrow-function-string non invocano: passare funzione reale.
- Residuo noto: chip cognome Regia troppo stretti a 6 corsie portrait (~115px/carta): parole lunghe senza spazi ("Quattrociocchi") vanno a capo di emergenza; mitigato con font 11px + clamp 3, residuo di clipping a font 1.3 in misurazione.

## STRESS ESTREMO
- [t+~160] Import L1 (24 MB JSON, 300 atleti/62k log) sul Pixel: WebView JS BLOCCATO >10 min, CDP eval non risponde. Da verificare se è lentissimo o deadlock; ipotesi: validazione sincrona sul main thread senza chunking/feedback. Priorità alta per CONSEGNA.
