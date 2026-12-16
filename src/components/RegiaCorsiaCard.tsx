import React, { useEffect, useRef, useState } from 'react';
import { Lock, LockOpen, MoreHorizontal, Minus } from 'lucide-react';
import { etichettaNomeCompatta } from '../lib/nomi';
import { Atleta } from '../types';
import {
  AssegnazioneVasca,
  CorsiaAssegnazione,
  impostaBloccoCorsia,
  impostaIntervalloCorsia,
  impostaRipartenzaCorsia,
  MAX_ATLETI_CORISIA,
  rimuoviDaCorsia,
  ripartenzaEreditata,
  secondi5,
} from '../domain/assegnazioneVasca';
import { INTERVALLO_PRESETS } from '../domain/cronometroVasca';

const LANE_ACCENTS = [
  { bar: 'bg-primary', chip: 'bg-primary text-on-primary' },
  { bar: 'bg-secondary', chip: 'bg-secondary text-on-secondary' },
  { bar: 'bg-tertiary-container', chip: 'bg-tertiary-fixed text-on-tertiary-fixed' },
  { bar: 'bg-primary-container', chip: 'bg-primary-container text-on-primary' },
];

interface Props {
  corsia: CorsiaAssegnazione;
  corrente: AssegnazioneVasca;
  bloccata: boolean;
  selezionato: number | null;
  atletaPerId: Map<number, Atleta>;
  update: (fn: (a: AssegnazioneVasca) => AssegnazioneVasca | null) => void;
  onTapCorsia: (numero: number) => void;
  onTapAtleta: (id: number) => void;
  onLongPressStart: (id: number, corsia: number) => void;
  onLongPressEnd: () => void;
  onDropAtleta: (e: React.DragEvent, corsiaNumero: number) => void;
}

