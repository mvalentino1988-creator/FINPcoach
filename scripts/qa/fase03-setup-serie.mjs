#!/usr/bin/env node
// Avvia una nuova serie 10x25 a 30 s e VIA GENERALE (setup per fase03-tap-barrage).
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
await ev(() => {
  window.dispatchEvent(new CustomEvent('finp:navigate', { detail: 'vasca' }));
  window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: 'cronometro' }));
});
await sleep(1200);
// chiudi overlay "Sessione interrotta" se presente
await ev(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Riprendi$|^Chiudi$|^OK$/.test((x.textContent || '').trim()));
  b?.click();
});
await sleep(800);
// popup Serie -> preset 10x25 a 30 s
await ev(() => { const b = document.querySelector('button[aria-label="Serie di ripetizioni"]'); b?.click(); });
await sleep(800);
const preset = await ev(() => {
  const b = [...document.querySelectorAll('button')].find(x => /10×25/.test(x.textContent || ''));
  if (b) { b.click(); return 'ok'; } return 'no';
});
await sleep(900);
const via = await ev(() => {
  const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE|RIPRENDI SESSIONE/i.test(x.textContent || '') || (x.textContent || '').trim() === 'RIPRENDI');
  if (b) { b.click(); return 'via'; } return 'no';
});
await sleep(600);
const st = await ev(() => {
  const ref = window.__FINP_VASCA_SESSION__; const s = ref && ref.current;
  return s ? { stato: s.stato, atleti: s.lanes.reduce((n, l) => n + l.atleti.length, 0) } : null;
});
console.log(JSON.stringify({ preset, via, session: st }));
await browser.disconnect();
