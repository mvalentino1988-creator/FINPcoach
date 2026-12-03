// @vitest-environment jsdom
/**
 * STOP generale: tocco singolo ferma SUBITO tutti i cronometri
 * (banner "Cronometri fermi" + RIPRENDI/FINE) e mostra il toast
 * "Cronometri fermati · Annulla" per 5 s. "Annulla" (undo) ripristina
 * la sessione in corso. RIPRENDI riparte.
 */
import '../test/jsdomEnv';
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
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

async function findStopBtn(container: HTMLElement) {
  return waitFor(() => {
    const b = [...container.querySelectorAll('button')].find(x => x.textContent?.includes('STOP'));
    expect(b).toBeTruthy();
    return b!;
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('CronometroVasca — STOP generale', () => {
  it('tocco singolo su STOP ferma subito: banner + RIPRENDI/FINE + toast Annulla', async () => {
    seedSessionInCorso();
    const { container } = renderConDati(<CronometroVasca attivo />);

    const stopBtn = await findStopBtn(container);

    // Tocco singolo: pointerDown + pointerUp senza lunga pressione.
    fireEvent.pointerDown(stopBtn);
    fireEvent.pointerUp(stopBtn);

    // Stop immediato: niente sheet di conferma.
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      expect(container.textContent).toMatch(/Cronometri fermi/);
    });
    expect(screen.getByText(/RIPRENDI/)).toBeTruthy();
    expect(screen.getByText(/FINE/)).toBeTruthy();

    // Toast "Cronometri fermati · Annulla" visibile.
    const toast = screen.getByRole('alert');
    expect(toast.textContent).toMatch(/Cronometri fermati/);
    expect(toast.textContent).toMatch(/Annulla/);
  });

  it('Annulla nel toast annulla il fermo e ripristina la sessione in corso', async () => {
    seedSessionInCorso();
    const { container } = renderConDati(<CronometroVasca attivo />);

    const stopBtn = await findStopBtn(container);
    fireEvent.pointerDown(stopBtn);
    fireEvent.pointerUp(stopBtn);

    const toast = await screen.findByRole('alert');
    fireEvent.click(toast.querySelector('button')!);

    await waitFor(() => {
      expect(container.textContent).not.toMatch(/Cronometri fermi/);
    });
    expect(screen.queryByRole('alert')).toBeNull();
    // Torna la barra LAP GENERALE / STOP.
    expect([...container.querySelectorAll('button')].some(x => x.textContent?.includes('LAP GENERALE'))).toBe(true);
  });

  it('il toast sparisce dopo 5 secondi', async () => {
    seedSessionInCorso();
    const { container } = renderConDati(<CronometroVasca attivo />);

    const stopBtn = await findStopBtn(container);
    fireEvent.pointerDown(stopBtn);
    fireEvent.pointerUp(stopBtn);

    expect(screen.getByRole('alert')).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByRole('alert')).toBeNull();
    }, { timeout: 8000 });
    // Il fermo resta: solo il toast scade.
    expect(container.textContent).toMatch(/Cronometri fermi/);
  });
});
