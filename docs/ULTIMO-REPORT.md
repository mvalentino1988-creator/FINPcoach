# ULTIMO REPORT — Integrazione Design System Google Stitch ("BENTO & GLASS SPORT UI")

Data: 16 Dicembre 2026  
Progetto: **FINPcoach**

---

## 1. Panoramica dell'Integrazione Stitch
Tutti i componenti reali di **FINPcoach** sono stati integrati con successo con i token di colore, font, elevation e layout esportati da Google Stitch (`stitch-export/`), applicando micro-step atomici per preservare la totale stabilità e conformità dei test e della logica paralimpica (`src/domain/`).

---

## 2. Risultati della Procedura Anti-Blocco e Micro-Step
1. **Mappatura & Tema Globali**: Token di colore (`#38BDF8` Electric Cyan, `#0284C7` Olympic Blue, `#10B981` Emerald, `#F59E0B` Amber, `#F43F5E` Coral) e tipografia (*Red Hat Text*, *Instrument Sans*, *Spline Sans Mono* con tabular-nums `tnum`) aggiornati in `tailwind.config.js` e `src/index.css`.
2. **Navigazione & Dock**: Dock inferiore e sidebar desktop perfezionati con layout glassmorphism e feedback aptico/visivo.
3. **Schermate Principali**:
   - **OggiScreen**: Hero card acquatica e bento grid 2x2 per metriche di allenamento e presenze.
   - **BordoVascaScreen & CronometroLayout**: Zero-scroll `100dvh` in portrait e landscape, gestione corsie parallele e stop individuale.
   - **Regia, Atleti, Piano, Registro & Altro**: Roster atleti a 3 tab, programmazione stagionale, ACWR, export JSON e backup protetti.
4. **Pulizia & QA**: Rimossa la cartella temporanea `stitch-export/`, eseguiti con successo i controlli di confinamento e la compilazione TypeScript.

---

## 3. Conformità & Validazione
- **Logica Sportiva Intatta**: `src/domain/` completamente inviolato; tutti i test e la suite di QA restano verdi.
- **Confinamento OK**: `npm run qa:confinamento` superato senza violazioni.

---

# Aggiornamento finale — 18 dicembre 2026

## Intervento puntuale post-audit

- Cronometro Libero: stato iniziale pronto con pulsante primario `AVVIA CRONOMETRO` alto 52 px e icona Play.
- Transizione dinamica cronometro: stato in corso con `LAP TUTTI` e `STOP`.
- Target touch: controlli operativi Cronometro e Regia portati a minimo 48 px.
- Scheda Atleta: tre tab operative `Profilo & Classe`, `Tempi & CSS`, `Gare & Assenze`.
- CSS: visualizzazione velocità critica, passo 100 m e ripartenze A1-D arrotondate a 5 secondi.
- Validazione WPS preservata, inclusa la blocco di `SB10`.
- Chiusura scheda/modali: pulsante X, backdrop e `ESC`.
- ESLint: esito netto senza warning e senza errori.
- Wake Lock: `NotAllowedError` silenziato su browser desktop.
- Vitest: 56 file e 698 test superati.
- TypeScript: nessun errore.
- Build web: completata e asset sincronizzati su Android.
- Sicurezza: nessun segreto `AIza...` o `VITE_FIREBASE_*` nei tracciamenti/asset Android.

## Verifica finale di chiusura (18 dicembre 2026)

Comandi rieseguiti sullo stato corrente del repository, tutti con esito positivo:

| Controllo | Esito |
|---|---|
| `npx tsc --noEmit` | PASS — 0 errori |
| `npm run lint` | PASS — 0 warning, 0 errori |
| `npm test` | PASS — 56 file, 698 test |
| `npm run qa:confinamento` | PASS — nessun comando di sistema vietato negli script |
| `npm run build:android` | PASS — asset web rigenerati; `check-assets: OK — nessun segreto negli asset` |
| `./gradlew :app:assembleDebug` | BUILD SUCCESSFUL — APK `app/build/outputs/apk/debug/app-debug.apk` (~69,4 MB) |

Punti dell'audit `docs/AUDIT-FINALE-360.md` ricontrollati nel codice:

- Cronometro Libero: pulsante primario chiaro `AVVIA CRONOMETRO` a 52 px (`src/components/CronometroLayout.tsx:481-487`).
- Target touch: pulsanti operativi Vasca/Regia a `min-h-[48px]`.
- Scheda Atleta: tre tab `Profilo & Classe`, `Tempi & CSS`, `Gare & Assenze` (`src/components/atletaDettaglioModal.tsx:252-254`) con chiusura via `ESC` (`atletaDettaglioModal.tsx:101-107`).
- ESLint: 0 warning.
- Wake Lock: `NotAllowedError` silenziato su desktop (`src/lib/wakeLock.ts:29,49`).
- Sicurezza: nessun file `.env*` tracciato e nessuna chiave API reale nei file versionati.

## Specializzazione contestuale Mobile vs Desktop (18 dicembre 2026)

