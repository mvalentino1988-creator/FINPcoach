#!/usr/bin/env node
/**
 * FASE 4.5 — Prova device della serie 10×25 a 30 s sulla build .qa.
 *
 * 48 atleti reali (dataset stress) su 6 corsie × 8, via handle di collaudo
 * __FINP_VASCA_SESSION__. Serie applicata dal popup UI (preset "10×25 a 30 s").
 * Ogni nuotata viene "nuotata" da un tempo vero simulato (15-37 s, >=6 atleti
 * oltre 30 s) e chiusa con touchscreen.tap reale via CDP.
 *
 * Verifiche: 48×10 lap, errore per lap <=150 ms, cadenza di partenza
 * 5 s +/-150 ms, nessun tocco perso, errori console/pageerror, framestats,
 * latenza tocco->frame (rAF) p50/p95, memoria. Salva JSON + screenshots.
 *
 * Uso: node scripts/qa/device-serie-10x25.mjs [--landscape] [--font13] [--skip-save]
 */
import puppeteer from 'puppeteer-core';
import { adbSafe } from './adb-safe.mjs';
import fs from 'node:fs';

const CDP = process.env.CDP_URL || 'http://127.0.0.1:9222';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico.qa';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LANDSCAPE = process.argv.includes('--landscape');
const FONT13 = process.argv.includes('--font13');
const MODE = (LANDSCAPE ? 'landscape' : 'portrait') + (FONT13 ? '-font13' : '');
const OUT = 'docs/qa/serie10x25';
const SHOTS = 'scripts/qa/shots';
const POLL_MS = 90;
const TAP_MARGIN_MS = 55; // anticipa il "vero" tempo per coprire latenza tap
const TARGET_LAPS = 10;

const hashStr = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/** Tempo di nuoto "vero" per atleta+lap: 15-37 s con jitter +/-1.2 s. */
const swimMs = (key, lap) => {
  const base = 15000 + (hashStr(key) % 22000);
  const j = ((hashStr(`${key}#${lap}`) % 2401) - 1200);
  return base + j;
};

const idbGet = (page, key) => page.evaluate(async (k) => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('finpcoach-kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = db.transaction('kv', 'readonly');
  const v = await new Promise(res => { const r = tx.objectStore('kv').get(k); r.onsuccess = () => res(r.result); });
  db.close();
  if (!v) return null;
  try { return JSON.parse(v.v); } catch { return v.v; }
}, key);

// Stato compatto della sessione (letto dal handle di collaudo, sempre fresco).
const SESSION_SNAPSHOT = `(() => {
  const ref = window.__FINP_VASCA_SESSION__;
  const s = ref && ref.current;
  if (!s) return null;
  return {
    // Orologio del DEVICE (non del PC): evita skew di clock nel driver.
    now: Date.now() + (s.shiftMs || 0),
    stato: s.stato, shiftMs: s.shiftMs, t0: s.t0, serie: s.serie ? { id: s.serie.id, nome: s.serie.nome, targetLaps: s.serie.targetLaps } : null,
    lanes: s.lanes.map(l => ({
      numero: l.numero, rip: l.ripartenzaCorsia, interv: l.intervalloPartenza,
      atleti: l.atleti.map(a => ({ id: a.id, aid: a.atletaId, nome: a.cognome, rs: a.repStart, ru: a.restUntil, fermo: a.fermo, n: a.laps.length, starts: a.laps.map(x => x.start), ts: a.laps.map(x => x.t) })),
    })),
  };
})()`;

