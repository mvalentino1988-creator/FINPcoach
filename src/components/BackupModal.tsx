import React, { useState, useRef, useEffect } from 'react';
import { FINPStorage } from '../data/storage';
import { cifraBackup, decifraBackup, eBackupCifrato } from '../lib/backupCrypto';
import { FirebaseSync, SyncStatus } from '../data/firebaseSync';
import { isFirebaseConfigured } from '../data/firebaseConfig';
import { LoginScreen } from './LoginScreen';
import { androidBridge, hasNativeMethod, invokeNative } from '../lib/nativeBridge';
import { Download, Upload, RefreshCw, X, ShieldCheck, Database, Cloud, CloudOff, LogOut, Loader2, Trash2, AlertTriangle, History } from 'lucide-react';
import { Button, Modal, ToastProvider, useToast } from './ui';
import { infoSnapshotPiuRecente, ripristinaSnapshot } from '../data/snapshotAutomatico';
import { infoQuota, quotaInAllerta, type QuotaInfo } from '../lib/storageQuota';
import {
  MAX_BACKUP_BYTES,
  MAX_BACKUP_CHARS,
  ImportAnnullato,
  annullaValidazioneBackup,
  leggiFileBackup,
  stimaSpazioDisponibile,
  validaBackupAsync,
} from '../lib/backupFile';

interface Props {
  onClose: () => void;
}

/** Backup validato in attesa di conferma (sovrascrittura dati). */
interface ImportInAttesa {
  data: Record<string, unknown>;
  warnings: string[];
  /** dimensione del file di origine in byte (stima spazio). */
  bytes: number;
}

export const BackupModal: React.FC<Props> = (props) => (
  <ToastProvider>
    <BackupModalContent {...props} />
  </ToastProvider>
);