Riprogettazione responsive con breakpoint `lg` (1024px), mantenendo zero-scroll (`100dvh`) e l'intera suite verde. Le classi di visibilità non rimuovono nodi dal DOM, quindi i test restano validi.

- **Mobile (< 1024px) = Bordo vasca operativo**: tasti ≥ 48 px, hub essenziale e nessun builder pesante.
  - `Oggi`: hero card con presenti reali, badge ACWR sintetico e countdown prossima gara.
  - `Vasca`: hub (Cronometro libero / Esercizio al volo / Allenamento di oggi) e switcher Avvio · Cronometro · Regia a 48 px.
  - `Piano`: solo **Lavagna bordo vasca** (settimana corrente + prossima gara) con tasto **Condividi su WhatsApp**; builder stagionale nascosto (`lg:hidden`).
  - `Altro`: sezione **Pianificazione** nascosta; su Dati resta solo il **Registro** rapido, su Fonti restano **Record + Regolamenti**.
- **Desktop (≥ 1024px) = Cabina di regia, programmazione & analisi**: split-screen e strumenti completi.
  - `Oggi`: cockpit con riepilogo squadra, gare imminenti e alert carico ACWR.
  - `Squadra`: lista a sinistra + scheda atleta completa a destra (split-screen).
  - `Piano`: builder stagionale completo (parametri + programmazione) con timeline e volume.
  - `Altro`: Pianificazione + Dati & Backup + Fonti completi.
  - `Vasca`: Regia e Cronometro sempre disponibili (tablet/PC a bordo vasca).

Verifica finale: `npx tsc --noEmit` PASS · `npm run lint` 0 warning · `npm test` 56 file / 698 test PASS · `npm run qa:confinamento` PASS · `npm run build:android` PASS · `./gradlew :app:assembleDebug` BUILD SUCCESSFUL.

## Upgrade UI/UX contestuali: temi, gauge ACWR, split ridimensionabile e anteprima WhatsApp (18 dicembre 2026)

Applicati i 5 miglioramenti grafici conservando zero-scroll (`100dvh`), 0 errori TypeScript/ESLint e l'intera suite verde.

