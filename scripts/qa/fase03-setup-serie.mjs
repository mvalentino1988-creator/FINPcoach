#!/usr/bin/env node
// Reset sessione (mantiene composizione) + serie 10x25 a 30s + VIA GENERALE.
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = 'com.mattia.nuotoparalimpico';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = a => execFileSync(ADB, a, { encoding: 'utf8' });
const pid = adb(['shell', 'pidof', PKG]).trim().split(/\s+/)[0];
adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const page = (await browser.pages()).find(p => p.url().includes('index.html')) || (await browser.pages())[0];
const ev = (fn, ...a) => page.evaluate(fn, ...a);
const click = sel => ev(s => { const b = document.querySelector(s); b?.click(); return !!b; }, sel);

await ev(() => {
  window.dispatchEvent(new CustomEvent('finp:navigate', { detail: 'vasca' }));
  window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: 'cronometro' }));
});
await sleep(1200);

// Chiudi eventuali overlay risultati/summary
for (let i = 0; i < 3; i++) {
  await ev(() => {
    const b = [...document.querySelectorAll('button[aria-label="Chiudi"], button[aria-label="Chiudi serie"], button[aria-label="Chiudi finestra"]')].pop();
    b?.click();
  });
  await sleep(500);
}

// Azzera sessione (conferma)
const azzera = await ev(() => {
  const b = document.querySelector('button[aria-label="Azzera sessione"]');
  if (!b) return 'no-btn';
  b.click(); return 'ok';
});
await sleep(700);
if (azzera === 'ok') {
  await ev(() => {
    const dlg = [...document.querySelectorAll('[role="dialog"]')].find(d => /Azzera sessione/.test(d.textContent || ''));
    const b = dlg && [...dlg.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Azzera');
    b?.click();
  });
  await sleep(900);
}

// Serie popup -> preset
await click('button[aria-label="Serie di ripetizioni"]');
await sleep(800);
const preset = await ev(() => {
  const b = [...document.querySelectorAll('button')].find(x => /10×25/.test(x.textContent || ''));
  if (b) { b.click(); return 'ok'; } return 'no';
});
await sleep(900);
const via = await ev(() => {
  const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE|RIPRENDI SESSIONE/i.test(x.textContent || '') || (x.textContent || '').trim() === 'RIPRENDI');
  if (b) { b.click(); return (b.textContent || '').trim(); } return 'no';
});
await sleep(600);
const st = await ev(() => {
  const ref = window.__FINP_VASCA_SESSION__; const s = ref && ref.current;
  return s ? { stato: s.stato, atleti: s.lanes.reduce((n, l) => n + l.atleti.length, 0), laps: s.lanes.reduce((n, l) => n + l.atleti.reduce((m, a) => m + a.laps.length, 0), 0) } : null;
});
console.log(JSON.stringify({ azzera, preset, via, session: st }));
await browser.disconnect();
