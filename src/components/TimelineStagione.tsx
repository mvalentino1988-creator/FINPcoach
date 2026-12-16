import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Gara, Macrociclo, Mesociclo, Microciclo, Stagione } from '../types';
import { daysBetween, formattaData, isInRange } from '../domain/dateUtils';
import { faseSemantica, microSemantica } from '../lib/semantica';
import { Flag } from 'lucide-react';

const MACRO_TINT: { chip: string; solid: string }[] = [
  { chip: 'border bg-primary/10 text-primary border-primary/30', solid: 'bg-primary/60' },
  { chip: 'border bg-secondary/10 text-secondary border-secondary/30', solid: 'bg-secondary/60' },
  { chip: 'border bg-tertiary/10 text-tertiary border-tertiary/30', solid: 'bg-tertiary/60' },
  { chip: 'border bg-accent-gold/15 text-accent-gold border-accent-gold/40', solid: 'bg-accent-gold/60' },
];

export interface TimelineStagioneProps {
  stagione: Stagione;
  macro: Macrociclo[];
  meso: Mesociclo[];
  micro: Microciclo[];
  gare: Gara[];
  oggi: string;
  /** Azioni compatte (menu a tendina) mostrate nell'intestazione. */
  azioni?: React.ReactNode;
}

/**
 * Timeline stagionale: macro / meso / micro come barre posizionate nel tempo,
 * gare come marker, linea "oggi". La larghezza si adatta al contenitore
 * (nessuno scroll orizzontale): pxPerDay = larghezza / giorni totali.
 * Le barre sono SOLO informative (non toccabili): l'altezza e' di 16-28px,
 * sotto la soglia touch minima, e la selezione di macro/meso/micro avviene
 * tramite le card e i selettori dedicati della schermata Piano (>=48px).
 */
