/**
 * MOTORE DEL CARICO OGGETTIVO (no RPE).
 *
 * Il carico di allenamento NON usa piu' la percezione soggettiva (RPE / sRPE):
 * e' calcolato da grandezze MISURABILI e verificabili a bordo vasca:
 *
 *   1. VOLUME REALE: metri effettivamente completati dall'atleta (metriEffettivi);
 *   2. INTENSITA' OGGETTIVA: zona energetica (A1-D) dedotta dalla DENSITA' della
 *      seduta (metri/minuto) rapportata alla velocita' di riferimento dell'atleta
 *      (CSS se disponibile, altrimenti il personale 100m, altrimenti 200/50m);
 *   3. PROFILO FISICO: fattore di adattamento individuale che calibra il carico in
 *      base alla classe paralimpica (S/SB/SM 1-14), alle condizioni mediche
 *      (spasticita', termoregolazione, affaticamento neuromuscolare) e al rientro
 *      dopo un'assenza prolungata.
 *
 * Il carico e' espresso in UA (Unita' Arbitrarie oggettive) = metri-equivalenti:
 * la base e' il volume, pesato dal coefficiente di equivalenza energetica della zona.
 *
 * La catena ACWR consuma questo carico: acuto = settimana corrente, cronico = media
 * delle ultime 4 settimane (vedi CalcoloScienzaNuoto.calcolaACWR).
 */
import { Assenza, Atleta, CondizioneMedica, LogSeduta, Tempo } from '../types';
import { daysBetween, todayISO } from './dateUtils';
import { CalcoloScienzaNuoto } from './calcoloCSS';
import { FINPSpecialistAI } from './finpAnalisiMedica';

/** Unita' di misura del carico oggettivo mostrata in UI. */
export const CARICO_UA_LABEL = 'UA';

const PASSO_DEFAULT_CENTESIMI = 6000; // 1'00" / 100m
/** Durata minima (giorni) perche' un'assenza attivi il fattore di rientro graduale. */
const ASSENZA_RIENTRO_MIN_GIORNI = 14;
/** Finestra (giorni dal rientro) in cui il carico resta maggiorato. */
const FINESTRA_RIENTRO_GIORNI = 14;

export interface ZonaCarico {
  /** Codice zona energetica (A1-D). */
  codice: string;
  /** Coefficiente di equivalenza energetica applicato al volume. */
  coef: number;
}

/**
 * Coefficienti di equivalenza energetica per zona, in funzione del rapporto tra
 * densita' della seduta e velocita' di riferimento dell'atleta:
 *   1.0 = nuoto continuo al passo di riferimento (CSS/PB) per tutta la durata.
 */
export const ZONE_CARICO: { maxR: number; zona: ZonaCarico }[] = [
  { maxR: 0.20, zona: { codice: 'A1', coef: 0.75 } },
  { maxR: 0.32, zona: { codice: 'A2', coef: 1.00 } },
  { maxR: 0.45, zona: { codice: 'B1', coef: 1.35 } },
  { maxR: 0.58, zona: { codice: 'B2', coef: 1.65 } },
  { maxR: 0.72, zona: { codice: 'C1', coef: 2.00 } },
  { maxR: Infinity, zona: { codice: 'D', coef: 2.40 } },
];

/** Zona energetica corrispondente a un rapporto densita'/riferimento. */
export function zonaDaRapporto(rapporto: number): ZonaCarico {
  for (const z of ZONE_CARICO) {
    if (rapporto < z.maxR) return z.zona;
  }
  return ZONE_CARICO[ZONE_CARICO.length - 1].zona;
}

/** Normalizza un tempo di qualsiasi distanza al passo 100m (centesimi). */
export function passo100mNormalizzato(t: Tempo): number {
  const d = t.distanzaMetri > 0 ? t.distanzaMetri : 100;
  const esponente = d <= 50 ? 1.15 : d <= 100 ? 1.08 : d <= 200 ? 1.06 : 1.04;
  const vasca = t.vascaMetri === 50 ? 0.97 : 1.0;
  return Math.round(t.centesimi * vasca * Math.pow(100 / d, esponente));
}

/** Passo di riferimento 100m (centesimi): CSS > PB 100m > PB normalizzato > default. */
export function passoRiferimento(atleta: Atleta, tempi: Tempo[]): number {
  const miei = tempi.filter((t) => t.atletaId === atleta.id);
  const t400 = miei.find((t) => t.distanzaMetri === 400 && t.stile === 'STILE_LIBERO');
  const t100 = miei.find((t) => t.distanzaMetri === 100 && t.stile === 'STILE_LIBERO');
  if (t400 && t100) {
    const css = CalcoloScienzaNuoto.calcolaCSS(t400.centesimi, t100.centesimi);
    if (css && css.passo100mCentesimi > 0) return css.passo100mCentesimi;
  }
  if (t100 && t100.centesimi > 0) return t100.centesimi;
  const validi = miei.filter((t) => t.centesimi > 0 && t.distanzaMetri > 0);
  if (validi.length > 0) {
    const best = validi.reduce((min, t) => (t.centesimi < min.centesimi ? t : min));
    return passo100mNormalizzato(best);
  }
  return PASSO_DEFAULT_CENTESIMI;
}

