# Prove che richiedono un intervento manuale (non automatizzabili)

Il collaudo automatico è vincolato al solo contenuto dell'app FINPcoach
(confinamento: nessun comando di sistema). Le prove qui sotto toccano il
sistema Android e vanno fatte a mano, quando serve.

## 1. Schermo spento / blocco durante una serie
- Avvia una serie 10×25 a 30 s, poi spegni lo schermo manualmente per ~30 s
  e riaccendilo.
- Atteso: la sessione si recupera, le ripartenze maturate compaiono come
  "partenza recuperata", nessun tempo risulta errato.

## 2. Telefonata / app in background reale
- Con una serie in corso, fai partire una chiamata o passa a un'altra app.
- Atteso: al ritorno in FINPcoach la sessione è com'era; nessun crash.

## 3. Rotazione fisica del telefono
- Ruota il telefono durante una serie e in Regia.
- Atteso: l'orientamento segue la rotazione, nessun dato perso, nessuna
  sovrapposizione nel ritaglio fotocamera (notch).

## 4. Tema scuro/chiaro di sistema
- Imposta il tema Android "come sistema" e alterna chiaro/scuro.
- Atteso: l'app segue il tema (se impostato "sistema"), contrasto sempre
  leggibile in pieno sole.

## 5. Font di sistema più grande
- Imposta la dimensione carattere di sistema al massimo.
- Atteso: tessere e testi non collassano, nomi restano leggibili.

## 6. Memoria piena / quota archivio
- Con il dispositivo quasi pieno, esporta un backup grande.
- Atteso: l'app avvisa in modo chiaro, nessun blocco.

## 7. Backup cifrato: verifica password errata
- Esporta un backup cifrato, reimportalo con password sbagliata.
- Atteso: messaggio di errore chiaro, dati attuali intatti.

## 8. Stampa nativa
- Da Risultati serie → ⋯ → Stampa (o anteprima).
- Atteso: anteprima/ stampa senza errori.

## Note
- Le prove di "background" simulato (Page.setWebLifecycleState), memoria
  (Memory.simulatePressureNotification) e rotazione (ponte setOrientation)
  sono già automatizzate via CDP e non richiedono intervento.
