/**
 * Web Worker per la validazione dei backup grandi: riceve la stringa JSON,
 * la parsa e la valida con la stessa logica del percorso sincrono
 * (backupValidate.validaBackup) e restituisce il risultato. `data` è
 * serializzata via structured clone (nessun secondo JSON.stringify).
 */
import { validaBackup, type BackupValidato } from '../data/backupValidate';

interface RichiestaPing { tipo: 'ping' }

self.onmessage = (e: MessageEvent<string | RichiestaPing>) => {
  const msg = e.data;
  if (msg && typeof msg === 'object' && (msg as RichiestaPing).tipo === 'ping') {
    (self as unknown as Worker).postMessage({ tipo: 'pong' });
    return;
  }
  if (typeof msg !== 'string') {
    (self as unknown as Worker).postMessage({
      ok: false,
      errors: ['Richiesta non valida.'],
      warnings: [],
      data: null,
    } satisfies BackupValidato);
    return;
  }
  try {
    const r = validaBackup(msg);
    (self as unknown as Worker).postMessage(r satisfies BackupValidato);
  } catch (err) {
    (self as unknown as Worker).postMessage({
      ok: false,
      errors: [`Validazione fallita: ${err instanceof Error ? err.message : String(err)}`],
      warnings: [],
      data: null,
    } satisfies BackupValidato);
  }
};
