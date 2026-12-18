/**
 * Motore del carico OGGETTIVO (no RPE) e catena ACWR oggettiva.
 *
 * Verifica che il carico di allenamento derivi solo da grandezze misurabili
 * (metri reali, densita' vs velocita' di riferimento, zona energetica, profilo
 * atleta) e MAI dalla percezione soggettiva (RPE).
 */
import { describe, it, expect } from 'vitest';
import {
  CARICO_UA_LABEL,
  coefficienteIntensita,
  caricoPeriodo,
  caricoSessione,
  fattoreAdattamento,
  parametriCarico,
  passo100mNormalizzato,
  passoRiferimento,
  rapportoDensita,
  velocitaRiferimento,
  zonaDaRapporto,
  zonaSessione,
} from './caricoOggettivo';
import { Riepilogo } from './riepilogo';
import { CalcoloScienzaNuoto } from './calcoloCSS';
import { Assenza, Atleta, CondizioneMedica, LogSeduta, Tempo } from '../types';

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

const mkTempo = (partial: Partial<Tempo> = {}): Tempo => ({
  id: 1,
  atletaId: 1,
  data: '2025-01-10',
  stile: 'STILE_LIBERO',
  distanzaMetri: 100,
  centesimi: 6000,
  contesto: 'TEST',
  vascaMetri: 25,
  note: '',
  ...partial,
});

const mkLog = (partial: Partial<LogSeduta> = {}): LogSeduta => ({
  id: 1,
  atletaId: 1,
  data: '2025-01-10',
  presente: true,
  durataMin: 60,
  metriEffettivi: 1200,
  note: '',
  ...partial,
});

const mkCondizione = (descrizione: string, id = 1): CondizioneMedica => ({
  id,
  atletaId: 1,
  descrizione,
  limitazioni: '',
  attiva: true,
});

const mkAssenza = (dal: string, al: string, id = 1): Assenza => ({
  id,
  atletaId: 1,
  dal,
  al,
  motivo: 'test',
});

describe('caricoOggettivo · zona energetica da rapporto densita/riferimento', () => {
  it('classifica ogni soglia nella zona corretta', () => {
    expect(zonaDaRapporto(0.10).codice).toBe('A1');
    expect(zonaDaRapporto(0.25).codice).toBe('A2');
    expect(zonaDaRapporto(0.40).codice).toBe('B1');
    expect(zonaDaRapporto(0.50).codice).toBe('B2');
    expect(zonaDaRapporto(0.65).codice).toBe('C1');
    expect(zonaDaRapporto(0.90).codice).toBe('D');
  });

  it('il coefficiente energetico cresce con la zona', () => {
    expect(zonaDaRapporto(0.10).coef).toBeLessThan(zonaDaRapporto(0.90).coef);
  });
});

describe('caricoOggettivo · passo 100m normalizzato', () => {
  it('un 100m in vasca 25m lascia il passo invariato', () => {
    expect(passo100mNormalizzato(mkTempo({ distanzaMetri: 100, vascaMetri: 25, centesimi: 6000 }))).toBe(6000);
  });

  it('la vasca 50m corregge il passo verso il basso', () => {
    const v25 = passo100mNormalizzato(mkTempo({ distanzaMetri: 100, vascaMetri: 25, centesimi: 6000 }));
    const v50 = passo100mNormalizzato(mkTempo({ distanzaMetri: 100, vascaMetri: 50, centesimi: 6000 }));
    expect(v50).toBeLessThan(v25);
  });

  it('normalizza una distanza lunga su base 100m', () => {
    // 200m in 2:20 -> passo 100m equivalente piu' lento del semplice raddoppio.
    const passo = passo100mNormalizzato(mkTempo({ distanzaMetri: 200, vascaMetri: 25, centesimi: 14000 }));
    expect(passo).toBeGreaterThan(6000);
    expect(passo).toBeLessThan(7000);
  });
});

