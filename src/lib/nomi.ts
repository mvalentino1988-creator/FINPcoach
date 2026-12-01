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
