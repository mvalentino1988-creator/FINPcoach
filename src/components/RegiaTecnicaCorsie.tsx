import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../data/AppContext';
import {
  ChevronDown,
  ChevronUp,
  Minus,
  MoreHorizontal,
  Play,
  Plus,
  Printer,
  Search,
  Sliders,
  Trash2,
  UserCheck,
  Waves,
  X,
} from 'lucide-react';
import { IndicatoreCodici } from './IndicatoreCodici';
import { RegiaNonAssegnati } from './RegiaNonAssegnati';
import { RegiaCorsiaCard } from './RegiaCorsiaCard';
import { RegiaSheetAtleta } from './RegiaSheetAtleta';
import { stampaRegiaCorsie } from './regiaStampa';
import { FINPStorage } from '../data/storage';
import { ParserScheda } from '../domain/parserScheda';
import { formattaData, todayISO } from '../domain/dateUtils';
import { presentiEffettiviInData } from '../domain/assenze';
import { generaCodiciSeduta } from '../domain/generatoreCodiciSeduta';
import { CodiceAllenamentoKey } from '../types';
import {
  EsercizioSerie,
  STILE_SERIE_KEYS,
  STILE_SERIE_MAP,
  serieDaTesto,
} from '../domain/pianoSerieCronometro';
import {
  profiloEsercizioCorsia,
  passoMedioCorsia,
} from '../domain/composizioneCorsie';
import {
  AssegnazioneVasca,
  applicaSuggerimento,
  assegnaAtleta,
  allineaConParametri,
  atletiAssegnati,
  atletiNonAssegnati,
  conData,
  corsiaPerNumero,
  MAX_ATLETI_CORISIA,
  MAX_CORISIE,
  nuovaAssegnazione,
  NUMERO_CORISIE_DEFAULT,
  rimuoviDaCorsia,
  svuotaCorsie,
} from '../domain/assegnazioneVasca';
import { useSessioneVasca, sessioneBloccaRegia, vaiAVistaVasca } from '../lib/vascaSessione';

const CODICI_VALIDI = new Set<CodiceAllenamentoKey>(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'D']);

const LONG_PRESS_MS = 500;
const DISTANZE_FOCUS = [25, 50, 100, 200] as const;
const ZONE_FOCUS: CodiceAllenamentoKey[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'D'];

function passoLabel(centesimi: number): string {
  const secondi = Math.floor(centesimi / 100);
  return `${Math.floor(secondi / 60)}'${String(secondi % 60).padStart(2, '0')}"`;
}

export function assegnaPrioritaCorsieLaterali(
  assegnazione: AssegnazioneVasca,
  atletiPrioritari: Iterable<number>,
  maxPerCorsia: number
): AssegnazioneVasca {
  const prioritari = new Set(atletiPrioritari);
  const corsie = assegnazione.corsie.map(corsia => ({ ...corsia, atletiIds: [...corsia.atletiIds] }));
  const estremi = new Set([1, assegnazione.numeroCorsie]);
  const laterali = corsie
    .filter(corsia => !corsia.bloccata && estremi.has(corsia.numero))
    .sort((a, b) => a.atletiIds.length - b.atletiIds.length || a.numero - b.numero);
  const capacita = Math.max(1, Math.round(maxPerCorsia));

  for (const atletaId of prioritari) {
    const origine = corsie.find(corsia => !corsia.bloccata && corsia.atletiIds.includes(atletaId));
    if (!origine || estremi.has(origine.numero)) continue;
    const destinazione = laterali.find(corsia =>
      corsia.atletiIds.length < capacita || corsia.atletiIds.some(id => !prioritari.has(id))
    );
    if (!destinazione) continue;

    origine.atletiIds.splice(origine.atletiIds.indexOf(atletaId), 1);
    if (destinazione.atletiIds.length >= capacita) {
      let sostituto = -1;
      for (let i = destinazione.atletiIds.length - 1; i >= 0; i--) {
        if (!prioritari.has(destinazione.atletiIds[i])) {
          sostituto = i;
          break;
        }
      }
      if (sostituto < 0) continue;
      origine.atletiIds.push(destinazione.atletiIds.splice(sostituto, 1)[0]);
    }
    destinazione.atletiIds.push(atletaId);
  }

  return { ...assegnazione, corsie };
}

