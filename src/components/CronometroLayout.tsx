import React, { useState } from 'react';
import {
  Flag,
  ListOrdered,
  OctagonX,
  Play,
  RotateCcw,
  Undo2,
  Plus,
  Timer,
  ChevronDown,
  RefreshCw,
  X,
  SlidersHorizontal,
  MoreHorizontal,
} from 'lucide-react';
import {
  VascaSession,
  VascaLane,
  VascaAthlete,
  formatRipartenza,
  MAX_LANES,
} from '../domain/cronometroVasca';
import { AthleteCard, TimerNodes } from './cronometroParts';

interface Props {
  s: VascaSession;
  now: number;
  inPronta: boolean;
  topBarRef: React.RefObject<HTMLDivElement>;
  bottomBarRef: React.RefObject<HTMLDivElement>;
  gridRef: React.RefObject<HTMLDivElement>;
  generalTimeRef: React.RefObject<HTMLOutputElement>;
  gridStyle: React.CSSProperties;
  layoutOrient: 'portrait' | 'landscape';
  orientNotice: boolean;
  lanesVisibili: VascaLane[];
  laneCellH: (lane: VascaLane) => number;
  laneCellW: () => number;
  registerNode: (athleteId: string, kind: keyof TimerNodes) => (el: HTMLElement | null) => void;
  ignoredSignals: Record<string, number>;
  onOpenRipGlobal: () => void;
  onSwitchRegia?: () => void;
  onNextSerie: () => void;
  hasNextSerie: boolean;
  corsiaFocus: number | null;
  onFocusCorsia: (numero: number | null) => void;
  onOpenSerie: () => void;
  onOpenLaneSheet: (lane: VascaLane) => void;
  onOpenPicker: (lane: VascaLane) => void;
  onOpenAthleteSheet: (laneNumero: number, athlete: VascaAthlete) => void;
  onCardTap: (laneNumero: number, athleteId: string) => void;
  onToggleFermo: (laneNumero: number, athleteId: string) => void;
  onReloadSync: () => void;
  onFine: () => void;
  onRequestReset: () => void;
  addLane: () => void;
  onLapGenerale: () => void;
  stopBtnHandlers: {
    onPointerDown: () => void;
    onPointerUp: () => void;
    onPointerCancel?: () => void;
    onPointerLeave: () => void;
    onContextMenu: (e: React.MouseEvent) => void;
  };
  /** Vero mentre si tiene premuto STOP (anello di avanzamento 600ms). */
  stopHold?: boolean;
  onResume: () => void;
  onVia: () => void;
  undo: () => void;
  undoDepth: number;
  undoPulse: number;
  /** In stato 'pronta' con composizione: uscita dalla vista live (ripristina chrome). */
  onExitPronta?: () => void;
  overlays: React.ReactNode;
  sheetNode: React.ReactNode;
  summaryNode: React.ReactNode;
}

