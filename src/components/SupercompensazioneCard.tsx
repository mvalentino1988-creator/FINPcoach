import React, { useMemo } from 'react';
import { Assenza, Atleta, CondizioneMedica, LogSeduta, Tempo } from '../types';
import { formattaData } from '../domain/dateUtils';
import { FASE_SUPERCOMPENSAZIONE_META, calcolaSupercompensazione } from '../domain/supercompensazione';
import { Progress, ProgressTone } from './ui';
import { Activity } from 'lucide-react';

export interface SupercompensazioneCardProps {
  atleta: Atleta;
  log: LogSeduta[];
  tempi?: Tempo[];
  condizioni?: CondizioneMedica[];
  assenze?: Assenza[];
  /** Genera la sparkline della curva di prontezza (default true). */
  curva?: boolean;
  /** Variante compatta per le dashboard di squadra. */
  compatto?: boolean;
}

const TONE_PER_FASE: Record<string, ProgressTone> = {
  SUPERCOMPENSAZIONE: 'secondary',
  AFFATICAMENTO_ACUTO: 'error',
  RECUPERO_IN_CORSO: 'primary',
  DETRAINING: 'neutral',
};

/**
 * Card della curva di supercompensazione individuale: fase corrente, indice di
 * freschezza/prontezza, suggerimento operativo e — con `curva` attiva — la
 * sparkline della prontezza (28 giorni di storico + 14 di proiezione).
 */
export const SupercompensazioneCard: React.FC<SupercompensazioneCardProps> = ({
  atleta,
  log,
  tempi = [],
  condizioni = [],
  assenze = [],
  curva = true,
  compatto = false,
}) => {
  const r = useMemo(
    () => calcolaSupercompensazione({ atleta, log, tempi, condizioni, assenze, curva }),
    [atleta, log, tempi, condizioni, assenze, curva]
  );
  const meta = FASE_SUPERCOMPENSAZIONE_META[r.fase];

  return (
    <div className="bg-surface-container-lowest rounded-xl p-3 shadow-sm space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Activity size={16} className="text-secondary shrink-0" />
          <span className="font-headline-sm text-headline-sm text-on-surface">Supercompensazione</span>
          {!compatto && (
            <span className="font-label-caps text-label-caps text-on-surface-variant hidden sm:inline">
              (Fatica → Recupero → Picco)
            </span>
          )}
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[12px] font-bold shrink-0 ${meta.chip}`}>
          {meta.label}
        </span>
      </div>

      <Progress
        label={`Freschezza / prontezza · ${r.freschezza}%`}
        value={r.freschezza}
        max={100}
        tone={TONE_PER_FASE[r.fase] ?? 'primary'}
        valueLabel={`${r.freschezza}%`}
      />

      <div className={`p-3 rounded-xl text-xs flex items-start gap-2.5 font-medium ${meta.chip}`}>
        <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${meta.dot}`} />
        <p><strong>{meta.label}:</strong> {meta.suggerimento}</p>
      </div>

      {!compatto && (
        <p className="text-[12px] text-on-surface-variant leading-snug">{r.dettaglio}</p>
      )}

      {curva && r.curva.length > 1 && (
        <div className="space-y-1">
          <div className="flex items-end gap-[2px] h-14 bg-surface-container-low rounded-lg p-2">
            {r.curva.map(p => (
              <div
                key={p.data}
                className={`flex-1 rounded-sm ${
                  p.offsetGiorni === 0
                    ? 'bg-secondary'
                    : p.offsetGiorni > 0
                      ? 'bg-secondary/40'
                      : p.prontezza >= 62
                        ? 'bg-acwr-ok/70'
                        : 'bg-primary/50'
                }`}
                style={{ height: `${Math.max(6, p.prontezza)}%` }}
                title={`${formattaData(p.data)} · prontezza ${p.prontezza}%`}
              />
            ))}
          </div>
          <div className="flex justify-between font-label-caps text-[12px] text-on-surface-variant px-0.5">
            <span>28 gg fa</span>
            <span className="text-secondary font-bold">oggi</span>
            <span>+14 gg</span>
          </div>
        </div>
      )}
    </div>
  );
};