// Coordinate del centro della tessera (lane.numero, indice in lane.atleti).
// Uso: page.evaluate(`(${TILE_CENTER_SRC})(${lane},${idx})`)
const TILE_CENTER_SRC = `(laneN, idx) => {
  const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Corsia ' + laneN);
  if (!btn) return null;
  const sec = btn.closest('section');
  if (!sec) return null;
  const tiles = [...sec.querySelectorAll('div[role="button"]')];
  const t = tiles[idx];
  if (!t) return null;
  // La corsia puo' avere scroll interno: porta la tessera in vista prima di
  // calcolare il centro, altrimenti il tap cade fuori o su un'altra corsia.
  t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = t.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  return { x, y, w: r.width, h: r.height, vis: r.width > 0 && r.height > 0, hit: !!hit && (hit === t || t.contains(hit)) };
}`;

async function shot(page, name) {
  try {
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(`${SHOTS}/${name}.png`, await page.screenshot({ type: 'png' }));
    console.log('SHOT', name);
  } catch (e) { console.log('SHOT_FAIL', name, e.message.slice(0, 80)); }
}

const adb = (args) => { try { return adbSafe(args, { timeout: 20000 }); } catch (e) { return 'ERR:' + e.message.slice(0, 120); } };

async function main() {
  const tStart = Date.now();
  fs.mkdirSync(OUT, { recursive: true });
  const errors = [];
  const pageErrors = [];
  const rafLat = [];
  const taps = [];

  // Memoria PRIMA
  const memBefore = adb(['shell', 'dumpsys', 'meminfo', PKG]);
  const memBeforeTotal = (memBefore.match(/TOTAL\s+\d+/) || [''])[0];

  // Rotazione/font: emulate DENTRO la pagina dopo il connect (confinamento:
  // niente comandi di sistema). Vedi blocco applicazione più sotto.
  await sleep(1000);

  const browser = await puppeteer.connect({ browserURL: CDP, defaultViewport: null, protocolTimeout: 300000 });
  let page = null;
  for (let i = 0; i < 15 && !page; i++) {
    for (const p of await browser.pages()) {
      try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
    }
    if (!page) await sleep(2000);
  }
  if (!page) throw new Error('nessuna pagina visibile');
  // Dopo cambi di rotazione/font la WebView può essersi riavviata: reload
  // esplicito per uno stato pulito prima di iniettare la sessione.
  if (LANDSCAPE || FONT13) {
    try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }); } catch {}
    await sleep(5000);
    for (const p of await browser.pages()) {
      try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
    }
  }
  // Applicazione emulazione rotazione/font DENTRO la pagina (dopo l'eventuale
  // reload, così sopravvive allo stato DOM).
  if (LANDSCAPE || FONT13) {
    await page.evaluate(({ land, f13 }) => {
      if (land) window.NativeOrientation?.setOrientation?.('landscape');
      if (f13) document.documentElement.style.fontSize = '130%';
    }, { land: LANDSCAPE, f13: FONT13 }).catch(() => {});
    await sleep(2500);
  }
  page.on('pageerror', e => { pageErrors.push(String(e).slice(0, 300)); console.log('PAGE_ERR', String(e).slice(0, 160)); });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });

  // --- 1. Setup: atleti reali -> sessione pronta 6x8 -> naviga Cronometro ---
  const atleti = await idbGet(page, 'finp_atleti');
  if (!Array.isArray(atleti) || atleti.length < 48) throw new Error('dataset assenti: ' + (atleti?.length ?? 'null'));
  const picked = atleti.slice(0, 48);

  const mkAthlete = (a) => ({
    id: `at-${a.id}`, atletaId: a.id,
    cognome: `${a.cognome} ${a.nome}`.trim(),
    repStart: null, restUntil: null, lastRepStart: null, primoVia: null,
    started: false, fermo: false, laps: [],
    ripartenzaAtleta: null, targetLaps: null, autoAnchorT: null, autoWarned: false,
  });
  const mkLane = (n, slice) => ({
    numero: n, ripartenzaCorsia: null, intervalloPartenza: null, pendingAuto: null,
    atleti: slice.map(mkAthlete),
  });
  const session = {
    id: 'ses-serie10x25-qa', t0: null, stato: 'pronta', ripartenzaGenerale: 60,
    shiftMs: 0, pausedSessionAt: null, pausedWallAt: null, serie: null,
    lanes: Array.from({ length: 6 }, (_, i) => mkLane(i + 1, picked.slice(i * 8, i * 8 + 8))),
  };

  // Prima si naviga: il mount del Cronometro riconcilia le corsie con la
  // AssegnazioneVasca (se .data === oggi). L'iniezione va fatta DOPO, altrimenti
  // viene sovrascritta con corsie vuote.
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('finp:navigate', { detail: 'vasca' })));
  await sleep(1000);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: 'cronometro' })));
  await sleep(1200);
  // fallback: click sul tab "Cronometro" se l'evento non ha cambiato vista
  const vistaOk = await page.evaluate(() => [...document.querySelectorAll('button')].some(x => /Serie/i.test(x.textContent || '') && x.offsetParent));
  if (!vistaOk) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Cronometro');
      if (b) b.click();
    });
    await sleep(1500);
  }
  console.log('VISTA_CRONOMETRO', await page.evaluate(() => !!document.querySelector('button[aria-label*="Serie" i], button') && [...document.querySelectorAll('button')].some(x => /Serie/i.test(x.textContent || ''))));

  // Chiude qualunque overlay residuo (Risultati serie, dettaglio, dialoghi
  // E il backdrop "Sessione interrotta" che NON ha role="dialog": i tap reali
  // devono raggiungere le tessere, non i modali.
  for (let i = 0; i < 8; i++) {
    const chiuso = await page.evaluate(() => {
      const dlg = [...document.querySelectorAll('[role="dialog"]')].pop()
        || [...document.querySelectorAll('div.fixed.inset-0')].filter(e => /bg-black/.test(e.className || '')).pop();
      if (!dlg) return true;
      const testo = dlg.innerText || '';
      let btn = null;
      if (/Sessione interrotta/i.test(testo)) {
        // La sessione viene comunque reiniettata sotto: "Nuova" e' la scelta sicura.
        btn = [...dlg.querySelectorAll('button')].find(b => /nuova/i.test(b.textContent || ''));
      }
      btn = btn || dlg.querySelector('button[aria-label^="Chiudi"]') || [...dlg.querySelectorAll('button')].find(b => /chiudi|annulla|esci/i.test(b.textContent || ''));
      if (btn) { btn.click(); return false; }
      return 'no-btn';
    });
    if (chiuso === true) break;
    await sleep(600);
  }
  const overlayResidui = await page.evaluate(() =>
    document.querySelectorAll('[role="dialog"]').length +
    [...document.querySelectorAll('div.fixed.inset-0')].filter(e => /bg-black/.test(e.className || '')).length);
  console.log('DIALOG_RESIDUI', overlayResidui);

  const inj = await page.evaluate((json) => {
    try {
      const ref = window.__FINP_VASCA_SESSION__;
      if (!ref) return 'no-handle';
      ref.current = JSON.parse(json);
      return 'ok';
    } catch (e) { return String(e); }
  }, JSON.stringify(session));
  console.log('INJECT', inj);
  if (inj !== 'ok') throw new Error('inject fallito: ' + inj);
  await sleep(1500); // il motore (tick 200ms) notifica e il cronometro rigenera

  // --- 2. Serie dal popup UI (preset 10x25 a 30s) ---
  const aperto = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x =>
      (/Serie/i.test(x.textContent || '') || /Serie/i.test(x.getAttribute('aria-label') || '') || /Serie/i.test(x.getAttribute('title') || '')) && x.offsetParent);
    if (!b) return 'no-btn';
    b.click();
    return 'ok';
  });
  console.log('SERIE_BTN', aperto);
  await sleep(800);
  const preset = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /10×25 a 30 s/.test(x.textContent || ''));
    if (!b) return 'no-preset';
    b.click();
    return 'ok';
  });
  console.log('SERIE_PRESET', preset);
  await sleep(1200);
  let snap = await page.evaluate(SESSION_SNAPSHOT);
  console.log('SERIE_APPLIED', JSON.stringify(snap?.serie), 'interv1=' + snap?.lanes?.[0]?.interv, 'ripGen=' + snap?.lanes?.[0]?.rip);
  const nAt = (snap?.lanes ?? []).reduce((n, l) => n + l.atleti.length, 0);
  console.log('ATLETI_IN_LANE', nAt);
  if (nAt !== 48) throw new Error('corsie non popolate: ' + nAt);
  await shot(page, `serie10x25-${MODE}-pronto`);

  // --- 3. VIA GENERALE ---
  const via = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE/i.test(x.textContent || ''));
    if (!b) return 'no-via';
    b.click();
    return 'ok';
  });
  console.log('VIA', via, 't0atteso');
  await sleep(1000);
  const dlgPostVia = await page.evaluate(() =>
    document.querySelectorAll('[role="dialog"]').length +
    [...document.querySelectorAll('div.fixed.inset-0')].filter(e => /bg-black/.test(e.className || '')).length);
  if (dlgPostVia > 0) throw new Error('overlay residuo dopo VIA: ' + dlgPostVia);
  const t0wall = Date.now();

  // mappa atleta -> parametri veri
  const swimKey = {};
  for (const l of session.lanes) for (const a of l.atleti) swimKey[a.id] = `A${a.atletaId}`;

  // indice tile per atleta (posizione in lane.atleti)
  const tileIndex = {};
  for (const l of session.lanes) l.atleti.forEach((a, i) => { tileIndex[a.id] = { lane: l.numero, idx: i }; });

  // --- 4. Driver: tap reali sulle nuotate finite ---
  const sentTaps = new Set(); // `${athleteId}|${repStart}|${lapIdx}`
  const tapSentAt = new Map(); // chiave -> epoch ms del tap inviato
  const tapLog = []; // {aid, wall, err stimato}
  let lastProgressLog = 0;
  let resumes = 0;
  let shot1 = false, shot4 = false;
  let done = false;
  let guard = 0;

  while (!done && guard++ < 4000) {
    let s;
    try { s = await page.evaluate(SESSION_SNAPSHOT); } catch (e) { await sleep(500); continue; }
    if (!s) { await sleep(500); continue; }

    const nowSess = s.now ?? (Date.now() + (s.shiftMs || 0));
    // Riprendi atleti fermati per errore (long-press accidentale >450 ms per
    // jitter del pipeline di input): nella prova nessuno deve fermarsi prima
    // del target. Solo harness: l'azione utente resta "tap".
    const daRiprendere = [];
    for (const l of s.lanes) for (const a of l.atleti) if (a.fermo && a.n < TARGET_LAPS) daRiprendere.push(a.id);
    if (daRiprendere.length) {
      resumes += daRiprendere.length;
      await page.evaluate((ids) => {
        const ref = window.__FINP_VASCA_SESSION__;
        const cur = ref && ref.current;
        if (!cur) return;
        for (const l of cur.lanes) for (const a of l.atleti) if (ids.includes(a.id)) a.fermo = false;
      }, daRiprendere).catch(() => {});
    }
    const due = [];
    let remaining = 0;
    for (const l of s.lanes) {
      for (const a of l.atleti) {
        if (a.fermo) continue;
        if (a.rs != null) {
          const lapIdx = a.n;
          if (lapIdx >= TARGET_LAPS) continue;
          const target = swimMs(swimKey[a.id] ?? a.id, lapIdx);
          const elapsed = nowSess - a.rs;
          if (elapsed >= target - TAP_MARGIN_MS) {
            const k = `${a.id}|${a.rs}|${lapIdx}`;
            // Se il tap precedente non ha registrato il lap (>2.5 s), ritenta.
            const sentAt = tapSentAt.get(k);
            if (sentAt != null && Date.now() - sentAt > 2500 && a.n === lapIdx) {
              sentTaps.delete(k);
            }
            if (!sentTaps.has(k)) due.push({ ...a, lane: l.numero, lapIdx, target });
          } else remaining++;
        }
      }
    }

    for (const d of due) {
      const k = `${d.id}|${d.rs}|${d.lapIdx}`;
      sentTaps.add(k);
      const pos = tileIndex[d.id];
      if (!pos) { console.log('NO_POS', d.id); continue; }
      const c = await page.evaluate(`(${TILE_CENTER_SRC})(${pos.lane},${pos.idx})`).catch(() => null);
      if (!c || !c.vis || !c.hit) { console.log('NO_TILE', d.nome, pos.lane, pos.idx, c ? `hit=${c.hit}` : 'null'); sentTaps.delete(k); continue; }
      const tWall0 = Date.now();
      try {
        await page.touchscreen.tap(c.x, c.y);
      } catch (e) { console.log('TAP_ERR', e.message.slice(0, 100)); sentTaps.delete(k); continue; }
      tapSentAt.set(k, tWall0);
      const tapWall = tWall0;
      tapLog.push({ aid: d.id, lane: pos.lane, lap: d.lapIdx + 1, wall: tapWall, rs: d.rs, target: d.target });
      // latenza tocco -> frame (ogni 15esimo tap)
      if (tapLog.length % 15 === 0) {
        try {
          const lat = await page.evaluate(() => new Promise(res => {
            const t = performance.now();
            requestAnimationFrame(() => requestAnimationFrame(() => res(Math.round(performance.now() - t))));
            setTimeout(() => res(-1), 500);
          }));
          if (lat > 0) rafLat.push(lat);
        } catch {}
      }
      await sleep(30);
    }

    const elapsed = (Date.now() - t0wall) / 1000;
    if (!shot1 && elapsed > 60) { shot1 = true; await shot(page, `serie10x25-${MODE}-live-1min`); }
    if (!shot4 && elapsed > 240) { shot4 = true; await shot(page, `serie10x25-${MODE}-live-4min`); }
    if (elapsed - lastProgressLog > 30) {
      lastProgressLog = elapsed;
      const totLaps = s.lanes.reduce((n, l) => n + l.atleti.reduce((m, a) => m + a.n, 0), 0);
      const fermi = s.lanes.reduce((n, l) => n + l.atleti.filter(a => a.fermo).length, 0);
      console.log(`T+${Math.round(elapsed)}s laps=${totLaps} fermi=${fermi} remaining=${remaining} due=${due.length} taps=${tapLog.length}`);
    }

    // completamento: tutti fermi o target raggiunto
    const allDone = s.lanes.every(l => l.atleti.every(a => a.fermo || a.n >= TARGET_LAPS));
    const totAth = s.lanes.reduce((n, l) => n + l.atleti.length, 0);
    const totLaps = s.lanes.reduce((n, l) => n + l.atleti.reduce((m, a) => m + a.n, 0), 0);
    if (allDone || totLaps >= 48 * TARGET_LAPS || (totAth > 0 && totLaps >= totAth * TARGET_LAPS)) { done = true; break; }
    // timeout di sicurezza: 14 min
    if (elapsed > 840) { console.log('TIMEOUT_DRIVER'); break; }
    await sleep(POLL_MS);
  }

  console.log('DRIVER_END taps=' + tapLog.length + ' elapsed=' + ((Date.now() - t0wall) / 1000).toFixed(0) + 's');

  // --- 5. Attendi apertura automatica Risultati ---
  let risultatiAperta = false;
  for (let i = 0; i < 40 && !risultatiAperta; i++) {
    await sleep(500);
    risultatiAperta = await page.evaluate(() => !!document.querySelector('[aria-label="Risultati serie"]'));
  }
  console.log('RISULTATI_AUTO', risultatiAperta);
  await sleep(800);
  await shot(page, `serie10x25-${MODE}-risultati`);

  // --- 6. "Salva nei tempi" dalla UI (menu ...) ---
  let salvaEsito = 'skip';
  const tempiBefore = await idbGet(page, 'finp_tempi').then(v => Array.isArray(v) ? v.length : 0).catch(() => -1);
  if (risultatiAperta) {
    const menu = await page.evaluate(() => {
      const b = document.querySelector('button[aria-label="Azioni risultati"]');
      if (b) { b.click(); return 'ok'; }
      return 'no-menu';
    });
    console.log('RIS_MENU', menu);
    await sleep(600);
    const sv = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, [role="menuitem"], div[role="button"]')].find(x => /Salva nei tempi/i.test(x.textContent || ''));
      if (!b) return 'no-btn';
      b.click();
      return 'ok';
    });
    console.log('SALVA_CLIck', sv);
    await sleep(1500);
    const tempiAfter = await idbGet(page, 'finp_tempi').then(v => Array.isArray(v) ? v.length : 0).catch(() => -1);
    salvaEsito = `menu=${menu} click=${sv} tempi ${tempiBefore}->${tempiAfter}`;
    console.log('SALVA', salvaEsito);
    // idempotenza: riapri il menu e riprova (se disabilitato, nessun duplicato)
    await page.evaluate(() => document.querySelector('button[aria-label="Azioni risultati"]')?.click()).catch(() => {});
    await sleep(500);
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, [role="menuitem"], div[role="button"]')].find(x => /Salva|salvat/i.test(x.textContent || '') && !x.disabled);
      if (b) b.click();
    }).catch(() => {});
    await sleep(800);
    const tempiAfter2 = await idbGet(page, 'finp_tempi').then(v => Array.isArray(v) ? v.length : 0).catch(() => -1);
    console.log('SALVA_IDEM', `tempi ${tempiAfter}->${tempiAfter2}`);
  }

  // --- 7. Snapshot finale sessione + verifica ---
  const finalSnap = await page.evaluate(SESSION_SNAPSHOT);
  const storico = await page.evaluate(() => {
    try { const v = localStorage.getItem('finp_serie_storico_v1'); return v ? JSON.parse(v) : null; } catch { return null; }
  }).catch(() => null);

  // errore per lap: lap.t - lap.start vs swimMs vero
  const lapErrors = [];
  const cadence = [];
  const missedTaps = [];
  const tapByKey = new Map(tapLog.map(t => [`${t.aid}|${t.lap}`, t]));
  if (finalSnap) {
    for (const l of finalSnap.lanes) {
      for (const a of l.atleti) {
        const key = swimKey[a.id] ?? a.id;
        a.ts.forEach((t, i) => {
          const start = a.starts[i];
          if (t == null || start == null) return;
          const trueMs = swimMs(key, i);
          lapErrors.push({ aid: a.id, lane: l.numero, lap: i + 1, dur: t - start, trueMs, err: (t - start) - trueMs });
        });
        // verifica tap registrato per ogni lap
        for (let i = 0; i < a.n; i++) {
          if (!tapByKey.has(`${a.id}|${i + 1}`)) missedTaps.push({ aid: a.id, lap: i + 1 });
        }
      }
      // cadenza prima partenza: repStart dei primi lap
      const firsts = l.atleti.map(a => a.starts[0]).filter(x => x != null).sort((x, y) => x - y);
      for (let i = 1; i < firsts.length; i++) cadence.push(firsts[i] - firsts[i - 1]);
    }
  }

  const absErr = lapErrors.map(e => Math.abs(e.err));
  const stat = arr => arr.length ? {
    n: arr.length, min: Math.min(...arr), max: Math.max(...arr),
    p50: arr.slice().sort((x, y) => x - y)[Math.floor(arr.length * 0.5)],
    p95: arr.slice().sort((x, y) => x - y)[Math.floor(arr.length * 0.95)],
    mean: arr.reduce((a, b) => a + b, 0) / arr.length,
  } : null;
  const cadOk = cadence.filter(c => Math.abs(c - 5000) <= 150).length;

  // framestats
  adb(['shell', 'dumpsys', 'gfxinfo', PKG, 'reset']);
  await sleep(3000);
  const fsOut = adb(['shell', 'dumpsys', 'gfxinfo', PKG, 'framestats']);
  const fsLines = fsOut.split('\n').filter(l => /^\s*\d+\s*,/.test(l));
  let janky = 0, totalF = 0; const frameTimes = [];
  for (const l of fsLines.slice(-500)) {
    const p = l.split(',').map(x => parseFloat(x));
    if (p.length < 3 || !isFinite(p[1])) continue;
    totalF++;
    // INTENDED_VSYNC..FRAME_COMPLETED: latenza frame ~ (p[?]) usiamo dt dei timestamps
    frameTimes.push(p);
  }
  // janky: frame duration > 17ms (colonna standard: FLAGS al p[?]) — uso euristica su INTENDED_VSYNC->FRAME_COMPLETED
  let jankyCount = 0;
  for (let i = 1; i < fsLines.length; i++) {
    const a = fsLines[i - 1].split(',').map(Number), b = fsLines[i].split(',').map(Number);
    if (a.length > 12 && b.length > 12) {
      const intended = b[2] - a[2]; // INTENDED_VSYNC delta ~16.6ms
      const actual = b[12] - a[12]; // FRAME_COMPLETED delta
      if (isFinite(intended) && isFinite(actual) && intended > 0 && actual > intended * 1.5) jankyCount++;
    }
  }

  const memAfter = adb(['shell', 'dumpsys', 'meminfo', PKG]);
  const memAfterTotal = (memAfter.match(/TOTAL\s+\d+/) || [''])[0];

  const result = {
    mode: MODE, durataSec: (Date.now() - tStart) / 1000,
    atleti: 48, targetLaps: TARGET_LAPS,
    taps: tapLog.length,
    lapsTotali: finalSnap ? finalSnap.lanes.reduce((n, l) => n + l.atleti.reduce((m, a) => m + a.n, 0), 0) : null,
    atletiFermi: finalSnap ? finalSnap.lanes.reduce((n, l) => n + l.atleti.filter(a => a.fermo).length, 0) : null,
    risultatiAuto: risultatiAperta,
    lapErrorMs: stat(absErr),
    lapErrorSigned: stat(lapErrors.map(e => e.err)),
    cadenza: { n: cadence.length, ok150: cadOk, diffs: cadence.slice(0, 60) },
    missedTaps: missedTaps.length,
    resumesAccidentali: resumes,
    rafLatencyMs: stat(rafLat),
    consoleErrors: errors.length, pageErrors: pageErrors.length,
    consoleErrorSamples: errors.slice(0, 10), pageErrorSamples: pageErrors.slice(0, 10),
    jankyFrames: { total: totalF, janky: jankyCount },
    memBefore: memBeforeTotal, memAfter: memAfterTotal,
    salvaTempi: salvaEsito,
    storico: Array.isArray(storico) ? storico.length : storico,
    lapErrorsDetail: lapErrors.filter(e => Math.abs(e.err) > 150).slice(0, 30),
  };
  fs.writeFileSync(`${OUT}/risultati-${MODE}.json`, JSON.stringify(result, null, 2));
  console.log('RESULT', JSON.stringify({ ...result, lapErrorsDetail: undefined, cadenza: { ...result.cadenza, diffs: '…' } }, null, 1));

  // ripristina rotazione/font (emulazione in pagina: logout della sessione
  // o reload azzera l'inline style; l'orientamento torna a 'system')
  if (LANDSCAPE || FONT13) {
    await page.evaluate(() => {
      window.NativeOrientation?.setOrientation?.('system');
      document.documentElement.style.fontSize = '';
    }).catch(() => {});
  }

  await browser.disconnect();
  console.log('DONE', MODE);
}

main().catch(e => { console.error('ERR', e); process.exit(1); });
