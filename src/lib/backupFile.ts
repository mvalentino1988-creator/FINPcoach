/**
 * Importazione di backup grandi ( fino a MAX_BACKUP_BYTES ):
 *  - lettura del file a blocchi via File.stream() con avanzamento percentuale
 *    e cancellazione (AbortSignal); fallback FileReader dove stream manca;
 *  - parse + validazione in un Web Worker (backupWorker.ts) così la UI non
 *    si blocca; dove i Worker non esistono (test node, WebView datata) si
 *    ricade sulla validazione sincrona di sempre;
 *  - il percorso "cifrato" decifra prima (backupCrypto) e rientra qui con la
 *    stringa JSON già in memoria.
 */
import { validaBackup, type BackupValidato } from '../data/backupValidate';
import BackupWorkerCtor from './backupWorker.ts?worker';

/** Limite di importazione: 250 MB (un backup L2 reale è ~89 MB). */
export const MAX_BACKUP_BYTES = 250 * 1024 * 1024;
/** Stesso limite in caratteri (JSON backup = ASCII/UTF-8 dominante). */
export const MAX_BACKUP_CHARS = MAX_BACKUP_BYTES;

export class ImportAnnullato extends Error {
  constructor() {
    super('Import annullato dall\'utente.');
    this.name = 'ImportAnnullato';
  }
}

function checkAbort(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ImportAnnullato();
}

/**
 * Legge l'intero file in una stringa, a blocchi, senza bloccare la UI.
 * `onProgress` riceve la frazione letta (0..1). Lancia ImportAnnullato se
 * il signal viene abortito: a quel punto nessun dato è stato toccato.
 */
export async function leggiFileBackup(
  file: File,
  opts: { onProgress?: (pct: number) => void; signal?: AbortSignal } = {},
): Promise<string> {
  const { onProgress, signal } = opts;
  checkAbort(signal);

  if (typeof file.stream === 'function' && typeof TextDecoder !== 'undefined') {
    const reader = file.stream().getReader();
    const decoder = new TextDecoder('utf-8');
    const parti: string[] = [];
    let letti = 0;
    try {
      for (;;) {
        checkAbort(signal);
        const { done, value } = await reader.read();
        if (done) break;
        letti += value.byteLength;
        parti.push(decoder.decode(value, { stream: true }));
        onProgress?.(file.size > 0 ? Math.min(1, letti / file.size) : 1);
      }
      parti.push(decoder.decode());
      return parti.join('');
    } finally {
      try { void reader.cancel(); } catch { /* noop */ }
      try { reader.releaseLock(); } catch { /* noop */ }
    }
  }

  // Fallback: FileReader (WebView senza File.stream).
  return new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    const onAbort = () => {
      try { fr.abort(); } catch { /* noop */ }
      reject(new ImportAnnullato());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    fr.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) onProgress?.(e.loaded / e.total);
    };
    fr.onload = () => {
      signal?.removeEventListener('abort', onAbort);
      resolve(fr.result as string);
    };
    fr.onerror = () => {
      signal?.removeEventListener('abort', onAbort);
      reject(fr.error ?? new Error('Lettura file fallita.'));
    };
    fr.readAsText(file);
  });
}

// ---------------- Validazione via Worker ----------------

type WorkerCtor = new () => Worker;
let worker: Worker | null = null;
let coda: Promise<void> = Promise.resolve();

function creaWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    // `?worker` fa emettere un chunk a parte (worker-*.js): il URL data:
    // inline non è supportato dai module worker di Chrome/WebView.
    const Ctor = BackupWorkerCtor as unknown as WorkerCtor;
    return new Ctor();
  } catch {
    return null;
  }
}

/** Termina il worker (annullo o errore): la prossima chiamata ne crea uno nuovo. */
export function annullaValidazioneBackup(): void {
  try { worker?.terminate(); } catch { /* noop */ }
  worker = null;
}

function validaSingolo(json: string): Promise<BackupValidato> {
  if (typeof Worker === 'undefined') {
    // Nessun Worker (node/test): valida in modo sincrono ma su microtask
    // cadenzato per non morire senza feedback.
    return Promise.resolve().then(() => validaBackup(json));
  }

  worker = worker ?? creaWorker();
  if (!worker) {
    return Promise.resolve().then(() => validaBackup(json));
  }

  const w = worker;
  return new Promise<BackupValidato>((resolve, reject) => {
    const timer = setTimeout(() => {
      annullaValidazioneBackup();
      reject(new Error('Validazione del backup scaduta (timeout). Riprova.'));
    }, 10 * 60 * 1000);
    w.onmessage = (e: MessageEvent<BackupValidato>) => {
      clearTimeout(timer);
      resolve(e.data);
    };
    w.onerror = (e: ErrorEvent) => {
      clearTimeout(timer);
      annullaValidazioneBackup();
      reject(new Error(e.message || 'Errore nel worker di validazione.'));
    };
    try {
      w.postMessage(json);
    } catch (err) {
      clearTimeout(timer);
      annullaValidazioneBackup();
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

/**
 * Parse + validazione del JSON di backup. Se il Worker è disponibile il
 * lavoro avviene fuori dal main thread; altrimenti si ricade sul percorso
 * sincrono (stesso risultato, UI bloccata solo per file piccoli).
 * Le chiamate sono messe in coda: un solo backup alla volta.
 */
export function validaBackupAsync(json: string): Promise<BackupValidato> {
  const p = coda.then(() => validaSingolo(json));
  coda = p.then(() => undefined, () => undefined);
  return p;
}

// ---------------- Stima spazio ----------------

export interface StimaSpazio {
  stimata: boolean;
  disponibile: number; // byte
  usato: number;       // byte
}

/** Spazio stimato via Storage API (null se non disponibile). */
export async function stimaSpazioDisponibile(): Promise<StimaSpazio | null> {
  try {
    const nav = navigator as Navigator & {
      storage?: { estimate?: () => Promise<{ usage?: number; quota?: number }> };
    };
    const est = await nav.storage?.estimate?.();
    if (!est || typeof est.quota !== 'number') return null;
    const quota = est.quota;
    const usato = est.usage ?? 0;
    return { stimata: true, disponibile: Math.max(0, quota - usato), usato };
  } catch {
    return null;
  }
}
