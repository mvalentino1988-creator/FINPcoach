import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../data/AppContext';
import {
  CalendarDays,
  CloudDownload,
  LayoutDashboard,
  Monitor,
  Moon,
  Palette,
  Settings2,
  Sun,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { BackupModal } from './BackupModal';
import { FINPStorage } from '../data/storage';
import type { LayoutMetrics } from '../hooks/useLayoutMetrics';
import { pushBackHandler } from '../lib/backHandler';

export type TabKey = 'oggi' | 'vasca' | 'squadra' | 'piano' | 'altro';

interface Props {
  currentTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  layout: LayoutMetrics;
  variant?: 'sidebar-header' | 'mobile-dock' | 'all';
}

interface NavItem {
  key: TabKey;
  label: string;
  Icon: React.ComponentType<{ size?: number | string; className?: string }>;
}

const ITEMS: Record<TabKey, NavItem> = {
  oggi:   { key: 'oggi',   label: 'Oggi',    Icon: LayoutDashboard },
  vasca:  { key: 'vasca',  label: 'Vasca',   Icon: Timer },
  squadra:{ key: 'squadra',label: 'Squadra', Icon: Users },
  piano:  { key: 'piano',  label: 'Piano',   Icon: CalendarDays },
  altro:  { key: 'altro',  label: 'Altro',   Icon: Settings2 },
};

const CONTESTO: Record<TabKey, string> = {
  oggi:    'Oggi',
  vasca:   'Bordo Vasca',
  squadra: 'Squadra',
  piano:   'Piano',
  altro:   'Altro',
};

const ORDINE: TabKey[] = ['oggi', 'vasca', 'squadra', 'piano', 'altro'];

export const Navbar: React.FC<Props> = ({ currentTab, onTabChange, layout, variant = 'all' }) => {
  const { themeMode, setThemeMode, stagione } = useApp();
  const headerRef = layout.headerRef;
  const [backupOpen, setBackupOpen] = useState(false);
  const [aspettoOpen, setAspettoOpen] = useState(false);
  const [feedbackOn, setFeedbackOn] = useState(() => {
    try { return localStorage.getItem('finp_feedback') !== 'off'; } catch { return true; }
  });

  useEffect(() => {
    if (!aspettoOpen && !backupOpen) return undefined;
    return pushBackHandler(() => {
      if (backupOpen) { setBackupOpen(false); return true; }
      if (aspettoOpen) { setAspettoOpen(false); return true; }
      return false;
    });
  }, [aspettoOpen, backupOpen]);

  const vai = useCallback((tab: TabKey) => {
    onTabChange(tab);
    sessionStorage.removeItem('finp_from_altro');
  }, [onTabChange]);

  useEffect(() => {
    const onOpenBackup = () => setBackupOpen(true);
    window.addEventListener('finp:open-backup', onOpenBackup);
    return () => window.removeEventListener('finp:open-backup', onOpenBackup);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= ORDINE.length) {
        e.preventDefault();
        vai(ORDINE[n - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [vai]);

  const renderItem = (key: TabKey, mobile = false) => {
    const item = ITEMS[key];
    const active = currentTab === key;
    return (
      <button
        key={key}
        type="button"
        onClick={() => vai(key)}
        aria-current={active ? 'page' : undefined}
        className={
          mobile
            ? `relative flex flex-1 flex-col items-center justify-center py-2 px-1 rounded-full transition-all duration-300 ${
                active ? 'text-primary bg-primary/20 shadow-primary/20 shadow-md font-bold scale-105' : 'text-on-surface-variant hover:text-on-surface'
              }`
            : `flex items-center gap-3 px-3.5 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 ${
                active
                  ? 'bg-primary text-on-primary shadow-primary-sm font-bold'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              }`
        }
      >
        <item.Icon size={mobile ? 22 : 20} className="shrink-0" />
        <span className={mobile ? 'text-[11px] font-bold tracking-tight whitespace-nowrap mt-0.5' : 'truncate flex-1 text-left'}>{item.label}</span>
        {!mobile && (
          <span className={`text-xs font-bold tabular-nums shrink-0 px-2 py-0.5 rounded-full ${active ? 'bg-on-primary/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
            {ORDINE.indexOf(key) + 1}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {backupOpen && <BackupModal onClose={() => setBackupOpen(false)} />}

      {(variant === 'all' || variant === 'sidebar-header') && (
        <>
          {/* Desktop sidebar */}
          <aside
            aria-label="Menu principale"
            className="hidden lg:flex flex-col shrink-0 w-[248px] sticky top-0 self-start h-[100dvh] overflow-y-auto border-r border-outline-variant px-3"
            style={{ paddingTop: 'max(1rem, var(--safe-top, 0px))', paddingBottom: 'max(1rem, var(--safe-bottom, 0px))', background: 'var(--color-surface-container-lowest)' }}
          >
            <button
              type="button"
              onClick={() => vai('oggi')}
              className="flex items-center gap-space-sm px-2 py-3 rounded-xl hover:bg-surface-container-low transition-colors mb-2"
            >
              <img src="/swim-icon.svg" alt="FINPcoach" className="h-9 w-9 object-contain shrink-0" />
              <span className="flex flex-col items-start min-w-0">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tracking-tight leading-none">
                  FINPcoach
                </span>
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                  {CONTESTO[currentTab]}
                </span>
              </span>
            </button>

            <nav aria-label="Sezioni principali" className="flex flex-col gap-1 flex-1">
              <span className="sidebar-section-label">Navigazione</span>
              {ORDINE.map(k => renderItem(k))}
            </nav>

            <div className="mt-auto pt-4 flex flex-col gap-1 border-t border-outline-variant">
              <button type="button" onClick={() => setBackupOpen(true)} className="sidebar-item sidebar-item-inactive">
                <CloudDownload size={18} className="shrink-0" />
                <span>Backup e dati</span>
              </button>
              <button type="button" onClick={() => setAspettoOpen(true)} className="sidebar-item sidebar-item-inactive">
                <Settings2 size={18} className="shrink-0" />
                <span>Aspetto</span>
              </button>
            </div>
          </aside>

          {/* Mobile header — stile mockup Stitch: logo + contesto + pill vasca + azioni */}
          <header
            // eslint-disable-next-line react-hooks/refs -- RefCallback misura il DOM e non legge .current durante il render
            ref={headerRef}
            className="lg:hidden sticky top-0 z-40 ds-glass border-b border-[color-mix(in_srgb,var(--color-outline-variant)_40%,transparent)] shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
            style={{ paddingTop: 'var(--safe-top, 0px)' }}
          >
            <div className="mx-auto max-w-[1600px] px-gutter h-14 flex items-center justify-between gap-space-sm">
              <button
                type="button"
                onClick={() => vai('oggi')}
                className="flex items-center gap-1.5 min-w-0 min-h-[48px] rounded-xl px-1 -ml-1 hover:bg-surface-container-low transition-colors"
              >
                <span className="hidden min-[420px]:inline font-headline-sm text-headline-sm font-bold tracking-tight text-primary shrink-0">
                  FINP<span className="text-on-surface font-normal">coach</span>
                </span>
                <span className="hidden min-[420px]:inline text-outline-variant text-xs shrink-0">·</span>
                <span className="font-headline-sm text-headline-sm font-semibold text-on-surface min-w-0 whitespace-nowrap">
                  {CONTESTO[currentTab]}
                </span>
              </button>

              <div className="flex items-center gap-space-sm shrink-0">
                {FINPStorage.isDatiDimostrativi() && (
                  <span
                    title="Dati dimostrativi importati da un backup di prova"
                    className="inline-flex items-center px-2 py-1 rounded-full bg-tertiary text-on-tertiary font-label-caps text-label-caps uppercase tracking-wider"
                  >
                    Demo
                  </span>
                )}
                {stagione?.vascaMetri && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high/90 text-primary whitespace-nowrap">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                    </span>
                    <span className="font-label-caps text-label-caps uppercase text-on-surface">
                      {stagione.vascaMetri}m<span className="hidden min-[430px]:inline"> LIVE</span>
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setAspettoOpen(true)}
                  aria-label="Aspetto"
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-high text-on-surface border border-[color-mix(in_srgb,var(--color-outline-variant)_40%,transparent)] hover:bg-surface-container-highest transition-all active:scale-95"
                >
                  <Palette size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => setBackupOpen(true)}
                  aria-label="Backup e dati"
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-high text-on-surface border border-[color-mix(in_srgb,var(--color-outline-variant)_40%,transparent)] hover:bg-surface-container-highest transition-all active:scale-95"
                >
                  <CloudDownload size={19} />
                </button>
              </div>
            </div>
          </header>
        </>
      )}

      {(variant === 'all' || variant === 'mobile-dock') && (
        <nav
          // eslint-disable-next-line react-hooks/refs -- dockRef è un RefCallback stabile (useLayoutMetrics), non un ref .current
          ref={layout.dockRef}
          aria-label="Navigazione principale"
          className="lg:hidden shrink-0 z-30 mx-3 mb-2 p-1.5 backdrop-blur-2xl bg-surface-container-lowest/90 dark:bg-slate-900/90 border border-outline-variant/30 dark:border-white/10 rounded-full shadow-2xl"
          style={{ paddingBottom: 'var(--safe-bottom, 0px)' }}
        >
          <div className="h-14 px-1 grid grid-cols-5 items-center gap-0.5">
            {ORDINE.map(k => renderItem(k, true))}
          </div>
        </nav>
      )}

      {/* Aspetto modal */}
      {aspettoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <button
            type="button"
            aria-label="Chiudi finestra"
            tabIndex={-1}
            onClick={() => setAspettoOpen(false)}
            className="absolute inset-0 cursor-default"
          />
          <div className="relative bg-surface-container-lowest rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-5 text-on-surface animate-slide-up" role="dialog" aria-label="Aspetto">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold">Aspetto</h3>
              <button type="button" onClick={() => setAspettoOpen(false)} aria-label="Chiudi" className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-surface-container transition">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5">
              <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary">Tema</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sistema' as const, label: 'Sistema', icon: <Monitor size={18} /> },
                  { id: 'chiaro' as const, label: 'Chiaro', icon: <Sun size={18} /> },
                  { id: 'scuro' as const, label: 'Scuro', icon: <Moon size={18} /> },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setThemeMode(item.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 px-1.5 py-3 rounded-xl border font-label-caps text-label-caps uppercase tracking-wide whitespace-nowrap transition-all ${
                      themeMode === item.id ? 'border-primary/30 bg-primary/10 text-primary' : 'border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-on-surface-variant">«Sistema» segue automaticamente il tema del dispositivo.</p>
            </div>

            <div className="space-y-2.5">
              <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary">Feedback</span>
              <button
                type="button"
                role="checkbox"
                aria-checked={feedbackOn}
                onClick={() => {
                  const on = !feedbackOn;
                  setFeedbackOn(on);
                  try { localStorage.setItem('finp_feedback', on ? 'on' : 'off'); } catch { /* noop */ }
                }}
                className="w-full flex items-center gap-3 min-h-[48px] text-sm font-semibold text-on-surface text-left"
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    feedbackOn ? 'bg-primary border-primary text-on-primary' : 'border-outline-variant bg-surface-container-lowest text-transparent'
                  }`}
                >
                  {feedbackOn && <span className="text-[12px] font-black leading-none">✓</span>}
                </span>
                <span>Suoni e vibrazioni (ripartenze, allarmi)</span>
              </button>
              <p className="text-xs text-on-surface-variant">Disattiva per non ricevere beep e vibrazioni del cronometro.</p>
            </div>

            <button type="button" onClick={() => setAspettoOpen(false)} className="w-full ds-btn-primary py-3 rounded-xl justify-center">
              Chiudi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
