import React, { useState } from 'react';
import { History, X } from 'lucide-react';
import { VascaSession, RIPARTENZA_PRESETS, INTERVALLO_PRESETS } from '../domain/cronometroVasca';
import { formatRipartenza } from '../domain/cronometroVasca';
import { Atleta, CodiceAllenamentoKey, Stile, Tempo } from '../types';
import { EsercizioSerie, STILE_SERIE_KEYS, STILE_SERIE_MAP, ripartenzaAutomaticaEsercizio } from '../domain/pianoSerieCronometro';

export interface SerieConfig {
  nome: string;
  targetLaps: number | null;
  distanzaMetri: number;
  stile: string;
  ripartenzaGenerale: number;
  intervalloPartenza: number | null;
  /** 'tutti' sovrascrive ripartenze corsia/atleta; 'non_personalizzati' le preserva. */
  scope: 'tutti' | 'non_personalizzati';
  ripartenzeAtleta?: Record<number, number>;
  nuovoBlocco?: boolean;
}

interface Props {
  session: VascaSession;
  onApply: (cfg: SerieConfig) => void;
  onClose: () => void;
  onApriStorico: () => void;
  eserciziScheda?: EsercizioSerie[];
  atleti?: Atleta[];
  tempi?: Tempo[];
  vascaMetri?: 25 | 50;
}

const PRESET_10X25: SerieConfig = {
  nome: '10×25 a 30 s',
  targetLaps: 10,
  distanzaMetri: 25,
  stile: 'STILE_LIBERO',
  ripartenzaGenerale: 30,
  intervalloPartenza: 5,
  scope: 'tutti',
};

