/**
 * Etichette compatte per gli atleti in contesti piccoli (tessere cronometro,
 * chip Regia): "Rossi Mario" -> "Rossi M."; "De Luca Anna Maria" ->
 * "De Luca A." (l'ultimo token e' il nome, il resto il cognome).
 */
export function nomeConIniziale(pieno: string): string {
  const parts = pieno.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return pieno;
  return `${parts.slice(0, -1).join(' ')} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

/** Font-size stimato per far entrare `testo` in `avail` px (una riga).
 *  Ritorna px: parte da `max`, scende fino a `min` (oltre si tronca). */
export function fontFit(testo: string, avail: number, max = 13, min = 10, charW = 0.6): number {
  const len = Math.max(1, testo.length);
  const fit = avail / (len * charW);
  return Math.min(max, Math.max(min, fit));
}

/** Solo il cognome: tutti i token tranne l'ultimo (che e' il nome). */
export function soloCognome(pieno: string): string {
  const parts = pieno.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return pieno.trim();
  return parts.slice(0, -1).join(' ');
}

export interface EtichettaNome {
  testo: string;
  fontSize: number;
}

/**
 * Etichetta per contesti stretti (tessere cronometro, chip Regia).
 * Priorita' al nome: "Cognome N." se entra a font >= 12px; altrimenti si
 * ripiega sul SOLO cognome (priorita' di spazio al cognome intero).
 * oltre si tronca con ellissi (min-width 3ch garantisce >= 3 caratteri
 * anche a font di sistema 2.0).
 */
export function etichettaNomeCompatta(nomePieno: string, avail: number): EtichettaNome {
  const corto = nomeConIniziale(nomePieno);
  const fitCorto = avail / (Math.max(1, corto.length) * 0.6);
  if (fitCorto >= 12) {
    return { testo: corto, fontSize: Math.min(13, fitCorto) };
  }
  const cog = soloCognome(nomePieno);
  const fitCog = avail / (Math.max(1, cog.length) * 0.6);
  return { testo: cog, fontSize: Math.max(10, Math.min(13, fitCog)) };
}
