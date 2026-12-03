import { describe, expect, it } from 'vitest';
import { escapeHtml, csvCell } from './cn';
import { csvSerie } from './serieRisultati';

describe('escapeHtml / csvCell — XSS e CSV injection', () => {
  it('escapeHtml neutralizza i tag', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;'
    );
    expect(escapeHtml('"><img onerror=x>')).toBe('&quot;&gt;&lt;img onerror=x&gt;');
    expect(escapeHtml('a & b')).toBe('a &amp; b');
  });

  it('csvCell isola le virgolette e prefissa le formule', () => {
    expect(csvCell('Rossi "B"')).toBe('"Rossi ""B"""');
    expect(csvCell('=cmd|"/c calc"!A1')).toBe('"\'=cmd|""/c calc""!A1"');
    expect(csvCell('-2+3')).toBe('"\'-2+3"');
    expect(csvCell('normale')).toBe('"normale"');
  });

  it('csvSerie non e\' eseguibile con nomi malevoli', () => {
    const csv = csvSerie({
      id: 's1', nome: 'Serie', iso: '2026-01-01', vascaMetri: 25,
      targetLaps: 1, distanzaMetri: 25, stile: 'STILE_LIBERO',
      atleti: [{
        atletaId: 1, cognome: '"><img src=x onerror=alert(1)>', laneNumero: 1,
        laps: [20000], best: 20000, media: 20000, completato: true,
      }],
    });
    // In CSV il testo resta tale e quale (non e' HTML): la cella e' quotata
    // e le virgolette interne raddoppiate, quindi non puo' rompere le colonne.
    expect(csv).toContain('"""><img src=x onerror=alert(1)>"');
  });
});
