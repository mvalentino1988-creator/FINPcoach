import React, { lazy, Suspense, useEffect, useState } from 'react';
import { CalendarDays, Database, Trophy, Waves } from 'lucide-react';
import { Tabs } from './ui';

const PianoScreen = lazy(() => import('./PianoScreen').then(m => ({ default: m.PianoScreen })));
const DatiScreen = lazy(() => import('./DatiScreen').then(m => ({ default: m.DatiScreen })));
const FontiScreen = lazy(() => import('./FontiScreen').then(m => ({ default: m.FontiScreen })));

type SezioneAltro = 'piano' | 'dati' | 'fonti';

// "Pianificazione" è una cabina di regia desktop: su mobile il piano vive nella
// lavagna bordo vasca, quindi la sezione viene nascosta sotto lg.
const SEZIONI: { id: SezioneAltro; label: string; Icon: React.ComponentType<{ size?: number | string; className?: string }>; className?: string }[] = [
  { id: 'piano', label: 'Pianificazione', Icon: CalendarDays, className: 'hidden lg:inline-flex' },
  { id: 'dati', label: 'Dati & Backup', Icon: Database },
  { id: 'fonti', label: 'Fonti', Icon: Trophy },
];

const isDesktop = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

const Fallback: React.FC = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center min-h-[320px]">
    <div className="w-12 h-12 rounded-2xl bg-gradient-blue flex items-center justify-center text-white shadow-primary-sm mb-3 animate-pulse">
      <Waves size={24} />
    </div>
    <span className="text-xs font-bold font-headline text-on-surface-variant">Caricamento in corso...</span>
  </div>
);

export const AltroScreen: React.FC = () => {
  const [sezione, setSezione] = useState<SezioneAltro>(() => {
    const saved = sessionStorage.getItem('finp_altro_sezione');
    if (saved === 'dati' || saved === 'fonti') return saved;
    if (saved === 'piano' && isDesktop()) return 'piano';
    return isDesktop() ? 'piano' : 'dati';
  });

  useEffect(() => {
    sessionStorage.setItem('finp_altro_sezione', sezione);
  }, [sezione]);

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <Tabs
        tabs={SEZIONI.map(s => ({ id: s.id, label: s.label, icon: <s.Icon size={16} />, className: s.className }))}
        activeId={sezione}
        onChange={id => setSezione(id as SezioneAltro)}
        ariaLabel="Sezioni piano"
        panelClassName="hidden"
      />

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <Suspense fallback={<Fallback />}>
          {sezione === 'piano' && <PianoScreen />}
          {sezione === 'dati' && <DatiScreen />}
          {sezione === 'fonti' && <FontiScreen />}
        </Suspense>
      </div>

      <p className="text-[12px] text-on-surface-variant text-center pb-1 shrink-0">
        FINPcoach v{__APP_VERSION__} · build {__APP_BUILD_DATE__}
      </p>
    </div>
  );
};
