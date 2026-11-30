# Prova utente — FINPcoach QA (dataset stress-100 realistico)

Build: **FINPcoach QA** (icona con badge rosso "QA · DEMO" in alto).
I dati sono dimostrativi realistici (nomi italiani veri, nessun prefisso):
l'unico segnale è il badge QA della build e la pillola "Demo" nell'intestazione.
Password dei backup cifrati: **`qa-test-2026`**

Dataset caricato: 100 atleti, 1 stagione "Stagione 2026/27", 48 presenti in
vasca, ~14.900 sedute, ~4.900 tempi, gare regionali/nazionali credibili.

## 1. Controllo iniziale
- [ ] Apri l'app: schermata Oggi senza errori né schemi bianchi.
- [ ] Badge rosso "QA · DEMO" in alto e pillola "Demo" nell'intestazione.
- [ ] Naviga Oggi → Vasca → Squadra → Piano → Dati & Backup: nessun crash.

## 2. Oggi
- [ ] Una sola card "Seduta di oggi" con fase, microciclo, durata, focus,
      presenti/assenti e CTA "Vai in vasca".
- [ ] "Attenzioni (n)" apre un'unica finestra con urgenza ordinate.
- [ ] "Dettagli seduta" apre popup con codici metabolici e dettagli.
- [ ] In un giorno di riposo: mostra "Riposo" e la prossima seduta,
      senza volumi né CTA vasca.

## 3. Squadra
- [ ] UNA barra in alto: ricerca + "Filtri" + menu "⋯".
- [ ] Filtri: famiglia S/SB/SM, fascia di classe, idoneità, ACWR, presenza.
- [ ] Menu "⋯": nuovo atleta, densità, raggruppamento.
- [ ] Lista compatta: cognome e nome interi, nessuna info ripetuta;
      >=10 atleti per schermo; nessuno scroll orizzontale.
- [ ] Tocca un atleta: scheda a tutta altezza con tab
      (Panoramica, Medico, Tempi, Carico, Assenze, Biomeccanica).

## 4. Regia corsie
- [ ] Vasca → Regia: UNA barra compatta (stepper corsie, "Suggerisci",
      "Svuota", menu "⋯" con Stampa/Intensità/focus).
- [ ] "Presenti di oggi" in un tocco: seleziona tutti i presenti -> 48 assegnati.
- [ ] "Suggerisci" assegna SOLO i presenti, max per corsia configurabile.
- [ ] 6 corsie x 8 atleti: composizione in UNA schermata senza scroll (portrait).
- [ ] Menu "⋯" di corsia: ripartenza, intervallo, blocco, svuota.
- [ ] Non assegnati in tray comprimibile con ricerca; "Non presenti" in popup.
- [ ] Riavvia l'app: assegnazioni e blocchi persistono; in cronometro
      la Regia è sola lettura.

## 5. Cronometro — serie 10x25 a 30 s
- [ ] Vasca → Cronometro: pulsante "Serie" -> preset "10x25 a 30 s".
- [ ] Nel popup: ripetizioni target 10, ripartenza generale 30 s,
      intervallo tra atleti 5 s, "Applica a: tutti". Il popup si chiude.
- [ ] "VIA": ogni tessera mostra "n/10"; nome intero su 1-2 righe senza tagli;
      ultimo lap grande, countdown ripartenza discreto.
- [ ] Dopo la 10ª ripetizione l'atleta si ferma da solo (stato completato);
      l'intestazione corsia mostra il progresso aggregato.
- [ ] A fine serie (tutti fermi) si apre automaticamente "Risultati serie".

## 6. Risultati e storico
- [ ] Barra: menu Corsia (Tutte/C1..C6), Ordina per (corsia, miglior tempo,
      media, cognome), menu "⋯" (salva, copia, condividi, CSV).
- [ ] Riepilogo in testa: atleti, ripetizioni, miglior tempo e media di squadra.
- [ ] Una riga per atleta: cognome, MIGLIOR evidenziato, MEDIA, 10 ripetizioni
      in due righe; ritardi segnati con simbolo + colore.
- [ ] Tocca un atleta: dettaglio con tutte le ripetizioni, riferimento
      ripartenza e delta dalla media.
- [ ] "Copia testo"/"Condividi": formato per corsia leggibile (WhatsApp);
      CSV con r1..r10, best, media.
- [ ] "Salva nei tempi": ogni ripetizione diventa un Tempo di allenamento
      (nota "10x25 a 30 s"); al secondo tentativo NON duplica.
- [ ] Chiudi e riapri: Vasca -> "Storico serie" mostra la serie con data,
      configurazione e conteggio atleti; riapre gli stessi risultati.
- [ ] "Nuova sessione" a serie non salvata chiede conferma.

## 7. Precisione e interruzioni
- [ ] Cronometro attivo -> home per ~1 min -> torna: il tempo continua.
- [ ] Partenza automatica in ritardo: badge "↺" (partenza recuperata).
- [ ] Chiudi e riapri l'app a sessione attiva: stato ripristinato.
- [ ] Blocca/sblocca lo schermo: nessun crash.

## 8. Orientamento e font
- [ ] Ruota in landscape con 48 atleti: nessuna tessera sovrapposta,
      scroll verticale dentro la colonna corsia.
- [ ] Impostazioni Android -> dimensione font 1.3: testi >=12 px, nomi interi.

## 9. Backup
- [ ] Dati & Backup -> Esporta: salva JSON o .finpbackup cifrato.
- [ ] Importa `stress-100.json` da Download: importazione completa.
- [ ] Importa `stress-100-cifrato.finpbackup`: password `qa-test-2026`.
- [ ] In import di un backup con `meta.simulato` (app normale): doppia
      conferma + snapshot automatico.

## Esito
Annota per ogni blocco: OK / PROBLEMA (con cosa hai fatto e cosa hai visto).
