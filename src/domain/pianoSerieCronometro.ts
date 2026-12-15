import type { Atleta, Tempo, Stile, CustomWorkout, CodiceAllenamentoKey } from '../types';
import { ParserScheda } from './parserScheda';
import type { SerieInfo } from './cronometroVasca';
import { CalcoloRitmiRipartenze } from './calcoloRitmiRipartenze';
import { stimaPasso100m } from './composizioneCorsie';
import { formattaData } from './dateUtils';

/**
 * Ponte fra la seduta del giorno (scheda / codici focus) e la sessione
 * cronometro: esercizi target, ripartenze a 3 livelli e avanzamento blocchi.
 *
 * Gerarchia ripartenza (confermata da VascaSession):
 *   Atleta (VascaAthlete.ripartenzaAtleta)
 *   > Corsia (VascaLane.ripartenzaCorsia)
 *   > Generale (VascaSession.ripartenzaGenerale)
 */

export type StileSerie = 'SL' | 'DO' | 'RA' | 'FA' | 'MX';

export const STILE_SERIE_MAP: Record<StileSerie, Stile> = {
  SL: 'STILE_LIBERO',
  DO: 'DORSO',
  RA: 'RANA',
  FA: 'FARFALLA',
  MX: 'MISTI',
};

export const STILE_SERIE_KEYS: StileSerie[] = ['SL', 'DO', 'RA', 'FA', 'MX'];

const CODICI_SERIE = new Set<CodiceAllenamentoKey>(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'D']);

export interface EsercizioSerie {
  /** Id stabile (usato per il blocco corrente della sessione). */
  id: string;
  /** Nome leggibile, es. "8×100 B1 · SL". */
  nome: string;
  stileSerie: StileSerie;
  stile: Stile;
  distanzaMetri: number;
  codice?: CodiceAllenamentoKey;
  ripetizioni?: number;
  /** Ripartenza suggerita (secondi) se nota dalla scheda; null = calcolare. */
  ripartenzaSecondi?: number | null;
  fonte: 'scheda' | 'manuale';
}

function stileDaTesto(testo: string): StileSerie {
  const t = testo.toLowerCase();
  if (/\b(dorso|do)\b/.test(t)) return 'DO';
  if (/\b(rana|ra)\b/.test(t)) return 'RA';
  if (/\b(farfalla|fa)\b/.test(t)) return 'FA';
  if (/\b(misti|mx)\b/.test(t)) return 'MX';
  return 'SL';
}

/** Serie parsate da un testo scheda (ParserScheda) -> esercizi cronometro. */
export function serieDaTesto(testo: string): EsercizioSerie[] {
  return ParserScheda.parseSerie(testo)
    .filter(s => s.metriTotali > 0 && s.distanza > 0)
    .map((s, i) => {
      const stileSerie = stileDaTesto(s.descrizione || s.sezione || '');
      const codice = CODICI_SERIE.has(s.codice as CodiceAllenamentoKey)
        ? (s.codice as CodiceAllenamentoKey)
        : undefined;
      return {
        id: `es-${i}`,
        nome: `${s.ripetizioni}×${s.distanza}${codice ? ' ' + codice : ''} · ${stileSerie}`,
        stileSerie,
        stile: STILE_SERIE_MAP[stileSerie],
        distanzaMetri: s.distanza,
        codice,
        ripetizioni: s.ripetizioni,
        fonte: 'scheda' as const,
      };
    });
}

/** Esercizi della scheda del giorno (CustomWorkout con data odierna). */
export function eserciziDaCustomWorkouts(
  workouts: CustomWorkout[],
  oggiIso: string
): EsercizioSerie[] {
  const dataIt = formattaData(oggiIso);
  const w = workouts.find(x => x.data === dataIt || x.data === oggiIso);
  if (!w?.testo) return [];
  return serieDaTesto(w.testo);
}

/**
 * Passo 100m stimato (centesimi) dell'atleta PER QUESTO esercizio:
 * usa solo i tempi nello stesso stile; se l'esercizio ha una distanza
 * target preferisce i tempi a quella distanza, altrimenti normalizza
 * tutti i tempi dello stile a passo-100m.
 */
