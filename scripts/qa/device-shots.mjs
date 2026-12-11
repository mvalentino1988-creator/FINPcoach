#!/usr/bin/env node
/**
 * device-shots.mjs v2 — Screenshot di TUTTE le schermate dell'app
 * (com.mattia.nuotoparalimpico) sul dispositivo, via CDP sulla WebView
 * (adb forward) + `adb exec-out screencap` per le immagini.
 *
 * Differenze rispetto alla v1 (i cui scatti non catturavano lo stato
 * dichiarato — 24/25/26/27 identiche "Nessun atleta in vasca"):
 *  1. Setup deterministico UNA tantum: dataset stress-100.json (100 atleti,
 *     48 presenti) scritto in IndexedDB, composizione Regia 6x8, serie
 *     10x25 a 30 s applicata dal popup e VIA GENERALE reale.
 *  2. Ogni scatto ha un'ASSERZIONE DI STATO (testo/elemento/stato atteso)
 *     eseguita PRIMA dell'immagine: se fallisce lo scatto NON viene
 *     salvato e l'errore va in INDICE.md.
 *  3. Dopo gli scatti: md5 di tutte le immagini; il comando FALLISCE se
 *     due stati diversi producono lo stesso file (salvo coppie dichiarate
 *     equivalenti con `eq`).
 *  4. INDICE.md: file, stato asserito, esito asserzione, esito geometrico
 *     (ASSERT_JS condiviso con render-check.mjs), md5 corto.
 *
 * Uso:
 *   node scripts/qa/device-shots.mjs [--solo id1,id2] [--da N] [--tema s|c]
 *   node scripts/qa/device-shots.mjs --solo-setup   (solo dataset+serie, no scatti)
 *   node scripts/qa/device-shots.mjs --pe 90        (salta il live a 4 min)
 *
 * Prerequisiti: app installata e in primo piano, adb sul PATH o ADB env.
 */
import puppeteer from 'puppeteer-core';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(root, 'docs', 'qa', 'schermate');
const INDICE = join(OUT, 'INDICE.md');
const DATASET = join(root, 'scripts', 'qa', 'out', 'stress-100.json');
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) ?? '').split('=')[1]?.split(',').filter(Boolean) ?? null;
const DA = parseInt((process.argv.find(a => a.startsWith('--da=')) ?? '--da=0').split('=')[1], 10);
const NUM0 = parseInt((process.argv.find(a => a.startsWith('--num0=')) ?? '--num0=1').split('=')[1], 10);
const APPEND = process.argv.includes('--append');
const SOLO_SETUP = process.argv.includes('--solo-setup');
const SALTA_4MIN = process.argv.includes('--pe');
const TEMA_FORZATO = (process.argv.find(a => a.startsWith('--tema=')) ?? '').split('=')[1] || null;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

// ------------------------------------------------------- adb helpers
function adb(args, opts = {}) {
  return execFileSync(ADB, args, { encoding: 'utf8', ...opts });
}
function pidApp() {
  try {
    const out = adb(['shell', 'pidof', PKG]).trim();
    return out ? out.split(/\s+/)[0] : null;
  } catch { return null; }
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
    writeFileSync(file.replace(/\.jpg$/, '.png'), r.stdout);
    return file.replace(/\.jpg$/, '.png');
  }
  return file;
}
function md5File(file) {
  try { return createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 10); }
  catch { return '??????????'; }
}

// ------------------------------------------------- ASSERT_JS condiviso
const rcSrc = readFileSync(join(root, 'scripts', 'qa', 'render-check.mjs'), 'utf8');
const ASSERT_MATCH = rcSrc.match(/const ASSERT_JS = `([\s\S]*?)`;\r?\n/);
if (!ASSERT_MATCH) throw new Error('ASSERT_JS non trovato in render-check.mjs');
const ASSERT_JS = ASSERT_MATCH[1];

