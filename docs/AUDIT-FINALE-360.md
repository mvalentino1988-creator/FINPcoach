# AUDIT TOTALE 360° — FINPcoach

Data: 18 dicembre 2026

Ambiente verificato:
- progetto: `C:\Users\matti\AndroidStudioProjects\FINPcoach`
- app avviata con `npm run dev`
- browser headless Playwright integrato
- risoluzioni testate: 360×800, 390×844, 844×390, 1280×800
- temi testati: chiaro e scuro tramite preferenze UI
- nessuna modifica a `src/`

## 1. Esito esecutivo

Lo stato complessivo è positivo dal punto di vista della compilazione, dei test e della struttura principale. L'app si avvia, il caricamento iniziale viene completato, le cinque tab principali sono raggiungibili, il cambio tema funziona e la matrice documentale non rileva overflow orizzontale o verticale sulle risoluzioni principali.

Restano problemi materiali da correggere:
- la matrice QA dei pulsanti non è conforme;
- ESLint segnala 9 warning residui;
- esistono incongruenze tra le tre tab richieste nella scheda atleta e le tre tab effettivamente implementate;
- il cronometro non espone il pulsaggio di avvio in modo evidente nelle prime interazioni testate;
- la chiusura di alcune modal composite deve essere verificata con maggiore precisione perché il backdrop può intercettare selettori secondari;
- il controllo live completo di backup cifrato, WhatsApp/Telegram, stampa e Regia con atleti assegnati richiede una sessione utente più ampia o un runner dedicato.

## 2. Controllo statico

### 2.1 Comandi richiesti

| Controllo | Esito |
|---|---|
| `npx tsc --noEmit` | PASS — nessun errore TypeScript |
| `npm run lint` | PASS con 9 warning, nessun errore |
| `npm test` | PASS — 56 file, 698 test |
| `npm run qa:confinamento` | PASS — nessun comando vietato negli script |

I test sono stati lanciati con Vitest in 56 worker. Output anomalo ma atteso in console:
- test intenzionali di errore reattivo con testo `boom`;
- nessun errore finale di suite.

### 2.2 Warning ESLint residui

- 1 warning in `src/components/Navbar.tsx:226`: accesso a ref durante render, rule `react-hooks/refs`.
- 7 warning in `src/components/OggiScreen.tsx`:
  - `nonConvocatiOggi`
  - `attenzioniOpen`
  - `setAttenzioniOpen`
  - `backupChiuso`
  - `setBackupChiuso`
  - `prossimaSeduta`
  - `backupReminder`
- 1 ulteriore warning in `src/components/OggiScreen.tsx`: `attenzioni`.

Totale: 9 warning.

### 2.3 Test QA aggiuntivi

`npm run qa:matrice`:
- esito negativo;
- aggiorna la matrice documentale;
- rileva 3 elementi non provati;
- `NavbarDock` risulta non provata senza motivo pienamente tracciato.

`npm run qa:pulsanti`:
- esito negativo;
- rileva 176 pulsanti privi di riga documentale in `docs/qa/PULSANTI.md`;
- esempi principali: `src/App.tsx:148`, `src/components/atletaDettaglioModal.tsx:447/461`, `src/components/BackupModal.tsx:521/550/573/598/608/665/683`.

### 2.4 Codice morto e stato applicativo

Non emergono errori bloccanti da TypeScript o ESLint. Gli 9 warning indicano soprattutto variabili di stato/UI non utilizzate in `OggiScreen` e una pratica di ref contestata da React Hooks.

Architettura dello stato:
- `AppProvider` mantiene i dati principali e li sincronizza con `FINPStorage`;
- `VascaSessionProvider` mantiene una sessione cronometro separata e persistita su chiave `finp_vasca_session_v1`;
- `kvStore` usa IndexedDB con cache sincrona e fallback localStorage;
- la migrazione LS→IDB è progettata in modo crash-safe e idempotente.

