#!/usr/bin/env node
/**
 * Inietta un backup JSON nel DB IndexedDB della WebView (app ufficiale o QA).
 * Equivalente IDB di inject-backup.mjs: scrive le sezioni del backup come
 * stringhe JSON nelle chiavi `finp_*` del DB `finpcoach-kv` e marca la
 * migrazione completata, poi ricarica la pagina.
 *
 *   node scripts/qa/inject-backup-idb.mjs scripts/qa/out/backup-48.json
 *
 * Richiede `adb forward tcp:9222 localabstract:webview_devtools_remote_<pid>`.
 */
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const file = process.argv[2];
if (!file) {
  console.error('Uso: node scripts/qa/inject-backup-idb.mjs <backup.json>');
  process.exit(1);
}
const backup = JSON.parse(readFileSync(file, 'utf8'));

// Mappa sezione backup -> chiave kvStore (specchio di storage.ts/kvStore.ts).
const MAPPA = {
  atleti: 'finp_atleti',
  condizioni: 'finp_condizioni',
  assenze: 'finp_assenze',
  tempi: 'finp_tempi',
  logSedute: 'finp_log_sedute',
  stagione: 'finp_stagione',
  chiusure: 'finp_chiusure',
  gare: 'finp_gare',
  macrocicli: 'finp_macrocicli',
  mesocicli: 'finp_mesocicli',
  microcicli: 'finp_microcicli',
  impostazioni: 'finp_impostazioni',
  customWorkouts: 'finpcoach_custom_workouts',
  assegnazioneVasca: 'finp_vasca_assegnazione_v1',
};

const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
try {
  const pages = await browser.pages();
  const page = pages[0];
  if (!page) throw new Error('Nessuna pagina CDP');
  // NB: non navigare — IDB e' legata all'origin corrente della WebView.
  const ok = await page.evaluate(async ({ mappa, dati }) => {
    const DB = 'finpcoach-kv';
    const open = () => new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv', { keyPath: 'k' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const db = await open();
    await new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readwrite');
      const st = tx.objectStore('kv');
      st.clear();
      for (const [sezione, chiave] of Object.entries(mappa)) {
        if (dati[sezione] !== undefined) st.put({ k: chiave, v: JSON.stringify(dati[sezione]) });
      }
      // Marcatore migrazione + snapshot non serve: IDB diventa autoritativa.
      st.put({ k: '__meta:migrazione', v: JSON.stringify({ v: 1, ts: Date.now(), chiavi: Object.keys(mappa).length, checksum: 0, injected: true }) });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
    try {
      localStorage.setItem('finp_idb_state', 'v1');
      localStorage.setItem('finp_onboarded', 'true');
      if (dati.mode === 'demo' || dati.mode === 'live') localStorage.setItem('finp_mode', dati.mode);
      else localStorage.setItem('finp_mode', 'live');
    } catch { /* noop */ }
    return true;
  }, { mappa: MAPPA, dati: backup });
  console.log('Injection IDB:', ok);
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2500));
  const check = await page.evaluate(async () => {
    const n = await new Promise(res => {
      const r = indexedDB.open('finpcoach-kv', 1);
      r.onsuccess = () => {
        const d = r.result;
        const tx = d.transaction('kv', 'readonly');
        const g = tx.objectStore('kv').get('finp_atleti');
        g.onsuccess = () => { d.close(); res(g.result ? JSON.parse(g.result.v).length : -1); };
        g.onerror = () => { d.close(); res(-2); };
      };
      r.onerror = () => res(-3);
    });
    return { atleti: n };
  });
  console.log('Verifica:', JSON.stringify(check));
} finally {
  await browser.disconnect();
}
