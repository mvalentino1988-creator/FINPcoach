/**
 * CURVA DI SUPERCOMPENSAZIONE INDIVIDUALE.
 *
 * Modello fisiologico a due componenti (impulso-risposta, stile Banister) calcolato
 * PER OGNI SINGOLO ATLETA a partire dal carico OGGETTIVO delle sedute svolte
 * (vedi domain/caricoOggettivo.ts). Ogni seduta lascia due tracce che decadono:
 *
 *   - FORMA (fitness):  decade lentamente (tauForma);
 *   - FATICA:           decade rapidamente (tauFatica, modulato dal profilo atleta).
 *
 * L'indice di PRONTEZZA (freschezza, 0-100%) combina le due: basso subito dopo un
 * carico importante (affaticamento acuto), cresce man mano che la fatica si smaltisce
 * (finestra di supercompensazione) e infine cala per l'involuzione (detraining) se lo
 * stimolo non viene rinnovato.
 *
 * Fasi mostrate all'allenatore:
 *   - AFFATICAMENTO_ACUTO: recupero incompleto -> scarico aerobico A1;
 *   - RECUPERO_IN_CORSO:   fatica in smaltimento -> A2 a basso impatto;
 *   - SUPERCOMPENSAZIONE:  finestra/picco -> lavoro di qualita' B2/C1 o test gara;
 *   - DETRAINING:          stimolo troppo vecchio -> ripresa progressiva A1/A2.
 */
import { Assenza, Atleta, CondizioneMedica, LogSeduta, Tempo } from '../types';
import { addDays, daysBetween, todayISO } from './dateUtils';
import { caricoSessione, fattoreAdattamento, velocitaRiferimento } from './caricoOggettivo';
import { FINPSpecialistAI } from './finpAnalisiMedica';

export type FaseSupercompensazione =
  | 'AFFATICAMENTO_ACUTO'
  | 'RECUPERO_IN_CORSO'
  | 'SUPERCOMPENSAZIONE'
  | 'DETRAINING';

/** Costanti di decadimento (giorni) del modello a due componenti. */
export const TAU_FORMA = 40;
export const TAU_FATICA = 10;
/** Peso della fatica rispetto alla forma nell'indice di prontezza. */
const K_FATICA = 1.8;
/** Oltre questa soglia di giorni senza stimolo si entra in involuzione. */
export const SOGLIA_DETRAINING_GIORNI = 24;
/** Giorni di storico e di proiezione disegnati nella curva. */
export const CURVA_PASSATO_GIORNI = 28;
export const CURVA_FUTURO_GIORNI = 14;

export interface PuntoCurvaSupercompensazione {
  data: string;
  /** Offset in giorni rispetto a oggi (negativo = passato). */
  offsetGiorni: number;
  forma: number;
  fatica: number;
  /** Indice di prontezza 0-100. */
  prontezza: number;
}

export interface RisultatoSupercompensazione {
  fase: FaseSupercompensazione;
  /** Indice di freschezza/prontezza 0-100. */
  freschezza: number;
  /** Giorni dall'ultima seduta svolta (null se nessuna seduta). */
  giorniDallUltimaSeduta: number | null;
  /** Carico oggettivo (UA) accumulato negli ultimi 7 giorni. */
  caricoUltimi7: number;
  /** Finestra di recupero stimata (giorni) per il profilo dell'atleta. */
  finestraRecuperoGiorni: number;
  /** Suggerimento operativo per la prossima seduta. */
  suggerimento: string;
  /** Dettaglio testuale della fase corrente. */
  dettaglio: string;
  curva: PuntoCurvaSupercompensazione[];
}

export interface MetaSupercompensazione {
  label: string;
  chip: string;
  dot: string;
  suggerimento: string;
}

export const FASE_SUPERCOMPENSAZIONE_META: Record<FaseSupercompensazione, MetaSupercompensazione> = {
  AFFATICAMENTO_ACUTO: {
    label: 'Affaticamento acuto',
    chip: 'border bg-error-container text-on-error-container border-error/30',
    dot: 'bg-error',
    suggerimento: 'Consigliato scarico aerobico A1 e lavoro tecnico: recupero attivo prima di nuovo carico.',
  },
  RECUPERO_IN_CORSO: {
    label: 'Recupero in corso',
    chip: 'border bg-tertiary-fixed text-on-tertiary-fixed-variant border-tertiary-fixed-dim',
    dot: 'bg-warning',
    suggerimento: 'Seduta aerobica A2 a basso impatto: monitorare le sensazioni e la qualita\u2019 tecnica.',
  },
  SUPERCOMPENSAZIONE: {
    label: 'Supercompensazione',
    chip: 'border bg-secondary-container text-on-secondary-container border-secondary/30',
    dot: 'bg-success',
    suggerimento: 'Finestra ideale per lavoro di qualita\u2019 B2/C1 o test gara.',
  },
  DETRAINING: {
    label: 'Detraining',
    chip: 'border bg-surface-container-high text-on-surface-variant border-outline-variant',
    dot: 'bg-outline',
    suggerimento: 'Stimolo troppo vecchio: riprendi con A1/A2 progressivo per ricostruire la base aerobica.',
  },
};

/**
 * Costante di decadimento della fatica (giorni) per il profilo dell'atleta: allungata
 * per i profili piu' fragili, ossia classi basse (S/SB/SM <= 3) e condizioni
 * neurologiche/cardiorespiratorie/termoregolatorie.
 */
