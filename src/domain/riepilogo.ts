import { Assenza, Atleta, CondizioneMedica, LogSeduta, Microciclo, RiepilogoSettimana, Tempo } from '../types';
import { previousOrSameMonday } from './dateUtils';
import { VolumeIndividuale } from './volumeIndividuale';
import { caricoPeriodo, parametriCarico, velocitaRiferimento, zonaSessione } from './caricoOggettivo';

/** Dati opzionali per il calcolo del carico oggettivo (no RPE). */
export interface OpzioniRiepilogo {
  tempi?: Tempo[];
  condizioni?: CondizioneMedica[];
}

export class Riepilogo {
  /**
   * Ultime settimane con sedute registrate per l'atleta, dalla più recente.
   * Il carico settimanale è OGGETTIVO (UA): metri reali pesati dal coefficiente
   * energetico della zona dedotta da densità/velocità di riferimento e dal
   * fattore di adattamento individuale (classe, condizioni, rientro post-assenza).
   */
  static perAtleta(
    atleta: Atleta,
    log: LogSeduta[],
    micro: Microciclo[],
    assenze: Assenza[],
    maxSettimane: number = 8,
    opts: OpzioniRiepilogo = {}
  ): RiepilogoSettimana[] {
    const gruppi = new Map<string, LogSeduta[]>();

    for (const l of log) {
      if (l.atletaId !== atleta.id) continue;
      const lunedi = previousOrSameMonday(l.data);
      if (!gruppi.has(lunedi)) {
        gruppi.set(lunedi, []);
      }
      gruppi.get(lunedi)!.push(l);
    }

    const sortedMondays = Array.from(gruppi.keys())
      .sort((a, b) => b.localeCompare(a))
      .slice(0, maxSettimane);

    const tempi = opts.tempi ?? [];
    const condizioni = opts.condizioni ?? [];
    const parametri = parametriCarico(atleta, tempi, condizioni, assenze);
    const velocita = velocitaRiferimento(atleta, tempi);

    return sortedMondays.map(lunedi => {
      const l = gruppi.get(lunedi)!;
      const presenti = l.filter(it => it.presente);
      const matchingMicro = micro.find(m => m.inizio === lunedi);
      const metriPrevisti = matchingMicro
        ? VolumeIndividuale.settimana(matchingMicro, atleta, assenze).metri
        : null;

      // Zona energetica prevalente: quella col maggior carico oggettivo in settimana.
      const perZona = new Map<string, number>();
      for (const it of presenti) {
        if (it.metriEffettivi <= 0 || it.durataMin <= 0) continue;
        const z = zonaSessione(it.metriEffettivi, it.durataMin, velocita);
        perZona.set(z.codice, (perZona.get(z.codice) ?? 0) + it.metriEffettivi * z.coef);
      }
      let zonaPrevalente: string | null = null;
      let maxCaricoZona = -1;
      for (const [codice, val] of perZona) {
        if (val > maxCaricoZona) {
          maxCaricoZona = val;
          zonaPrevalente = codice;
        }
      }

      return {
        lunedi,
        sedute: presenti.length,
        assenze: l.length - presenti.length,
        metri: presenti.reduce((sum, it) => sum + it.metriEffettivi, 0),
        caricoUA: caricoPeriodo(presenti, parametri),
        zonaPrevalente,
        metriPrevisti
      };
    });
  }
}