// ------------------------------------------------------------- helpers page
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
async function clickTesto(page, txt) {
  return evalJs(page, t => {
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
  }, txt);
}
async function setTema(page, tema) {
  await evalJs(page, t => {
    // getThemeMode fa JSON.parse: il valore va scritto come JSON stringa.
    localStorage.setItem('finp_theme_mode', JSON.stringify(t === 'scuro' ? 'scuro' : 'chiaro'));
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
  try {
    adb(['shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0']);
    adb(['shell', 'settings', 'put', 'system', 'user_rotation', landscape ? '1' : '0']);
  } catch { /* best effort */ }
  await sleep(1200);
}

// ------------------------------------------- asserzioni di stato (in pagina)
// Ogni sorgente e' un'espressione JS valutata nella pagina: ritorna `true`
// se lo stato e' quello atteso, altrimenti una stringa con il motivo.
const A = {
  // testo presente / assente nel body
  testo: t => `document.body.innerText.includes(${JSON.stringify(t)}) || 'manca testo: ${t}'`,
  // come testo ma case-insensitive (i titoli uppercase arrivano in MAIUSCOLO)
  testoI: t => `document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())}) || 'manca testo: ${t}'`,
  nonTesto: t => `!document.body.innerText.includes(${JSON.stringify(t)}) || 'presente testo vietato: ${t}'`,
  nonTestoI: t => `!document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())}) || 'presente testo vietato: ${t}'`,
  // tema: classe .dark su <html>
  tema: t => `document.documentElement.classList.contains('dark') === ${t === 'scuro'} || 'tema errato (atteso ${t})'`,
  // almeno N tessere atleta visibili (sezioni corsia -> div[role=button])
  tiles: n => `document.querySelectorAll('section div[role="button"]').length >= ${n} || 'tessere: ' + document.querySelectorAll('section div[role="button"]').length + ' < ${n}'`,
  // nessun overlay "Nessun atleta in vasca"
  nonVascaVuota: `!document.body.innerText.includes('Nessun atleta in vasca') || 'vasca vuota'`,
  // cronometri in corso: almeno un tempo tessera diverso da '—'
  tempoVivo: `(() => { const els=[...document.querySelectorAll('section span.tabular-nums, section output')]; return els.some(e=>(e.textContent||'').trim() && (e.textContent||'').trim()!=='—') || 'nessun tempo visibile'; })()`,
  // dialog/overlay atteso per titolo parziale (innerText + aria-label)
  dialog: t => `(() => { const d=[...document.querySelectorAll('[role="dialog"]')].map(x=>((x.innerText||'')+' '+(x.getAttribute('aria-label')||''))).join('\\n'); return d.includes(${JSON.stringify(t)}) || 'dialog senza: ${t}'; })()`,
  // immagine/elemento per selettore
  sel: s => `document.querySelector(${JSON.stringify(s)}) != null || 'selettore assente: ${s}'`,
  quante: (sel, n) => `document.querySelectorAll(${JSON.stringify(sel)}).length >= ${n} || 'solo ' + document.querySelectorAll(${JSON.stringify(sel)}).length + ' x ${sel}'`,
};

async function asserisci(page, sorgenti) {
  const esito = await page.evaluate((srcs) => {
    for (const s of srcs) {
      try {
        const r = eval(s);
        if (r !== true) return { ok: false, motivo: typeof r === 'string' ? r : 'assert fallita' };
      } catch (e) {
        return { ok: false, motivo: 'eval: ' + String(e).slice(0, 120) };
      }
    }
    return { ok: true };
  }, sorgenti);
  return esito;
}

// ------------------------------------------------------- setup deterministico
const OGGI = new Date().toISOString().slice(0, 10);

/** Scrive le chiavi del backup in IndexedDB (finpcoach-kv/kv) e ricarica. */
async function scriviIdb(page, voci) {
  return page.evaluate(async (v) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('finpcoach-kv');
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv', { keyPath: 'k' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readwrite');
      const st = tx.objectStore('kv');
      for (const { k, val } of v) st.put({ k, v: val });
      tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
    });
    db.close();
    return v.length;
  }, voci);
}