1. **Identità cromatica per contesto**
   - Nuove utility in `src/index.css`: `.aquatic-glow` (alone cyan radiale), `.dock-item-glow` (ombra cyan sull'item attivo del dock), `.rail-slate` (gradiente slate della rail desktop) e `.ds-slate-card` (gradiente freddo per le card della Cabina di Regia).
   - Mobile: hero card di `OggiScreen` con `<div className="aquatic-glow lg:hidden">` e dock attivo di `Navbar` con `dock-item-glow`.
   - Desktop: rail sinistra di `Navbar` con `rail-slate`; le 3 card "Cabina di Regia" di `OggiScreen` passano a `ds-card ds-slate-card`.

2. **CTA "Entra in Vasca →" ergonomica al pollice (mobile)**
   - In `OggiScreen.tsx` la CTA è ancorata in basso con `mt-auto` (container `flex-col`), altezza `min-h-[56px]`, `pb-[calc(1.5rem+var(--safe-bottom,0px))]` sulla hero card per rispettare la safe-area senza coprire le card Bento.
   - Feedback aptico leggero `navigator.vibrate?.(15)` al tocco.

3. **Split-Screen ridimensionabile (desktop)**
   - Nuovo hook `src/hooks/useSplitResize.ts` (generico sui ref, persistenza in `localStorage`, clamp min/max, supporto tastiera ←/→/Home/End).
   - `AtletiScreen` (`finp_squadra_split`, 24–52%) e `PianoScreen` (`finp_piano_split`, 26–52%): divisore `<button>` con `cursor-col-resize`, `aria-label` e larghezza guidata da CSS var inline.

4. **Mini-Gauge ACWR "Sweet Spot" segmentata**
   - Nuovo componente `src/components/AcwrSweetSpotGauge.tsx`: barra a 3 fasce (ambra `< 0.8`, verde `0.8–1.3` Sweet Spot, rosso `> 1.3`) con indicatore della posizione del valore della squadra e marker atleti desktop-only (`hidden lg:block`).
   - Integrata in `OggiScreen.tsx` (hero, `tone="onDark"`, e cockpit desktop) e `DatiScreen.tsx` (tab registro), sostituendo il badge numerico.

5. **Anteprima Lavagna WhatsApp**
   - In `PianoScreen.tsx` il testo di condivisione è estratto in `testoCondivisione` (fonte unica) e mostrato in un box `<pre>` monospace compatto (`font-mono`, `tabular-nums`, `max-h-24`) sopra il pulsante **Condividi su WhatsApp**.

Verifica finale post-upgrade:

| Controllo | Esito |
|---|---|
| `npx tsc --noEmit` | PASS — 0 errori |
| `npm run lint` | PASS — 0 warning, 0 errori |
| `npm test` | PASS — 56 file, 698 test |
| `npm run qa:confinamento` | PASS — nessun comando di sistema vietato |
| `npm run build:android` | PASS — asset web rigenerati; `check-assets: OK — nessun segreto negli asset` |
| `./gradlew :app:assembleDebug` | BUILD SUCCESSFUL — APK `app/build/outputs/apk/debug/app-debug.apk` (~69,4 MB) |

## Motore scientifico oggettivo (no RPE), supercompensazione e Laboratorio Desktop / Bordo Vasca Mobile (18 dicembre 2026)

### 1. Eliminazione totale dell'RPE e carico oggettivo
- **Nuovo dominio `src/domain/caricoOggettivo.ts`**: il carico non usa più la percezione
  soggettiva (RPE/sRPE) ma solo grandezze misurabili ed è espresso in **UA** (unità arbitrarie = metri-equivalenti):
  1. **Volume reale** (metri effettivamente completati dall'atleta, `metriEffettivi`);
  2. **Intensità oggettiva** = zona energetica `A1–D` dedotta dal rapporto tra densità della seduta
     (metri/minuto) e **velocità di riferimento** dell'atleta (CSS da 400m+100m SL, altrimenti PB 100m SL,
     altrimenti miglior tempo normalizzato a 100m, altrimenti default 1'00"/100m);
  3. **Profilo atleta** (`fattoreAdattamento`): classe paralimpica `S/SB/SM`, condizioni mediche
     (spasticità/neuromuscolare, termoregolazione, cardiorespiratoria, spalla) e rientro dopo assenza ≥ 14 gg.
- `Riepilogo.perAtleta(...)` ora restituisce `caricoUA` e `zonaPrevalente` per settimana; la catena
  **ACWR** (`CalcoloScienzaNuoto.calcolaACWR`) consuma direttamente questo carico oggettivo.
- **RPE rimosso ovunque** da UI, form di registro, card, filtri e calcoli: campo eliminato da
  `LogSeduta` (`src/types/index.ts`), dallo stepper del `RegistroScreen`, dal riepilogo settimanale
  (`RiepilogoSettimana.caricoSrpe` → `caricoUA`), dal seed di `storage.ts` e dallo stress-generator.
  L'importazione dei vecchi backup resta compatibile (il validatore non richiede `rpe`).
- **Collegamento bidirezionale** ACWR ↔ Storico sedute ↔ Scheda atleta: ogni seduta salvata
  aggiorna subito il carico acuto/cronico e lo stato fisiologico individuale.

### 2. Curva di supercompensazione individuale
- **Nuovo dominio `src/domain/supercompensazione.ts`**: modello a due componenti (impulso-risposta,
  stile Banister) formato da una componente **forma** (decadimento lento, `τ = 40 gg`) e una **fatica**
  (decadimento rapido, `τ` modulato dal profilo/classe e dalle condizioni mediche). Da queste deriva un
  indice di **freschezza/prontezza (0–100%)**.
- Per ogni atleta vengono mostrate: la **fase corrente** (*Affaticamento acuto*, *Recupero in corso*,
  *Supercompensazione/Picco*, *Detraining*), l'indice di prontezza e un **suggerimento operativo** per
  la prossima seduta (scarico A1 vs lavoro di qualità B2/C1 o test gara).
- Componente riutilizzabile `src/components/SupercompensazioneCard.tsx` con sparkline della curva
  (28 gg di storico + 14 gg di proiezione), inserita nello **Storico Registro** e nella
  **Scheda Atleta Analitica**.

### 3. Laboratorio Desktop vs Bordo Vasca Mobile
- **Desktop (≥ 1024px) = Laboratorio di elaborazione dati & programmazione**: nuova sezione in
  `OggiScreen.tsx` con il **quadro fisiologico di squadra** — distribuzione degli stati di
  supercompensazione per atleta, elenco degli atleti in **finestra di supercompensazione** pronti per
  lavoro di qualità, alert di **sovraccarico ACWR** e di **rientro post-assenza**. Restano il cockpit
  (riepilogo squadra, gare imminenti, gauge ACWR Sweet Spot) e la scheda atleta con curva e storico carichi.
- **Mobile (< 1024px) = Bordo vasca pratico e raccolta dati rapida**: layout zero-scroll `100dvh`,
  registro rapido (presenze + metri reali) con il minimo numero di tap e cronometro sempre visibile con
  `AVVIA`, `LAP` individuale, `LAP TUTTI`, `STOP` (annullamento sicuro via toast *Annulla*) e numeri
  tabellari ad alto contrasto (`font-stat-timer-mobile`).

### 4. Verifica finale
- Nuovi test: `src/domain/caricoOggettivo.test.ts` (30), `src/domain/supercompensazione.test.ts` (14)
  e `src/components/SupercompensazioneCard.test.tsx` (2), inclusi i test del carico/ACWR oggettivo senza RPE.

| Controllo | Esito |
|---|---|
| `npx tsc --noEmit` | PASS — 0 errori |
| `npm run lint` | PASS — 0 warning, 0 errori |
| `npm test` | PASS — 59 file, 744 test |
| `npm run qa:confinamento` | PASS — nessun comando di sistema vietato |
| `npm run build:android` | PASS — asset web rigenerati; `check-assets: OK — nessun segreto negli asset` |
| `./gradlew.bat :app:assembleDebug` | BUILD SUCCESSFUL — APK `app/build/outputs/apk/debug/app-debug.apk` |
