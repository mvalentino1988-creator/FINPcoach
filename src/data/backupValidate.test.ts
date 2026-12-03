import { describe, expect, it } from 'vitest';
import { validaBackup, BACKUP_VERSIONE } from './backupValidate';

const base = {
  version: BACKUP_VERSIONE,
  timestamp: '2025-06-01T00:00:00Z',
  atleti: [
    { id: 1, nome: 'A', cognome: 'B', stato: 'UFFICIALE', fattoreVolume: 1, note: '', volumeAuto: true },
    { id: 2, nome: 'C', cognome: 'D', stato: 'UFFICIALE', fattoreVolume: 1, note: '', volumeAuto: true },
  ],
  condizioni: [],
  assenze: [],
  tempi: [{ id: 1, atletaId: 1, data: '2025-06-01', stile: 'STILE_LIBERO', distanzaMetri: 100, centesimi: 6000, contesto: 'GARA', vascaMetri: 50, note: '' }],
  logSedute: [{ id: 1, atletaId: 2, data: '2025-06-01', presente: true, durataMin: 60, metriEffettivi: 2000, note: '' }],
  stagione: { id: 1, nome: 'S', inizio: '2025-01-01', fine: '2025-12-31', vascaMetri: 50 },
  mode: 'demo',
};

describe('validaBackup', () => {
  it('accetta un backup valido', () => {
    const r = validaBackup(JSON.stringify(base));
    expect(r.ok).toBe(true);
    expect(r.errors).toHaveLength(0);
    expect(r.data).not.toBeNull();
  });

  it('accetta ancora la versione 1.0', () => {
    const r = validaBackup(JSON.stringify({ ...base, version: '1.0' }));
    expect(r.ok).toBe(true);
  });

  it('rifiuta JSON non valido e oggetti non-oggetto', () => {
    expect(validaBackup('non-json').ok).toBe(false);
    expect(validaBackup('[1,2]').ok).toBe(false);
    expect(validaBackup('{}').ok).toBe(false);
  });

  it('rifiuta versioni future con messaggio chiaro', () => {
    const r = validaBackup(JSON.stringify({ ...base, version: '9.9' }));
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toMatch(/più recente/i);
  });

  it('segnala errori tipizzati: id duplicati, campi mancanti, range', () => {
    const r = validaBackup(JSON.stringify({
      ...base,
      atleti: [
        { id: 1, nome: 'A' }, // manca cognome
        { id: 1, nome: 'B', cognome: 'C' }, // id duplicato
        { id: 2, nome: 'D', cognome: 'E', classeS: 20 }, // classeS fuori range
      ],
      tempi: [{ id: 1, atletaId: 1, data: 'non-una-data', distanzaMetri: -5, centesimi: 0 }],
    }));
    expect(r.ok).toBe(false);
    const msg = r.errors.join(' | ');
    expect(msg).toMatch(/cognome mancante/);
    expect(msg).toMatch(/id duplicato/);
    expect(msg).toMatch(/classeS fuori range/);
    expect(msg).toMatch(/data non valida/);
    expect(msg).toMatch(/distanzaMetri non valida/);
    expect(msg).toMatch(/centesimi non valido/);
  });

  it('riferimenti orfani -> warning, non errore', () => {
    const r = validaBackup(JSON.stringify({
      ...base,
      tempi: [{ id: 1, atletaId: 999, data: '2025-06-01', distanzaMetri: 100, centesimi: 6000 }],
    }));
    expect(r.ok).toBe(true);
    expect(r.warnings.some(w => w.includes('999'))).toBe(true);
  });

  it('iaConfig presente in vecchi backup non genera errori (e non viene importato)', () => {
    const r = validaBackup(JSON.stringify({ ...base, iaConfig: { apiKey: 'segreta' } }));
    expect(r.ok).toBe(true);
  });

  it('stress: sezioni con tipo sbagliato e numeri non finiti', () => {
    // 1e400 in JSON parsea a Infinity ( fuori da Number.isFinite )
    const r = validaBackup(
      '{"version":"1.1","atleti":"non-un-array","tempi":[{"id":1,"atletaId":1,"data":"2025-06-01","distanzaMetri":1e400,"centesimi":-5}]}'
    );
    expect(r.ok).toBe(false);
    expect(r.errors.join(' ')).toMatch(/atleti: atteso un array/);
    expect(r.errors.join(' ')).toMatch(/distanzaMetri non valida/);
    expect(r.errors.join(' ')).toMatch(/centesimi non valido/);
  });

  it('stress: id non positivi o non interi rifiutati', () => {
    const r = validaBackup(JSON.stringify({
      version: BACKUP_VERSIONE,
      atleti: [
        { id: -3, nome: 'A', cognome: 'B' },
        { id: 0, nome: 'C', cognome: 'D' },
        { id: 1.5, nome: 'E', cognome: 'F' },
      ],
    }));
    expect(r.ok).toBe(false);
    expect(r.errors.filter(e => e.includes('id non valido')).length).toBe(3);
  });

  it('stress: date malformate e HTML nei campi', () => {
    // isDateStr verifica solo il prefisso ISO: '2026-02-30' e' accettata come
    // stringa (i consumatori la trattano come data generica). HTML e' ignorato
    // dalla validazione: l'escaping avviene in stampa/CSV/render.
    const r = validaBackup(JSON.stringify({
      ...base,
      atleti: [{ id: 1, nome: '<img src=x onerror=alert(1)>', cognome: 'B', note: '"><script>x</script>' }],
      assenze: [{ id: 1, atletaId: 1, dal: '2026-02-30', al: '2026-13-40' }],
    }));
    expect(r.ok).toBe(true);
  });
});
