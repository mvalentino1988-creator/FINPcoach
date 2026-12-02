#!/usr/bin/env node
/**
 * Valida backup cifrato SENZA importare (v2: attesa PBKDF2 + dump modale).
 * stdin = contenuto file. env BKPASS = password. argv[2] = nome file.
 */
import puppeteer from 'puppeteer-core';

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const password = process.env.BKPASS;
const nome = process.argv[2] || 'backup.finpbackup';
if (!password) { console.error('BKPASS mancante'); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const content = Buffer.concat(chunks).toString('utf8');
if (content.length < 100) { console.error('stdin vuoto'); process.exit(1); }

const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
const out = { step: 'init', bytes: content.length };
try {
  const pages = await browser.pages();
  let page = null;
  for (const p of pages) {
    try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
  }
  page = page || pages[0];

  for (let i = 0; i < 4; i++) {
    const c = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Chiudi');
      if (el) { el.click(); return true; } return false;
    });
    if (!c) break;
    await sleep(500);
  }
  await sleep(400);

  const ok1 = await page.evaluate(() => {
    const b = document.querySelector('button[aria-label="Backup e dati"]');
    if (b) { b.click(); return true; } return false;
  });
  if (!ok1) throw new Error('Backup e dati non trovato');
  await sleep(1500);

  const immesso = await page.evaluate(({ content, nome }) => {
    const i = document.querySelector('input[type="file"]');
    if (!i) return 'noinput';
    try {
      const dt = new DataTransfer();
      dt.items.add(new File([content], nome, { type: 'application/json' }));
      i.files = dt.files;
      i.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok';
    } catch (e) { return 'err:' + e.message; }
  }, { content, nome });
  out.immesso = immesso;
  if (immesso !== 'ok') throw new Error('Immissione file: ' + immesso);
  await sleep(2000);

  const haPw = await page.evaluate(() => document.querySelectorAll('input[type="password"]').length > 0);
  out.haPw = haPw;
  if (haPw) {
    const pw = await page.$('input[type="password"]');
    await pw.click();
    await pw.type(password, { delay: 5 });
    await sleep(300);
    const ok = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Decifra e importa'));
      if (el) { el.click(); return true; } return false;
    });
    out.decifraClick = ok;
    // Poll fino a 20s: attendo conferma O errore
    let stato = 'timeout';
    for (let i = 0; i < 40; i++) {
      await sleep(500);
      const s = await page.evaluate(() => {
        const t = document.body.innerText;
        if (/Importa backup\?/.test(t)) return 'conferma';
        if (/Decifratura fallita|password errata|non è stato possibile decifrare/i.test(t)) return 'errore';
        // modale password ancora aperto con errore inline
        const err = document.querySelector('.text-error');
        if (err && /fallita|errata|non/i.test(err.textContent || '')) return 'errore-inline:' + err.textContent;
        return 'attesa';
      });
      if (s !== 'attesa') { stato = s; break; }
    }
    out.stato = stato;
    if (String(stato).startsWith('errore')) {
      out.dettaglio = await page.evaluate(() => {
        const errs = [...document.querySelectorAll('.text-error, [class*=error]')].map(e => e.textContent).filter(Boolean);
        return errs.slice(0, 5);
      });
    }
  }

  out.confermaVisibile = await page.evaluate(() => /Importa backup\?/.test(document.body.innerText));
  out.simulatoWarn = await page.evaluate(() => /dati dimostrativi/.test(document.body.innerText));

  const ann = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Annulla');
    if (el) { el.click(); return true; } return false;
  });
  out.annullato = ann;
  await sleep(600);
  for (let i = 0; i < 4; i++) {
    const c = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Chiudi');
      if (el) { el.click(); return true; } return false;
    });
    if (!c) break;
    await sleep(400);
  }

  out.risultato = out.confermaVisibile ? 'VALIDATO' : 'FALLITO';
  console.log(JSON.stringify(out, null, 2));
  if (out.risultato !== 'VALIDATO') process.exitCode = 1;
} catch (e) {
  out.errore = String(e);
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = 1;
} finally {
  await browser.disconnect();
}
