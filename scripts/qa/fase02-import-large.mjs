#!/usr/bin/env node
/**
 * FASE 0.3 — Import su device di backup grandi (L1 24MB, L2 89MB).
 *
 * Flusso: server HTTP locale (scripts/qa/out) + `adb reverse` -> la pagina
 * fetch() il JSON come blob, crea un File reale e lo inietta nell'input
 * file della BackupModal. Il percorso e' quello vero: File.stream() a
 * blocchi, worker di validazione, conferma, importBackupValidato.
 *
 * Misura: tempo totale import, PSS di picco (dumpsys meminfo ogni ~1.5s),
 * feedback UI (fasi Lettura/Validazione mostrate), cold start <4s dopo.
 *
 * Uso: node scripts/qa/fase02-import-large.mjs stress-l1.json
 *      node scripts/qa/fase02-import-large.mjs stress-l2.json --attesi=300
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, statSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUTDIR = join(root, 'scripts', 'qa', 'out');
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const PORT = 8899;

const FILE = process.argv[2] || 'stress-l1.json';
const path = join(OUTDIR, FILE);
if (!existsSync(path)) { console.error('File non trovato: ' + path); process.exit(2); }
const ATTESI = parseInt((process.argv.find(a => a.startsWith('--attesi=')) ?? '').split('=')[1] || '300', 10);
const MB = (statSync(path).size / 1048576).toFixed(1);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const adb = (args) => execFileSync(ADB, args, { encoding: 'utf8' });

// ---------- server statico con CORS ----------
const MIME = { '.json': 'application/json', '.finpbackup': 'application/octet-stream' };
const server = createServer((req, res) => {
  const name = decodeURIComponent((req.url || '/').split('?')[0]);
  const fp = join(OUTDIR, name.replace(/^\/+/, ''));
  if (!fp.startsWith(OUTDIR) || !existsSync(fp) || !statSync(fp).isFile()) {
    res.writeHead(404); res.end('no'); return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[extname(fp)] || 'application/octet-stream',
    'Access-Control-Allow-Origin': '*',
    'Content-Length': statSync(fp).size,
  });
  createReadStream(fp).pipe(res);
});
await new Promise(r => server.listen(PORT, '127.0.0.1', r));

function pidApp() {
  try { return adb(['shell', 'pidof', PKG]).trim().split(/\s+/)[0] || null; } catch { return null; }
}
function ensureForward() {
  const pid = pidApp();
  if (!pid) throw new Error(`App ${PKG} non in esecuzione`);
  adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
}
function pidsApp() {
  // Processi dell'app: main + webview sandbox (nome contiene il package).
  try {
    const out = adb(['shell', 'ps -A']);
    const pids = [];
    for (const line of out.split('\n')) {
      if (!line.includes(PKG)) continue;
      const pid = line.trim().split(/\s+/)[1];
      if (/^\d+$/.test(pid)) pids.push(pid);
    }
    return [...new Set(pids)];
  } catch { return []; }
}
function pss() {
  // La WebView gira in un processo sandbox separato: sommiamo VmRSS di
  // tutti i processi dell'app (main + sandboxed) — proxy PSS.
  try {
    const pids = pidsApp();
    if (!pids.length) return null;
    let kb = 0, found = false;
    for (const p of pids) {
      try {
        const st = adb(['shell', `cat /proc/${p}/status 2>/dev/null`]);
        const m = st.match(/VmRSS:\s+(\d+)/);
        if (m) { kb += parseInt(m[1], 10); found = true; }
      } catch { /* processo morto */ }
    }
    return found ? kb : null;
  } catch { return null; }
}
async function conteggi(page) {
  return page.evaluate(async () => {
    try {
      const db = await new Promise((res, rej) => { const r = indexedDB.open('finpcoach-kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      const tx = db.transaction('kv', 'readonly');
      const get = (k) => new Promise(res => { const r = tx.objectStore('kv').get(k); r.onsuccess = () => res(r.result ? r.result.v : null); r.onerror = () => res(null); });
      const cnt = async (k) => { const v = await get(k); if (v == null) return 0; try { const j = JSON.parse(v); return Array.isArray(j) ? j.length : 0; } catch { return 0; } };
      const out = { atleti: await cnt('finp_atleti'), log: await cnt('finp_log_sedute'), tempi: await cnt('finp_tempi') };
      db.close();
      return out;
    } catch { return null; }
  }).catch(() => null);
}

const out = { file: FILE, mb: Number(MB), attesi: ATTESI };
const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
let memSampler = null;
try {
  const pages = await browser.pages();
  let page = null;
  for (const p of pages) {
    try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
  }
  page = page || pages[0];
  page.on('dialog', async (d) => { out['dialog_' + d.type()] = String(d.message()).slice(0, 60); await d.accept(); });
  page.on('pageerror', (e) => { (out.pageerror ||= []).push(String(e).slice(0, 200)); });

  adb(['reverse', `tcp:${PORT}`, `tcp:${PORT}`]);

  // Apri Backup e dati
  const okModal = await page.evaluate(() => {
    const b = document.querySelector('button[aria-label="Backup e dati"]');
    if (b) { b.click(); return true; } return false;
  });
  if (!okModal) throw new Error('Backup e dati non trovato');
  await sleep(1500);

  // Campionamento PSS durante tutto l'import
  const mem = [];
  memSampler = setInterval(() => { const v = pss(); if (v != null) mem.push(v); }, 1500);

  // Inject: fetch -> blob -> File -> input[type=file]
  const t0 = Date.now();
  const inj = await page.evaluate(async ({ url, name }) => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return 'fetch:' + resp.status;
      const blob = await resp.blob();
      const file = new File([blob], name, { type: 'application/json' });
      const dt = new DataTransfer();
      dt.items.add(file);
      const i = document.querySelector('input[type="file"]');
      if (!i) return 'noinput';
      i.files = dt.files;
      // React sente l'input file via 'input' (change da solo non basta).
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok:' + file.size;
    } catch (e) { return 'err:' + e.message; }
  }, { url: `http://localhost:${PORT}/${FILE}`, name: FILE });
  out.inject = inj;
  if (!String(inj).startsWith('ok:')) throw new Error('Inject fallito: ' + inj);

  // Attendi conferma "Importa e sovrascrivi" (lettura + validazione worker)
  const fasi = new Set();
  let confermato = false;
  const deadline = Date.now() + 10 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(400);
    const st = await page.evaluate(() => {
      const t = document.body.innerText;
      const fase = /Lettura file|Validazione dati|Decifratura/.exec(t)?.[0] || null;
      const pct = /Lettura file[^%]{0,80}?(\d+)%/.exec(t)?.[1] || null;
      const conferma = /Importa e sovrascrivi/.test(t);
      const err = /File troppo grande|non è stato importato|non leggibile|Spazio insufficiente|Errore nel worker/i.test(t);
      return { fase, pct, conferma, err };
    }).catch(() => null);
    if (st?.fase) fasi.add(st.fase + (st.pct ? ` ${st.pct}%` : ''));
    if (st?.conferma) { confermato = true; break; }
    if (st?.err) { out.errorePre = st.err; break; }
  }
  out.fasi = [...fasi];
  out.msLetturaValidazione = Date.now() - t0;
  out.confermato = confermato;
  if (!confermato) throw new Error('Conferma import non apparsa');

  // Clic conferma -> import sincrono in page + reload
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /Importa e sovrascrivi/.test(x.textContent || ''));
    b?.click();
  });

  // Attendi reload + dati
  let ok = false;
  for (let i = 0; i < 240; i++) {
    await sleep(1000);
    const c = await conteggi(page);
    if (c && c.atleti >= ATTESI) { out.conteggi = c; ok = true; break; }
    if (i % 15 === 14) out['conteggi_t' + i] = c;
  }
  out.msTotale = Date.now() - t0;
  out.importOk = ok;

  // Cold start: force-stop + rilancio, tempo fino a UI pronta.
  // La sessione CDP muore con il processo: chiudiamo e riconnettiamo.
  await browser.disconnect();
  adb(['shell', 'am', 'force-stop', PKG]);
  await sleep(800);
  const tc = Date.now();
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  let pronto = false;
  let b2 = null, pg2 = null;
  for (let i = 0; i < 240; i++) {
    await sleep(250);
    try {
      const pid = pidApp();
      if (!pid) continue;
      adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
      if (!b2) {
        b2 = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
      }
      const pages2 = await b2.pages();
      for (const p of pages2) {
        try {
          const okp = await p.evaluate(() => document.readyState === 'complete'
            && document.body && document.body.innerText.length > 50
            && !!document.querySelector('button'));
          if (okp) { pg2 = p; pronto = true; break; }
        } catch {}
      }
      if (pronto) break;
    } catch { /* riprova */ }
  }
  out.coldStartMs = Date.now() - tc;
  out.coldStartOk = out.coldStartMs < 4000;
  try { await b2?.disconnect(); } catch {}

  // PSS finale
  const fine = pss();
  mem.push(fine);
  out.pssPiccoMB = mem.length ? Math.round(Math.max(...mem.filter(Boolean)) / 1024 * 10) / 10 : null;
  out.pssFineMB = fine ? Math.round(fine / 1024 * 10) / 10 : null;
  out.risultato = ok ? 'IMPORT_FATTO' : 'FALLITO';
  console.log(JSON.stringify(out, null, 2));
  if (!ok) process.exitCode = 1;
} catch (e) {
  out.errore = String(e);
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = 1;
} finally {
  if (memSampler) clearInterval(memSampler);
  try { adb(['reverse', '--remove', `tcp:${PORT}`]); } catch {}
  server.close();
  try { await browser.disconnect(); } catch {}
}
