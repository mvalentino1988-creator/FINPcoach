// @vitest-environment jsdom
import '../test/jsdomEnv';
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SupercompensazioneCard } from './SupercompensazioneCard';
import { Atleta } from '../types';

const atleta: Atleta = {
  id: 1,
  nome: 'Test',
  cognome: 'Atleta',
  stato: 'UFFICIALE',
  fattoreVolume: 1,
  note: '',
  volumeAuto: true,
};

describe('SupercompensazioneCard', () => {
  it('senza sedute mostra la fase di detraining e la freschezza', () => {
    render(<SupercompensazioneCard atleta={atleta} log={[]} />);
    expect(screen.getByText('Detraining')).toBeTruthy();
    expect(screen.getByText(/Freschezza \/ prontezza/)).toBeTruthy();
    expect(screen.getByText(/Nessuna seduta registrata/)).toBeTruthy();
  });

  it('la variante compatta nasconde il dettaglio testuale', () => {
    render(<SupercompensazioneCard atleta={atleta} log={[]} compatto />);
    expect(screen.queryByText(/Nessuna seduta registrata/)).toBeNull();
  });
});
