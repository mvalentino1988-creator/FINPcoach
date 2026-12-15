import { afterEach, describe, expect, it, vi } from 'vitest';
import { Atleta, Tempo } from '../types';
import { RecordFINP, RecordService } from './recordService';
import {
  ordineAssegnazioneCorsie,
  passoMedioCorsia,
  profiloCorsiaAtleta,
  profiloEsercizioCorsia,
  suggerisciComposizioneCorsie,
  suggerisciDisposizioneOttimale,
  tipoPrevalenteCorsia,
} from './composizioneCorsie';

const atleta = (id: number, nome = `A${id}`): Atleta => ({
  id,
  nome,
  cognome: 'Test',
  stato: 'UFFICIALE',
  fattoreVolume: 1,
  note: '',
  volumeAuto: true,
});

const tempo = (atletaId: number, distanzaMetri: number, centesimi: number): Tempo => ({
  id: atletaId * 100 + distanzaMetri,
  atletaId,
  data: '2025-01-01',
  stile: 'STILE_LIBERO',
  distanzaMetri,
  centesimi,
  contesto: 'GARA',
  vascaMetri: 50,
  note: '',
});

describe('composizioneCorsie', () => {
  afterEach(() => vi.restoreAllMocks());
  it('stima il passo 100m e il tipo di lavoro dai tempi', () => {
    const p = profiloCorsiaAtleta(atleta(1), [tempo(1, 100, 9000), tempo(1, 200, 21000)]);
    expect(p.passo100mCentesimi).toBe(9000);
    expect(p.distanzaTipicaMetri).toBe(200);
    expect(p.tipoLavoro).toBe('F');
  });

  it('mette i più veloci nelle corsie centrali e mantiene passo simile per corsia', () => {
    const atleti = [atleta(1), atleta(2), atleta(3), atleta(4), atleta(5), atleta(6), atleta(7), atleta(8)];
    // Passo 100m crescente: 1 più veloce, 8 più lento.
    const tempi = atleti.map((a, i) => tempo(a.id, 100, 8000 + i * 500));
    const corsie = suggerisciComposizioneCorsie(atleti, tempi);

    expect(corsie).toHaveLength(4);
    const flat = corsie.flat().sort((a, b) => a - b);
    expect(flat).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

    const profili = new Map(atleti.map(a => [a.id, profiloCorsiaAtleta(a, tempi)]));
    const mediaC23 = [passoMedioCorsia(corsie[1], profili)!, passoMedioCorsia(corsie[2], profili)!];
    const mediaBordi = [passoMedioCorsia(corsie[0], profili)!, passoMedioCorsia(corsie[3], profili)!];
    expect(Math.min(...mediaC23)).toBeLessThan(Math.max(...mediaBordi));
  });

  it('gestisce atleti senza tempi riempiendo le corsie meno popolate', () => {
    const atleti = [atleta(1), atleta(2), atleta(3)];
    const corsie = suggerisciComposizioneCorsie(atleti, []);
    expect(corsie.flat().sort((a, b) => a - b)).toEqual([1, 2, 3]);
    expect(tipoPrevalenteCorsia(corsie[0], new Map())).toBe('N');
  });

  it('genera N corsie con ordine centro -> bordi', () => {
    expect(ordineAssegnazioneCorsie(1)).toEqual([0]);
    expect(ordineAssegnazioneCorsie(4)).toEqual([1, 2, 0, 3]);
    expect(ordineAssegnazioneCorsie(6)).toEqual([2, 3, 1, 4, 0, 5]);
    expect(ordineAssegnazioneCorsie(8)).toEqual([3, 4, 2, 5, 1, 6, 0, 7]);
  });

  it('suggerisce 6 corsie distribuite sui soli presenti', () => {
    const atleti = Array.from({ length: 12 }, (_, i) => atleta(i + 1));
    const corsie = suggerisciComposizioneCorsie(atleti, [], 6, [1, 2, 3, 4, 5, 6]);
    expect(corsie).toHaveLength(6);
    expect(corsie.flat().sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6]);
    // Le corsie più centrali (indici 2 e 3) ricevono i primi atleti.
    expect(corsie[2]).toContain(1);
    expect(corsie[3]).toContain(2);
  });

  it('con meno atleti che corsie lascia corsie vuote', () => {
    const atleti = [atleta(1), atleta(2)];
    const corsie = suggerisciComposizioneCorsie(atleti, [], 6);
    expect(corsie).toHaveLength(6);
    const popolate = corsie.filter(c => c.length > 0);
    expect(popolate).toHaveLength(2);
  });

  it('bilancia 3 corsie e 2 corsie con tutti i presenti', () => {
    const atleti = Array.from({ length: 9 }, (_, i) => atleta(i + 1));
    const tre = suggerisciComposizioneCorsie(atleti, [], 3, atleti.map(a => a.id));
    expect(tre).toHaveLength(3);
    expect(tre.flat().sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    // 9 atleti su 3 corsie -> 3 per corsia.
    expect(tre.every(c => c.length === 3)).toBe(true);

    const due = suggerisciComposizioneCorsie(atleti.slice(0, 4), [], 2);
    expect(due).toHaveLength(2);
    expect(due.flat().sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
    expect(Math.max(...due.map(c => c.length)) - Math.min(...due.map(c => c.length))).toBeLessThanOrEqual(1);
  });

  it('raggruppa sullo stile target e indica passo generale o assenza di tempi', () => {
    const atleti = [
      { ...atleta(1), classeS: 7 },
      { ...atleta(2), classeSB: 6 },
      { ...atleta(3), classeSM: 5 },
      atleta(4),
    ];
    const tempi = [
      tempo(1, 100, 7000),
      { ...tempo(2, 100, 9000), stile: 'RANA' as const },
      { ...tempo(3, 100, 11000), stile: 'MISTI' as const },
    ];
    const focus = { stile: 'RANA' as const, distanzaMetri: 100 };
    const profili = atleti.map(a => profiloEsercizioCorsia(a, tempi, focus));
    expect(profili.map(p => p.classeFINP)).toEqual([null, 'SB6', null, null]);
    expect(profili.map(p => p.fontePasso)).toEqual(['generale', 'specifico', 'generale', 'senza_tempi']);

    const corsie = suggerisciDisposizioneOttimale(atleti, tempi, 2, undefined, focus, 2);
    expect(corsie.flat().sort()).toEqual([1, 2, 3, 4]);
    expect(corsie).toHaveLength(2);
  });

  it('ordina i nuotatori per passo target prima di riempire le corsie', () => {
    const atleti = [atleta(1), atleta(2), atleta(3), atleta(4)];
    const tempi = [
      { ...tempo(1, 100, 9000), stile: 'RANA' as const },
      { ...tempo(2, 100, 6000), stile: 'RANA' as const },
      { ...tempo(3, 100, 8000), stile: 'RANA' as const },
      { ...tempo(4, 100, 7000), stile: 'RANA' as const },
    ];
    const corsie = suggerisciDisposizioneOttimale(
      atleti,
      tempi,
      2,
      undefined,
      { stile: 'RANA', distanzaMetri: 100 },
      2
    );
    expect(corsie.flat().sort()).toEqual([1, 2, 3, 4]);
    const corsiaVeloce = corsie.find(c => c.includes(2));
    expect(corsiaVeloce).toContain(4);
  });

  it('usa la classe S, SB o SM per stimare il passo quando mancano tempi', () => {
    const records: RecordFINP[] = [
      { v: 50, g: 'M', ev: '100 Stile Libero', cl: 'S7', t: 'ITA', cat: 'Assoluto', tm: '01:10.00', d: null, y: null, n: null, l: null, dt: null, m: null },
      { v: 50, g: 'M', ev: '100 Rana', cl: 'SB6', t: 'ITA', cat: 'Assoluto', tm: '01:20.00', d: null, y: null, n: null, l: null, dt: null, m: null },
      { v: 50, g: 'M', ev: '100 Misti', cl: 'SM5', t: 'ITA', cat: 'Assoluto', tm: '01:30.00', d: null, y: null, n: null, l: null, dt: null, m: null },
    ];
    vi.spyOn(RecordService, 'tutti').mockReturnValue(records);
    const atleti = [
      { ...atleta(1), classeS: 7 },
      { ...atleta(2), classeSB: 6 },
      { ...atleta(3), classeSM: 5 },
    ];
    const stili = ['STILE_LIBERO', 'RANA', 'MISTI'] as const;
    const profili = atleti.map((a, i) => profiloEsercizioCorsia(a, [], {
      stile: stili[i],
      distanzaMetri: 100,
      vascaMetri: 50,
    }));
    expect(profili.map(p => p.fontePasso)).toEqual(['classe', 'classe', 'classe']);
    expect(profili.map(p => p.classeFINP)).toEqual(['S7', 'SB6', 'SM5']);
    expect(profili.every(p => p.passo100mCentesimi != null)).toBe(true);
  });
});