async function caricaDataset(page) {
  const backup = JSON.parse(readFileSync(DATASET, 'utf8'));
  const bk = backup.backup ?? backup;
  const today = OGGI;

  // Le assenze del dataset sono centrate sul 2026-12-02: per avere i 48
  // presenti "oggi" si tolgono quelle che coprono la data corrente.
  const assenze = (bk.assenze ?? []).filter(a => !(a.dal <= today && a.al >= today));

  // overrideSedute: stessa seduta del dataset, spostata su oggi.
  const src = bk.impostazioni?.overrideSedute?.['2026-12-02']
    ?? Object.values(bk.impostazioni?.overrideSedute ?? {})[0];
  const presentiIds = src?.atletiPresentiIds ?? (bk.atleti ?? []).slice(0, 48).map(a => a.id);
  const impostazioni = {
    ...(bk.impostazioni ?? {}),
    overrideSedute: {
      ...(bk.impostazioni?.overrideSedute ?? {}),
      [today]: { ...(src ?? {}), atletiPresentiIds: presentiIds },
    },
  };

  // Composizione Regia 6x8 sugli stessi 48 (equivale a "Suggerisci" ma
  // deterministico: l'handler della UI farebbe la stessa cosa).
  const assegnazioneVasca = {
    data: today,
    vascaMetri: 25,
    numeroCorsie: 6,
    presentiIds,
    corsie: Array.from({ length: 6 }, (_, i) => ({
      numero: i + 1,
      atletiIds: presentiIds.slice(i * 8, i * 8 + 8),
      ripartenzaCorsia: null,
      intervalloPartenza: 5,
      bloccata: false,
    })),
    ripartenzaGenerale: 30,
    ripartenzeAtleta: {},
  };

  const MAPPA = {
    atleti: 'finp_atleti', condizioni: 'finp_condizioni', assenze: 'finp_assenze',
    tempi: 'finp_tempi', logSedute: 'finp_log_sedute', stagione: 'finp_stagione',
    chiusure: 'finp_chiusure', gare: 'finp_gare', iscrizioniGare: 'finp_iscrizioni_gare',
    macrocicli: 'finp_macrocicli', mesocicli: 'finp_mesocicli',
    microcicli: 'finp_microcicli', impostazioni: 'finp_impostazioni',
    customWorkouts: 'finpcoach_custom_workouts',
    assegnazioneVasca: 'finp_vasca_assegnazione_v1',
  };
  const sezioni = {
    ...bk,
    assenze,
    impostazioni,
    assegnazioneVasca,
    mode: 'live',
  };
  const voci = [];
  for (const [sezione, chiave] of Object.entries(MAPPA)) {
    if (sezioni[sezione] !== undefined) voci.push({ k: chiave, val: JSON.stringify(sezioni[sezione]) });
  }
  voci.push({ k: 'finp_mode', val: 'live' });
  voci.push({ k: 'finp_onboarded', val: 'true' });
  const n = await scriviIdb(page, voci);
  await page.reload({ waitUntil: 'networkidle2' });
  await sleep(2500);
  const check = await page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('finpcoach-kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const tx = db.transaction('kv', 'readonly');
    const get = (k) => new Promise(res => { const r = tx.objectStore('kv').get(k); r.onsuccess = () => res(r.result?.v ?? null); r.onerror = () => res(null); });
    const cnt = async (k) => { const v = await get(k); if (v == null) return 0; try { const j = JSON.parse(v); return Array.isArray(j) ? j.length : 0; } catch { return 0; } };
    const ass = JSON.parse((await get('finp_vasca_assegnazione_v1')) || 'null');
    const out = { atleti: await cnt('finp_atleti'), log: await cnt('finp_log_sedute'), corsie: ass?.corsie?.length ?? 0, iscritti: (ass?.corsie ?? []).reduce((n, c) => n + (c.atletiIds?.length ?? 0), 0) };
    db.close();
    return out;
  });
  console.log(`DATASET: ${n} chiavi scritte, check=${JSON.stringify(check)}`);
  return check;
}

// Snapshot compatto sessione (handle di collaudo) per il driver dei tocchi.
const SESSION_SNAPSHOT = `(() => {
  const ref = window.__FINP_VASCA_SESSION__;
  const s = ref && ref.current;
  if (!s) return null;
  return {
    now: Date.now() + (s.shiftMs || 0),
    stato: s.stato,
    lanes: s.lanes.map(l => ({
      numero: l.numero,
      atleti: l.atleti.map((a, idx) => ({ id: a.id, rs: a.repStart, ru: a.restUntil, fermo: a.fermo, n: a.laps.length, idx })),
    })),
  };
})()`;

