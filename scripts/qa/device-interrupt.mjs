#!/usr/bin/env node
/**
 * FASE 3.6 — Interruzioni durante una sessione cronometro in corso.
 * Cicli: HOME/ritorno, force-stop/riavvio, rotation, trim memory.
 * Verifica: sessione recuperata (in_corso o pronta con orologio corretto),
 * nessun duplicato di lap, nessuna eccezione.
 *
 * Uso: PKG=com.mattia.nuotoparalimpico node scripts/qa/device-interrupt.mjs
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';

const CDP = process.env.CDP_URL || 'http://127.0.0.1:9222';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = a => execFileSync(ADB, a, { encoding: 'utf8' });

const SNAP = `(() => {
  const s = window.__FINP_VASCA_SESSION__?.current;
  if (!s) return null;
  return { stato: s.stato, shiftMs: s.shiftMs, t0: s.t0,
    laps: s.lanes.reduce((n,l)=>n+l.atleti.reduce((m,a)=>m+a.laps.length,0),0),
    nAt: s.lanes.reduce((n,l)=>n+l.atleti.length,0),
    paused: s.pausedSessionAt ?? null };
})()`;

async function forward() {
  const pid = adb(['shell', 'pidof', PKG]).trim().split(/\s+/)[0];
  if (!pid) return false;
  adb(['forward', '--remove', 'tcp:9222']);
  adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
  return true;
}
async function connect() {
  for (let i = 0; i < 10; i++) {
    try {
      const b = await puppeteer.connect({ browserURL: CDP, defaultViewport: null });
      const pages = await b.pages();
      const p = pages.find(x => x.url().includes('appassets')) ?? pages[0];
      if (p) return { b, p };
    } catch { await sleep(1500); }
  }
  return null;
}

async function main() {
  const res = { cicli: [] };
  let { b: browser, p: page } = (await connect()) ?? {};
  if (!page) throw new Error('CDP non raggiungibile');
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 160)));

  const snap = async () => { try { return await page.evaluate(SNAP); } catch { return null; } };
  const s0 = await snap();
  console.log('SESSIONE_INIZIALE', JSON.stringify(s0));
  res.inizio = s0;

  // 3 cicli HOME/ritorno (5s via)
  for (let i = 0; i < 3; i++) {
    adb(['shell', 'input', 'keyevent', 'KEYCODE_HOME']);
    await sleep(5000);
    adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
    await sleep(4000);
    const s = await snap();
    res.cicli.push({ tipo: 'home', i, sessione: s });
    console.log('HOME', i, JSON.stringify(s));
  }

  // 2 force-stop/riavvii
  for (let i = 0; i < 2; i++) {
    adb(['shell', 'am', 'force-stop', PKG]);
    await sleep(2000);
    adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
    await sleep(5000);
    await forward();
    const nc = await connect();
    if (nc) { browser = nc.b; page = nc.p; page.on('pageerror', e => errors.push(String(e).slice(0, 160))); }
    await sleep(3000);
    const s = await snap();
    res.cicli.push({ tipo: 'force-stop', i, sessione: s });
    console.log('FORCESTOP', i, JSON.stringify(s));
  }

  // Rotazione (solo se pronta; in corsa il cronometro la ignora)
  try {
    adb(['shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0']);
    adb(['shell', 'settings', 'put', 'system', 'user_rotation', '1']);
    await sleep(2500);
    adb(['shell', 'settings', 'put', 'system', 'user_rotation', '0']);
    await sleep(1500);
    res.cicli.push({ tipo: 'rotazione', sessione: await snap() });
  } catch (e) { res.cicli.push({ tipo: 'rotazione', errore: String(e) }); }

  // trim memory
  try {
    adb(['shell', 'am', 'send-trim-memory', PKG, 'RUNNING_CRITICAL']);
    await sleep(3000);
    res.cicli.push({ tipo: 'trim', sessione: await snap() });
    console.log('TRIM', JSON.stringify(await snap()));
  } catch (e) { res.cicli.push({ tipo: 'trim', errore: String(e) }); }

  const sFine = await snap();
  res.fine = sFine;
  res.pageErrors = errors.slice(0, 8);
  res.esito = errors.length === 0 && sFine != null ? 'OK' : 'REVIEW';
  console.log('FINE', JSON.stringify(sFine), 'errori:', errors.length);
  const { writeFileSync } = await import('node:fs');
  writeFileSync('docs/qa/interruzioni-risultato.json', JSON.stringify(res, null, 2));
  await browser.disconnect();
}
main().catch(e => { console.error('ERR', e); process.exit(2); });