export const SeriePopup: React.FC<Props> = ({
  session, onApply, onClose, onApriStorico,
  eserciziScheda = [], atleti = [], tempi = [], vascaMetri = 25,
}) => {
  const [preset, setPreset] = useState<string>('custom');
  const [targetLaps, setTargetLaps] = useState<number | null>(session.serie?.targetLaps ?? null);
  const [distanza, setDistanza] = useState<number>(session.serie?.distanzaMetri ?? 25);
  const [stile, setStile] = useState<Stile>(
    STILE_SERIE_KEYS.map(key => STILE_SERIE_MAP[key]).find(value => value === session.serie?.stile) ?? 'STILE_LIBERO'
  );
  const [codice, setCodice] = useState<CodiceAllenamentoKey>('B1');
  const [rip, setRip] = useState<number>(session.ripartenzaGenerale);
  const [intervallo, setIntervallo] = useState<number | null>(null);
  const [scope, setScope] = useState<'tutti' | 'non_personalizzati'>('tutti');
  const [esercizioId, setEsercizioId] = useState('');
  const [ripartenzeAtleta, setRipartenzeAtleta] = useState<Record<number, number>>({});

  const nome = targetLaps != null
    ? `${targetLaps}×${distanza} ${codice} · ${stile} a ${formatRipartenza(rip)}`
    : `Sessione ${distanza} m`;

  const apply = (cfg?: SerieConfig) => {
    onApply(cfg ?? {
      nome,
      targetLaps,
      distanzaMetri: distanza,
      stile,
      ripartenzaGenerale: rip,
      intervalloPartenza: intervallo,
      scope,
      ripartenzeAtleta: Object.keys(ripartenzeAtleta).length ? ripartenzeAtleta : undefined,
    });
    onClose();
  };

  const importaEsercizio = (id: string) => {
    setEsercizioId(id);
    setRipartenzeAtleta({});
    const esercizio = eserciziScheda.find(e => e.id === id);
    if (!esercizio) return;
    setTargetLaps(esercizio.ripetizioni ?? null);
    setDistanza(esercizio.distanzaMetri);
    setStile(esercizio.stile);
    setCodice(esercizio.codice ?? 'B1');
    setRip(esercizio.ripartenzaSecondi ?? rip);
    setPreset('scheda');
  };

  const calcolaRipartenzeAtleta = () => {
    const calcolate: Record<number, number> = {};
    for (const atleta of atleti) {
      const valore = ripartenzaAutomaticaEsercizio(
        tempi,
        atleta,
        { stile, codice },
        vascaMetri
      );
      if (valore != null) calcolate[atleta.id] = valore;
    }
    setRipartenzeAtleta(calcolate);
  };

  const chip = (attivo: boolean) =>
    `min-h-[48px] min-w-[48px] px-3 rounded-xl font-label-caps text-label-caps font-bold border transition-colors ${
      attivo ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant'
    }`;

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Serie di ripetizioni">
      <button type="button" aria-label="Chiudi serie" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default" />
      <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 animate-slide-up max-h-[85dvh] overflow-y-auto pb-[max(1.25rem,var(--safe-bottom,0px))]">
        <div className="flex items-center justify-between">
          <h3 className="font-headline-sm text-headline-sm font-bold">Serie</h3>
          <button type="button" onClick={onClose} aria-label="Chiudi" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
            <X size={18} /></button>
        </div>

        {/* Preset rapidi */}
        <div>
          <label htmlFor="serie-scheda" className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Scheda del giorno</label>
          <select
            id="serie-scheda"
            value={esercizioId}
            onChange={e => importaEsercizio(e.target.value)}
            className="w-full min-h-12 rounded-xl border border-outline-variant bg-surface-container-low px-3 text-[13px] font-semibold text-on-surface"
          >
            <option value="">Libera / serie personalizzata</option>
            {eserciziScheda.map((es, i) => <option key={`${es.id}-${i}`} value={es.id}>{es.nome}</option>)}
          </select>
        </div>

        <div>
          <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Preset</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => apply(PRESET_10X25)} className={chip(false)}>
              10×25 a 30 s
            </button>
            <button type="button" onClick={() => { setPreset('custom'); setTargetLaps(null); setDistanza(50); setRip(60); setIntervallo(null); }} className={chip(preset === 'custom' && targetLaps == null)}>
              Libera
            </button>
          </div>
        </div>

        <div>
          <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Ripetizioni target</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setTargetLaps(v => v == null ? 5 : Math.max(1, v - 1))} className="w-12 h-12 rounded-xl bg-surface-container font-bold text-lg">−</button>
            <span className="flex-1 text-center font-headline-sm text-headline-sm font-bold">
              {targetLaps == null ? 'Off' : `${targetLaps}`}
            </span>
            <button type="button" onClick={() => setTargetLaps(v => (v ?? 0) + 1)} className="w-12 h-12 rounded-xl bg-surface-container font-bold text-lg">+</button>
            {targetLaps != null && (
              <button type="button" onClick={() => setTargetLaps(null)} className="h-12 min-w-[48px] px-3 rounded-xl bg-surface-container text-on-surface-variant text-[12px] font-bold justify-center">Off</button>
            )}
          </div>
        </div>

        <div>
          <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Distanza per ripetizione</span>
          <div className="flex gap-1.5">
            {[25, 50, 100].map(d => (
            <button key={d} type="button" onClick={() => { setDistanza(d); setRipartenzeAtleta({}); }} className={`flex-1 ${chip(distanza === d)}`}>{d} m</button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="serie-stile" className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Stile</label>
          <select
            id="serie-stile"
            value={stile}
            onChange={e => {
              const next = STILE_SERIE_KEYS.map(key => STILE_SERIE_MAP[key]).find(value => value === e.target.value);
              if (next) setStile(next);
              setEsercizioId('');
              setRipartenzeAtleta({});
            }}
            className="w-full min-h-12 rounded-xl border border-outline-variant bg-surface-container-low px-3 text-[13px] font-semibold text-on-surface"
          >
            {STILE_SERIE_KEYS.map(key => <option key={key} value={STILE_SERIE_MAP[key]}>{key}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="serie-codice" className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Zona / codice</label>
          <select
            id="serie-codice"
            value={codice}
            onChange={e => { setCodice(e.target.value as CodiceAllenamentoKey); setRipartenzeAtleta({}); }}
            className="w-full min-h-12 rounded-xl border border-outline-variant bg-surface-container-low px-3 text-[13px] font-semibold text-on-surface"
          >
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'D'].map(key => <option key={key} value={key}>{key}</option>)}
          </select>
        </div>

        <div>
          <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Ripartenza generale</span>
          <div className="flex flex-wrap gap-1.5">
            {RIPARTENZA_PRESETS.map(v => (
              <button key={v} type="button" onClick={() => setRip(v)} className={chip(rip === v)}>{formatRipartenza(v)}</button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-low p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block font-label-caps text-[12px] uppercase tracking-wider text-primary font-bold">Ripartenze atleta</span>
              <span className="text-[12px] text-on-surface-variant">
                {Object.keys(ripartenzeAtleta).length
                  ? `${Object.keys(ripartenzeAtleta).length} calcolate dai tempi`
                  : 'Calcolo da tempi e tabella ritmi'}
              </span>
            </div>
            <button type="button" onClick={calcolaRipartenzeAtleta} className="min-h-11 px-3 rounded-lg bg-primary text-on-primary text-[12px] font-bold">
              Calcola
            </button>
          </div>
        </div>

        <div>
          <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Intervallo di partenza tra atleti in corsia</span>
          <div className="flex flex-wrap gap-1.5">
            {[null, ...INTERVALLO_PRESETS].map(v => (
              <button key={v ?? 'off'} type="button" onClick={() => setIntervallo(v)} className={chip(intervallo === v)}>
                {v == null ? 'Spento' : `${v} s`}
              </button>
            ))}
          </div>
        </div>

        {intervallo != null && intervallo > 0 && (
          <div>
            <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Applica a</span>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => setScope('tutti')} className={`flex-1 ${chip(scope === 'tutti')}`}>Tutti (sovrascrive)</button>
              <button type="button" onClick={() => setScope('non_personalizzati')} className={`flex-1 ${chip(scope === 'non_personalizzati')}`}>Solo non personalizzati</button>
            </div>
          </div>
        )}

        <button type="button" onClick={() => apply()} className="w-full ds-btn-primary py-3 rounded-xl justify-center">
          Applica serie{targetLaps != null ? ` · ${nome}` : ''}
        </button>

        <button type="button" onClick={onApriStorico} className="w-full flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-surface-container text-on-surface-variant font-bold text-[13px]">
          <History size={16} /> Storico serie
        </button>
      </div>
    </div>
  );
};
