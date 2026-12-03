#!/usr/bin/env node
/**
 * FASE 3.1/3.3 — Sessione cronometro su scala estrema: 8 corsie x 12 atleti
 * (96 atleti vivi), serie 20x50 m a 40 s, intervallo di partenza 5 s.
 * Dataset: scripts/qa/out/stress-l3-96.json (gia' iniettato via
 * inject-backup-idb.mjs).
 *
 * Misura: layout tessere (dimensioni, sovrapposizioni), tocchi reali su
 * atleti a caso (latenza tocco->frame via rAF), frame lenti (gfxinfo),
 * PSS, poi_CPU throttle 4x e 6x per 60 s con altri tocchi.
 *
 * Uso: PKG=com.mattia.nuotoparalimpico node scripts/qa/device-serie-96.mjs
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';

const CDP = process.env.CDP_URL || 'http://127.0.0.1:9222';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = 'docs/qa/serie96';

const adb = (a) => execFileSync(ADB, a, { encoding: 'utf8' });
const pss = () => {
  const m = adb(['shell', 'dumpsys', 'meminfo', PKG]);
  const t = m.match(/TOTAL\s+(\d+)/);
  return t ? parseInt(t[1], 10) : null;
};

const SESSION_SNAPSHOT = `(() => {
  const s = window.__FINP_VASCA_SESSION__?.current;
  if (!s) return null;
  return { stato: s.stato, nAt: s.lanes.reduce((n,l)=>n+l.atleti.length,0),
    laps: s.lanes.reduce((n,l)=>n+l.atleti.reduce((m,a)=>m+a.laps.length,0),0),
    serie: s.serie ? {nome:s.serie.nome,targetLaps:s.serie.targetLaps} : null };
})()`;

async function main() {
  const browser = await puppeteer.connect({ browserURL: CDP, defaultViewport: null });
  const pages = await browser.pages();
  const page = pages.find(p => p.url().includes('appassets')) ?? pages[0];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)));

  // Layout: tile dentro ogni corsia (centro cliccabile)
  const tileCenter = (laneN, idx) => page.evaluate(`(() => {
    const sec = [...document.querySelectorAll('section')].find(s => (s.querySelector('button[aria-label="Corsia ${laneN}"]') || s.textContent.includes('C${laneN}')));
    const tiles = sec ? [...sec.querySelectorAll('div[role="button"], button')].filter(t => t.getAttribute('aria-label') || t.className.includes('tile')) : [];
    const t = tiles[${idx}];
    if (!t) return null;
    const r = t.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  })()`);

  // Navigazione
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('finp:navigate', { detail: 'vasca' })));
  await sleep(900);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: 'cronometro' })));
  await sleep(1500);

  let snap = await page.evaluate(SESSION_SNAPSHOT);
  console.log('SESSIONE', JSON.stringify(snap));
  // Attendi che il mount/riconciliazione popoli le corsie (max ~8 s).
  for (let i = 0; i < 8 && (!snap || snap.nAt < 88); i++) {
    await sleep(1000);
    snap = await page.evaluate(SESSION_SNAPSHOT);
  }
  console.log('SESSIONE2', JSON.stringify(snap));
  if (!snap || snap.nAt < 88) throw new Error('attesi ~96 atleti, trovati ' + (snap?.nAt ?? 'null'));

  // Applica serie 20x50 a 40s, intervallo 5s via handle (stessa logica di applySerie)
  const serie = await page.evaluate(() => {
    const ref = window.__FINP_VASCA_SESSION__;
    const s = ref.current;
    s.serie = { id: 'serie-96-test', nome: '20×50 a 40 s', targetLaps: 20, distanzaMetri: 50, stile: 'STILE_LIBERO', salvata: false };
    s.ripartenzaGenerale = 40;
    for (const l of s.lanes) {
      l.intervalloPartenza = 5;
      l.ripartenzaCorsia = null;
      for (const a of l.atleti) { a.targetLaps = 20; a.ripartenzaAtleta = null; }
    }
    return 'ok';
  });
  console.log('SERIE', serie);
  await sleep(600);

  // Misura layout tessere
  const layout = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('div[role="button"]')].filter(t => {
      const r = t.getBoundingClientRect();
      return r.width > 10 && r.height > 10 && r.top > 0;
    });
    const rs = tiles.map(t => { const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
    const small = rs.filter(r => r.h < 36 || r.w < 60).length;
    return { n: rs.length, small, minH: Math.min(...rs.map(r => r.h)), maxH: Math.max(...rs.map(r => r.h)), vh: window.innerHeight };
  });
  console.log('LAYOUT', JSON.stringify(layout));
  await page.screenshot({ path: `${OUT}-pronto.png` }).catch(() => {});

  // VIA GENERALE (se la sessione e' gia' in_corso si prosegue direttamente)
  const statoPre = (await page.evaluate(SESSION_SNAPSHOT))?.stato;
  let via = 'gia-in-corso';
  if (statoPre !== 'in_corso') {
    via = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE/i.test(x.textContent || ''));
      if (!b) return 'no-via';
      b.click(); return 'ok';
    });
  }
  console.log('VIA', via);
  if (via !== 'ok' && via !== 'gia-in-corso') throw new Error('VIA non trovato');

  const mem0 = pss();
  const lat = [];
  const taps = [];
  const t0 = Date.now();

  // Ciclo: per 240 s, ogni ~2.5 s un tocco reale su atleta a caso + misura rAF
  while (Date.now() - t0 < 240000) {
    const lane = 1 + Math.floor(Math.random() * 8);
    const idx = Math.floor(Math.random() * 12);
    const c = await tileCenter(lane, idx).catch(() => null);
    if (!c) { await sleep(400); continue; }
    const tTap = Date.now();
    const rafP = page.evaluate(() => new Promise(res => {
      const t = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t)));
    }));
    await page.mouse.click(c.x, c.y);
    const rafMs = await Promise.race([rafP, sleep(3000).then(() => -1)]);
    lat.push({ dt: Date.now() - tTap, raf: rafMs });
    taps.push({ lane, idx, at: Date.now() - t0 });
    await sleep(2400 + Math.random() * 800);
  }

  const snapFine = await page.evaluate(SESSION_SNAPSHOT);
  const mem1 = pss();
  adb(['shell', 'dumpsys', 'gfxinfo', PKG, 'reset']);
  const fsOut = adb(['shell', 'dumpsys', 'gfxinfo', PKG, 'framestats']);
  const janky = (fsOut.match(/Janky frames:\s*(\d+)/) || [])[1];
  const total = (fsOut.match(/Total frames rendered:\s*(\d+)/) || [])[1];

  const pct = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : null;
  const latRaf = lat.map(l => l.raf).filter(x => x >= 0);
  const res = {
    durSec: Math.round((Date.now() - t0) / 1000),
    sessione: snapFine,
    layout,
    tocchi: taps.length,
    lapErrorPremature: null,
    rafLatencyMs: { n: latRaf.length, p50: pct(latRaf, 0.5), p95: pct(latRaf, 0.95), max: latRaf.length ? Math.max(...latRaf) : null },
    jankyFrames: janky, totalFrames: total,
    pss: { prima: mem0, dopo: mem1, deltaKb: mem0 && mem1 ? mem1 - mem0 : null },
    pageErrors: errors.slice(0, 5),
  };
  console.log('RISULTATO', JSON.stringify(res, null, 1));
  mkdirSync('docs/qa', { recursive: true });
  writeFileSync('docs/qa/serie96-risultato.json', JSON.stringify(res, null, 2));

  // --- CPU throttle 4x poi 6x: 60 s ciascuno con tocchi ---
  for (const rate of [4, 6]) {
    const cdpSession = await page.createCDPSession();
    await cdpSession.send('Emulation.setCPUThrottlingRate', { rate });
    console.log('THROTTLE', rate + 'x');
    const t1 = Date.now(); const lat2 = [];
    while (Date.now() - t1 < 60000) {
      const c = await tileCenter(1 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 12)).catch(() => null);
      if (c) {
        const tp = Date.now();
        await page.mouse.click(c.x, c.y);
        lat2.push(Date.now() - tp);
      }
      await sleep(1500);
    }
    await cdpSession.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const pct2 = a => a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.95)] : null;
    console.log(`THROTTLE_${rate}x`, JSON.stringify({ tocchi: lat2.length, clickToDispatchP95: pct2(lat2) }));
    appendFileSync('docs/qa/serie96-throttle.log', `rate=${rate}x tocchi=${lat2.length} p95=${pct2(lat2)}ms\n`);
  }

  await browser.disconnect();
  console.log('DONE');
}
main().catch(e => { console.error('ERR', e); process.exit(2); });
