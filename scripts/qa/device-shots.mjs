#!/usr/bin/env node
/**
 * device-shots.mjs — Screenshot di TUTTE le schermate dell'app UFFICIALE
 * (com.mattia.nuotoparalimpico) sul dispositivo, via CDP sulla WebView
 * (adb forward) + `adb exec-out screencap` per le immagini.
 *
 * Per ogni scatto salva in docs/qa/schermate/:
 *   <nn>-<id>.jpg            (larghezza max 720px, JPG)
 * e accumula in INDICE.md: asserzioni geometriche (overflow, testo
 * troncato, parole spezzate, target <44px, tempi a capo) via ASSERT_JS
 * condiviso con render-check.mjs.
 *
 * Uso:
 *   node scripts/qa/device-shots.mjs [--solo id1,id2] [--da N] [--tema scuro|chiaro]
 *
 * Prerequisiti: app installata, `adb forward tcp:9222
 * localabstract:webview_devtools_remote_<pid>` (lo script lo imposta da
 * solo), app in primo piano.
 */
import puppeteer from 'puppeteer-core';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(root, 'docs', 'qa', 'schermate');
const INDICE = join(OUT, 'INDICE.md');
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) ?? '').split('=')[1]?.split(',').filter(Boolean) ?? null;
const DA = parseInt((process.argv.find(a => a.startsWith('--da=')) ?? '--da=0').split('=')[1], 10);
const NUM0 = parseInt((process.argv.find(a => a.startsWith('--num0=')) ?? '--num0=1').split('=')[1], 10);
const APPEND = process.argv.includes('--append');
const TEMA_FORZATO = (process.argv.find(a => a.startsWith('--tema=')) ?? '').split('=')[1] || null;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

// ------------------------------------------------------- adb helpers
function adb(args, opts = {}) {
  return execFileSync(ADB, args, { encoding: 'utf8', ...opts });
}
function pidApp() {
  const out = adb(['shell', 'pidof', PKG]).trim();
  return out ? out.split(/\s+/)[0] : null;
}
function ensureForward() {
  const pid = pidApp();
  if (!pid) throw new Error(`App ${PKG} non in esecuzione`);
  adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
}
function screencapJpg(file) {
  const png = file.replace(/\.jpg$/, '.png');
  const r = spawnSync(ADB, ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0 || !r.stdout?.length) throw new Error('screencap fallito');
  writeFileSync(png, r.stdout);
  // Converti PNG -> JPG 720px via PowerShell System.Drawing (niente dipendenze).
  const ps = [
    'Add-Type -AssemblyName System.Drawing',
    `$b=[System.Drawing.Bitmap]::FromFile('${png.replace(/\\/g, '\\\\')}')`,
    '$w=720;$h=[int]($b.Height*$w/$b.Width);if($h -gt 1280){$h=1280;$w=[int]($b.Width*$h/$b.Height)}',
    '$t=New-Object System.Drawing.Bitmap($w,$h)',
    '$g=[System.Drawing.Graphics]::FromImage($t);$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic',
    '$g.DrawImage($b,0,0,$w,$h)',
    `$enc=[System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{$_.MimeType -eq 'image/jpeg'}`,
    '$ep=New-Object System.Drawing.Imaging.EncoderParameters(1);$ep.Param[0]=New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality,70L)',
    `$t.Save('${file.replace(/\\/g, '\\\\')}',$enc,$ep)`,
    '$g.Dispose();$t.Dispose();$b.Dispose()',
  ].join(';');
  const c = spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8' });
  rmSync(png, { force: true });
  if (c.status !== 0 || !existsSync(file)) {
    // fallback: salva il PNG rinominato (mai perso lo scatto)
    writeFileSync(file.replace(/\.jpg$/, '.png'), r.stdout);
    return file.replace(/\.jpg$/, '.png');
  }
  return file;
}

// ------------------------------------------------- ASSERT_JS condiviso
const rcSrc = readFileSync(join(root, 'scripts', 'qa', 'render-check.mjs'), 'utf8');
const ASSERT_MATCH = rcSrc.match(/const ASSERT_JS = `([\s\S]*?)`;\r?\n/);
if (!ASSERT_MATCH) throw new Error('ASSERT_JS non trovato in render-check.mjs');
const ASSERT_JS = ASSERT_MATCH[1];

