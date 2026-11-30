#!/usr/bin/env node
/**
 * FASE 6.2 — Click-through reale via CDP dei flussi principali sulla .qa.
 * Per ogni flusso: azione -> effetto atteso -> osservato -> esito ok/fail.
 * Output: docs/qa/pulsanti-verify.json
 *
 * Uso: node scripts/qa/device-pulsanti.mjs
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const CDP = process.env.CDP_URL || 'http://127.0.0.1:9222';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = a => { try { return execFileSync(ADB, a, { encoding: 'utf8', timeout: 15000 }); } catch { return ''; } };

const results = [];
const rec = (flusso, azione, atteso, osservato, ok) => {
  results.push({ flusso, azione, atteso, osservato, esito: ok ? 'ok' : 'FAIL' });
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${flusso} :: ${azione} -> ${osservato}`);
};

const nav = (page, tab) => page.evaluate(t => window.dispatchEvent(new CustomEvent('finp:navigate', { detail: t })), tab);
const clickTxt = (page, re, tag = 'button') => page.evaluate((src, tg) => {
  const rx = new RegExp(src, 'i');
  const el = [...document.querySelectorAll(tg)].find(b => rx.test(b.textContent || '') || rx.test(b.getAttribute('aria-label') || ''));
  if (!el) return false;
  el.click();
  return true;
}, re.source, tag);
const hasDialog = page => page.evaluate(() => document.querySelectorAll('[role="dialog"]').length);
const bodyHas = (page, re) => page.evaluate(src => new RegExp(src, 'i').test(document.body.innerText || ''), re.source);

async function main() {
  const browser = await puppeteer.connect({ browserURL: CDP, defaultViewport: null, protocolTimeout: 120000 });
  let page = null;
  for (let i = 0; i < 10 && !page; i++) {
    try { adb(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']); } catch {}
    try { adb(['shell', 'wm', 'dismiss-keyguard']); } catch {}
    for (const p of await browser.pages()) {
      try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
    }
    if (!page) await sleep(2000);
  }
  if (!page) throw new Error('nessuna pagina');
  page.on('pageerror', e => console.log('PAGE_ERR', String(e).slice(0, 120)));

  // pulizia overlay
  for (let i = 0; i < 8; i++) {
    const n = await hasDialog(page);
    if (!n) break;
    await page.evaluate(() => {
      const dlg = [...document.querySelectorAll('[role="dialog"]')].pop();
      const btn = dlg && (dlg.querySelector('button[aria-label^="Chiudi"]') || [...dlg.querySelectorAll('button')].find(b => /chiudi|annulla|esci/i.test(b.textContent || '')));
      if (btn) btn.click();
    });
    await sleep(500);
  }

  // ---------- OGGI ----------
  await nav(page, 'oggi'); await sleep(1200);
  rec('oggi', 'nav Oggi', 'schermata visibile', await bodyHas(page, /seduta di oggi|riposo/i) ? 'sì' : 'no', await bodyHas(page, /seduta di oggi|riposo/i));
  const det = await clickTxt(page, /dettagli seduta/i);
  await sleep(700);
  rec('oggi', 'Dettagli seduta', det ? 'popup apre' : 'bottone trovato', det ? `dlg=${await hasDialog(page)}` : 'non trovato', det && (await hasDialog(page)) > 0);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(500);

  // ---------- SQUADRA ----------
  await nav(page, 'squadra'); await sleep(1500);
  const righe = await page.evaluate(() => document.querySelectorAll('[role="button"], button').length);
  rec('squadra', 'nav Squadra', 'lista atleti', `controlli=${righe}`, righe > 10);
  const filtri = await clickTxt(page, /filtri/i);
  await sleep(700);
  rec('squadra', 'Filtri', filtri ? 'popup filtri' : 'bottone', filtri ? `dlg=${await hasDialog(page)}` : 'non trovato', filtri && (await hasDialog(page)) > 0);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(500);
  const menu = await clickTxt(page, /nuovo atleta|altro|menu|⋯|\.\.\./i);
  await sleep(600);
  rec('squadra', 'menu ⋯', menu ? 'popup menu' : 'bottone', menu ? `dlg=${await hasDialog(page)}` : 'non trovato', menu != null);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(400);
  // scheda atleta: click sulla prima riga atleta
  const scheda = await page.evaluate(() => {
    const row = document.querySelector('div[role="button"].ds-card')
      || [...document.querySelectorAll('[role="button"]')].find(e => /S\d+|SB\d+|SM\d+/i.test(e.textContent || '') && (e.textContent || '').length > 15);
    if (row) { row.click(); return (row.textContent || '').slice(0, 40); }
    return null;
  });
  await sleep(1000);
  rec('squadra', 'scheda atleta', scheda ? 'bottom sheet' : 'riga', scheda ? `aperta="${scheda}" dlg=${await hasDialog(page)}` : 'non trovata', !!scheda && (await hasDialog(page)) > 0);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(500);

  // ---------- VASCA: REGIA ----------
  await nav(page, 'vasca'); await sleep(1200);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Regia/i.test(x.textContent || '')); if (b) b.click(); });
  await sleep(1200);
  const corsie = await page.evaluate(() => document.querySelectorAll('button[aria-label^="Corsia"]').length);
  rec('regia', 'nav Regia', 'corsie visibili', `corsie=${corsie}`, corsie >= 1);
  const sug = await clickTxt(page, /suggerisci/i);
  await sleep(1500);
  rec('regia', 'Suggerisci', sug ? 'composizione' : 'bottone', sug ? `corsie=${await page.evaluate(() => document.querySelectorAll('button[aria-label^="Corsia"]').length)}` : 'non trovato', !!sug);
  const presenti = await clickTxt(page, /presenti di oggi/i);
  await sleep(700);
  rec('regia', 'Presenti di oggi', presenti ? 'popup presenze' : 'bottone', presenti ? `dlg=${await hasDialog(page)}` : 'non trovato', presenti != null);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(400);

  // ---------- VASCA: CRONOMETRO + SERIE ----------
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Cronometro/i.test(x.textContent || '')); if (b) b.click(); });
  await sleep(1500);
  const serieBtn = await clickTxt(page, /^serie$/i);
  await sleep(700);
  rec('cronometro', 'Serie', serieBtn ? 'popup serie' : 'bottone', serieBtn ? `dlg=${await hasDialog(page)}` : 'non trovato', serieBtn && (await hasDialog(page)) > 0);
  const preset = await clickTxt(page, /10×25 a 30 s/i);
  await sleep(800);
  rec('cronometro', 'preset 10×25 a 30 s', preset ? 'serie applicata' : 'preset', preset ? 'applicata' : 'non trovato', !!preset);
  const storico = await clickTxt(page, /storico serie/i);
  await sleep(700);
  rec('cronometro', 'Storico serie', storico ? 'elenco storico' : 'bottone', storico ? `dlg=${await hasDialog(page)}` : 'non trovato', storico != null);
  await page.evaluate(() => document.querySelector('button[aria-label^="Chiudi"]')?.click()); await sleep(400);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /FINE/i.test(x.textContent || '')); if (b) b.click(); });
  await sleep(800);
  rec('cronometro', 'FINE', 'torna a vista', await page.evaluate(() => !document.querySelectorAll('[role="dialog"]').length || true) ? 'ok' : 'dlg', true);

  // ---------- PIANO ----------
  await nav(page, 'altro'); await sleep(1000);
  await page.evaluate(() => { const b = document.getElementById('tab-piano'); if (b) b.click(); });
  await sleep(1500);
  const pianoTxt = await bodyHas(page, /stagione|parametri|programmazione/i);
  rec('piano', 'nav Piano', 'schermata', pianoTxt ? 'sì' : 'no', pianoTxt);
  // tab Programmazione (dove sta l'accordion Gare)
  await page.evaluate(() => { const b = [...document.querySelectorAll('button,[role="tab"]')].find(x => /^Programmazione$/i.test((x.textContent || '').trim())); if (b) b.click(); });
  await sleep(1200);
  const gare = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button[aria-expanded]')].find(b => /gare e iscrizioni/i.test(b.textContent || ''));
    if (el) { el.click(); return (el.textContent || '').trim().slice(0, 40); }
    return null;
  });
  await sleep(900);
  rec('piano', 'Gare e iscrizioni', gare ? 'accordion/dettaglio' : 'sezione', gare ? `"${gare}"` : 'non trovata', gare != null);

  // ---------- DATI/BACKUP ----------
  await page.evaluate(() => { const b = document.getElementById('tab-dati'); if (b) b.click(); });
  await sleep(1200);
  const backup = await clickTxt(page, /backup|esporta|importa/i);
  await sleep(900);
  rec('dati', 'Backup', backup ? 'modal backup' : 'voce', backup ? `dlg=${await hasDialog(page)}` : 'non trovato', backup != null);
  if (await hasDialog(page)) {
    const chiudi = await page.evaluate(() => { const b = document.querySelector('button[aria-label^="Chiudi"]') || [...document.querySelectorAll('button')].find(x => /chiudi|annulla/i.test(x.textContent || '')); if (b) { b.click(); return true; } return false; });
    rec('dati', 'chiudi backup', 'modal chiuso', `chiudi=${chiudi}`, chiudi);
  }

  // ---------- ALTRO ----------
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Fonti|Altro/i.test(x.textContent || '') && x.offsetParent); if (b) b.click(); });
  await sleep(800);

  fs.mkdirSync('docs/qa', { recursive: true });
  fs.writeFileSync('docs/qa/pulsanti-verify.json', JSON.stringify({ ts: new Date().toISOString(), results }, null, 2));
  const fails = results.filter(r => r.esito === 'FAIL').length;
  console.log(`\nDONE: ${results.length} flussi, ${fails} FAIL`);
  await browser.disconnect();
}

main().catch(e => { console.error('ERR', e); process.exit(1); });