/** Velocita' di riferimento in metri/minuto (nuotata continua al passo di riferimento). */
export function velocitaRiferimento(atleta: Atleta, tempi: Tempo[]): number {
  const passo = passoRiferimento(atleta, tempi);
  return passo > 0 ? 600000 / passo : 100;
}

/** Rapporto densita'/riferimento di una seduta (1 = nuoto continuo al passo di riferimento). */
export function rapportoDensita(
  metriEffettivi: number,
  durataMin: number,
  velocitaRifMPerMin: number
): number {
  if (metriEffettivi <= 0 || durataMin <= 0 || velocitaRifMPerMin <= 0) return 0;
  return metriEffettivi / durataMin / velocitaRifMPerMin;
}

/** Coefficiente di intensita' oggettiva (equivalenza energetica) di una seduta. */
export function coefficienteIntensita(
  metriEffettivi: number,
  durataMin: number,
  velocitaRifMPerMin: number
): number {
  return zonaDaRapporto(rapportoDensita(metriEffettivi, durataMin, velocitaRifMPerMin)).coef;
}

/** Zona energetica oggettiva di una seduta. */
export function zonaSessione(
  metriEffettivi: number,
  durataMin: number,
  velocitaRifMPerMin: number
): ZonaCarico {
  return zonaDaRapporto(rapportoDensita(metriEffettivi, durataMin, velocitaRifMPerMin));
}

/** Carico oggettivo di una singola seduta, in UA. */
export function caricoSessione(log: LogSeduta, velocitaRifMPerMin: number): number {
  if (!log.presente || log.metriEffettivi <= 0 || log.durataMin <= 0) return 0;
  const coef = coefficienteIntensita(log.metriEffettivi, log.durataMin, velocitaRifMPerMin);
  return Math.round(log.metriEffettivi * coef);
}

/** Classe paralimpica piu' bassa (maggiore compromissione) tra S, SB e SM. */
function classePiuBassa(atleta: Atleta): number | null {
  const classi = [atleta.classeS, atleta.classeSB, atleta.classeSM].filter(
    (c): c is number => typeof c === 'number' && c > 0
  );
  return classi.length > 0 ? Math.min(...classi) : null;
}

/**
 * Fattore di adattamento individuale: calibra il carico in base a classe paralimpica,
 * condizioni mediche (spasticita'/neuromuscolare, termoregolazione, cardiorespiratoria)
 * e rientro dopo assenza prolungata.
 *
 * NON include il fattoreVolume dell'atleta: quello riduce gia' i metri prescritti e
 * applicarlo di nuovo qui conterebbe due volte lo stesso adattamento.
 */
export function fattoreAdattamento(
  atleta: Atleta,
  condizioni: CondizioneMedica[] = [],
  assenze: Assenza[] = [],
  oggi: string = todayISO()
): number {
  let f = 1.0;

  const testo = condizioni
    .filter((c) => c.attiva)
    .map((c) => `${c.descrizione} ${c.limitazioni}`)
    .join(' ');
  const flag = FINPSpecialistAI.flagMedici(testo);
  if (flag.neurologica) f += 0.10;
  if (flag.termoregolazione) f += 0.08;
  if (flag.cardiorespiratoria) f += 0.05;
  if (flag.spalla) f += 0.03;

  const classe = classePiuBassa(atleta);
  if (classe != null) {
    if (classe <= 3) f += 0.08;
    else if (classe <= 6) f += 0.04;
  }

  for (const a of assenze) {
    if (a.atletaId !== atleta.id) continue;
    const durata = daysBetween(a.dal, a.al) + 1;
    if (durata < ASSENZA_RIENTRO_MIN_GIORNI) continue;
    const giorniDalRientro = daysBetween(a.al, oggi);
    if (giorniDalRientro >= 0 && giorniDalRientro <= FINESTRA_RIENTRO_GIORNI) {
      f += 0.15;
      break;
    }
  }

  return Math.round(f * 100) / 100;
}

export interface ParametriCarico {
  /** Velocita' di riferimento (m/min) dell'atleta. */
  velocitaRifMPerMin: number;
  /** Fattore di adattamento individuale (>= 1). */
  fattore: number;
}

/** Parametri di carico di un atleta: velocita' di riferimento + fattore di adattamento. */
export function parametriCarico(
  atleta: Atleta,
  tempi: Tempo[] = [],
  condizioni: CondizioneMedica[] = [],
  assenze: Assenza[] = [],
  oggi: string = todayISO()
): ParametriCarico {
  return {
    velocitaRifMPerMin: velocitaRiferimento(atleta, tempi),
    fattore: fattoreAdattamento(atleta, condizioni, assenze, oggi),
  };
}

/** Carico oggettivo (UA) di un insieme di sedute gia' filtrate, pesato dal profilo atleta. */
export function caricoPeriodo(sedute: LogSeduta[], parametri: ParametriCarico): number {
  let somma = 0;
  for (const s of sedute) somma += caricoSessione(s, parametri.velocitaRifMPerMin);
  return Math.round(somma * parametri.fattore);
}
