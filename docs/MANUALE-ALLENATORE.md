# FINPcoach — Manuale per l'allenatore

Guida pratica per usare l'app in vasca: mani bagnate, sole, fretta. Funziona
anche con guanti (tocchi semplici, niente scorciatoie complesse).

Le schermate citate sono in `docs/qa/schermate/` (numeri di file fra parentesi).

## 1. Prima di tutto: i dati

- L'app parte con un **dataset dimostrativo** (nomi e tempi inventati, solo per
  provare). In alto compare la scritta **"Demo"**: è il segnale che i dati non
  sono reali.
- Per usare i tuoi dati veri: esporta un backup da un'altra installazione o
  inseriscili a mano (Squadra → nuovo atleta). In **Dati & Backup** puoi
  esportare (anche **cifrato con password**) e importare.
- Se importi un file con dati dimostrativi, l'app te lo dice e salva
  automaticamente uno **snapshot** dei dati precedenti: puoi sempre tornare
  indietro da Dati & Backup → "Ripristina snapshot".

## 2. La giornata tipo

### Oggi
La schermata **Oggi** mostra la seduta del giorno in una card sola, con il
pulsante **"Vai in vasca"**. Nei giorni di riposo vedi "Riposo" e la prossima
seduta, senza numeri a ingombrare.
Sotto, **"Attenzioni (n)"** raccoglie in un unico pannello tutto ciò che
richiede uno sguardo: carico in eccesso, atleti in rientro, assenze, ecc.

### Squadra
Elenco compatto con **ricerca + Filtri + menu ⋯** in un'unica barra.
Tocca un atleta per aprire la **scheda** (tab: Panoramica, Medico, Tempi,
Carico, Assenze, Biomeccanica).

## 3. In vasca: assegnare le corsie (Regia)

1. Vasca → **Regia** (scher­mata `01-regia.jpg`).
2. La **Suggerisci** assegna SOLO gli atleti presenti della seduta alle corsie
   (limite per corsia configurabile). Chi è assente o non convocato non compare.
3. Composizione in una schermata: **sposta, ordina, rimuovi, blocca** le
   tessere; **ripartenza personale** per singolo atleta.
4. In **sola lettura** durante una serie in corso non puoi spostare nulla:
   la composizione resta quella del via.

## 4. La serie 10×25 a 30 secondi

1. Vasca → **Cronometro** → popup **Serie** (`06-cronometro-popup-serie.jpg`):
   preset "10×25 a 30 s", ripetizioni target, distanza, **ripartenza generale**
   ("applica a tutti") e intervallo tra atleti.
2. Ogni atleta parte alla propria cadenza (ripartenza atleta > corsia >
   generale, multipli di 5 secondi). Chi è più lento della ripartenza riparte
   subito dopo.
3. Le tessere mostrano `n/10` e il tempo dell'ultimo giro.

## 5. Fermare, riprendere, chiudere

- **STOP generale**: un solo tocco sul pulsante stop ferma TUTTI i
  cronometri (`10-cronometro-stop.jpg`). Compare il banner "Cronometri fermi"
  con **RIPRENDI** e **FINE**; un toast "Annulla" resta 5 secondi se lo stop è
  stato un errore.
- **RIPRENDI** riparte senza salti di tempo.
- **FINE** chiude la serie e apre i **Risultati**.
- Ogni tessera ha il proprio **■** per fermare quel solo atleta.
- Se l'app viene interrotta (telefonata, schermo spento, app in background),
  alla ripresa ritrovi la sessione com'era, con le partenze maturate segnate
  come "partenza recuperata".

## 6. Leggere i risultati

`13-cronometro-risultati.jpg` — per ogni atleta: corsia, **BEST** evidenziato
e **MEDIA**, poi le ripetizioni in griglia.
- Menu **Corsia** e **Ordina** (ordine di partenza, miglior tempo, media,
  cognome).
- Menu **⋯**: **salva nei tempi** (idempotente: ripetere non duplica),
  copia, condividi, **CSV** (r1..rN, best, media), stampa.
- Tocca un atleta per il **dettaglio**; in **Storico serie** ritrovi le serie
  chiuse in precedenza.
- "Nuova sessione" senza conferma? No: l'app chiede prima, così non perdi
  risultati.

## 7. Carico, assenze, tempi

- **Registro & Carico**: carico giornaliero e ACWR (un indicatore di
  monitoraggio, non una previsione di infortunio). Regole: +10%/carico
  settimana = avviso, +20% = errore, blocchi > 4 settimane non ammessi.
- **Assenze**: ogni assenza ha un ambito (tutto / solo allenamenti / solo gare).
  Un atleta assente NON è iscrizione a una gara, NON va in corsia e NON conta
  come presente.
- **Tempi & Ripartenze**: storici e calcoli delle ripartenze
  (atleta > corsia > generale, multipli di 5 s).

## 8. Backup (importa / esporta)

In **Dati & Backup**:
- **Esporta**: file `.json` (o `.finpbackup` cifrato AES-GCM con password).
  Con dataset grandi l'export avviene a blocchi con barra di avanzamento;
  puoi annullare senza toccare i dati.
- **Importa**: sceglie il file. L'app valida e rifiuta file corrotti,
  troncati o di versione futura con un messaggio chiaro, lasciando i dati
  attuali intatti. Importazione di dati dimostrativi = doppia conferma +
  snapshot automatico.
- **Snapshot**: ripristino dell'ultimo snapshot automatico.
- L'app avvisa se lo spazio di archiviazione scarseggia.

## 9. Se qualcosa non va

- **I dati non tornano / ho importato sbagliato** → Dati & Backup →
  "Ripristina snapshot" (o reimporta il backup buono).
- **Ho chiuso l'app per errore durante una serie** → riaprila: la sessione
  si recupera da sola.
- **Un tempo sembra sbagliato** → controlla il cronometro: usa l'orologio
  interno, non quello di sistema; se il telefono cambia ora/fuso non si
  sente.
- **Schermata illeggibile** → prova il tema chiaro (uso in pieno sole) da
  Altro → Tema.
- **Nulla funziona** → Dati & Backup → esporta un backup, poi
  "Ripristina dati dimostrativi" per ripartire puliti e segnalare il
  problema.

## 10. Regole importanti

- I **record e regolamenti** in Fonti sono uno **snapshot**: verifica sempre
  sul sito ufficiale World Para Swimming prima di decisioni importanti.
- La **biomeccanica** usa modelli interni indicativi, non validati: i valori
  sono spunti, non misure cliniche.
- L'**ACWR** è un indicatore di carico, non una diagnosi.
