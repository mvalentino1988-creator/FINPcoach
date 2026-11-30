# RISULTATI-10x25 — prova device serie 10×25 a 30 s

Build: `.qa` (com.mattia.nuotoparalimpico.qa) con dataset stress-100 realistico (100 atleti, nomi veri).
Setup: 48 atleti reali su 6 corsie × 8, serie applicata dal popup UI (preset "10×25 a 30 s": target 10 ripetizioni, ripartenza 30 s, intervallo di partenza 5 s, scope "tutti"). Ogni nuotata simulata con tempo vero 15–37 s (>=6 atleti oltre 30 s) e chiusa con `touchscreen.tap` reale via CDP. Dati grezzi: `docs/qa/serie10x25/risultati-*.json`, log in `scripts/qa/out/serie10x25-*.log`.

## Portrait (font 1.0)

| Metrica | Valore | Esito |
|---|---|---|
| Atleti × ripetizioni | 47×10 + 1×2 (stop accidentale, vedi sotto) = 472 lap | parziale |
| Atleti completati (fermo) | 48/48 | ok |
| Apertura automatica Risultati | sì | ok |
| Errore per lap vs "vero" | p50=139 ms, p95=1928 ms, max=3738 ms, 30/472 oltre 150 ms | da migliorare |
| Cadenza di partenza (5 s) | 42/42 entro ±150 ms | ok |
| Tocchi persi | 0 | ok |
| Errori console/pageerror | 0 / 0 | ok |
| Frame lenti (gfxinfo) | 0/120 nel campione | ok |
| Latenza tocco→frame (rAF) | p50=12 ms, p95=27 ms | ok |
| Memoria PSS | 295→292 MB (stabile) | ok |
| "Salva nei tempi" | tempi 4536→5008 (+472), idempotente al secondo tentativo | ok |
| Storico serie | 2 voci dopo 2 run | ok |

## Landscape

| Metrica | Valore | Esito |
|---|---|---|
| Lap registrati | 440 (atleti con stop accidentale, vedi sotto) | parziale |
| Atleti completati | 48/48 | ok |
| Apertura automatica Risultati | sì | ok |
| Errore per lap | p50=221 ms, p95=3211 ms | da migliorare |
| Cadenza di partenza | 42/42 entro ±150 ms | ok |
| Tocchi persi / errori | 0 / 0 | ok |
| Latenza tocco→frame | p50=12 ms, p95=21 ms | ok |
| "Salva nei tempi" | tempi 5008→5448 (+440), idempotente | ok |

## Font 1.3

| Metrica | Portrait 1.3 | Landscape 1.3 | Esito |
|---|---|---|---|
| Lap registrati | 480/480 | 480/480 | ok |
| Atleti completati | 48/48 | 48/48 | ok |
| Apertura automatica Risultati | sì | sì | ok |
| Errore per lap vs "vero" | p50=97 ms, p95=510 ms, max=1189 ms | p50=76 ms, p95=345 ms, max=671 ms | ok |
| Cadenza di partenza (5 s) | 42/42 entro ±150 ms | 42/42 entro ±150 ms | ok |
| Tocchi persi | 0 | 0 | ok |
| Resume accidentali | 0 | 0 | ok |
| Errori console/pageerror | 0 / 0 | 0 / 0 | ok |
| Frame lenti | 0/120 | 0/120 | ok |
| Latenza tocco→frame | p50=13 ms, p95=38 ms | p50=13 ms, p95=25 ms | ok |
| Memoria | 302→303 MB | 264→301 MB | ok |
| "Salva nei tempi" | 5448→5928, idempotente | 5928→6408, idempotente | ok |

(vedi `risultati-portrait-font13.json` e `risultati-landscape-font13.json`)

## Note e anomalie

- **Stop individuali accidentali**: in entrambe le run 1–5 atleti su 48 sono stati fermati da una pressure >450 ms (soglia long-press = stop individuale) causata dal jitter del pipeline di input CDP sotto carico di tap. Tap reale utente <200 ms: considerato artefatto del banco, non un difetto utente. L'harness riprende gli atleti (`resumesAccidentali` nel JSON). Le ripetizioni successive sono state completate regolarmente.
- **Errori di lap >150 ms**: concentrati in cluster quando più atleti della stessa corsia diventano dovuti nello stesso ciclo di polling (~90 ms) e i tap vengono serializzati; la coda di attesa del tap produce errori positivi (mai anticipati: min=-10 ms). Suggerimento se serve precisione assoluta: il bottone "LAP GENERALE" esiste già per l'uso reale.
- L'app in landscape ha mantenuto l'orientamento scelto dal proprio algoritmo (i tap sono stati eseguiti sulle tessere effettivamente visibili).

## Screenshot

In `docs/qa/serie10x25/shots/`: `serie10x25-{portrait,landscape}-font13-{pronto,live-1min,live-4min,risultati}.png` (corsa con font 1.3, la più severa).
