# Inventario pulsanti — FINPcoach

Generato da scripts/qa/inventory-buttons.mjs il 2026-12-18: 424 occorrenze.

| # | File:riga | Schermata/file | Etichetta | Handler | Disabilitato | Distruttivo | Effetto atteso | Test | Verifica device | Esito |
|---|-----------|----------------|-----------|---------|-------------|-------------|---------------|------|----------------|------|
| 1 | src\App.tsx:148 | src\App.tsx | Chiudi avviso salvataggio | `() => setSaveErrorHidden(true)` |  | no | da validare | - | no | da verificare |
| 2 | src\components\atletaAssenzeSezione.tsx:56 | src\components\atletaAssenzeSezione.tsx | Elimina assenza | `() => onEliminaAssenza(a.id)` |  | si | da validare | - | no | da verificare |
| 3 | src\components\atletaAssenzeSezione.tsx:116 | src\components\atletaAssenzeSezione.tsx | type="button" | `() => {
              if (dalParsed && alParsed) {
       ` | si | no | da validare | - | no | da verificare |
| 4 | src\components\atletaDettaglioModal.tsx:143 | src\components\atletaDettaglioModal.tsx | Chiudi scheda atleta | `onChiudi` |  | no | da validare | - | no | da verificare |
| 5 | src\components\atletaDettaglioModal.tsx:180 | src\components\atletaDettaglioModal.tsx | type="button" | `() => setModificaOpen(true)` |  | no | da validare | - | no | da verificare |
| 6 | src\components\atletaDettaglioModal.tsx:188 | src\components\atletaDettaglioModal.tsx | Chiudi dettaglio atleta | `onChiudi` |  | no | da validare | - | no | da verificare |
| 7 | src\components\atletaDettaglioModal.tsx:318 | src\components\atletaDettaglioModal.tsx | type="button" | `() => applicaClassiStimate(analisi.stimaClassi)` |  | no | da validare | - | no | da verificare |
| 8 | src\components\atletaDettaglioModal.tsx:373 | src\components\atletaDettaglioModal.tsx | type="button" | `generaCodici` |  | no | da validare | - | no | da verificare |
| 9 | src\components\atletaDettaglioModal.tsx:381 | src\components\atletaDettaglioModal.tsx | type="button" | `() => setGestioneTempiOpen(true)` |  | no | da validare | - | no | da verificare |
| 10 | src\components\atletaDettaglioModal.tsx:465 | src\components\atletaDettaglioModal.tsx | Elimina condizione | `() => onEliminaCondizione(c.id)` |  | si | da validare | - | no | da verificare |
| 11 | src\components\atletaDettaglioModal.tsx:491 | src\components\atletaDettaglioModal.tsx | type="button" | `() => {
                    onAggiungiCondizione({
       ` | si | no | da validare | - | no | da verificare |