describe('caricoOggettivo · passo e velocita di riferimento', () => {
  it('usa la CSS quando sono presenti 400m e 100m stile libero', () => {
    const tempi = [
      mkTempo({ id: 1, distanzaMetri: 400, centesimi: 30000 }),
      mkTempo({ id: 2, distanzaMetri: 100, centesimi: 6000 }),
    ];
    // CSS(5:00, 1:00) -> 1.25 m/s -> passo 100m = 80" = 8000 centesimi.
    expect(passoRiferimento(mkAtleta(), tempi)).toBe(8000);
  });

  it('ripiega sul personale 100m se manca il 400m', () => {
    const tempi = [mkTempo({ distanzaMetri: 100, centesimi: 6500 })];
    expect(passoRiferimento(mkAtleta(), tempi)).toBe(6500);
  });

  it('usa il passo di default senza tempi', () => {
    expect(passoRiferimento(mkAtleta(), [])).toBe(6000);
    expect(velocitaRiferimento(mkAtleta(), [])).toBe(100);
  });

  it('converte il passo in velocita m/min', () => {
    expect(velocitaRiferimento(mkAtleta(), [
      mkTempo({ id: 1, distanzaMetri: 400, centesimi: 30000 }),
      mkTempo({ id: 2, distanzaMetri: 100, centesimi: 6000 }),
    ])).toBeCloseTo(75, 5);
  });
});

describe('caricoOggettivo · densita e coefficiente di intensita', () => {
  it('calcola il rapporto densita/riferimento (0 su dati nulli)', () => {
    expect(rapportoDensita(3000, 60, 75)).toBeCloseTo(0.6667, 3);
    expect(rapportoDensita(0, 60, 75)).toBe(0);
    expect(rapportoDensita(3000, 0, 75)).toBe(0);
    expect(rapportoDensita(3000, 60, 0)).toBe(0);
  });

  it('mappa densita e riferimento in zona energetica (vel 75 m/min)', () => {
    expect(zonaSessione(800, 60, 75).codice).toBe('A1');
    expect(zonaSessione(1200, 60, 75).codice).toBe('A2');
    expect(zonaSessione(2000, 60, 75).codice).toBe('B1');
    expect(zonaSessione(2400, 60, 75).codice).toBe('B2');
    expect(zonaSessione(3000, 60, 75).codice).toBe('C1');
    expect(zonaSessione(4500, 60, 75).codice).toBe('D');
  });

  it('il coefficiente di intensita segue la zona', () => {
    expect(coefficienteIntensita(1200, 60, 75)).toBe(1.0);
    expect(coefficienteIntensita(2000, 60, 75)).toBe(1.35);
  });
});

describe('caricoOggettivo · carico per seduta e per periodo', () => {
  it('NON usa RPE: il carico dipende solo da metri e densita', () => {
    const log = mkLog({ metriEffettivi: 1200, durataMin: 60 });
    expect('rpe' in log).toBe(false);
    expect(caricoSessione(log, 75)).toBe(1200); // coef A2 = 1.0
  });

  it('una seduta piu intensa pesa di piu a pari volume', () => {
    const facile = caricoSessione(mkLog({ metriEffettivi: 1200, durataMin: 60 }), 75);
    const intenso = caricoSessione(mkLog({ metriEffettivi: 2000, durataMin: 60 }), 75);
    expect(intenso).toBeGreaterThan(facile);
  });

  it('seduta non presente o senza metri vale 0', () => {
    expect(caricoSessione(mkLog({ presente: false }), 75)).toBe(0);
    expect(caricoSessione(mkLog({ metriEffettivi: 0 }), 75)).toBe(0);
    expect(caricoSessione(mkLog({ durataMin: 0 }), 75)).toBe(0);
  });

  it('somma le sedute del periodo applicando il fattore atleta', () => {
    const sedute = [
      mkLog({ id: 1, metriEffettivi: 1200, durataMin: 60 }),
      mkLog({ id: 2, metriEffettivi: 1200, durataMin: 60 }),
    ];
    const p = parametriCarico(mkAtleta(), [], []);
    expect(caricoPeriodo(sedute, p)).toBe(2400);
  });

  it('l\'etichetta dell\'unita di carico e UA', () => {
    expect(CARICO_UA_LABEL).toBe('UA');
  });
});

