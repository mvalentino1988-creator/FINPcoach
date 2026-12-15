import { describe, expect, it } from 'vitest';
import { Atleta, Tempo } from '../types';
import { createAthlete, createLane, createSession, effectiveRipartenza, stopGenerale, viaGenerale } from './cronometroVasca';
import {
  blocchiRimasti,
  prossimoEsercizio,
  ripartenzaAutomaticaEsercizio,
  serieDaTesto,
} from './pianoSerieCronometro';

const atleta = (id: number): Atleta => ({
  id,
  nome: `N${id}`,
  cognome: `C${id}`,
  stato: 'UFFICIALE',
  fattoreVolume: 1,
  note: '',
  volumeAuto: true,
});

const tempo = (id: number, stile: Tempo['stile'], distanzaMetri: number, centesimi: number): Tempo => ({
  id,
  atletaId: 1,
  data: '2026-12-14',
  stile,
  distanzaMetri,
  centesimi,
  contesto: 'GARA',
  vascaMetri: 25,
  note: '',
});

describe('pianoSerieCronometro', () => {
  it('avvia il cronometro libero senza esercizio né atleti assegnati', () => {
    const session = createSession();
    viaGenerale(session, 1000);
    expect(session.stato).toBe('in_corso');
    expect(session.t0).toBe(1000);
    stopGenerale(session);
    expect(session.stato).toBe('ferma');
  });

  it('risolve la ripartenza secondo la gerarchia atleta, corsia, generale', () => {
    const session = createSession(90);
    const lane = createLane(1);
    const swimmer = createAthlete(1, 'Cognome');
    session.lanes = [lane];
    lane.ripartenzaCorsia = 80;
    expect(effectiveRipartenza(session, lane, swimmer)).toBe(80);
    swimmer.ripartenzaAtleta = 70;
    expect(effectiveRipartenza(session, lane, swimmer)).toBe(70);
    swimmer.ripartenzaAtleta = null;
    lane.ripartenzaCorsia = null;
    expect(effectiveRipartenza(session, lane, swimmer)).toBe(90);
  });

  it('calcola ripartenze con la tabella ritmi e interpreta le serie scheda', () => {
    const swimmer = atleta(1);
    const tempi = [tempo(1, 'STILE_LIBERO', 100, 7000)];
    const esercizio = serieDaTesto('8x100 SL B1');
    expect(ripartenzaAutomaticaEsercizio(tempi, swimmer, { stile: 'STILE_LIBERO', codice: 'B1' }, 25))
      .toBeGreaterThan(0);
    expect(esercizio.length).toBeGreaterThan(0);
  });

  it('avanza al blocco successivo della seduta mantenendo le serie ordinate', () => {
    const esercizi = serieDaTesto('8x100 SL B1\n4x50 DO A2');
    expect(esercizi.length).toBeGreaterThanOrEqual(2);
    const corrente = {
      id: 'serie-1',
      nome: esercizi[0].nome,
      targetLaps: 8,
      distanzaMetri: esercizi[0].distanzaMetri,
      stile: esercizi[0].stile,
    };
    expect(prossimoEsercizio(corrente, esercizi)?.esercizio).toEqual(esercizi[1]);
    expect(blocchiRimasti(corrente, esercizi)?.totale).toBe(esercizi.length);
  });
});