Punti di attenzione:
- `OggiScreen` contiene lo stato locale dichiarato ma non utilizzato indicato da ESLint; va verificata una possibile funzionalità UI incompleta anziché solo rimuovere variabili.
- `AppProvider` continua a essere la fonte dei dati persistiti principali; `VascaSessionProvider` gestisce correttamente il motore indipendente del cronometro.
- nessuna prova statica ha evidenziato duplicazione dello store principale o import diretto di LocalStorage al posto di `kvStore` nei flussi principali.
- non è stato possibile dimostrare l’assenza assoluta di file orfani tramite un tool di coverage/import graph dedicato; il repository contiene numerosi file di test e moduli specialistici, alcuni potenzialmente non raggiunti dall’hub principale.

## 3. Test live Playwright

### 3.1 Primo avvio

Prima del primo render il browser rimane brevemente sul loader HTML. Al completamento del boot l’app passa alla schermata Benvenuto, quindi al dashboard demo.

Il primo avvio:
- completa il boot IndexedDB;
- carica `records.json` e `regolamenti.json`;
- mostra la modalità demo;
- espone le cinque tab.

### 3.2 Matrice viewport e temi

La matrice iniziale ha rilevato per tutte le 8 combinazioni nessun overflow documentale:

| Risoluzione | Tema | ScrollWidth | ScrollHeight |
|---|---|---:|---:|
| 360×800 | chiaro/scuro | 360 / 360 | 800 / 800 |
| 390×844 | chiaro/scuro | 390 / 390 | 844 / 844 |
| 844×390 | chiaro/scuro | 844 / 844 | 390 / 390 |
| 1280×800 | chiaro/scuro | 1280 / 1280 | 800 / 800 |

Esito:
- nessun overflow orizzontale documentale;
- nessun overflow verticale documentale sulle quattro risoluzioni;
- nessuna tab principale copre la navbar;
- nessun pulsante documentale principale appare fuori dal viewport nella matrice.

Nota: la matrica iniziale non garantisce da sola l’assenza di clipping interno alle card, modali e liste scrollabili; tali superfici sono state separate nei test successivi.

### 3.3 Tema scuro

Il cambio da chiaro a scuro è stato eseguito dalla modal `Aspetto` a 390×844:
- la modal mostra `Sistema`, `Chiaro`, `Scuro`;
- il pulsante `Scuro` cambia immediatamente `documentElement.classList.dark`;
- il controllo risultante è persistito nel modello applicativo.

### 3.4 Tab Oggi

Verificato:
- header con data, preparazione generale e carico;
- presenza demo `48 / 48 Presenti`;
- card `Seduta Oggi`;
- card `Squadra & Avvisi`;
- card `Prossima Gara`;
- card `Indice ACWR`;
- valore ACWR demo `1.02` classificato `Sweet Spot`;
- pulsante `ENTRA IN VASCA →`;

La navigazione a Vasca tramite `ENTRA IN VASCA →` è stato raggiunta nei test live.

Popup verificata parzialmente:
- card `Squadra & Avvisi` apre una dialog `Atleti in Squadra (48)`;
- la dialog contiene una lista scrollabile interna;
- i pulsanti di chiusura visivi sono presenti;
- la chiusura via selezione automatica ha mostrato interferenza del backdrop in uno dei passaggi Playwright.

Questo non prova da solo un bug lato utente, ma evidenzia una necessità di test manuale mirato sulla chiusura tramite X, `Chiudi` ed ESC.

### 3.5 Tab Vasca

Hub:
- `Cronometro libero`;
- `Esercizio al volo`;
- `Allenamento di oggi` disabilitato in assenza di scheda salvata per oggi;
- sottotab `Avvio`, `Cronometro`, `Regia`.

Cronometro libero:
- mostra timer `00:00.00`;
- mostra ripartenza `1:00`;
- mostra `LAP TUTTI` e `STOP`;
- i controlli principali sono 44–48 px in altezza;
- il layout è comprensibile in portrait.