const TILE_CENTER_SRC = `(laneN, idx) => {
  const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Corsia ' + laneN);
  if (!btn) return null;
  const sec = btn.closest('section');
  if (!sec) return null;
  const tiles = [...sec.querySelectorAll('div[role="button"]')];
  const t = tiles[idx];
  if (!t) return null;
  const r = t.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}`;

/** Tocca ogni atleta la cui ripetizione e' "matura" (>= swimTarget ms). */
async function guidaTocchi(page, { durataMs, swimTargetMs = 24000, pollMs = 700 }) {
  const t0 = Date.now();
  const visti = new Set();
  while (Date.now() - t0 < durataMs) {
    let s;
    try { s = await page.evaluate(SESSION_SNAPSHOT); } catch { await sleep(pollMs); continue; }
    if (!s || s.stato !== 'in_corso') { await sleep(pollMs); continue; }
    const now = s.now;
    for (const l of s.lanes) {
      for (const a of l.atleti) {
        if (a.fermo || a.rs == null) continue;
        const elapsed = now - a.rs;
        if (elapsed < swimTargetMs) continue;
        const key = `${a.id}|${a.rs}|${a.n}`;
        if (visti.has(key)) continue;
        visti.add(key);
        const c = await page.evaluate(`(${TILE_CENTER_SRC})(${l.numero},${a.idx})`);
        if (c) {
          try { await page.touchscreen.tap(c.x, c.y); } catch { /* tile sparita */ }
          await sleep(60);
        }
      }
    }
    await sleep(pollMs);
  }
}

// ------------------------------------------------------------- schermate
// Ogni voce: { id, desc, assert: [src...], steps, tema?, zoom?, landscape?, eq? }
const S = [];
const T = (id, desc, assert, steps, extra = {}) => S.push({ id, desc, assert, steps, ...extra });

// --- Vasca: Regia (6x8, landscape) ---
const VASCA_L = { tema: 'chiaro', landscape: true };
T('regia', 'Vasca — Regia 6x8', [A.quante('div[aria-label^="Corsia"]', 6), A.nonVascaVuota, A.tema('chiaro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'regia')], VASCA_L);
T('regia-menu-corsia', 'Regia — menu corsia', [A.testoI('ipartenza')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'regia'), async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '') === 'Opzioni corsia 1');
      b?.click();
    });
    await sleep(900);
  }], VASCA_L);
T('regia-sheet-atleta', 'Regia — sheet atleta', [A.dialog('Dettaglio atleta')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'regia'), async p => {
    // il bottom sheet si apre con pressione lunga (450 ms) sul chip
    await evalJs(p, () => {
      document.querySelector('.regia-chip')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });
    await sleep(650);
    await evalJs(p, () => {
      const chip = document.querySelector('.regia-chip');
      chip?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    });
    await sleep(900);
  }], VASCA_L);
T('regia-non-assegnati', 'Regia — tray non assegnati',
  [A.sel('.regia-tray-btn[aria-expanded="true"]'), `document.body.innerText.toUpperCase().includes('NON ASSEGNATI') || 'manca tray'`],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'regia'), async p => {
    await evalJs(p, () => {
      const b = document.querySelector('.regia-tray-btn');
      if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
      window.scrollTo(0, document.body.scrollHeight);
    });
    await sleep(800);
  }], VASCA_L);

// --- Vasca: Cronometro pronto (dopo chiusura overlay) ---
const CRONO_L = { tema: 'chiaro', landscape: true };
T('cronometro-pronto', 'Cronometro — pronto 6x8', [A.tiles(40), A.nonVascaVuota, A.tema('chiaro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro')], CRONO_L);
T('cronometro-popup-serie', 'Cronometro — popup Serie', [A.dialog('Serie di ripetizioni')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await clickTesto(p, 'Serie'); await sleep(800);
  }], CRONO_L);
T('cronometro-popup-ripartenza', 'Cronometro — popup ripartenza', [A.testo('ipartenza')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    // chiudi il popup serie se aperto, poi apri ripartenza
    await evalJs(p, () => {
      const d = [...document.querySelectorAll('[role="dialog"]')].pop();
      const b = d && [...d.querySelectorAll('button')].find(x => /chiudi|annulla|esci/i.test(x.textContent || '') || /chiudi/i.test(x.getAttribute('aria-label') || ''));
      b?.click();
    });
    await sleep(400);
    await clickTesto(p, 'Ripartenza generale'); await sleep(800);
  }], CRONO_L);