export const RegiaCorsiaCard: React.FC<Props> = ({
  corsia: c, corrente, bloccata, selezionato, atletaPerId, update,
  onTapCorsia, onTapAtleta, onLongPressStart, onLongPressEnd, onDropAtleta,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  // Larghezza reale della lista atleti: serve a calcolare il font del chip
  // (il nome ha priorita' — il font si riduce prima di troncare).
  const listRef = useRef<HTMLDivElement>(null);
  const [listW, setListW] = useState(0);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setListW(el.clientWidth));
    ro.observe(el);
    setListW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const accent = LANE_ACCENTS[(c.numero - 1) % LANE_ACCENTS.length];
  const piena = c.atletiIds.length >= MAX_ATLETI_CORISIA;
  const evidenziata = selezionato != null;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Corsia ${c.numero}, ${c.atletiIds.length} atleti`}
      onClick={e => {
        // Clic su controlli interni (bottoni +/-/blocco) non seleziona la corsia.
        if ((e.target as HTMLElement).closest('button')) return;
        onTapCorsia(c.numero);
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTapCorsia(c.numero);
        }
      }}
      onDragOver={e => { if (!bloccata) e.preventDefault(); }}
      onDrop={e => onDropAtleta(e, c.numero)}
      className={`pool-lane rounded-xl bg-surface-container-low relative overflow-hidden flex flex-col min-w-0 border transition active:scale-[0.98] ${
        evidenziata && !bloccata ? 'border-primary/50' : 'border-transparent'
      } ${c.bloccata ? 'opacity-90' : ''}`}
    >
      <div className={`absolute top-0 left-0 bottom-0 w-1 ${accent.bar}`} />
      <div className="p-1 pl-2 flex flex-col gap-1 min-h-0">
        {/* Intestazione corsia: numero + conteggio corto + menu, una riga.
            Mai testo troncato: il conteggio e' solo il numero ("8"), il
            significato e' nel titolo/accessibilita'. */}
        <div className="flex items-center gap-0.5 min-w-0">
          <span className={`pool-lane-index min-w-8 h-8 rounded-lg ${accent.chip} text-sm font-bold flex items-center justify-center shrink-0 tabular-nums`}>
            {c.numero}
          </span>
          <span className="font-label-caps text-[12px] text-on-surface-variant font-bold shrink-0" title={`${c.atletiIds.length} atleti`}>
            · {c.atletiIds.length}
          </span>
          {c.ripartenzaCorsia != null && (
            <span className="px-1.5 rounded bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[12px] font-bold shrink-0" title="Ripartenza corsia">
              {c.ripartenzaCorsia}s
            </span>
          )}
          {c.intervalloPartenza != null && (
            <span className="px-1.5 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-label-caps text-[12px] font-bold shrink-0" title="Intervallo partenza automatica">
              I{c.intervalloPartenza}
            </span>
          )}
          {c.bloccata && <Lock size={12} className="text-primary shrink-0" aria-label="Corsia bloccata" />}
          <div className="relative ml-auto">
            <button
              type="button"
              onClick={e => { e.stopPropagation(); setMenuOpen(v => !v); }}
              aria-expanded={menuOpen}
              aria-label={`Opzioni corsia ${c.numero}`}
              className="w-11 h-11 -my-1 rounded-md flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
            >
              <MoreHorizontal size={15} />
            </button>
            {menuOpen && (
              <>
                <button type="button" aria-label="Chiudi menu corsia" tabIndex={-1} onClick={e => { e.stopPropagation(); setMenuOpen(false); }} className="fixed inset-0 z-40 cursor-default" />
                <div role="menu" tabIndex={-1} className="absolute right-0 top-full z-50 mt-1 w-52 rounded-xl border border-outline-variant bg-surface-container-lowest shadow-pop p-1.5" onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
                  <div className="px-2 py-1 font-label-caps text-[12px] uppercase text-on-surface-variant font-bold">Ripartenza corsia</div>
                  <div className="flex items-center gap-1 px-1 pb-1">
                    <button type="button" disabled={bloccata} onClick={() => update(a => impostaRipartenzaCorsia(a, c.numero, secondi5(Math.max(5, (c.ripartenzaCorsia ?? corrente.ripartenzaGenerale) - 5))))} className="flex-1 min-h-[44px] rounded-lg bg-surface-container font-bold text-[13px] disabled:opacity-40">−5</button>
                    <span className="min-w-[3ch] text-center font-headline-sm text-[13px] font-bold">{c.ripartenzaCorsia != null ? `${c.ripartenzaCorsia}s` : 'Ered.'}</span>
                    <button type="button" disabled={bloccata} onClick={() => update(a => impostaRipartenzaCorsia(a, c.numero, secondi5(Math.min(600, (c.ripartenzaCorsia ?? corrente.ripartenzaGenerale) + 5))))} className="flex-1 min-h-[44px] rounded-lg bg-surface-container font-bold text-[13px] disabled:opacity-40">+5</button>
                    {c.ripartenzaCorsia != null && (
                      <button type="button" disabled={bloccata} onClick={() => update(a => impostaRipartenzaCorsia(a, c.numero, null))} className="min-h-[44px] px-2 rounded-lg bg-surface-container text-on-surface-variant text-[12px] font-bold" title="Torna alla ripartenza ereditata">Ered.</button>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={bloccata}
                    onClick={() => {
                      const opts: (number | null)[] = [null, ...INTERVALLO_PRESETS];
                      const curIdx = opts.indexOf(c.intervalloPartenza ?? null);
                      const next = opts[(curIdx + 1) % opts.length];
                      update(a => impostaIntervalloCorsia(a, c.numero, next));
                    }}
                    className="w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low"
                  >
                    Intervallo partenza
                    <span className="text-primary">{c.intervalloPartenza != null ? `${c.intervalloPartenza} s` : 'Spento'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => update(a => impostaBloccoCorsia(a, c.numero, !c.bloccata))}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low"
                  >
                    {c.bloccata ? <LockOpen size={14} className="text-primary" /> : <Lock size={14} className="text-primary" />}
                    {c.bloccata ? 'Sblocca corsia' : 'Blocca corsia'}
                  </button>
                  <button
                    type="button"
                    disabled={bloccata || c.atletiIds.length === 0}
                    onClick={() => update(a => ({ ...a, corsie: a.corsie.map(x => x.numero === c.numero ? { ...x, atletiIds: [] } : x) }))}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-error hover:bg-error-container/40 disabled:opacity-40"
                  >
                    <Minus size={14} /> Svuota corsia
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Atleti in corsia */}
        {c.atletiIds.length === 0 ? (
          <div className="rounded-lg bg-surface-container/50 border border-dashed border-outline-variant/50 px-2 py-2 text-center font-label-caps text-[12px] text-on-surface-variant uppercase">
            {selezionato != null && !c.bloccata ? 'Tocca per assegnare' : 'Vuota'}
          </div>
        ) : (
          <div ref={listRef} className="flex flex-col gap-0.5">
            {c.atletiIds.map((id, idx) => {
              const a = atletaPerId.get(id);
              if (!a) return null;
              const rip = c.bloccata ? null : ripartenzaEreditata(corrente, c.numero, id);
              const personale = corrente.ripartenzeAtleta[id];
              const mostraPersonale = personale != null && personale !== rip;
              // Nome con iniziale, una riga: "Cognome N." se entra, altrimenti
              // solo cognome; il font si riduce (fino a ~10px) prima di troncare.
              // Spazio riservato: badge ordine (~18), rimozione (~44),
              // chip ripartenza (~36 se presente), padding e gap.
              const riservato = 16 + 44 + (mostraPersonale ? 38 : 0) + 14;
              const et = listW > 0
                ? etichettaNomeCompatta(a.cognome, Math.max(24, listW - riservato))
                : { testo: a.cognome, fontSize: 12 };
              return (
                <div
                  key={id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${a.cognome} ${a.nome}, corsia ${c.numero}`}
                  draggable={!bloccata && !c.bloccata}
                  onDragStart={e => {
                    e.dataTransfer.setData('application/x-finp-atleta', String(id));
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onClick={e => {
                    e.stopPropagation();
                    onTapAtleta(id);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      onTapAtleta(id);
                    }
                  }}
                  onPointerDown={() => onLongPressStart(id, c.numero)}
                  onPointerUp={onLongPressEnd}
                  onPointerLeave={onLongPressEnd}
                  onPointerCancel={onLongPressEnd}
                  className={`regia-chip relative flex items-center gap-1 px-1 py-0 min-h-[48px] rounded-lg bg-surface-container-lowest border min-w-0 cursor-pointer transition active:scale-[0.98] ${
                    selezionato === id ? 'border-primary ring-2 ring-primary/30' : 'border-outline-variant/30'
                  }`}
                >
                  {/* Ordine e rimozione in overlay: il nome usa tutta la
                      larghezza utile, una riga sola, mai spezzato. */}
                  <span className="absolute left-0.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] rounded bg-surface-container-high text-on-surface-variant text-[12px] font-bold flex items-center justify-center pointer-events-none">
                    {idx + 1}
                  </span>
                  <span
                    className="chip-name font-body-bold text-on-surface leading-none truncate min-w-0 flex-1 pl-5 pr-10"
                    style={{ fontSize: et.fontSize }}
                    title={a.cognome}
                  >
                    {et.testo}
                  </span>
                  {mostraPersonale && (
                    <span className="px-1 rounded bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[12px] font-bold shrink-0" title="Ripartenza personale">
                      {personale}s
                    </span>
                  )}
                  {!c.bloccata && !bloccata && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        update(cur => rimuoviDaCorsia(cur, id));
                      }}
                      aria-label={`Rimuovi ${a.cognome} dalla corsia ${c.numero}`}
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded text-on-surface-variant hover:text-error flex items-center justify-center shrink-0"
                    >
                      <Minus size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {piena && (
          <span className="font-label-caps text-[12px] text-warning font-bold uppercase">Corsia piena</span>
        )}
      </div>
    </div>
  );
};
