#!/usr/bin/env node
/**
 * Export backup cifrato dalla app UFICIALE via CDP.
 * Password da env BKPASS (mai su disco/argv).
 * Uso: BKPASS=... node scripts/qa/fase0-export-cifrato.mjs
 */
import puppeteer from 'puppeteer-core';

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const password = process.env.BKPASS;
if (!password || password.length < 8) { console.error('BKPASS mancante'); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const clickText = (page, txt, tag = 'button') => page.evaluate((t, tg) => {
  const el = [...document.querySelectorAll(tg)].find((b) => (b.textContent || '').includes(t));
  if (!el) return false;
  el.click();
  return true;
}, txt, tag);

const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
const out = { step: 'init' };
try {
  const pages = await browser.pages();
  let page = null;
  for (const p of pages) {
    try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
  }
  page = page || pages[0];
  out.url = page.url();

  // Chiudi eventuali modali residui
  for (let i = 0; i < 3; i++) {
    const chiuso = await clickText(page, 'Chiudi');
    if (!chiuso) break;
    await sleep(600);
  }
  await sleep(500);

  // 1. Apri Backup e dati
  const ok1 = await page.evaluate(() => {
    const b = document.querySelector('button[aria-label="Backup e dati"]');
    if (b) { b.click(); return true; }
    return false;
  });
  if (!ok1) throw new Error('Bottone Backup e dati non trovato');
  await sleep(1500);
  out.step = 'backup-modal';

  // 2. Card "Backup cifrato con password"
  const ok2 = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button,div')].find((e) =>
      (e.textContent || '').includes('Backup cifrato con password') && e.querySelector('svg,div'));
    // preferisci il button che la contiene
    const btn = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Backup cifrato con password'));
    const target = btn || el;
    if (!target) return false;
    target.click();
    return true;
  });
  if (!ok2) throw new Error('Card cifrato non trovata');
  await sleep(900);
  out.step = 'enc-modal';

  // 3. Compila le due password (input[type=password] del modale export)
  const inputs = await page.$$('input[type="password"]');
  out.pwInputs = inputs.length;
  if (inputs.length < 2) throw new Error(`Campi password: ${inputs.length}`);
  for (const inp of inputs.slice(0, 2)) {
    await inp.click({ clickCount: 3 });
    await inp.type(password, { delay: 5 });
  }
  await sleep(300);

  // 4. "Esporta cifrato"
  const ok4 = await clickText(page, 'Esporta cifrato');
  if (!ok4) throw new Error('Bottone Esporta cifrato non trovato');
  await sleep(3500);
  out.step = 'exported';

  // 5. Stato: toast?
  out.body = await page.evaluate(() => document.body.innerText.slice(0, 800));
  out.esportato = /esportat/i.test(out.body);
  console.log(JSON.stringify(out, null, 2));
} catch (e) {
  out.errore = String(e);
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = 1;
} finally {
  await browser.disconnect();
}
