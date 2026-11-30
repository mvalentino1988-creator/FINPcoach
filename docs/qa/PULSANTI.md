# Inventario pulsanti — FINPcoach

Inventario rigenerato dopo il giro (FASE 2-5). Generato da scripts/qa/inventory-buttons.mjs il 2026-11-30: 397 occorrenze.

| # | File:riga | Schermata/file | Etichetta | Handler | Disabilitato | Distruttivo | Effetto atteso | Test | Verifica device | Esito |
|---|-----------|----------------|-----------|---------|-------------|-------------|---------------|------|----------------|------|
| 1 | src\App.tsx:147 | src\App.tsx | Chiudi avviso salvataggio | `() => setSaveErrorHidden(true)` |  | no | da validare | - | no | non verificato |
| 2 | src\components\atletaAssenzeSezione.tsx:56 | src\components\atletaAssenzeSezione.tsx | Elimina assenza | `() => onEliminaAssenza(a.id)` |  | si | da validare | - | no | non verificato |
| 3 | src\components\atletaAssenzeSezione.tsx:116 | src\components\atletaAssenzeSezione.tsx | type="button" | `() => {
              if (dalParsed && alParsed) {
       ` | si | no | da validare | - | no | non verificato |
| 4 | src\components\atletaDettaglioModal.tsx:140 | src\components\atletaDettaglioModal.tsx | type="button" | `() => setModificaOpen(true)` |  | no | da validare | - | no | non verificato |
| 5 | src\components\atletaDettaglioModal.tsx:148 | src\components\atletaDettaglioModal.tsx | Chiudi dettaglio atleta | `onChiudi` |  | no | da validare | - | no | non verificato |
| 6 | src\components\atletaDettaglioModal.tsx:278 | src\components\atletaDettaglioModal.tsx | type="button" | `() => applicaClassiStimate(analisi.stimaClassi)` |  | no | da validare | - | no | non verificato |
| 7 | src\components\atletaDettaglioModal.tsx:301 | src\components\atletaDettaglioModal.tsx | type="button" | `generaCodici` |  | no | da validare | - | no | non verificato |
| 8 | src\components\atletaDettaglioModal.tsx:309 | src\components\atletaDettaglioModal.tsx | type="button" | `() => setGestioneTempiOpen(true)` |  | no | da validare | - | no | non verificato |
| 9 | src\components\atletaDettaglioModal.tsx:367 | src\components\atletaDettaglioModal.tsx | Elimina condizione | `() => onEliminaCondizione(c.id)` |  | si | da validare | - | no | non verificato |
| 10 | src\components\atletaDettaglioModal.tsx:393 | src\components\atletaDettaglioModal.tsx | type="button" | `() => {
                    onAggiungiCondizione({
       ` | si | no | da validare | - | no | non verificato |
