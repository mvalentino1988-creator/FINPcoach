import { describe, it, expect } from 'vitest';
import {
  ImportAnnullato,
  MAX_BACKUP_BYTES,
  leggiFileBackup,
  validaBackupAsync,
} from './backupFile';
import { BACKUP_VERSIONE } from '../data/backupValidate';

const backupPiccolo = JSON.stringify({
  version: BACKUP_VERSIONE,
  timestamp: '2025-01-01T00:00:00Z',
  atleti: [],
  mode: 'live',
});

describe('backupFile — lettura e validazione grandi file', () => {
  it('MAX_BACKUP_BYTES è 250 MB', () => {
    expect(MAX_BACKUP_BYTES).toBe(250 * 1024 * 1024);
  });

  it('leggiFileBackup legge a blocchi e riporta l\'avanzamento', async () => {
    const contenuto = backupPiccolo.repeat(50);
    const file = new File([contenuto], 'backup.json', { type: 'application/json' });
    const pct: number[] = [];
    const out = await leggiFileBackup(file, { onProgress: p => pct.push(p) });
    expect(out).toBe(contenuto);
    expect(pct.length).toBeGreaterThan(0);
    expect(pct[pct.length - 1]).toBe(1);
  });

  it('leggiFileBackup annullato non restituisce dati', async () => {
    const file = new File([backupPiccolo.repeat(200)], 'backup.json');
    const ac = new AbortController();
    ac.abort();
    await expect(leggiFileBackup(file, { signal: ac.signal })).rejects.toBeInstanceOf(ImportAnnullato);
  });

  it('validaBackupAsync senza Worker usa il fallback sincrono', async () => {
    const r = await validaBackupAsync(backupPiccolo);
    expect(r.ok).toBe(true);
    expect(r.data).not.toBeNull();
    const err = await validaBackupAsync('{non-json');
    expect(err.ok).toBe(false);
  });
});
