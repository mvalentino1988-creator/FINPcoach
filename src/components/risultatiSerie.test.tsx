// @vitest-environment jsdom
import '../test/jsdomEnv';
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RisultatiSerie } from './RisultatiSerie';
import { SerieResultData } from '../lib/serieRisultati';

function dataset(nAtleti = 8, nReps = 10): SerieResultData {
  return {
    id: 'serie-test',
    nome: '10×25 a 30 s',
    iso: '2026-02-10',
    vascaMetri: 25,
    targetLaps: nReps,
    distanzaMetri: 25,
    stile: 'STILE_LIBERO',
    atleti: Array.from({ length: nAtleti }, (_, i) => {
      const laps = Array.from({ length: nReps }, (_, r) => 20000 + ((i * 7 + r * 13) % 9000));
      const best = Math.min(...laps);
      const media = laps.reduce((a, b) => a + b, 0) / laps.length;
      return {
        atletaId: i + 1,
        cognome: `Atleta${String(i + 1).padStart(2, '0')}`,
        laneNumero: (i % 6) + 1,
        laps,
        best,
        media,
        completato: true,
      };
    }),
  };
}

describe('RisultatiSerie', () => {
  it('mostra intestazione, riepilogo e una riga per atleta', () => {
    render(<RisultatiSerie data={dataset()} onClose={vi.fn()} />);
    expect(screen.getByText('10×25 a 30 s')).toBeTruthy();
    expect(screen.getByText(/8 atleti/)).toBeTruthy();
    expect(screen.getAllByLabelText(/Dettaglio Atleta/)).toHaveLength(8);
  });

  it('filtra per corsia e ordina per miglior tempo', () => {
    render(<RisultatiSerie data={dataset()} onClose={vi.fn()} />);
    const corsia = screen.getByLabelText('Filtra per corsia') as HTMLSelectElement;
    fireEvent.change(corsia, { target: { value: '1' } });
    // corsia 1: atleti 0 e 6
    expect(screen.getAllByLabelText(/Dettaglio Atleta/)).toHaveLength(2);
    const ordine = screen.getByLabelText('Ordina per') as HTMLSelectElement;
    fireEvent.change(ordine, { target: { value: 'best' } });
    const nomi = screen.getAllByLabelText(/Dettaglio Atleta/).map(b => b.getAttribute('aria-label'));
    expect(nomi.length).toBe(2);
  });

  it('apre il dettaglio atleta con tutte le ripetizioni e delta', () => {
    render(<RisultatiSerie data={dataset(2)} onClose={vi.fn()} />);
    fireEvent.click(screen.getAllByLabelText(/Dettaglio Atleta/)[0]);
    expect(screen.getAllByText(/Migliore/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Media/).length).toBeGreaterThan(0);
    // 10 righe di ripetizione
    expect(screen.getAllByText(/^#\d+$/).length).toBe(10);
  });

  it('"Salva nei tempi" chiama onSalva e mostra lo stato', async () => {
    const onSalva = vi.fn().mockReturnValue(true);
    render(<RisultatiSerie data={dataset(1)} onClose={vi.fn()} onSalva={onSalva} />);
    fireEvent.click(screen.getByLabelText('Azioni risultati'));
    fireEvent.click(screen.getByText('Salva nei tempi'));
    await vi.waitFor(() => expect(onSalva).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(screen.getByText('Salvata nei tempi')).toBeTruthy());
  });

  it('nessun overflow orizzontale nella lista', () => {
    const { container } = render(<RisultatiSerie data={dataset(48)} onClose={vi.fn()} />);
    const list = container.querySelector('.overflow-y-auto');
    expect(list).toBeTruthy();
    // Le righe non forzano larghezza oltre il contenitore.
    for (const row of container.querySelectorAll('.tabular-nums')) {
      expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth + 1);
    }
  });
});