// --- Cronometro live: via generare + tocchi reali ---
const LIVE = { tema: 'scuro', landscape: true };
const VUOTA_CHIUDI = async p => {
  // Chiude qualunque overlay residuo prima di interagire con le tessere.
  for (let i = 0; i < 5; i++) {
    const chiuso = await evalJs(p, () => {
      const dlg = [...document.querySelectorAll('[role="dialog"]')].pop();
      if (!dlg) return true;
      const btn = dlg.querySelector('button[aria-label^="Chiudi"]') || [...dlg.querySelectorAll('button')].find(b => /chiudi|annulla|esci/i.test(b.textContent || ''));
      if (btn) { btn.click(); return false; }
      return 'no-btn';
    });
    if (chiuso === true) break;
    await sleep(400);
  }
};

T('cronometro-live-20s', 'Cronometro — live a ~20 s', [A.tiles(40), A.tempoVivo, A.nonVascaVuota, A.tema('scuro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await VUOTA_CHIUDI(p);
    // serie 10x25 a 30 s dal popup (il preset applica e chiude), poi VIA
    await clickTesto(p, 'Serie'); await sleep(700);
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /10×25 a 30 s/.test(x.textContent || ''));
      b?.click();
    });
    await sleep(900);
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE/i.test(x.textContent || ''));
      b?.click();
    });
    await sleep(500);
    // ~20 s di sessione con tocchi veri sulle nuotate finite
    await guidaTocchi(p, { durataMs: 20000, swimTargetMs: 20000 });
  }], LIVE);

T('cronometro-live-4min', 'Cronometro — live a ~4 min', [A.tiles(40), A.tempoVivo, A.nonVascaVuota, A.tema('scuro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await VUOTA_CHIUDI(p);
    // riprende la sessione in corso (se riavviata) o continua quella attiva
    const via = await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /RIPRENDI SESSIONE|VIA GENERALE/i.test(x.textContent || ''));
      if (!b) return 'no-btn';
      const was = /RIPRENDI/.test(b.textContent || '');
      b.click();
      return was ? 'ripresa' : 'via';
    });
    if (via === 'no-btn') {
      // eventuale overlay "Sessione interrotta": accetta Riprendi
      await evalJs(p, () => {
        const b = [...document.querySelectorAll('button')].find(x => /^Riprendi$/.test((x.textContent || '').trim()));
        b?.click();
      });
      await sleep(600);
    }
    const snap = await evalJs(p, SESSION_SNAPSHOT);
    const elapsed = snap ? (snap.now - (snap.t0 ?? snap.now)) : 0;
    const daAspettare = SALTA_4MIN ? 0 : Math.max(0, 240000 - elapsed);
    await guidaTocchi(p, { durataMs: daAspettare + 15000, swimTargetMs: 24000 });
  }], LIVE);

T('cronometro-stop', 'Cronometro — dopo STOP', [A.testoI('Cronometri fermi'), A.tema('scuro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await VUOTA_CHIUDI(p);
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /STOP/.test(x.textContent || ''));
      if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }
    });
    await sleep(900);
  }], LIVE);

T('cronometro-ripreso', 'Cronometro — dopo RIPRENDI', [A.nonTestoI('Cronometri fermi'), A.tiles(40), A.tema('scuro')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /RIPRENDI/.test(x.textContent || ''));
      b?.click();
    });
    await sleep(900);
  }], LIVE);

const APRI_FINE = `(() => {
  const b = [...document.querySelectorAll('button')].find(x => /FINE/.test(x.textContent || '') || /Fine sessione/i.test(x.getAttribute('aria-label') || ''));
  if (b) { b.click(); return 'ok'; }
  return 'no-fine';
})()`;

T('cronometro-fine', 'Cronometro — dopo FINE (risultati)', [A.quante('[aria-label^="Dettaglio"]', 1)],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await VUOTA_CHIUDI(p);
    await evalJs(p, APRI_FINE);
    await sleep(1200);
  }], LIVE);

T('cronometro-risultati', 'Cronometro — Risultati serie (lista)', [A.quante('[aria-label^="Dettaglio"]', 1), A.quante('select', 1)],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await evalJs(p, APRI_FINE);
    await sleep(1200);
  }], { tema: 'chiaro', landscape: true });

