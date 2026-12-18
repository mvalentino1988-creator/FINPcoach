import React from 'react';

/** Dominio della scala ACWR mostrato nella gauge. */
const MIN = 0.5;
const MAX = 1.8;
/** Soglie del "Sweet Spot" (0.8–1.3). */
const SOGLIA_BASSA = 0.8;
const SOGLIA_ALTA = 1.3;

const posPct = (v: number): number =>
  Math.max(0, Math.min(100, ((Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN)) * 100));

export interface AcwrMarker {
  id: string | number;
  valore: number;
  titolo?: string;
}

interface Props {
  /** Rapporto ACWR corrente (null se non calcolabile). */
  valore: number | null;
  label?: string;
  hint?: string;
  /** Marker aggiuntivi (es. singoli atleti su desktop). */
  markers?: AcwrMarker[];
  /** Su sfondo scuro (hero aquatic) usa testo/indicatori chiari. */
  tone?: 'default' | 'onDark';
  className?: string;
}

/**
 * Gauge segmentata ACWR "Sweet Spot": ambra < 0.8, verde smeraldo 0.8–1.3,
 * rosso > 1.3, con indicatore della posizione del valore corrente.
 */
export const AcwrSweetSpotGauge: React.FC<Props> = ({
  valore,
  label = 'ACWR squadra',
  hint,
  markers = [],
  tone = 'default',
  className = '',
}) => {
  const larghezzaBassa = ((SOGLIA_BASSA - MIN) / (MAX - MIN)) * 100;
  const larghezzaSweet = ((SOGLIA_ALTA - SOGLIA_BASSA) / (MAX - MIN)) * 100;
  const larghezzaAlta = ((MAX - SOGLIA_ALTA) / (MAX - MIN)) * 100;

  const zona = valore == null ? 'n/d' : valore < SOGLIA_BASSA ? 'Sotto carico' : valore <= SOGLIA_ALTA ? 'Sweet Spot' : 'Sovraccarico';
  const zonaTono = valore == null
    ? 'text-on-surface-variant'
    : valore < SOGLIA_BASSA
      ? 'text-warning'
      : valore <= SOGLIA_ALTA
        ? 'text-success'
        : 'text-error';

  const onDark = tone === 'onDark';
  const labelCls = onDark ? 'text-white/80' : 'text-on-surface-variant';
  const valueCls = onDark ? 'text-white' : 'text-on-surface';
  const trackCls = onDark ? 'bg-white/20' : 'bg-surface-container-high';
  const markerCls = onDark ? 'bg-white/55' : 'bg-on-surface/40';
  const indicatorCls = onDark
    ? 'border-white/40 bg-white'
    : 'border-surface-container-lowest bg-on-surface';

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className={`font-label-caps text-label-caps uppercase tracking-wider truncate ${labelCls}`}>{label}</span>
        <span className="flex items-baseline gap-1.5 shrink-0">
          <span className={`font-headline-sm text-headline-sm font-bold tabular-nums ${valueCls}`}>
            {valore != null ? valore.toFixed(2) : '—'}
          </span>
          <span className={`font-label-caps text-[11px] font-bold uppercase tracking-wider ${onDark && valore == null ? 'text-white/70' : zonaTono}`}>{zona}</span>
        </span>
      </div>

      <div
        role="img"
        aria-label={`${label}: ${valore != null ? valore.toFixed(2) : 'non disponibile'} (${zona}). Sweet spot tra ${SOGLIA_BASSA} e ${SOGLIA_ALTA}.`}
        className="relative h-4 w-full"
      >
        <div className={`absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 overflow-hidden rounded-full ${trackCls}`} aria-hidden>
          <span className="h-full bg-warning/55" style={{ width: `${larghezzaBassa}%` }} />
          <span className="h-full bg-success/70" style={{ width: `${larghezzaSweet}%` }} />
          <span className="h-full bg-error/55" style={{ width: `${larghezzaAlta}%` }} />
        </div>

        {markers.map(m => (
          <span
            key={m.id}
            title={m.titolo}
            className={`hidden lg:block absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 -translate-x-1/2 ${markerCls}`}
            style={{ left: `${posPct(m.valore)}%` }}
            aria-hidden
          />
        ))}

        {valore != null && (
          <span
            className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-card ${indicatorCls}`}
            style={{ left: `${posPct(valore)}%` }}
            aria-hidden
          />
        )}
      </div>

      {hint && <p className={`font-label-caps text-[11px] ${onDark ? 'text-white/75' : 'text-on-surface-variant'}`}>{hint}</p>}
    </div>
  );
};