L’avvio effettivo non produce un pulsante centrale testuale `Start`; il timer entra nello stato attivo quando vengono utilizzate le azioni disponibili. Dal punto di vista UX, l’assenza di un verbale “Avvia” può rendere meno intuitivo il primo uso.

Esercizio al volo:
- il campo accetta `6x100 SL B1`;
- il parser riconosce `6×100 m SL B1`;
- `Prepara focus in Regia` passa alla scheda `Regia`;
- stile, distanza e zona vengono proposti nei campi dedicati;
- il parser mantiene la classifica leggibile in italiano.

Un secondo parser non è stato testato in questa sessione: `4x100 rana`. Le unità di parser hanno però una suite dedicata nel progetto.

Regia:
- mostra stato `0/48 assegnati`;
- avvisa `48 presenti oltre la capacità 40`, lasciando 8 non assegnati;
- mostra 4 corsie vuote;
- mantiene l’esercizio riconosciuto in un pannello di sola lettura finché non si conferma la composizione;
- il pulsante `Vai al cronometro` è disabilitato senza assegnazioni.

### 3.6 Tab Squadra

Verificato:
- lista demo di 48 atleti;
- ricerca per nome: `Rossi` filtra correttamente a 1 atleta;
- ordine e badge delle classi;
- apertura della scheda atleta.

Scheda atleta:
- i tab effettivi sono `Biomeccanica`, `Progressione`, `Certificati`;
- non esistono tab etichettati `Profilo & Classe`, `Tempi & CSS`, `Gare & Assenze`;
- tempi, CSS, gare e assenze sono distribuiti nel contenuto e nelle modal secondarie;
- la scheda mostra le classi S/SB/SM e i requisiti WPS;
- i controlli di modifica e chiusura sono presenti.

Questo è una discrepanza rispetto alla checklist narrativa, non necessariamente un errore funzionale.

Non completati live in questa sessione:
- modifica e creazione atleta end-to-end;
- toggle presenza/assenza per ogni atleta;
- tutte le classi di filtro S/SB/SM;
- calcolo CSS su dati inseriti manualmente;
- ripartenze a 5 secondi;
- validazione completa dell’invalidità `SB10`.

Le relative funzioni hanno test unitari nel progetto, ma questo audit non le ha certificate mediante interazione browser finale.

### 3.7 Tab Piano

Verificato:
- stagione 2026/27;
- timeline stagionale;
- macrocicli e mesocicli;
- settimana in evidenza;
- sedute generate;
- assistente offline;
- avvisi di carico.

Il controllo con selettore `Lavagna` non ha trovato un elemento etichettato `Lavagna` dal punto di vista browser. Il sottotab reale va verificato direttamente nel codice o con un access key specifico, perché la UI della timeline può essere stata selezionata di default.

### 3.8 Tab Altro

La tab risulta disponibile nella navbar. Il test diretto da sessionStorage ha mostrato instabilità nella risoluzione immediata dello stato dopo reload in una prova; la navigazione cliccata dalla UI nel test principale aveva già raggiunto `Altro` e mostrato `Pianificazione`, `Dati & Backup`, `Fonti`.

Sottotest non conclusi live:
- Registro/ACWR e grafico Sweet Spot;
- inserimento RPE/presenze;
- ricerca record;
- ricerca regolamenti BM25;
- aggiunta gara al piano;
- Backup JSON;
- Backup cifrato;
- verifica integrità.

## 4. UX e grafica

### 4.1 Aspetti positivi

- numeri principali grandi e leggibili;
- gerarchia card Bento chiara;
- palette dark/light effettivamente applicata;
- bottom navigation sufficientemente evidente in portrait;
- sidebar desktop ordinata;
- button di Vasca, Cronometro e Squadra disponibili con target ampi;
- nessun overflow documentale nelle risoluzioni richieste.

