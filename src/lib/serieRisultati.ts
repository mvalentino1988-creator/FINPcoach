import { VascaSession, buildSummary, formatMs } from '../domain/cronometroVasca';
import { kvGet, kvSet } from '../data/kvStore';
import { csvCell } from './cn';

/**
 * Dati normalizzati di una serie di ripetizioni (sessione live o storico).
 * Indipendente dalla forma della sessione: la schermata Risultati lavora solo su questo.
 */
export interface SerieAtletaResult {
  atletaId: number | null;
  cognome: string;
  laneNumero: number;
  /** Posizione nell'ordine di partenza (indice in buildSummary); opzionale per storico vecchio. */
  ordine?: number;
  /** Durate dei giri in ms, nell'ordine. */
  laps: number[];
  best: number | null;
  media: number | null;
  completato: boolean;
}

export interface SerieResultData {
  id: string;
  nome: string;
  iso: string;
  vascaMetri: number;
  targetLaps: number | null;
  distanzaMetri: number;
  stile: string;
  salvata?: boolean;
  atleti: SerieAtletaResult[];
}

export function daSessione(s: VascaSession, vascaMetri: number, iso = new Date().toISOString().slice(0, 10)): SerieResultData {
  const target = s.serie?.targetLaps ?? null;
  const atleti: SerieAtletaResult[] = buildSummary(s, Date.now()).map((item, idx) => {
    const laps = item.laps.map(l => l.dur);
    const validi = laps.filter(d => d > 0);
    const best = validi.length ? Math.min(...validi) : null;
    const media = validi.length ? validi.reduce((a, b) => a + b, 0) / validi.length : null;
    return {
      atletaId: item.athlete.atletaId,
      cognome: item.athlete.cognome,
      laneNumero: item.laneNumero,
      ordine: idx,
      laps,
      best,
      media,
      completato: target != null ? (item.athlete.fermo || laps.length >= target) : item.athlete.fermo,
    };
  });
  return {
    id: s.serie?.id ?? s.id,
    nome: s.serie?.nome ?? 'Sessione vasca',
    iso,
    vascaMetri,
    targetLaps: target,
    distanzaMetri: s.serie?.distanzaMetri ?? vascaMetri,
    stile: s.serie?.stile ?? 'STILE_LIBERO',
    salvata: s.serie?.salvata === true,
    atleti,
  };
}

// ---------------------------------------------------------------------------
// Storico serie (localStorage)
// ---------------------------------------------------------------------------

const STORICO_KEY = 'finp_serie_storico_v1';
const STORICO_MAX = 50;

export interface SerieStoricoEntry extends SerieResultData {
  salvata: boolean;
}

export function leggiSerieStorico(): SerieStoricoEntry[] {
  try {
    const raw = kvGet(STORICO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SerieStoricoEntry[]) : [];
  } catch {
    return [];
  }
}

export function salvaSerieStorico(entry: SerieStoricoEntry): void {
  try {
    const lista = leggiSerieStorico().filter(e => e.id !== entry.id);
    lista.unshift(entry);
    kvSet(STORICO_KEY, JSON.stringify(lista.slice(0, STORICO_MAX)));
  } catch {
    /* quota */
  }
}

export function serieGiaInStorico(id: string): boolean {
  return leggiSerieStorico().some(e => e.id === id);
}

// ---------------------------------------------------------------------------
// Formattazione e testo condivisibile
// ---------------------------------------------------------------------------

export const formattaMsPub = formatMs;

export function testoSeriePerCorsia(data: SerieResultData, corsia?: number): string {
  const righe = data.atleti
    .filter(a => corsia == null || a.laneNumero === corsia)
    .sort((a, b) => a.laneNumero - b.laneNumero || (a.cognome).localeCompare(b.cognome, 'it'));
  const out: string[] = [`${data.nome} · ${data.iso} · vasca ${data.vascaMetri}m`];
  let curLane = -1;
  for (const a of righe) {
    if (a.laneNumero !== curLane) {
      curLane = a.laneNumero;
      out.push(`Corsia ${curLane}`);
    }
    const reps = a.laps.map(d => formatMs(d)).join(' ');
    out.push(`${a.cognome} — ${reps}${a.best != null ? ` · migliore ${formatMs(a.best)}` : ''}`);
  }
  return out.join('\n');
}

export function csvSerie(data: SerieResultData): string {
  const header = ['cognome', 'corsia', ...Array.from({ length: Math.max(1, ...data.atleti.map(a => a.laps.length)) }, (_, i) => `r${i + 1}`), 'best', 'media'];
  const righe = data.atleti.map(a => [
    csvCell(a.cognome),
    String(a.laneNumero),
    ...a.laps.map(d => (d / 1000).toFixed(2)),
    a.best != null ? (a.best / 1000).toFixed(2) : '',
    a.media != null ? (a.media / 1000).toFixed(2) : '',
  ].join(','));
  return [header.join(','), ...righe].join('\n');
}
