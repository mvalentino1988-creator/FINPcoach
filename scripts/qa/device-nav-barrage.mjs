#!/usr/bin/env node
/**
 * device-nav-barrage.mjs — FASE 4.4: navigazione a raffica DENTRO l'app.
 * Solo clic nel DOM (tab + modali chiudibili). Nessun tasto di sistema.
 * Uso: node scripts/qa/device-nav-barrage.mjs [iterazioni]
 */
import puppeteer from 'puppeteer-core';

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const ITER = parseInt(process.argv[2] || '200', 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
const pages = await browser.pages();
let page = pages[0];
for (const p of pages) {
  try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
}

const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

const stats = { tabs: 0, modaliAperti: 0, modaliChiusi: 0, fallback: 0 };
const t0 = Date.now();

for (let i = 0; i < ITER; i++) {
  // 1) cambia tab ciclando sulle 4 voci via evento interno finp:navigate
  const tabs = ['oggi', 'vasca', 'squadra', 'altro'];
  const want = tabs[i % 4];
  await page.evaluate((t) => window.dispatchEvent(new CustomEvent('finp:navigate', { detail: t })), want);
  stats.tabs++;
  await sleep(60 + Math.random() * 80);

  // 2) su Squadra/Piano prova a aprire un modale sicuro (Filtri / Dettagli / menu)
  if (i % 3 === 0) {
    const opened = await page.evaluate(() => {
      const candidates = [...document.querySelectorAll('button')].filter(b => {
        if (b.offsetParent === null) return false;
        const t = ((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).toLowerCase();
        return /filtri|dettagli|menu|altro|altre|\u22ef|\u2026/.test(t);
      });
      if (!candidates.length) return null;
      candidates[Math.floor(Math.random() * candidates.length)].click();
      return true;
    });
    if (opened) {
      stats.modaliAperti++;
      await sleep(120);
      // chiudi: tasto close nel dialog, oppure Escape in pagina, oppure click su backdrop
      const closed = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"], [class*="modal" i], [class*="sheet" i]');
        if (!dlg) return false;
        const close = dlg.querySelector('button[aria-label*="hiud" i], button[aria-label*="close" i], button[aria-label*="annulla" i], [data-close]');
        if (close) { close.click(); return 'btn'; }
        return 'ancora-aperto';
      });
      if (closed === 'btn' || closed === true) stats.modaliChiusi++;
      else {
        // fallback: dispatch Escape keydown nel documento
        await page.keyboard.press('Escape');
        await sleep(80);
        const still = await page.evaluate(() => !!document.querySelector('[role="dialog"]'));
        if (!still) stats.modaliChiusi++;
      }
    }
  }
}

const duration = ((Date.now() - t0) / 1000).toFixed(1);
console.log(JSON.stringify({ ...stats, durata_s: duration, errori: errors.slice(0, 20), nErrori: errors.length }, null, 2));
await browser.disconnect();
