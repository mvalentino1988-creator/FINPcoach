import { describe, it, expect, beforeEach } from 'vitest';
import { Atleta, Gara, Tempo, LogSeduta } from '../types';

// Stub LocalStorage per l'ambiente node di Vitest (stessa tecnica di storage.test.ts).
function storageMemoria() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
    _map: m,
  };
}

const ls = storageMemoria();
(globalThis as Record<string, unknown>).localStorage = ls;
(globalThis as Record<string, unknown>).window = {
  dispatchEvent: () => true,
};

import { FINPStorage } from './storage';
import { validaBackup, BACKUP_VERSIONE } from './backupValidate';
import { MAX_BACKUP_CHARS } from '../lib/backupFile';

const ATLETI: Atleta[] = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  nome: `Atleta${i + 1}`,
  cognome: `Cognome${i + 1}`,
  stato: 'UFFICIALE' as const,
  fattoreVolume: 1,
  note: '',
  volumeAuto: true,
}));

/** ~30 MB di backup: proxy della taglia massima prevista (L2 reale ~89 MB). */
const LOG_SEDUTE: LogSeduta[] = Array.from({ length: 260_000 }, (_, i) => ({
  id: i + 1,
  atletaId: (i % 500) + 1,
  data: '2025-09-15',
  presente: true,
  durataMin: 60,
  metriEffettivi: 2000,
  note: `seduta ${i}`,
}));

const TEMPI: Tempo[] = Array.from({ length: 2_000 }, (_, i) => ({
  id: i + 1,
  atletaId: (i % 500) + 1,
  data: '2025-09-15',
  stile: 'STILE_LIBERO' as Tempo['stile'],
  distanzaMetri: 100,
  centesimi: 6000 + (i % 500),
  contesto: 'GARA' as Tempo['contesto'],
  vascaMetri: 50,
  note: '',
}));

const GARE: Gara[] = [
  { id: 1, stagioneId: 1, nome: 'Gara A', dal: '2025-10-01', al: '2025-10-01', luogo: 'Milano', prioritaria: true },
  { id: 2, stagioneId: 1, nome: 'Gara B', dal: '2025-11-01', al: '2025-11-01', luogo: 'Roma', prioritaria: false },
];

function popola() {
  FINPStorage.setMode('live');
  FINPStorage.saveAtleti(ATLETI);
  FINPStorage.saveLogSedute(LOG_SEDUTE);
  FINPStorage.saveTempi(TEMPI);
  FINPStorage.saveGare(GARE);
  FINPStorage.saveStagione({ id: 1, nome: 'Stagione', inizio: '2025-09-01', fine: '2026-06-30', vascaMetri: 50 } as never);
  FINPStorage.saveImpostazioni({ replicaNote: 'x' } as never);
}

describe('Backup grande — round trip (FASE 0.2)', () => {
  beforeEach(() => {
    ls.clear();
    ls.setItem('finp_mode', 'live');
  });

  it('export di ~30 MB resta sotto il limite e si reimporta con gli stessi conteggi', () => {
    popola();
    const json = FINPStorage.exportBackup();
    // Proxy di taglia: il file deve essere davvero grande da esercitare il
    // percorso "backup grandi" ma restare sotto il limite di reimportazione.
    expect(json.length).toBeGreaterThan(10 * 1024 * 1024);
    expect(json.length).toBeLessThan(MAX_BACKUP_CHARS);

    // Azzeramento: la reimportazione deve ricostruire tutto.
    FINPStorage.saveAtleti([]);
    FINPStorage.saveLogSedute([]);
    FINPStorage.saveTempi([]);
    expect(FINPStorage.getAtleti()).toHaveLength(0);

    // Percorso 1: stringa (usato da importBackup e dai test).
    const r = FINPStorage.importBackup(json);
    expect(r.ok).toBe(true);
    expect(r.errors).toHaveLength(0);
    expect(FINPStorage.getAtleti()).toHaveLength(500);
    expect(FINPStorage.getLogSedute()).toHaveLength(260_000);
    expect(FINPStorage.getTempi()).toHaveLength(2_000);
    expect(FINPStorage.getGare()).toHaveLength(2);
    expect(FINPStorage.getStagione()?.nome).toBe('Stagione');

    // Percorso 2: dati già validati (quello del worker nel browser).
    const parsed = JSON.parse(json);
    const v = validaBackup(json);
    expect(v.ok).toBe(true);
    FINPStorage.saveAtleti([]);
    FINPStorage.saveLogSedute([]);
    const r2 = FINPStorage.importBackupValidato(v.data!, v.warnings);
    expect(r2.ok).toBe(true);
    expect(FINPStorage.getAtleti()).toHaveLength(500);
    expect(FINPStorage.getLogSedute()).toHaveLength(260_000);
    expect(FINPStorage.getTempi()).toHaveLength(2_000);
    expect(parsed.version).toBe(BACKUP_VERSIONE);
  }, 120_000);

  it('importBackupValidato su oggetto senza sezioni note preserva i dati esistenti', () => {
    popola();
    // Il chiamante ha già validato: un oggetto senza sezioni conosciute non
    // deve cancellare nulla (scrive solo le chiavi presenti).
    const r = FINPStorage.importBackupValidato({ version: BACKUP_VERSIONE }, []);
    expect(r.ok).toBe(true);
    expect(FINPStorage.getAtleti()).toHaveLength(500);
    expect(FINPStorage.getLogSedute()).toHaveLength(260_000);
  });
});
