import React, { useEffect, useState } from 'react';
import { CronometroVasca } from './CronometroVasca';
import { RegiaTecnicaCorsie } from './RegiaTecnicaCorsie';
import { ClipboardList, Home, Play, SlidersHorizontal, Sparkles, Timer } from 'lucide-react';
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
    <div className={`flex flex-1 min-h-0 flex-col gap-2 overflow-hidden h-full${vista === 'regia' ? ' regia-active' : ''}`}>
      {/* Segmented switcher */}
      <div className="shrink-0 flex items-center p-1 rounded-xl bg-surface-container-high shadow-sm">
        <button
          type="button"
          onClick={() => setVista('hub')}
          aria-pressed={vista === 'hub'}
          className={`flex-1 min-h-[48px] px-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            vista === 'hub' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Home size={16} /><span>Avvio</span>
        </button>
        <button
          type="button"
          onClick={() => setVista('cronometro')}
          aria-pressed={vista === 'cronometro'}
          className={`flex-1 min-h-[48px] px-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            vista === 'cronometro' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Timer size={16} /><span>Cronometro</span>
        </button>
        <button
          type="button"
          onClick={() => setVista('regia')}
          aria-pressed={vista === 'regia'}
          className={`flex-1 min-h-[48px] px-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            vista === 'regia' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <SlidersHorizontal size={16} /><span>Regia</span>
        </button>
      </div>

      {vista === 'hub' && (
        <section className="flex-1 min-h-0 grid grid-rows-3 gap-2 overflow-hidden rounded-2xl bg-surface-container-low p-3" aria-labelledby="vasca-hub-title">
          <button
            type="button"
            onClick={() => { setVista('cronometro'); setAvvioNonce(n => n + 1); }}
            className="ds-bento-card flex items-center gap-3 p-3 text-left active:scale-[0.98] transition group hover:border-primary/40 min-h-0"
          >
            <div className="w-10 h-10 rounded-xl ds-gradient-aquatic flex items-center justify-center shrink-0 shadow-sm">
              <Play size={20} className="text-white fill-white" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-on-surface">Cronometro libero</span>
              <span className="block text-[11px] font-medium text-on-surface-variant truncate">Avvio immediato, gestione corsie e tempi al volo</span>
            </div>
          </button>

          <div className="ds-bento-card p-3 flex flex-col justify-between min-h-0 gap-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
                <Sparkles size={14} />
              </div>
              <span className="font-bold text-on-surface text-xs">Esercizio al volo</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="vasca-esercizio-rapido"
                aria-label="Esercizio al volo"
                value={testoEsercizio}
                onChange={event => setTestoEsercizio(event.target.value)}
                placeholder="Es. 4x100 rana B1"
                className="ds-input h-12 flex-1 text-xs font-semibold px-2.5"
                aria-describedby="vasca-esercizio-aiuto"
              />
              <button type="button" onClick={avviaEsercizio} className="ds-btn-primary min-h-[48px] px-3 justify-center text-xs font-bold shrink-0">
                <SlidersHorizontal size={14} /> Prepara
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!workoutOggi}
            onClick={() => setVista('cronometro')}
            className="ds-bento-card flex items-center gap-3 p-3 text-left active:scale-[0.98] transition group disabled:cursor-not-allowed disabled:opacity-50 hover:border-primary/40 min-h-0"
          >
            <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center shrink-0 border border-outline-variant">
              <ClipboardList size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-on-surface">Allenamento di oggi</span>
              <span className="block text-[11px] font-medium text-on-surface-variant truncate">{workoutOggi?.testo ?? 'Nessuna scheda salvata per oggi'}</span>
            </div>
          </button>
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
