import { useCallback, useEffect, useRef, useState } from 'react';

export interface SplitResizeOptions {
  /** Percentuale minima del pannello destro. */
  min?: number;
  /** Percentuale massima del pannello destro. */
  max?: number;
  /** Percentuale iniziale quando non c'è un valore salvato. */
  defaultPercent?: number;
}

export interface SplitResize<T extends HTMLElement = HTMLDivElement> {
  /** Percentuale corrente del pannello destro. */
  percent: number;
  containerRef: React.RefObject<T>;
  onPointerDown: (e: React.PointerEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Split-screen ridimensionabile per desktop: il divisore regola la larghezza
 * del pannello destro (percentuale del contenitore). La preferenza è salvata
 * in localStorage con limiti min/max sempre applicati.
 */
export function useSplitResize<T extends HTMLElement = HTMLDivElement>(storageKey: string, opts: SplitResizeOptions = {}): SplitResize<T> {
  const min = opts.min ?? 22;
  const max = opts.max ?? 55;
  const defaultPercent = opts.defaultPercent ?? 34;

  const [percent, setPercent] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const n = raw != null ? Number(raw) : NaN;
      if (Number.isFinite(n)) return clamp(n, min, max);
    } catch { /* noop */ }
    return defaultPercent;
  });

  const containerRef = useRef<T>(null);
  const percentRef = useRef(percent);
  useEffect(() => { percentRef.current = percent; }, [percent]);

  const applica = useCallback((p: number) => {
    const clamped = clamp(p, min, max);
    setPercent(clamped);
    try { localStorage.setItem(storageKey, String(Math.round(clamped))); } catch { /* noop */ }
  }, [storageKey, min, max]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = containerRef.current;
    if (!el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const applicaX = (clientX: number) => applica(((rect.right - clientX) / rect.width) * 100);
    const onMove = (ev: PointerEvent) => applicaX(ev.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [applica]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Il divisore separa pannello sinistro (contenuto) e destro (controlli):
    // freccia sinistra allarga il pannello destro, freccia destra lo restringe.
    if (e.key === 'ArrowLeft') { e.preventDefault(); applica(percentRef.current + 2); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); applica(percentRef.current - 2); }
    else if (e.key === 'Home') { e.preventDefault(); applica(min); }
    else if (e.key === 'End') { e.preventDefault(); applica(max); }
  }, [applica, min, max]);

  return { percent, containerRef, onPointerDown, onKeyDown };
}
