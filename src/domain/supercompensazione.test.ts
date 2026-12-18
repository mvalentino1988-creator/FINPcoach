/**
 * Curva di SUPERCOMPENSAZIONE individuale.
 *
 * Verifica il modello fisiologico Fatica -> Recupero -> Supercompensazione ->
 * Involuzione calcolato per singolo atleta dal carico oggettivo delle sedute.
 */
import { describe, it, expect } from 'vitest';
import {
  CURVA_FUTURO_GIORNI,
  CURVA_PASSATO_GIORNI,
  SOGLIA_DETRAINING_GIORNI,
  TAU_FATICA,
  TAU_FORMA,
  calcolaSupercompensazione,
  finestraRecuperoGiorni,
  tauFaticaPer,
} from './supercompensazione';
import { Atleta, CondizioneMedica, LogSeduta } from '../types';

const OGGI = '2025-02-01';

const mkAtleta = (partial: Partial<Atleta> = {}): Atleta => ({
  id: 1,
  nome: 'Test',
  cognome: 'Atleta',
  stato: 'UFFICIALE',
  fattoreVolume: 1.0,
  note: '',
  volumeAuto: true,
  ...partial,
});

const mkLog = (data: string, metriEffettivi = 2400, id = 1): LogSeduta => ({
  id,
  atletaId: 1,
  data,
  presente: true,
  durataMin: 60,
  metriEffettivi,
  note: '',
});

const mkCondizione = (descrizione: string): CondizioneMedica => ({
  id: 1,
  atletaId: 1,
  descrizione,
  limitazioni: '',
  attiva: true,
});

describe('supercompensazione · costanti di decadimento e recupero individuale', () => {
  it('la forma decade piu lentamente della fatica', () => {
    expect(TAU_FORMA).toBeGreaterThan(TAU_FATICA);
  });

  it('atleta senza limitazioni: tau di base e finestra = tau*ln2', () => {
    expect(tauFaticaPer(mkAtleta())).toBe(TAU_FATICA);
    expect(finestraRecuperoGiorni(mkAtleta())).toBe(Math.round(TAU_FATICA * Math.LN2));
  });

  it('classe paralimpica bassa allunga il recupero', () => {
    expect(tauFaticaPer(mkAtleta({ classeS: 3 }))).toBeCloseTo(TAU_FATICA * 1.25, 5);
    expect(finestraRecuperoGiorni(mkAtleta({ classeS: 3 }))).toBeGreaterThan(finestraRecuperoGiorni(mkAtleta()));
  });

  it('condizione neurologica allunga il recupero', () => {
    expect(tauFaticaPer(mkAtleta(), [mkCondizione('Spasticita')])).toBeCloseTo(TAU_FATICA * 1.3, 5);
  });
});

describe('supercompensazione · fasi dello stato individuale', () => {
  it('nessuna seduta -> detraining e freschezza neutra', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [], oggi: OGGI });
    expect(r.fase).toBe('DETRAINING');
    expect(r.giorniDallUltimaSeduta).toBeNull();
    expect(r.freschezza).toBe(50);
  });

  it('seduta oggi -> affaticamento acuto (freschezza bassa)', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog(OGGI)], oggi: OGGI });
    expect(r.fase).toBe('AFFATICAMENTO_ACUTO');
    expect(r.freschezza).toBeLessThan(45);
    expect(r.giorniDallUltimaSeduta).toBe(0);
  });

  it('10 giorni dopo lo stimolo -> recupero in corso', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog('2025-01-22')], oggi: OGGI });
    expect(r.fase).toBe('RECUPERO_IN_CORSO');
    expect(r.freschezza).toBeGreaterThanOrEqual(45);
    expect(r.freschezza).toBeLessThan(62);
  });

  it('20 giorni dopo lo stimolo -> finestra di supercompensazione', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog('2025-01-12')], oggi: OGGI });
    expect(r.fase).toBe('SUPERCOMPENSAZIONE');
    expect(r.freschezza).toBeGreaterThanOrEqual(62);
    expect(r.suggerimento).toMatch(/qualit/i);
  });

  it('oltre la soglia di detraining -> involuzione', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog('2025-01-02')], oggi: OGGI });
    expect(r.giorniDallUltimaSeduta).toBeGreaterThan(SOGLIA_DETRAINING_GIORNI);
    expect(r.fase).toBe('DETRAINING');
    expect(r.suggerimento).toMatch(/A1/i);
  });

  it('le sedute non presenti non generano carico', () => {
    const assente = { ...mkLog(OGGI), presente: false };
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [assente], oggi: OGGI });
    expect(r.fase).toBe('DETRAINING');
    expect(r.caricoUltimi7).toBe(0);
  });
});

describe('supercompensazione · curva e carico recente', () => {
  it('genera la curva passato+futuro attorno a oggi', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog(OGGI)], oggi: OGGI, curva: true });
    expect(r.curva).toHaveLength(CURVA_PASSATO_GIORNI + CURVA_FUTURO_GIORNI + 1);
    const oggiPunto = r.curva.find(p => p.offsetGiorni === 0);
    expect(oggiPunto?.data).toBe(OGGI);
  });

  it('senza flag curva l\'array resta vuoto', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog(OGGI)], oggi: OGGI, curva: false });
    expect(r.curva).toHaveLength(0);
  });

  it('il carico degli ultimi 7 giorni e coerente con la finestra', () => {
    const dentro = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog('2025-01-28')], oggi: OGGI });
    expect(dentro.caricoUltimi7).toBeGreaterThan(0);

    const fuori = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog('2025-01-01')], oggi: OGGI });
    expect(fuori.caricoUltimi7).toBe(0);
  });

  it('la finestra di recupero e coerente con la fase suggerita', () => {
    const r = calcolaSupercompensazione({ atleta: mkAtleta(), log: [mkLog(OGGI)], oggi: OGGI });
    expect(r.finestraRecuperoGiorni).toBeGreaterThan(0);
    expect(r.dettaglio).toMatch(/finestra di recupero/i);
  });
});
