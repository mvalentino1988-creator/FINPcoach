# RISULTATI — Serie 10×25 a 30 s (48 atleti, app ufficiale)

Data: 2026-12-03 · Device: Pixel 10 (frankel) · App: com.mattia.nuotoparalimpico (debug build, `adb install -r`)
Script: `scripts/qa/device-serie-10x25.mjs` (PKG=com.mattia.nuotoparalimpico) · Dataset: backup-48 (48 atleti, 6 corsie × 8, data/overrideSedute riallineati a oggi)

## Esito

| Metrica | Valore | Budget | Esito |
|---|---|---|---|
| Lap totali | 480/480 (48 atleti × 10) | 480 | OK |
| Tocchi persi | 0 | 0 | OK |
| Errore lap p50 | 94 ms | — | OK |
| Errore lap p95 | 2445 ms | — | da annotare* |
| Errore lap max | 6723 ms | — | da annotare* |
| Cadenza partenza | 42/42 entro ±150 ms | 100% | OK |
| Latenza tocco→frame p50/p95 | 12 / 14 ms | — | OK |
| Frame lenti | 0 / 120 | 0 | OK |
| Errori console/page | 0 / 0 | 0 | OK |
| Memoria PSS | 260 → 294 MB (+33 MB / ~7 min) | <50 MB | OK |
| Salvataggio tempi | 0 → 480, idempotente 480 → 480 | — | OK |
| Risultati auto | aperti da sola a fine serie | — | OK |

\* p95/max elevati: atleti con tempo di nuoto simulato > ripartenza (accumulo di " dovuto") — atteso nel test, non un difetto: l'errore misura il ritardo del tocco rispetto al tempo target, e il driver anticipa di soli 55 ms.

## Note

- `resumesAccidentali: 2` — eventi di ripresa automatica registrati durante la serie (auto-anchor), da tenere d'occhio in FASE 3.
- `storico: null` — la verifica storico del test non ha trovato la chiave attesa; verificare in FASE 2/3 se lo storico serie persiste davvero dopo FINE.
- STOP/RIPRENDI/FINE: la prova ha eseguito FINE a fine serie con salvataggio automatico dei tempi (480 record, idempotente). STOP singolo + toast verificato in `cronometroStop.test.tsx` e render-check.
- Screenshot: `docs/qa/serie10x25/serie10x25-portrait-{pronto,live-1min,live-4min,risultati}.jpg`.
