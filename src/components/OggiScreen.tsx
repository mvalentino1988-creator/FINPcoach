import React, { useMemo, useState } from 'react';
import { useApp } from '../data/AppContext';
import {
  CodiceAllenamentoKey,
  DAY_OF_WEEK_FULL_NAMES,
  FASE_MESOCICLO_LABEL,
  ParametriSeduta,
} from '../types';
import { microSemantica, acwrSemantica } from '../lib/semantica';
import {
  daysBetween,
  formattaData,
  getDayOfWeek,
  isBefore,
  isInRange,
  toDateObj,
  todayISO,
  yearsBetween,
} from '../domain/dateUtils';
import { FINPStorage } from '../data/storage';
import { EsercizioEditor } from './EsercizioEditor';
import { GeneraSchedaIAModal } from './GeneraSchedaIAModal';
import { PageHeader } from './PageHeader';
import { ParametriSedutaModal } from './ParametriSedutaModal';
import { AcwrSweetSpotGauge, type AcwrMarker } from './AcwrSweetSpotGauge';
import { codiciConsentiti, generaCodiciSeduta } from '../domain/generatoreCodiciSeduta';
import { CODICI_ALLENAMENTO } from '../domain/codici';
import { risolviParametriSeduta, seduteSettimana } from '../domain/parametriSeduta';
import { isAssenteInData, presentiEffettiviInData } from '../domain/assenze';
import { Riepilogo } from '../domain/riepilogo';
import { CalcoloScienzaNuoto } from '../domain/calcoloCSS';
import { FASE_SUPERCOMPENSAZIONE_META, calcolaSupercompensazione, type FaseSupercompensazione } from '../domain/supercompensazione';
import { calcolaVolumeSessione, type SedutaSettimana } from '../domain/volumePrescritto';
import { VolumeIndividuale } from '../domain/volumeIndividuale';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Flag,
  Gauge,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Timer,
  Trophy,
  Users,
  Waves,
  X,
} from 'lucide-react';
import type { TabKey } from './Navbar';

const ORDINE_CODICI: CodiceAllenamentoKey[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'D'];

const CODICE_TONO: Record<CodiceAllenamentoKey, string> = {
  A1: 'bg-tertiary-container/30 text-tertiary',
  A2: 'bg-primary-container/30 text-primary',
  B1: 'bg-secondary-container/40 text-secondary',
  B2: 'bg-secondary-container/40 text-secondary',
  C1: 'bg-error-container/40 text-error',
  C2: 'bg-error-container/40 text-error',
  C3: 'bg-error-container/40 text-error',
  D: 'bg-tertiary-container/30 text-tertiary',
};

const CODICE_LABEL: Record<CodiceAllenamentoKey, string> = {
  A1: 'Base aerobica',
  A2: 'Capacità aerobica',
  B1: 'Soglia anaerobica',
  B2: 'VO2 max',
  C1: 'Tolleranza lattacida',
  C2: 'Potenza lattacida',
  C3: 'Ritmo gara',
  D: 'Velocità e forza',
};

