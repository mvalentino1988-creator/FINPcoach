#!/usr/bin/env node
/**
 * Importa il dataset dimostrativo stress-100.json nella app UFICIALE via CDP.
 * Gestisce il confirm() "DATI DIMOSTRATIVI" (accetta) e verifica il chip DEMO.
 * Uso: node scripts/qa/fase0-import-demo.mjs [file.json]
 */
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const file = resolve(process.argv[2] || 'scripts/qa/out/stress-100.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const content = readFileSync(file, 'utf8');
const nome = basename(file);
console.log(`File: ${nome} (${(content.length / 1048576).toFixed(1)} MB)`);

const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
const out = { step: 'init' };
try {
  const pages = await browser.pages();
  let page = null;
  for (const p of pages) {
    try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
  }
  page = page || pages[0];
  page.on('dialog', async (d) => { out['dialog_' + d.type()] = d.message().slice(0, 80); await d.accept(); });
  page.on('pageerror', (e) => { (out.pageerror ||= []).push(String(e).slice(0, 200)); });

  // Attesa carica
  await sleep(1500);

  const clickText = (txt, tag = 'button') => page.evaluate((t, tg) => {
    const el = [...document.querySelectorAll(tg)].find((b) => (b.textContent || '').includes(t));
    if (!el) return false;
    el.click();
    return true;
  }, txt, tag);

  // Chiudi modali residui
  for (let i = 0; i < 4; i++) { if (!(await clickText('Chiudi'))) break; await sleep(500); }
  await sleep(400);

  // Apri Backup e dati
  const ok1 = await page.evaluate(() => {
    const b = document.querySelector('button[aria-label="Backup e dati"]');
    if (b) { b.click(); return true; } return false;
  });
  if (!ok1) throw new Error('Backup e dati non trovato');
  await sleep(1500);
  out.step = 'modal-backup';

  // Inietta file (4MB: atteso)
  const t0 = Date.now();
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
  out.msInject = Date.now() - t0;
  if (immesso !== 'ok') throw new Error('Immissione file: ' + immesso);

  // Attendi conferma "Importa backup?" (parse JSON grande)
  let conferma = false;
  for (let i = 0; i < 60; i++) {
    await sleep(1000);
    conferma = await page.evaluate(() => /Importa backup\?/.test(document.body.innerText));
    if (conferma) break;
    const err = await page.evaluate(() => /non è stato importato|non leggibile/i.test(document.body.innerText));
    if (err) { out.errorePre = true; break; }
  }
  out.conferma = conferma;
  out.step = 'conferma';
  if (!conferma) throw new Error('Conferma import non apparsa');

  // Clic "Importa e sovrascrivi" -> scatta confirm() nativo (accettato da dialog handler)
  const ok2 = await clickText('Importa e sovrascrivi');
  out.clickImporta = ok2;

  // Attendi reload e dati (poll IndexedDB fino a 90s)
  let conteggi = null;
  for (let i = 0; i < 90; i++) {
    await sleep(1000);
    conteggi = await page.evaluate(async () => {
      try {
        const db = await new Promise((res, rej) => { const r = indexedDB.open('finpcoach-kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
        const tx = db.transaction('kv', 'readonly');
        const get = (k) => new Promise(res => { const r = tx.objectStore('kv').get(k); r.onsuccess = () => res(r.result ? r.result.v : null); r.onerror = () => res(null); });
        const cnt = async (k) => { const v = await get(k); if (v == null) return 0; try { const j = JSON.parse(v); return Array.isArray(j) ? j.length : 0; } catch { return 0; } };
        const out = { atleti: await cnt('finp_atleti'), log: await cnt('finp_log_sedute'), tempi: await cnt('finp_tempi') };
        const meta = await get('finp_backup_meta');
        out.simulato = meta ? /simulato/.test(meta) && /true/.test(meta) : null;
        db.close();
        return out;
      } catch { return null; }
    }).catch(() => null);
    if (conteggi && conteggi.atleti === 100) break;
  }
  out.conteggi = conteggi;
  out.step = 'dati';

  // Ricarica se non ancora avvenuta e verifica chip DEMO
  await sleep(2000);
  const body = await page.evaluate(() => document.body.innerText.slice(0, 600));
  out.demoChip = /DEMO|dimostrativ/i.test(body);
  out.body = body.slice(0, 300);
  out.risultato = (conteggi && conteggi.atleti === 100) ? 'IMPORT_FATTO' : 'CONTROLLARE';
  console.log(JSON.stringify(out, null, 2));
  if (out.risultato !== 'IMPORT_FATTO') process.exitCode = 1;
} catch (e) {
  out.errore = String(e);
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = 1;
} finally {
  await browser.disconnect();
}