export const CronometroLayout: React.FC<Props> = ({
  s, now, inPronta, topBarRef, bottomBarRef, gridRef, generalTimeRef, gridStyle,
  layoutOrient, orientNotice, lanesVisibili, laneCellH, laneCellW, registerNode, ignoredSignals,
  onOpenRipGlobal, onSwitchRegia, onNextSerie, hasNextSerie, corsiaFocus, onFocusCorsia,
  onOpenSerie, onOpenLaneSheet, onOpenPicker, onOpenAthleteSheet, onCardTap,
  onToggleFermo, onReloadSync, onFine, onRequestReset, addLane, onLapGenerale,
  stopBtnHandlers, stopHold = false, onResume, onVia, undo, undoDepth, undoPulse, onExitPronta,
  overlays, sheetNode, summaryNode,
}) => {
  const [azioniAperte, setAzioniAperte] = useState(false);
  // In 'pronta' con composizione la vista e' "live": si nascondono i blocchi
  // "+ ATLETA"/"+ Corsia" (la composizione arriva dalla Regia) per dare
  // altezza alle tessere.
  const nascondiControlliPronta = inPronta && lanesVisibili.some(l => l.atleti.length > 0);
  const corsieInVista = corsiaFocus == null
    ? lanesVisibili
    : lanesVisibili.filter(l => l.numero === corsiaFocus);
  const gridStyleVista = corsiaFocus == null
    ? gridStyle
    : { ...gridStyle, gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'minmax(0, 1fr)' };
  const focusLandscape = corsiaFocus != null && layoutOrient === 'landscape';
  return (
  <div className="relative flex flex-col h-full min-h-0 w-full select-none bg-surface text-on-surface overflow-hidden">
    {/* ============ BARRA SUPERIORE ============ */}
    <div
      ref={topBarRef}
      className={`shrink-0 flex items-center gap-1.5 px-1.5 ${focusLandscape ? 'py-0' : 'py-0.5'}`}
      style={{ paddingTop: focusLandscape ? 'var(--safe-top, 0px)' : 'max(0.125rem, var(--safe-top, 0px))' }}
    >
      {onSwitchRegia && (
        <button type="button" onClick={onSwitchRegia} className="shrink-0 min-h-12 min-w-12 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface" aria-label="Apri Regia" title="Apri Regia">
          <SlidersHorizontal size={14} />
        </button>
      )}
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${s.stato === 'in_corso' ? 'bg-status-live animate-pulse' : s.stato === 'ferma' ? 'bg-warning' : 'bg-outline'}`}
        aria-hidden
      />
      <output
        ref={generalTimeRef}
        aria-label="Tempo generale"
        className="font-stat-timer-mobile text-[14px] sm:text-xl font-bold tabular-nums text-primary leading-none whitespace-nowrap"
      >
        00:00.00
      </output>

      {/* Ripartenza generale */}
      <button
        type="button"
        onClick={onOpenRipGlobal}
        className="shrink-0 min-h-12 min-w-12 px-1.5 rounded-lg bg-surface-container border border-outline-variant/60 text-[11px] font-bold text-primary flex items-center gap-1 whitespace-nowrap active:scale-95 transition"
        aria-label="Ripartenza generale"
      >
        <Timer size={13} />
        <span>{formatRipartenza(s.ripartenzaGenerale)}</span>
        <ChevronDown size={11} className="text-on-surface-variant" />
      </button>

      {/* Serie di ripetizioni */}
      <button
        type="button"
        onClick={onOpenSerie}
        className="shrink-0 min-h-12 min-w-12 px-1.5 rounded-lg bg-surface-container border border-outline-variant/60 text-on-surface flex items-center justify-center gap-1 active:scale-95 transition text-[10px] font-bold"
        aria-label="Serie di ripetizioni"
        title="Serie"
      >
        <ListOrdered size={13} />
        {s.serie?.nome && <span className="hidden sm:inline max-w-16 truncate">{s.serie.nome}</span>}
      </button>

      <div className="flex-1" />

      {/* Ricarica composizione dalla Regia (solo in setup) */}
      {inPronta && (
        <button
          type="button"
          onClick={onReloadSync}
          aria-label="Ricarica composizione dalla Regia"
          title="Ricarica composizione dalla Regia"
          className="hidden sm:flex shrink-0 min-h-12 min-w-12 rounded-lg bg-surface-container-high text-on-surface-variant items-center justify-center active:scale-95 transition"
        >
          <RefreshCw size={15} />
        </button>
      )}

      {/* Fine sessione (solo a sessione avviata: disabilitato in pronta) */}
      {!inPronta && (
        <button
          type="button"
          onClick={onFine}
          className="hidden sm:flex shrink-0 min-h-12 min-w-12 px-1.5 rounded-lg bg-surface-container-high text-on-surface items-center justify-center gap-1 active:scale-95 transition text-[10px] font-bold"
          aria-label="Fine sessione"
          title="Fine"
        >
          <Flag size={13} /> <span className="hidden sm:inline">Fine</span>
        </button>
      )}
      {/* Esci dalla vista live (solo in 'pronta': ripristina header/nav) */}
      {inPronta && onExitPronta && (
        <button
          type="button"
          onClick={onExitPronta}
          className="hidden sm:flex shrink-0 min-h-12 min-w-12 px-2 rounded-lg bg-surface-container-high text-on-surface-variant items-center gap-1 text-[10px] font-bold whitespace-nowrap active:scale-95 transition"
          aria-label="Esci dalla vista cronometro"
        >
          <X size={13} /> Esci
        </button>
      )}

      {/* Azzera */}
      <button
        type="button"
        onClick={onRequestReset}
        aria-label="Azzera sessione"
        className="hidden sm:flex shrink-0 min-h-12 min-w-12 rounded-lg bg-error-container/70 hover:bg-error-container text-on-error-container items-center justify-center active:scale-95 transition"
      >
        <RotateCcw size={15} />
      </button>
      <button
        type="button"
        onClick={undo}
        disabled={undoDepth === 0}
        aria-label="Annulla ultima azione"
        className={`hidden sm:flex shrink-0 min-h-12 min-w-12 rounded-lg items-center justify-center border disabled:opacity-40 ${
          undoPulse > 0 ? 'bg-primary-container text-on-primary border-primary-container' : 'bg-surface-container-high text-on-surface border-outline-variant/60'
        }`}
      >
        <Undo2 size={14} />
      </button>
      <button
        type="button"
        onClick={() => setAzioniAperte(open => !open)}
        aria-label="Altre azioni cronometro"
        aria-expanded={azioniAperte}
        className="sm:hidden shrink-0 min-h-12 min-w-12 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center"
      >
        <MoreHorizontal size={18} />
      </button>
    </div>

    {lanesVisibili.length > 1 && (
      <div className="shrink-0 flex items-center gap-1 px-1 overflow-hidden" aria-label="Vista corsie">
        <button type="button" onClick={() => onFocusCorsia(null)} aria-pressed={corsiaFocus == null} className={`min-h-12 min-w-12 px-2 rounded-md text-[10px] font-bold ${corsiaFocus == null ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>Tutte</button>
        {lanesVisibili.map(lane => (
          <button key={lane.numero} type="button" onClick={() => onFocusCorsia(lane.numero)} aria-pressed={corsiaFocus === lane.numero} className={`min-h-12 min-w-12 px-1.5 rounded-md text-[10px] font-bold ${corsiaFocus === lane.numero ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>C{lane.numero}</button>
        ))}
      </div>
    )}

    {azioniAperte && (
      <div className="absolute right-1 top-11 z-50 flex min-w-52 flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-float sm:hidden">
        {inPronta && (
          <button type="button" onClick={() => { onReloadSync(); setAzioniAperte(false); }} className="min-h-12 rounded-lg px-3 text-left text-sm font-semibold">
            Ricarica composizione
          </button>
        )}
        {!inPronta && (
          <button type="button" onClick={() => { onFine(); setAzioniAperte(false); }} className="min-h-12 rounded-lg px-3 text-left text-sm font-semibold">
            Fine sessione
          </button>
        )}
        {inPronta && onExitPronta && (
          <button type="button" onClick={() => { onExitPronta(); setAzioniAperte(false); }} className="min-h-12 rounded-lg px-3 text-left text-sm font-semibold">
            Esci dalla vista cronometro
          </button>
        )}
        <button type="button" onClick={() => { onRequestReset(); setAzioniAperte(false); }} className="min-h-12 rounded-lg px-3 text-left text-sm font-semibold text-on-error-container">
          Azzera sessione
        </button>
        <button type="button" disabled={undoDepth === 0} onClick={() => { undo(); setAzioniAperte(false); }} className="min-h-12 rounded-lg px-3 text-left text-sm font-semibold disabled:opacity-40">
          Annulla ultima azione
        </button>
      </div>
    )}

    {orientNotice && (
      <div className="orient-notice shrink-0 mx-1.5 mb-1 px-2.5 py-1 rounded-lg bg-warning-container text-on-warning-container text-[12px] font-semibold text-center">
        Ruota il telefono per più spazio
      </div>
    )}

    {s.stato === 'ferma' && !focusLandscape && (
      <div className="shrink-0 mx-1.5 mb-1 px-2.5 py-1.5 rounded-lg bg-warning-container/80 border border-warning/40 text-on-warning-container text-[12px] font-bold text-center uppercase tracking-wide">
        Cronometri fermi
      </div>
    )}

    {/* ============ GRIGLIA CORSI E ATLETI ============ */}
    <div
      ref={gridRef}
      className="flex-1 min-h-0 grid gap-1 px-0.5"
      style={gridStyleVista}
    >
      {inPronta && corsieInVista.every(l => l.atleti.length === 0) && (
        <div className="col-span-full row-span-full min-h-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-outline-variant/70 bg-surface-container-low/50 p-4 text-center">
          <Timer size={28} className="text-on-surface-variant" />
          <div className="max-w-[260px]">
            <p className="font-headline-sm text-headline-sm font-bold text-on-surface">Nessun atleta in vasca</p>
            <p className="mt-1 text-[12px] text-on-surface-variant leading-snug">
              Se hai già impostato le corsie nella Regia, carica la composizione da lì. Altrimenti aggiungi gli atleti alle singole corsie.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onReloadSync}
              className="h-12 px-4 rounded-xl bg-primary text-on-primary font-headline-sm text-label-lg font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-sm"
            >
              <RefreshCw size={17} /> Carica dalla Regia
            </button>
            <button
              type="button"
              onClick={() => onOpenPicker(lanesVisibili[0])}
              className="h-12 px-4 rounded-xl bg-surface-container-high text-on-surface font-headline-sm text-label-lg font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <Plus size={16} /> Aggiungi atleta
            </button>
          </div>
        </div>
      )}
      {!(inPronta && corsieInVista.every(l => l.atleti.length === 0)) && corsieInVista.map(lane => {
        const tileH = laneCellH(lane);
        const tileW = laneCellW();
        const compact = tileH < 68;
        const denseOverview = corsiaFocus == null && tileH < 44;
        // Con corsie strette (griglia a 3+ colonne) il dettaglio completo
        // "C1 · 3/8 · 30s · +5s" non ci sta: resta "C1 · 3/8" e il popup
        // della corsia (tap sull'intestazione) mostra il dettaglio pieno.
        const headerCompatto = tileW < 170;
        return (
          <section
            key={lane.numero}
            className="flex flex-col min-h-0 min-w-0 rounded-xl bg-surface-container-low border border-outline-variant/40 overflow-hidden"
          >
            {/* Intestazione corsia: una riga "C1 · 3/8 · 30s · +5s" */}
            <div className="shrink-0 min-h-11 flex items-stretch bg-surface-container-high/70 text-on-surface">
              <button
                type="button"
                onClick={() => denseOverview ? onFocusCorsia(lane.numero) : onOpenLaneSheet(lane)}
                className="min-w-0 flex-1 min-h-11 px-2 flex items-center gap-1 overflow-hidden text-left"
                aria-label={denseOverview ? `Apri corsia ${lane.numero}` : `Opzioni corsia ${lane.numero}`}
                title={denseOverview ? 'Apri il focus corsia' : 'Opzioni corsia'}
              >
                <span className="font-label-caps text-label-caps font-bold uppercase tracking-wider whitespace-nowrap">
                  C{lane.numero}
                </span>
                {s.serie?.targetLaps != null && (
                  <span className="text-[12px] font-bold text-primary whitespace-nowrap">
                    · {lane.atleti.filter(a => a.fermo || a.laps.length >= (s.serie?.targetLaps ?? Infinity)).length}/{lane.atleti.length}
                  </span>
                )}
                {!headerCompatto && (
                  <>
                    <span className="text-[12px] font-bold text-primary whitespace-nowrap">
                      · {formatRipartenza(lane.ripartenzaCorsia ?? s.ripartenzaGenerale)}
                    </span>
                    {lane.intervalloPartenza != null && lane.intervalloPartenza > 0 && (
                      <span className="text-[12px] font-bold text-on-surface-variant whitespace-nowrap">· +{lane.intervalloPartenza}s</span>
                    )}
                  </>
                )}
                {denseOverview ? <ChevronDown size={14} className="ml-auto shrink-0" /> : <SlidersHorizontal size={14} className="ml-auto shrink-0" />}
              </button>
              {denseOverview && (
                <button
                  type="button"
                  onClick={() => onOpenLaneSheet(lane)}
                  aria-label={`Opzioni corsia ${lane.numero}`}
                  className="h-11 min-w-11 flex items-center justify-center border-l border-outline-variant/40"
                >
                  <SlidersHorizontal size={14} />
                </button>
              )}
            </div>

            {/* Le tessere condividono l'altezza disponibile senza minimi che
                possano spingere la corsia oltre la griglia. */}
            <div
              className={`flex-1 min-h-0 overflow-hidden ${focusLandscape ? 'grid grid-cols-2 p-0' : 'flex flex-col gap-px px-0.5 py-0.5'}`}
              style={focusLandscape ? { gridTemplateRows: `repeat(${Math.ceil(lane.atleti.length / 2)}, minmax(0, 1fr))` } : undefined}
            >
              {lane.atleti.map(a => {
                const tileHEff = Math.max(tileH, 0);
                return (
                <div
                  key={a.id}
                  className="flex min-h-0"
                  style={{ flex: '1 1 0', minHeight: 0 }}
                >
                <AthleteCard
                  session={s}
                  lane={lane}
                  athlete={a}
                  compact={compact}
                  tileH={tileHEff}
                  tileW={tileW}
                  now={now}
                  pronta={inPronta}
                  registerNode={registerNode}
                  onTap={inPronta
                    ? () => onOpenAthleteSheet(lane.numero, a)
                    : () => onCardTap(lane.numero, a.id)}
                  onLongPress={() => onOpenAthleteSheet(lane.numero, a)}
                  onToggleStop={() => onToggleFermo(lane.numero, a.id)}
                  ignoredSignal={ignoredSignals[a.id] ?? 0}
                  interactive={corsiaFocus != null || tileH >= 44}
                />
                </div>
                );
              })}
              {lane.atleti.length === 0 && inPronta && (
                <button
                  type="button"
                  onClick={() => onOpenPicker(lane)}
                  className="flex-1 min-h-[44px] rounded-lg border border-dashed border-outline-variant text-on-surface-variant text-[12px] font-bold uppercase tracking-wide flex items-center justify-center gap-1 active:scale-[0.98] transition"
                >
                  <Plus size={13} /> Aggiungi atleta
                </button>
              )}
              {lane.atleti.length === 0 && !inPronta && (
                <div className="flex-1 flex items-center justify-center text-[12px] text-on-surface-variant font-semibold uppercase">
                  Corsia vuota
                </div>
              )}
            </div>

            {inPronta && lane.atleti.length > 0 && !nascondiControlliPronta && (
              <button
                type="button"
                onClick={() => onOpenPicker(lane)}
                className="shrink-0 h-12 mx-1 mb-1 rounded-lg bg-surface-container text-on-surface text-[12px] font-bold uppercase tracking-wide flex items-center justify-center gap-1 active:scale-[0.98] transition"
              >
                <Plus size={12} /> Atleta
              </button>
            )}
          </section>
        );
      })}

      {inPronta && s.lanes.length < MAX_LANES && !nascondiControlliPronta && !(inPronta && lanesVisibili.every(l => l.atleti.length === 0)) && (
        <button
          type="button"
          onClick={addLane}
          className="min-h-[64px] rounded-xl border-2 border-dashed border-outline-variant/70 text-on-surface-variant font-bold text-xs uppercase tracking-wide flex flex-col items-center justify-center gap-1 active:scale-[0.98] transition"
        >
          <Plus size={18} /> Corsia
        </button>
      )}
    </div>

    {/* ============ BARRA INFERIORE ============ */}
    <div
      ref={bottomBarRef}
      className={`shrink-0 flex items-stretch gap-1 px-1 ${focusLandscape ? 'pt-0' : 'pt-1'}`}
      style={{ paddingBottom: focusLandscape ? '0px' : 'max(0.25rem, var(--safe-bottom, 0px))' }}
    >
      {hasNextSerie && (
        <button type="button" onClick={onNextSerie} className="min-w-0 px-2 min-h-12 rounded-lg bg-tertiary-container text-on-tertiary-container font-bold text-[10px] leading-tight">
          SERIE<br />SUCC.
        </button>
      )}
      {s.stato === 'in_corso' ? (
        <>
          <button
            type="button"
            onClick={onLapGenerale}
            className="flex-1 min-h-12 rounded-lg bg-secondary text-on-secondary font-headline-sm text-[12px] font-bold flex items-center justify-center gap-1 active:scale-[0.97] transition shadow-sm whitespace-nowrap"
          >
            <Flag size={16} /> LAP TUTTI
          </button>
          <button
            type="button"
            {...stopBtnHandlers}
            className="relative flex-1 min-h-12 rounded-lg bg-surface-container-high text-on-surface font-headline-sm text-[12px] font-bold flex items-center justify-center gap-1 active:scale-[0.97] transition border border-outline-variant/60 shadow-sm whitespace-nowrap overflow-hidden"
          >
            {stopHold && (
              <svg aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                <rect x="1.5" y="1.5" width="97" height="97" rx="8" fill="none" stroke="var(--color-primary)" strokeWidth="3" pathLength={100} strokeDasharray={100} strokeDashoffset={0} style={{ transition: 'stroke-dashoffset 600ms linear' }} />
              </svg>
            )}
            <OctagonX size={19} /> STOP
          </button>
        </>
      ) : s.stato === 'ferma' ? (
        <>
          <button
            type="button"
            onClick={onResume}
            className="flex-1 min-h-12 rounded-lg bg-primary text-on-primary font-headline-sm text-sm font-bold flex items-center justify-center gap-1 active:scale-[0.97] transition shadow-sm whitespace-nowrap"
          >
            <Play size={20} /> RIPRENDI
          </button>
          <button
            type="button"
            onClick={onFine}
            className="flex-1 min-h-12 rounded-lg bg-secondary text-on-secondary font-headline-sm text-sm font-bold flex items-center justify-center gap-1 active:scale-[0.97] transition shadow-sm whitespace-nowrap"
          >
            <Flag size={19} /> FINE
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={onVia}
          className="flex-1 min-h-[52px] rounded-lg bg-primary text-on-primary font-headline-sm text-base font-bold flex items-center justify-center gap-2 active:scale-[0.97] transition shadow-sm disabled:opacity-60 whitespace-nowrap"
        >
          <Play size={22} fill="currentColor" /> {s.t0 != null ? 'RIPRENDI SESSIONE' : 'AVVIA CRONOMETRO'}
        </button>
      )}

    </div>

    {overlays}
    {sheetNode}
    {summaryNode}
  </div>
  );
};