// ------------------------------------------------------------- helpers
async function evalJs(page, fn, ...args) {
  return page.evaluate(fn, ...args);
}
async function nav(page, tab) {
  await evalJs(page, t => window.dispatchEvent(new CustomEvent('finp:navigate', { detail: t })), tab);
  await sleep(800);
}
async function vascaVista(page, v) {
  await evalJs(page, x => window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: x })), v);
  await sleep(900);
}
async function altroSezione(page, label) {
  await evalJs(page, l => {
    const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').includes(l));
    b?.click();
  }, label);
  await sleep(900);
}
async function clickTesto(page, txt, opts = {}) {
  return evalJs(page, (t, o) => {
    const els = [...document.querySelectorAll('button, [role="button"], [role="tab"], a')];
    const el = els.find(x => {
      const tx = (x.textContent || '').trim();
      const al = x.getAttribute('aria-label') || '';
      return tx === t || tx.includes(t) || al === t || al.includes(t);
    });
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.click();
    return true;
  }, txt, opts);
}
async function setTema(page, tema) {
  await evalJs(page, t => {
    localStorage.setItem('finp_theme_mode', t === 'scuro' ? 'scuro' : 'chiaro');
    localStorage.setItem('finp_mode', 'live');
    localStorage.setItem('finp_onboarded', 'true');
  }, tema);
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(1800);
}
async function setZoom13(page, on) {
  await evalJs(page, z => {
    document.documentElement.style.zoom = z ? '1.3' : '';
  }, on);
  await sleep(300);
}
async function setRotate(page, landscape) {
  // Rotazione di sistema: 0 = auto, 1 = landscape, 0 con sensore = portrait forzato
  try {
    adb(['shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0']);
    adb(['shell', 'settings', 'put', 'system', 'user_rotation', landscape ? '1' : '0']);
  } catch { /* best effort */ }
  await sleep(1200);
}

// ------------------------------------------------------------- schermate
// Ogni voce: { id, desc, tema?, zoom?, landscape?, steps }
const S = [];
const T = (id, desc, steps, extra = {}) => S.push({ id, desc, steps, ...extra });

// --- Oggi ---
T('oggi', 'Oggi (tema scuro)', [p => nav(p, 'oggi')], { tema: 'scuro' });
T('oggi-chiaro', 'Oggi (tema chiaro)', [p => nav(p, 'oggi')], { tema: 'chiaro' });
T('oggi-attenzioni', 'Oggi — sezione Attenzioni', [
  p => nav(p, 'oggi'),
  async p => { await clickTesto(p, 'Attenzioni'); await sleep(600); },
], { tema: 'scuro' });
T('oggi-dettaglio-seduta', 'Oggi — Dettagli seduta', [
  p => nav(p, 'oggi'),
  async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button, [role="button"]')].find(x => /dettaglio|seduta|allenamento/i.test(x.textContent || '') || /dettaglio/i.test(x.getAttribute('aria-label') || ''));
      b?.click();
    });
    await sleep(800);
  },
], { tema: 'scuro' });

// --- Squadra ---
T('squadra', 'Squadra — lista (font 1.3, chiaro)', [p => nav(p, 'squadra')], { tema: 'chiaro', zoom: true });
T('squadra-filtri', 'Squadra — Filtri', [
  p => nav(p, 'squadra'),
  async p => { await clickTesto(p, 'Filtri'); await sleep(700); },
], { tema: 'chiaro', zoom: true });
T('squadra-menu', 'Squadra — menu ⋯', [
  p => nav(p, 'squadra'),
  async p => {
    await evalJs(p, () => {
      const b = document.querySelector('button[aria-label*="menu" i], button[aria-label*="altre" i], button[aria-label*="opzioni" i]');
      b?.click();
    });
    await sleep(600);
  },
], { tema: 'chiaro', zoom: true });
T('squadra-scheda-atleta', 'Squadra — scheda atleta (tutti i tab)', [
  p => nav(p, 'squadra'),
  async p => {
    await evalJs(p, () => {
      const row = document.querySelector('[role="button"], tr, li');
      row?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await sleep(900);
    // prova a scorrere i tab interni della scheda
    for (const t of ['Note', 'Tempi', 'Biomeccanica', 'Piano', 'Assenze']) {
      await clickTesto(p, t); await sleep(400);
    }
  },
], { tema: 'chiaro', zoom: true });
T('squadra-nuovo-atleta', 'Squadra — nuovo atleta', [
  p => nav(p, 'squadra'),
  async p => { await clickTesto(p, 'Nuovo'); await sleep(800); },
], { tema: 'chiaro', zoom: true });

// --- Piano (tab Altro > Pianificazione) ---
T('piano', 'Piano — parametri (font 1.3, chiaro)', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
], { tema: 'chiaro', zoom: true });
T('piano-programmazione', 'Piano — programmazione', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => { await clickTesto(p, 'Programmazione'); await sleep(800); },
], { tema: 'chiaro', zoom: true });
T('piano-timeline', 'Piano — timeline stagione', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => { await clickTesto(p, 'Timeline'); await sleep(800); },
], { tema: 'chiaro', zoom: true });
T('piano-volume', 'Piano — volume', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => { await clickTesto(p, 'Volume'); await sleep(800); },
], { tema: 'chiaro', zoom: true });
T('piano-gare', 'Piano — Gare/iscrizioni', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => { await clickTesto(p, 'Gare'); await sleep(800); },
], { tema: 'chiaro', zoom: true });
T('piano-menu-stagione', 'Piano — menu stagione', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /stagione|menu|altre/i.test(x.getAttribute('aria-label') || x.textContent || ''));
      b?.click();
    });
    await sleep(700);
  },
], { tema: 'chiaro', zoom: true });
T('piano-calendario', 'Calendario (da Piano)', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione'),
  async p => { await clickTesto(p, 'Calendario'); await sleep(900); },
], { tema: 'chiaro', zoom: true });