const SquadraVuota: React.FC = () => {
  const vai = (tab: TabKey, sezione?: string) => {
    if (sezione) sessionStorage.setItem('finp_altro_sezione', sezione);
    window.dispatchEvent(new CustomEvent('finp:navigate', { detail: tab }));
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-space-sm overflow-hidden">
      <PageHeader label="Oggi" title="Seduta e giornata" meta="La schermata operativa quotidiana." />
      <div className="ds-card p-space-lg text-center space-y-space-sm">
        <div className="w-12 h-12 rounded-xl bg-primary text-on-primary mx-auto flex items-center justify-center shadow-primary-sm">
          <Waves size={24} />
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">Inizia da qui</h3>
          <p className="font-body-base text-body-base text-on-surface-variant">
            Crea prima la stagione in <strong className="text-on-surface">Piano</strong>, poi aggiungi gli atleti in <strong className="text-on-surface">Squadra</strong>.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-space-sm">
          <button type="button" onClick={() => vai('altro', 'piano')} className="ds-btn-primary">
            <ArrowUpRight size={16} />
            <span>Vai a Piano</span>
          </button>
          <button type="button" onClick={() => vai('squadra')} className="ds-btn-secondary">
            <Users size={16} />
            <span>Vai a Squadra</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const OggiScreen: React.FC = () => {
  const { stagione, atleti } = useApp();
  if (!stagione || atleti.length === 0) return <SquadraVuota />;
  return <OggiContent />;
};

const formattaMetri = (metri: number): string =>
  metri >= 1000 ? `${(metri / 1000).toFixed(1).replace('.', ',')}k` : `${metri.toLocaleString('it-IT')}`;

const OggiContent: React.FC = () => {
  const {
    stagione,
    // macro non usato in questa schermata
    micro,
    meso,
    chiusure,
    gare,
    atleti,
    condizioni,
    tempi,
    log,
    impostazioni,
    parametriEffettivi,
    assenze,
    impostaOverrideSeduta,
    impostaParametriGiorno,
    rimuoviOverrideSeduta,
  } = useApp();

  const [atletaSelId] = useState<number | null>(null);
  const [modalParametriOpen, setModalParametriOpen] = useState(false);
  const [modalIAOpen, setModalIAOpen] = useState(false);
  const [modalEsercizioOpen, setModalEsercizioOpen] = useState(false);
  const [, setRevisioneStorage] = useState(0);

  // Popup modals per evitare scrolling nella schermata principale
  const [activePopup, setActivePopup] = useState<'squadra' | 'carico' | 'gare' | null>(null);

  const oggi = todayISO();
  const dow = getDayOfWeek(oggi);
  const dowNome = DAY_OF_WEEK_FULL_NAMES[dow];

  const chiusuraOggi = chiusure.find(c => isInRange(oggi, c.dal, c.al));
  const garaOggi = gare.find(g => isInRange(oggi, g.dal, g.al));
  const microCorrente = micro.find(m => isInRange(oggi, m.inizio, m.fine));
  const mesoCorrente = microCorrente ? meso.find(me => me.id === microCorrente.mesocicloId) ?? null : null;
  // macroCorrente non piu' usato: la card mostra microciclo + fase del mesociclo

  const giorniAllenamento = impostazioni.giorni ?? parametriEffettivi.giorniAllenamento;
  const isGiornoAllenamento = giorniAllenamento.includes(dow) && !chiusuraOggi;
  const parametriSeduta = useMemo(() => risolviParametriSeduta(oggi, impostazioni, stagione), [oggi, impostazioni, stagione]);
  const settimanaISO = useMemo(() => seduteSettimana(oggi, giorniAllenamento), [oggi, giorniAllenamento]);
  const settimanaSedute: SedutaSettimana[] = useMemo(
    () => settimanaISO.map(d => ({ data: d, parametri: risolviParametriSeduta(d, impostazioni, stagione) })),
    [settimanaISO, impostazioni, stagione]
  );

  const atletaSel = atletaSelId ? atleti.find(a => a.id === atletaSelId) ?? null : null;
  const etaAtletaSel = atletaSel?.dataNascita ? yearsBetween(atletaSel.dataNascita, oggi) : null;
  const etaSquadra = useMemo(
    () => atleti.map(a => (a.dataNascita ? yearsBetween(a.dataNascita, oggi) : null)).filter((e): e is number => e != null).sort((a, b) => a - b)[0] ?? null,
    [atleti, oggi]
  );

  const volumeSettimana = useMemo(() => {
    if (atletaSel && microCorrente) {
      return VolumeIndividuale.settimana(microCorrente, atletaSel, []).metri;
    }
    return microCorrente?.volumeTargetMetri || 1800 * Math.max(1, giorniAllenamento.length);
  }, [atletaSel, microCorrente, giorniAllenamento]);

  const volume = useMemo(() => {
    return calcolaVolumeSessione({
      micro: microCorrente,
      atleta: atletaSel,
      assenze: [],
      condizioni: atletaSel ? condizioni.filter(c => c.atletaId === atletaSel.id && c.attiva) : [],
      tempi: atletaSel ? tempi.filter(t => t.atletaId === atletaSel.id) : [],
      logSedute: atletaSel ? log.filter(l => l.atletaId === atletaSel.id) : log,
      parametri: parametriSeduta,
      durateSettimana: settimanaSedute,
      volumeSettimanaFallback: volumeSettimana,
    });
  }, [microCorrente, atletaSel, condizioni, tempi, log, parametriSeduta, settimanaSedute, volumeSettimana]);

  const volumeSessione = volume.metriSessione;

  const faseSeduta = mesoCorrente?.fase ?? 'PREPARAZIONE_GENERALE';
  const tipoSeduta = microCorrente?.tipo ?? 'CARICO';

  const rosterDati = useMemo(() => {
    return atleti.map(a => {
      const eta = a.dataNascita ? yearsBetween(a.dataNascita, oggi) : null;
      const opts = {
        fase: faseSeduta,
        tipoMicro: tipoSeduta,
        etaAtleta: eta,
        condizioni: condizioni.filter(c => c.atletaId === a.id && c.attiva),
      };
      return {
        atleta: a,
        eta,
        codici: generaCodiciSeduta(opts).codici,
        consentiti: new Set(codiciConsentiti(opts)),
      };
    });
  }, [atleti, condizioni, oggi, faseSeduta, tipoSeduta]);

  const propostaCodici = useMemo(() => {
    if (atletaSel) {
      return generaCodiciSeduta({
        fase: faseSeduta,
        tipoMicro: tipoSeduta,
        etaAtleta: etaAtletaSel,
        condizioni: condizioni.filter(c => c.atletaId === atletaSel.id && c.attiva),
      }).codici;
    }
    return generaCodiciSeduta({
      fase: faseSeduta,
      tipoMicro: tipoSeduta,
      etaAtleta: etaSquadra,
      condizioni: condizioni.filter(c => c.attiva),
    }).codici;
  }, [atletaSel, etaAtletaSel, etaSquadra, faseSeduta, tipoSeduta, condizioni]);

  // Un solo significato di "presenti": gli effettivi della seduta di oggi
  // (stessa fonte di Regia/Cronometro: atletiPresentiIds meno gli assenti).
  const { presentiOggi, assentiOggi, _nonConvocatiOggi } = useMemo(() => {
    const presentiIds = presentiEffettiviInData(oggi, atleti, assenze, parametriSeduta.atletiPresentiIds);
    const convocati = new Set(parametriSeduta.atletiPresentiIds ?? atleti.map(a => a.id));
    const assenti = atleti.filter(a => convocati.has(a.id) && isAssenteInData(a.id, oggi, assenze)).length;
    return {
      presentiOggi: presentiIds.length,
      assentiOggi: assenti,
      _nonConvocatiOggi: atleti.length - convocati.size,
    };
  }, [oggi, atleti, assenze, parametriSeduta.atletiPresentiIds]);

  const seduteSvolteSettimana = useMemo(() => {
    return settimanaISO.filter(d => isBefore(d, oggi));
  }, [settimanaISO, oggi]);

  const volumeSvoltoSettimana = useMemo(() => {
    const logsSettimana = log.filter(l => settimanaISO.includes(l.data) && l.presente);
    const totale = logsSettimana.reduce((sum, l) => sum + (l.metriEffettivi || 0), 0);
    return atleti.length > 0 ? Math.round(totale / atleti.length) : totale;
  }, [log, settimanaISO, atleti]);

  const percVolumeSettimana = useMemo(() => {
    if (!volumeSettimana || volumeSettimana <= 0) return 0;
    return Math.min(100, Math.round((volumeSvoltoSettimana / volumeSettimana) * 100));
  }, [volumeSvoltoSettimana, volumeSettimana]);

  const prossimaGara = useMemo(() => {
    const future = gare.filter(g => !isBefore(g.dal, oggi)).sort((a, b) => a.dal.localeCompare(b.dal));
    if (future.length === 0) return null;
    const g = future[0];
    const diffDays = Math.ceil((toDateObj(g.dal).getTime() - toDateObj(oggi).getTime()) / 86400000);
    return { ...g, diffDays: Math.max(0, diffDays) };
  }, [gare, oggi]);

  // Calendario gare imminenti (cockpit desktop): le prime 3 future.
  const prossimeGare = useMemo(
    () => gare
      .filter(g => !isBefore(g.dal, oggi))
      .sort((a, b) => a.dal.localeCompare(b.dal))
      .slice(0, 3)
      .map(g => ({
        ...g,
        diffDays: Math.max(0, Math.ceil((toDateObj(g.dal).getTime() - toDateObj(oggi).getTime()) / 86400000)),
      })),
    [gare, oggi]
  );

  // Alert carico ACWR sintetico di squadra (gauge Sweet Spot mobile + cockpit desktop).
  const acwrSquadra = useMemo(() => {
    let aRischio = 0;
    let valutati = 0;
    let somma = 0;
    let peggiore: 'sotto-allenamento' | 'ottimale' | 'attenzione' | 'elevato' = 'ottimale';
    const rango: Record<string, number> = { 'sotto-allenamento': 0, ottimale: 0, attenzione: 1, elevato: 2 };
    const markers: AcwrMarker[] = [];
    for (const a of atleti) {
      const settimane = Riepilogo.perAtleta(a, log, micro, assenze, 5, { tempi, condizioni });
      if (settimane.length === 0) continue;
      const r = CalcoloScienzaNuoto.calcolaACWR(
        settimane[0].caricoUA,
        settimane.slice(1).map(s => s.caricoUA)
      );
      valutati += 1;
      somma += r.acwrRapporto;
      markers.push({ id: a.id, valore: r.acwrRapporto, titolo: `${a.cognome} ${a.nome}` });
      if (r.livelloRischio === 'attenzione' || r.livelloRischio === 'elevato') aRischio += 1;
      if (rango[r.livelloRischio] > rango[peggiore]) peggiore = r.livelloRischio;
    }
    const rapporto = valutati > 0 ? somma / valutati : null;
    return { aRischio, valutati, peggiore, rapporto, markers, info: acwrSemantica(peggiore) };
  }, [atleti, log, micro, assenze, tempi, condizioni]);

  // Distribuzione degli stati di supercompensazione della squadra (laboratorio desktop).
  const supercompensazioneSquadra = useMemo(() => {
    const conteggi: Record<FaseSupercompensazione, number> = {
      AFFATICAMENTO_ACUTO: 0,
      RECUPERO_IN_CORSO: 0,
      SUPERCOMPENSAZIONE: 0,
      DETRAINING: 0,
    };
    const pronti: { id: number; nome: string; freschezza: number }[] = [];
    for (const a of atleti) {
      if (!log.some(l => l.atletaId === a.id && l.presente)) continue;
      const r = calcolaSupercompensazione({
        atleta: a,
        log,
        tempi,
        condizioni,
        assenze,
        curva: false,
      });
      conteggi[r.fase] += 1;
      if (r.fase === 'SUPERCOMPENSAZIONE') {
        pronti.push({ id: a.id, nome: `${a.cognome} ${a.nome}`, freschezza: r.freschezza });
      }
    }
    pronti.sort((x, y) => y.freschezza - x.freschezza);
    return { conteggi, pronti };
  }, [atleti, log, tempi, condizioni, assenze]);

  // Atleti rientrati dopo un'assenza prolungata (>= 14 gg) nelle ultime 2 settimane:
  // il loro carico e' maggiorato dal fattore di rientro graduale (vedi caricoOggettivo).
  const rientriRecenti = useMemo(() => {
    const out: { id: number; nome: string; giorni: number }[] = [];
    for (const a of atleti) {
      for (const ass of assenze) {
        if (ass.atletaId !== a.id) continue;
        if (daysBetween(ass.dal, ass.al) + 1 < 14) continue;
        const daRientro = daysBetween(ass.al, oggi);
        if (daRientro >= 0 && daRientro <= 14) {
          out.push({ id: a.id, nome: `${a.cognome} ${a.nome}`, giorni: daRientro });
          break;
        }
      }
    }
    return out.sort((x, y) => x.giorni - y.giorni);
  }, [atleti, assenze, oggi]);

  const vai = (tab: TabKey, sezione?: string, datiTab?: string) => {
    if (sezione) sessionStorage.setItem('finp_altro_sezione', sezione);
    if (datiTab) sessionStorage.setItem('finp_dati_tab', datiTab);
    window.dispatchEvent(new CustomEvent('finp:navigate', { detail: tab }));
  };

  const statusLabel = chiusuraOggi ? 'Impianto Chiuso' : garaOggi ? 'Gara Ufficiale' : isGiornoAllenamento ? 'Allenamento Odierno' : 'Giorno di Riposo';
  const microInfo = microSemantica(microCorrente?.tipo);
  const faseLabel = mesoCorrente ? FASE_MESOCICLO_LABEL[mesoCorrente.fase] : null;
  const [attenzioniOpen, setAttenzioniOpen] = useState(false);
  const [dettagliOpen, setDettagliOpen] = useState(false);
  const [backupChiuso, setBackupChiuso] = useState(false);

  // Prossima seduta di allenamento (per il giorno di riposo).
  const prossimaSeduta = (() => {
    const base = toDateObj(oggi);
    for (let i = 1; i <= 14; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const dowISO = getDayOfWeek(iso);
      if (giorniAllenamento.includes(dowISO)) {
        return { iso, dow: DAY_OF_WEEK_FULL_NAMES[dowISO] };
      }
    }
    return null;
  })();

  // Promemoria backup: i dati sono solo locali (allowBackup=false), quindi
  // disinstallare l'app li cancella. Avviso se mai esportato o oltre la soglia.
  const backupReminder = useMemo(() => {
    const raw = FINPStorage.getUltimoBackup();
    // eslint-disable-next-line react-hooks/purity -- memoria del giorno: la precisione è il giorno, non il millisecondo
    const giorni = raw ? Math.floor((Date.now() - new Date(raw).getTime()) / 86400000) : null;
    const configurata = Number(localStorage.getItem('finp_backup_reminder_days'));
    const soglia = Number.isFinite(configurata) && configurata > 0 ? configurata : 14;
    return { giorni, soglia, scaduto: giorni == null || giorni > soglia };
  }, []);

  const noteTecniche = useMemo(
    () => condizioni
      .filter(c => c.attiva)
      .slice(0, 3)
      .flatMap(c => {
        const atleta = atleti.find(a => a.id === c.atletaId);
        return atleta ? [{ ...c, atleta }] : [];
      }),
    [condizioni, atleti]
  );

  // Attenzioni ordinate per urgenza: medico > gara oggi > gara vicina > chiusura.
  const attenzioni = useMemo(() => {
    const lista: { id: string; priorita: number; icon: React.ReactNode; testo: string }[] = [];
    for (const n of noteTecniche) {
      lista.push({
        id: `med-${n.id}`,
        priorita: 0,
        icon: <Stethoscope size={15} className="text-error shrink-0 mt-0.5" />,
        testo: `${n.atleta.cognome} ${n.atleta.nome}: ${n.descrizione}`,
      });
    }
    if (garaOggi) {
      lista.push({
        id: 'gara-oggi',
        priorita: 1,
        icon: <Flag size={15} className="text-tertiary shrink-0 mt-0.5" />,
        testo: `Gara oggi: ${garaOggi.nome}${garaOggi.luogo ? ` · ${garaOggi.luogo}` : ''}`,
      });
    }
    if (prossimaGara && !garaOggi && prossimaGara.diffDays <= 14) {
      lista.push({
        id: 'gara-vicina',
        priorita: 2,
        icon: <Flag size={15} className="text-tertiary shrink-0 mt-0.5" />,
        testo: `Prossima gara tra ${prossimaGara.diffDays} gg: ${prossimaGara.nome}`,
      });
    }
    if (chiusuraOggi) {
      lista.push({
        id: 'chiusura',
        priorita: 3,
        icon: <AlertTriangle size={15} className="text-warning shrink-0 mt-0.5" />,
        testo: `Impianto chiuso oggi: ${chiusuraOggi.motivo ?? 'chiusura programmata'}`,
      });
    }
    return lista.sort((a, b) => a.priorita - b.priorita);
  }, [noteTecniche, garaOggi, prossimaGara, chiusuraOggi]);

  const workoutOggi = useMemo(() => {
    const dataIt = formattaData(oggi);
    const list = FINPStorage.getCustomWorkouts().filter(w => w.data === oggi || w.data === dataIt);
    return list.find(w => w.atletaId == null) ?? list[0] ?? null;
  }, [oggi]);
  const sessioneAttiva = isGiornoAllenamento || garaOggi != null;

  return (
    <div className="oggi-screen flex flex-col h-full min-h-0 gap-space-sm overflow-y-auto px-0.5 pt-1 text-on-surface">
      {/* Intestazione compatta: data + dettagli seduta */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5 text-on-surface-variant font-label-caps uppercase tracking-wider min-w-0">
          <Calendar size={14} className="text-tertiary shrink-0" />
          <span className="whitespace-normal break-words leading-tight">{dowNome} {formattaData(oggi)}</span>
        </div>
        <button
          type="button"
          onClick={() => setDettagliOpen(true)}
          className="shrink-0 inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-caps text-label-caps font-bold uppercase tracking-wider"
        >
          Dettagli seduta
        </button>
      </div>

      {/* Promemoria backup: chip discreto e chiudibile */}
      {backupReminder.scaduto && !backupChiuso && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-warning/10 border border-warning/30">
          <AlertTriangle size={15} className="text-warning shrink-0" />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('finp:open-backup'))}
            className="flex-1 min-w-0 min-h-[44px] text-left text-xs font-semibold text-on-surface"
          >
            {backupReminder.giorni == null
              ? 'Nessun backup: i dati sono solo su questo dispositivo.'
              : `Backup vecchio di ${backupReminder.giorni} giorni.`}
          </button>
          <button
            type="button"
            onClick={() => setBackupChiuso(true)}
            aria-label="Chiudi avviso backup"
            className="shrink-0 w-11 h-11 -my-1.5 flex items-center justify-center text-on-surface-variant"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Card unica "Seduta di oggi" — Bento & Glass Sport UI (Apple Fitness+ style) */}
      <section className="ds-bento-card ds-gradient-aquatic p-6 pb-[calc(1.5rem+var(--safe-bottom,0px))] lg:pb-6 flex flex-col gap-4 relative overflow-hidden flex-1 min-h-0 lg:flex-none">
        <div className="aquatic-glow lg:hidden" aria-hidden />
        <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between gap-2 flex-wrap relative z-10">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="px-3 py-1 rounded-full bg-white/25 text-white font-label-caps text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              {microInfo.label}
            </span>
            {faseLabel && (
              <span className="px-3 py-1 rounded-full bg-black/20 text-white/90 font-label-caps text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                {faseLabel}
              </span>
            )}
          </div>
          <span className="font-label-caps text-white/90 uppercase tracking-wider shrink-0 font-bold bg-black/15 px-3 py-1 rounded-full backdrop-blur-md">
            {parametriSeduta.durataMin} min · {parametriSeduta.vascaMetri}m
          </span>
        </div>

        <div className="space-y-1 relative z-10">
          <h2 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            {sessioneAttiva ? 'Seduta di oggi' : workoutOggi ? 'Scheda salvata per oggi' : statusLabel}
          </h2>
          {(sessioneAttiva || workoutOggi) && (
            <p className="font-body-base text-white/90 text-sm sm:text-base font-medium">
              {workoutOggi
                ? `Scheda pronta${workoutOggi.metriTotali ? ` · ${workoutOggi.metriTotali.toLocaleString('it-IT')} m` : ''}${propostaCodici.length ? ` · Focus ${propostaCodici.join(' + ')}` : ''}`
                : `Focus ${propostaCodici.join(' + ')}`}
            </p>
          )}
        </div>

        {(sessioneAttiva || workoutOggi) ? (
          <>
            {/* Metriche in Bento Grid pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 relative z-10">
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10">
                <Gauge size={18} className="text-white shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] text-white/70 uppercase tracking-wider font-bold">Volume</span>
                  <span className="block text-sm font-bold text-white tabular-nums">{formattaMetri(workoutOggi?.metriTotali && !sessioneAttiva ? workoutOggi.metriTotali : volumeSessione)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10">
                <Users size={18} className="text-white shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] text-white/70 uppercase tracking-wider font-bold">Presenze</span>
                  <span className="block text-sm font-bold text-white tabular-nums">{presentiOggi}/{atleti.length} presenti</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePopup('gare')}
                className="col-span-2 sm:col-span-1 flex items-center gap-2.5 p-3 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 text-left hover:bg-black/30 transition"
              >
                <Trophy size={18} className="text-white shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] text-white/70 uppercase tracking-wider font-bold">Prossima Gara</span>
                  <span className="block text-sm font-bold text-white truncate">{prossimaGara ? `${prossimaGara.diffDays} gg` : 'Nessuna'}</span>
                </div>
              </button>
            </div>

            <AcwrSweetSpotGauge
              tone="onDark"
              valore={acwrSquadra.rapporto}
              markers={acwrSquadra.markers}
              label="ACWR squadra"
              hint={acwrSquadra.valutati > 0
                ? `${acwrSquadra.aRischio}/${acwrSquadra.valutati} atleti in zona di attenzione`
                : 'Dati insufficienti per il calcolo'}
              className="relative z-10 shrink-0"
            />

            <button
              type="button"
              onClick={() => { navigator.vibrate?.(15); vai('vasca'); }}
              className="mt-auto w-full min-h-[56px] rounded-2xl bg-white text-slate-900 font-headline-sm text-base font-extrabold flex items-center justify-center gap-3 shadow-float active:scale-[0.98] transition-transform relative z-10 hover:bg-slate-50"
            >
              <Timer size={24} className="text-primary" />
              <span>Entra in Vasca →</span>
            </button>
          </>
        ) : (
          <p className="font-body-base text-white/90 relative z-10">
            Riposo{prossimaSeduta ? ` · prossima seduta ${prossimaSeduta.dow} ${formattaData(prossimaSeduta.iso)}` : ''}
          </p>
        )}
      </section>

      {/* Cockpit DESKTOP (≥1024px): cabina di regia, programmazione & analisi */}
      <section className="hidden lg:grid grid-cols-3 gap-space-sm" aria-label="Cockpit programmazione e analisi">
        {/* Riepilogo squadra */}
        <div className="ds-card ds-slate-card p-space-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-on-surface-variant font-label-caps uppercase tracking-wider">
            <Users size={15} className="text-tertiary" />
            <span>Riepilogo squadra</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-surface-container-low p-2.5 text-center">
              <div className="font-headline-md text-headline-md text-primary tabular-nums">{presentiOggi}</div>
              <div className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider">Presenti</div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-2.5 text-center">
              <div className="font-headline-md text-headline-md text-on-surface tabular-nums">{assentiOggi}</div>
              <div className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider">Assenti</div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-2.5 text-center">
              <div className="font-headline-md text-headline-md text-on-surface tabular-nums">{atleti.length}</div>
              <div className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider">Rosa</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => vai('squadra')}
            className="mt-auto inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors"
          >
            <Users size={15} />
            <span>Apri squadra (lista + scheda)</span>
          </button>
        </div>

        {/* Gare imminenti */}
        <div className="ds-card ds-slate-card p-space-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-on-surface-variant font-label-caps uppercase tracking-wider">
            <Trophy size={15} className="text-tertiary" />
            <span>Gare imminenti</span>
          </div>
          {prossimeGare.length === 0 ? (
            <p className="font-body-sm text-on-surface-variant">Nessuna gara futura in calendario.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {prossimeGare.map(g => (
                <li key={g.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low px-3 py-2">
                  <div className="min-w-0">
                    <div className="font-label-md text-label-md font-semibold text-on-surface truncate">{g.nome}</div>
                    <div className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider truncate">
                      {formattaData(g.dal)}{g.luogo ? ` · ${g.luogo}` : ''}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 text-primary font-label-caps text-[11px] font-bold px-2.5 py-1 tabular-nums">
                    {g.diffDays} gg
                  </span>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => vai('piano')}
            className="mt-auto inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors"
          >
            <Calendar size={15} />
            <span>Programmazione stagionale</span>
          </button>
        </div>

        {/* Carico ACWR & analisi */}
        <div className="ds-card ds-slate-card p-space-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-on-surface-variant font-label-caps uppercase tracking-wider">
            <Activity size={15} className="text-tertiary" />
            <span>Carico &amp; analisi</span>
          </div>
          <div className="rounded-xl bg-surface-container-low p-3">
            <AcwrSweetSpotGauge
              valore={acwrSquadra.rapporto}
              markers={acwrSquadra.markers}
              label="ACWR squadra"
              hint={acwrSquadra.valutati > 0
                ? `${acwrSquadra.aRischio}/${acwrSquadra.valutati} atleti in zona di attenzione`
                : 'Dati insufficienti per il calcolo'}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-auto">
            <button
              type="button"
              onClick={() => vai('altro', 'dati', 'biomeccanica')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors"
            >
              <Activity size={15} />
              <span>Analisi</span>
            </button>
            <button
              type="button"
              onClick={() => vai('altro', 'dati')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors"
            >
              <ArrowUpRight size={15} />
              <span>Backup</span>
            </button>
          </div>
        </div>
      </section>

      {/* Laboratorio DESKTOP (≥1024px): quadro fisiologico di squadra */}
      <section className="hidden lg:grid grid-cols-3 gap-space-sm" aria-label="Quadro fisiologico di squadra">
        {/* Distribuzione stati di supercompensazione */}
        <div className="ds-card ds-slate-card p-space-sm flex flex-col gap-3 col-span-2">
          <div className="flex items-center gap-2 text-on-surface-variant font-label-caps uppercase tracking-wider">
            <Activity size={15} className="text-tertiary" />
            <span>Supercompensazione · quadro di squadra</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['SUPERCOMPENSAZIONE', 'RECUPERO_IN_CORSO', 'AFFATICAMENTO_ACUTO', 'DETRAINING'] as FaseSupercompensazione[]).map(fase => {
              const meta = FASE_SUPERCOMPENSAZIONE_META[fase];
              return (
                <div key={fase} className={`rounded-xl border p-2.5 flex flex-col gap-1.5 ${meta.chip}`}>
                  <span className="flex items-center gap-1.5 font-label-caps text-[11px] uppercase tracking-wider leading-tight">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                    <span className="min-w-0">{meta.label}</span>
                  </span>
                  <span className="font-headline-md text-headline-md tabular-nums">
                    {supercompensazioneSquadra.conteggi[fase]}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex flex-col gap-1.5 mt-auto">
            {acwrSquadra.aRischio > 0 && (
              <p className="flex items-center gap-2 font-body-sm text-error">
                <AlertTriangle size={14} className="shrink-0" />
                <span>Sovraccarico ACWR: {acwrSquadra.aRischio} {acwrSquadra.aRischio === 1 ? 'atleta' : 'atleti'} in zona di attenzione.</span>
              </p>
            )}
            {rientriRecenti.length > 0 && (
              <p className="flex items-center gap-2 font-body-sm text-warning">
                <AlertTriangle size={14} className="shrink-0" />
                <span>Rientro post-assenza: {rientriRecenti.map(r => `${r.nome} (${r.giorni} gg)`).join(', ')}. Carico rientro graduale attivo.</span>
              </p>
            )}
            {acwrSquadra.aRischio === 0 && rientriRecenti.length === 0 && (
              <p className="font-body-sm text-on-surface-variant">Nessun sovraccarico o rientro critico rilevato.</p>
            )}
          </div>
        </div>

        {/* Finestra di supercompensazione: atleti pronti per lavoro di qualità */}
        <div className="ds-card ds-slate-card p-space-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-on-surface-variant font-label-caps uppercase tracking-wider">
            <Sparkles size={15} className="text-tertiary" />
            <span>Pronti per qualità</span>
          </div>
          {supercompensazioneSquadra.pronti.length === 0 ? (
            <p className="font-body-sm text-on-surface-variant">
              Nessun atleta in finestra di supercompensazione. Le prossime sedute restano su carichi organici A1/A2.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {supercompensazioneSquadra.pronti.map(p => (
                <li key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-secondary-container/40 border border-secondary/20 px-3 py-2">
                  <span className="font-label-md text-label-md font-semibold text-on-surface truncate min-w-0">{p.nome}</span>
                  <span className="shrink-0 rounded-full bg-secondary/15 text-secondary font-label-caps text-[11px] font-bold px-2.5 py-1 tabular-nums">
                    {p.freschezza}%
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-auto font-body-sm text-on-surface-variant leading-snug">
            Suggerimento: sfrutta la finestra con lavoro B2/C1 o test gara; per gli atleti affaticati mantieni scarico A1.
          </p>
        </div>
      </section>

      {/* Attenzioni del giorno: una riga, dettaglio in bottom sheet */}
      {attenzioni.length > 0 && (
        <button
          type="button"
          onClick={() => setAttenzioniOpen(true)}
          className="w-full flex items-center justify-between gap-2 ds-card px-space-sm py-1 text-left min-h-[52px]"
        >
          <span className="flex items-center gap-2 font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">
            <AlertTriangle size={15} className="text-warning" />
            Attenzioni · {attenzioni.length}
          </span>
          <ChevronDown size={16} className="text-on-surface-variant" />
        </button>
      )}

      {/* Bottom sheet Attenzioni (include note tecniche bordo vasca) */}
      {attenzioniOpen && attenzioni.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Attenzioni del giorno">
          <button type="button" aria-label="Chiudi attenzioni" tabIndex={-1} onClick={() => setAttenzioniOpen(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-3 animate-slide-up max-h-[70dvh] overflow-y-auto pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold">Attenzioni del giorno</h3>
              <button type="button" onClick={() => setAttenzioniOpen(false)} aria-label="Chiudi" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {attenzioni.map(a => (
                <li key={a.id} className="flex items-start gap-2.5 text-body-sm text-on-surface bg-surface-container-low rounded-xl p-3">
                  {a.icon}
                  <span className="min-w-0">{a.testo}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Bottom sheet Dettagli seduta: codici metabolici + azioni secondarie */}
      {dettagliOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Dettagli seduta">
          <button type="button" aria-label="Chiudi dettagli" tabIndex={-1} onClick={() => setDettagliOpen(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 animate-slide-up max-h-[80dvh] overflow-y-auto pb-[max(1.25rem,var(--safe-bottom,0px))]">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm font-bold">Dettagli seduta</h3>
              <button type="button" onClick={() => setDettagliOpen(false)} aria-label="Chiudi" className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                ['Fase', faseLabel ?? '—'],
                ['Microciclo', microInfo.label],
                ['Durata', `${parametriSeduta.durataMin} min`],
                ['Vasca', `${parametriSeduta.vascaMetri} m`],
                ['Volume sett.', `${percVolumeSettimana}%`],
                ['Presenze', `${presentiOggi}/${atleti.length}`],
                ['Assenti', `${assentiOggi}`],
              ].map(([k, v]) => (
                <div key={k} className="bg-surface-container-low rounded-lg p-2.5 min-w-0">
                  <div className="font-label-caps text-[12px] text-on-surface-variant uppercase tracking-wider">{k}</div>
                  <div className="font-label-md text-label-md font-bold text-on-surface leading-snug break-words">{v}</div>
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between text-on-surface-variant font-label-caps uppercase tracking-wider px-0.5 mb-1.5">
                <span>Codici Metabolici FINP</span>
                <span className="text-primary">{percVolumeSettimana}% sett.</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {[...propostaCodici]
                  .sort((a, b) => ORDINE_CODICI.indexOf(a) - ORDINE_CODICI.indexOf(b))
                  .map(codice => {
                    const info = CODICI_ALLENAMENTO[codice];
                    return (
                      <div key={codice} className="p-2 rounded-lg bg-surface-container-low flex items-center gap-2 min-w-0">
                        <div className={`w-6 h-6 rounded flex items-center justify-center font-label-caps font-bold shrink-0 ${CODICE_TONO[codice]}`}>
                          {codice}
                        </div>
                        <div className="min-w-0 flex flex-col">
                          <span className="text-on-surface font-label-caps font-semibold leading-snug">{CODICE_LABEL[codice]}</span>
                          <span className="text-on-surface-variant font-body-sm leading-snug text-[12px]">{info?.ambito ?? info?.nome}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setDettagliOpen(false); setModalParametriOpen(true); }}
                className="h-12 rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 active:bg-surface-container-high transition-colors"
              >
                <SlidersHorizontal size={18} className="text-primary" />
                <span>Adatta Carichi</span>
              </button>
              <button
                type="button"
                onClick={() => { setDettagliOpen(false); setModalIAOpen(true); }}
                className="h-12 rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 active:bg-surface-container-high transition-colors"
              >
                <Sparkles size={18} className="text-on-surface-variant" />
                <span>Prepara con IA</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODALS */}
      {activePopup === 'squadra' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <button type="button" aria-label="Chiudi finestra" tabIndex={-1} onClick={() => setActivePopup(null)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 text-on-surface animate-slide-up max-h-[80vh] flex flex-col" role="dialog" aria-modal="true" aria-label="Atleti in squadra">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-base font-bold">Atleti in Squadra ({atleti.length})</h3>
              <button type="button" onClick={() => setActivePopup(null)} className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {rosterDati.map(({ atleta: a, eta }) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
                  <span className="font-headline-sm text-on-surface">{a.cognome} {a.nome}</span>
                  <span className="font-label-caps text-label-caps text-on-surface-variant">{eta != null ? `${eta} anni` : ''}</span>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => { setActivePopup(null); vai('squadra'); }} className="ds-btn-primary w-full py-3 rounded-xl justify-center">
              Gestisci Squadra Completa
            </button>
          </div>
        </div>
      )}

      {activePopup === 'carico' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <button type="button" aria-label="Chiudi finestra" tabIndex={-1} onClick={() => setActivePopup(null)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 text-on-surface animate-slide-up" role="dialog" aria-modal="true" aria-label="Dettaglio carico settimanale">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-base font-bold">Dettaglio Volume Settimanale</h3>
              <button type="button" onClick={() => setActivePopup(null)} className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <p className="font-body-base text-on-surface-variant">Volume svolto: <strong className="text-on-surface">{volumeSvoltoSettimana.toLocaleString('it-IT')} m</strong> su {volumeSettimana.toLocaleString('it-IT')} m target ({percVolumeSettimana}%).</p>
              <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${percVolumeSettimana}%` }} />
              </div>
              <p className="font-body-base text-on-surface-variant">{seduteSvolteSettimana.length} sedute svolte su {settimanaISO.length} totali in programma questa settimana.</p>
            </div>
            <button type="button" onClick={() => { setActivePopup(null); vai('altro', 'piano'); }} className="ds-btn-primary w-full py-3 rounded-xl justify-center">
              Vedi Piano Microciclo
            </button>
          </div>
        </div>
      )}

      {activePopup === 'gare' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <button type="button" aria-label="Chiudi finestra" tabIndex={-1} onClick={() => setActivePopup(null)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-2xl p-5 max-w-md w-full shadow-float border border-outline-variant space-y-4 text-on-surface animate-slide-up" role="dialog" aria-modal="true" aria-label="Prossime gare">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-base font-bold">Prossime Gare FINP</h3>
              <button type="button" onClick={() => setActivePopup(null)} className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-surface-container">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              {prossimaGara ? (
                <div className="p-3 rounded-xl bg-surface-container-low space-y-1">
                  <h4 className="font-headline-sm text-on-surface">{prossimaGara.nome}</h4>
                  <p className="font-body-base text-on-surface-variant">{formattaData(prossimaGara.dal)} · {prossimaGara.luogo}</p>
                  <p className="font-label-caps text-label-caps text-primary font-bold">Manca {prossimaGara.diffDays} giorni</p>
                </div>
              ) : (
                <p className="font-body-base text-on-surface-variant">Nessuna gara futura in programma.</p>
              )}
            </div>
            <button type="button" onClick={() => { setActivePopup(null); vai('altro', 'piano'); }} className="ds-btn-primary w-full py-3 rounded-xl justify-center">
              Vedi gare in Piano
            </button>
          </div>
        </div>
      )}

      {modalParametriOpen && (
        <ParametriSedutaModal
          open={modalParametriOpen}
          dataISO={oggi}
          giorno={dow}
          iniziali={parametriSeduta}
          origine={parametriSeduta.origine}
          settimana={settimanaSedute}
          volumeSettimana={volumeSettimana}
          passo100m={volume.passo100mCentesimi}
          onClose={() => setModalParametriOpen(false)}
          onApplicaOggi={(p: ParametriSeduta) => impostaOverrideSeduta(oggi, p)}
          onApplicaGiorno={(p: ParametriSeduta) => impostaParametriGiorno(dow, p)}
          onRimuoviOverride={() => rimuoviOverrideSeduta(oggi)}
        />
      )}

      {modalIAOpen && (
        <GeneraSchedaIAModal
          open={modalIAOpen}
          onClose={() => setModalIAOpen(false)}
          onSchedaGenerata={(testo: string) => {
            const customWorkouts = FINPStorage.getCustomWorkouts();
            const newWorkout = {
              id: Date.now().toString(),
              data: formattaData(oggi),
              testo,
              creatoIl: new Date().toISOString(),
              atletaId: atletaSel?.id ?? null,
              metriTotali: 0,
              codici: propostaCodici,
              fonte: 'ia' as const,
            };
            FINPStorage.saveCustomWorkouts([newWorkout, ...customWorkouts]);
            setRevisioneStorage(v => v + 1);
          }}
          data={oggi}
          atleta={atletaSel}
          fase={mesoCorrente?.fase ?? 'PREPARAZIONE_GENERALE'}
          tipoMicro={microCorrente?.tipo ?? 'CARICO'}
          parametri={parametriSeduta}
          volumeSessione={volumeSessione}
          volumeSettimana={volumeSettimana}
          tempi={atletaSel ? tempi.filter(t => t.atletaId === atletaSel.id) : []}
          codiciAllenamento={propostaCodici}
        />
      )}

      {modalEsercizioOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <button type="button" aria-label="Chiudi finestra" tabIndex={-1} onClick={() => setModalEsercizioOpen(false)} className="absolute inset-0 cursor-default" />
          <div className="relative bg-surface-container-lowest rounded-2xl p-5 max-w-lg w-full shadow-float border border-outline-variant space-y-4 text-on-surface animate-slide-up max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Editor esercizio">
            <EsercizioEditor
              onSalva={(testo, metri) => {
                const customWorkouts = FINPStorage.getCustomWorkouts();
                const newWorkout = {
                  id: Date.now().toString(),
                  data: formattaData(oggi),
                  testo,
                  creatoIl: new Date().toISOString(),
                  atletaId: atletaSel?.id ?? null,
                  metriTotali: metri,
                  codici: propostaCodici,
                  fonte: 'manuale' as const,
                };
                FINPStorage.saveCustomWorkouts([newWorkout, ...customWorkouts]);
                setModalEsercizioOpen(false);
              }}
              onAnnulla={() => setModalEsercizioOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