| 11 | src\components\atletaDettaglioModal.tsx:439 | src\components\atletaDettaglioModal.tsx | variant="secondary" | `() => setModificaOpen(true)` |  | no | da validare | - | no | non verificato |
| 12 | src\components\atletaDettaglioModal.tsx:446 | src\components\atletaDettaglioModal.tsx | variant="danger" | `() => {
                if (window.confirm(`Sei sicuro di v` |  | no | da validare | - | no | non verificato |
| 13 | src\components\atletaDettaglioModal.tsx:459 | src\components\atletaDettaglioModal.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | non verificato |
| 14 | src\components\atletiModali.tsx:81 | src\components\atletiModali.tsx | Annulla | `onAnnulla` |  | no | da validare | - | no | non verificato |
| 15 | src\components\atletiModali.tsx:198 | src\components\atletiModali.tsx | key= | `() => {
                    setCodiciEccezione(prev =>
   ` |  | no | da validare | - | no | non verificato |
| 16 | src\components\atletiModali.tsx:239 | src\components\atletiModali.tsx | Annulla | `onAnnulla` |  | no | da validare | - | no | non verificato |
| 17 | src\components\atletiModali.tsx:242 | src\components\atletiModali.tsx | Salva Atleta | `(submit)` | si | no | da validare | - | no | non verificato |
| 18 | src\components\atletiModali.tsx:305 | src\components\atletiModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | non verificato |
| 19 | src\components\atletiModali.tsx:364 | src\components\atletiModali.tsx | Aggiungi Tempo | `(submit)` | si | no | da validare | - | no | non verificato |
| 20 | src\components\atletiModali.tsx:388 | src\components\atletiModali.tsx | Elimina tempo | `() => onEliminaTempo(t.id)` |  | si | da validare | - | no | non verificato |
| 21 | src\components\atletiModali.tsx:402 | src\components\atletiModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | non verificato |
| 22 | src\components\AtletiScreen.tsx:231 | src\components\AtletiScreen.tsx | type="button" | `() => { setFiltriOpen(v => !v); setMenuOpen(false); ` |  | no | da validare | - | no | non verificato |
| 23 | src\components\AtletiScreen.tsx:244 | src\components\AtletiScreen.tsx | Opzioni squadra | `() => { setMenuOpen(v => !v); setFiltriOpen(false); ` |  | no | da validare | - | no | non verificato |
| 24 | src\components\AtletiScreen.tsx:265 | src\components\AtletiScreen.tsx | type="button" | `() => {
              setFamiglie(new Set()); setCategoriaF` |  | no | da validare | - | no | non verificato |
| 25 | src\components\AtletiScreen.tsx:281 | src\components\AtletiScreen.tsx | Chiudi filtri | `() => setFiltriOpen(false)` |  | no | da validare | - | no | non verificato |
| 26 | src\components\AtletiScreen.tsx:285 | src\components\AtletiScreen.tsx | Chiudi | `() => setFiltriOpen(false)` |  | no | da validare | - | no | non verificato |
| 27 | src\components\AtletiScreen.tsx:296 | src\components\AtletiScreen.tsx | key= | `() => setFamiglie(prev => {
                        const n` |  | no | da validare | - | no | non verificato |
| 28 | src\components\AtletiScreen.tsx:319 | src\components\AtletiScreen.tsx | key= | `() => setCategoriaFiltro(f.id)` |  | no | da validare | - | no | non verificato |
| 29 | src\components\AtletiScreen.tsx:342 | src\components\AtletiScreen.tsx | key= | `() => grp.set(v as never)` |  | no | da validare | - | no | non verificato |
| 30 | src\components\AtletiScreen.tsx:357 | src\components\AtletiScreen.tsx | Applica | `() => setFiltriOpen(false)` |  | no | da validare | - | no | non verificato |
| 31 | src\components\AtletiScreen.tsx:367 | src\components\AtletiScreen.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | non verificato |
| 32 | src\components\AtletiScreen.tsx:369 | src\components\AtletiScreen.tsx | type="button" | `() => { setMenuOpen(false); setNuovoOpen(true); ` |  | no | da validare | - | no | non verificato |
| 33 | src\components\AtletiScreen.tsx:377 | src\components\AtletiScreen.tsx | type="button" | `() => { toggleCompatto(); ` |  | no | da validare | - | no | non verificato |
| 34 | src\components\AtletiScreen.tsx:385 | src\components\AtletiScreen.tsx | type="button" | `() => setMostraTempi(v => !v)` |  | no | da validare | - | no | non verificato |
| 35 | src\components\AtletiScreen.tsx:398 | src\components\AtletiScreen.tsx | key= | `() => setRaggruppamento(v)` |  | no | da validare | - | no | non verificato |
| 36 | src\components\BackupModal.tsx:401 | src\components\BackupModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 37 | src\components\BackupModal.tsx:436 | src\components\BackupModal.tsx | Attiva sincronizzazione cloud | `handleToggleSync` |  | no | da validare | - | no | non verificato |
| 38 | src\components\BackupModal.tsx:461 | src\components\BackupModal.tsx | onClick= | `handleLogout` |  | si | da validare | - | no | non verificato |
| 39 | src\components\BackupModal.tsx:471 | src\components\BackupModal.tsx | onClick={() => { | `() => {
                  if (!FirebaseSync.getCurrentUser(` | si | no | da validare | - | no | non verificato |
| 40 | src\components\BackupModal.tsx:547 | src\components\BackupModal.tsx | type="button" | `handlePulisciLog` |  | no | da validare | - | no | non verificato |
| 41 | src\components\BackupModal.tsx:565 | src\components\BackupModal.tsx | onClick= | `handleDownload` |  | no | da validare | - | no | non verificato |
| 42 | src\components\BackupModal.tsx:580 | src\components\BackupModal.tsx | onClick= } | `() => { setEncPass(''); setEncPass2(''); setEncPassErr(null)` |  | no | da validare | - | no | non verificato |
| 43 | src\components\BackupModal.tsx:602 | src\components\BackupModal.tsx | onClick= | `() => fileInputRef.current?.click()` |  | no | da validare | - | no | non verificato |
| 44 | src\components\BackupModal.tsx:618 | src\components\BackupModal.tsx | onClick= | `handleRipristinaSnapshot` |  | no | da validare | - | no | non verificato |
| 45 | src\components\BackupModal.tsx:636 | src\components\BackupModal.tsx | onClick= | `handleResetDemo` |  | si | da validare | - | no | non verificato |
| 46 | src\components\BackupModal.tsx:651 | src\components\BackupModal.tsx | onClick= | `handleClearSquad` |  | si | da validare | - | no | non verificato |
| 47 | src\components\BackupModal.tsx:671 | src\components\BackupModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 48 | src\components\BackupModal.tsx:685 | src\components\BackupModal.tsx | Annulla | `() => setPendingImport(null)` |  | no | da validare | - | no | non verificato |
| 49 | src\components\BackupModal.tsx:688 | src\components\BackupModal.tsx | Importa e sovrascrivi | `confermaImport` |  | no | da validare | - | no | non verificato |
| 50 | src\components\BackupModal.tsx:722 | src\components\BackupModal.tsx | Annulla | `() => setEncModalOpen(false)` |  | no | da validare | - | no | non verificato |
| 51 | src\components\BackupModal.tsx:725 | src\components\BackupModal.tsx | Esporta cifrato | `() => void handleDownloadCifrato()` |  | no | da validare | - | no | non verificato |
| 52 | src\components\BackupModal.tsx:767 | src\components\BackupModal.tsx | Annulla | `() => setPendingCipher(null)` |  | no | da validare | - | no | non verificato |
| 53 | src\components\BackupModal.tsx:770 | src\components\BackupModal.tsx | Decifra e importa | `() => void confermaDecifra()` |  | no | da validare | - | no | non verificato |
| 54 | src\components\BackupModal.tsx:801 | src\components\BackupModal.tsx | Chiudi | `() => setImportErrors(null)` |  | no | da validare | - | no | non verificato |
| 55 | src\components\BadgeCodice.tsx:30 | src\components\BadgeCodice.tsx | type="button" | `() => setModalOpen(true)` |  | no | da validare | - | no | non verificato |
| 56 | src\components\BadgeCodice.tsx:54 | src\components\BadgeCodice.tsx | Chiudi | `() => setModalOpen(false)` |  | no | da validare | - | no | non verificato |
| 57 | src\components\BadgeCodice.tsx:82 | src\components\BadgeCodice.tsx | type="button" | `() => setModalOpen(false)` |  | no | da validare | - | no | non verificato |
| 58 | src\components\BordoVascaScreen.tsx:53 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('cronometro')` |  | no | da validare | - | no | non verificato |
| 59 | src\components\BordoVascaScreen.tsx:66 | src\components\BordoVascaScreen.tsx | type="button" | `() => setVista('regia')` |  | no | da validare | - | no | non verificato |
| 60 | src\components\CalendarioScreen.tsx:140 | src\components\CalendarioScreen.tsx | Aggiungi evento | `() => { setShowForm(v => !v); setMsg(null); ` |  | no | da validare | - | no | non verificato |
| 61 | src\components\CalendarioScreen.tsx:143 | src\components\CalendarioScreen.tsx | Importa calendario JSON | `() => fileRef.current?.click()` |  | no | da validare | - | no | non verificato |
| 62 | src\components\CalendarioScreen.tsx:160 | src\components\CalendarioScreen.tsx | Chiudi form evento | `() => setShowForm(false)` |  | no | da validare | - | no | non verificato |
| 63 | src\components\CalendarioScreen.tsx:178 | src\components\CalendarioScreen.tsx | )} | `submitManuale` |  | no | da validare | - | no | non verificato |
| 64 | src\components\CalendarioScreen.tsx:250 | src\components\CalendarioScreen.tsx | Rimuovi | `() => rimuovi(evento)` |  | si | da validare | - | no | non verificato |
| 65 | src\components\CalendarioScreen.tsx:255 | src\components\CalendarioScreen.tsx | type="button" | `() => aggiungi(evento)` | si | no | da validare | - | no | non verificato |
| 66 | src\components\CronometroLayout.tsx:94 | src\components\CronometroLayout.tsx | Ripartenza generale | `onOpenRipGlobal` |  | no | da validare | - | no | non verificato |
| 67 | src\components\CronometroLayout.tsx:106 | src\components\CronometroLayout.tsx | Serie di ripetizioni | `onOpenSerie` |  | no | da validare | - | no | non verificato |
| 68 | src\components\CronometroLayout.tsx:120 | src\components\CronometroLayout.tsx | Ricarica composizione dalla Regia | `onReloadSync` |  | no | da validare | - | no | non verificato |
| 69 | src\components\CronometroLayout.tsx:132 | src\components\CronometroLayout.tsx | type="button" | `onFine` | si | si | da validare | - | no | non verificato |
| 70 | src\components\CronometroLayout.tsx:141 | src\components\CronometroLayout.tsx | Azzera sessione | `onRequestReset` |  | si | da validare | - | no | non verificato |
| 71 | src\components\CronometroLayout.tsx:173 | src\components\CronometroLayout.tsx | type="button" | `onReloadSync` |  | no | da validare | - | no | non verificato |
| 72 | src\components\CronometroLayout.tsx:180 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lanesVisibili[0])` |  | no | da validare | - | no | non verificato |
| 73 | src\components\CronometroLayout.tsx:200 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenLaneSheet(lane)` |  | no | da validare | - | no | non verificato |
| 74 | src\components\CronometroLayout.tsx:246 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lane)` |  | no | da validare | - | no | non verificato |
| 75 | src\components\CronometroLayout.tsx:262 | src\components\CronometroLayout.tsx | type="button" | `() => onOpenPicker(lane)` |  | no | da validare | - | no | non verificato |
| 76 | src\components\CronometroLayout.tsx:275 | src\components\CronometroLayout.tsx | type="button" | `addLane` |  | no | da validare | - | no | non verificato |
| 77 | src\components\CronometroLayout.tsx:293 | src\components\CronometroLayout.tsx | type="button" | `onLapGenerale` |  | no | da validare | - | no | non verificato |
| 78 | src\components\CronometroLayout.tsx:300 | src\components\CronometroLayout.tsx | type="button" | `-` |  | no | da validare | - | no | non verificato |
| 79 | src\components\CronometroLayout.tsx:310 | src\components\CronometroLayout.tsx | type="button" | `onResume` |  | no | da validare | - | no | non verificato |
| 80 | src\components\CronometroLayout.tsx:318 | src\components\CronometroLayout.tsx | type="button" | `onVia` | si | no | da validare | - | no | non verificato |
| 81 | src\components\CronometroLayout.tsx:328 | src\components\CronometroLayout.tsx | Annulla ultima azione | `undo` | si | no | da validare | - | no | non verificato |
| 82 | src\components\cronometroParts.tsx:122 | src\components\cronometroParts.tsx | type="button" | `e => {
        e.stopPropagation();
        onToggleStop()` |  | si | da validare | - | no | non verificato |
| 83 | src\components\cronometroParts.tsx:309 | src\components\cronometroParts.tsx | onChange(Math.min(max, value + step))} className="w-12 h-12  | `() => onChange(Math.max(min, value - step))` |  | no | da validare | - | no | non verificato |
| 84 | src\components\cronometroParts.tsx:311 | src\components\cronometroParts.tsx | ); | `() => onChange(Math.min(max, value + step))` |  | no | da validare | - | no | non verificato |
| 85 | src\components\cronometroParts.tsx:320 | src\components\cronometroParts.tsx | type="button" | `() => onPick(null)` |  | no | da validare | - | no | non verificato |
| 86 | src\components\cronometroParts.tsx:329 | src\components\cronometroParts.tsx | key= | `() => onPick(v)` |  | no | da validare | - | no | non verificato |
| 87 | src\components\cronometroParts.tsx:345 | src\components\cronometroParts.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | non verificato |
| 88 | src\components\cronometroParts.tsx:370 | src\components\cronometroParts.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 89 | src\components\cronometroParts.tsx:392 | src\components\cronometroParts.tsx | key= | `() => onAddAthlete(lane.numero, a)` |  | no | da validare | - | no | non verificato |
| 90 | src\components\cronometroParts.tsx:439 | src\components\cronometroParts.tsx | type="button" | `() => onRemoveLane(lane)` |  | no | da validare | - | no | non verificato |
| 91 | src\components\cronometroParts.tsx:499 | src\components\cronometroParts.tsx | type="button" | `() => onSetAthleteRip(laneNumero, athlete.id, null)` |  | no | da validare | - | no | non verificato |
| 92 | src\components\cronometroParts.tsx:510 | src\components\cronometroParts.tsx | onSetTargetLaps(laneNumero, athlete.id, (athlete.targetLaps  | `() => onSetTargetLaps(laneNumero, athlete.id, athlete.target` |  | no | da validare | - | no | non verificato |
| 93 | src\components\cronometroParts.tsx:512 | src\components\cronometroParts.tsx | {athlete.targetLaps != null && ( | `() => onSetTargetLaps(laneNumero, athlete.id, (athlete.targe` |  | no | da validare | - | no | non verificato |
| 94 | src\components\cronometroParts.tsx:514 | src\components\cronometroParts.tsx | )} | `() => onSetTargetLaps(laneNumero, athlete.id, null)` |  | no | da validare | - | no | non verificato |
| 95 | src\components\cronometroParts.tsx:520 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, -1000)} className="h-12 | `() => onCorrectLap(laneNumero, athlete.id, -5000)` | si | no | da validare | - | no | non verificato |
| 96 | src\components\cronometroParts.tsx:521 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, 1000)} className="h-12  | `() => onCorrectLap(laneNumero, athlete.id, -1000)` | si | no | da validare | - | no | non verificato |
| 97 | src\components\cronometroParts.tsx:522 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, 5000)} className="h-12  | `() => onCorrectLap(laneNumero, athlete.id, 1000)` | si | no | da validare | - | no | non verificato |
| 98 | src\components\cronometroParts.tsx:523 | src\components\cronometroParts.tsx | onCorrectLap(laneNumero, athlete.id, Number.MIN_SAFE_INTEGER | `() => onCorrectLap(laneNumero, athlete.id, 5000)` | si | no | da validare | - | no | non verificato |
| 99 | src\components\cronometroParts.tsx:524 | src\components\cronometroParts.tsx | (icona) | `() => onCorrectLap(laneNumero, athlete.id, Number.MIN_SAFE_I` | si | no | da validare | - | no | non verificato |
| 100 | src\components\cronometroParts.tsx:529 | src\components\cronometroParts.tsx | (icona) | `() => onToggleFermo(laneNumero, athlete.id)` |  | no | da validare | - | no | non verificato |
| 101 | src\components\cronometroParts.tsx:534 | src\components\cronometroParts.tsx | Rimuovi | `() => onRemoveAthlete(laneNumero, athlete.id)` |  | si | da validare | - | no | non verificato |
| 102 | src\components\cronometroParts.tsx:569 | src\components\cronometroParts.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 103 | src\components\cronometroParts.tsx:601 | src\components\cronometroParts.tsx | (icona) | `onSalva` | si | no | da validare | - | no | non verificato |
| 104 | src\components\cronometroParts.tsx:604 | src\components\cronometroParts.tsx | Copia testo | `onCopia` |  | no | da validare | - | no | non verificato |
| 105 | src\components\cronometroParts.tsx:608 | src\components\cronometroParts.tsx | Torna alla seduta | `onRiprendi` |  | no | da validare | - | no | non verificato |
| 106 | src\components\cronometroParts.tsx:612 | src\components\cronometroParts.tsx | Nuova sessione | `onNuovaSessione` |  | no | da validare | - | no | non verificato |
| 107 | src\components\CronometroVasca.tsx:1016 | src\components\CronometroVasca.tsx | Chiudi finestra | `() => setConfirmReset(false)` |  | si | da validare | - | no | non verificato |
| 108 | src\components\CronometroVasca.tsx:1021 | src\components\CronometroVasca.tsx | Azzera | `() => setConfirmReset(false)` |  | si | da validare | - | no | non verificato |
| 109 | src\components\CronometroVasca.tsx:1022 | src\components\CronometroVasca.tsx | (icona) | `handleReset` |  | si | da validare | - | no | non verificato |
| 110 | src\components\CronometroVasca.tsx:1035 | src\components\CronometroVasca.tsx | type="button" | `() => {
                  sessionStorage.setItem('finp_vasc` |  | no | da validare | - | no | non verificato |
| 111 | src\components\CronometroVasca.tsx:1049 | src\components\CronometroVasca.tsx | type="button" | `() => {
                  const prev = leggiSessioneVasca()` |  | no | da validare | - | no | non verificato |
| 112 | src\components\CronometroVasca.tsx:1079 | src\components\CronometroVasca.tsx | Chiudi finestra | `() => resolveOverride('keep')` |  | si | da validare | - | no | non verificato |
| 113 | src\components\CronometroVasca.tsx:1086 | src\components\CronometroVasca.tsx | Mantieni | `() => resolveOverride('keep')` |  | no | da validare | - | no | non verificato |
| 114 | src\components\CronometroVasca.tsx:1089 | src\components\CronometroVasca.tsx | Sovrascrivi | `() => resolveOverride('overwrite')` |  | no | da validare | - | no | non verificato |
| 115 | src\components\CronometroVasca.tsx:1110 | src\components\CronometroVasca.tsx | Chiudi storico | `() => setStoricoOpen(false)` |  | no | da validare | - | no | non verificato |
| 116 | src\components\CronometroVasca.tsx:1114 | src\components\CronometroVasca.tsx | Chiudi | `() => setStoricoOpen(false)` |  | no | da validare | - | no | non verificato |
| 117 | src\components\CronometroVasca.tsx:1123 | src\components\CronometroVasca.tsx | key= | `() => { setStoricoOpen(false); setStoricoSelezionata(e); ` |  | no | da validare | - | no | non verificato |
| 118 | src\components\DatiScreen.tsx:127 | src\components\DatiScreen.tsx | type="button" | `() => setModalitaNuovoModal(true)` |  | no | da validare | - | no | non verificato |
| 119 | src\components\DatiScreen.tsx:166 | src\components\DatiScreen.tsx | type="button" | `() => setVistaSchede('calendario')` |  | no | da validare | - | no | non verificato |
| 120 | src\components\DatiScreen.tsx:176 | src\components\DatiScreen.tsx | type="button" | `() => setVistaSchede('lista')` |  | no | da validare | - | no | non verificato |
| 121 | src\components\DatiScreen.tsx:189 | src\components\DatiScreen.tsx | type="button" | `() => setCalendarioEspanso(v => !v)` |  | no | da validare | - | no | non verificato |
| 122 | src\components\DatiScreen.tsx:197 | src\components\DatiScreen.tsx | type="button" | `() => setModalitaNuovoModal(true)` |  | no | da validare | - | no | non verificato |
| 123 | src\components\DatiScreen.tsx:213 | src\components\DatiScreen.tsx | Settimana precedente | `() => {
                      const parsed = parseData(calen` |  | no | da validare | - | no | non verificato |
| 124 | src\components\DatiScreen.tsx:230 | src\components\DatiScreen.tsx | Settimana successiva | `() => {
                      const parsed = parseData(calen` |  | no | da validare | - | no | non verificato |
| 125 | src\components\DatiScreen.tsx:269 | src\components\DatiScreen.tsx | key= | `() => {
                            if (workoutGiorno) setSe` |  | no | da validare | - | no | non verificato |
| 126 | src\components\DatiScreen.tsx:304 | src\components\DatiScreen.tsx | Chiudi | `() => setEditMode(false)` |  | no | da validare | - | no | non verificato |
| 127 | src\components\DatiScreen.tsx:333 | src\components\DatiScreen.tsx | Salva Allenamento | `salvaAllenamento` |  | no | da validare | - | no | non verificato |
| 128 | src\components\DatiScreen.tsx:336 | src\components\DatiScreen.tsx | Annulla | `() => setEditMode(false)` |  | no | da validare | - | no | non verificato |
| 129 | src\components\DatiScreen.tsx:395 | src\components\DatiScreen.tsx | type="button" | `() => {
                  setModalitaNuovoModal(false);
    ` |  | no | da validare | - | no | non verificato |
| 130 | src\components\DatiScreen.tsx:412 | src\components\DatiScreen.tsx | type="button" | `() => {
                  setModalitaNuovoModal(false);
    ` |  | no | da validare | - | no | non verificato |
| 131 | src\components\DatiScreen.tsx:523 | src\components\DatiScreen.tsx | Indietro | `onIndietro` |  | no | da validare | - | no | non verificato |
| 132 | src\components\DatiScreen.tsx:598 | src\components\DatiScreen.tsx | className="flex-1" | `copia` |  | no | da validare | - | no | non verificato |
| 133 | src\components\ErrorBoundary.tsx:66 | src\components\ErrorBoundary.tsx | type="button" | `this.esportaDatiEmergenza` |  | no | da validare | - | no | non verificato |
| 134 | src\components\ErrorBoundary.tsx:74 | src\components\ErrorBoundary.tsx | type="button" | `() => {
                  sessionStorage.removeItem('finp_a` |  | no | da validare | - | no | non verificato |
| 135 | src\components\ErrorBoundary.tsx:84 | src\components\ErrorBoundary.tsx | type="button" | `() => window.location.reload()` |  | no | da validare | - | no | non verificato |
| 136 | src\components\EsercizioEditor.tsx:113 | src\components\EsercizioEditor.tsx | type="button" | `() => setMostraTemplate(!mostraTemplate)` |  | no | da validare | - | no | non verificato |
| 137 | src\components\EsercizioEditor.tsx:125 | src\components\EsercizioEditor.tsx | type="button" | `aggiungiEsercizio` |  | no | da validare | - | no | non verificato |
| 138 | src\components\EsercizioEditor.tsx:162 | src\components\EsercizioEditor.tsx | Elimina template | `(e) => {
                      e.stopPropagation();
        ` |  | si | da validare | - | no | non verificato |
| 139 | src\components\EsercizioEditor.tsx:200 | src\components\EsercizioEditor.tsx | Salva come template | `() => setSalvaComeTemplate(salvaComeTemplate === idx ? null ` |  | no | da validare | - | no | non verificato |
| 140 | src\components\EsercizioEditor.tsx:211 | src\components\EsercizioEditor.tsx | Elimina esercizio | `() => eliminaEsercizio(es.id)` |  | si | da validare | - | no | non verificato |
| 141 | src\components\EsercizioEditor.tsx:232 | src\components\EsercizioEditor.tsx | type="button" | `() => salvaComeTemplateClick(idx)` |  | no | da validare | - | no | non verificato |
| 142 | src\components\EsercizioEditor.tsx:311 | src\components\EsercizioEditor.tsx | key= | `() => toggleAttrezzo(es.id, att)` |  | no | da validare | - | no | non verificato |
| 143 | src\components\EsercizioEditor.tsx:374 | src\components\EsercizioEditor.tsx | type="button" | `handleSalva` | si | no | da validare | - | no | non verificato |
| 144 | src\components\EsercizioEditor.tsx:383 | src\components\EsercizioEditor.tsx | type="button" | `onAnnulla` |  | no | da validare | - | no | non verificato |
| 145 | src\components\FontiScreen.tsx:63 | src\components\FontiScreen.tsx | Verifica aggiornamenti | `handleVerificaOra` | si | no | da validare | - | no | non verificato |
| 146 | src\components\GeneraSchedaIAModal.tsx:171 | src\components\GeneraSchedaIAModal.tsx | Configurazione IA | `() => setMostraConfig(!mostraConfig)` |  | no | da validare | - | no | non verificato |
| 147 | src\components\GeneraSchedaIAModal.tsx:174 | src\components\GeneraSchedaIAModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 148 | src\components\GeneraSchedaIAModal.tsx:213 | src\components\GeneraSchedaIAModal.tsx | type="button" | `() => setMostraApiKey(!mostraApiKey)` |  | no | da validare | - | no | non verificato |
| 149 | src\components\GeneraSchedaIAModal.tsx:222 | src\components\GeneraSchedaIAModal.tsx | Rimuovi chiave API | `() => setConfig({ ...config, apiKey: '' ` |  | si | da validare | - | no | non verificato |
| 150 | src\components\GeneraSchedaIAModal.tsx:247 | src\components\GeneraSchedaIAModal.tsx | Salva configurazione | `salvaConfig` |  | no | da validare | - | no | non verificato |
| 151 | src\components\GeneraSchedaIAModal.tsx:258 | src\components\GeneraSchedaIAModal.tsx | Copia prompt | `copiaPrompt` |  | no | da validare | - | no | non verificato |
| 152 | src\components\GeneraSchedaIAModal.tsx:261 | src\components\GeneraSchedaIAModal.tsx | Apri IA web | `apriWeb` |  | no | da validare | - | no | non verificato |
| 153 | src\components\GeneraSchedaIAModal.tsx:275 | src\components\GeneraSchedaIAModal.tsx | type="button" | `generaConAPI` | si | no | da validare | - | no | non verificato |
| 154 | src\components\GeneraSchedaIAModal.tsx:284 | src\components\GeneraSchedaIAModal.tsx | (icona) | `apriWeb` |  | no | da validare | - | no | non verificato |
| 155 | src\components\GeneraSchedaIAModal.tsx:319 | src\components\GeneraSchedaIAModal.tsx | type="button" | `usaTestoIA` | si | no | da validare | - | no | non verificato |
| 156 | src\components\IscrittiGaraPanel.tsx:114 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => setOpen(v => !v)` |  | no | da validare | - | no | non verificato |
| 157 | src\components\IscrittiGaraPanel.tsx:173 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => rimuoviEvento(iscr, idx)` |  | si | da validare | - | no | non verificato |
| 158 | src\components\IscrittiGaraPanel.tsx:199 | src\components\IscrittiGaraPanel.tsx | Rimuovi iscrizione | `() => {
                            if (window.confirm(`Rim` |  | si | da validare | - | no | non verificato |
| 159 | src\components\IscrittiGaraPanel.tsx:228 | src\components\IscrittiGaraPanel.tsx | type="button" | `() => aggiungiEvento(iscr)` | si | no | da validare | - | no | non verificato |
| 160 | src\components\IscrittiGaraPanel.tsx:276 | src\components\IscrittiGaraPanel.tsx | key= | `() => toggleEvento(chiave)` |  | no | da validare | - | no | non verificato |
| 161 | src\components\IscrittiGaraPanel.tsx:293 | src\components\IscrittiGaraPanel.tsx | type="button" | `confermaIscrizione` | si | no | da validare | - | no | non verificato |
| 162 | src\components\LoginScreen.tsx:90 | src\components\LoginScreen.tsx | onClick= | `onSkip` |  | no | da validare | - | no | non verificato |
| 163 | src\components\LoginScreen.tsx:142 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(false); setError(null); ` |  | no | da validare | - | no | non verificato |
| 164 | src\components\LoginScreen.tsx:153 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(true); setError(null); ` |  | no | da validare | - | no | non verificato |
| 165 | src\components\LoginScreen.tsx:167 | src\components\LoginScreen.tsx | type="button" | `async () => {
                  setLoading(true); setError(` | si | no | da validare | - | no | non verificato |
| 166 | src\components\LoginScreen.tsx:238 | src\components\LoginScreen.tsx | type="button" | `() => setShowPassword(!showPassword)` |  | no | da validare | - | no | non verificato |
| 167 | src\components\LoginScreen.tsx:268 | src\components\LoginScreen.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | non verificato |
| 168 | src\components\LoginScreen.tsx:286 | src\components\LoginScreen.tsx | type="button" | `() => { setIsRegistering(!isRegistering); setError(null); ` |  | no | da validare | - | no | non verificato |
| 169 | src\components\LoginScreen.tsx:297 | src\components\LoginScreen.tsx | onClick= | `onSkip` |  | no | da validare | - | no | non verificato |
| 170 | src\components\Navbar.tsx:99 | src\components\Navbar.tsx | key= | `() => vai(key)` |  | no | da validare | - | no | non verificato |
| 171 | src\components\Navbar.tsx:131 | src\components\Navbar.tsx | type="button" | `() => vai('oggi')` |  | no | da validare | - | no | non verificato |
| 172 | src\components\Navbar.tsx:153 | src\components\Navbar.tsx | (icona) | `() => setBackupOpen(true)` |  | no | da validare | - | no | non verificato |
| 173 | src\components\Navbar.tsx:157 | src\components\Navbar.tsx | (icona) | `() => setAspettoOpen(true)` |  | no | da validare | - | no | non verificato |
| 174 | src\components\Navbar.tsx:172 | src\components\Navbar.tsx | type="button" | `() => vai('oggi')` |  | no | da validare | - | no | non verificato |
| 175 | src\components\Navbar.tsx:207 | src\components\Navbar.tsx | Aspetto | `() => setAspettoOpen(true)` |  | no | da validare | - | no | non verificato |
| 176 | src\components\Navbar.tsx:215 | src\components\Navbar.tsx | Backup e dati | `() => setBackupOpen(true)` |  | no | da validare | - | no | non verificato |
| 177 | src\components\Navbar.tsx:243 | src\components\Navbar.tsx | Chiudi finestra | `() => setAspettoOpen(false)` |  | si | da validare | - | no | non verificato |
| 178 | src\components\Navbar.tsx:253 | src\components\Navbar.tsx | Chiudi | `() => setAspettoOpen(false)` |  | no | da validare | - | no | non verificato |
| 179 | src\components\Navbar.tsx:266 | src\components\Navbar.tsx | key= | `() => setThemeMode(item.id)` |  | no | da validare | - | no | non verificato |
| 180 | src\components\Navbar.tsx:300 | src\components\Navbar.tsx | Chiudi | `() => setAspettoOpen(false)` |  | no | da validare | - | no | non verificato |
| 181 | src\components\OcrGaraModal.tsx:76 | src\components\OcrGaraModal.tsx | Chiudi | `onCancel` |  | no | da validare | - | no | non verificato |
| 182 | src\components\OcrGaraModal.tsx:84 | src\components\OcrGaraModal.tsx | type="button" | `() => setModoTesto(false)` |  | no | da validare | - | no | non verificato |
| 183 | src\components\OcrGaraModal.tsx:91 | src\components\OcrGaraModal.tsx | type="button" | `() => setModoTesto(true)` |  | no | da validare | - | no | non verificato |
| 184 | src\components\OcrGaraModal.tsx:100 | src\components\OcrGaraModal.tsx | type="button" | `handleRicalcolaDaTesto` |  | no | da validare | - | no | non verificato |
| 185 | src\components\OcrGaraModal.tsx:186 | src\components\OcrGaraModal.tsx | Elimina riga | `() => handleEliminaRiga(r.id)` |  | si | da validare | - | no | non verificato |
| 186 | src\components\OcrGaraModal.tsx:205 | src\components\OcrGaraModal.tsx | type="button" | `handleConferma` |  | no | da validare | - | no | non verificato |
| 187 | src\components\OcrGaraModal.tsx:213 | src\components\OcrGaraModal.tsx | type="button" | `onCancel` |  | no | da validare | - | no | non verificato |
| 188 | src\components\OcrPreviewModal.tsx:43 | src\components\OcrPreviewModal.tsx | Chiudi anteprima OCR | `onCancel` |  | no | da validare | - | no | non verificato |
| 189 | src\components\OcrPreviewModal.tsx:86 | src\components\OcrPreviewModal.tsx | type="button" | `() => onConfirm(text)` |  | no | da validare | - | no | non verificato |
| 190 | src\components\OcrPreviewModal.tsx:94 | src\components\OcrPreviewModal.tsx | type="button" | `onCancel` |  | no | da validare | - | no | non verificato |
| 191 | src\components\OggiScreen.tsx:91 | src\components\OggiScreen.tsx | (icona) | `() => vai('altro', 'piano')` |  | no | da validare | - | no | non verificato |
| 192 | src\components\OggiScreen.tsx:95 | src\components\OggiScreen.tsx | (icona) | `() => vai('squadra')` |  | no | da validare | - | no | non verificato |
| 193 | src\components\OggiScreen.tsx:352 | src\components\OggiScreen.tsx | type="button" | `() => setDettagliOpen(true)` |  | no | da validare | - | no | non verificato |
| 194 | src\components\OggiScreen.tsx:365 | src\components\OggiScreen.tsx | type="button" | `() => window.dispatchEvent(new Event('finp:open-backup'))` |  | no | da validare | - | no | non verificato |
| 195 | src\components\OggiScreen.tsx:374 | src\components\OggiScreen.tsx | Chiudi avviso backup | `() => setBackupChiuso(true)` |  | no | da validare | - | no | non verificato |
| 196 | src\components\OggiScreen.tsx:422 | src\components\OggiScreen.tsx | type="button" | `() => setActivePopup('gare')` |  | no | da validare | - | no | non verificato |
| 197 | src\components\OggiScreen.tsx:432 | src\components\OggiScreen.tsx | type="button" | `() => vai('vasca')` |  | no | da validare | - | no | non verificato |
| 198 | src\components\OggiScreen.tsx:450 | src\components\OggiScreen.tsx | type="button" | `() => setAttenzioniOpen(true)` |  | no | da validare | - | no | non verificato |
| 199 | src\components\OggiScreen.tsx:466 | src\components\OggiScreen.tsx | Chiudi attenzioni | `() => setAttenzioniOpen(false)` |  | no | da validare | - | no | non verificato |
| 200 | src\components\OggiScreen.tsx:470 | src\components\OggiScreen.tsx | Chiudi | `() => setAttenzioniOpen(false)` |  | no | da validare | - | no | non verificato |
| 201 | src\components\OggiScreen.tsx:489 | src\components\OggiScreen.tsx | Chiudi dettagli | `() => setDettagliOpen(false)` |  | no | da validare | - | no | non verificato |
| 202 | src\components\OggiScreen.tsx:493 | src\components\OggiScreen.tsx | Chiudi | `() => setDettagliOpen(false)` |  | no | da validare | - | no | non verificato |
| 203 | src\components\OggiScreen.tsx:540 | src\components\OggiScreen.tsx | type="button" | `() => { setDettagliOpen(false); setModalParametriOpen(true);` |  | no | da validare | - | no | non verificato |
| 204 | src\components\OggiScreen.tsx:548 | src\components\OggiScreen.tsx | type="button" | `() => { setDettagliOpen(false); setModalIAOpen(true); ` |  | no | da validare | - | no | non verificato |
| 205 | src\components\OggiScreen.tsx:564 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | non verificato |
| 206 | src\components\OggiScreen.tsx:568 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | non verificato |
| 207 | src\components\OggiScreen.tsx:580 | src\components\OggiScreen.tsx | Gestisci Squadra Completa | `() => { setActivePopup(null); vai('squadra'); ` |  | no | da validare | - | no | non verificato |
| 208 | src\components\OggiScreen.tsx:589 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | non verificato |
| 209 | src\components\OggiScreen.tsx:593 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | non verificato |
| 210 | src\components\OggiScreen.tsx:604 | src\components\OggiScreen.tsx | Vedi Piano Microciclo | `() => { setActivePopup(null); vai('altro', 'piano'); ` |  | no | da validare | - | no | non verificato |
| 211 | src\components\OggiScreen.tsx:613 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setActivePopup(null)` |  | si | da validare | - | no | non verificato |
| 212 | src\components\OggiScreen.tsx:617 | src\components\OggiScreen.tsx | (icona) | `() => setActivePopup(null)` |  | no | da validare | - | no | non verificato |
| 213 | src\components\OggiScreen.tsx:632 | src\components\OggiScreen.tsx | Vedi gare in Piano | `() => { setActivePopup(null); vai('altro', 'piano'); ` |  | no | da validare | - | no | non verificato |
| 214 | src\components\OggiScreen.tsx:689 | src\components\OggiScreen.tsx | Chiudi finestra | `() => setModalEsercizioOpen(false)` |  | si | da validare | - | no | non verificato |
| 215 | src\components\OnboardingModal.tsx:49 | src\components\OnboardingModal.tsx | key= | `() => setSelectedTheme(item.id)` |  | no | da validare | - | no | non verificato |
| 216 | src\components\OnboardingModal.tsx:67 | src\components\OnboardingModal.tsx | type="button" | `handleSave` |  | no | da validare | - | no | non verificato |
| 217 | src\components\ParametriSedutaModal.tsx:95 | src\components\ParametriSedutaModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 218 | src\components\ParametriSedutaModal.tsx:108 | src\components\ParametriSedutaModal.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | non verificato |
| 219 | src\components\ParametriSedutaModal.tsx:141 | src\components\ParametriSedutaModal.tsx | key= | `() => setDurata(d)` |  | no | da validare | - | no | non verificato |
| 220 | src\components\ParametriSedutaModal.tsx:193 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onApplicaOggi(nuoviParametri); onClose(); ` |  | no | da validare | - | no | non verificato |
| 221 | src\components\ParametriSedutaModal.tsx:200 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onApplicaGiorno(nuoviParametri); onClose(); ` |  | no | da validare | - | no | non verificato |
| 222 | src\components\ParametriSedutaModal.tsx:210 | src\components\ParametriSedutaModal.tsx | type="button" | `() => { onRimuoviOverride(); onClose(); ` |  | si | da validare | - | no | non verificato |
| 223 | src\components\ParaSwimmingAnalyticsView.tsx:325 | src\components\ParaSwimmingAnalyticsView.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | non verificato |
| 224 | src\components\PianoAtletaPanel.tsx:85 | src\components\PianoAtletaPanel.tsx | type="button" | `stampa` |  | no | da validare | - | no | non verificato |
| 225 | src\components\PianoAtletaPanel.tsx:92 | src\components\PianoAtletaPanel.tsx | type="button" | `esportaCsv` |  | no | da validare | - | no | non verificato |
| 226 | src\components\pianoModali.tsx:121 | src\components\pianoModali.tsx | type="button" | `() => {
              const ini = parseData(inizioStagione)` |  | no | da validare | - | no | non verificato |
| 227 | src\components\pianoModali.tsx:186 | src\components\pianoModali.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | non verificato |
| 228 | src\components\pianoModali.tsx:199 | src\components\pianoModali.tsx | key= | `() => setTipo(t)` |  | no | da validare | - | no | non verificato |
| 229 | src\components\pianoModali.tsx:296 | src\components\pianoModali.tsx | type="button" | `() => onSblocca(micro)` |  | no | da validare | - | no | non verificato |
| 230 | src\components\pianoModali.tsx:308 | src\components\pianoModali.tsx | type="button" | `onChiudi` |  | no | da validare | - | no | non verificato |
| 231 | src\components\pianoModali.tsx:315 | src\components\pianoModali.tsx | type="button" | `() => {
                onSalva({
                  ...mic` | si | no | da validare | - | no | non verificato |
| 232 | src\components\pianoOverlayModals.tsx:42 | src\components\pianoOverlayModals.tsx | Chiudi | `() => setEvento(null)` |  | no | da validare | - | no | non verificato |
| 233 | src\components\pianoOverlayModals.tsx:107 | src\components\pianoOverlayModals.tsx | type="button" | `() => {
              const d1 = parseData(evento.dal);
  ` |  | no | da validare | - | no | non verificato |
| 234 | src\components\pianoOverlayModals.tsx:139 | src\components\pianoOverlayModals.tsx | type="button" | `() => setEvento(null)` |  | no | da validare | - | no | non verificato |
| 235 | src\components\pianoOverlayModals.tsx:176 | src\components\pianoOverlayModals.tsx | Chiudi | `onChiudi` |  | no | da validare | - | no | non verificato |
| 236 | src\components\pianoOverlayModals.tsx:189 | src\components\pianoOverlayModals.tsx | key= | `() => setNumCorsie(n)` |  | no | da validare | - | no | non verificato |
| 237 | src\components\pianoOverlayModals.tsx:213 | src\components\pianoOverlayModals.tsx | key= | `() => onTogglePresente(a.id)` |  | no | da validare | - | no | non verificato |
| 238 | src\components\pianoOverlayModals.tsx:264 | src\components\pianoOverlayModals.tsx | type="button" | `onChiudi` |  | no | da validare | - | no | non verificato |
| 239 | src\components\PianoScreen.tsx:220 | src\components\PianoScreen.tsx | type="button" | `() => setMenuAltroOpen(v => !v)` |  | no | da validare | - | no | non verificato |
| 240 | src\components\PianoScreen.tsx:233 | src\components\PianoScreen.tsx | Chiudi menu | `() => setMenuAltroOpen(false)` |  | no | da validare | - | no | non verificato |
| 241 | src\components\PianoScreen.tsx:240 | src\components\PianoScreen.tsx | type="button" | `() => { setMenuAltroOpen(false); setModalParametriPianoOpen(` |  | no | da validare | - | no | non verificato |
| 242 | src\components\PianoScreen.tsx:249 | src\components\PianoScreen.tsx | type="button" | `() => {
                        setMenuAltroOpen(false);
 ` |  | no | da validare | - | no | non verificato |
| 243 | src\components\PianoScreen.tsx:266 | src\components\PianoScreen.tsx | type="button" | `() => { setMenuAltroOpen(false); setArchiviaConferma(false);` |  | si | da validare | - | no | non verificato |
| 244 | src\components\PianoScreen.tsx:275 | src\components\PianoScreen.tsx | type="button" | `() => {
                        setMenuAltroOpen(false);
 ` |  | no | da validare | - | no | non verificato |
| 245 | src\components\PianoScreen.tsx:305 | src\components\PianoScreen.tsx | type="button" | `() => setVistaPiano('parametri')` |  | no | da validare | - | no | non verificato |
| 246 | src\components\PianoScreen.tsx:317 | src\components\PianoScreen.tsx | type="button" | `() => setVistaPiano('programmazione')` |  | no | da validare | - | no | non verificato |
| 247 | src\components\PianoScreen.tsx:357 | src\components\PianoScreen.tsx | Chiudi modifica date stagione | `() => setModificaDateOpen(false)` |  | no | da validare | - | no | non verificato |
| 248 | src\components\PianoScreen.tsx:411 | src\components\PianoScreen.tsx | type="button" | `() => setModificaDateOpen(false)` |  | no | da validare | - | no | non verificato |
| 249 | src\components\PianoScreen.tsx:418 | src\components\PianoScreen.tsx | type="button" | `() => {
                  const pInizio = parseData(modIniz` |  | no | da validare | - | no | non verificato |
| 250 | src\components\PianoScreen.tsx:486 | src\components\PianoScreen.tsx | type="button" | `() => salvaImpostazioni({ ...impostazioni, giorni: undefined` |  | si | da validare | - | no | non verificato |
| 251 | src\components\PianoScreen.tsx:500 | src\components\PianoScreen.tsx | key= | `() => {
                      const current = parametriEffe` |  | no | da validare | - | no | non verificato |
| 252 | src\components\PianoScreen.tsx:566 | src\components\PianoScreen.tsx | key= | `() => impostaParametriGiorno(dow, { ...p, vascaMetri: v ` |  | no | da validare | - | no | non verificato |
| 253 | src\components\PianoScreen.tsx:598 | src\components\PianoScreen.tsx | key= | `() => impostaParametriGiorno(dow, { ...p, numeroCorsie: n ` |  | no | da validare | - | no | non verificato |
| 254 | src\components\PianoScreen.tsx:619 | src\components\PianoScreen.tsx | key= | `() => {
                                const nextList = is` |  | no | da validare | - | no | non verificato |
| 255 | src\components\PianoScreen.tsx:725 | src\components\PianoScreen.tsx | type="button" | `() => {
                salvaImpostazioni({
              ` |  | no | da validare | - | no | non verificato |
| 256 | src\components\PianoScreen.tsx:739 | src\components\PianoScreen.tsx | type="button" | `rigeneraPianoCompleto` |  | no | da validare | - | no | non verificato |
| 257 | src\components\PianoScreen.tsx:769 | src\components\PianoScreen.tsx | type="button" | `() => {
                if (macroCorrente) {
             ` |  | no | da validare | - | no | non verificato |
| 258 | src\components\PianoScreen.tsx:783 | src\components\PianoScreen.tsx | type="button" | `() => setEspandiTutti(!espandiTutti)` |  | no | da validare | - | no | non verificato |
| 259 | src\components\PianoScreen.tsx:881 | src\components\PianoScreen.tsx | key= | `() => {
                        setSelectedMacroId(ma.id);` |  | no | da validare | - | no | non verificato |
| 260 | src\components\PianoScreen.tsx:934 | src\components\PianoScreen.tsx | key= | `() => setSelectedMesoId(me.id)` |  | no | da validare | - | no | non verificato |
| 261 | src\components\PianoScreen.tsx:1019 | src\components\PianoScreen.tsx | key= | `() => focusMicro(mi.id)` |  | no | da validare | - | no | non verificato |
| 262 | src\components\PianoScreen.tsx:1206 | src\components\PianoScreen.tsx | type="button" | `() => setMicroSelezionato(mi)` |  | no | da validare | - | no | non verificato |
| 263 | src\components\PianoScreen.tsx:1327 | src\components\PianoScreen.tsx | type="button" | `() => setMicroSelezionato(mi)` |  | no | da validare | - | no | non verificato |
| 264 | src\components\PianoScreen.tsx:1437 | src\components\PianoScreen.tsx | Chiudi archiviazione stagione | `() => setArchiviaOpen(false)` |  | si | da validare | - | no | non verificato |
| 265 | src\components\PianoScreen.tsx:1476 | src\components\PianoScreen.tsx | type="button" | `() => { setArchiviaConferma(false); setArchiviaOpen(false); ` |  | si | da validare | - | no | non verificato |
| 266 | src\components\PianoScreen.tsx:1483 | src\components\PianoScreen.tsx | type="button" | `async () => {
                    if (!archiviaConferma) {` | si | si | da validare | - | no | non verificato |
| 267 | src\components\RecordScreen.tsx:42 | src\components\RecordScreen.tsx | key= | `() => onChange(o.value)` |  | no | da validare | - | no | non verificato |
| 268 | src\components\RecordScreen.tsx:156 | src\components\RecordScreen.tsx | type="button" | `() => setRecordInfo(r)` |  | no | da validare | - | no | non verificato |
| 269 | src\components\RecordScreen.tsx:409 | src\components\RecordScreen.tsx | type="button" | `() => setRecordInfo(record)` |  | no | da validare | - | no | non verificato |
| 270 | src\components\RegiaCorsiaCard.tsx:90 | src\components\RegiaCorsiaCard.tsx | type="button" | `e => { e.stopPropagation(); setMenuOpen(v => !v); ` |  | si | da validare | - | no | non verificato |
| 271 | src\components\RegiaCorsiaCard.tsx:101 | src\components\RegiaCorsiaCard.tsx | Chiudi menu corsia | `e => { e.stopPropagation(); setMenuOpen(false); ` |  | si | da validare | - | no | non verificato |
| 272 | src\components\RegiaCorsiaCard.tsx:105 | src\components\RegiaCorsiaCard.tsx | s` : 'Ered.'} | `() => update(a => impostaRipartenzaCorsia(a, c.numero, secon` | si | no | da validare | - | no | non verificato |
| 273 | src\components\RegiaCorsiaCard.tsx:107 | src\components\RegiaCorsiaCard.tsx | {c.ripartenzaCorsia != null && ( | `() => update(a => impostaRipartenzaCorsia(a, c.numero, secon` | si | no | da validare | - | no | non verificato |
| 274 | src\components\RegiaCorsiaCard.tsx:109 | src\components\RegiaCorsiaCard.tsx | )} | `() => update(a => impostaRipartenzaCorsia(a, c.numero, null)` | si | no | da validare | - | no | non verificato |
| 275 | src\components\RegiaCorsiaCard.tsx:112 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => {
                      const opts: (number | null)[]` | si | no | da validare | - | no | non verificato |
| 276 | src\components\RegiaCorsiaCard.tsx:126 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => update(a => impostaBloccoCorsia(a, c.numero, !c.blocca` |  | no | da validare | - | no | non verificato |
| 277 | src\components\RegiaCorsiaCard.tsx:134 | src\components\RegiaCorsiaCard.tsx | type="button" | `() => update(a => ({ ...a, corsie: a.corsie.map(x => x.numer` | si | no | da validare | - | no | non verificato |
| 278 | src\components\RegiaCorsiaCard.tsx:203 | src\components\RegiaCorsiaCard.tsx | type="button" | `e => {
                        e.stopPropagation();
      ` |  | si | da validare | - | no | non verificato |
| 279 | src\components\RegiaNonAssegnati.tsx:51 | src\components\RegiaNonAssegnati.tsx | key= | `() => onTapAtleta(a.id)` | si | no | da validare | - | no | non verificato |
| 280 | src\components\RegiaNonAssegnati.tsx:90 | src\components\RegiaNonAssegnati.tsx | type="button" | `onToggleNonPresenti` |  | no | da validare | - | no | non verificato |
| 281 | src\components\RegiaNonAssegnati.tsx:104 | src\components\RegiaNonAssegnati.tsx | key= | `() => onTogglePresente(a.id)` | si | no | da validare | - | no | non verificato |
| 282 | src\components\RegiaSheetAtleta.tsx:32 | src\components\RegiaSheetAtleta.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | non verificato |
| 283 | src\components\RegiaSheetAtleta.tsx:44 | src\components\RegiaSheetAtleta.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 284 | src\components\RegiaSheetAtleta.tsx:63 | src\components\RegiaSheetAtleta.tsx | key= | `() => {
                  if (!attiva) update(a => assegnaA` | si | no | da validare | - | no | non verificato |
| 285 | src\components\RegiaSheetAtleta.tsx:90 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => scambiaConAdiacente(a, corsia.numero, atle` | si | no | da validare | - | no | non verificato |
| 286 | src\components\RegiaSheetAtleta.tsx:98 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => scambiaConAdiacente(a, corsia.numero, atle` | si | no | da validare | - | no | non verificato |
| 287 | src\components\RegiaSheetAtleta.tsx:118 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                  const cur = corrente.ripartenzeAt` | si | no | da validare | - | no | non verificato |
| 288 | src\components\RegiaSheetAtleta.tsx:132 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                  const cur = corrente.ripartenzeAt` | si | no | da validare | - | no | non verificato |
| 289 | src\components\RegiaSheetAtleta.tsx:142 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => update(a => impostaRipartenzaAtleta(a, atleta.id, null` | si | no | da validare | - | no | non verificato |
| 290 | src\components\RegiaSheetAtleta.tsx:156 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
                update(a => rimuoviDaCorsia(a, atle` | si | si | da validare | - | no | non verificato |
| 291 | src\components\RegiaSheetAtleta.tsx:174 | src\components\RegiaSheetAtleta.tsx | type="button" | `() => {
              onTogglePresente(atleta.id);
       ` | si | no | da validare | - | no | non verificato |
| 292 | src\components\RegiaTecnicaCorsie.tsx:326 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => vaiAVistaVasca('cronometro')` |  | no | da validare | - | no | non verificato |
| 293 | src\components\RegiaTecnicaCorsie.tsx:343 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `ripristinaPrecedente` |  | no | da validare | - | no | non verificato |
| 294 | src\components\RegiaTecnicaCorsie.tsx:350 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setPrecedente(null)` |  | no | da validare | - | no | non verificato |
| 295 | src\components\RegiaTecnicaCorsie.tsx:365 | src\components\RegiaTecnicaCorsie.tsx | Riduci corsie | `() => cambiaNumeroCorsie(-1)` | si | no | da validare | - | no | non verificato |
| 296 | src\components\RegiaTecnicaCorsie.tsx:377 | src\components\RegiaTecnicaCorsie.tsx | Aumenta corsie | `() => cambiaNumeroCorsie(1)` | si | no | da validare | - | no | non verificato |
| 297 | src\components\RegiaTecnicaCorsie.tsx:389 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `suggerisci` | si | no | da validare | - | no | non verificato |
| 298 | src\components\RegiaTecnicaCorsie.tsx:397 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setConfermaSvuota(true)` | si | si | da validare | - | no | non verificato |
| 299 | src\components\RegiaTecnicaCorsie.tsx:406 | src\components\RegiaTecnicaCorsie.tsx | Opzioni regia | `() => { setMenuOpen(v => !v); setTrayAperto(false); ` |  | no | da validare | - | no | non verificato |
| 300 | src\components\RegiaTecnicaCorsie.tsx:417 | src\components\RegiaTecnicaCorsie.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | non verificato |
| 301 | src\components\RegiaTecnicaCorsie.tsx:419 | src\components\RegiaTecnicaCorsie.tsx | Stampa composizione | `() => { setMenuOpen(false); stampa(); ` |  | no | da validare | - | no | non verificato |
| 302 | src\components\RegiaTecnicaCorsie.tsx:422 | src\components\RegiaTecnicaCorsie.tsx | Intensità e focus | `() => { setMenuOpen(false); setIntensitaAperta(true); ` |  | no | da validare | - | no | non verificato |
| 303 | src\components\RegiaTecnicaCorsie.tsx:425 | src\components\RegiaTecnicaCorsie.tsx | Presenti di oggi… | `() => { setMenuOpen(false); setPresentiPopup(true); setRicer` |  | no | da validare | - | no | non verificato |
| 304 | src\components\RegiaTecnicaCorsie.tsx:428 | src\components\RegiaTecnicaCorsie.tsx | Vai al cronometro | `() => { setMenuOpen(false); vaiAVistaVasca('cronometro'); ` |  | no | da validare | - | no | non verificato |
| 305 | src\components\RegiaTecnicaCorsie.tsx:436 | src\components\RegiaTecnicaCorsie.tsx | (icona) | `() => cambiaMaxPerCorsia(v)` |  | no | da validare | - | no | non verificato |
| 306 | src\components\RegiaTecnicaCorsie.tsx:452 | src\components\RegiaTecnicaCorsie.tsx | Chiudi avviso | `() => setAvvisoCapacita(null)` |  | no | da validare | - | no | non verificato |
| 307 | src\components\RegiaTecnicaCorsie.tsx:460 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setTrayAperto(v => !v)` |  | no | da validare | - | no | non verificato |
| 308 | src\components\RegiaTecnicaCorsie.tsx:523 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => vaiAVistaVasca('cronometro')` | si | no | da validare | - | no | non verificato |
| 309 | src\components\RegiaTecnicaCorsie.tsx:537 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setIntensitaAperta(false)` |  | no | da validare | - | no | non verificato |
| 310 | src\components\RegiaTecnicaCorsie.tsx:541 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setIntensitaAperta(false)` |  | no | da validare | - | no | non verificato |
| 311 | src\components\RegiaTecnicaCorsie.tsx:559 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setPresentiPopup(false)` |  | no | da validare | - | no | non verificato |
| 312 | src\components\RegiaTecnicaCorsie.tsx:563 | src\components\RegiaTecnicaCorsie.tsx | Chiudi | `() => setPresentiPopup(false)` |  | no | da validare | - | no | non verificato |
| 313 | src\components\RegiaTecnicaCorsie.tsx:578 | src\components\RegiaTecnicaCorsie.tsx | Tutti ( ) | `() => scriviParametri({ atletiPresentiIds: atleti.map(a => a` |  | no | da validare | - | no | non verificato |
| 314 | src\components\RegiaTecnicaCorsie.tsx:581 | src\components\RegiaTecnicaCorsie.tsx | Nessuno | `() => scriviParametri({ atletiPresentiIds: [] ` |  | no | da validare | - | no | non verificato |
| 315 | src\components\RegiaTecnicaCorsie.tsx:594 | src\components\RegiaTecnicaCorsie.tsx | key= | `() => togglePresente(a.id)` | si | no | da validare | - | no | non verificato |
| 316 | src\components\RegiaTecnicaCorsie.tsx:616 | src\components\RegiaTecnicaCorsie.tsx | Chiudi finestra | `() => setConfermaSvuota(false)` |  | si | da validare | - | no | non verificato |
| 317 | src\components\RegiaTecnicaCorsie.tsx:623 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => setConfermaSvuota(false)` |  | si | da validare | - | no | non verificato |
| 318 | src\components\RegiaTecnicaCorsie.tsx:630 | src\components\RegiaTecnicaCorsie.tsx | type="button" | `() => {
                  update(a => svuotaCorsie(a));
  ` |  | si | da validare | - | no | non verificato |
| 319 | src\components\RegistroScreen.tsx:201 | src\components\RegistroScreen.tsx | type="button" | `() => {
                const d = dataParsed ?? todayISO();` |  | no | da validare | - | no | non verificato |
| 320 | src\components\RegistroScreen.tsx:271 | src\components\RegistroScreen.tsx | type="button" | `() => {
                        setRighe(prev => ({
      ` |  | no | da validare | - | no | non verificato |
| 321 | src\components\RegistroScreen.tsx:311 | src\components\RegistroScreen.tsx | Diminuisci RPE | `() => setRpe(rpeNum - 1)` |  | no | da validare | - | no | non verificato |
| 322 | src\components\RegistroScreen.tsx:323 | src\components\RegistroScreen.tsx | Aumenta RPE | `() => setRpe(rpeNum + 1)` |  | no | da validare | - | no | non verificato |
| 323 | src\components\RegistroScreen.tsx:348 | src\components\RegistroScreen.tsx | onClick= | `handleSalvaSeduta` | si | no | da validare | - | no | non verificato |
| 324 | src\components\RegistroScreen.tsx:370 | src\components\RegistroScreen.tsx | key= | `() => setAtletaSelId(a.id)` |  | no | da validare | - | no | non verificato |
| 325 | src\components\RegistroScreen.tsx:407 | src\components\RegistroScreen.tsx | key= | `() => setAtletaSelId(a.id)` |  | no | da validare | - | no | non verificato |
| 326 | src\components\registroSezioni.tsx:96 | src\components\registroSezioni.tsx | key= | `() => setStile(s)` |  | no | da validare | - | no | non verificato |
| 327 | src\components\registroSezioni.tsx:113 | src\components\registroSezioni.tsx | key= | `() => setContesto(c)` |  | no | da validare | - | no | non verificato |
| 328 | src\components\registroSezioni.tsx:128 | src\components\registroSezioni.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | non verificato |
| 329 | src\components\registroSezioni.tsx:150 | src\components\registroSezioni.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | non verificato |
| 330 | src\components\registroSezioni.tsx:225 | src\components\registroSezioni.tsx | Elimina tempo | `() => onElimina(t.id)` |  | si | da validare | - | no | non verificato |
| 331 | src\components\RegolamentiScreen.tsx:147 | src\components\RegolamentiScreen.tsx | type="button" | `() => toggleSezione(chiave)` |  | no | da validare | - | no | non verificato |
| 332 | src\components\RegolamentiScreen.tsx:180 | src\components\RegolamentiScreen.tsx | type="button" | `() => toggleCapitolo(chiave)` |  | no | da validare | - | no | non verificato |
| 333 | src\components\RegolamentiScreen.tsx:245 | src\components\RegolamentiScreen.tsx | Cancella ricerca | `() => setQuery('')` |  | si | da validare | - | no | non verificato |
| 334 | src\components\RegolamentiScreen.tsx:259 | src\components\RegolamentiScreen.tsx | type="button" | `() => setDocFiltro('tutti')` |  | no | da validare | - | no | non verificato |
| 335 | src\components\RegolamentiScreen.tsx:271 | src\components\RegolamentiScreen.tsx | key= | `() => setDocFiltro(d.id)` |  | no | da validare | - | no | non verificato |
| 336 | src\components\RegolamentiScreen.tsx:320 | src\components\RegolamentiScreen.tsx | type="button" | `() => apriRisultato(r)` |  | no | da validare | - | no | non verificato |
| 337 | src\components\RevisioneSchedaModal.tsx:120 | src\components\RevisioneSchedaModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 338 | src\components\RevisioneSchedaModal.tsx:156 | src\components\RevisioneSchedaModal.tsx | type="button" | `() => {
                          const val =
              ` |  | no | da validare | - | no | non verificato |
| 339 | src\components\RevisioneSchedaModal.tsx:180 | src\components\RevisioneSchedaModal.tsx | (icona) | `() => apprendi(idx)` |  | no | da validare | - | no | non verificato |
| 340 | src\components\RevisioneSchedaModal.tsx:197 | src\components\RevisioneSchedaModal.tsx | Applica scheda corretta | `applicaTutto` |  | no | da validare | - | no | non verificato |
| 341 | src\components\RevisioneSchedaModal.tsx:200 | src\components\RevisioneSchedaModal.tsx | Annulla | `onClose` |  | no | da validare | - | no | non verificato |
| 342 | src\components\RisultatiSerie.tsx:119 | src\components\RisultatiSerie.tsx | Chiudi risultati | `onClose` |  | no | da validare | - | no | non verificato |
| 343 | src\components\RisultatiSerie.tsx:168 | src\components\RisultatiSerie.tsx | Azioni risultati | `() => setMenuOpen(v => !v)` |  | no | da validare | - | no | non verificato |
| 344 | src\components\RisultatiSerie.tsx:179 | src\components\RisultatiSerie.tsx | Chiudi menu | `() => setMenuOpen(false)` |  | no | da validare | - | no | non verificato |
| 345 | src\components\RisultatiSerie.tsx:182 | src\components\RisultatiSerie.tsx | (icona) | `salva` | si | no | da validare | - | no | non verificato |
| 346 | src\components\RisultatiSerie.tsx:187 | src\components\RisultatiSerie.tsx | Copia testo | `copiaTesto` |  | no | da validare | - | no | non verificato |
| 347 | src\components\RisultatiSerie.tsx:190 | src\components\RisultatiSerie.tsx | Condividi | `condividi` |  | no | da validare | - | no | non verificato |
| 348 | src\components\RisultatiSerie.tsx:193 | src\components\RisultatiSerie.tsx | Esporta CSV | `scaricaCsv` |  | no | da validare | - | no | non verificato |
| 349 | src\components\RisultatiSerie.tsx:196 | src\components\RisultatiSerie.tsx | Stampa | `stampa` |  | no | da validare | - | no | non verificato |
| 350 | src\components\RisultatiSerie.tsx:216 | src\components\RisultatiSerie.tsx | type="button" | `() => setDettaglio(a)` |  | no | da validare | - | no | non verificato |
| 351 | src\components\RisultatiSerie.tsx:266 | src\components\RisultatiSerie.tsx | Chiudi dettaglio | `() => setDettaglio(null)` |  | no | da validare | - | no | non verificato |
| 352 | src\components\RisultatiSerie.tsx:273 | src\components\RisultatiSerie.tsx | Chiudi | `() => setDettaglio(null)` |  | no | da validare | - | no | non verificato |
| 353 | src\components\SchedeVascaScreen.tsx:239 | src\components\SchedeVascaScreen.tsx | type="button" | `() => setTabParametri('sessione')` |  | no | da validare | - | no | non verificato |
| 354 | src\components\SchedeVascaScreen.tsx:252 | src\components\SchedeVascaScreen.tsx | type="button" | `() => setTabParametri('destinatario')` |  | no | da validare | - | no | non verificato |
| 355 | src\components\SchedeVascaScreen.tsx:278 | src\components\SchedeVascaScreen.tsx | type="button" | `() => selezionaAtleta(null)` |  | no | da validare | - | no | non verificato |
| 356 | src\components\SchedeVascaScreen.tsx:291 | src\components\SchedeVascaScreen.tsx | key= | `() => selezionaAtleta(a.id)` |  | no | da validare | - | no | non verificato |
| 357 | src\components\SchedeVascaScreen.tsx:339 | src\components\SchedeVascaScreen.tsx | key= | `() => applicaVasca(v)` |  | no | da validare | - | no | non verificato |
| 358 | src\components\SchedeVascaScreen.tsx:448 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setModalIAOpen(true)` |  | no | da validare | - | no | non verificato |
| 359 | src\components\SchedeVascaScreen.tsx:460 | src\components\SchedeVascaScreen.tsx | (icona) | `resetParametriData` |  | si | da validare | - | no | non verificato |
| 360 | src\components\SchedeVascaScreen.tsx:481 | src\components\SchedeVascaScreen.tsx | (icona) | `generaProposta` |  | no | da validare | - | no | non verificato |
| 361 | src\components\SchedeVascaScreen.tsx:502 | src\components\SchedeVascaScreen.tsx | (icona) | `salvaProposta` |  | no | da validare | - | no | non verificato |
| 362 | src\components\SchedeVascaScreen.tsx:506 | src\components\SchedeVascaScreen.tsx | (icona) | `handleCopy` |  | no | da validare | - | no | non verificato |
| 363 | src\components\SchedeVascaScreen.tsx:510 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setScheda(null)` |  | no | da validare | - | no | non verificato |
| 364 | src\components\SchedeVascaScreen.tsx:520 | src\components\SchedeVascaScreen.tsx | (icona) | `() => setModalIAOpen(true)` |  | no | da validare | - | no | non verificato |
| 365 | src\components\SeriePopup.tsx:66 | src\components\SeriePopup.tsx | Chiudi serie | `onClose` |  | no | da validare | - | no | non verificato |
| 366 | src\components\SeriePopup.tsx:70 | src\components\SeriePopup.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 367 | src\components\SeriePopup.tsx:78 | src\components\SeriePopup.tsx | 10×25 a 30 s | `() => apply(PRESET_10X25)` |  | si | da validare | - | no | non verificato |
| 368 | src\components\SeriePopup.tsx:81 | src\components\SeriePopup.tsx | Libera | `() => { setPreset('custom'); setTargetLaps(null); setDistanz` |  | si | da validare | - | no | non verificato |
| 369 | src\components\SeriePopup.tsx:90 | src\components\SeriePopup.tsx | `} | `() => setTargetLaps(v => v == null ? 5 : Math.max(1, v - 1))` |  | no | da validare | - | no | non verificato |
| 370 | src\components\SeriePopup.tsx:94 | src\components\SeriePopup.tsx | {targetLaps != null && ( | `() => setTargetLaps(v => (v ?? 0) + 1)` |  | no | da validare | - | no | non verificato |
| 371 | src\components\SeriePopup.tsx:96 | src\components\SeriePopup.tsx | )} | `() => setTargetLaps(null)` |  | no | da validare | - | no | non verificato |
| 372 | src\components\SeriePopup.tsx:105 | src\components\SeriePopup.tsx | ))} | `() => setDistanza(d)` |  | no | da validare | - | no | non verificato |
| 373 | src\components\SeriePopup.tsx:114 | src\components\SeriePopup.tsx | ))} | `() => setRip(v)` |  | no | da validare | - | no | non verificato |
| 374 | src\components\SeriePopup.tsx:123 | src\components\SeriePopup.tsx | s`} | `() => setIntervallo(v)` |  | no | da validare | - | no | non verificato |
| 375 | src\components\SeriePopup.tsx:134 | src\components\SeriePopup.tsx | setScope('non_personalizzati')} className= `}>Solo non perso | `() => setScope('tutti')` |  | no | da validare | - | no | non verificato |
| 376 | src\components\SeriePopup.tsx:135 | src\components\SeriePopup.tsx | )} | `() => setScope('non_personalizzati')` |  | no | da validare | - | no | non verificato |
| 377 | src\components\SeriePopup.tsx:140 | src\components\SeriePopup.tsx | Applica serie ` : ''} | `() => apply()` |  | no | da validare | - | no | non verificato |
| 378 | src\components\SeriePopup.tsx:144 | src\components\SeriePopup.tsx | Storico serie | `onApriStorico` |  | no | da validare | - | no | non verificato |
| 379 | src\components\Sezione.tsx:51 | src\components\Sezione.tsx | type="button" | `() => setAperto(!aperto)` |  | no | da validare | - | no | non verificato |
| 380 | src\components\TempiRipartenzeScreen.tsx:196 | src\components\TempiRipartenzeScreen.tsx | type="button" | `() => setTestModalOpen(true)` |  | no | da validare | - | no | non verificato |
| 381 | src\components\TempiRipartenzeScreen.tsx:441 | src\components\TempiRipartenzeScreen.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | non verificato |
| 382 | src\components\TempiRipartenzeScreen.tsx:499 | src\components\TempiRipartenzeScreen.tsx | Elimina tempo | `() => eliminaTempo(t.id)` |  | si | da validare | - | no | non verificato |
| 383 | src\components\TestCalibrazioneModal.tsx:87 | src\components\TestCalibrazioneModal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 384 | src\components\TestCalibrazioneModal.tsx:107 | src\components\TestCalibrazioneModal.tsx | key= | `() => setVasca(v)` |  | no | da validare | - | no | non verificato |
| 385 | src\components\TestCalibrazioneModal.tsx:153 | src\components\TestCalibrazioneModal.tsx | type="submit" | `(submit)` | si | no | da validare | - | no | non verificato |
| 386 | src\components\TestCalibrazioneModal.tsx:160 | src\components\TestCalibrazioneModal.tsx | type="button" | `onClose` |  | no | da validare | - | no | non verificato |
| 387 | src\components\TimelineStagione.tsx:85 | src\components\TimelineStagione.tsx | key= | `() => onSelezionaMacro?.(ma.id)` |  | no | da validare | - | no | non verificato |
| 388 | src\components\TimelineStagione.tsx:105 | src\components\TimelineStagione.tsx | key= | `() => onSelezionaMeso?.(me.id)` |  | no | da validare | - | no | non verificato |
| 389 | src\components\TimelineStagione.tsx:124 | src\components\TimelineStagione.tsx | key= | `() => onSelezionaMicro?.(mi)` |  | no | da validare | - | no | non verificato |
| 390 | src\components\ui\Button.tsx:48 | src\components\ui\Button.tsx | ref= | `-` | si | no | da validare | - | no | non verificato |
| 391 | src\components\ui\EmptyState.tsx:42 | src\components\ui\EmptyState.tsx | )} | `onAction` |  | no | da validare | - | no | non verificato |
| 392 | src\components\ui\Modal.tsx:54 | src\components\ui\Modal.tsx | Chiudi finestra | `onClose` |  | si | da validare | - | no | non verificato |
| 393 | src\components\ui\Modal.tsx:74 | src\components\ui\Modal.tsx | Chiudi | `onClose` |  | no | da validare | - | no | non verificato |
| 394 | src\components\ui\Tabs.tsx:65 | src\components\ui\Tabs.tsx | key= | `() => !tab.disabled && onChange(tab.id)` | si | no | da validare | - | no | non verificato |
| 395 | src\components\ui\Toast.tsx:94 | src\components\ui\Toast.tsx | Chiudi notifica | `() => dismiss(t.id)` |  | no | da validare | - | no | non verificato |
| 396 | src\components\WelcomeScreen.tsx:70 | src\components\WelcomeScreen.tsx | type="button" | `() => avvia(true)` |  | no | da validare | - | no | non verificato |
| 397 | src\components\WelcomeScreen.tsx:92 | src\components\WelcomeScreen.tsx | type="button" | `() => avvia(false)` |  | no | da validare | - | no | non verificato |

## Note
- "Effetto atteso" e "Test" vanno compilati per i pulsanti ad alto rischio (Vasca/Regia/Cronometro, Backup/Dati, Piano, scheda atleta).
- Pulsanti non cliccabili in automatico (file picker nativo, stampa, condivisione): verificare a mano.
## Verifica device (2026-11-30)

Click-through reale via CDP (`scripts/qa/device-pulsanti.mjs`, esiti in `docs/qa/pulsanti-verify.json`): **16/16 flussi OK, 0 FAIL** — Oggi (nav, Dettagli seduta), Squadra (nav, Filtri, menu ⋯, scheda atleta), Regia (nav, Suggerisci), Cronometro (Serie, preset 10×25 a 30 s, Storico serie, FINE), Piano (nav, accordion Gare e iscrizioni), Dati (Backup). I rimanenti pulsanti non coperti dal click-through restano "non verificato" in modo esplicito; la copertura di comportamento è affidata ai test RTL della suite.