export function tauFaticaPer(atleta: Atleta, condizioni: CondizioneMedica[] = []): number {
  let tau = TAU_FATICA;
  const testo = condizioni
    .filter((c) => c.attiva)
    .map((c) => `${c.descrizione} ${c.limitazioni}`)
    .join(' ');
  const flag = FINPSpecialistAI.flagMedici(testo);
  if (flag.neurologica) tau *= 1.3;
  if (flag.termoregolazione) tau *= 1.2;
  if (flag.cardiorespiratoria) tau *= 1.1;

  const classi = [atleta.classeS, atleta.classeSB, atleta.classeSM].filter(
    (c): c is number => typeof c === 'number' && c > 0
  );
  const classe = classi.length > 0 ? Math.min(...classi) : null;
  if (classe != null) {
    if (classe <= 3) tau *= 1.25;
    else if (classe <= 6) tau *= 1.12;
  }

  return tau;
}

/**
 * Finestra di recupero individuale (giorni) = tempo di dimezzamento della fatica
 * (tauFatica * ln2) arrotondato.
 */
export function finestraRecuperoGiorni(atleta: Atleta, condizioni: CondizioneMedica[] = []): number {
  return Math.round(tauFaticaPer(atleta, condizioni) * Math.LN2);
}

export interface InputSupercompensazione {
  atleta: Atleta;
  log: LogSeduta[];
  tempi?: Tempo[];
  condizioni?: CondizioneMedica[];
  assenze?: Assenza[];
  /** Data di riferimento (default: oggi). */
  oggi?: string;
  /** Se false non genera la curva (usato nelle dashboard di squadra). */
  curva?: boolean;
}

/** Indice di prontezza 0-100 da forma e fatica. */
function prontezzaDa(forma: number, fatica: number): number {
  if (forma + fatica <= 0) return 50;
  return (100 * forma) / (forma + K_FATICA * fatica);
}

/**
 * Calcola la curva di supercompensazione individuale e lo stato corrente dell'atleta.
 */
export function calcolaSupercompensazione(input: InputSupercompensazione): RisultatoSupercompensazione {
  const {
    atleta,
    log,
    tempi = [],
    condizioni = [],
    assenze = [],
    oggi = todayISO(),
    curva: generaCurva = true,
  } = input;

  const velocitaRif = velocitaRiferimento(atleta, tempi);
  const fattore = fattoreAdattamento(atleta, condizioni, assenze, oggi);

  // Sedute svolte (con carico oggettivo > 0), pesate dal profilo dell'atleta.
  const sedute: { data: string; carico: number }[] = [];
  for (const l of log) {
    if (l.atletaId !== atleta.id || !l.presente) continue;
    const carico = caricoSessione(l, velocitaRif) * fattore;
    if (carico > 0) sedute.push({ data: l.data, carico });
  }

  const tauFatica = tauFaticaPer(atleta, condizioni);

  const statoIn = (data: string): { forma: number; fatica: number } => {
    let forma = 0;
    let fatica = 0;
    for (const s of sedute) {
      const dt = daysBetween(s.data, data);
      if (dt < 0) continue;
      forma += s.carico * Math.exp(-dt / TAU_FORMA);
      fatica += s.carico * Math.exp(-dt / tauFatica);
    }
    return { forma, fatica };
  };

  let ultimaData: string | null = null;
  for (const s of sedute) {
    if (ultimaData === null || s.data > ultimaData) ultimaData = s.data;
  }
  const giorniDallUltimaSeduta = ultimaData ? daysBetween(ultimaData, oggi) : null;

  const caricoUltimi7 = Math.round(
    sedute
      .filter((s) => {
        const dt = daysBetween(s.data, oggi);
        return dt >= 0 && dt <= 7;
      })
      .reduce((sum, s) => sum + s.carico, 0)
  );

  const stOggi = statoIn(oggi);
  const freschezza = Math.round(prontezzaDa(stOggi.forma, stOggi.fatica));

  const finestra = finestraRecuperoGiorni(atleta, condizioni);
  let fase: FaseSupercompensazione;
  if (giorniDallUltimaSeduta === null || giorniDallUltimaSeduta > SOGLIA_DETRAINING_GIORNI) {
    fase = 'DETRAINING';
  } else if (freschezza >= 62) {
    fase = 'SUPERCOMPENSAZIONE';
  } else if (freschezza < 45) {
    fase = 'AFFATICAMENTO_ACUTO';
  } else {
    fase = 'RECUPERO_IN_CORSO';
  }

  const dettaglio =
    giorniDallUltimaSeduta === null
      ? 'Nessuna seduta registrata: impossibile stimare la curva di supercompensazione.'
      : `Ultima seduta ${giorniDallUltimaSeduta === 0 ? 'oggi' : `${giorniDallUltimaSeduta} ${giorniDallUltimaSeduta === 1 ? 'giorno' : 'giorni'} fa`} · finestra di recupero ${finestra} gg · carico ultimi 7 gg ${caricoUltimi7.toLocaleString('it-IT')} UA.`;

  const curva: PuntoCurvaSupercompensazione[] = [];
  if (generaCurva) {
    for (let off = -CURVA_PASSATO_GIORNI; off <= CURVA_FUTURO_GIORNI; off++) {
      const data = addDays(oggi, off);
      const st = statoIn(data);
      curva.push({
        data,
        offsetGiorni: off,
        forma: Math.round(st.forma),
        fatica: Math.round(st.fatica),
        prontezza: Math.round(prontezzaDa(st.forma, st.fatica)),
      });
    }
  }

  return {
    fase,
    freschezza,
    giorniDallUltimaSeduta,
    caricoUltimi7,
    finestraRecuperoGiorni: finestra,
    suggerimento: FASE_SUPERCOMPENSAZIONE_META[fase].suggerimento,
    dettaglio,
    curva,
  };
}
