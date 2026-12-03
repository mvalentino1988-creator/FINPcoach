import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, Download, MoreHorizontal, Printer, Share2, Trophy, X } from 'lucide-react';
import { SerieResultData, SerieAtletaResult, csvSerie, formattaMsPub, testoSeriePerCorsia } from '../lib/serieRisultati';
import { escapeHtml } from '../lib/cn';

interface Props {
  data: SerieResultData;
  onClose: () => void;
  /** Salva nei tempi; ritorna true se scritti, false se già salvati. */
  onSalva?: () => Promise<boolean> | boolean;
  solaLettura?: boolean;
}

type Ordine = 'corsia' | 'best' | 'media' | 'cognome';

const formattaSecondi = (ms: number) => (ms / 1000).toFixed(2);

/** Formato compatto per cella: "ss.cc" sotto il minuto, "m:ss.d" oltre. */
const fmtLap = (ms: number): string => {
  const s = ms / 1000;
  if (s < 60) return s.toFixed(2);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${r.toFixed(1).padStart(4, '0')}`;
};

export const RisultatiSerie: React.FC<Props> = ({ data, onClose, onSalva, solaLettura }) => {
  const [corsiaFiltro, setCorsiaFiltro] = useState<number | 'tutte'>('tutte');
  const [ordine, setOrdine] = useState<Ordine>('corsia');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dettaglio, setDettaglio] = useState<SerieAtletaResult | null>(null);
  const [salvataggio, setSalvataggio] = useState<'idle' | 'saving' | 'done' | 'gia'>('idle');
  const [msg, setMsg] = useState<string | null>(null);

  const corsie = useMemo(() => [...new Set(data.atleti.map(a => a.laneNumero))].sort((a, b) => a - b), [data]);

  const filtrati = useMemo(() => {
    const list = corsiaFiltro === 'tutte' ? [...data.atleti] : data.atleti.filter(a => a.laneNumero === corsiaFiltro);
    const by = (x: SerieAtletaResult, y: SerieAtletaResult) => x.cognome.localeCompare(y.cognome, 'it');
    if (ordine === 'best') list.sort((x, y) => (x.best ?? Infinity) - (y.best ?? Infinity) || by(x, y));
    else if (ordine === 'media') list.sort((x, y) => (x.media ?? Infinity) - (y.media ?? Infinity) || by(x, y));
    else if (ordine === 'cognome') list.sort(by);
    else list.sort((x, y) => x.laneNumero - y.laneNumero || (x.ordine ?? Infinity) - (y.ordine ?? Infinity) || by(x, y));
    return list;
  }, [data, corsiaFiltro, ordine]);

  const riepilogo = useMemo(() => {
    const reps = data.atleti.reduce((n, a) => n + a.laps.length, 0);
    const best = data.atleti.map(a => a.best).filter((b): b is number => b != null);
    const medie = data.atleti.map(a => a.media).filter((m): m is number => m != null);
    return {
      atleti: data.atleti.length,
      reps,
      bestSquadra: best.length ? Math.min(...best) : null,
      mediaSquadra: medie.length ? medie.reduce((a, b) => a + b, 0) / medie.length : null,
    };
  }, [data]);

  const inRitardo = (a: SerieAtletaResult, dur: number) => a.media != null && a.media > 0 && dur > a.media * 1.35;

  const esegui = async (fn: () => void | Promise<void>) => {
    setMenuOpen(false);
    try { await fn(); } catch { /* noop */ }
  };

  const copiaTesto = () => esegui(async () => {
    const txt = testoSeriePerCorsia(data, corsiaFiltro === 'tutte' ? undefined : corsiaFiltro);
    try {
      await navigator.clipboard.writeText(txt);
      setMsg('Testo copiato');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      setMsg('Testo copiato');
    }
    window.setTimeout(() => setMsg(null), 2000);
  });

  const condividi = () => esegui(async () => {
    const txt = testoSeriePerCorsia(data);
    if (navigator.share) {
      try { await navigator.share({ title: data.nome, text: txt }); return; } catch { /* annullato */ }
    }
    await copiaTesto();
  });

  const scaricaCsv = () => esegui(() => {
    const blob = new Blob([csvSerie(data)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.nome.replace(/[^\w]+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  const stampa = () => esegui(() => {
    const rows = filtrati.map(a =>
      `<tr><td>${escapeHtml(a.cognome)}</td><td>C${a.laneNumero}</td><td>${a.laps.map(d => formattaSecondi(d)).join(' ')}</td><td>${a.best != null ? formattaSecondi(a.best) : '—'}</td><td>${a.media != null ? formattaSecondi(a.media) : '—'}</td></tr>`
    ).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(data.nome)}</title><style>body{font-family:sans-serif;font-size:12px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px 6px;text-align:left}</style></head><body><h2>${escapeHtml(data.nome)} — ${escapeHtml(data.iso)} — vasca ${data.vascaMetri}m</h2><table><tr><th>Atleta</th><th>Corsia</th><th>Ripetizioni (s)</th><th>Migliore</th><th>Media</th></tr>${rows}</table></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); w.print(); }
  });

  const salva = () => esegui(async () => {
    if (!onSalva) return;
    setSalvataggio('saving');
    const ok = await onSalva();
    setSalvataggio(ok ? 'done' : 'gia');
    window.setTimeout(() => setSalvataggio('idle'), 2500);
  });

  const det = dettaglio ? data.atleti.find(x => x === dettaglio) ?? null : null;
  void det;

  return (
    <div className="fixed inset-0 z-[65] bg-surface flex flex-col text-on-surface" role="dialog" aria-modal="true" aria-label="Risultati serie">
      {/* Intestazione */}
      <div className="shrink-0 px-3 pt-3 pb-2 border-b border-outline-variant/50">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-headline-md text-headline-md font-bold truncate">{data.nome}</h2>
            <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              {data.iso} · vasca {data.vascaMetri}m{data.targetLaps ? ` · ${data.targetLaps} ripetizioni` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Chiudi risultati" className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center shrink-0">
            <X size={18} />
          </button>
        </div>
        {/* Riepilogo */}
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant uppercase">
            <Trophy size={13} className="text-primary" /> {riepilogo.atleti} atleti
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant uppercase">
            {riepilogo.reps} ripetizioni
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant uppercase">
            Migliore squadra {riepilogo.bestSquadra != null ? formattaMsPub(riepilogo.bestSquadra) : '—'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant uppercase">
            Media {riepilogo.mediaSquadra != null ? formattaMsPub(riepilogo.mediaSquadra) : '—'}
          </span>
          {(data.salvata || salvataggio === 'done' || salvataggio === 'gia') && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-success/15 text-success font-label-caps text-label-caps font-bold uppercase">
              <Check size={12} /> Salvata nei tempi
            </span>
          )}
        </div>
      </div>

      {/* Filtri */}
      <div className="shrink-0 flex items-center gap-2 px-3 py-2">
        <select
          value={corsiaFiltro === 'tutte' ? 'tutte' : String(corsiaFiltro)}
          onChange={e => setCorsiaFiltro(e.target.value === 'tutte' ? 'tutte' : Number(e.target.value))}
          aria-label="Filtra per corsia"
          className="h-11 px-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 text-[13px] font-bold text-on-surface"
        >
          <option value="tutte">Tutte le corsie</option>
          {corsie.map(c => <option key={c} value={c}>Corsia {c}</option>)}
        </select>
        <select
          value={ordine}
          onChange={e => setOrdine(e.target.value as Ordine)}
          aria-label="Ordina per"
          className="h-11 px-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 text-[13px] font-bold text-on-surface"
        >
          <option value="corsia">Corsia e partenza</option>
          <option value="best">Miglior tempo</option>
          <option value="media">Media</option>
          <option value="cognome">Cognome</option>
        </select>
        <div className="relative ml-auto">
          <button
            type="button"
            onClick={() => setMenuOpen(v => !v)}
            aria-expanded={menuOpen}
            aria-label="Azioni risultati"
            className="w-11 h-11 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant"
          >
            <MoreHorizontal size={18} />
          </button>
          {menuOpen && (
            <>
              <button type="button" aria-label="Chiudi menu" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 cursor-default" />
              <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-outline-variant bg-surface-container-lowest shadow-pop p-1.5">
                {!solaLettura && onSalva && (
                  <button type="button" role="menuitem" onClick={salva} disabled={data.salvata || salvataggio === 'saving'} className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low disabled:opacity-50">
                    <Check size={15} className="text-primary" />
                    {data.salvata || salvataggio === 'done' ? 'Salvata nei tempi' : salvataggio === 'gia' ? 'Già salvata' : 'Salva nei tempi'}
                  </button>
                )}
                <button type="button" role="menuitem" onClick={copiaTesto} className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Copy size={15} className="text-primary" /> Copia testo
                </button>
                <button type="button" role="menuitem" onClick={condividi} className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Share2 size={15} className="text-primary" /> Condividi
                </button>
                <button type="button" role="menuitem" onClick={scaricaCsv} className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Download size={15} className="text-primary" /> Esporta CSV
                </button>
                <button type="button" role="menuitem" onClick={stampa} className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Printer size={15} className="text-primary" /> Stampa
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {msg && <div className="shrink-0 px-3 pb-1 text-[12px] font-bold text-primary">{msg}</div>}

      {/* Elenco */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4 app-fixed-scroll">
        {filtrati.length === 0 && (
          <p className="text-center text-on-surface-variant text-sm py-8">Nessun atleta in questa vista.</p>
        )}
        <div className="flex flex-col gap-1">
          {filtrati.map(a => {
            const meta = a.media;
            // Niente fascia vuota: si mostrano solo le ripetizioni reali
            // (niente padding a multipli di 5 che lasciano righe vuote).
            const celle = a.laps;
            return (
              <div key={`${a.laneNumero}-${a.cognome}`} className="rounded-xl bg-surface-container-low overflow-hidden">
                <button
                  type="button"
                  onClick={() => setDettaglio(a)}
                  className="w-full px-2.5 py-2 text-left active:bg-surface-container"
                  aria-label={`Dettaglio ${a.cognome}`}
                >
                  {/* Livello 1: corsia, cognome intero, best/media */}
                  <span className="flex items-start gap-2">
                    <span className="w-7 shrink-0 pt-0.5 text-center font-label-caps text-[12px] font-bold text-on-surface-variant">C{a.laneNumero}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-headline-sm text-[14px] font-bold leading-tight text-on-surface break-words">
                        {a.cognome}{a.completato && <span className="text-success" title="Completato"> ✓</span>}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 font-label-caps text-[11px] font-bold uppercase">
                        {a.best != null && <span className="text-primary">Best {formattaMsPub(a.best)}</span>}
                        {meta != null && <span className="text-on-surface-variant">Media {formattaMsPub(meta)}</span>}
                      </span>
                    </span>
                    <ChevronDown size={14} className="text-on-surface-variant shrink-0 mt-1 -rotate-90" />
                  </span>
                  {/* Livello 2: ripetizioni in griglia 5 x N a larghezza piena */}
                  {a.laps.length > 0 && (
                  <span className="mt-1.5 grid grid-cols-5 gap-1 tabular-nums" style={{ fontSize: 12 }}>
                    {celle.map((d, i) => (
                      <span
                        key={i}
                        className={`text-center rounded px-0.5 leading-5 ${d == null ? 'invisible' : inRitardo(a, d) ? 'bg-error-container text-error font-bold' : 'text-on-surface bg-surface-container'}`}
                        title={d != null && inRitardo(a, d) ? 'In ritardo' : undefined}
                      >
                        {d != null ? `${fmtLap(d)}${inRitardo(a, d) ? ' !' : ''}` : '·'}
                      </span>
                    ))}
                  </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dettaglio atleta */}
      {dettaglio && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={`Dettaglio ${dettaglio.cognome}`}>
          <button type="button" aria-label="Chiudi dettaglio" tabIndex={-1} onClick={() => setDettaglio(null)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant max-h-[80dvh] overflow-y-auto animate-slide-up pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline-sm text-headline-sm font-bold">{dettaglio.cognome}</h3>
                <p className="font-label-caps text-label-caps text-on-surface-variant uppercase">Corsia {dettaglio.laneNumero} · {dettaglio.laps.length} ripetizioni</p>
              </div>
              <button type="button" onClick={() => setDettaglio(null)} aria-label="Chiudi" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-label-caps text-label-caps font-bold uppercase">Migliore {dettaglio.best != null ? formattaMsPub(dettaglio.best) : '—'}</span>
              <span className="px-2.5 py-1 rounded-lg bg-surface-container font-label-caps text-label-caps font-bold uppercase text-on-surface-variant">Media {dettaglio.media != null ? formattaMsPub(dettaglio.media) : '—'}</span>
            </div>
            <div className="mt-3 flex flex-col gap-1">
              {dettaglio.laps.map((d, i) => {
                const delta = dettaglio.media != null ? d - dettaglio.media : null;
                const lento = inRitardo(dettaglio, d);
                return (
                  <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-container-low tabular-nums" style={{ fontSize: 13 }}>
                    <span className="w-8 font-bold text-on-surface-variant">#{i + 1}</span>
                    <span className={`flex-1 font-bold ${lento ? 'text-error' : 'text-on-surface'}`}>{formattaMsPub(d)}</span>
                    {delta != null && (
                      <span className={`text-[12px] font-semibold ${delta > 0 ? 'text-error' : 'text-success'}`}>
                        {delta > 0 ? '+' : ''}{formattaSecondi(delta)}
                      </span>
                    )}
                    {lento && <span className="text-error" title="In ritardo">⚠</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