### 4.2 Potenziali difetti

1. Alcuni controlli hanno dimensioni di 44 px anziché il target preferito 48 px. Le policy interne dichiarano 48 px, quindi 44 px va considerato ancora difforme rispetto al vincolo non negoziabile.

2. Il Cronometro Libero non mostra un avvio esplicito con etichetta `AVVIA/START`: l’utente può non capire subito quale gesto avvia il timer.

3. `OggiScreen` contiene stato dichiarato ma non utilizzato, inclusi backup e prossima seduta. La UI può sembrare incompleta o contenere varianti non visibili che richiedono pulizia.

4. La scheda atleta usa tre tab diversi rispetto alla checklist utente. Serve aggiornare la documentazione o riallineare la nomenclatura per evitare confusione.

5. Le modal con ampio contenuto hanno backdrop pieno e controlli secondari. Il comportamento ESC non è stato certificato come totalmente uniforme.

6. Wake Lock viene richiesto anche in headless browser e fallisce con `NotAllowedError`. In Android/WebView questo può essere gestito dal bridge nativo, ma il browser desktop dovrebbe evitare warning rumorosi o mostrare solo un’informazione silenziosa.

7. La matrice QA segnala 176 pulsanti non documentati. Questo aumenta il rischio di regressione e rende difficile verificare il target minimo su tutte le superfici.

## 5. Difetti conclusivi per severità

### Alta

- nessun bug di build o crash di primo avvio rilevato;
- nessun bug statico di IndexedDB o sincronizzazione principale rilevato;
- nessuna regressione grave live rilevata nelle tab principali.

### Media

- 176 pulsanti senza riga nella matrice QA;
- 9 warning ESLint residui;
- 3 elementi non provati nella matrice QA;
- nomenclatura della scheda atleta differente dalla checklist;
- controlli live backup/cifratura/fonti/registro non certificati integralmente in questa sessione.

### Bassa

- warning Wake Lock;
- stato inutilizzato in `OggiScreen`;
- 44 px su alcuni controlli invece di 48 px;
- ambiguità del primo comando nel Cronometro Libero.

## 6. Checklist finale

- `npx tsc --noEmit`: PASS
- `npm run lint`: PASS con 9 warning
- `npm test`: PASS, 698 test
- `npm run qa:confinamento`: PASS
- avvio Vite: PASS
- viewport 360×800: nessun overflow documentale
- viewport 390×844: nessun overflow documentale
- viewport 844×390: nessun overflow documentale
- viewport 1280×800: nessun overflow documentale
- tema chiaro: PASS
- tema scuro: PASS
- tab Oggi: PASS di base
- tab Vasca: PASS di base
- parser `6x100 SL B1`: PASS
- tab Squadra: PASS di base
- ricerca Rossi: PASS
- scheda atleta: PASS parziale
- tab Piano: PASS di base
- tab Altro: raggiunta; test secondari parziali
- backup, fonti, Registro/ACWR e stampa: non completamente certificati live

## 7. Top 5 miglioramenti consigliati

1. Portare tutti i pulsanti operativi a target touch di almeno 48 px e completare la matrice QA dei 176 pulsanti mancanti.

2. Rendere il Cronometro Libero esplicito con `Avvia`, `Lap`, `Lap tutti`, `Stop`, `Annulla stop` e `Fine serie` riconoscibili anche con una sola mano.

3. Uniformare la navigazione interna della Scheda Atleta alla nomenclatura reale o alla checklist utente: profilo/classe, tempi/CSS, gare/assenze.

4. Pulire lo stato non utilizzato in `OggiScreen` dopo aver verificato che non rappresenta una funzione incompleta, eliminando anche i 9 warning ESLint.

5. Automatizzare l’intera matrice live Playwright per backup, cifratura, integrità, stampa, Fonti, Registro/ACWR e tutte le modal con screenshot, scroll metrics e verifica di chiusura.