| 12 | src\components\atletaDettaglioModal.tsx:537 | src\components\atletaDettaglioModal.tsx | variant="secondary" | `() => setModificaOpen(true)` |  | no | da validare | - | no | da verificare |
| 13 | src\components\atletaDettaglioModal.tsx:545 | src\components\atletaDettaglioModal.tsx | variant="danger" | `() => {
                if (window.confirm(`Sei sicuro di v` |  | no | da validare | - | no | da verificare |
| 14 | src\components\atletaDettaglioModal.tsx:559 | src\components\atletaDettaglioModal.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | da verificare |
| 15 | src\components\atletiModali.tsx:86 | src\components\atletiModali.tsx | Chiudi modifica atleta | `onAnnulla` |  | no | da validare | - | no | da verificare |
| 16 | src\components\atletiModali.tsx:92 | src\components\atletiModali.tsx | Annulla | `onAnnulla` |  | no | da validare | - | no | da verificare |
| 17 | src\components\atletiModali.tsx:209 | src\components\atletiModali.tsx | key= | `() => {
                    setCodiciEccezione(prev =>
   ` |  | no | da validare | - | no | da verificare |
| 18 | src\components\atletiModali.tsx:250 | src\components\atletiModali.tsx | Annulla | `onAnnulla` |  | no | da validare | - | no | da verificare |
| 19 | src\components\atletiModali.tsx:253 | src\components\atletiModali.tsx | Salva Atleta | `(submit)` | si | no | da validare | - | no | da verificare |
| 20 | src\components\atletiModali.tsx:321 | src\components\atletiModali.tsx | Chiudi tempi atleta | `onChiudi` |  | no | da validare | - | no | da verificare |
| 21 | src\components\atletiModali.tsx:327 | src\components\atletiModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | da verificare |
| 22 | src\components\atletiModali.tsx:386 | src\components\atletiModali.tsx | Aggiungi Tempo | `(submit)` | si | no | da validare | - | no | da verificare |
| 23 | src\components\atletiModali.tsx:410 | src\components\atletiModali.tsx | Elimina tempo | `() => onEliminaTempo(t.id)` |  | si | da validare | - | no | da verificare |
| 24 | src\components\atletiModali.tsx:424 | src\components\atletiModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | da verificare |
| 25 | src\components\AtletiScreen.tsx:231 | src\components\AtletiScreen.tsx | type="button" | `() => { setFiltriOpen(v => !v); setMenuOpen(false); ` |  | no | da validare | - | no | da verificare |
| 26 | src\components\AtletiScreen.tsx:244 | src\components\AtletiScreen.tsx | Opzioni squadra | `() => { setMenuOpen(v => !v); setFiltriOpen(false); ` |  | no | da validare | - | no | da verificare |
| 27 | src\components\AtletiScreen.tsx:265 | src\components\AtletiScreen.tsx | type="button" | `() => {
              setFamiglie(new Set()); setCategoriaF` |  | no | da validare | - | no | da verificare |
| 28 | src\components\AtletiScreen.tsx:281 | src\components\AtletiScreen.tsx | Chiudi filtri | `() => setFiltriOpen(false)` |  | no | da validare | - | no | da verificare |
| 29 | src\components\AtletiScreen.tsx:285 | src\components\AtletiScreen.tsx | Chiudi | `() => setFiltriOpen(false)` |  | no | da validare | - | no | da verificare |
| 30 | src\components\AtletiScreen.tsx:296 | src\components\AtletiScreen.tsx | key= | `() => setFamiglie(prev => {
                        const n` |  | no | da validare | - | no | da verificare |
| 31 | src\components\AtletiScreen.tsx:319 | src\components\AtletiScreen.tsx | key= | `() => setCategoriaFiltro(f.id)` |  | no | da validare | - | no | da verificare |
| 32 | src\components\AtletiScreen.tsx:342 | src\components\AtletiScreen.tsx | key= | `() => grp.set(v as never)` |  | no | da validare | - | no | da verificare |
| 33 | src\components\AtletiScreen.tsx:357 | src\components\AtletiScreen.tsx | Applica | `() => setFiltriOpen(false)` |  | no | da validare | - | no | da verificare |
| 34 | src\components\AtletiScreen.tsx:367 | src\components\AtletiScreen.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | da verificare |
| 35 | src\components\AtletiScreen.tsx:369 | src\components\AtletiScreen.tsx | type="button" | `() => { setMenuOpen(false); setNuovoOpen(true); ` |  | no | da validare | - | no | da verificare |
| 36 | src\components\AtletiScreen.tsx:377 | src\components\AtletiScreen.tsx | type="button" | `() => { toggleCompatto(); ` |  | no | da validare | - | no | da verificare |
| 37 | src\components\AtletiScreen.tsx:385 | src\components\AtletiScreen.tsx | type="button" | `() => setMostraTempi(v => !v)` |  | no | da validare | - | no | da verificare |
| 38 | src\components\AtletiScreen.tsx:398 | src\components\AtletiScreen.tsx | key= | `() => setRaggruppamento(v)` |  | no | da validare | - | no | da verificare |
| 39 | src\components\BackupModal.tsx:521 | src\components\BackupModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 40 | src\components\BackupModal.tsx:550 | src\components\BackupModal.tsx | Annulla import | `annullaImport` |  | no | da validare | - | no | da verificare |
| 41 | src\components\BackupModal.tsx:573 | src\components\BackupModal.tsx | Attiva sincronizzazione cloud | `handleToggleSync` |  | no | da validare | - | no | da verificare |
| 42 | src\components\BackupModal.tsx:598 | src\components\BackupModal.tsx | onClick= | `handleLogout` |  | si | da validare | - | no | da verificare |
| 43 | src\components\BackupModal.tsx:608 | src\components\BackupModal.tsx | onClick={() => { | `() => {
                  if (!FirebaseSync.getCurrentUser(` | si | no | da validare | - | no | da verificare |
| 44 | src\components\BackupModal.tsx:665 | src\components\BackupModal.tsx | type="button" | `handlePulisciLog` |  | no | da validare | - | no | da verificare |
| 45 | src\components\BackupModal.tsx:683 | src\components\BackupModal.tsx | onClick= | `handleDownload` |  | no | da validare | - | no | da verificare |
| 46 | src\components\BackupModal.tsx:698 | src\components\BackupModal.tsx | onClick= } | `() => { setEncPass(''); setEncPass2(''); setEncPassErr(null)` |  | no | da validare | - | no | da verificare |
| 47 | src\components\BackupModal.tsx:720 | src\components\BackupModal.tsx | onClick= | `() => fileInputRef.current?.click()` |  | no | da validare | - | no | da verificare |
| 48 | src\components\BackupModal.tsx:736 | src\components\BackupModal.tsx | onClick= | `handleRipristinaSnapshot` |  | no | da validare | - | no | da verificare |
| 49 | src\components\BackupModal.tsx:754 | src\components\BackupModal.tsx | onClick= | `handleResetDemo` |  | si | da validare | - | no | da verificare |
| 50 | src\components\BackupModal.tsx:769 | src\components\BackupModal.tsx | onClick= | `handleClearSquad` |  | si | da validare | - | no | da verificare |
| 51 | src\components\BackupModal.tsx:789 | src\components\BackupModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 52 | src\components\BackupModal.tsx:803 | src\components\BackupModal.tsx | Annulla | `() => setPendingImport(null)` |  | no | da validare | - | no | da verificare |
| 53 | src\components\BackupModal.tsx:806 | src\components\BackupModal.tsx | Importa e sovrascrivi | `confermaImport` |  | no | da validare | - | no | da verificare |
| 54 | src\components\BackupModal.tsx:840 | src\components\BackupModal.tsx | Annulla | `() => setEncModalOpen(false)` |  | no | da validare | - | no | da verificare |
| 55 | src\components\BackupModal.tsx:843 | src\components\BackupModal.tsx | Esporta cifrato | `() => void handleDownloadCifrato()` |  | no | da validare | - | no | da verificare |
| 56 | src\components\BackupModal.tsx:885 | src\components\BackupModal.tsx | Annulla | `() => setPendingCipher(null)` |  | no | da validare | - | no | da verificare |
| 57 | src\components\BackupModal.tsx:888 | src\components\BackupModal.tsx | Decifra e importa | `() => void confermaDecifra()` |  | no | da validare | - | no | da verificare |
| 58 | src\components\BackupModal.tsx:919 | src\components\BackupModal.tsx | Chiudi | `() => setImportErrors(null)` |  | no | da validare | - | no | da verificare |
| 59 | src\components\BadgeCodice.tsx:30 | src\components\BadgeCodice.tsx | type="button" | `() => setModalOpen(true)` |  | no | da validare | - | no | da verificare |
| 60 | src\components\BadgeCodice.tsx:54 | src\components\BadgeCodice.tsx | Chiudi | `() => setModalOpen(false)` |  | no | da validare | - | no | da verificare |
| 61 | src\components\BadgeCodice.tsx:82 | src\components\BadgeCodice.tsx | type="button" | `() => setModalOpen(false)` |  | no | da validare | - | no | da verificare |
| 62 | src\components\BordoVascaScreen.tsx:80 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('hub')` |  | no | da validare | - | no | da verificare |
| 63 | src\components\BordoVascaScreen.tsx:90 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('cronometro')` |  | no | da validare | - | no | da verificare |
| 64 | src\components\BordoVascaScreen.tsx:103 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('regia')` |  | no | da validare | - | no | da verificare |
| 65 | src\components\BordoVascaScreen.tsx:130 | src\components\BordoVascaScreen.tsx | type="button" | `() => { setVista('cronometro'); setAvvioNonce(n => n + 1); ` |  | no | da validare | - | no | da verificare |
| 66 | src\components\BordoVascaScreen.tsx:160 | src\components\BordoVascaScreen.tsx | Prepara focus in Regia | `avviaEsercizio` |  | no | da validare | - | no | da verificare |
| 67 | src\components\BordoVascaScreen.tsx:165 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('cronometro')` | si | no | da validare | - | no | da verificare |
| 68 | src\components\CalendarioScreen.tsx:140 | src\components\CalendarioScreen.tsx | Aggiungi evento | `() => { setShowForm(v => !v); setMsg(null); ` |  | no | da validare | - | no | da verificare |
| 69 | src\components\CalendarioScreen.tsx:143 | src\components\CalendarioScreen.tsx | Importa calendario JSON | `() => fileRef.current?.click()` |  | no | da validare | - | no | da verificare |
| 70 | src\components\CalendarioScreen.tsx:160 | src\components\CalendarioScreen.tsx | Chiudi form evento | `() => setShowForm(false)` |  | no | da validare | - | no | da verificare |
| 71 | src\components\CalendarioScreen.tsx:174 | src\components\CalendarioScreen.tsx | type="button" | `() => setForm({ ...form, prioritaria: !form.prioritaria ` |  | no | da validare | - | no | da verificare |
| 72 | src\components\CalendarioScreen.tsx:193 | src\components\CalendarioScreen.tsx | )} | `submitManuale` |  | no | da validare | - | no | da verificare |
| 73 | src\components\CalendarioScreen.tsx:205 | src\components\CalendarioScreen.tsx | type="button" | `() => setSoloProssimi(v => !v)` |  | no | da validare | - | no | da verificare |
| 74 | src\components\CalendarioScreen.tsx:275 | src\components\CalendarioScreen.tsx | Rimuovi | `() => rimuovi(evento)` |  | si | da validare | - | no | da verificare |
| 75 | src\components\CalendarioScreen.tsx:280 | src\components\CalendarioScreen.tsx | type="button" | `() => aggiungi(evento)` | si | no | da validare | - | no | da verificare |
| 76 | src\components\CronometroLayout.tsx:110 | src\components\CronometroLayout.tsx | Apri Regia | `onSwitchRegia` |  | no | da validare | - | no | da verificare |
| 77 | src\components\CronometroLayout.tsx:127 | src\components\CronometroLayout.tsx | Ripartenza generale | `onOpenRipGlobal` |  | no | da validare | - | no | da verificare |
| 78 | src\components\CronometroLayout.tsx:139 | src\components\CronometroLayout.tsx | Serie di ripetizioni | `onOpenSerie` |  | no | da validare | - | no | da verificare |
| 79 | src\components\CronometroLayout.tsx:154 | src\components\CronometroLayout.tsx | Ricarica composizione dalla Regia | `onReloadSync` |  | no | da validare | - | no | da verificare |
| 80 | src\components\CronometroLayout.tsx:167 | src\components\CronometroLayout.tsx | Fine sessione | `onFine` |  | si | da validare | - | no | da verificare |
| 81 | src\components\CronometroLayout.tsx:179 | src\components\CronometroLayout.tsx | Esci dalla vista cronometro | `onExitPronta` |  | si | da validare | - | no | da verificare |
| 82 | src\components\CronometroLayout.tsx:190 | src\components\CronometroLayout.tsx | Azzera sessione | `onRequestReset` |  | si | da validare | - | no | da verificare |
| 83 | src\components\CronometroLayout.tsx:198 | src\components\CronometroLayout.tsx | Annulla ultima azione | `undo` | si | no | da validare | - | no | da verificare |
| 84 | src\components\CronometroLayout.tsx:209 | src\components\CronometroLayout.tsx | Altre azioni cronometro | `() => setAzioniAperte(open => !open)` |  | no | da validare | - | no | da verificare |
| 85 | src\components\CronometroLayout.tsx:222 | src\components\CronometroLayout.tsx | {lanesVisibili.map(lane => ( | `() => onFocusCorsia(null)` |  | no | da validare | - | no | da verificare |
| 86 | src\components\CronometroLayout.tsx:224 | src\components\CronometroLayout.tsx | ))} | `() => onFocusCorsia(lane.numero)` |  | no | da validare | - | no | da verificare |
| 87 | src\components\CronometroLayout.tsx:232 | src\components\CronometroLayout.tsx | Ricarica composizione | `() => { onReloadSync(); setAzioniAperte(false); ` |  | no | da validare | - | no | da verificare |
| 88 | src\components\CronometroLayout.tsx:237 | src\components\CronometroLayout.tsx | Fine sessione | `() => { onFine(); setAzioniAperte(false); ` |  | si | da validare | - | no | da verificare |
| 89 | src\components\CronometroLayout.tsx:242 | src\components\CronometroLayout.tsx | Esci dalla vista cronometro | `() => { onExitPronta(); setAzioniAperte(false); ` |  | si | da validare | - | no | da verificare |
| 90 | src\components\CronometroLayout.tsx:246 | src\components\CronometroLayout.tsx | Azzera sessione | `() => { onRequestReset(); setAzioniAperte(false); ` |  | si | da validare | - | no | da verificare |
| 91 | src\components\CronometroLayout.tsx:249 | src\components\CronometroLayout.tsx | Annulla ultima azione | `() => { undo(); setAzioniAperte(false); ` | si | no | da validare | - | no | da verificare |
| 92 | src\components\CronometroLayout.tsx:283 | src\components\CronometroLayout.tsx | type="button" | `onReloadSync` |  | no | da validare | - | no | da verificare |
| 93 | src\components\CronometroLayout.tsx:290 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lanesVisibili[0])` |  | no | da validare | - | no | da verificare |
| 94 | src\components\CronometroLayout.tsx:316 | src\components\CronometroLayout.tsx | type="button" | `() => denseOverview ? onFocusCorsia(lane.numero) : onOpenLan` |  | no | da validare | - | no | da verificare |
| 95 | src\components\CronometroLayout.tsx:344 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenLaneSheet(lane)` |  | no | da validare | - | no | da verificare |
| 96 | src\components\CronometroLayout.tsx:391 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lane)` |  | no | da validare | - | no | da verificare |
| 97 | src\components\CronometroLayout.tsx:407 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lane)` |  | no | da validare | - | no | da verificare |
| 98 | src\components\CronometroLayout.tsx:420 | src\components\CronometroLayout.tsx | type="button" | `addLane` |  | no | da validare | - | no | da verificare |
| 99 | src\components\CronometroLayout.tsx:437 | src\components\CronometroLayout.tsx | SERIE SUCC. | `onNextSerie` |  | no | da validare | - | no | da verificare |
| 100 | src\components\CronometroLayout.tsx:443 | src\components\CronometroLayout.tsx | type="button" | `onLapGenerale` |  | no | da validare | - | no | da verificare |
| 101 | src\components\CronometroLayout.tsx:450 | src\components\CronometroLayout.tsx | type="button" | `-` |  | no | da validare | - | no | da verificare |
| 102 | src\components\CronometroLayout.tsx:465 | src\components\CronometroLayout.tsx | type="button" | `onResume` |  | no | da validare | - | no | da verificare |
| 103 | src\components\CronometroLayout.tsx:472 | src\components\CronometroLayout.tsx | type="button" | `onFine` |  | si | da validare | - | no | da verificare |
| 104 | src\components\CronometroLayout.tsx:481 | src\components\CronometroLayout.tsx | type="button" | `onVia` |  | no | da validare | - | no | da verificare |
| 105 | src\components\cronometroParts.tsx:164 | src\components\cronometroParts.tsx | type="button" | `e => {
        e.stopPropagation();
        onToggleStop()` |  | si | da validare | - | no | da verificare |
| 106 | src\components\cronometroParts.tsx:400 | src\components\cronometroParts.tsx | onChange(Math.min(max, value + step))} className="w-12 h-12  | `() => onChange(Math.max(min, value - step))` |  | no | da validare | - | no | da verificare |
| 107 | src\components\cronometroParts.tsx:402 | src\components\cronometroParts.tsx | ); | `() => onChange(Math.min(max, value + step))` |  | no | da validare | - | no | da verificare |
| 108 | src\components\cronometroParts.tsx:411 | src\components\cronometroParts.tsx | type="button" | `() => onPick(null)` |  | no | da validare | - | no | da verificare |
| 109 | src\components\cronometroParts.tsx:420 | src\components\cronometroParts.tsx | key= | `() => onPick(v)` |  | no | da validare | - | no | da verificare |
| 110 | src\components\cronometroParts.tsx:436 | src\components\cronometroParts.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | da verificare |
| 111 | src\components\cronometroParts.tsx:461 | src\components\cronometroParts.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 112 | src\components\cronometroParts.tsx:483 | src\components\cronometroParts.tsx | key= | `() => onAddAthlete(lane.numero, a)` |  | no | da validare | - | no | da verificare |
| 113 | src\components\cronometroParts.tsx:530 | src\components\cronometroParts.tsx | type="button" | `() => onRemoveLane(lane)` |  | no | da validare | - | no | da verificare |
| 114 | src\components\cronometroParts.tsx:590 | src\components\cronometroParts.tsx | type="button" | `() => onSetAthleteRip(laneNumero, athlete.id, null)` |  | no | da validare | - | no | da verificare |
| 115 | src\components\cronometroParts.tsx:601 | src\components\cronometroParts.tsx | onSetTargetLaps(laneNumero, athlete.id, (athlete.targetLaps  | `() => onSetTargetLaps(laneNumero, athlete.id, athlete.target` |  | no | da validare | - | no | da verificare |
| 116 | src\components\cronometroParts.tsx:603 | src\components\cronometroParts.tsx | {athlete.targetLaps != null && ( | `() => onSetTargetLaps(laneNumero, athlete.id, (athlete.targe` |  | no | da validare | - | no | da verificare |
| 117 | src\components\cronometroParts.tsx:605 | src\components\cronometroParts.tsx | )} | `() => onSetTargetLaps(laneNumero, athlete.id, null)` |  | no | da validare | - | no | da verificare |
| 118 | src\components\cronometroParts.tsx:611 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, -1000)} className="h-12 | `() => onCorrectLap(laneNumero, athlete.id, -5000)` | si | no | da validare | - | no | da verificare |
| 119 | src\components\cronometroParts.tsx:612 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, 1000)} className="h-12  | `() => onCorrectLap(laneNumero, athlete.id, -1000)` | si | no | da validare | - | no | da verificare |
| 120 | src\components\cronometroParts.tsx:613 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, 5000)} className="h-12  | `() => onCorrectLap(laneNumero, athlete.id, 1000)` | si | no | da validare | - | no | da verificare |
| 121 | src\components\cronometroParts.tsx:614 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, Number.MIN_SAFE_INTEGER | `() => onCorrectLap(laneNumero, athlete.id, 5000)` | si | no | da validare | - | no | da verificare |
| 122 | src\components\cronometroParts.tsx:615 | src\components\cronometroParts.tsx | (icona) | `() => onCorrectLap(laneNumero, athlete.id, Number.MIN_SAFE_I` | si | no | da validare | - | no | da verificare |
| 123 | src\components\cronometroParts.tsx:620 | src\components\cronometroParts.tsx | (icona) | `() => onToggleFermo(laneNumero, athlete.id)` |  | no | da validare | - | no | da verificare |
| 124 | src\components\cronometroParts.tsx:625 | src\components\cronometroParts.tsx | Rimuovi | `() => onRemoveAthlete(laneNumero, athlete.id)` |  | si | da validare | - | no | da verificare |
| 125 | src\components\cronometroParts.tsx:660 | src\components\cronometroParts.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 126 | src\components\cronometroParts.tsx:692 | src\components\cronometroParts.tsx | (icona) | `onSalva` | si | no | da validare | - | no | da verificare |
| 127 | src\components\cronometroParts.tsx:695 | src\components\cronometroParts.tsx | Copia testo | `onCopia` |  | no | da validare | - | no | da verificare |
| 128 | src\components\cronometroParts.tsx:699 | src\components\cronometroParts.tsx | Torna alla seduta | `onRiprendi` |  | no | da validare | - | no | da verificare |
| 129 | src\components\cronometroParts.tsx:703 | src\components\cronometroParts.tsx | Nuova sessione | `onNuovaSessione` |  | no | da validare | - | no | da verificare |
| 130 | src\components\CronometroVasca.tsx:1147 | src\components\CronometroVasca.tsx | Chiudi finestra | `() => setConfirmReset(false)` |  | si | da validare | - | no | da verificare |
| 131 | src\components\CronometroVasca.tsx:1152 | src\components\CronometroVasca.tsx | Azzera | `() => setConfirmReset(false)` |  | si | da validare | - | no | da verificare |
| 132 | src\components\CronometroVasca.tsx:1153 | src\components\CronometroVasca.tsx | (icona) | `handleReset` |  | si | da validare | - | no | da verificare |
| 133 | src\components\CronometroVasca.tsx:1166 | src\components\CronometroVasca.tsx | type="button" | `() => {
                  sessionStorage.setItem('finp_vasc` |  | no | da validare | - | no | da verificare |
| 134 | src\components\CronometroVasca.tsx:1180 | src\components\CronometroVasca.tsx | type="button" | `() => {
                  const prev = leggiSessioneVasca()` |  | no | da validare | - | no | da verificare |
| 135 | src\components\CronometroVasca.tsx:1214 | src\components\CronometroVasca.tsx | type="button" | `() => { setStopToast(false); undo(); ` |  | si | da validare | - | no | da verificare |
| 136 | src\components\CronometroVasca.tsx:1227 | src\components\CronometroVasca.tsx | Chiudi finestra | `() => resolveOverride('keep')` |  | si | da validare | - | no | da verificare |
| 137 | src\components\CronometroVasca.tsx:1234 | src\components\CronometroVasca.tsx | Mantieni | `() => resolveOverride('keep')` |  | no | da validare | - | no | da verificare |
| 138 | src\components\CronometroVasca.tsx:1237 | src\components\CronometroVasca.tsx | Sovrascrivi | `() => resolveOverride('overwrite')` |  | no | da validare | - | no | da verificare |
| 139 | src\components\CronometroVasca.tsx:1262 | src\components\CronometroVasca.tsx | Chiudi storico | `() => setStoricoOpen(false)` |  | no | da validare | - | no | da verificare |
| 140 | src\components\CronometroVasca.tsx:1266 | src\components\CronometroVasca.tsx | Chiudi | `() => setStoricoOpen(false)` |  | no | da validare | - | no | da verificare |
| 141 | src\components\CronometroVasca.tsx:1275 | src\components\CronometroVasca.tsx | key= | `() => { setStoricoOpen(false); setStoricoSelezionata(e); ` |  | no | da validare | - | no | da verificare |
| 142 | src\components\DatiScreen.tsx:127 | src\components\DatiScreen.tsx | type="button" | `() => setModalitaNuovoModal(true)` |  | no | da validare | - | no | da verificare |
| 143 | src\components\DatiScreen.tsx:166 | src\components\DatiScreen.tsx | type="button" | `() => setVistaSchede('calendario')` |  | no | da validare | - | no | da verificare |
| 144 | src\components\DatiScreen.tsx:176 | src\components\DatiScreen.tsx | type="button" | `() => setVistaSchede('lista')` |  | no | da validare | - | no | da verificare |
| 145 | src\components\DatiScreen.tsx:189 | src\components\DatiScreen.tsx | type="button" | `() => setCalendarioEspanso(v => !v)` |  | no | da validare | - | no | da verificare |
| 146 | src\components\DatiScreen.tsx:197 | src\components\DatiScreen.tsx | type="button" | `() => setModalitaNuovoModal(true)` |  | no | da validare | - | no | da verificare |
| 147 | src\components\DatiScreen.tsx:213 | src\components\DatiScreen.tsx | Settimana precedente | `() => {
                      const parsed = parseData(calen` |  | no | da validare | - | no | da verificare |
| 148 | src\components\DatiScreen.tsx:230 | src\components\DatiScreen.tsx | Settimana successiva | `() => {
                      const parsed = parseData(calen` |  | no | da validare | - | no | da verificare |
| 149 | src\components\DatiScreen.tsx:269 | src\components\DatiScreen.tsx | key= | `() => {
                            if (workoutGiorno) setSe` |  | no | da validare | - | no | da verificare |
| 150 | src\components\DatiScreen.tsx:304 | src\components\DatiScreen.tsx | Chiudi | `() => setEditMode(false)` |  | no | da validare | - | no | da verificare |
| 151 | src\components\DatiScreen.tsx:333 | src\components\DatiScreen.tsx | Salva Allenamento | `salvaAllenamento` |  | no | da validare | - | no | da verificare |
| 152 | src\components\DatiScreen.tsx:336 | src\components\DatiScreen.tsx | Annulla | `() => setEditMode(false)` |  | no | da validare | - | no | da verificare |
| 153 | src\components\DatiScreen.tsx:395 | src\components\DatiScreen.tsx | type="button" | `() => {
                  setModalitaNuovoModal(false);
    ` |  | no | da validare | - | no | da verificare |
| 154 | src\components\DatiScreen.tsx:412 | src\components\DatiScreen.tsx | type="button" | `() => {
                  setModalitaNuovoModal(false);
    ` |  | no | da validare | - | no | da verificare |
| 155 | src\components\DatiScreen.tsx:523 | src\components\DatiScreen.tsx | Indietro | `onIndietro` |  | no | da validare | - | no | da verificare |
| 156 | src\components\DatiScreen.tsx:598 | src\components\DatiScreen.tsx | className="flex-1" | `copia` |  | no | da validare | - | no | da verificare |
| 157 | src\components\ErrorBoundary.tsx:66 | src\components\ErrorBoundary.tsx | type="button" | `this.esportaDatiEmergenza` |  | no | da validare | - | no | da verificare |
| 158 | src\components\ErrorBoundary.tsx:74 | src\components\ErrorBoundary.tsx | type="button" | `() => {
                  sessionStorage.removeItem('finp_a` |  | no | da validare | - | no | da verificare |
| 159 | src\components\ErrorBoundary.tsx:84 | src\components\ErrorBoundary.tsx | type="button" | `() => window.location.reload()` |  | no | da validare | - | no | da verificare |
| 160 | src\components\EsercizioEditor.tsx:113 | src\components\EsercizioEditor.tsx | type="button" | `() => setMostraTemplate(!mostraTemplate)` |  | no | da validare | - | no | da verificare |
| 161 | src\components\EsercizioEditor.tsx:125 | src\components\EsercizioEditor.tsx | type="button" | `aggiungiEsercizio` |  | no | da validare | - | no | da verificare |
| 162 | src\components\EsercizioEditor.tsx:162 | src\components\EsercizioEditor.tsx | Elimina template | `(e) => {
                      e.stopPropagation();
        ` |  | si | da validare | - | no | da verificare |
| 163 | src\components\EsercizioEditor.tsx:200 | src\components\EsercizioEditor.tsx | Salva come template | `() => setSalvaComeTemplate(salvaComeTemplate === idx ? null ` |  | no | da validare | - | no | da verificare |
| 164 | src\components\EsercizioEditor.tsx:211 | src\components\EsercizioEditor.tsx | Elimina esercizio | `() => eliminaEsercizio(es.id)` |  | si | da validare | - | no | da verificare |
| 165 | src\components\EsercizioEditor.tsx:232 | src\components\EsercizioEditor.tsx | type="button" | `() => salvaComeTemplateClick(idx)` |  | no | da validare | - | no | da verificare |
| 166 | src\components\EsercizioEditor.tsx:311 | src\components\EsercizioEditor.tsx | key= | `() => toggleAttrezzo(es.id, att)` |  | no | da validare | - | no | da verificare |
| 167 | src\components\EsercizioEditor.tsx:374 | src\components\EsercizioEditor.tsx | type="button" | `handleSalva` | si | no | da validare | - | no | da verificare |
| 168 | src\components\EsercizioEditor.tsx:383 | src\components\EsercizioEditor.tsx | type="button" | `onAnnulla` |  | no | da validare | - | no | da verificare |
| 169 | src\components\FontiScreen.tsx:63 | src\components\FontiScreen.tsx | Verifica aggiornamenti | `handleVerificaOra` | si | no | da validare | - | no | da verificare |
| 170 | src\components\GeneraSchedaIAModal.tsx:165 | src\components\GeneraSchedaIAModal.tsx | Configurazione IA | `() => setMostraConfig(!mostraConfig)` |  | no | da validare | - | no | da verificare |
| 171 | src\components\GeneraSchedaIAModal.tsx:168 | src\components\GeneraSchedaIAModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 172 | src\components\GeneraSchedaIAModal.tsx:207 | src\components\GeneraSchedaIAModal.tsx | type="button" | `() => setMostraApiKey(!mostraApiKey)` |  | no | da validare | - | no | da verificare |
| 173 | src\components\GeneraSchedaIAModal.tsx:216 | src\components\GeneraSchedaIAModal.tsx | Rimuovi chiave API | `() => setConfig({ ...config, apiKey: '' ` |  | si | da validare | - | no | da verificare |
| 174 | src\components\GeneraSchedaIAModal.tsx:241 | src\components\GeneraSchedaIAModal.tsx | Salva configurazione | `salvaConfig` |  | no | da validare | - | no | da verificare |
| 175 | src\components\GeneraSchedaIAModal.tsx:252 | src\components\GeneraSchedaIAModal.tsx | Copia prompt | `copiaPrompt` |  | no | da validare | - | no | da verificare |
| 176 | src\components\GeneraSchedaIAModal.tsx:255 | src\components\GeneraSchedaIAModal.tsx | Apri IA web | `apriWeb` |  | no | da validare | - | no | da verificare |
| 177 | src\components\GeneraSchedaIAModal.tsx:269 | src\components\GeneraSchedaIAModal.tsx | type="button" | `generaConAPI` | si | no | da validare | - | no | da verificare |
| 178 | src\components\GeneraSchedaIAModal.tsx:278 | src\components\GeneraSchedaIAModal.tsx | (icona) | `apriWeb` |  | no | da validare | - | no | da verificare |
| 179 | src\components\GeneraSchedaIAModal.tsx:313 | src\components\GeneraSchedaIAModal.tsx | type="button" | `usaTestoIA` | si | no | da validare | - | no | da verificare |
| 180 | src\components\IscrittiGaraPanel.tsx:114 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => setOpen(v => !v)` |  | no | da validare | - | no | da verificare |
| 181 | src\components\IscrittiGaraPanel.tsx:173 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => rimuoviEvento(iscr, idx)` |  | si | da validare | - | no | da verificare |
| 182 | src\components\IscrittiGaraPanel.tsx:199 | src\components\IscrittiGaraPanel.tsx | Rimuovi iscrizione | `() => {
                            if (window.confirm(`Rim` |  | si | da validare | - | no | da verificare |
| 183 | src\components\IscrittiGaraPanel.tsx:228 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => aggiungiEvento(iscr)` | si | no | da validare | - | no | da verificare |
| 184 | src\components\IscrittiGaraPanel.tsx:276 | src\components\IscrittiGaraPanel.tsx | key= | `() => toggleEvento(chiave)` |  | no | da validare | - | no | da verificare |
| 185 | src\components\IscrittiGaraPanel.tsx:293 | src\components\IscrittiGaraPanel.tsx | type="button" | `confermaIscrizione` | si | no | da validare | - | no | da verificare |
| 186 | src\components\LoginScreen.tsx:90 | src\components\LoginScreen.tsx | onClick= | `onSkip` |  | no | da validare | - | no | da verificare |
| 187 | src\components\LoginScreen.tsx:142 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(false); setError(null); ` |  | no | da validare | - | no | da verificare |
| 188 | src\components\LoginScreen.tsx:153 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(true); setError(null); ` |  | no | da validare | - | no | da verificare |
| 189 | src\components\LoginScreen.tsx:167 | src\components\LoginScreen.tsx | type="button" | `async () => {
                  setLoading(true); setError(` | si | no | da validare | - | no | da verificare |
| 190 | src\components\LoginScreen.tsx:238 | src\components\LoginScreen.tsx | type="button" | `() => setShowPassword(!showPassword)` |  | no | da validare | - | no | da verificare |
| 191 | src\components\LoginScreen.tsx:268 | src\components\LoginScreen.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | da verificare |
| 192 | src\components\LoginScreen.tsx:286 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(!isRegistering); setError(null); ` |  | no | da validare | - | no | da verificare |
| 193 | src\components\LoginScreen.tsx:297 | src\components\LoginScreen.tsx | onClick= | `onSkip` |  | no | da validare | - | no | da verificare |
| 194 | src\components\Navbar.tsx:63 | src\components\Navbar.tsx | key= | `() => vai(key)` |  | no | da validare | - | no | da verificare |
| 195 | src\components\Navbar.tsx:154 | src\components\Navbar.tsx | key= | `() => vai(key)` |  | no | da validare | - | no | da verificare |
| 196 | src\components\Navbar.tsx:192 | src\components\Navbar.tsx | type="button" | `() => vai('oggi')` |  | no | da validare | - | no | da verificare |
| 197 | src\components\Navbar.tsx:214 | src\components\Navbar.tsx | (icona) | `() => setBackupOpen(true)` |  | no | da validare | - | no | da verificare |
| 198 | src\components\Navbar.tsx:218 | src\components\Navbar.tsx | (icona) | `() => setAspettoOpen(true)` |  | no | da validare | - | no | da verificare |
| 199 | src\components\Navbar.tsx:234 | src\components\Navbar.tsx | type="button" | `() => vai('oggi')` |  | no | da validare | - | no | da verificare |
| 200 | src\components\Navbar.tsx:269 | src\components\Navbar.tsx | Aspetto | `() => setAspettoOpen(true)` |  | no | da validare | - | no | da verificare |
| 201 | src\components\Navbar.tsx:277 | src\components\Navbar.tsx | Backup e dati | `() => setBackupOpen(true)` |  | no | da validare | - | no | da verificare |
| 202 | src\components\Navbar.tsx:292 | src\components\Navbar.tsx | Chiudi finestra | `() => setAspettoOpen(false)` |  | si | da validare | - | no | da verificare |
| 203 | src\components\Navbar.tsx:302 | src\components\Navbar.tsx | Chiudi | `() => setAspettoOpen(false)` |  | no | da validare | - | no | da verificare |
| 204 | src\components\Navbar.tsx:315 | src\components\Navbar.tsx | key= | `() => setThemeMode(item.id)` |  | no | da validare | - | no | da verificare |
| 205 | src\components\Navbar.tsx:333 | src\components\Navbar.tsx | type="button" | `() => {
                  const on = !feedbackOn;
          ` |  | no | da validare | - | no | da verificare |
| 206 | src\components\Navbar.tsx:357 | src\components\Navbar.tsx | Chiudi | `() => setAspettoOpen(false)` |  | no | da validare | - | no | da verificare |
| 207 | src\components\OcrGaraModal.tsx:76 | src\components\OcrGaraModal.tsx | Chiudi | `onCancel` |  | no | da validare | - | no | da verificare |
| 208 | src\components\OcrGaraModal.tsx:84 | src\components\OcrGaraModal.tsx | type="button" | `() => setModoTesto(false)` |  | no | da validare | - | no | da verificare |
| 209 | src\components\OcrGaraModal.tsx:91 | src\components\OcrGaraModal.tsx | type="button" | `() => setModoTesto(true)` |  | no | da validare | - | no | da verificare |
| 210 | src\components\OcrGaraModal.tsx:100 | src\components\OcrGaraModal.tsx | type="button" | `handleRicalcolaDaTesto` |  | no | da validare | - | no | da verificare |
| 211 | src\components\OcrGaraModal.tsx:186 | src\components\OcrGaraModal.tsx | Elimina riga | `() => handleEliminaRiga(r.id)` |  | si | da validare | - | no | da verificare |
| 212 | src\components\OcrGaraModal.tsx:205 | src\components\OcrGaraModal.tsx | type="button" | `handleConferma` |  | no | da validare | - | no | da verificare |
| 213 | src\components\OcrGaraModal.tsx:213 | src\components\OcrGaraModal.tsx | type="button" | `onCancel` |  | no | da validare | - | no | da verificare |
| 214 | src\components\OcrPreviewModal.tsx:43 | src\components\OcrPreviewModal.tsx | Chiudi anteprima OCR | `onCancel` |  | no | da validare | - | no | da verificare |
| 215 | src\components\OcrPreviewModal.tsx:86 | src\components\OcrPreviewModal.tsx | type="button" | `() => onConfirm(text)` |  | no | da validare | - | no | da verificare |
| 216 | src\components\OcrPreviewModal.tsx:94 | src\components\OcrPreviewModal.tsx | type="button" | `onCancel` |  | no | da validare | - | no | da verificare |
| 217 | src\components\OggiScreen.tsx:90 | src\components\OggiScreen.tsx | (icona) | `() => vai('altro', 'piano')` |  | no | da validare | - | no | da verificare |
| 218 | src\components\OggiScreen.tsx:94 | src\components\OggiScreen.tsx | (icona) | `() => vai('squadra')` |  | no | da validare | - | no | da verificare |
| 219 | src\components\OggiScreen.tsx:325 | src\components\OggiScreen.tsx | Cambia tema | `() => setThemeMode(themeMode === 'scuro' ? 'chiaro' : 'scuro` |  | no | da validare | - | no | da verificare |
| 220 | src\components\OggiScreen.tsx:362 | src\components\OggiScreen.tsx | type="button" | `() => vai('vasca')` |  | no | da validare | - | no | da verificare |
| 221 | src\components\OggiScreen.tsx:376 | src\components\OggiScreen.tsx | type="button" | `() => setActivePopup('seduta')` |  | no | da validare | - | no | da verificare |
| 222 | src\components\OggiScreen.tsx:397 | src\components\OggiScreen.tsx | type="button" | `() => setActivePopup('squadra')` |  | no | da validare | - | no | da verificare |
| 223 | src\components\OggiScreen.tsx:420 | src\components\OggiScreen.tsx | type="button" | `() => setActivePopup('gare')` |  | no | da validare | - | no | da verificare |
| 224 | src\components\OggiScreen.tsx:441 | src\components\OggiScreen.tsx | type="button" | `() => setActivePopup('acwr')` |  | no | da validare | - | no | da verificare |
| 225 | src\components\OggiScreen.tsx:470 | src\components\OggiScreen.tsx | Chiudi dettagli | `() => setDettagliOpen(false)` |  | no | da validare | - | no | da verificare |
| 226 | src\components\OggiScreen.tsx:474 | src\components\OggiScreen.tsx | Chiudi | `() => setDettagliOpen(false)` |  | no | da validare | - | no | da verificare |
| 227 | src\components\OggiScreen.tsx:522 | src\components\OggiScreen.tsx | type="button" | `() => { setDettagliOpen(false); setModalParametriOpen(true);` |  | no | da validare | - | no | da verificare |
| 228 | src\components\OggiScreen.tsx:530 | src\components\OggiScreen.tsx | type="button" | `() => { setDettagliOpen(false); setModalIAOpen(true); ` |  | no | da validare | - | no | da verificare |
| 229 | src\components\OggiScreen.tsx:546 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | da verificare |
| 230 | src\components\OggiScreen.tsx:550 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | da verificare |
| 231 | src\components\OggiScreen.tsx:562 | src\components\OggiScreen.tsx | Gestisci Squadra Completa | `() => { setActivePopup(null); vai('squadra'); ` |  | no | da validare | - | no | da verificare |
| 232 | src\components\OggiScreen.tsx:571 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | da verificare |
| 233 | src\components\OggiScreen.tsx:575 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | da verificare |
| 234 | src\components\OggiScreen.tsx:586 | src\components\OggiScreen.tsx | Vedi Piano Microciclo | `() => { setActivePopup(null); vai('altro', 'piano'); ` |  | no | da validare | - | no | da verificare |
| 235 | src\components\OggiScreen.tsx:595 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | da verificare |
| 236 | src\components\OggiScreen.tsx:599 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | da verificare |
| 237 | src\components\OggiScreen.tsx:614 | src\components\OggiScreen.tsx | Vedi gare in Piano | `() => { setActivePopup(null); vai('altro', 'piano'); ` |  | no | da validare | - | no | da verificare |
| 238 | src\components\OggiScreen.tsx:671 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setModalEsercizioOpen(false)` |  | si | da validare | - | no | da verificare |
| 239 | src\components\OnboardingModal.tsx:49 | src\components\OnboardingModal.tsx | key= | `() => setSelectedTheme(item.id)` |  | no | da validare | - | no | da verificare |
| 240 | src\components\OnboardingModal.tsx:67 | src\components\OnboardingModal.tsx | type="button" | `handleSave` |  | no | da validare | - | no | da verificare |
| 241 | src\components\ParametriSedutaModal.tsx:95 | src\components\ParametriSedutaModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 242 | src\components\ParametriSedutaModal.tsx:108 | src\components\ParametriSedutaModal.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | da verificare |
| 243 | src\components\ParametriSedutaModal.tsx:141 | src\components\ParametriSedutaModal.tsx | key= | `() => setDurata(d)` |  | no | da validare | - | no | da verificare |
| 244 | src\components\ParametriSedutaModal.tsx:193 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onApplicaOggi(nuoviParametri); onClose(); ` |  | no | da validare | - | no | da verificare |
| 245 | src\components\ParametriSedutaModal.tsx:200 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onApplicaGiorno(nuoviParametri); onClose(); ` |  | no | da validare | - | no | da verificare |
| 246 | src\components\ParametriSedutaModal.tsx:210 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onRimuoviOverride(); onClose(); ` |  | si | da validare | - | no | da verificare |
| 247 | src\components\ParaSwimmingAnalyticsView.tsx:325 | src\components\ParaSwimmingAnalyticsView.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | da verificare |
| 248 | src\components\PianoAtletaPanel.tsx:86 | src\components\PianoAtletaPanel.tsx | type="button" | `stampa` |  | no | da validare | - | no | da verificare |
| 249 | src\components\PianoAtletaPanel.tsx:93 | src\components\PianoAtletaPanel.tsx | type="button" | `esportaCsv` |  | no | da validare | - | no | da verificare |
| 250 | src\components\pianoModali.tsx:121 | src\components\pianoModali.tsx | type="button" | `() => {
              const ini = parseData(inizioStagione)` |  | no | da validare | - | no | da verificare |
| 251 | src\components\pianoModali.tsx:186 | src\components\pianoModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | da verificare |
| 252 | src\components\pianoModali.tsx:199 | src\components\pianoModali.tsx | key= | `() => setTipo(t)` |  | no | da validare | - | no | da verificare |
| 253 | src\components\pianoModali.tsx:296 | src\components\pianoModali.tsx | type="button" | `() => onSblocca(micro)` |  | no | da validare | - | no | da verificare |
| 254 | src\components\pianoModali.tsx:308 | src\components\pianoModali.tsx | type="button" | `onChiudi` |  | no | da validare | - | no | da verificare |
| 255 | src\components\pianoModali.tsx:315 | src\components\pianoModali.tsx | type="button" | `() => {
                onSalva({
                  ...mic` | si | no | da validare | - | no | da verificare |
| 256 | src\components\pianoOverlayModals.tsx:42 | src\components\pianoOverlayModals.tsx | Chiudi | `() => setEvento(null)` |  | no | da validare | - | no | da verificare |
| 257 | src\components\pianoOverlayModals.tsx:107 | src\components\pianoOverlayModals.tsx | type="button" | `() => {
              const d1 = parseData(evento.dal);
  ` |  | no | da validare | - | no | da verificare |
| 258 | src\components\pianoOverlayModals.tsx:139 | src\components\pianoOverlayModals.tsx | type="button" | `() => setEvento(null)` |  | no | da validare | - | no | da verificare |
| 259 | src\components\pianoOverlayModals.tsx:176 | src\components\pianoOverlayModals.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | da verificare |
| 260 | src\components\pianoOverlayModals.tsx:189 | src\components\pianoOverlayModals.tsx | key= | `() => setNumCorsie(n)` |  | no | da validare | - | no | da verificare |
| 261 | src\components\pianoOverlayModals.tsx:213 | src\components\pianoOverlayModals.tsx | key= | `() => onTogglePresente(a.id)` |  | no | da validare | - | no | da verificare |
| 262 | src\components\pianoOverlayModals.tsx:264 | src\components\pianoOverlayModals.tsx | type="button" | `onChiudi` |  | no | da validare | - | no | da verificare |
| 263 | src\components\PianoScreen.tsx:229 | src\components\PianoScreen.tsx | type="button" | `() => setMenuAltroOpen(v => !v)` |  | no | da validare | - | no | da verificare |
| 264 | src\components\PianoScreen.tsx:242 | src\components\PianoScreen.tsx | Chiudi menu | `() => setMenuAltroOpen(false)` |  | no | da validare | - | no | da verificare |
| 265 | src\components\PianoScreen.tsx:249 | src\components\PianoScreen.tsx | type="button" | `() => { setMenuAltroOpen(false); setModalParametriPianoOpen(` |  | no | da validare | - | no | da verificare |
| 266 | src\components\PianoScreen.tsx:258 | src\components\PianoScreen.tsx | type="button" | `() => {
                        setMenuAltroOpen(false);
 ` |  | no | da validare | - | no | da verificare |
| 267 | src\components\PianoScreen.tsx:275 | src\components\PianoScreen.tsx | type="button" | `() => { setMenuAltroOpen(false); setArchiviaConferma(false);` |  | si | da validare | - | no | da verificare |
| 268 | src\components\PianoScreen.tsx:284 | src\components\PianoScreen.tsx | type="button" | `() => {
                        setMenuAltroOpen(false);
 ` |  | no | da validare | - | no | da verificare |
| 269 | src\components\PianoScreen.tsx:314 | src\components\PianoScreen.tsx | type="button" | `() => setVistaPiano('parametri')` |  | no | da validare | - | no | da verificare |
| 270 | src\components\PianoScreen.tsx:326 | src\components\PianoScreen.tsx | type="button" | `() => setVistaPiano('programmazione')` |  | no | da validare | - | no | da verificare |
| 271 | src\components\PianoScreen.tsx:380 | src\components\PianoScreen.tsx | Chiudi modifica date stagione | `() => setModificaDateOpen(false)` |  | no | da validare | - | no | da verificare |
| 272 | src\components\PianoScreen.tsx:434 | src\components\PianoScreen.tsx | type="button" | `() => setModificaDateOpen(false)` |  | no | da validare | - | no | da verificare |
| 273 | src\components\PianoScreen.tsx:441 | src\components\PianoScreen.tsx | type="button" | `() => {
                  const pInizio = parseData(modIniz` |  | no | da validare | - | no | da verificare |
| 274 | src\components\PianoScreen.tsx:509 | src\components\PianoScreen.tsx | type="button" | `() => salvaImpostazioni({ ...impostazioni, giorni: undefined` |  | si | da validare | - | no | da verificare |
| 275 | src\components\PianoScreen.tsx:523 | src\components\PianoScreen.tsx | key= | `() => {
                      const current = parametriEffe` |  | no | da validare | - | no | da verificare |
| 276 | src\components\PianoScreen.tsx:589 | src\components\PianoScreen.tsx | key= | `() => impostaParametriGiorno(dow, { ...p, vascaMetri: v ` |  | no | da validare | - | no | da verificare |
| 277 | src\components\PianoScreen.tsx:621 | src\components\PianoScreen.tsx | key= | `() => impostaParametriGiorno(dow, { ...p, numeroCorsie: n ` |  | no | da validare | - | no | da verificare |
| 278 | src\components\PianoScreen.tsx:642 | src\components\PianoScreen.tsx | key= | `() => {
                                const nextList = is` |  | no | da validare | - | no | da verificare |
| 279 | src\components\PianoScreen.tsx:748 | src\components\PianoScreen.tsx | type="button" | `() => {
                salvaImpostazioni({
              ` |  | no | da validare | - | no | da verificare |
| 280 | src\components\PianoScreen.tsx:762 | src\components\PianoScreen.tsx | type="button" | `rigeneraPianoCompleto` |  | no | da validare | - | no | da verificare |
| 281 | src\components\PianoScreen.tsx:787 | src\components\PianoScreen.tsx | Opzioni periodizzazione | `() => setMenuPeriodo(v => !v)` |  | no | da validare | - | no | da verificare |
| 282 | src\components\PianoScreen.tsx:798 | src\components\PianoScreen.tsx | Chiudi menu | `() => setMenuPeriodo(false)` |  | no | da validare | - | no | da verificare |
| 283 | src\components\PianoScreen.tsx:800 | src\components\PianoScreen.tsx | type="button" | `() => {
                            setMenuPeriodo(false);
` |  | no | da validare | - | no | da verificare |
| 284 | src\components\PianoScreen.tsx:815 | src\components\PianoScreen.tsx | type="button" | `() => { setEspandiTutti(!espandiTutti); setMenuPeriodo(false` |  | no | da validare | - | no | da verificare |
| 285 | src\components\PianoScreen.tsx:887 | src\components\PianoScreen.tsx | key= | `() => {
                        setSelectedMacroId(ma.id);
` |  | no | da validare | - | no | da verificare |
| 286 | src\components\PianoScreen.tsx:940 | src\components\PianoScreen.tsx | key= | `() => setSelectedMesoId(me.id)` |  | no | da validare | - | no | da verificare |
| 287 | src\components\PianoScreen.tsx:1025 | src\components\PianoScreen.tsx | key= | `() => focusMicro(mi.id)` |  | no | da validare | - | no | da verificare |
| 288 | src\components\PianoScreen.tsx:1212 | src\components\PianoScreen.tsx | type="button" | `() => setMicroSelezionato(mi)` |  | no | da validare | - | no | da verificare |
| 289 | src\components\PianoScreen.tsx:1333 | src\components\PianoScreen.tsx | type="button" | `() => setMicroSelezionato(mi)` |  | no | da validare | - | no | da verificare |
| 290 | src\components\PianoScreen.tsx:1360 | src\components\PianoScreen.tsx | type="button" | `() => setGareAperte(v => !v)` |  | no | da validare | - | no | da verificare |
| 291 | src\components\PianoScreen.tsx:1451 | src\components\PianoScreen.tsx | Chiudi archiviazione stagione | `() => setArchiviaOpen(false)` |  | si | da validare | - | no | da verificare |
| 292 | src\components\PianoScreen.tsx:1490 | src\components\PianoScreen.tsx | type="button" | `() => { setArchiviaConferma(false); setArchiviaOpen(false); ` |  | si | da validare | - | no | da verificare |
| 293 | src\components\PianoScreen.tsx:1497 | src\components\PianoScreen.tsx | type="button" | `async () => {
                    if (!archiviaConferma) {
` | si | si | da validare | - | no | da verificare |
| 294 | src\components\RecordScreen.tsx:43 | src\components\RecordScreen.tsx | key= | `() => onChange(o.value)` |  | no | da validare | - | no | da verificare |
| 295 | src\components\RecordScreen.tsx:157 | src\components\RecordScreen.tsx | type="button" | `() => setRecordInfo(r)` |  | no | da validare | - | no | da verificare |
| 296 | src\components\RecordScreen.tsx:410 | src\components\RecordScreen.tsx | type="button" | `() => setRecordInfo(record)` |  | no | da validare | - | no | da verificare |
| 297 | src\components\RegiaCorsiaCard.tsx:105 | src\components\RegiaCorsiaCard.tsx | type="button" | `e => { e.stopPropagation(); setMenuOpen(v => !v); ` |  | si | da validare | - | no | da verificare |
| 298 | src\components\RegiaCorsiaCard.tsx:116 | src\components\RegiaCorsiaCard.tsx | Chiudi menu corsia | `e => { e.stopPropagation(); setMenuOpen(false); ` |  | si | da validare | - | no | da verificare |
| 299 | src\components\RegiaCorsiaCard.tsx:120 | src\components\RegiaCorsiaCard.tsx | s` : 'Ered.'} | `() => update(a => impostaRipartenzaCorsia(a, c.numero, secon` | si | no | da validare | - | no | da verificare |
| 300 | src\components\RegiaCorsiaCard.tsx:122 | src\components\RegiaCorsiaCard.tsx | {c.ripartenzaCorsia != null && ( | `() => update(a => impostaRipartenzaCorsia(a, c.numero, secon` | si | no | da validare | - | no | da verificare |
| 301 | src\components\RegiaCorsiaCard.tsx:124 | src\components\RegiaCorsiaCard.tsx | )} | `() => update(a => impostaRipartenzaCorsia(a, c.numero, null)` | si | no | da validare | - | no | da verificare |
| 302 | src\components\RegiaCorsiaCard.tsx:127 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => {
                      const opts: (number | null)[]` | si | no | da validare | - | no | da verificare |
| 303 | src\components\RegiaCorsiaCard.tsx:141 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => update(a => impostaBloccoCorsia(a, c.numero, !c.blocca` |  | no | da validare | - | no | da verificare |
| 304 | src\components\RegiaCorsiaCard.tsx:149 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => update(a => ({ ...a, corsie: a.corsie.map(x => x.numer` | si | no | da validare | - | no | da verificare |
| 305 | src\components\RegiaCorsiaCard.tsx:232 | src\components\RegiaCorsiaCard.tsx | type="button" | `e => {
                        e.stopPropagation();
      ` |  | si | da validare | - | no | da verificare |
| 306 | src\components\RegiaNonAssegnati.tsx:51 | src\components\RegiaNonAssegnati.tsx | key= | `() => onTapAtleta(a.id)` | si | no | da validare | - | no | da verificare |
| 307 | src\components\RegiaNonAssegnati.tsx:90 | src\components\RegiaNonAssegnati.tsx | type="button" | `onToggleNonPresenti` |  | no | da validare | - | no | da verificare |
| 308 | src\components\RegiaNonAssegnati.tsx:104 | src\components\RegiaNonAssegnati.tsx | key= | `() => onTogglePresente(a.id)` | si | no | da validare | - | no | da verificare |
| 309 | src\components\RegiaSheetAtleta.tsx:32 | src\components\RegiaSheetAtleta.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | da verificare |
| 310 | src\components\RegiaSheetAtleta.tsx:44 | src\components\RegiaSheetAtleta.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 311 | src\components\RegiaSheetAtleta.tsx:63 | src\components\RegiaSheetAtleta.tsx | key= | `() => {
                  if (!attiva) update(a => assegnaA` | si | no | da validare | - | no | da verificare |
| 312 | src\components\RegiaSheetAtleta.tsx:90 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => scambiaConAdiacente(a, corsia.numero, atle` | si | no | da validare | - | no | da verificare |
| 313 | src\components\RegiaSheetAtleta.tsx:98 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => scambiaConAdiacente(a, corsia.numero, atle` | si | no | da validare | - | no | da verificare |
| 314 | src\components\RegiaSheetAtleta.tsx:118 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                  const cur = corrente.ripartenzeAt` | si | no | da validare | - | no | da verificare |
| 315 | src\components\RegiaSheetAtleta.tsx:132 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                  const cur = corrente.ripartenzeAt` | si | no | da validare | - | no | da verificare |
| 316 | src\components\RegiaSheetAtleta.tsx:142 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => impostaRipartenzaAtleta(a, atleta.id, null` | si | no | da validare | - | no | da verificare |
| 317 | src\components\RegiaSheetAtleta.tsx:156 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                update(a => rimuoviDaCorsia(a, atle` | si | si | da validare | - | no | da verificare |
| 318 | src\components\RegiaSheetAtleta.tsx:174 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
              onTogglePresente(atleta.id);
       ` | si | no | da validare | - | no | da verificare |
| 319 | src\components\RegiaTecnicaCorsie.tsx:468 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => vaiAVistaVasca('cronometro')` |  | no | da validare | - | no | da verificare |
| 320 | src\components\RegiaTecnicaCorsie.tsx:485 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `ripristinaPrecedente` |  | no | da validare | - | no | da verificare |
| 321 | src\components\RegiaTecnicaCorsie.tsx:492 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setPrecedente(null)` |  | no | da validare | - | no | da verificare |
| 322 | src\components\RegiaTecnicaCorsie.tsx:569 | src\components\RegiaTecnicaCorsie.tsx | Riduci corsie | `() => cambiaNumeroCorsie(-1)` | si | no | da validare | - | no | da verificare |
| 323 | src\components\RegiaTecnicaCorsie.tsx:581 | src\components\RegiaTecnicaCorsie.tsx | Aumenta corsie | `() => cambiaNumeroCorsie(1)` | si | no | da validare | - | no | da verificare |
| 324 | src\components\RegiaTecnicaCorsie.tsx:593 | src\components\RegiaTecnicaCorsie.tsx | Suggerisci cambio corsia, con conferma | `suggerisci` | si | no | da validare | - | no | da verificare |
| 325 | src\components\RegiaTecnicaCorsie.tsx:603 | src\components\RegiaTecnicaCorsie.tsx | Opzioni regia | `() => { setMenuOpen(v => !v); setTrayAperto(false); ` |  | no | da validare | - | no | da verificare |
| 326 | src\components\RegiaTecnicaCorsie.tsx:614 | src\components\RegiaTecnicaCorsie.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | da verificare |
| 327 | src\components\RegiaTecnicaCorsie.tsx:616 | src\components\RegiaTecnicaCorsie.tsx | Svuota tutte le corsie | `() => { setMenuOpen(false); setConfermaSvuota(true); ` |  | si | da validare | - | no | da verificare |
| 328 | src\components\RegiaTecnicaCorsie.tsx:619 | src\components\RegiaTecnicaCorsie.tsx | Stampa composizione | `() => { setMenuOpen(false); stampa(); ` |  | no | da validare | - | no | da verificare |
| 329 | src\components\RegiaTecnicaCorsie.tsx:622 | src\components\RegiaTecnicaCorsie.tsx | Intensità e focus | `() => { setMenuOpen(false); setIntensitaAperta(true); ` |  | no | da validare | - | no | da verificare |
| 330 | src\components\RegiaTecnicaCorsie.tsx:625 | src\components\RegiaTecnicaCorsie.tsx | Presenti di oggi… | `() => { setMenuOpen(false); setPresentiPopup(true); setRicer` |  | no | da validare | - | no | da verificare |
| 331 | src\components\RegiaTecnicaCorsie.tsx:628 | src\components\RegiaTecnicaCorsie.tsx | Vai al cronometro | `() => { setMenuOpen(false); vaiAVistaVasca('cronometro'); ` |  | no | da validare | - | no | da verificare |
| 332 | src\components\RegiaTecnicaCorsie.tsx:636 | src\components\RegiaTecnicaCorsie.tsx | (icona) | `() => cambiaMaxPerCorsia(v)` |  | no | da validare | - | no | da verificare |
| 333 | src\components\RegiaTecnicaCorsie.tsx:652 | src\components\RegiaTecnicaCorsie.tsx | Chiudi avviso | `() => setAvvisoCapacita(null)` |  | no | da validare | - | no | da verificare |
| 334 | src\components\RegiaTecnicaCorsie.tsx:660 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setTrayAperto(v => !v)` |  | no | da validare | - | no | da verificare |
| 335 | src\components\RegiaTecnicaCorsie.tsx:723 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => vaiAVistaVasca('cronometro')` | si | no | da validare | - | no | da verificare |
| 336 | src\components\RegiaTecnicaCorsie.tsx:737 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setIntensitaAperta(false)` |  | no | da validare | - | no | da verificare |
| 337 | src\components\RegiaTecnicaCorsie.tsx:741 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setIntensitaAperta(false)` |  | no | da validare | - | no | da verificare |
| 338 | src\components\RegiaTecnicaCorsie.tsx:759 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setPresentiPopup(false)` |  | no | da validare | - | no | da verificare |
| 339 | src\components\RegiaTecnicaCorsie.tsx:763 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setPresentiPopup(false)` |  | no | da validare | - | no | da verificare |
| 340 | src\components\RegiaTecnicaCorsie.tsx:778 | src\components\RegiaTecnicaCorsie.tsx | Tutti ( ) | `() => scriviParametri({ atletiPresentiIds: atleti.map(a => a` |  | no | da validare | - | no | da verificare |
| 341 | src\components\RegiaTecnicaCorsie.tsx:781 | src\components\RegiaTecnicaCorsie.tsx | Nessuno | `() => scriviParametri({ atletiPresentiIds: [] ` |  | no | da validare | - | no | da verificare |
| 342 | src\components\RegiaTecnicaCorsie.tsx:794 | src\components\RegiaTecnicaCorsie.tsx | key= | `() => togglePresente(a.id)` | si | no | da validare | - | no | da verificare |
| 343 | src\components\RegiaTecnicaCorsie.tsx:816 | src\components\RegiaTecnicaCorsie.tsx | Chiudi finestra | `() => setConfermaSvuota(false)` |  | si | da validare | - | no | da verificare |
| 344 | src\components\RegiaTecnicaCorsie.tsx:823 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setConfermaSvuota(false)` |  | si | da validare | - | no | da verificare |
| 345 | src\components\RegiaTecnicaCorsie.tsx:830 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => {
                  update(a => svuotaCorsie(a));
  ` |  | si | da validare | - | no | da verificare |
| 346 | src\components\RegistroScreen.tsx:201 | src\components\RegistroScreen.tsx | type="button" | `() => {
                const d = dataParsed ?? todayISO();` |  | no | da validare | - | no | da verificare |
| 347 | src\components\RegistroScreen.tsx:271 | src\components\RegistroScreen.tsx | type="button" | `() => {
                        setRighe(prev => ({
      ` |  | no | da validare | - | no | da verificare |
| 348 | src\components\RegistroScreen.tsx:311 | src\components\RegistroScreen.tsx | Diminuisci RPE | `() => setRpe(rpeNum - 1)` |  | no | da validare | - | no | da verificare |
| 349 | src\components\RegistroScreen.tsx:323 | src\components\RegistroScreen.tsx | Aumenta RPE | `() => setRpe(rpeNum + 1)` |  | no | da validare | - | no | da verificare |
| 350 | src\components\RegistroScreen.tsx:348 | src\components\RegistroScreen.tsx | onClick= | `handleSalvaSeduta` | si | no | da validare | - | no | da verificare |
| 351 | src\components\registroSezioni.tsx:96 | src\components\registroSezioni.tsx | key= | `() => setStile(s)` |  | no | da validare | - | no | da verificare |
| 352 | src\components\registroSezioni.tsx:113 | src\components\registroSezioni.tsx | key= | `() => setContesto(c)` |  | no | da validare | - | no | da verificare |
| 353 | src\components\registroSezioni.tsx:128 | src\components\registroSezioni.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | da verificare |
| 354 | src\components\registroSezioni.tsx:150 | src\components\registroSezioni.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | da verificare |
| 355 | src\components\registroSezioni.tsx:225 | src\components\registroSezioni.tsx | Elimina tempo | `() => onElimina(t.id)` |  | si | da validare | - | no | da verificare |
| 356 | src\components\RegolamentiScreen.tsx:147 | src\components\RegolamentiScreen.tsx | type="button" | `() => toggleSezione(chiave)` |  | no | da validare | - | no | da verificare |
| 357 | src\components\RegolamentiScreen.tsx:180 | src\components\RegolamentiScreen.tsx | type="button" | `() => toggleCapitolo(chiave)` |  | no | da validare | - | no | da verificare |
| 358 | src\components\RegolamentiScreen.tsx:245 | src\components\RegolamentiScreen.tsx | Cancella ricerca | `() => setQuery('')` |  | si | da validare | - | no | da verificare |
| 359 | src\components\RegolamentiScreen.tsx:259 | src\components\RegolamentiScreen.tsx | type="button" | `() => setDocFiltro('tutti')` |  | no | da validare | - | no | da verificare |
| 360 | src\components\RegolamentiScreen.tsx:271 | src\components\RegolamentiScreen.tsx | key= | `() => setDocFiltro(d.id)` |  | no | da validare | - | no | da verificare |
| 361 | src\components\RegolamentiScreen.tsx:320 | src\components\RegolamentiScreen.tsx | type="button" | `() => apriRisultato(r)` |  | no | da validare | - | no | da verificare |
| 362 | src\components\RevisioneSchedaModal.tsx:120 | src\components\RevisioneSchedaModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 363 | src\components\RevisioneSchedaModal.tsx:156 | src\components\RevisioneSchedaModal.tsx | type="button" | `() => {
                          const val =
              ` |  | no | da validare | - | no | da verificare |
| 364 | src\components\RevisioneSchedaModal.tsx:180 | src\components\RevisioneSchedaModal.tsx | (icona) | `() => apprendi(idx)` |  | no | da validare | - | no | da verificare |
| 365 | src\components\RevisioneSchedaModal.tsx:197 | src\components\RevisioneSchedaModal.tsx | Applica scheda corretta | `applicaTutto` |  | no | da validare | - | no | da verificare |
| 366 | src\components\RevisioneSchedaModal.tsx:200 | src\components\RevisioneSchedaModal.tsx | Annulla | `onClose` |  | no | da validare | - | no | da verificare |
| 367 | src\components\RisultatiSerie.tsx:129 | src\components\RisultatiSerie.tsx | Chiudi risultati | `onClose` |  | no | da validare | - | no | da verificare |
| 368 | src\components\RisultatiSerie.tsx:178 | src\components\RisultatiSerie.tsx | Azioni risultati | `() => setMenuOpen(v => !v)` |  | no | da validare | - | no | da verificare |
| 369 | src\components\RisultatiSerie.tsx:189 | src\components\RisultatiSerie.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | da verificare |
| 370 | src\components\RisultatiSerie.tsx:192 | src\components\RisultatiSerie.tsx | (icona) | `salva` | si | no | da validare | - | no | da verificare |
| 371 | src\components\RisultatiSerie.tsx:197 | src\components\RisultatiSerie.tsx | Copia testo | `copiaTesto` |  | no | da validare | - | no | da verificare |
| 372 | src\components\RisultatiSerie.tsx:200 | src\components\RisultatiSerie.tsx | Condividi | `condividi` |  | no | da validare | - | no | da verificare |
| 373 | src\components\RisultatiSerie.tsx:203 | src\components\RisultatiSerie.tsx | Esporta CSV | `scaricaCsv` |  | no | da validare | - | no | da verificare |
| 374 | src\components\RisultatiSerie.tsx:206 | src\components\RisultatiSerie.tsx | Stampa | `stampa` |  | no | da validare | - | no | da verificare |
| 375 | src\components\RisultatiSerie.tsx:229 | src\components\RisultatiSerie.tsx | type="button" | `() => setDettaglio(a)` |  | no | da validare | - | no | da verificare |
| 376 | src\components\RisultatiSerie.tsx:273 | src\components\RisultatiSerie.tsx | Chiudi dettaglio | `() => setDettaglio(null)` |  | no | da validare | - | no | da verificare |
| 377 | src\components\RisultatiSerie.tsx:280 | src\components\RisultatiSerie.tsx | Chiudi | `() => setDettaglio(null)` |  | no | da validare | - | no | da verificare |
| 378 | src\components\SchedeVascaScreen.tsx:314 | src\components\SchedeVascaScreen.tsx | Genera scaletta offline | `generaScalettaOffline` |  | no | da validare | - | no | da verificare |
| 379 | src\components\SchedeVascaScreen.tsx:317 | src\components\SchedeVascaScreen.tsx | Salva e apri cronometro | `salvaScalettaEApriCronometro` | si | no | da validare | - | no | da verificare |
| 380 | src\components\SchedeVascaScreen.tsx:344 | src\components\SchedeVascaScreen.tsx | Cronometra la seduta | `salvaScalettaEApriCronometro` |  | no | da validare | - | no | da verificare |
| 381 | src\components\SchedeVascaScreen.tsx:348 | src\components\SchedeVascaScreen.tsx | type="button" | `() => setBloccoAttivo(i => Math.min(i + 1, blocchiSeduta.len` | si | no | da validare | - | no | da verificare |
| 382 | src\components\SchedeVascaScreen.tsx:365 | src\components\SchedeVascaScreen.tsx | type="button" | `() => setTabParametri('sessione')` |  | no | da validare | - | no | da verificare |
| 383 | src\components\SchedeVascaScreen.tsx:378 | src\components\SchedeVascaScreen.tsx | type="button" | `() => setTabParametri('destinatario')` |  | no | da validare | - | no | da verificare |
| 384 | src\components\SchedeVascaScreen.tsx:404 | src\components\SchedeVascaScreen.tsx | type="button" | `() => selezionaAtleta(null)` |  | no | da validare | - | no | da verificare |
| 385 | src\components\SchedeVascaScreen.tsx:417 | src\components\SchedeVascaScreen.tsx | key= | `() => selezionaAtleta(a.id)` |  | no | da validare | - | no | da verificare |
| 386 | src\components\SchedeVascaScreen.tsx:465 | src\components\SchedeVascaScreen.tsx | key= | `() => applicaVasca(v)` |  | no | da validare | - | no | da verificare |
| 387 | src\components\SchedeVascaScreen.tsx:574 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setModalIAOpen(true)` |  | no | da validare | - | no | da verificare |
| 388 | src\components\SchedeVascaScreen.tsx:586 | src\components\SchedeVascaScreen.tsx | (icona) | `resetParametriData` |  | si | da validare | - | no | da verificare |
| 389 | src\components\SchedeVascaScreen.tsx:607 | src\components\SchedeVascaScreen.tsx | (icona) | `generaProposta` |  | no | da validare | - | no | da verificare |
| 390 | src\components\SchedeVascaScreen.tsx:628 | src\components\SchedeVascaScreen.tsx | (icona) | `salvaProposta` |  | no | da validare | - | no | da verificare |
| 391 | src\components\SchedeVascaScreen.tsx:632 | src\components\SchedeVascaScreen.tsx | (icona) | `handleCopy` |  | no | da validare | - | no | da verificare |
| 392 | src\components\SchedeVascaScreen.tsx:636 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setScheda(null)` |  | no | da validare | - | no | da verificare |
| 393 | src\components\SchedeVascaScreen.tsx:646 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setModalIAOpen(true)` |  | no | da validare | - | no | da verificare |
| 394 | src\components\SeriePopup.tsx:111 | src\components\SeriePopup.tsx | Chiudi serie | `onClose` |  | no | da validare | - | no | da verificare |
| 395 | src\components\SeriePopup.tsx:115 | src\components\SeriePopup.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 396 | src\components\SeriePopup.tsx:136 | src\components\SeriePopup.tsx | 10×25 a 30 s | `() => apply(PRESET_10X25)` |  | si | da validare | - | no | da verificare |
| 397 | src\components\SeriePopup.tsx:139 | src\components\SeriePopup.tsx | Libera | `() => { setPreset('custom'); setTargetLaps(null); setDistanz` |  | si | da validare | - | no | da verificare |
| 398 | src\components\SeriePopup.tsx:148 | src\components\SeriePopup.tsx | `} | `() => setTargetLaps(v => v == null ? 5 : Math.max(1, v - 1))` |  | no | da validare | - | no | da verificare |
| 399 | src\components\SeriePopup.tsx:152 | src\components\SeriePopup.tsx | {targetLaps != null && ( | `() => setTargetLaps(v => (v ?? 0) + 1)` |  | no | da validare | - | no | da verificare |
| 400 | src\components\SeriePopup.tsx:154 | src\components\SeriePopup.tsx | )} | `() => setTargetLaps(null)` |  | no | da validare | - | no | da verificare |
| 401 | src\components\SeriePopup.tsx:163 | src\components\SeriePopup.tsx | ))} | `() => { setDistanza(d); setRipartenzeAtleta({` |  | no | da validare | - | no | da verificare |
| 402 | src\components\SeriePopup.tsx:201 | src\components\SeriePopup.tsx | ))} | `() => setRip(v)` |  | no | da validare | - | no | da verificare |
| 403 | src\components\SeriePopup.tsx:216 | src\components\SeriePopup.tsx | Calcola | `calcolaRipartenzeAtleta` |  | no | da validare | - | no | da verificare |
| 404 | src\components\SeriePopup.tsx:226 | src\components\SeriePopup.tsx | s`} | `() => setIntervallo(v)` |  | no | da validare | - | no | da verificare |
| 405 | src\components\SeriePopup.tsx:237 | src\components\SeriePopup.tsx | setScope('non_personalizzati')} className= `}>Solo non perso | `() => setScope('tutti')` |  | no | da validare | - | no | da verificare |
| 406 | src\components\SeriePopup.tsx:238 | src\components\SeriePopup.tsx | )} | `() => setScope('non_personalizzati')` |  | no | da validare | - | no | da verificare |
| 407 | src\components\SeriePopup.tsx:243 | src\components\SeriePopup.tsx | Applica serie ` : ''} | `() => apply()` |  | no | da validare | - | no | da verificare |
| 408 | src\components\SeriePopup.tsx:247 | src\components\SeriePopup.tsx | Storico serie | `onApriStorico` |  | no | da validare | - | no | da verificare |
| 409 | src\components\Sezione.tsx:51 | src\components\Sezione.tsx | type="button" | `() => setAperto(!aperto)` |  | no | da validare | - | no | da verificare |
| 410 | src\components\TempiRipartenzeScreen.tsx:197 | src\components\TempiRipartenzeScreen.tsx | type="button" | `() => setTestModalOpen(true)` |  | no | da validare | - | no | da verificare |
| 411 | src\components\TempiRipartenzeScreen.tsx:442 | src\components\TempiRipartenzeScreen.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | da verificare |
| 412 | src\components\TempiRipartenzeScreen.tsx:500 | src\components\TempiRipartenzeScreen.tsx | Elimina tempo | `() => eliminaTempo(t.id)` |  | si | da validare | - | no | da verificare |
| 413 | src\components\TestCalibrazioneModal.tsx:87 | src\components\TestCalibrazioneModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 414 | src\components\TestCalibrazioneModal.tsx:107 | src\components\TestCalibrazioneModal.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | da verificare |
| 415 | src\components\TestCalibrazioneModal.tsx:153 | src\components\TestCalibrazioneModal.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | da verificare |
| 416 | src\components\TestCalibrazioneModal.tsx:160 | src\components\TestCalibrazioneModal.tsx | type="button" | `onClose` |  | no | da validare | - | no | da verificare |
| 417 | src\components\ui\Button.tsx:48 | src\components\ui\Button.tsx | ref= | `-` | si | no | da validare | - | no | da verificare |
| 418 | src\components\ui\EmptyState.tsx:42 | src\components\ui\EmptyState.tsx | )} | `onAction` |  | no | da validare | - | no | da verificare |
| 419 | src\components\ui\Modal.tsx:54 | src\components\ui\Modal.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | da verificare |
| 420 | src\components\ui\Modal.tsx:74 | src\components\ui\Modal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | da verificare |
| 421 | src\components\ui\Tabs.tsx:65 | src\components\ui\Tabs.tsx | key= | `() => !tab.disabled && onChange(tab.id)` | si | no | da validare | - | no | da verificare |
| 422 | src\components\ui\Toast.tsx:94 | src\components\ui\Toast.tsx | Chiudi notifica | `() => dismiss(t.id)` |  | no | da validare | - | no | da verificare |
| 423 | src\components\WelcomeScreen.tsx:70 | src\components\WelcomeScreen.tsx | type="button" | `() => avvia(true)` |  | no | da validare | - | no | da verificare |
| 424 | src\components\WelcomeScreen.tsx:92 | src\components\WelcomeScreen.tsx | type="button" | `() => avvia(false)` |  | no | da validare | - | no | da verificare |

## Note
- "Effetto atteso" e "Test" vanno compilati per i pulsanti ad alto rischio (Vasca/Regia/Cronometro, Backup/Dati, Piano, scheda atleta).
- Pulsanti non cliccabili in automatico (file picker nativo, stampa, condivisione): verificare a mano.