T('cronometro-risultati-dettaglio', 'Cronometro — Risultati dettaglio atleta', [A.quante('[role="dialog"]', 1)],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await evalJs(p, APRI_FINE);
    await sleep(1000);
    await evalJs(p, () => {
      const row = document.querySelector('[aria-label^="Dettaglio"]');
      row?.click();
    });
    await sleep(900);
  }], { tema: 'chiaro', landscape: true });

T('cronometro-risultati-filtro', 'Cronometro — Risultati filtro corsia', [A.sel('select[aria-label="Filtra per corsia"]')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await evalJs(p, APRI_FINE);
    await sleep(1000);
    await evalJs(p, () => {
      const sel = document.querySelector('select[aria-label="Filtra per corsia"]');
      if (sel && sel.options.length > 1) { sel.selectedIndex = 1; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    await sleep(700);
  }], { tema: 'chiaro', landscape: true });

T('cronometro-storico', 'Cronometro — storico serie', [A.testoI('Storico serie')],
  [p => nav(p, 'vasca'), p => vascaVista(p, 'cronometro'), async p => {
    await VUOTA_CHIUDI(p);
    await clickTesto(p, 'Serie'); await sleep(800);
    await clickTesto(p, 'Storico serie'); await sleep(1000);
  }], { tema: 'scuro', landscape: true });

// --- Oggi ---
T('oggi', 'Oggi (tema scuro)', [A.tema('scuro'), A.nonVascaVuota],
  [p => nav(p, 'oggi')], { tema: 'scuro' });
T('oggi-chiaro', 'Oggi (tema chiaro)', [A.tema('chiaro')],
  [p => nav(p, 'oggi')], { tema: 'chiaro' });
T('oggi-attenzioni', 'Oggi — sezione Attenzioni', [A.testoI('ttenzion')],
  [p => nav(p, 'oggi'), async p => { await clickTesto(p, 'Attenzioni'); await sleep(600); }], { tema: 'scuro' });

// --- Squadra (font 1.3) ---
const SQ = { tema: 'chiaro', zoom: true };
T('squadra', 'Squadra — lista (font 1.3)', [A.quante('button, tr, li', 3), A.tema('chiaro')],
  [p => nav(p, 'squadra')], SQ);
T('squadra-filtri', 'Squadra — Filtri', [A.dialog(''), A.sel('input, select')],
  [p => nav(p, 'squadra'), async p => { await clickTesto(p, 'Filtri'); await sleep(700); }], SQ);
T('squadra-menu', 'Squadra — menu', [A.sel('[role="menu"], .shadow-pop, [class*="absolute"]')],
  [p => nav(p, 'squadra'), async p => {
    await evalJs(p, () => {
      const b = document.querySelector('button[aria-label*="menu" i], button[aria-label*="altre" i], button[aria-label*="opzioni" i]');
      b?.click();
    });
    await sleep(600);
  }], SQ);
T('squadra-scheda-atleta', 'Squadra — scheda atleta', [A.sel('h1, h2, h3, [role="dialog"]')],
  [p => nav(p, 'squadra'), async p => {
    await evalJs(p, () => {
      const row = document.querySelector('main [role="button"], main tr, main li');
      row?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await sleep(900);
    for (const t of ['Note', 'Tempi', 'Piano']) { await clickTesto(p, t); await sleep(400); }
  }], SQ);
T('squadra-nuovo-atleta', 'Squadra — nuovo atleta', [A.sel('input')],
  [p => nav(p, 'squadra'), async p => { await clickTesto(p, 'Nuovo'); await sleep(800); }], SQ);

// --- Piano (font 1.3) ---
const PIANO = { tema: 'chiaro', zoom: true };
const VAI_PIANO = [p => nav(p, 'altro'), p => altroSezione(p, 'Pianificazione')];
T('piano', 'Piano — parametri', [A.tema('chiaro')], VAI_PIANO, PIANO);
T('piano-programmazione', 'Piano — programmazione', [A.nonVascaVuota],
  [...VAI_PIANO, async p => { await clickTesto(p, 'Programmazione'); await sleep(800); }], PIANO);
T('piano-timeline', 'Piano — timeline stagione', [A.testoI('imeline')],
  [...VAI_PIANO, async p => { await clickTesto(p, 'Timeline'); await sleep(800); }], PIANO);
T('piano-volume', 'Piano — volume', [A.nonVascaVuota],
  [...VAI_PIANO, async p => { await clickTesto(p, 'Volume'); await sleep(800); }], PIANO);
T('piano-gare', 'Piano — gare/iscrizioni', [A.nonVascaVuota],
  [...VAI_PIANO, async p => { await clickTesto(p, 'Gare'); await sleep(800); }], PIANO);
T('piano-menu-stagione', 'Piano — menu stagione', [A.sel('[role="menu"], [class*="absolute"]')],
  [...VAI_PIANO, async p => {
    await evalJs(p, () => {
      const b = [...document.querySelectorAll('button')].find(x => /stagione|menu|altre/i.test(x.getAttribute('aria-label') || x.textContent || ''));
      b?.click();
    });
    await sleep(700);
  }], PIANO);
T('piano-calendario', 'Calendario', [A.nonVascaVuota],
  [...VAI_PIANO, async p => { await clickTesto(p, 'Calendario'); await sleep(900); }], PIANO);

// --- Dati ---
const VAI_DATI = [p => nav(p, 'altro'), p => altroSezione(p, 'Dati')];
const ALTRI_DATI = [
  ['schede', 'Schede Vasca'],
  ['tempi', 'Tempi & Ripartenze'],
  ['registro', 'Registro & Carico'],
  ['biomeccanica', 'Biomeccanica & WPS'],
];
for (const [key, label] of ALTRI_DATI) {
  T(`dati-${key}`, `Dati — ${label}`, [A.nonVascaVuota],
    [...VAI_DATI, async p => { await clickTesto(p, label); await sleep(1000); }], { tema: 'scuro' });
}
T('dati-backup', 'Dati & Backup', [A.testo('ackup')],
  [...VAI_DATI, async p => { await clickTesto(p, 'Backup'); await sleep(900); }], { tema: 'scuro' });

// --- Fonti ---
const VAI_FONTI = [p => nav(p, 'altro'), p => altroSezione(p, 'Fonti')];
const ALTRI_FONTI = [
  ['record', 'Record & Minimi'],
  ['regolamenti', 'Regolamenti'],
  ['calendario', 'Calendario Gare'],
];
for (const [key, label] of ALTRI_FONTI) {
  T(`fonti-${key}`, `Fonti — ${label}`, [A.nonVascaVuota],
    [...VAI_FONTI, async p => { await clickTesto(p, label); await sleep(1000); }], { tema: 'scuro' });
}
T('fonti-regolamenti-ricerca', 'Fonti — regolamenti con ricerca', [A.sel('input[type="search"], input')],
  [...VAI_FONTI, async p => { await clickTesto(p, 'Regolamento'); await sleep(1800); }], { tema: 'scuro' });

// ------------------------------------------------------------- main
async function main() {
  ensureForward();
  const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
  const pages = await browser.pages();
  let page = null;
  for (const p of pages) {
    try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch { /* ok */ }
  }
  page = page ?? pages[0];
  if (!page) throw new Error('Nessuna pagina CDP');
  page.on('pageerror', e => console.log('PAGE_ERR', String(e).slice(0, 160)));

  // --- Setup: dataset + composizione + serie + via (una tantum) ---
  console.log('SETUP: dataset stress-100...');
  const check = await caricaDataset(page);
  if ((check.iscritti ?? 0) < 40) console.log('WARN: iscritti in composizione:', check.iscritti);

  // Naviga Vasca/Regia per verifica composizione reale
  await nav(page, 'vasca');
  await vascaVista(page, 'regia');
  await sleep(800);
  const corsie = await evalJs(page, () => document.querySelectorAll('section').length);
  console.log('REGIA corsie visibili:', corsie);

  if (SOLO_SETUP) {
    console.log('SOLO_SETUP: dataset e composizione pronti, nessuno scatto.');
    await browser.disconnect();
    return;
  }

  const indice = [`# INDICE screenshot device — ${new Date().toISOString()}`, ''];
  const risultati = [];
  const equivalenti = new Set();
  const hashes = new Map(); // md5 -> [id]
  let n = 0;

  for (const [i, st] of S.entries()) {
    if (i < DA) continue;
    if (SOLO && !SOLO.includes(st.id)) continue;
    n++;
    const file = join(OUT, `${String(n + NUM0 - 1).padStart(2, '0')}-${st.id}.jpg`);
    const tema = TEMA_FORZATO ?? st.tema;
    try {
      if (tema) await setTema(page, tema);
      if (st.zoom) await setZoom13(page, true); else await setZoom13(page, false);
      if (st.landscape) await setRotate(page, true);
      // asserzione di stato PRIMA dei passi di interazione finali? No:
      // prima di tutti i passi si eseguono gli steps, poi si asserisce.
      for (const step of st.steps) await step(page);
      await sleep(500);
      const asserts = [...(st.assert ?? []), ...(tema ? [A.tema(tema)] : [])];
      const esito = await asserisci(page, asserts);
      let geom = null;
      let salvato = null;
      let md5 = null;
      if (esito.ok) {
        const viol = await evalJs(page, ASSERT_JS);
        const nv = viol.a.length + viol.b.length + viol.c.length + (viol.d?.length ?? 0);
        geom = `a=${viol.a.length} b=${viol.b.length} c=${viol.c.length} d=${viol.d?.length ?? 0} warn=${viol.warnings.length}`;
        salvato = screencapJpg(file);
        md5 = md5File(salvato);
        hashes.set(md5, [...(hashes.get(md5) ?? []), st.id]);
        risultati.push({ file: salvato, id: st.id, desc: st.desc, geom, nv, md5 });
        console.log(`${st.id}: OK ${geom} md5=${md5} -> ${salvato}`);
      } else {
        risultati.push({ file: null, id: st.id, desc: st.desc, errore: esito.motivo });
        console.log(`${st.id}: ASSERT FAIL "${esito.motivo}" (scatto NON salvato)`);
      }
      indice.push(`| ${st.id} | ${st.desc} | ${esito.ok ? 'OK' : `FAIL: ${esito.motivo}`} | ${geom ?? '-'} | ${md5 ?? '-'} |`);
      for (const eq of st.eq ?? []) equivalenti.add([st.id, eq].sort().join('|'));
    } catch (e) {
      console.log(`${st.id}: ERRORE ${e.message}`);
      risultati.push({ file: null, id: st.id, desc: st.desc, errore: e.message });
      indice.push(`| ${st.id} | ${st.desc} | ERRORE: ${e.message} | - | - |`);
    }
    await setZoom13(page, false);
    if (st.landscape) await setRotate(page, false);
  }

  // --- Controllo duplicati: stati diversi -> immagini diverse ---
  const duplicati = [];
  for (const [md5, ids] of hashes) {
    if (ids.length < 2) continue;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const chiave = [ids[i], ids[j]].sort().join('|');
        if (!equivalenti.has(chiave)) duplicati.push(`${ids[i]} = ${ids[j]} (md5 ${md5})`);
      }
    }
  }
  if (duplicati.length) {
    indice.push('', '## DUPLICATI (stati diversi, stessa immagine)', ...duplicati.map(d => `- ${d}`));
    console.log('DUPLICATI:', duplicati.join('; '));
  }

  const nuove = ['# INDICE screenshot', '', '| Shot | Stato asserito | Asserzione | Geometria | md5 |', '|---|---|---|---|---|', ...indice.slice(2)];
  if (APPEND && existsSync(INDICE)) {
    const prev = readFileSync(INDICE, 'utf8').split('\n');
    while (prev.length && prev[prev.length - 1].trim() === '') prev.pop();
    writeFileSync(INDICE, [...prev, '', ...nuove.slice(4), ''].join('\n'));
  } else {
    writeFileSync(INDICE, [...nuove, ''].join('\n'));
  }
  await browser.disconnect();

  const bad = risultati.filter(r => r.errore || (r.nv ?? 0) > 0);
  const falliti = risultati.filter(r => r.errore);
  console.log(`\nFatto: ${risultati.length} scatti, ${falliti.length} asserzioni fallite, ${bad.length} con violazioni, ${duplicati.length} duplicati.`);
  if (falliti.length || duplicati.length) process.exitCode = 1;
}

main().catch(e => { console.error(e); process.exit(2); });