export function passoStimatoEsercizio(
  tempi: Tempo[],
  atletaId: number,
  es: Pick<EsercizioSerie, 'stile' | 'distanzaMetri'>
): number | null {
  const miei = tempi.filter(t => t.atletaId === atletaId && t.stile === es.stile && t.distanzaMetri > 0 && t.centesimi > 0);
  if (miei.length === 0) return null;
  const stessaDistanza = es.distanzaMetri > 0 ? miei.filter(t => t.distanzaMetri === es.distanzaMetri) : [];
  const pool = stessaDistanza.length > 0 ? stessaDistanza : miei;
  return Math.min(...pool.map(t => stimaPasso100m(t.centesimi, t.distanzaMetri)));
}

/**
 * Ripartenza automatica (secondi) per un atleta su questo esercizio,
 * da TabellaRitmiAtleta: base = miglior tempo 100m (stile esercizio,
 * poi qualsiasi stile); codice = es.codice ?? 'B1'.
 * null se l'atleta non ha nessun tempo registrato.
 */
export function ripartenzaAutomaticaEsercizio(
  tempi: Tempo[],
  atleta: Atleta,
  es: Pick<EsercizioSerie, 'stile' | 'codice'>,
  vascaMetri: 25 | 50 = 25
): number | null {
  const miei = tempi.filter(t => t.atletaId === atleta.id && t.centesimi > 0);
  if (miei.length === 0) return null;
  const stessoStile = miei.filter(t => t.stile === es.stile);
  const cento = (stessoStile.length ? stessoStile : miei).filter(t => t.distanzaMetri === 100);
  const base = (cento.length ? cento : (stessoStile.length ? stessoStile : miei))
    .reduce((b, t) => (t.centesimi < b.centesimi ? t : b));
  const tabella = CalcoloRitmiRipartenze.calcolaTabellaRitmi(
    atleta.id,
    stimaPasso100m(base.centesimi, base.distanzaMetri),
    es.stile,
    vascaMetri
  );
  const codice: CodiceAllenamentoKey = es.codice ?? 'B1';
  return tabella.ritmi[codice]?.ripartenzaSecondi ?? tabella.ritmi.B1?.ripartenzaSecondi ?? null;
}

/** Indice del blocco corrente dentro la lista esercizi (per nome/id). */
export function indiceBloccoCorrente(
  serie: SerieInfo | null | undefined,
  esercizi: EsercizioSerie[]
): number {
  if (!serie || esercizi.length === 0) return -1;
  const es = serie.esercizio as { id?: string; nome?: string } | undefined;
  if (es?.id) {
    const i = esercizi.findIndex(e => e.id === es.id);
    if (i >= 0) return i;
  }
  if (es?.nome) {
    const i = esercizi.findIndex(e => e.nome === es.nome || serie.nome?.includes(e.nome));
    if (i >= 0) return i;
  }
  // fallback: match per distanza+stile
  return esercizi.findIndex(
    e => e.distanzaMetri === serie.distanzaMetri && e.stile === serie.stile
  );
}

/** Prossimo esercizio della scheda (null se finiti o nessuna serie). */
export function prossimoEsercizio(
  serie: SerieInfo | null | undefined,
  esercizi: EsercizioSerie[]
): { esercizio: EsercizioSerie; indice: number } | null {
  if (esercizi.length === 0) return null;
  const idx = indiceBloccoCorrente(serie, esercizi);
  const next = idx + 1;
  if (next >= esercizi.length) return null;
  return { esercizio: esercizi[next], indice: next };
}

/** Quanti blocchi restano dopo quello corrente (per la UI "SERIE ▸ n/m"). */
export function blocchiRimasti(
  serie: SerieInfo | null | undefined,
  esercizi: EsercizioSerie[]
): { corrente: number; totale: number } | null {
  if (esercizi.length === 0) return null;
  const idx = indiceBloccoCorrente(serie, esercizi);
  return { corrente: Math.max(0, idx), totale: esercizi.length };
}