export const RegiaTecnicaCorsie: React.FC = () => {
  const {
    atleti, tempi, condizioni, micro, meso, stagione, assenze,
    assegnazioneVasca, salvaAssegnazioneVasca,
    parametriOggi, impostaOverrideSeduta,
  } = useApp();

  const oggi = todayISO();
  const vascaMetri: 25 | 50 = stagione?.vascaMetri === 25 ? 25 : 50;
  const sessione = useSessioneVasca();
  const bloccata = sessioneBloccaRegia(sessione);
  const [, setWorkoutVersion] = useState(0);
  const suggerisciAlFocus = useRef(false);
  useEffect(() => {
    const aggiorna = () => setWorkoutVersion(v => v + 1);
    window.addEventListener('finp:workout-updated', aggiorna);
    return () => window.removeEventListener('finp:workout-updated', aggiorna);
  }, []);

  const [precedente, setPrecedente] = useState<AssegnazioneVasca | null>(null);
  if (assegnazioneVasca && assegnazioneVasca.data !== oggi && precedente !== assegnazioneVasca) {
    setPrecedente(assegnazioneVasca);
  }
  const [selezionato, setSelezionato] = useState<number | null>(null);
  const [sheetAtleta, setSheetAtleta] = useState<{ id: number; corsia: number | null } | null>(null);
  const [ricerca, setRicerca] = useState('');
  const [nonPresentiAperto, setNonPresentiAperto] = useState(false);
  const [trayAperto, setTrayAperto] = useState(false);
  const [intensitaAperta, setIntensitaAperta] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [presentiPopup, setPresentiPopup] = useState(false);
  const [ricercaPresenti, setRicercaPresenti] = useState('');
  const [confermaSvuota, setConfermaSvuota] = useState(false);
  const [avvisoCapacita, setAvvisoCapacita] = useState<string | null>(null);
  // Limite atleti per corsia per il suggerimento (default 10, configurabile).
  const [maxPerCorsia, setMaxPerCorsia] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('finp_regia_max_per_lane'));
      return Number.isFinite(v) && v > 0 ? Math.min(v, MAX_ATLETI_CORISIA) : 10;
    } catch { return 10; }
  });
  const workoutOggi = FINPStorage.getCustomWorkouts().find(w =>
    w.data === formattaData(oggi) || w.data === oggi
  );
  const testoSchedaOggi = workoutOggi?.testo ?? '';
  const eserciziScheda = useMemo(() => {
    return testoSchedaOggi ? serieDaTesto(testoSchedaOggi) : [];
  }, [testoSchedaOggi]);
  const [idEsercizioScheda, setIdEsercizioScheda] = useState(eserciziScheda[0]?.id ?? 'nessuno');
  const [stileRapido, setStileRapido] = useState<(typeof STILE_SERIE_KEYS)[number]>('SL');
  const [distanzaRapida, setDistanzaRapida] = useState<number>(100);
  const [zonaRapida, setZonaRapida] = useState<CodiceAllenamentoKey>('B1');
  const [ripetizioniRapida, setRipetizioniRapida] = useState<number | null>(null);
  const esercizioSchedaSelezionato = eserciziScheda.find(e => e.id === idEsercizioScheda);
  const esercizioTarget = useMemo<EsercizioSerie | null>(
    () => idEsercizioScheda === 'manuale'
      ? {
        id: 'manuale-regia',
        nome: `${ripetizioniRapida ? `${ripetizioniRapida}×` : ''}${distanzaRapida} ${stileRapido} ${zonaRapida}`,
        stileSerie: stileRapido,
        stile: STILE_SERIE_MAP[stileRapido],
        distanzaMetri: distanzaRapida,
        ripetizioni: ripetizioniRapida ?? undefined,
        codice: zonaRapida,
        fonte: 'manuale',
      }
      : esercizioSchedaSelezionato ?? null,
    [distanzaRapida, esercizioSchedaSelezionato, idEsercizioScheda, ripetizioniRapida, stileRapido, zonaRapida]
  );

  useEffect(() => {
    const onFocusRapido = (event: Event) => {
      const detail = (event as CustomEvent<{
        stile: (typeof STILE_SERIE_KEYS)[number];
        distanzaMetri: number;
        codice?: string;
        ripetizioni?: number;
      }>).detail;
      if (!detail || !STILE_SERIE_KEYS.includes(detail.stile) || !Number.isFinite(detail.distanzaMetri)) return;
      setIdEsercizioScheda('manuale');
      setStileRapido(detail.stile);
      setDistanzaRapida(detail.distanzaMetri);
      setRipetizioniRapida(detail.ripetizioni != null && Number.isFinite(detail.ripetizioni) ? detail.ripetizioni : null);
      suggerisciAlFocus.current = true;
      const codice = ZONE_FOCUS.find(z => z === detail.codice);
      if (codice) setZonaRapida(codice);
    };
    window.addEventListener('finp:regia-focus', onFocusRapido);
    return () => window.removeEventListener('finp:regia-focus', onFocusRapido);
  }, []);

  const lpTimer = useRef<number | null>(null);
  const lpFired = useRef(false);

  // Assegnazione "corrente" solo se di oggi; altrimenti la creiamo qui sotto.
  const corrente = assegnazioneVasca && assegnazioneVasca.data === oggi ? assegnazioneVasca : null;

  const presentiIds = useMemo(
    () => presentiEffettiviInData(oggi, atleti, assenze, parametriOggi.atletiPresentiIds),
    [parametriOggi.atletiPresentiIds, atleti, assenze, oggi]
  );
  const presentiSet = useMemo(() => new Set(presentiIds), [presentiIds]);

  // Inizializzazione: nessuna assegnazione automatica (corsie vuote, tutti i
  // presenti nei "Non assegnati"). Se c'è un'assegnazione di ieri la scartiamo
  // ma la teniamo disponibile come offerta di riuso.
  useEffect(() => {
    if (assegnazioneVasca == null) {
      salvaAssegnazioneVasca(
        nuovaAssegnazione(oggi, vascaMetri, parametriOggi.numeroCorsie ?? NUMERO_CORISIE_DEFAULT, presentiIds)
      );
      return;
    }
    if (assegnazioneVasca.data !== oggi) {
      salvaAssegnazioneVasca(
        nuovaAssegnazione(oggi, vascaMetri, parametriOggi.numeroCorsie ?? NUMERO_CORISIE_DEFAULT, presentiIds)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assegnazioneVasca?.data, oggi]);

  const update = useCallback((fn: (a: AssegnazioneVasca) => AssegnazioneVasca | null) => {
    if (!corrente || bloccata) return;
    const next = fn(corrente);
    if (next && next !== corrente) salvaAssegnazioneVasca(next);
  }, [bloccata, corrente, salvaAssegnazioneVasca]);

  // numeroCorsie e presenti si scrivono nei parametri del giorno (override di
  // oggi); l'AppContext allinea automaticamente l'assegnazione.
  const scriviParametri = (patch: { numeroCorsie?: number; atletiPresentiIds?: number[] }) => {
    if (bloccata) return;
    impostaOverrideSeduta(oggi, { ...parametriOggi, ...patch });
  };

  const cambiaNumeroCorsie = (delta: number) => {
    const n = Math.max(1, Math.min(MAX_CORISIE, (corrente?.numeroCorsie ?? parametriOggi.numeroCorsie ?? NUMERO_CORISIE_DEFAULT) + delta));
    scriviParametri({ numeroCorsie: n });
  };

  const togglePresente = (atletaId: number) => {
    const base = new Set(presentiIds);
    if (base.has(atletaId)) base.delete(atletaId);
    else base.add(atletaId);
    scriviParametri({ atletiPresentiIds: atleti.map(a => a.id).filter(id => base.has(id)) });
  };

  const microCorrente = useMemo(
    () => micro.find(m => m.inizio <= oggi && m.fine >= oggi) ?? micro[0] ?? null,
    [micro, oggi]
  );
  const mesoCorrente = useMemo(
    () => (microCorrente ? meso.find(me => me.id === microCorrente.mesocicloId) ?? null : null),
    [meso, microCorrente]
  );
  const codiciFocus = useMemo(
    () => generaCodiciSeduta({
      fase: mesoCorrente?.fase ?? 'PREPARAZIONE_GENERALE',
      tipoMicro: microCorrente?.tipo ?? 'CARICO',
      condizioni: condizioni.filter(c => c.attiva),
    }).codici,
    [mesoCorrente, microCorrente, condizioni]
  );

  const sedutaOggi = (() => {
    const dataIt = formattaData(oggi);
    const workout = FINPStorage.getCustomWorkouts().find(
      w => w.data === dataIt || w.data === oggi
    );
    if (!workout) return null;
    const serie = ParserScheda.parseSerie(workout.testo);
    const volume = workout.metriTotali || ParserScheda.calcolaMetriDaTesto(workout.testo);
    const ripartizione: Partial<Record<CodiceAllenamentoKey, number>> = {};
    for (const s of serie) {
      const codice = s.codice as CodiceAllenamentoKey;
      if (!CODICI_VALIDI.has(codice)) continue;
      ripartizione[codice] = (ripartizione[codice] ?? 0) + s.metriTotali;
    }
    const codiciStrutturati = (workout.codici ?? []).filter((c): c is CodiceAllenamentoKey => CODICI_VALIDI.has(c as CodiceAllenamentoKey));
    if (serie.length === 0 && codiciStrutturati.length > 0 && volume > 0) {
      const quota = Math.round(volume / codiciStrutturati.length);
      for (const codice of codiciStrutturati) ripartizione[codice] = quota;
    }
    return { volume, ripartizione };
  })();

  // ---------- Dati derivati ----------

  const assegnati = useMemo(() => (corrente ? atletiAssegnati(corrente) : new Set<number>()), [corrente]);
  const nonAssegnati = useMemo(() => {
    if (!corrente) return [];
    const q = ricerca.trim().toLowerCase();
    return atletiNonAssegnati(corrente, atleti).filter(a =>
      !q || a.cognome.toLowerCase().includes(q) || a.nome.toLowerCase().includes(q)
    );
  }, [corrente, atleti, ricerca]);
  const nonPresenti = useMemo(
    () => atleti.filter(a => !presentiSet.has(a.id)),
    [atleti, presentiSet]
  );
  const atletaPerId = useMemo(() => new Map(atleti.map(a => [a.id, a])), [atleti]);

  // ---------- Interazioni tocco ----------

  const startLongPress = (id: number, corsia: number | null) => {
    lpFired.current = false;
    lpTimer.current = window.setTimeout(() => {
      lpFired.current = true;
      setSelezionato(null);
      setSheetAtleta({ id, corsia });
    }, LONG_PRESS_MS);
  };
  const cancelLongPress = () => {
    if (lpTimer.current != null) {
      window.clearTimeout(lpTimer.current);
      lpTimer.current = null;
    }
  };

  const onTapAtleta = (id: number) => {
    if (lpFired.current) {
      lpFired.current = false;
      return;
    }
    if (bloccata) return;
    setSelezionato(prev => (prev === id ? null : id));
  };

  const onTapCorsia = (numero: number) => {
    if (selezionato == null || bloccata || !corrente) return;
    update(a => assegnaAtleta(a, selezionato, numero));
    setSelezionato(null);
  };

  // Drag & drop (desktop): trascina una riga atleta verso una corsia o verso
  // l'area "Non assegnati" per rimuoverla.
  const onDropAtleta = (e: React.DragEvent, corsiaNumero: number | null) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/x-finp-atleta');
    const id = Number(raw);
    if (!Number.isFinite(id) || bloccata || !corrente) return;
    if (corsiaNumero == null) {
      if (!assegnati.has(id)) return;
      update(a => rimuoviDaCorsia(a, id));
    } else {
      update(a => assegnaAtleta(a, id, corsiaNumero));
    }
  };

  const stampa = () => {
    if (!corrente) return;
    stampaRegiaCorsie({
      corrente,
      atletaPerId,
      assegnatiCount: assegnati.size,
      presentiCount: presentiIds.length,
      vascaMetri,
      oggi,
    });
  };

  // Capacita' utile del suggerimento: solo corsie non bloccate contano.
  const corsieNonBloccate = corrente?.corsie.filter(c => !c.bloccata).length ?? 0;
  const capacita = corsieNonBloccate * maxPerCorsia;
  const suggerisci = useCallback(() => {
    if (!corrente) return;
    if (corrente.corsie.some(c => c.atletiIds.length > 0) &&
      !window.confirm('Vuoi applicare il nuovo suggerimento? Le corsie attuali resteranno invariate se annulli.')) return;
    const candidati = atleti.filter(a => presentiSet.has(a.id)).length;
    if (candidati > capacita) {
      setAvvisoCapacita(`Presenti (${candidati}) oltre la capacità (${capacita}): ${candidati - capacita} resteranno non assegnati.`);
    } else {
      setAvvisoCapacita(null);
    }
    const prioritari = atleti
      .filter(atleta => presentiSet.has(atleta.id) && (
        atleta.classeS === 11 ||
        condizioni.some(c => c.atletaId === atleta.id && c.attiva &&
          /non ved|cec|tapp|mobil|spost|ausili|accompagn|supporto/i.test(`${c.descrizione} ${c.limitazioni}`)
        )
      ))
      .map(atleta => atleta.id);
    update(a => assegnaPrioritaCorsieLaterali(
      applicaSuggerimento(
        a,
        atleti,
        tempi,
        maxPerCorsia,
        esercizioTarget
          ? { stile: esercizioTarget.stile, distanzaMetri: esercizioTarget.distanzaMetri, vascaMetri }
          : null
      ),
      prioritari,
      maxPerCorsia
    ));
  }, [atleti, capacita, condizioni, corrente, esercizioTarget, maxPerCorsia, presentiSet, setAvvisoCapacita, tempi, update, vascaMetri]);

  useEffect(() => {
    if (!suggerisciAlFocus.current) return;
    suggerisciAlFocus.current = false;
    if (!corrente || corrente.corsie.some(c => c.atletiIds.length > 0)) return;
    const timer = window.setTimeout(suggerisci, 0);
    return () => window.clearTimeout(timer);
  }, [corrente, suggerisci]);

  const cambiaMaxPerCorsia = (v: number) => {
    const n = Math.max(1, Math.min(MAX_ATLETI_CORISIA, v));
    setMaxPerCorsia(n);
    try { localStorage.setItem('finp_regia_max_per_lane', String(n)); } catch { /* noop */ }
  };

  const ripristinaPrecedente = () => {
    if (!precedente) return;
    const riusata = allineaConParametri(
      conData(precedente, oggi),
      vascaMetri,
      corrente?.numeroCorsie ?? parametriOggi.numeroCorsie ?? NUMERO_CORISIE_DEFAULT,
      presentiIds
    );
    salvaAssegnazioneVasca(riusata);
    setPrecedente(null);
  };

  // ---------- Render ----------

  if (!corrente) return null;


  const numeroCorsie = corrente.numeroCorsie;
  const sheetAtletaObj = sheetAtleta
    ? atletaPerId.get(sheetAtleta.id) ?? null
    : null;
  const sheetCorsia = sheetAtleta?.corsia != null ? corsiaPerNumero(corrente, sheetAtleta.corsia) : null;

  return (
    <div className={`regia-screen flex flex-1 min-h-0 flex-col gap-1.5 overflow-y-auto overscroll-contain${bloccata ? ' regia-bloccata' : ''}`}>
      {/* Barra unica compatta: data, assegnati, LIVE */}
      <div className="regia-head shrink-0 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-headline-sm text-headline-sm font-bold text-on-surface min-w-0">
            Regia · Vasca {vascaMetri} m
          </span>
          <span className="regia-date font-label-caps text-[12px] text-on-surface-variant uppercase shrink-0">
            {formattaData(oggi)}
          </span>
          {bloccata && (
            <span className="ds-chip shrink-0" style={{ backgroundColor: 'color-mix(in srgb, var(--color-status-live) 12%, transparent)', color: 'var(--color-status-live)', border: '1px solid color-mix(in srgb, var(--color-status-live) 30%, transparent)' }}>
              LIVE
            </span>
          )}
        </div>
        <span className="ds-chip ds-chip-neutral shrink-0">
          {assegnati.size}/{presentiIds.length} assegnati
        </span>
      </div>

      {/* Banner sessione in corso: composizione in sola lettura */}
      {bloccata && (
        <div className="regia-banner shrink-0 flex items-center justify-between gap-2 rounded-xl bg-warning-container/60 border border-warning/40 px-3 py-2">
          <span className="font-label-caps text-[12px] font-bold text-on-warning-container uppercase tracking-wide">
            Sessione in corso — composizione in sola lettura
          </span>
          <button
            type="button"
            onClick={() => vaiAVistaVasca('cronometro')}
            className="flex items-center gap-1 px-3 min-h-[48px] rounded-lg bg-primary text-on-primary text-[12px] font-bold shrink-0"
          >
            <Play size={14} /> Cronometro
          </button>
        </div>
      )}

      {/* Offerta di riuso della composizione di ieri */}
      {precedente && !bloccata && (
        <div className="shrink-0 flex items-center justify-between gap-2 rounded-xl bg-primary-fixed/50 border border-primary/30 px-3 py-2">
          <span className="font-label-caps text-[12px] font-bold text-on-primary-fixed-variant uppercase tracking-wide">
            Composizione del {formattaData(precedente.data)} disponibile
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={ripristinaPrecedente}
              className="px-3 min-h-[48px] rounded-lg bg-primary text-on-primary text-[12px] font-bold"
            >
              Usa
            </button>
            <button
              type="button"
              onClick={() => setPrecedente(null)}
              className="px-3 min-h-[48px] rounded-lg bg-surface-container text-on-surface-variant text-[12px] font-bold"
            >
              No
            </button>
          </div>
        </div>
      )}

      {/* Barra comandi su UNA riga: stepper, Suggerisci, menu ⋯ (Svuota e
          le altre azioni secondarie stanno nel menu per non andare a capo). */}
      <section className="shrink-0 rounded-xl bg-surface-container-low p-2 space-y-1.5" aria-label="Focus esercizio Regia">
        <div className="flex items-center gap-1.5">
          <label htmlFor="regia-esercizio-scheda" className="font-label-caps text-[12px] uppercase font-bold text-on-surface-variant shrink-0">Focus</label>
          <select
            id="regia-esercizio-scheda"
            value={idEsercizioScheda}
            onChange={e => { setIdEsercizioScheda(e.target.value); if (e.target.value !== 'manuale') setRipetizioniRapida(null); }}
            className="min-w-0 flex-1 min-h-12 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 text-[12px] font-bold text-on-surface"
          >
            <option value="nessuno">Nessun focus · profilo generale</option>
            {eserciziScheda.map((es, i) => <option key={`${es.id}-${i}`} value={es.id}>{es.nome} · scheda</option>)}
            <option value="manuale">Imposta focus rapido…</option>
          </select>
        </div>
        {idEsercizioScheda === 'manuale' && (
          <div className="space-y-1.5">
            {ripetizioniRapida != null && (
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="ds-chip ds-chip-blue">
                  Serie riconosciuta: {ripetizioniRapida}×{distanzaRapida} m {stileRapido} {zonaRapida}
                </span>
              </div>
            )}
            <div className="grid grid-cols-3 gap-1.5">
              <label className="sr-only" htmlFor="regia-focus-stile">Stile</label>
              <select id="regia-focus-stile" value={stileRapido} onChange={e => setStileRapido(e.target.value as (typeof STILE_SERIE_KEYS)[number])} className="min-h-12 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 text-[12px] font-bold">
                {STILE_SERIE_KEYS.map(stile => <option key={stile} value={stile}>{stile}</option>)}
              </select>
              <label className="sr-only" htmlFor="regia-focus-distanza">Distanza</label>
              <select id="regia-focus-distanza" value={distanzaRapida} onChange={e => setDistanzaRapida(Number(e.target.value))} className="min-h-12 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 text-[12px] font-bold">
                {DISTANZE_FOCUS.map(d => <option key={d} value={d}>{d} m</option>)}
              </select>
              <label className="sr-only" htmlFor="regia-focus-zona">Zona</label>
              <select id="regia-focus-zona" value={zonaRapida} onChange={e => setZonaRapida(e.target.value as CodiceAllenamentoKey)} className="min-h-12 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 text-[12px] font-bold">
                {ZONE_FOCUS.map(z => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
          </div>
        )}
        {esercizioTarget && (
          <div className="flex flex-wrap gap-1.5" aria-live="polite">
            {corrente.corsie.map(c => {
              const atletiCorsia = c.atletiIds.map(id => atletaPerId.get(id)).filter((a): a is NonNullable<typeof a> => !!a);
              const focus = { ...esercizioTarget, vascaMetri };
              const profili = atletiCorsia.map(a => profiloEsercizioCorsia(a, tempi, focus));
              const passo = passoMedioCorsia(c.atletiIds, new Map(profili.map(p => [p.atletaId, p])));
              const stimati = profili.filter(p => p.fontePasso === 'generale' || p.fontePasso === 'classe').length;
              const senzaTempi = profili.filter(p => p.fontePasso === 'senza_tempi').length;
              const classi = [...new Set(profili.map(p => p.classeFINP).filter((x): x is string => x != null))].join(' · ');
              return (
                <span key={c.numero} className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-1 text-[12px] font-semibold text-on-surface">
                  C{c.numero}: {passo == null ? '—' : `~${passoLabel(passo)}/100m`}
                  {stimati > 0 && <span className="rounded bg-warning-container px-1 text-on-warning-container">passo stimato</span>}
                  {senzaTempi > 0 && <span className="rounded bg-surface-container px-1 text-on-surface-variant">senza tempi {senzaTempi}</span>}
                  {classi && <span className="text-[10px] text-on-surface-variant">{classi}</span>}
                </span>
              );
            })}
          </div>
        )}
      </section>
      <div className="regia-commands relative z-30 shrink-0 flex items-center gap-1.5 flex-nowrap">
        {/* Stepper corsie: altezza contenuta, i bottoni restano >= 40px touch */}
        <div className="flex items-center rounded-lg bg-surface-container p-0.5 shadow-sm">
          <button
            type="button"
            disabled={bloccata || numeroCorsie <= 1}
            onClick={() => cambiaNumeroCorsie(-1)}
            aria-label="Riduci corsie"
            className="w-12 h-12 rounded-md flex items-center justify-center text-on-surface disabled:opacity-40"
          >
            <Minus size={15} />
          </button>
          <span className="px-1 font-headline-sm text-[13px] font-bold text-on-surface min-w-[3ch] text-center">
            {numeroCorsie}
          </span>
          <button
            type="button"
            disabled={bloccata || numeroCorsie >= MAX_CORISIE}
            onClick={() => cambiaNumeroCorsie(1)}
            aria-label="Aumenta corsie"
            className="w-12 h-12 rounded-md flex items-center justify-center text-on-surface disabled:opacity-40"
          >
            <Plus size={15} />
          </button>
        </div>
        <span className="font-label-caps text-[12px] uppercase text-on-surface-variant font-bold">corsie</span>

        <button
          type="button"
          disabled={bloccata}
          onClick={suggerisci}
          aria-label="Suggerisci cambio corsia, con conferma"
          className="flex items-center gap-1 px-3 min-h-[48px] rounded-lg bg-primary-fixed text-on-primary-fixed-variant text-[12px] font-bold disabled:opacity-50"
        >
          <Sliders size={14} /> {corrente?.corsie.some(c => c.atletiIds.length > 0) ? 'Suggerisci cambio' : 'Disponi presenti'}
        </button>
        <div className="relative ml-auto shrink-0">
          <button
            type="button"
            onClick={() => { setMenuOpen(v => !v); setTrayAperto(false); }}
            aria-expanded={menuOpen}
            aria-label="Opzioni regia"
            className={`flex items-center justify-center w-12 h-12 rounded-lg transition ${menuOpen ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}
          >
            <MoreHorizontal size={18} />
          </button>
          {menuOpen && (
            <>
              <button type="button" aria-label="Chiudi menu" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 cursor-default" />
              <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-60 rounded-xl border border-outline-variant bg-surface-container-lowest shadow-pop p-1.5">
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setConfermaSvuota(true); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-error hover:bg-error-container/40">
                  <Trash2 size={15} /> Svuota tutte le corsie
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); stampa(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Printer size={15} className="text-primary" /> Stampa composizione
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setIntensitaAperta(true); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Waves size={15} className="text-primary" /> Intensità e focus
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setPresentiPopup(true); setRicercaPresenti(''); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <UserCheck size={15} className="text-primary" /> Presenti di oggi…
                </button>
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); vaiAVistaVasca('cronometro'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-bold text-on-surface hover:bg-surface-container-low">
                  <Play size={15} className="text-primary" /> Vai al cronometro
                </button>
                <div className="my-1 border-t border-outline-variant/50" />
                <div className="px-3 py-1.5">
                  <span className="block font-label-caps text-[12px] uppercase text-on-surface-variant font-bold mb-1">Limite per corsia (suggerisci)</span>
                  <div className="flex items-center gap-1">
                    {[8, 10, 12].map(v => (
                      <button key={v} type="button" onClick={() => cambiaMaxPerCorsia(v)} className={`flex-1 min-h-[44px] rounded-lg text-[12px] font-bold ${maxPerCorsia === v ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Avviso capacita' */}
      {avvisoCapacita && (
        <div className="shrink-0 flex items-center justify-between gap-2 rounded-xl bg-warning-container/60 border border-warning/40 px-3 py-2">
          <span className="font-label-caps text-[12px] font-bold text-on-warning-container uppercase tracking-wide">{avvisoCapacita}</span>
          <button type="button" onClick={() => setAvvisoCapacita(null)} aria-label="Chiudi avviso" className="w-12 h-12 flex items-center justify-center shrink-0">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Non assegnati: tray comprimibile con ricerca */}
      <div className="shrink-0 rounded-xl bg-surface-container-low shadow-sm border border-outline-variant/30 overflow-hidden">
        <button
          type="button"
          onClick={() => setTrayAperto(v => !v)}
          aria-expanded={trayAperto}
          className="regia-tray-btn w-full flex items-center justify-between gap-2 px-3 min-h-[48px]"
        >
          <span className="flex items-center gap-2 font-label-caps text-[12px] uppercase text-on-surface-variant font-bold">
            <UserCheck size={15} className="text-primary" />
            Non assegnati · {nonAssegnati.length}
          </span>
          {trayAperto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {trayAperto && (
          <div className="px-2.5 pb-2.5">
            <RegiaNonAssegnati
              nonAssegnati={nonAssegnati}
              ricerca={ricerca}
              onRicerca={setRicerca}
              bloccata={bloccata}
              selezionato={selezionato}
              onTapAtleta={onTapAtleta}
              onLongPressStart={id => startLongPress(id, null)}
              onLongPressEnd={cancelLongPress}
              tuttiPresentiAssegnati={atletiNonAssegnati(corrente, atleti).length === 0}
              nonPresenti={nonPresenti}
              nonPresentiAperto={nonPresentiAperto}
              onToggleNonPresenti={() => setNonPresentiAperto(v => !v)}
              onTogglePresente={togglePresente}
            />
          </div>
        )}
      </div>

      {/* Corsie */}
      <section className="shrink-0 rounded-xl bg-surface-container-lowest shadow-sm p-1.5 flex flex-col min-w-0">
        <div className={
          numeroCorsie <= 4
            ? 'grid grid-cols-2 sm:grid-cols-4 [@media(orientation:landscape)]:grid-cols-4 content-start gap-1.5 pr-0.5 pb-1'
            : numeroCorsie <= 6
              ? 'grid grid-cols-3 [@media(orientation:landscape)]:grid-cols-6 lg:grid-cols-6 content-start gap-1.5 pr-0.5 pb-1'
              : 'grid grid-cols-4 [@media(orientation:landscape)]:grid-cols-4 content-start gap-1.5 pr-0.5 pb-1'
        }>
          {corrente.corsie.map(c => (
            <RegiaCorsiaCard
              key={c.numero}
              corsia={c}
              corrente={corrente}
              bloccata={bloccata}
              selezionato={selezionato}
              atletaPerId={atletaPerId}
              update={update}
              onTapCorsia={onTapCorsia}
              onTapAtleta={onTapAtleta}
              onLongPressStart={(id, cn) => startLongPress(id, cn)}
              onLongPressEnd={cancelLongPress}
              onDropAtleta={onDropAtleta}
            />
          ))}
        </div>
      </section>

      {/* Vai al cronometro */}
      <div className="regia-cta shrink-0 pb-1">
        <button
          type="button"
          disabled={assegnati.size === 0}
          onClick={() => vaiAVistaVasca('cronometro')}
          className="w-full min-h-[46px] rounded-xl bg-primary text-on-primary font-headline-sm text-[15px] font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition disabled:opacity-50"
        >
          <Play size={18} />
          Vai al cronometro{assegnati.size > 0 ? ` · ${assegnati.size} atleti` : ''}
        </button>
      </div>

      {/* Popup Intensità e focus */}
      {intensitaAperta && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Intensità e focus">
          <button type="button" aria-label="Chiudi" tabIndex={-1} onClick={() => setIntensitaAperta(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-3 animate-slide-up pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold">Intensità e focus</h3>
              <button type="button" onClick={() => setIntensitaAperta(false)} aria-label="Chiudi" className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            {sedutaOggi && sedutaOggi.volume > 0 && (
              <IndicatoreCodici ripartizione={sedutaOggi.ripartizione} volumeTotale={sedutaOggi.volume} dettaglio />
            )}
            <div className="flex items-center justify-between gap-2 rounded-lg bg-primary/5 border border-primary/15 px-3 py-2">
              <span className="font-label-caps text-[12px] font-bold uppercase tracking-wider text-primary">Focus codici</span>
              <span className="font-headline-sm text-headline-sm text-primary font-bold">{codiciFocus.join(' + ')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Popup Presenti di oggi: selezione multipla */}
      {presentiPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Presenti di oggi">
          <button type="button" aria-label="Chiudi" tabIndex={-1} onClick={() => setPresentiPopup(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant flex flex-col max-h-[85dvh] animate-slide-up pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between shrink-0">
              <h3 className="font-headline-sm text-headline-sm font-bold">Presenti di oggi · {presentiIds.length}</h3>
              <button type="button" onClick={() => setPresentiPopup(false)} aria-label="Chiudi" className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <div className="relative mt-2 shrink-0">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                type="search"
                value={ricercaPresenti}
                onChange={e => setRicercaPresenti(e.target.value)}
                placeholder="Cerca atleta…"
                className="w-full h-12 pl-9 pr-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex gap-1.5 mt-2 shrink-0">
              <button type="button" onClick={() => scriviParametri({ atletiPresentiIds: atleti.map(a => a.id) })} className="flex-1 min-h-[44px] rounded-xl bg-surface-container font-bold text-[12px] text-on-surface">
                Tutti ({atleti.length})
              </button>
              <button type="button" onClick={() => scriviParametri({ atletiPresentiIds: [] })} className="flex-1 min-h-[44px] rounded-xl bg-surface-container font-bold text-[12px] text-on-surface-variant">
                Nessuno
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto app-fixed-scroll mt-2 -mx-1 px-1">
              {atleti
                .filter(a => {
                  const q = ricercaPresenti.trim().toLowerCase();
                  return !q || a.cognome.toLowerCase().includes(q) || a.nome.toLowerCase().includes(q);
                })
                .map(a => {
                  const presente = presentiSet.has(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      disabled={bloccata}
                      onClick={() => togglePresente(a.id)}
                      className="w-full flex items-center gap-2.5 min-h-[48px] px-2 rounded-xl hover:bg-surface-container-low text-left"
                    >
                      <span className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${presente ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-transparent'}`}>
                        <UserCheck size={14} />
                      </span>
                      <span className="font-body-bold text-[13px] text-on-surface truncate flex-1">{a.cognome} {a.nome}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Conferma svuota */}
      {confermaSvuota && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <button type="button" aria-label="Chiudi finestra" tabIndex={-1} onClick={() => setConfermaSvuota(false)} className="absolute inset-0 cursor-default" />
          <div className="relative w-full max-w-sm rounded-2xl bg-surface p-5 shadow-xl" role="dialog" aria-modal="true" aria-label="Conferma svuotamento corsie">
            <h3 className="font-headline-sm text-[16px] font-bold text-on-surface">Svuotare tutte le corsie?</h3>
            <p className="mt-1 text-[13px] text-on-surface-variant">
              Tutti gli atleti tornano tra i non assegnati. Ripartenze e impostazioni delle corsie restano.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setConfermaSvuota(false)}
                className="flex-1 min-h-[48px] rounded-xl bg-surface-container text-on-surface font-bold text-[14px]"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => {
                  update(a => svuotaCorsie(a));
                  setConfermaSvuota(false);
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-error text-on-error font-bold text-[14px]"
              >
                Svuota
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom sheet atleta */}
      {sheetAtletaObj && (
        <RegiaSheetAtleta
          atleta={sheetAtletaObj}
          corsia={sheetCorsia ?? null}
          corrente={corrente}
          bloccata={bloccata}
          presentiSet={presentiSet}
          onClose={() => setSheetAtleta(null)}
          update={update}
          onTogglePresente={togglePresente}
        />
      )}
    </div>
  );
};