const BackupModalContent: React.FC<Props> = ({ onClose }) => {
  const { toast } = useToast();
  const [pendingImport, setPendingImport] = useState<ImportInAttesa | null>(null);
  const [pendingCipher, setPendingCipher] = useState<{ content: string; name: string } | null>(null);
  const [importErrors, setImportErrors] = useState<string[] | null>(null);
  const [encPass, setEncPass] = useState('');
  const [encPass2, setEncPass2] = useState('');
  const [encPassErr, setEncPassErr] = useState<string | null>(null);
  const [decPass, setDecPass] = useState('');
  const [decPassErr, setDecPassErr] = useState<string | null>(null);
  const [encModalOpen, setEncModalOpen] = useState(false);
  const [ultimoBackup, setUltimoBackup] = useState<string | null>(() => FINPStorage.getUltimoBackup());
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [puliziaEsito, setPuliziaEsito] = useState<string | null>(null);
  // Avanzamento import: lettura a blocchi + validazione in worker.
  const [importFase, setImportFase] = useState<{ fase: string; pct: number | null } | null>(null);
  const importAbortRef = useRef<AbortController | null>(null);
  useEffect(() => { void infoQuota().then(setQuota); }, []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Firebase sync state
  const [syncEnabled, setSyncEnabled] = useState(() => localStorage.getItem('finp_sync_enabled') === 'true');
  const [, setSyncStatus] = useState<SyncStatus>(() => FirebaseSync.getState().status);
  const [, setLastSync] = useState<string | null>(() => FirebaseSync.getState().lastSync);
  const [syncing, setSyncing] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const isConfigured = isFirebaseConfigured();

  // Toggle sync
  const handleToggleSync = async () => {
    if (!isConfigured) {
      toast({ variant: 'error', title: 'Firebase non configurato', message: 'Controlla il file .env' });
      return;
    }

    if (!syncEnabled) {
      // Consenso esplicito prima della prima attivazione (dati sanitari!)
      if (localStorage.getItem('finp_sync_consent') !== 'true') {
        const ok = confirm(
          'SINCRONIZZAZIONE CLOUD — CONSENSO\n\n' +
          'Se attivi la sincronizzazione, i seguenti dati verranno inviati ' +
          'ai server Firebase (Google) associati al tuo account:\n\n' +
          '• anagrafica degli atleti (nome, classe, note)\n' +
          '• condizioni mediche, assenze e note sanitarie\n' +
          '• tempi di gara, registri delle sedute, piani di allenamento\n' +
          '• calendario gare e impostazioni\n\n' +
          'Questi dati includono informazioni sanitarie. ' +
          'Se NON sei sicuro o non vuoi inviare i dati sanitari in cloud, ' +
          'usa solo i backup locali cifrati.\n\n' +
          'Premi OK per acconsentire e continuare, Annulla per rinunciare.'
        );
        if (!ok) return;
        localStorage.setItem('finp_sync_consent', 'true');
      }
      // Enable sync
      setSyncEnabled(true);
      localStorage.setItem('finp_sync_enabled', 'true');
      if (!FirebaseSync.getCurrentUser()) {
        setShowLogin(true);
      } else {
        toast({ variant: 'success', title: 'Sincronizzazione attiva', message: 'Sincronizzazione cloud abilitata.' });
      }
    } else {
      // Disable sync
      setSyncEnabled(false);
      localStorage.setItem('finp_sync_enabled', 'false');
      await FirebaseSync.logout();
      setSyncStatus('disconnected');
      setLastSync(null);
      toast({ variant: 'info', title: 'Sincronizzazione disattivata', message: 'I dati restano disponibili offline.' });
    }
  };

  // Manual sync
  const handleManualSync = async () => {
    if (!syncEnabled || !FirebaseSync.getCurrentUser()) {
      toast({ variant: 'error', title: 'Accesso richiesto', message: 'Effettua prima il login per sincronizzare' });
      return;
    }

    setSyncing(true);
    try {
      // Export local data
      const data = {
        version: '1.0',
        lastSync: new Date().toISOString(),
        atleti: FINPStorage.getAtleti(),
        condizioni: FINPStorage.getCondizioni(),
        assenze: FINPStorage.getAssenze(),
        tempi: FINPStorage.getTempi(),
        logSedute: FINPStorage.getLogSedute(),
        stagione: FINPStorage.getStagione(),
        chiusure: FINPStorage.getChiusure(),
        gare: FINPStorage.getGare(),
        macrocicli: FINPStorage.getMacrocicli(),
        mesocicli: FINPStorage.getMesocicli(),
        microcicli: FINPStorage.getMicrocicli(),
        impostazioni: FINPStorage.getImpostazioni()
      };

      const success = await FirebaseSync.saveToCloud(data);
      if (success) {
        const state = FirebaseSync.getState();
        setLastSync(state.lastSync);
        toast({ variant: 'success', title: 'Sincronizzazione completata', message: 'Dati sincronizzati con successo!' });
      } else {
        toast({ variant: 'error', title: 'Errore di sincronizzazione', message: 'Riprova più tardi' });
      }
    } catch {
      toast({ variant: 'error', title: 'Errore di sincronizzazione', message: 'Impossibile raggiungere il cloud' });
    }
    setSyncing(false);
  };

  // Logout
  const handleLogout = async () => {
    if (confirm('Vuoi effettuare il logout? I dati rimarranno disponibili offline.')) {
      await FirebaseSync.logout();
      setSyncStatus('disconnected');
      setLastSync(null);
      toast({ variant: 'info', title: 'Logout effettuato', message: 'I dati rimarranno disponibili offline.' });
    }
  };

  const salvaFile = (fileName: string, content: string, mime: string, msg: string) => {
    const bridge = androidBridge();
    if (hasNativeMethod(bridge, 'exportTextFile')) {
      const res = invokeNative<boolean>(bridge, 'exportTextFile', fileName, content);
      if (res.ok && res.value === true) {
        toast({ variant: 'success', title: 'Backup esportato', message: msg });
        return;
      }
      // Bridge presente ma salvataggio nativo fallito: avviso + fallback web.
      toast({ variant: 'error', title: 'Salvataggio nativo non riuscito', message: 'Uso il download del browser.' });
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ variant: 'success', title: 'Backup esportato', message: msg });
  };

  // Simmetria export/import: un backup che supererebbe il limite di
  // reimportazione non viene mai scritto (trappola dati).
  const MAX_EXPORT_CHARS = MAX_BACKUP_CHARS;

  const handleDownload = () => {
    try {
      const json = FINPStorage.exportBackup();
      if (json.length > MAX_EXPORT_CHARS) {
        toast({
          variant: 'error',
          title: 'Backup troppo grande',
          message: `I dati superano il limite di ${Math.round(MAX_EXPORT_CHARS / 1e6)} MB: un backup di queste dimensioni non sarebbe poi reimportabile. Pulisci il registro vecchio o esporta solo una parte.`,
        });
        return;
      }
      const dateStr = new Date().toISOString().slice(0, 10);
      salvaFile(`FINPcoach_backup_${dateStr}.json`, json, 'application/json', 'Backup scaricato con successo!');
      FINPStorage.segnaBackup();
      setUltimoBackup(FINPStorage.getUltimoBackup());
    } catch {
      toast({ variant: 'error', title: 'Errore export', message: 'Errore durante la generazione del backup.' });
    }
  };

  const handleDownloadCifrato = async () => {
    if (!encPass || encPass.length < 8) {
      setEncPassErr('La password deve avere almeno 8 caratteri.');
      return;
    }
    if (encPass !== encPass2) {
      setEncPassErr('Le due password non coincidono.');
      return;
    }
    try {
      const json = FINPStorage.exportBackup();
      if (json.length > MAX_EXPORT_CHARS) {
        toast({
          variant: 'error',
          title: 'Backup troppo grande',
          message: `I dati superano il limite di ${Math.round(MAX_EXPORT_CHARS / 1e6)} MB: un backup di queste dimensioni non sarebbe poi reimportabile.`,
        });
        return;
      }
      if (json.length > 64 * 1024 * 1024) {
        const ok = confirm(
          `Il backup è di circa ${Math.round(json.length / 1e6)} MB: la cifratura può richiedere alcuni secondi e molta memoria. Continuare?`
        );
        if (!ok) return;
      }
      const cifrato = await cifraBackup(json, encPass);
      const dateStr = new Date().toISOString().slice(0, 10);
      salvaFile(`FINPcoach_backup_${dateStr}.finpbackup`, cifrato, 'application/json', 'Backup cifrato esportato. Senza la password i dati non sono recuperabili.');
      FINPStorage.segnaBackup();
      setUltimoBackup(FINPStorage.getUltimoBackup());
      setEncPass(''); setEncPass2(''); setEncPassErr(null);
    } catch {
      toast({ variant: 'error', title: 'Errore export', message: 'Impossibile cifrare il backup.' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void gestisciFileSelezionato(file);
  };

  /** Annulla lettura/validazione in corso: nessun dato viene toccato. */
  const annullaImport = () => {
    importAbortRef.current?.abort();
    importAbortRef.current = null;
    annullaValidazioneBackup();
    setImportFase(null);
    toast({ variant: 'info', title: 'Import annullato', message: 'Nessun dato è stato modificato.' });
  };

  /** Validazione parse in worker (con fallback sincrono): ritorna i dati o null. */
  const validaJsonBackup = async (
    content: string,
    bytes: number,
  ): Promise<ImportInAttesa | null> => {
    setImportFase({ fase: 'Validazione dati', pct: null });
    try {
      const r = await validaBackupAsync(content);
      if (!r.ok || !r.data) {
        setImportErrors(r.errors.length > 0 ? r.errors : ['File non riconosciuto come backup FINPcoach.']);
        return null;
      }
      return { data: r.data, warnings: r.warnings, bytes };
    } catch (err) {
      if (err instanceof ImportAnnullato) return null;
      toast({ variant: 'error', title: 'Validazione fallita', message: err instanceof Error ? err.message : 'Errore imprevisto.' });
      return null;
    } finally {
      setImportFase(null);
    }
  };

  const gestisciFileSelezionato = async (file: File) => {
    if (file.size > MAX_BACKUP_BYTES) {
      toast({
        variant: 'error',
        title: 'File troppo grande',
        message: `Il backup supera il limite di ${Math.round(MAX_BACKUP_BYTES / 1e6)} MB. Esporta un backup più piccolo o contatta il supporto.`,
      });
      return;
    }
    const controller = new AbortController();
    importAbortRef.current = controller;
    setImportFase({ fase: 'Lettura file', pct: 0 });
    try {
      const content = await leggiFileBackup(file, {
        signal: controller.signal,
        onProgress: pct => setImportFase({ fase: 'Lettura file', pct }),
      });
      if (content.length > MAX_BACKUP_CHARS) {
        setImportErrors([`File troppo grande: oltre il limite di ${Math.round(MAX_BACKUP_CHARS / 1e6)} MB.`]);
        return;
      }
      if (eBackupCifrato(content, file.name)) {
        // Decifratura asincrona: non parte la pipeline di validazione.
        setImportFase(null);
        setDecPass('');
        setDecPassErr(null);
        setPendingCipher({ content, name: file.name });
        return;
      }
      const validato = await validaJsonBackup(content, file.size);
      if (validato) {
        // Conferma in modal prima di sovrascrivere i dati esistenti
        setPendingImport(validato);
      }
    } catch (err) {
      if (err instanceof ImportAnnullato) return;
      toast({ variant: 'error', title: 'File non leggibile', message: 'Impossibile leggere il file selezionato.' });
    } finally {
      importAbortRef.current = null;
      setImportFase(null);
    }
  };

  const confermaDecifra = async () => {
    if (!pendingCipher) return;
    const { content } = pendingCipher;
    try {
      setImportFase({ fase: 'Decifratura', pct: null });
      const json = await decifraBackup(content, decPass);
      setPendingCipher(null);
      setDecPass('');
      const validato = await validaJsonBackup(json, content.length);
      if (validato) setPendingImport(validato);
    } catch (err) {
      if (err instanceof ImportAnnullato) return;
      setDecPassErr(err instanceof Error ? err.message : 'Decifratura fallita.');
    } finally {
      setImportFase(null);
    }
  };

  /** Il backup in attesa contiene dati dimostrativi (meta.simulato)? */
  const pendingSimulato = (() => {
    const meta = pendingImport?.data?.meta;
    return !!meta && typeof meta === 'object' && !Array.isArray(meta)
      && (meta as Record<string, unknown>).simulato === true;
  })();

  const isQaBuild = () => {
    const res = invokeNative<boolean>(androidBridge(), 'isQaBuild');
    return res.ok && res.value === true;
  };

  const confermaImport = async () => {
    if (pendingImport == null) return;
    // Controllo spazio prima di toccare i dati: se la quota non basta per
    // scrivere il backup, falliamo con un messaggio chiaro e senza scrivere.
    const stimata = await stimaSpazioDisponibile();
    if (stimata && pendingImport.bytes > stimata.disponibile * 0.9) {
      setPendingImport(null);
      setImportErrors([
        `Spazio insufficiente: servono circa ${Math.round(pendingImport.bytes / 1048576)} MB ma ne restano ~${Math.round(stimata.disponibile / 1048576)} MB. ` +
        'Esporta un backup dei dati attuali, poi usa "Pulisci registro vecchio" o "Svuota squadra" per liberare spazio e riprova.',
      ]);
      return;
    }
    const { data, warnings } = pendingImport;
    // Doppia conferma esplicita per i dati dimostrativi nella build normale:
    // avvisa che sostituiranno i dati reali (snapshot automatico in import).
    if (pendingSimulato && !isQaBuild()) {
      const ok = confirm(
        'DATI DIMOSTRATIVI\n\n' +
        'Questo backup contiene dati dimostrativi (non reali).\n\n' +
        'Importandolo sostituirai TUTTI i tuoi dati reali. ' +
        'Uno snapshot automatico dei dati attuali verrà salvato prima.\n\n' +
        'Confermi di voler importare dati dimostrativi?'
      );
      if (!ok) {
        setPendingImport(null);
        return;
      }
    }
    setPendingImport(null);
    try {
      const r = FINPStorage.importBackupValidato(data, warnings);
      if (r.ok) {
        const warn = r.warnings.length > 0 ? ` (${r.warnings.length} avvisi)` : '';
        toast({ variant: 'success', title: 'Import completato', message: `Dati importati con successo${warn}! Ricarico…` });
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setImportErrors(r.errors);
      }
    } catch {
      toast({ variant: 'error', title: 'Import fallito', message: 'Impossibile leggere il file selezionato.' });
    }
  };

  const handleResetDemo = () => {
    if (confirm('Vuoi davvero ripristinare i dati demo predefiniti? Tutte le modifiche attuali verranno sovrascritte.')) {
      FINPStorage.resetToDefault();
      toast({ variant: 'success', title: 'Dati ripristinati', message: 'Ricarico…' });
      setTimeout(() => {
        window.location.reload();
      }, 800);
    }
  };

  /** Ripristina l'ultimo snapshot automatico (pre-import/reset/seed). */
  const handleRipristinaSnapshot = async () => {
    const info = infoSnapshotPiuRecente();
    if (!info) return;
    const quando = new Date(info.ts).toLocaleString('it-IT');
    if (
      confirm(
        `Ripristinare il salvataggio automatico del ${quando}?\n\n` +
          `Atleti nello snapshot: ${info.numAtleti}.\n` +
          'I dati attuali verranno sostituiti da quelli salvati.'
      )
    ) {
      if (await ripristinaSnapshot(info.ts)) {
        toast({ variant: 'success', title: 'Ripristino completato', message: 'Ricarico…' });
        setTimeout(() => {
          window.location.reload();
        }, 800);
      } else {
        toast({ variant: 'error', title: 'Ripristino fallito', message: 'Impossibile leggere lo snapshot.' });
      }
    }
  };
  /** Torna allo stato "squadra vuota" (stesso stato del primo avvio) azzerando lo storage. */
  // R5 — Pulizia guidata: rimuove i log sedute anteriori all'inizio della
  // stagione corrente. I tempi di gara non vengono mai toccati.
  const handlePulisciLog = () => {
    const stagione = FINPStorage.getStagione();
    const soglia = stagione?.inizio ?? '';
    const log = FINPStorage.getLogSedute();
    const vecchi = soglia ? log.filter(l => l.data < soglia) : [];
    if (vecchi.length === 0) {
      setPuliziaEsito('Nessun log vecchio');
      return;
    }
    const kb = (JSON.stringify(vecchi).length / 1024).toFixed(0);
    if (!confirm(
      `PROMEMORIA: esporta prima un backup se ti servono i log vecchi.\n\n` +
      `Verranno eliminati ${vecchi.length} record di registro (${kb} KB circa) ` +
      `con data precedente al ${soglia} (inizio stagione corrente).\n` +
      `I tempi di gara e gli atleti NON vengono toccati.\n\nContinuare?`
    )) return;
    if (!confirm('Conferma eliminazione definitiva dei log vecchi. Procedere?')) return;
    const tenuti = log.filter(l => l.data >= soglia);
    FINPStorage.saveLogSedute(tenuti);
    setPuliziaEsito(`${vecchi.length} record rimossi`);
    toast({ variant: 'success', title: 'Registro ripulito', message: `${vecchi.length} record vecchi eliminati` });
    void infoQuota().then(setQuota);
  };

  const handleClearSquad = () => {
    if (
      confirm(
        'Vuoi svuotare tutti i dati (atleti, stagione, piano, tempi, registro) e ripartire da una squadra vuota?\n\n' +
          'L\'operazione non è reversibile: esporta prima un backup JSON se ti serve conservarli.'
      )
    ) {
      FINPStorage.startLiveSquad();
      toast({ variant: 'success', title: 'Squadra svuotata', message: 'Ricarico…' });
      setTimeout(() => {
        window.location.reload();
      }, 800);
    }
  };

  if (showLogin) {
    return (
      <LoginScreen
        onLoginSuccess={() => {
          setShowLogin(false);
          setSyncStatus(FirebaseSync.getState().status);
          toast({ variant: 'success', title: 'Accesso effettuato', message: 'Sincronizzazione attiva.' });
        }}
        onSkip={() => setShowLogin(false)}
      />
    );
  }

  const snapInfo = infoSnapshotPiuRecente();

  const syncStato = syncEnabled && FirebaseSync.getCurrentUser()
    ? { label: 'Connesso e sincronizzato', dot: 'bg-status-live' }
    : isConfigured
      ? { label: 'Configurato, accesso richiesto', dot: 'bg-accent-gold' }
      : { label: 'Modalità Offline Locale', dot: 'bg-outline' };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Dati e backup"
        className="bg-surface-container-lowest rounded-t-3xl sm:rounded-3xl shadow-float max-w-md w-full border border-outline-variant max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:px-5 border-b border-outline-variant flex items-center justify-between gap-3 bg-surface-container-low shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
              <Database size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="font-label-caps text-label-caps uppercase tracking-wider text-on-surface leading-tight">
                Dati & Backup
              </h2>
              <span className="text-xs text-on-surface-variant leading-snug block mt-0.5">
                Esportazione JSON e sincronizzazione cloud
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Chiudi"
            className="ds-btn-icon shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3 text-[13px] leading-relaxed flex-1 min-h-0 overflow-y-auto">
          {/* Avanzamento import (lettura a blocchi + validazione) */}
          {importFase && (
            <div className="p-3 bg-primary-fixed/40 border border-primary/30 rounded-xl space-y-2" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-on-surface flex items-center gap-1.5 min-w-0">
                  <Loader2 size={13} className="animate-spin shrink-0" />
                  {importFase.fase}…
                </span>
                <span className="text-xs font-bold text-on-surface-variant tabular-nums shrink-0">
                  {importFase.pct != null ? `${Math.round(importFase.pct * 100)}%` : ''}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className={`h-full rounded-full bg-primary transition-[width] duration-150 ${importFase.pct == null ? 'animate-pulse' : ''}`}
                  style={{ width: importFase.pct != null ? `${Math.round(importFase.pct * 100)}%` : '100%' }}
                />
              </div>
              <Button variant="secondary" className="w-full !min-h-[40px] !text-[12px]" onClick={annullaImport}>
                Annulla import
              </Button>
            </div>
          )}

          {/* Firebase Sync Section (Always Visible) */}
          <div className="p-2.5 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {syncEnabled && FirebaseSync.getCurrentUser() ? (
                  <Cloud size={18} className="text-primary shrink-0" />
                ) : (
                  <CloudOff size={18} className="text-on-surface-variant shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="font-bold text-on-surface text-xs">Sincronizzazione Cloud (Firebase)</div>
                  <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${syncStato.dot}`} />
                    {syncStato.label}
                  </div>
                </div>
              </div>
              <button
                onClick={handleToggleSync}
                aria-label="Attiva sincronizzazione cloud"
                className="relative inline-flex h-11 w-14 shrink-0 items-center justify-center"
              >
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    syncEnabled ? 'bg-primary' : 'bg-surface-container-highest'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-surface-container-lowest shadow transition-transform ${
                      syncEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-on-surface-variant truncate">
                  {FirebaseSync.getCurrentUser() ? `Account: ${FirebaseSync.getCurrentUser()?.email}` : 'Nessun account collegato'}
                </span>
                {FirebaseSync.getCurrentUser() && (
                  <button
                    onClick={handleLogout}
                    className="ds-btn-danger !min-h-[44px] !px-2.5 !py-1 text-[12px] shrink-0"
                  >
                    <LogOut size={12} />
                    Logout
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  if (!FirebaseSync.getCurrentUser()) {
                    setShowLogin(true);
                    return;
                  }
                  handleManualSync();
                }}
                disabled={syncing}
                className="ds-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {syncing ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Sincronizzazione in corso...
                  </>
                ) : FirebaseSync.getCurrentUser() ? (
                  <>
                    <RefreshCw size={14} />
                    Sincronizza Ora nel Cloud
                  </>
                ) : (
                  'Accedi o Registrati con Firebase'
                )}
              </button>
            </div>
          </div>

          {/* Spazio occupato / archiviazione */}
          <div className="space-y-2.5">
            {ultimoBackup && (
              <p className="text-xs text-on-surface-variant px-1">
                Ultimo backup esportato: <strong className="text-on-surface">{new Date(ultimoBackup).toLocaleString('it-IT')}</strong>
              </p>
            )}

            {quota && (
              <div className={`rounded-xl border p-2.5 ${quotaInAllerta(quota) ? 'border-warning/50 bg-warning-container/40' : 'border-outline-variant bg-surface-container-low'}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Database size={16} className={quotaInAllerta(quota) ? 'text-warning shrink-0' : 'text-primary shrink-0'} />
                    <div className="min-w-0">
                      <div className="font-bold text-on-surface text-[13px]">Spazio occupato</div>
                      <div className="text-xs text-on-surface-variant">
                        {(quota.usato / 1048576).toFixed(1)} MB / {(quota.quota / 1048576).toFixed(1)} MB ({Math.round(quota.percent * 100)}%)
                        {!quota.stimata && ' · quota stimata'}
                      </div>
                    </div>
                  </div>
                  {quotaInAllerta(quota) && <span className="ds-chip shrink-0 !bg-warning/20 !text-warning border border-warning/40">{Math.round(quota.percent * 100)}%</span>}
                </div>
                {quotaInAllerta(quota) && (
                  <p className="mt-2 text-xs font-bold text-warning flex items-start gap-1.5">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    Spazio oltre il 70%: esporta un backup e valuta la pulizia dei log vecchi qui sotto.
                  </p>
                )}
                <button
                  type="button"
                  onClick={handlePulisciLog}
                  className="mt-2.5 w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border border-outline-variant bg-surface-container hover:border-error/40 transition text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Trash2 size={15} className="text-error shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-on-surface text-xs">Pulisci registro vecchio</div>
                      <div className="text-[12px] text-on-surface-variant">Elimina i log sedute anteriori alla stagione corrente (dopo conferma + promemoria backup)</div>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-on-surface-variant shrink-0">{puliziaEsito ?? 'Azioni'}</span>
                </button>
              </div>
            )}

            {/* Download Backup */}
            <button
              onClick={handleDownload}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-outline-variant bg-surface-container-low hover:border-primary/40 hover:bg-surface-container transition group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Download size={17} className="text-primary shrink-0 group-hover:scale-110 transition" />
                <div className="min-w-0">
                  <div className="font-bold text-on-surface text-[13px]">Esporta Backup Completo (JSON)</div>
                  <div className="text-xs text-on-surface-variant font-normal">Salva atleti, piani, tempi e registro su file</div>
                </div>
              </div>
              <span className="ds-chip-blue shrink-0">Scarica</span>
            </button>

            {/* Download Backup cifrato */}
            <button
              onClick={() => { setEncPass(''); setEncPass2(''); setEncPassErr(null); setEncModalOpen(true); }}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-outline-variant bg-surface-container-low hover:border-primary/40 hover:bg-surface-container transition group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ShieldCheck size={17} className="text-primary shrink-0 group-hover:scale-110 transition" />
                <div className="min-w-0">
                  <div className="font-bold text-on-surface text-[13px]">Backup cifrato con password</div>
                  <div className="text-xs text-on-surface-variant font-normal">File .finpbackup cifrato (AES-GCM). Senza password i dati non sono recuperabili.</div>
                </div>
              </div>
              <span className="ds-chip-blue shrink-0">Cifra</span>
            </button>

            {/* Import Backup */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,.finpbackup"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-outline-variant bg-surface-container-low hover:border-primary/40 hover:bg-surface-container transition group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Upload size={17} className="text-primary shrink-0 group-hover:scale-110 transition" />
                <div className="min-w-0">
                  <div className="font-bold text-on-surface text-[13px]">Importa / Ripristina Backup</div>
                  <div className="text-xs text-on-surface-variant font-normal">Carica un file JSON esportato in precedenza</div>
                </div>
              </div>
              <span className="ds-chip-blue shrink-0">Sfoglia</span>
            </button>

            {/* Ripristino snapshot automatico (pre-sostituzioni massive) */}
            {snapInfo && (
              <button
                onClick={handleRipristinaSnapshot}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-outline-variant bg-surface-container-low hover:border-primary/40 hover:bg-surface-container transition group text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <History size={17} className="text-primary shrink-0 group-hover:scale-110 transition" />
                  <div className="min-w-0">
                    <div className="font-bold text-on-surface text-[13px]">Ripristina ultimo salvataggio automatico</div>
                    <div className="text-xs text-on-surface-variant font-normal">
                      {new Date(snapInfo.ts).toLocaleString('it-IT')} · {snapInfo.numAtleti} atleti
                    </div>
                  </div>
                </div>
                <span className="ds-chip-blue shrink-0">Ripristina</span>
              </button>
            )}

            {/* Reset to Seed Demo */}
            <button
              onClick={handleResetDemo}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-error/30 bg-error-container/40 hover:border-error/50 hover:bg-error-container/60 transition group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <RefreshCw size={16} className="text-error shrink-0 group-hover:rotate-180 transition duration-500" />
                <div className="min-w-0">
                  <div className="font-bold text-error text-[13px]">Ripristina Dati Esempio FINP</div>
                  <div className="text-xs text-on-error-container font-normal">Ricarica i profili atleti e la stagione dimostrativa</div>
                </div>
              </div>
              <span className="ds-chip-coral shrink-0">Reset</span>
            </button>

            {/* Clear squad - back to empty state */}
            <button
              onClick={handleClearSquad}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-outline-variant bg-surface-container-low hover:border-on-surface-variant/50 hover:bg-surface-container transition group text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Trash2 size={16} className="text-on-surface-variant shrink-0 group-hover:text-error transition" />
                <div className="min-w-0">
                  <div className="font-bold text-on-surface text-[13px]">Svuota squadra</div>
                  <div className="text-xs text-on-surface-variant font-normal">
                    Azzera tutto e riparti da una squadra vuota
                  </div>
                </div>
              </div>
              <span className="ds-chip-neutral shrink-0">Svuota</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:px-5 bg-surface-container-low border-t border-outline-variant flex justify-end shrink-0">
          <Button variant="ghost" onClick={onClose}>
            Chiudi
          </Button>
        </div>
      </div>

      {/* Conferma import: sovrascrittura dati */}
      <Modal
        open={pendingImport != null}
        onClose={() => setPendingImport(null)}
        title="Importa backup?"
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setPendingImport(null)}>
              Annulla
            </Button>
            <Button variant="primary" className="flex-1" onClick={confermaImport}>
              Importa e sovrascrivi
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          {pendingSimulato && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
              <AlertTriangle size={18} className="text-warning shrink-0 mt-0.5" />
              <p className="text-on-surface font-semibold">
                Questo backup contiene <strong>dati dimostrativi</strong>, non i tuoi dati reali.
                Importandolo sostituirai tutti i dati attuali (uno snapshot automatico verrà salvato prima).
              </p>
            </div>
          )}
          <div className="flex items-start gap-3 text-sm text-on-surface-variant">
            <AlertTriangle size={20} className="text-warning shrink-0 mt-0.5" />
            <p>
              L'importazione <strong className="text-on-surface">sovrascriverà tutti i dati attuali</strong> (atleti,
              stagione, piano, tempi, registro). Esporta un backup se vuoi conservare i dati correnti.
            </p>
          </div>
        </div>
      </Modal>

      {/* Password per backup cifrato (export) */}
      <Modal
        open={encModalOpen}
        onClose={() => setEncModalOpen(false)}
        title="Backup cifrato"
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setEncModalOpen(false)}>
              Annulla
            </Button>
            <Button variant="primary" className="flex-1" onClick={() => void handleDownloadCifrato()}>
              Esporta cifrato
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-sm">
          <p className="text-on-surface-variant">
            Il file <code>.finpbackup</code> sarà cifrato con AES-GCM. <strong className="text-on-surface">Se dimentichi la password i dati non sono più recuperabili.</strong>
          </p>
          <label className="block">
            <span className="text-xs font-bold text-on-surface-variant uppercase">Password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={encPass}
              onChange={e => setEncPass(e.target.value)}
              className="mt-1 w-full h-11 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-on-surface"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-on-surface-variant uppercase">Conferma password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={encPass2}
              onChange={e => setEncPass2(e.target.value)}
              className="mt-1 w-full h-11 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-on-surface"
            />
          </label>
          {encPassErr && <p className="text-error text-xs font-semibold">{encPassErr}</p>}
        </div>
      </Modal>

      {/* Password per backup cifrato (import) */}
      <Modal
        open={pendingCipher != null}
        onClose={() => setPendingCipher(null)}
        title="Backup cifrato"
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setPendingCipher(null)}>
              Annulla
            </Button>
            <Button variant="primary" className="flex-1" onClick={() => void confermaDecifra()}>
              Decifra e importa
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-sm">
          <p className="text-on-surface-variant">
            Inserisci la password del file <strong className="text-on-surface">{pendingCipher?.name}</strong>.
          </p>
          <label className="block">
            <span className="text-xs font-bold text-on-surface-variant uppercase">Password</span>
            <input
              type="password"
              autoComplete="off"
              value={decPass}
              onChange={e => setDecPass(e.target.value)}
              className="mt-1 w-full h-11 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-on-surface"
            />
          </label>
          {decPassErr && <p className="text-error text-xs font-semibold">{decPassErr}</p>}
        </div>
      </Modal>

      {/* Errori di importazione */}
      <Modal
        open={importErrors != null}
        onClose={() => setImportErrors(null)}
        title="Import non riuscito"
        size="sm"
        footer={
          <Button variant="secondary" className="w-full" onClick={() => setImportErrors(null)}>
            Chiudi
          </Button>
        }
      >
        <div className="text-sm">
          <p className="text-on-surface-variant mb-2">Il backup non è stato importato. Problemi trovati:</p>
          <ul className="list-disc pl-5 space-y-1 text-on-surface max-h-48 overflow-y-auto">
            {(importErrors ?? []).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      </Modal>
    </div>
  );
};