export const TimelineStagione: React.FC<TimelineStagioneProps> = ({
  stagione, macro, meso, micro, gare, oggi, azioni,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [containerW, setContainerW] = useState(0);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setContainerW(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const totaleDays = Math.max(1, daysBetween(stagione.inizio, stagione.fine) + 1);
  // Adatta alla larghezza disponibile: niente scroll orizzontale.
  const pxPerDay = containerW > 0 ? Math.max(1.1, (containerW - 8) / totaleDays) : 1.1;
  const larghezza = Math.max(containerW, totaleDays * pxPerDay);
  const pos = (inizio: string, iso: string) => Math.max(0, daysBetween(inizio, iso)) * pxPerDay;
  const span = (inizio: string, dal: string, al: string) =>
    (daysBetween(inizio, al) - daysBetween(inizio, dal) + 1) * pxPerDay;
  const xOggi = pos(stagione.inizio, oggi);
  const showOggi = xOggi >= 0 && xOggi <= larghezza;

  const microOrdinati = useMemo(
    () => [...micro].sort((a, b) => a.inizio.localeCompare(b.inizio)),
    [micro]
  );
  const gareOrdinati = useMemo(
    () => gare.filter(g => isInRange(g.dal, stagione.inizio, stagione.fine) || isInRange(oggi, g.dal, g.al))
      .sort((a, b) => a.dal.localeCompare(b.dal)),
    [gare, stagione, oggi]
  );

  if (totaleDays <= 0) return null;

  return (
    <div className="ds-card p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Timeline stagionale</h3>
        <span className="flex items-center gap-2">
          {azioni}
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            {formattaData(stagione.inizio)} – {formattaData(stagione.fine)}
          </span>
        </span>
      </div>

      <div ref={wrapRef} className="overflow-hidden">
        <div className="relative" style={{ width: larghezza, minWidth: '100%' }}>
          {showOggi && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-primary z-10 pointer-events-none"
              style={{ left: xOggi }}
              title="Oggi"
            >
              <span className="absolute top-0 left-1 font-label-caps text-[12px] font-bold text-primary uppercase whitespace-nowrap">oggi</span>
            </div>
          )}

          {/* Macro */}
          <div className="relative h-8 mb-1">
            {macro.map((ma, i) => {
              const tint = MACRO_TINT[i % MACRO_TINT.length];
              const w = span(stagione.inizio, ma.inizio, ma.fine);
              return (
                <div
                  key={ma.id}
                  role="img"
                  title={`${ma.nome} · ${formattaData(ma.inizio)} – ${formattaData(ma.fine)}`}
                  aria-label={`${ma.nome}, dal ${formattaData(ma.inizio)} al ${formattaData(ma.fine)}`}
                  className={`absolute top-0 h-7 rounded-md border px-1.5 text-left text-[12px] font-bold leading-7 whitespace-nowrap overflow-hidden pointer-events-none ${tint.chip}`}
                  style={{ left: pos(stagione.inizio, ma.inizio), width: w }}
                >
                  {w > ma.nome.length * 7 + 20 ? ma.nome : ''}
                </div>
              );
            })}
          </div>

          {/* Meso */}
          <div className="relative h-6 mb-1">
            {meso.map(me => {
              const f = faseSemantica(me.fase);
              const w = span(stagione.inizio, me.inizio, me.fine);
              return (
                <div
                  key={me.id}
                  role="img"
                  title={`${f.label} · ${formattaData(me.inizio)} – ${formattaData(me.fine)}`}
                  aria-label={`${f.label}, dal ${formattaData(me.inizio)} al ${formattaData(me.fine)}`}
                  className={`absolute top-0 h-5 rounded ${f.solid} opacity-80 flex items-center overflow-hidden pointer-events-none`}
                  style={{ left: pos(stagione.inizio, me.inizio), width: w }}
                >
                  {w > f.label.length * 7 + 16 && (
                    <span className="px-1 font-label-caps text-[12px] font-bold uppercase text-white/90 leading-none truncate">
                      {f.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Micro */}
          <div className="relative h-5 mb-1">
            {microOrdinati.map(mi => {
              const m = microSemantica(mi.tipo);
              const w = span(stagione.inizio, mi.inizio, mi.fine);
              return (
                <div
                  key={mi.id}
                  role="img"
                  title={`${m.label} · ${formattaData(mi.inizio)} – ${formattaData(mi.fine)} · ${mi.volumeTargetMetri.toLocaleString('it-IT')}m`}
                  aria-label={`${m.label}, dal ${formattaData(mi.inizio)} al ${formattaData(mi.fine)}`}
                  className={`absolute top-0 h-4 rounded-sm ${m.solid} pointer-events-none`}
                  style={{ left: pos(stagione.inizio, mi.inizio), width: w }}
                />
              );
            })}
          </div>

          {/* Gare */}
          <div className="relative h-6">
            {gareOrdinati.map(g => {
              const x = pos(stagione.inizio, g.dal);
              return (
                <span
                  key={g.id}
                  title={`${g.nome} · ${formattaData(g.dal)}${g.prioritaria ? ' · A-race' : ''}`}
                  className={`absolute top-0 flex items-center justify-center ${g.prioritaria ? 'text-tertiary' : 'text-on-surface-variant'}`}
                  style={{ left: x - 8 }}
                >
                  <Flag size={g.prioritaria ? 15 : 12} fill={g.prioritaria ? 'currentColor' : 'none'} />
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Grafico volume settimanale con soglie +10% / +20%                   */
/* ------------------------------------------------------------------ */

export interface GraficoVolumeProps {
  micro: Microciclo[];
}

/**
 * Barre del volume target settimanale (microcicli). Le settimane di CARICO
 * che superano +10% / +20% il volume per seduta della settimana di carico
 * precedente (stessa regola di PianoValidator) sono evidenziate.
 */
export const GraficoVolumeSettimane: React.FC<GraficoVolumeProps> = ({ micro }) => {
  const settimane = useMemo(() => {
    const ordinate = [...micro].sort((a, b) => a.inizio.localeCompare(b.inizio));
    const max = Math.max(1, ...ordinate.map(m => m.volumeTargetMetri));
    // Prima passata: flag di incremento con la stessa regola di PianoValidator.
    const flagPerMicro = new Map<number, { flag: 'ok' | 'attenzione' | 'errore'; delta: number | null }>();
    let riferimento: Microciclo | null = null;
    for (const m of ordinate) {
      let flag: 'ok' | 'attenzione' | 'errore' = 'ok';
      let delta: number | null = null;
      if (m.tipo === 'CARICO' && riferimento && riferimento.sedutePreviste > 0 && m.sedutePreviste > 0) {
        const prima = riferimento.volumeTargetMetri / riferimento.sedutePreviste;
        const ora = m.volumeTargetMetri / m.sedutePreviste;
        if (prima > 0) {
          const inc = (ora - prima) / prima;
          delta = Math.round(inc * 100);
          if (inc > 0.20) flag = 'errore';
          else if (inc > 0.10) flag = 'attenzione';
        }
      }
      flagPerMicro.set(m.id, { flag, delta });
      if (m.tipo === 'CARICO') riferimento = m;
    }
    return ordinate.map((m, i) => {
      const { flag, delta } = flagPerMicro.get(m.id) ?? { flag: 'ok' as const, delta: null };
      return {
        micro: m,
        indice: i,
        flag,
        delta,
        h: Math.max(6, Math.round((m.volumeTargetMetri / max) * 96)),
        colore: microSemantica(m.tipo).solid,
      };
    });
  }, [micro]);

  if (settimane.length === 0) return null;

  return (
    <div className="ds-card p-3">
      <div className="flex items-center justify-between gap-2 mb-1">
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Volume settimanale</h3>
        <div className="flex items-center gap-2 font-label-caps text-[12px] uppercase text-on-surface-variant">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-acwr-attenzione" /> +10%</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-acwr-critico" /> +20%</span>
        </div>
      </div>
      <div className="flex items-end gap-1 h-28 pt-1">
        {settimane.map(s => {
          const haSalto = s.delta != null && s.delta > 10;
          const etichettaInline = haSalto && settimane.length <= 10;
          return (
            <div key={s.micro.id} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
              {etichettaInline && (
                <span className={`font-label-caps text-[12px] font-bold leading-none mb-0.5 whitespace-nowrap ${s.flag === 'errore' ? 'text-acwr-critico' : 'text-acwr-attenzione'}`}>
                  +{s.delta}%
                </span>
              )}
              {haSalto && !etichettaInline && (
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full mb-1 shrink-0 ${s.flag === 'errore' ? 'bg-acwr-critico' : 'bg-acwr-attenzione'}`}
                />
              )}
              <div
                className={`w-full rounded-t ${s.colore} ${s.flag === 'errore' ? 'ring-2 ring-acwr-critico' : s.flag === 'attenzione' ? 'ring-2 ring-acwr-attenzione' : ''}`}
                style={{ height: s.h }}
                title={`S${s.indice + 1} · ${microSemantica(s.micro.tipo).label} · ${formattaData(s.micro.inizio)} · ${s.micro.volumeTargetMetri.toLocaleString('it-IT')}m`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1">
        {(() => {
          const passo = Math.max(1, Math.ceil(settimane.length / 12));
          const mostrati = settimane.map((s, i) => i % passo === 0 || i === settimane.length - 1);
          const primo = mostrati.indexOf(true);
          const ultimo = mostrati.lastIndexOf(true);
          return settimane.map((s, i) => (
            <span
              key={s.micro.id}
              className={`flex-1 min-w-0 font-label-caps text-[12px] text-on-surface-variant leading-none ${
                !mostrati[i] ? 'text-center' : i === primo ? 'text-left' : i === ultimo ? 'text-right' : 'text-center'
              }`}
            >
              {mostrati[i] ? `S${s.indice + 1}` : ''}
            </span>
          ));
        })()}
      </div>
      {settimane.length > 10 && settimane.some(s => s.delta != null && s.delta > 10) && (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {settimane
            .filter(s => s.delta != null && s.delta > 10)
            .map(s => (
              <span
                key={s.micro.id}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-label-caps text-[12px] font-bold ${
                  s.flag === 'errore'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                S{s.indice + 1}: +{s.delta}%
              </span>
            ))}
        </div>
      )}
    </div>
  );
};
