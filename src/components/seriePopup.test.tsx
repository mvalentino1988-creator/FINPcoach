// @vitest-environment jsdom
import '../test/jsdomEnv';
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SeriePopup } from './SeriePopup';
import { createSession, createLane, createAthlete } from '../domain/cronometroVasca';

function session() {
  const s = createSession(60);
  const lane = createLane(1);
  lane.atleti.push(createAthlete(1, 'Rossi'));
  s.lanes.push(lane);
  return s;
}

describe('SeriePopup', () => {
  it('preset 10×25 a 30 s applica la configurazione e chiude in un tocco', () => {
    const onApply = vi.fn();
    const onClose = vi.fn();
    render(<SeriePopup session={session()} onApply={onApply} onClose={onClose} onApriStorico={vi.fn()} />);
    fireEvent.click(screen.getByText('10×25 a 30 s'));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({
      nome: '10×25 a 30 s',
      targetLaps: 10,
      distanzaMetri: 25,
      ripartenzaGenerale: 30,
      intervalloPartenza: 5,
      scope: 'tutti',
    }));
    expect(onClose).toHaveBeenCalled();
  });

  it('configurazione personalizzata: target, distanza, ripartenza, intervallo e scope', () => {
    const onApply = vi.fn();
    render(<SeriePopup session={session()} onApply={onApply} onClose={vi.fn()} onApriStorico={vi.fn()} />);
    // target 4, distanza 50, ripartenza 45, intervallo 10, scope non personalizzati
    fireEvent.click(screen.getByText('Libera'));
    const plus = screen.getAllByText('+')[0];
    fireEvent.click(plus); // 1
    fireEvent.click(plus); // 2
    fireEvent.click(plus); // 3
    fireEvent.click(plus); // 4
    fireEvent.click(screen.getByText('50 m'));
    fireEvent.click(screen.getByText('45s'));
    fireEvent.click(screen.getByText('10 s'));
    fireEvent.click(screen.getByText('Solo non personalizzati'));
    fireEvent.click(screen.getByText(/Applica serie/));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({
      targetLaps: 4,
      distanzaMetri: 50,
      ripartenzaGenerale: 45,
      intervalloPartenza: 10,
      scope: 'non_personalizzati',
    }));
  });

  it('scope "Applica a" appare solo con intervallo > 0', () => {
    render(<SeriePopup session={session()} onApply={vi.fn()} onClose={vi.fn()} onApriStorico={vi.fn()} />);
    expect(screen.queryByText('Applica a')).toBeNull();
    fireEvent.click(screen.getByText('5 s'));
    expect(screen.getByText('Applica a')).toBeTruthy();
  });

  it('Storico serie apre il pannello storico', () => {
    const onStorico = vi.fn();
    render(<SeriePopup session={session()} onApply={vi.fn()} onClose={vi.fn()} onApriStorico={onStorico} />);
    fireEvent.click(screen.getByText(/Storico serie/));
    expect(onStorico).toHaveBeenCalled();
  });
});