// --- Vasca: Regia ---
T('regia', 'Vasca — Regia 6x8 (chiaro, landscape)', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'regia'),
], { tema: 'chiaro', landscape: true });
T('regia-menu-corsia', 'Regia — menu corsia', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'regia'),
  async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /Corsia 1$|^C1\b/.test((x.getAttribute('aria-label') || '') + ' ' + (x.textContent || '')));
      b?.click();
    });
    await sleep(800);
  },
], { tema: 'chiaro', landscape: true });
T('regia-sheet-atleta', 'Regia — sheet atleta', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'regia'),
  async p => {
    await evalJs(p, () => {
      const chip = document.querySelector('.chip-name, [class*="atleta"]');
      chip?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await sleep(900);
  },
], { tema: 'chiaro', landscape: true });
T('regia-non-assegnati', 'Regia — tray non assegnati', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'regia'),
  async p => {
    await evalJs(p, () => {
      window.scrollTo(0, document.body.scrollHeight);
      const el = [...document.querySelectorAll('*')].find(x => /non assegnat/i.test(x.textContent || '') && x.children.length < 4);
      el?.scrollIntoView({ block: 'center' });
    });
    await sleep(500);
  },
], { tema: 'chiaro', landscape: true });

// --- Vasca: Cronometro ---
T('cronometro-pronto', 'Cronometro — pronto (chiaro)', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
], { tema: 'chiaro', landscape: true });
T('cronometro-popup-serie', 'Cronometro — popup Serie', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
  async p => { await clickTesto(p, 'Serie di ripetizioni'); await sleep(800); },
], { tema: 'chiaro', landscape: true });
T('cronometro-popup-ripartenza', 'Cronometro — popup ripartenza', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
  async p => { await clickTesto(p, 'Ripartenza generale'); await sleep(800); },
], { tema: 'chiaro', landscape: true });
T('cronometro-live', 'Cronometro — live', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
], { tema: 'scuro', landscape: true });
T('cronometro-stop', 'Cronometro — dopo STOP (toast)', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
  async p => {
    // Se la sessione e' in corso, STOP immediato via pointer events reali
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /STOP/.test(x.textContent || ''));
      if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }
    });
    await sleep(900);
  },
], { tema: 'scuro', landscape: true });
T('cronometro-risultati', 'Cronometro — Risultati serie', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
  async p => { await clickTesto(p, 'Risultati'); await sleep(900); },
], { tema: 'chiaro', landscape: true });
T('cronometro-storico', 'Cronometro — storico serie', [
  p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'),
  async p => { await clickTesto(p, 'Storico'); await sleep(900); },
], { tema: 'scuro', landscape: true });

// --- Dati & Backup (Altro > Dati) ---
const ALTRI_DATI = [
  ['schede', 'Schede Vasca'],
  ['tempi', 'Tempi & Ripartenze'],
  ['registro', 'Registro & Carico'],
  ['biomeccanica', 'Biomeccanica & WPS'],
];
for (const [key, label] of ALTRI_DATI) {
  T(`dati-${key}`, `Dati — ${label} (scuro)`, [
    p => nav(p, 'altro'), p => altroSezione(p, 'Dati'),
    async p => { await clickTesto(p, label); await sleep(1000); },
  ], { tema: 'scuro' });
}
T('dati-backup', 'Dati & Backup — pannello backup', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Dati'),
  async p => { await clickTesto(p, 'Backup'); await sleep(900); },
], { tema: 'scuro' });