describe('caricoOggettivo · fattore di adattamento individuale', () => {
  it('atleta senza limitazioni: fattore neutro 1.0', () => {
    expect(fattoreAdattamento(mkAtleta(), [], [], '2025-02-01')).toBe(1.0);
  });

  it('condizione neurologica/neuromuscolare maggiora il fattore (+0.10)', () => {
    expect(fattoreAdattamento(mkAtleta(), [mkCondizione('Spasticita agli arti inferiori')], [], '2025-02-01')).toBe(1.1);
  });

  it('condizione cardiorespiratoria maggiora il fattore (+0.05)', () => {
    expect(fattoreAdattamento(mkAtleta(), [mkCondizione('Asma bronchiale')], [], '2025-02-01')).toBe(1.05);
  });

  it('problema di spalla maggiora il fattore (+0.03)', () => {
    expect(fattoreAdattamento(mkAtleta(), [mkCondizione('Cuffia dei rotatori')], [], '2025-02-01')).toBe(1.03);
  });

  it('condizione non attiva non incide', () => {
    const c = { ...mkCondizione('Spasticita'), attiva: false };
    expect(fattoreAdattamento(mkAtleta(), [c], [], '2025-02-01')).toBe(1.0);
  });

  it('classe paralimpica bassa (<=3) maggiora il fattore (+0.08)', () => {
    expect(fattoreAdattamento(mkAtleta({ classeS: 3 }), [], [], '2025-02-01')).toBe(1.08);
  });

  it('classe intermedia (<=6) maggiora il fattore (+0.04)', () => {
    expect(fattoreAdattamento(mkAtleta({ classeS: 6 }), [], [], '2025-02-01')).toBe(1.04);
  });

  it('classe alta (>=8) non maggiora il fattore', () => {
    expect(fattoreAdattamento(mkAtleta({ classeS: 8 }), [], [], '2025-02-01')).toBe(1.0);
  });

  it('rientro post-assenza prolungata maggiora il fattore (+0.15)', () => {
    const assenze = [mkAssenza('2025-01-01', '2025-01-20')]; // 20 gg, rientro 5 gg fa
    expect(fattoreAdattamento(mkAtleta(), [], assenze, '2025-01-25')).toBe(1.15);
  });

  it('assenza breve non attiva il fattore di rientro', () => {
    const assenze = [mkAssenza('2025-01-01', '2025-01-05')]; // 5 gg
    expect(fattoreAdattamento(mkAtleta(), [], assenze, '2025-01-06')).toBe(1.0);
  });
});

describe('caricoOggettivo · ACWR oggettivo (no RPE)', () => {
  const settimane = [
    // settimana corrente (lun 2025-01-06): 2 sedute
    '2025-01-07', '2025-01-08',
    // 4 settimane precedenti: 1 seduta ciascuna
    '2024-12-31', '2024-12-24', '2024-12-17', '2024-12-10',
  ];

  const log: LogSeduta[] = settimane.map((data, i) =>
    mkLog({ id: i + 1, data, metriEffettivi: 2000, durataMin: 60 })
  );

  it('nessun campo rpe nei registri (motore 100% oggettivo)', () => {
    expect(log.every(l => !('rpe' in l))).toBe(true);
  });

  it('il riepilogo produce un carico oggettivo in UA per settimana', () => {
    const riep = Riepilogo.perAtleta(mkAtleta(), log, [], [], 8, {});
    const corrente = riep.find(s => s.lunedi === '2025-01-06');
    expect(corrente).toBeTruthy();
    expect(corrente!.caricoUA).toBeGreaterThan(0);
    // 2000m in 60' con vel. di riferimento 100 m/min -> zona B1 (coef 1.35) -> 2700 UA/seduta.
    expect(corrente!.caricoUA).toBe(5400);
  });

  it('ACWR acuto/cronico deriva dai carichi oggettivi (settimana corrente doppia -> elevato)', () => {
    const riep = Riepilogo.perAtleta(mkAtleta(), log, [], [], 8, {});
    const r = CalcoloScienzaNuoto.calcolaACWR(
      riep[0].caricoUA,
      riep.slice(1).map(s => s.caricoUA)
    );
    // acuto 5400 vs cronico medio 2700 -> rapporto 2.0.
    expect(r.acwrRapporto).toBeCloseTo(2.0, 2);
    expect(r.livelloRischio).toBe('elevato');
  });
});
