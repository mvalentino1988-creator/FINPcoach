/**
 * Test di sicurezza dei contenuti dimostrativi:
 *  1. nessuna combinazione nome+cognome generata (stress + seed demo)
 *     coincide con un detentore di record in public/data/records.json;
 *  2. nessuna stringa vietata ("SIM-", "QA-", "simulat", "(dati") nei dati
 *     generati — esclusi i campi meta.* (il flag meta.simulato è il
 *     segnale interno previsto);
 *  3. le liste nomi.ts rispettano le dimensioni minime richieste.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COGNOMI, NOMI_F, NOMI_M, normalizzaNomePersona } from './nomi';
import { generaDatasetStress } from '../../scripts/qa/gen-stress-core';
import { FINPStorage } from './storage';

const recordsRaw = JSON.parse(
  readFileSync(join(process.cwd(), 'public/data/records.json'), 'utf8')
) as { records: { d?: string }[] };

const NOMI_RECORD = new Set(
  recordsRaw.records
    .map(r => (typeof r.d === 'string' ? normalizzaNomePersona(r.d) : ''))
    .filter(Boolean)
);

const VIETATE = [/SIM-/, /QA-/, /simulat/i, /\(dati/i];

function contieneVietato(s: unknown, path: string, out: string[]): void {
  if (typeof s === 'string') {
    for (const re of VIETATE) {
      if (re.test(s)) out.push(`${path}: "${s.slice(0, 80)}"`);
    }
    return;
  }
  if (Array.isArray(s)) {
    s.forEach((v, i) => contieneVietato(v, `${path}[${i}]`, out));
    return;
  }
  if (s != null && typeof s === 'object') {
    for (const [k, v] of Object.entries(s as Record<string, unknown>)) {
      // meta.* è il segnale interno autorizzato: non scandito.
      if (k === 'meta') continue;
      contieneVietato(v, path ? `${path}.${k}` : k, out);
    }
  }
}

describe('nomi.ts — dimensioni e formato', () => {
  it('ha almeno 250 nomi M/F e 400 cognomi', () => {
    expect(NOMI_M.length + NOMI_F.length).toBeGreaterThanOrEqual(250);
    expect(COGNOMI.length).toBeGreaterThanOrEqual(400);
  });

  it('non contiene duplicati interni', () => {
    expect(new Set(NOMI_M).size).toBe(NOMI_M.length);
    expect(new Set(NOMI_F).size).toBe(NOMI_F.length);
    expect(new Set(COGNOMI).size).toBe(COGNOMI.length);
  });
});

describe('dataset stress — sicurezza nomi e stringhe', () => {
  const { backup } = generaDatasetStress(20261119, { atleti: 100, stagioni: 1, presenti: 48 });
  const atleti = backup.atleti as { nome: string; cognome: string }[];

  it('nessuna combinazione nome+cognome coincide con un detentore di record', () => {
    const collisioni: string[] = [];
    for (const a of atleti) {
      const chiave = normalizzaNomePersona(`${a.cognome} ${a.nome}`);
      if (NOMI_RECORD.has(chiave)) collisioni.push(`${a.cognome} ${a.nome}`);
    }
    expect(collisioni).toEqual([]);
  });

  it('nessun duplicato nome+cognome nella rosa', () => {
    const chiavi = atleti.map(a => normalizzaNomePersona(`${a.cognome} ${a.nome}`));
    expect(new Set(chiavi).size).toBe(chiavi.length);
  });

  it('nessuna stringa vietata nei dati (escluso meta)', () => {
    const trovate: string[] = [];
    contieneVietato(backup, '', trovate);
    expect(trovate).toEqual([]);
  });
});

describe('seed demo app — sicurezza nomi e stringhe', () => {
  it('seed atleti: nessuna collisione con i record e nessun duplicato', () => {
    // createSeedAtleti è privato: lo esercitiamo via applyDemoSeed su kv finto
    // usando l'ambiente di test (localStorage jsdom).
    const atleti = (FINPStorage as unknown as { createSeedAtleti: () => { nome: string; cognome: string }[] })
      .createSeedAtleti();
    const collisioni: string[] = [];
    const chiavi: string[] = [];
    for (const a of atleti) {
      const chiave = normalizzaNomePersona(`${a.cognome} ${a.nome}`);
      chiavi.push(chiave);
      if (NOMI_RECORD.has(chiave)) collisioni.push(`${a.cognome} ${a.nome}`);
    }
    expect(collisioni).toEqual([]);
    expect(new Set(chiavi).size).toBe(chiavi.length);
  });
});
