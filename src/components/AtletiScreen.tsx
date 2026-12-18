import React, { useMemo, useState } from 'react';
import { useApp } from '../data/AppContext';
import { Atleta, Tempo } from '../types';
import { formattaData, todayISO, isBefore } from '../domain/dateUtils';
import { CalcoloRitmiRipartenze } from '../domain/calcoloRitmiRipartenze';
import { formattaTempo } from '../domain/tempoUtils';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { useSplitResize } from '../hooks/useSplitResize';
import { Badge, Card, EmptyState, Input, ToastProvider, useToast } from './ui';
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  RefreshCw,
  Rows3,
  Search,
  SlidersHorizontal,
  Timer,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import { ModalAtleta } from './atletiModali';
import { ModalDettaglioAtleta } from './atletaDettaglioModal';
import { Riepilogo } from '../domain/riepilogo';
import { CalcoloScienzaNuoto } from '../domain/calcoloCSS';
import { acwrSemantica } from '../lib/semantica';

const AtletiScreenContent: React.FC = () => {
  const {
    atleti,
    condizioni,
    assenze,
    tempi,
    log,
    micro,
    meso,
    gare,
    parametriEffettivi,
    stagione,
    impostazioni,
    aggiungiAtleta,
    aggiornaAtleta,
    eliminaAtleta,
    aggiungiCondizione,
    eliminaCondizione,
    aggiungiAssenza,
    eliminaAssenza,
    aggiungiTempo,
    eliminaTempo
  } = useApp();
  const { toast } = useToast();

  // Split-screen desktop: larghezza del pannello scheda regolabile e persistita.
  const {
    percent: splitPercent,
    containerRef: splitContainerRef,
    onPointerDown: onSplitPointerDown,
    onKeyDown: onSplitKeyDown,
  } = useSplitResize('finp_squadra_split', { min: 24, max: 52, defaultPercent: 34 });
  const splitStyle = { '--finp-split-atleti': `${splitPercent}%` } as React.CSSProperties;

  const [nuovoOpen, setNuovoOpen] = useState(false);
  const [selezionatoId, setSelezionatoId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<'ALL' | 'S1-S6' | 'S7-S10' | 'S11-S13' | 'S14'>('ALL');
  const [filtriOpen, setFiltriOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [famiglie, setFamiglie] = useState<Set<'S' | 'SB' | 'SM'>>(new Set());
  const [statoFiltro, setStatoFiltro] = useState<'ALL' | 'UFFICIALE' | 'IN_ATTESA'>('ALL');
  const [acwrFiltro, setAcwrFiltro] = useState<'ALL' | 'rischio'>('ALL');
  const [presenzaFiltro, setPresenzaFiltro] = useState<'ALL' | 'presenti' | 'assenti'>('ALL');
  const [raggruppamento, setRaggruppamento] = useState<'nessuno' | 'fascia'>('nessuno');
  const [mostraTempi, setMostraTempi] = useState(false);
  // Preferenza UI di sola presentazione: modalita' compatta della lista.
  const [compatto, setCompatto] = useState(() => {
    try { return localStorage.getItem('finp_squadra_compact') !== '0'; } catch { return true; }
  });
  const toggleCompatto = () => {
    setCompatto(v => {
      const next = !v;
      try { localStorage.setItem('finp_squadra_compact', next ? '1' : '0'); } catch { /* noop */ }
      return next;
    });
  };

  const oggi = todayISO();
  const atletaSel = atleti.find(a => a.id === selezionatoId);

  const classiBadges = (a: Atleta) => {
    const badges: { label: string; variant: 'blue' | 'secondary' | 'tertiary' }[] = [];
    if (a.classeS != null) badges.push({ label: `S${a.classeS}`, variant: 'blue' });
    if (a.classeSB != null) badges.push({ label: `SB${a.classeSB}`, variant: 'secondary' });
    if (a.classeSM != null) badges.push({ label: `SM${a.classeSM}`, variant: 'tertiary' });
    return badges;
  };

  // Versione testuale compatta delle classi per la riga lista (un solo gruppo).
  const classiTesto = (a: Atleta): string => {
    const parti: string[] = [];
    if (a.classeS != null) parti.push(`S${a.classeS}`);
    if (a.classeSB != null) parti.push(`SB${a.classeSB}`);
    if (a.classeSM != null) parti.push(`SM${a.classeSM}`);
    return parti.join(' · ');
  };

  // Indici una tantum (300+ atleti / decine di migliaia di tempi): niente
  // filter dentro la mappa delle righe.
  const tempiPerAtleta = useMemo(() => {
    const map = new Map<number, Tempo[]>();
    for (const t of tempi) {
      const lista = map.get(t.atletaId);
      if (lista) lista.push(t);
      else map.set(t.atletaId, [t]);
    }
    return map;
  }, [tempi]);
  const TEMPI_VUOTI: Tempo[] = [];

  const microCorrente = useMemo(
    () => micro.find(m => !isBefore(oggi, m.inizio) && !isBefore(m.fine, oggi)) ?? null,
    [micro, oggi]
  );
  const mesoCorrente = useMemo(
    () => (microCorrente ? meso.find(me => me.id === microCorrente.mesocicloId) ?? null : null),
    [meso, microCorrente]
  );

  // Presenza registrata oggi (una riga di log per atleta/giorno).
  const presenzaOggi = useMemo(() => {
    const map = new Map<number, boolean>();
    for (const l of log) if (l.data === oggi) map.set(l.atletaId, l.presente);
    return map;
  }, [log, oggi]);

  // ACWR per atleta: calcolato una tantum sugli ultimi carichi (max 5 settimane).
  const acwrPerAtleta = useMemo(() => {
    const map = new Map<number, string>();
    for (const a of atleti) {
      const settimane = Riepilogo.perAtleta(a, log, micro, assenze, 5, { tempi, condizioni });
      if (settimane.length === 0) continue;
      const r = CalcoloScienzaNuoto.calcolaACWR(
        settimane[0].caricoUA,
        settimane.slice(1).map(s => s.caricoUA)
      );
      map.set(a.id, r.livelloRischio);
    }
    return map;
  }, [atleti, log, micro, assenze, tempi, condizioni]);

  const atletiFiltrati = atleti.filter(a => {
    const q = searchQuery.toLowerCase().trim();
    const matchName = !q || a.nome.toLowerCase().includes(q) || a.cognome.toLowerCase().includes(q);
    if (!matchName) return false;

    if (famiglie.size > 0) {
      const ok =
        (famiglie.has('S') && a.classeS != null) ||
        (famiglie.has('SB') && a.classeSB != null) ||
        (famiglie.has('SM') && a.classeSM != null);
      if (!ok) return false;
    }
    if (statoFiltro !== 'ALL' && a.stato !== statoFiltro) return false;
    if (acwrFiltro === 'rischio') {
      const livello = acwrPerAtleta.get(a.id);
      if (livello !== 'attenzione' && livello !== 'elevato') return false;
    }
    if (presenzaFiltro !== 'ALL') {
      const p = presenzaOggi.get(a.id);
      if (p == null) return false;
      if (presenzaFiltro === 'presenti' && !p) return false;
      if (presenzaFiltro === 'assenti' && p) return false;
    }

    if (categoriaFiltro === 'ALL') return true;
    const s = a.classeS;
    if (s == null) return false;
    if (categoriaFiltro === 'S1-S6') return s >= 1 && s <= 6;
    if (categoriaFiltro === 'S7-S10') return s >= 7 && s <= 10;
    if (categoriaFiltro === 'S11-S13') return s >= 11 && s <= 13;
    if (categoriaFiltro === 'S14') return s === 14;
    return true;
  });

  const nFiltriAttivi =
    (famiglie.size > 0 ? 1 : 0) +
    (categoriaFiltro !== 'ALL' ? 1 : 0) +
    (statoFiltro !== 'ALL' ? 1 : 0) +
    (acwrFiltro !== 'ALL' ? 1 : 0) +
    (presenzaFiltro !== 'ALL' ? 1 : 0);

  const fasciaDi = (a: Atleta): string => {
    const s = a.classeS;
    if (s == null) return 'Senza classe';
    if (s <= 6) return 'S1–S6';
    if (s <= 10) return 'S7–S10';
    if (s <= 13) return 'S11–S13';
    return 'S14';
  };
  const gruppi: { label: string; atleti: Atleta[] }[] =
    raggruppamento === 'fascia'
      ? (['S1–S6', 'S7–S10', 'S11–S13', 'S14', 'Senza classe'] as const)
          .map(label => ({ label, atleti: atletiFiltrati.filter(a => fasciaDi(a) === label) }))
          .filter(g => g.atleti.length > 0)
      : [{ label: '', atleti: atletiFiltrati }];

  const FILTRI_CLASSI: { id: typeof categoriaFiltro; label: string }[] = [
    { id: 'ALL', label: 'TUTTI' },
    { id: 'S1-S6', label: 'S1–S6' },
    { id: 'S7-S10', label: 'S7–S10' },
    { id: 'S11-S13', label: 'S11–S13' },
    { id: 'S14', label: 'S14' }
  ];

  // Pull to refresh
  const pullToRefresh = usePullToRefresh({
    onRefresh: async () => {
      window.location.reload();
    },
    threshold: 100
  });

  // Scheda atleta: overlay su mobile, pannello affiancato su desktop (unica istanza).
  const pannelloDettaglio = atletaSel ? (
    <ModalDettaglioAtleta
      atleta={atletaSel}
      condizioni={condizioni.filter(c => c.atletaId === atletaSel.id)}
      assenze={assenze.filter(ass => ass.atletaId === atletaSel.id)}
      tempi={tempi.filter(t => t.atletaId === atletaSel.id)}
      log={log.filter(l => l.atletaId === atletaSel.id)}
      meso={meso}
      micro={micro}
      onChiudi={() => setSelezionatoId(null)}
      onAggiornaAtleta={a => {
        aggiornaAtleta(a);
        toast({ variant: 'success', title: 'Atleta aggiornato', message: `${a.cognome} ${a.nome} è stato salvato.` });
      }}
      onEliminaAtleta={id => {
        eliminaAtleta(id);
        toast({ variant: 'info', title: 'Atleta eliminato', message: 'Il profilo è stato rimosso.' });
        setSelezionatoId(null);
      }}
      onAggiungiCondizione={c => {
        aggiungiCondizione(c);
        toast({ variant: 'success', title: 'Condizione aggiunta', message: c.descrizione });
      }}
      onEliminaCondizione={id => {
        eliminaCondizione(id);
        toast({ variant: 'info', title: 'Condizione eliminata', message: 'La condizione è stata rimossa.' });
      }}
      onAggiungiAssenza={a => {
        aggiungiAssenza(a);
        toast({ variant: 'success', title: 'Assenza registrata', message: `${formattaData(a.dal)} – ${formattaData(a.al)}` });
      }}
      onEliminaAssenza={id => {
        eliminaAssenza(id);
        toast({ variant: 'info', title: 'Assenza eliminata', message: 'L\'assenza è stata rimossa.' });
      }}
      onAggiungiTempo={t => {
        aggiungiTempo(t);
        toast({ variant: 'success', title: 'Tempo aggiunto', message: `${t.distanzaMetri}m · ${formattaTempo(t.centesimi)}` });
      }}
      onEliminaTempo={id => {
        eliminaTempo(id);
        toast({ variant: 'info', title: 'Tempo eliminato', message: 'Il tempo è stato rimosso.' });
      }}
      parametriEffettivi={parametriEffettivi}
      stagione={stagione}
      impostazioni={impostazioni}
      gare={gare}
    />
  ) : null;

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-2 overflow-hidden">
      {/* Barra unica: ricerca + Filtri + menu */}
      {atleti.length > 0 && (
        <div className="shrink-0 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <Input
              icon={<Search size={18} className="text-outline" />}
              type="text"
              placeholder="Cerca atleta…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Cerca atleta"
            />
          </div>
          <button
            type="button"
            onClick={() => { setFiltriOpen(v => !v); setMenuOpen(false); }}
            aria-expanded={filtriOpen}
            className={`shrink-0 inline-flex items-center gap-1.5 min-h-[48px] px-3.5 rounded-full font-label-caps text-label-caps font-bold transition-colors ${
              filtriOpen || nFiltriAttivi > 0
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            <SlidersHorizontal size={15} />
            Filtri{nFiltriAttivi > 0 ? ` (${nFiltriAttivi})` : ''}
          </button>
          <button
            type="button"
            onClick={() => { setMenuOpen(v => !v); setFiltriOpen(false); }}
            aria-expanded={menuOpen}
            aria-label="Opzioni squadra"
            className={`shrink-0 inline-flex items-center justify-center w-12 h-12 rounded-full font-bold transition-colors ${
              menuOpen ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            ⋯
          </button>
        </div>
      )}

      {/* Sottotitolo: conteggio + filtri attivi */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-0.5">
        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider truncate">
          {atletiFiltrati.length} {atletiFiltrati.length === 1 ? 'atleta' : 'atleti'}
          {atletiFiltrati.length !== atleti.length ? ` di ${atleti.length}` : ''}
        </span>
        {nFiltriAttivi > 0 && (
          <button
            type="button"
            onClick={() => {
              setFamiglie(new Set()); setCategoriaFiltro('ALL'); setStatoFiltro('ALL');
              setAcwrFiltro('ALL'); setPresenzaFiltro('ALL');
            }}
            className="font-label-caps text-label-caps text-primary font-bold shrink-0"
          >
            Azzera filtri
          </button>
        )}
      </div>

      {/* Popup Filtri */}
      {filtriOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Filtri squadra">
          <button type="button" aria-label="Chiudi filtri" tabIndex={-1} onClick={() => setFiltriOpen(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 text-on-surface animate-slide-up max-h-[85dvh] overflow-y-auto pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold">Filtri</h3>
              <button type="button" onClick={() => setFiltriOpen(false)} aria-label="Chiudi" className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>

            <div>
              <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Famiglia</span>
              <div className="flex gap-2">
                {(['S', 'SB', 'SM'] as const).map(f => {
                  const attivo = famiglie.has(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFamiglie(prev => {
                        const next = new Set(prev);
                        if (next.has(f)) next.delete(f); else next.add(f);
                        return next;
                      })}
                      className={`flex-1 min-h-[44px] rounded-xl font-label-caps text-label-caps font-bold border transition-colors ${
                        attivo ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant'
                      }`}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">Fascia di classe</span>
              <div className="flex flex-wrap gap-1.5">
                {FILTRI_CLASSI.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCategoriaFiltro(f.id)}
                    className={`min-h-[44px] px-3.5 rounded-full font-label-caps text-label-caps font-bold border transition-colors ${
                      categoriaFiltro === f.id ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {([
              { key: 'stato', label: 'Stato idoneità', val: statoFiltro, set: setStatoFiltro, opts: [['ALL', 'Tutti'], ['UFFICIALE', 'Ufficiale'], ['IN_ATTESA', 'In attesa']] as const },
              { key: 'acwr', label: 'Carico (ACWR)', val: acwrFiltro, set: setAcwrFiltro, opts: [['ALL', 'Tutti'], ['rischio', 'A rischio']] as const },
              { key: 'presenza', label: 'Presenza oggi', val: presenzaFiltro, set: setPresenzaFiltro, opts: [['ALL', 'Tutti'], ['presenti', 'Presenti'], ['assenti', 'Assenti']] as const },
            ] as const).map(grp => (
              <div key={grp.key}>
                <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary mb-1.5">{grp.label}</span>
                <div className="flex flex-wrap gap-1.5">
                  {grp.opts.map(([v, lbl]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => grp.set(v as never)}
                      className={`min-h-[44px] px-3.5 rounded-full font-label-caps text-label-caps font-bold border transition-colors ${
                        grp.val === v ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <button type="button" onClick={() => setFiltriOpen(false)} className="w-full ds-btn-primary py-3 rounded-xl justify-center">
              Applica
            </button>
          </div>
        </div>
      )}

      {/* Popup menu ⋯ */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Opzioni squadra">
          <button type="button" aria-label="Chiudi menu" tabIndex={-1} onClick={() => setMenuOpen(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-3 max-w-xs w-full shadow-float border border-outline-variant space-y-1 animate-slide-up pb-[max(0.75rem,var(--safe-bottom,0px))]">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); setNuovoOpen(true); }}
              className="w-full flex items-center gap-3 min-h-[48px] px-3 rounded-xl hover:bg-surface-container text-left"
            >
              <UserPlus size={18} className="text-primary" />
              <span className="font-label-md text-label-md font-semibold">Nuovo atleta</span>
            </button>
            <button
              type="button"
              onClick={() => { toggleCompatto(); }}
              className="w-full flex items-center gap-3 min-h-[48px] px-3 rounded-xl hover:bg-surface-container text-left"
            >
              <Rows3 size={18} className="text-primary" />
              <span className="font-label-md text-label-md font-semibold flex-1">Vista {compatto ? 'estesa' : 'compatta'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMostraTempi(v => !v)}
              className="w-full flex items-center gap-3 min-h-[48px] px-3 rounded-xl hover:bg-surface-container text-left"
            >
              <Timer size={18} className="text-primary" />
              <span className="font-label-md text-label-md font-semibold flex-1">Miglior tempo in lista</span>
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">{mostraTempi ? 'attivo' : ''}</span>
            </button>
            <div className="px-3 pt-2 pb-1">
              <span className="block font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant mb-1.5">Raggruppamento</span>
              <div className="flex gap-1.5">
                {([['nessuno', 'Nessuno'], ['fascia', 'Per fascia']] as const).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setRaggruppamento(v)}
                    className={`flex-1 min-h-[44px] rounded-xl font-label-caps text-label-caps font-bold border transition-colors ${
                      raggruppamento === v ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Area contenuto: lista (mobile) · split-screen lista + scheda (desktop ≥1024px) */}
      <div ref={splitContainerRef} className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2">
      {/* Area elenco scrollabile internamente per bloccare lo scroll di pagina */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {atleti.length === 0 && (
          <EmptyState
            icon={<Users size={40} strokeWidth={1.5} />}
            title="Nessun atleta inserito"
            message="Aggiungi il primo atleta per iniziare a gestire classi sportive, condizioni mediche e schede personalizzate."
            actionLabel="Aggiungi atleta"
            onAction={() => setNuovoOpen(true)}
          />
        )}

      {atleti.length > 0 && atletiFiltrati.length === 0 && (
        <EmptyState
          icon={<Search size={40} strokeWidth={1.5} />}
          title="Nessun atleta trovato"
          message="Nessun nuotatore corrisponde ai filtri selezionati. Prova a reimpostare i criteri di ricerca."
          actionLabel="Mostra tutti gli atleti"
          onAction={() => { setSearchQuery(''); setCategoriaFiltro('ALL'); }}
        />
      )}

      {/* Pull to Refresh Indicator */}
      {pullToRefresh.isPulling && (
        <div className="flex items-center justify-center py-2 font-label-caps text-label-caps text-on-surface-variant uppercase">
          <RefreshCw 
            size={16} 
            className={`mr-2 ${pullToRefresh.isRefreshing ? 'animate-spin' : ''}`} 
          />
          {pullToRefresh.isRefreshing ? 'Aggiornamento...' : 'Rilascia per aggiornare'}
        </div>
      )}

      {/* Athletes roster — righe compatte: la squadra intera resta in vista senza scroll */}
      <div className="flex flex-col gap-1.5">
        {gruppi.map(g => (
          <div key={g.label} className="contents">
            {g.label && (
              <div className="font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant px-1 pt-2 first:pt-0">
                {g.label} · {g.atleti.length}
              </div>
            )}
            {g.atleti.map(a => {
          const mieiTempi = tempiPerAtleta.get(a.id) ?? TEMPI_VUOTI;

          const formCheck = CalcoloRitmiRipartenze.valutaNecessitaFormCheck(a, mieiTempi, mesoCorrente);
          const haTempi = mieiTempi.length > 0;
          let migliorCent = Infinity;
          for (const t of mieiTempi) if (t.centesimi < migliorCent) migliorCent = t.centesimi;
          const migliorTempo = haTempi ? formattaTempo(migliorCent) : '—';

          const presenza = presenzaOggi.get(a.id);
          const acwr = acwrPerAtleta.get(a.id);
          const acwrInfo = acwr ? acwrSemantica(acwr) : null;

          if (compatto) {
            return (
              <Card
                key={a.id}
                onClick={() => setSelezionatoId(a.id)}
                padding="sm"
                className="flex items-center gap-2.5 !p-2"
              >
                <div className="athlete-avatar w-9 h-9 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center font-headline-sm text-[12px] font-bold shrink-0">
                  {a.nome?.[0] || 'A'}{a.cognome?.[0] || 'T'}
                </div>
                <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="font-headline-sm text-sm font-bold text-on-surface break-words min-w-0" title={`${a.cognome} ${a.nome}`}>
                    {a.cognome} {a.nome}
                  </span>
                  {classiTesto(a) && (
                    <span className="font-label-caps text-[12px] font-bold text-on-surface-variant bg-surface-container-high rounded-md px-1.5 py-0.5 whitespace-nowrap">
                      {classiTesto(a)}
                    </span>
                  )}
                  {presenza != null && (
                    presenza
                      ? <CircleCheck size={15} className="text-success shrink-0" aria-label="Presente oggi" />
                      : <CircleX size={15} className="text-on-surface-variant shrink-0" aria-label="Assente oggi" />
                  )}
                  {acwrInfo && (
                    <span className={`w-2 h-2 rounded-full shrink-0 ${acwrInfo.dot}`} title={acwrInfo.label} aria-label={acwrInfo.label} />
                  )}
                </div>
                {mostraTempi && (
                  <span className={`font-headline-sm text-sm font-bold tabular-nums shrink-0 ${haTempi ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {migliorTempo}
                  </span>
                )}
                <ChevronRight size={16} className="text-on-surface-variant shrink-0" />
              </Card>
            );
          }

          return (
            <Card
              key={a.id}
              onClick={() => setSelezionatoId(a.id)}
              padding="sm"
              className="flex items-center gap-3"
            >
              <div className="athlete-avatar relative w-11 h-11 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center font-headline-sm text-[13px] font-bold shrink-0">
                {a.nome?.[0] || 'A'}{a.cognome?.[0] || 'T'}
                {a.stato === 'UFFICIALE' && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-secondary ring-2 ring-surface-container-lowest flex items-center justify-center">
                    <Check size={8} strokeWidth={3.5} className="text-on-secondary" />
                  </span>
                )}
                {formCheck.necessario && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-error-container text-error ring-2 ring-surface-container-lowest flex items-center justify-center"
                    title="Aggiorna i tempi di riferimento"
                  >
                    <AlertTriangle size={8} />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1.5">
                  <h3 className="font-headline-sm text-[15px] text-on-surface font-bold break-words min-w-0">
                    {a.cognome} {a.nome}
                  </h3>
                  {a.stato === 'UFFICIALE' && (
                    <BadgeCheck size={14} className="text-primary shrink-0 mt-0.5" />
                  )}
                </div>
                <p className="font-label-caps text-[12px] text-on-surface-variant mt-0.5">
                  {a.stato !== 'UFFICIALE' ? 'In attesa di revisione' : ''}
                </p>
                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                  {classiBadges(a).map(b => (
                    <Badge key={b.label} variant={b.variant} size="sm">{b.label}</Badge>
                  ))}
                  {presenza != null && (
                    presenza
                      ? <CircleCheck size={15} className="text-success shrink-0" aria-label="Presente oggi" />
                      : <CircleX size={15} className="text-on-surface-variant shrink-0" aria-label="Assente oggi" />
                  )}
                  {acwrInfo && (
                    <span className="inline-flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${acwrInfo.dot}`} aria-hidden />
                      <span className="font-label-caps text-[12px] text-on-surface-variant uppercase">{acwrInfo.label}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex flex-col items-end">
                  <span className="font-label-caps text-[12px] text-on-surface-variant uppercase leading-none">Miglior</span>
                  <span className={`font-headline-sm text-[15px] font-bold tabular-nums leading-tight mt-0.5 ${haTempi ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {migliorTempo}
                  </span>
                </div>
                <ChevronRight size={16} className="text-on-surface-variant shrink-0" />
              </div>
            </Card>
          );
            })}
          </div>
        ))}
      </div>
      </div>

      {/* Desktop ≥1024px: scheda atleta affiancata (split-screen ridimensionabile) */}
      {pannelloDettaglio && (
        <>
          <button
            type="button"
            aria-label="Ridimensiona pannello scheda atleta"
            title="Trascina o usa i tasti ← → per ridimensionare"
            onPointerDown={onSplitPointerDown}
            onKeyDown={onSplitKeyDown}
            className="hidden lg:flex lg:shrink-0 lg:w-2 lg:cursor-col-resize items-center justify-center group"
          >
            <span className="h-10 w-1 rounded-full bg-outline-variant group-hover:bg-primary transition-colors" aria-hidden />
          </button>
          <div
            style={splitStyle}
            className="lg:flex lg:flex-col lg:shrink-0 lg:w-[var(--finp-split-atleti)] lg:min-h-0 lg:border-l lg:border-outline-variant lg:pl-2"
          >
            {pannelloDettaglio}
          </div>
        </>
      )}
      </div>

      {/* Modal Nuovo Atleta */}
      {nuovoOpen && (
        <ModalAtleta
          iniziale={null}
          onAnnulla={() => setNuovoOpen(false)}
          onSalva={dati => {
            aggiungiAtleta(dati);
            toast({ variant: 'success', title: 'Atleta aggiunto', message: `${dati.cognome} ${dati.nome} è stato registrato.` });
            setNuovoOpen(false);
          }}
        />
      )}
    </div>
  );
};

export const AtletiScreen: React.FC = () => (
  <ToastProvider>
    <AtletiScreenContent />
  </ToastProvider>
);
