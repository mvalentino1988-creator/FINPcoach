// @vitest-environment jsdom
/**
 * STOP generale: tocco singolo apre il bottom sheet di conferma,
 * "Ferma tutti" congela la sessione (banner + RIPRENDI/FINE),
 * "Annulla" chiude senza effetto, RIPRENDI riparte.
 */
import '../test/jsdomEnv';
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import { renderConDati, seedStressLive } from '../test/renderApp';
import { CronometroVasca } from './CronometroVasca';
import {
  createSession,
  createLane,
  createAthlete,
  viaGenerale,
} from '../domain/cronometroVasca';

const STORAGE_KEY = 'finp_vasca_session_v1';

function seedSessionInCorso() {
  seedStressLive();
  const s = createSession(60);
  const lane = createLane(1);
  lane.atleti.push(createAthlete(1, 'Rossi'));
  s.lanes.push(lane);
  viaGenerale(s, Date.now());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('CronometroVasca — STOP generale', () => {
  it('tocco singolo su STOP apre il sheet; Ferma tutti congela e mostra RIPRENDI/FINE', async () => {
    seedSessionInCorso();
    const { container } = renderConDati(<CronometroVasca attivo />);

    const stopBtn = await waitFor(() => {
      const b = [...container.querySelectorAll('button')].find(x => x.textContent?.includes('STOP'));
      expect(b).toBeTruthy();
      return b!;
    });

    // Tocco singolo: pointerDown + pointerUp senza lunga pressione.
    fireEvent.pointerDown(stopBtn);
    fireEvent.pointerUp(stopBtn);

    // Sheet di conferma aperto.
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toMatch(/Fermare tutti i cronometri/);

    // Conferma ("Ferma tutti" e' unico nel sheet).
    fireEvent.click(within(screen.getByRole('dialog')).getByText('Ferma tutti'));

    // Stato ferma: banner + RIPRENDI + FINE.
    await waitFor(() => {
      expect(container.textContent).toMatch(/Cronometri fermi/);
    });
    expect(screen.getByText(/RIPRENDI/)).toBeTruthy();
    expect(screen.getByText(/FINE/)).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Annulla chiude il sheet senza fermare i cronometri', async () => {
    seedSessionInCorso();
    const { container } = renderConDati(<CronometroVasca attivo />);

    const stopBtn = await waitFor(() => {
      const b = [...container.querySelectorAll('button')].find(x => x.textContent?.includes('STOP'));
      expect(b).toBeTruthy();
      return b!;
    });

    fireEvent.pointerDown(stopBtn);
    fireEvent.pointerUp(stopBtn);
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByText('Annulla'));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(container.textContent).not.toMatch(/Cronometri fermi/);
  });
});
