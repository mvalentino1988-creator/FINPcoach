import { describe, it, expect } from 'vitest';
import { nomeConIniziale, soloCognome, etichettaNomeCompatta } from './nomi';

describe('nomi — etichette compatte', () => {
  it('nomeConIniziale produce "Cognome N."', () => {
    expect(nomeConIniziale('Rossi Marco')).toBe('Rossi M.');
    expect(nomeConIniziale('De Luca Anna Maria')).toBe('De Luca Anna M.');
    expect(nomeConIniziale('Cher')).toBe('Cher');
  });

  it('soloCognome toglie solo l\'ultimo token', () => {
    expect(soloCognome('Rossi Marco')).toBe('Rossi');
    expect(soloCognome('De Luca Anna Maria')).toBe('De Luca Anna');
    expect(soloCognome('Cher')).toBe('Cher');
  });

  it('etichettaNomeCompatta preferisce "Cognome N." quando entra', () => {
    // avail largo: "Rossi M." (7 char) sta a font 13.
    const et = etichettaNomeCompatta('Rossi Marco', 120);
    expect(et.testo).toBe('Rossi M.');
    expect(et.fontSize).toBe(13);
  });

  it('etichettaNomeCompatta ripiega sul solo cognome se "Cognome N." non entra', () => {
    // avail stretto: "Montgomery-Smith M." (19 char) non entra a 12px
    // (serve ~137px), "Montgomery-Smith" (16 char) si riduce di font.
    const et = etichettaNomeCompatta('Montgomery-Smith Marco', 110);
    expect(et.testo).toBe('Montgomery-Smith');
    expect(et.fontSize).toBeLessThan(13);
  });

  it('cognomi lunghi ma <=14 caratteri non vengono troncati a font 12+', () => {
    // "Alexandrov" (10) + " M." = 13 char: in ~100px non entra a 12px
    // (13*7.2=93.6 -> entra), il cognome da solo resta comodo.
    const et = etichettaNomeCompatta('Alexandrov Ivan', 100);
    expect(['Alexandrov I.', 'Alexandrov']).toContain(et.testo);
    // In ogni caso il testo non è troncato a meta' parola: o e' la forma
    // abbreviata o il cognome intero.
    expect(et.testo).not.toContain('…');
  });
});
