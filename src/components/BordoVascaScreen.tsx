import React, { useEffect, useState } from 'react';
import { CronometroVasca } from './CronometroVasca';
import { RegiaTecnicaCorsie } from './RegiaTecnicaCorsie';
import { ClipboardList, Home, Play, SlidersHorizontal, Sparkles, Timer, Waves } from 'lucide-react';
import { VASCA_VISTA_EVENT } from '../lib/vascaSessione';
import { FINPStorage } from '../data/storage';
import { formattaData, todayISO } from '../domain/dateUtils';
import { serieDaTesto } from '../domain/pianoSerieCronometro';
import { useApp } from '../data/AppContext';
import { presentiEffettiviInData } from '../domain/assenze';

export const BordoVascaScreen: React.FC = () => {
  const { atleti, assenze, parametriOggi } = useApp();
  const [vista, setVista] = useState<'hub' | 'cronometro' | 'regia'>('hub');
  const [testoEsercizio, setTestoEsercizio] = useState('4x100 RA B1');
  const [avvioNonce, setAvvioNonce] = useState(0);
  const [, setWorkoutVersion] = useState(0);
  const oggi = todayISO();
  const presentiIds = new Set(presentiEffettiviInData(oggi, atleti, assenze, parametriOggi.atletiPresentiIds));
  const allenamentiOggi = FINPStorage.getCustomWorkouts().filter(w =>
    (w.data === oggi || w.data === formattaData(oggi)) &&
    (w.atletaId == null || presentiIds.has(w.atletaId))
  );
  const workoutOggi = allenamentiOggi.find(w => w.atletaId == null) ?? allenamentiOggi[0];
  const eserciziSedutaOggi = workoutOggi ? serieDaTesto(workoutOggi.testo) : [];

  useEffect(() => {
    const aggiorna = () => setWorkoutVersion(v => v + 1);
    window.addEventListener('finp:workout-updated', aggiorna);
    return () => window.removeEventListener('finp:workout-updated', aggiorna);
  }, []);

  // La Regia (o altri componenti) puo' chiedere di tornare al cronometro.
  useEffect(() => {
    const onVista = (e: Event) => {
      const v = (e as CustomEvent<'cronometro' | 'regia'>).detail;
      if (v === 'cronometro' || v === 'regia') setVista(v);
    };
    window.addEventListener(VASCA_VISTA_EVENT, onVista);
    return () => window.removeEventListener(VASCA_VISTA_EVENT, onVista);
  }, []);

  const avviaEsercizio = () => {
    const esercizio = serieDaTesto(testoEsercizio)[0];
    if (!esercizio) {
      window.alert('Inserisci una serie riconoscibile, ad esempio 4x100 rana B1.');
      return;
    }
    setVista('regia');
    window.dispatchEvent(new CustomEvent('finp:regia-focus', {
      detail: {
        stile: esercizio.stileSerie,
        distanzaMetri: esercizio.distanzaMetri,
        codice: esercizio.codice,
        ripetizioni: esercizio.ripetizioni,
      },
    }));
  };

  return (
    <div className={`flex flex-1 min-h-0 flex-col gap-1.5 overflow-hidden h-full${vista === 'regia' ? ' regia-active' : ''}`}>
      {/* Intestazione live + toggle stile mockup Stitch (segmentato).
          In modalità live (body.vasca-live) vengono nascosti dal CSS. */}
      <div className="bordo-chrome bordo-title shrink-0 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Waves size={15} className="text-primary shrink-0" />
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider font-bold">
            Bordo Vasca · Deck Stopwatch
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary-container/60 text-on-secondary-container font-label-caps text-[12px] font-bold uppercase tracking-wider flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          Live
        </span>
      </div>

      {/* Il toggle e' disponibile a ogni larghezza: su tablet a bordo vasca
          serve passare al cronometro senza uscire dalla pagina. */}
      <div className="bordo-chrome shrink-0 flex items-center p-0.5 rounded-xl bg-surface-container-high shadow-sm">
        <button
          type="button"
          onClick={() => setVista('hub')}
          aria-pressed={vista === 'hub'}
          className={`flex-1 min-h-12 px-1.5 sm:px-3 rounded-lg font-headline-sm text-[12px] sm:text-[13px] font-bold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition active:scale-[0.98] ${
            vista === 'hub' ? 'bg-primary-container text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Home size={15} className="shrink-0" /><span>Avvio</span>
        </button>
        <button
          type="button"
          onClick={() => setVista('cronometro')}
          aria-pressed={vista === 'cronometro'}
          className={`flex-1 min-h-12 px-1.5 sm:px-3 rounded-lg font-headline-sm text-[12px] sm:text-[13px] font-bold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition active:scale-[0.98] ${
            vista === 'cronometro'
              ? 'bg-primary-container text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Timer size={15} className="shrink-0" />
          <span>Cronometro</span>
        </button>
        <button
          type="button"
          onClick={() => setVista('regia')}
          aria-pressed={vista === 'regia'}
          className={`flex-1 min-h-12 px-1.5 sm:px-3 rounded-lg font-headline-sm text-[12px] sm:text-[13px] font-bold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition active:scale-[0.98] ${
            vista === 'regia'
              ? 'bg-primary-container text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <SlidersHorizontal size={15} className="shrink-0" />
          <span>Regia</span>
        </button>
      </div>

      {/* Entrambe le viste restano montate: la sessione, i timer e le partenze
          automatiche continuano a funzionare anche con la Regia aperta. */}
      {vista === 'hub' && (
        <section className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-surface-container-low p-3 sm:p-5" aria-labelledby="vasca-hub-title">
          <div className="mx-auto max-w-3xl space-y-3">
            <header>
              <p className="font-label-caps text-label-caps font-bold uppercase tracking-wider text-primary">Pronto bordo vasca</p>
              <h2 id="vasca-hub-title" className="font-headline-sm text-xl font-bold text-on-surface">Scegli come iniziare</h2>
            </header>
            <button
              type="button"
              onClick={() => { setVista('cronometro'); setAvvioNonce(n => n + 1); }}
              className="flex min-h-[56px] w-full items-center gap-3 rounded-xl bg-primary px-4 py-3 text-left font-bold text-on-primary shadow-card"
            >
              <Play size={22} />
              <span><span className="block">Cronometro libero</span><span className="block text-xs font-medium opacity-85">Avvio immediato, senza configurazione</span></span>
            </button>
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
              <label htmlFor="vasca-esercizio-rapido" className="mb-1.5 flex items-center gap-2 font-bold text-on-surface">
                <Sparkles size={17} className="text-primary" /> Esercizio al volo
              </label>
              <input
                id="vasca-esercizio-rapido"
                value={testoEsercizio}
                onChange={event => setTestoEsercizio(event.target.value)}
                placeholder="Es. 4x100 rana B1"
                className="ds-input min-h-12 w-full"
                aria-describedby="vasca-esercizio-aiuto"
              />
              <p id="vasca-esercizio-aiuto" className="mt-1 text-xs text-on-surface-variant">Il parser locale imposta il focus in Regia; le corsie restano stabili finché non confermi un suggerimento.</p>
              <button type="button" onClick={avviaEsercizio} className="ds-btn-secondary mt-2 min-h-[48px] w-full justify-center">
                <SlidersHorizontal size={17} /> Prepara focus in Regia
              </button>
            </div>
            <button
              type="button"
              disabled={!workoutOggi}
              onClick={() => setVista('cronometro')}
              className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-left font-bold text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ClipboardList size={22} className="text-primary" />
              <span className="min-w-0"><span className="block">Allenamento di oggi</span><span className="block whitespace-normal break-words text-xs font-medium text-on-surface-variant">{workoutOggi?.testo ?? 'Nessuna scheda salvata per oggi'}</span></span>
            </button>
          </div>
        </section>
      )}
      <div className={`flex-1 min-h-0 flex-col ${vista === 'cronometro' ? 'flex' : 'hidden'}`}>
        <CronometroVasca
          attivo={vista === 'cronometro'}
          onSwitchRegia={() => setVista('regia')}
          avvioNonce={avvioNonce}
          eserciziSchedaOverride={eserciziSedutaOggi}
        />
      </div>
      <div className={`flex-1 min-h-0 overflow-hidden flex-col ${vista === 'regia' ? 'flex' : 'hidden'}`}>
        <RegiaTecnicaCorsie />
      </div>
    </div>
  );
};