// --- Fonti (Altro > Fonti) ---
const ALTRI_FONTI = [
  ['record', 'Record & Minimi'],
  ['regolamenti', 'Regolamenti'],
  ['calendario', 'Calendario Gare'],
];
for (const [key, label] of ALTRI_FONTI) {
  T(`fonti-${key}`, `Fonti — ${label} (scuro)`, [
    p => nav(p, 'altro'), p => altroSezione(p, 'Fonti'),
    async p => { await clickTesto(p, label); await sleep(1000); },
  ], { tema: 'scuro' });
}
T('fonti-regolamenti-ricerca', 'Fonti — regolamenti con ricerca', [
  p => nav(p, 'altro'), p => altroSezione(p, 'Fonti'),
  async p => { await clickTesto(p, 'Regolamenti'); await sleep(900); },
  async p => {
    await evalJs(p, () => {
      const inp = document.querySelector('input[type="search"], input[placeholder*="cerca" i], input[aria-label*="cerca" i]');
      inp?.focus();
    });
    await sleep(400);
  },
], { tema: 'scuro' });

// ------------------------------------------------------------- main
async function main() {
  ensureForward();
  const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
  const pages = await browser.pages();
  const page = pages.find(p => /localhost|127\.0\.0\.1|file:/.test(p.url()) || pages.indexOf(p) === 0) ?? pages[0];
  if (!page) throw new Error('Nessuna pagina CDP');

  const indice = [`# INDICE screenshot device — ${new Date().toISOString()}`, ''];
  const risultati = [];
  let n = 0;

  for (const [i, st] of S.entries()) {
    if (i < DA) continue;
    if (SOLO && !SOLO.includes(st.id)) continue;
    n++;
    const file = join(OUT, `${String(n + NUM0 - 1).padStart(2, '0')}-${st.id}.jpg`);
    try {
      if (st.tema) await setTema(page, TEMA_FORZATO ?? st.tema);
      if (st.zoom) await setZoom13(page, true); else await setZoom13(page, false);
      if (st.landscape) await setRotate(page, true);
      for (const step of st.steps) await step(page);
      await sleep(500);
      const viol = await evalJs(page, ASSERT_JS);
      const nv = viol.a.length + viol.b.length + viol.c.length + (viol.d?.length ?? 0);
      const reale = screencapJpg(file);
      risultati.push({ file: reale, id: st.id, desc: st.desc, viol, nv });
      console.log(`${st.id}: ${nv} violazioni -> ${reale}`);
      indice.push(`| ${st.id} | ${st.desc} | a=${viol.a.length} b=${viol.b.length} c=${viol.c.length} d=${viol.d?.length ?? 0} warn=${viol.warnings.length} |`);
      if (nv > 0) {
        indice.push('```json');
        indice.push(JSON.stringify({ a: viol.a.slice(0, 4), b: viol.b.slice(0, 4), c: viol.c.slice(0, 6), d: (viol.d ?? []).slice(0, 6) }, null, 1));
        indice.push('```');
      }
    } catch (e) {
      console.log(`${st.id}: ERRORE ${e.message}`);
      risultati.push({ file: '(errore)', id: st.id, desc: st.desc, errore: e.message });
      indice.push(`| ${st.id} | ${st.desc} | ERRORE: ${e.message} |`);
    }
    // ripristina zoom/orientamento per la schermata successiva
    await setZoom13(page, false);
    if (st.landscape) await setRotate(page, false);
  }

  const nuove = ['| Shot | Descrizione | Esito |', '|---|---|---|', ...indice.slice(2)];
  if (APPEND && existsSync(INDICE)) {
    const prev = readFileSync(INDICE, 'utf8').split('\n');
    // Rimuove eventuale riga di coda vuota e accoda le nuove righe.
    while (prev.length && prev[prev.length - 1].trim() === '') prev.pop();
    writeFileSync(INDICE, [...prev, '', ...nuove.slice(2), ''].join('\n'));
  } else {
    writeFileSync(INDICE, ['# INDICE screenshot', '', ...nuove, ''].join('\n'));
  }
  await browser.disconnect();
  const bad = risultati.filter(r => r.nv > 0 || r.errore);
  console.log(`\nFatto: ${risultati.length} scatti, ${bad.length} con violazioni/errori. INDICE.md scritto.`);
}

main().catch(e => { console.error(e); process.exit(2); });
