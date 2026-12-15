#!/usr/bin/env node
/**
 * render-check.mjs — audit geometrico headless dell'app (FASE 0 GIRO CORRETTIVO).
 *
 * Avvia Chromium headless (puppeteer-core + @sparticuz/chromium), serve dist/,
 * carica l'app con il dataset stress-100 (iniettato in localStorage/IDB come
 * farebbe l'import Backup), fissa la data a 2026-11-19 e il tema scuro, poi per
 * ogni schermata/stato e viewport (411x923 portrait, 923x411 landscape) fa uno
 * screenshot JPEG in docs/qa/grafica/dopo2/ e verifica:
 *
 *  a) nessun testo spezzato per lettera (parole non divise a meta' riga);
 *  b) nessun testo tagliato (Range.getClientRects dentro il contenitore);
 *  c) nessuna ellissi su cognomi/titoli/intestazioni di corsia, nessun overflow
 *     orizzontale di pagina, nessun elemento interattivo oltre il bordo destro.
 *
 * Esito: docs/qa/grafica/RENDER-AUDIT.md — exit code 1 se restano violazioni.
 *
 * Uso: npm run qa:render   (richiede `npm run build` precedente)
 */
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { existsSync as existsSyncFs } from 'node:fs';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(root, 'dist');
const OUT = join(root, 'docs', 'qa', 'grafica', 'dopo2');
const AUDIT = join(root, 'docs', 'qa', 'grafica', 'RENDER-AUDIT.md');
const DATASET = join(root, 'scripts', 'qa', 'out', 'stress-100.json');
const PORT = 4173;
// QA_ONLY="stato:vista" (es. "risultati-10:portrait") esegue un solo caso.
const QA_ONLY = (process.env.QA_ONLY ?? '').split(',').filter(Boolean);

const VIEWS = [
  { id: 'portrait', width: 411, height: 923 },
  { id: 'landscape', width: 923, height: 411 },
];

// ------------------------------------------------------------------ server
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain',
};
function serveDist() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/') p = '/index.html';
      const file = join(DIST, p);
      if (!file.startsWith(DIST) || !existsSync(file)) {
        res.writeHead(404); res.end('nf'); return;
      }
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    srv.listen(PORT, '127.0.0.1', () => resolve(srv));
  });
}

// ------------------------------------------------------- preparazione dati
const backup = JSON.parse(readFileSync(DATASET, 'utf8'));
const bk = backup.backup ?? backup;

const MAPPA = {
  atleti: 'finp_atleti', condizioni: 'finp_condizioni', assenze: 'finp_assenze',
  tempi: 'finp_tempi', logSedute: 'finp_log_sedute', stagione: 'finp_stagione',
  chiusure: 'finp_chiusure', gare: 'finp_gare', iscrizioniGare: 'finp_iscrizioni_gare',
  macrocicli: 'finp_macrocicli', mesocicli: 'finp_mesocicli',
  microcicli: 'finp_microcicli', impostazioni: 'finp_impostazioni',
  customWorkouts: 'finpcoach_custom_workouts', assegnazioneVasca: 'finp_vasca_assegnazione_v1',
};

// Assegnazione Regia: 6 corsie x 8 atleti sui primi 48 presenti del giorno prova.
const prova = bk.impostazioni?.overrideSedute?.['2026-11-19'];
const presentiIds = prova?.atletiPresentiIds ?? [];
// Nomira di stress per la geometria: un cognome di 8 e uno di 19 caratteri
// (anche nei chip Regia, che leggono bk.atleti).
bk.atleti = (bk.atleti ?? []).map((a, i) =>
  i === 0 ? { ...a, cognome: 'DellaSpinaMontesano' }
    : i === 1 ? { ...a, cognome: 'Ferrante' }
      : a);
const atletiPerId = new Map((bk.atleti ?? []).map(a => [a.id, a]));
const assegnazione = {
  data: '2026-11-19', vascaMetri: 25, numeroCorsie: 6,
  presentiIds,
  corsie: Array.from({ length: 6 }, (_, i) => ({
    numero: i + 1,
    atletiIds: presentiIds.slice(i * 8, i * 8 + 8),
    ripartenzaCorsia: null, intervalloPartenza: 5, bloccata: false,
  })),
  ripartenzaGenerale: 30,
  ripartenzeAtleta: {},
};

const FIXED_TS = Date.parse('2026-11-19T10:00:00.000Z');

function athleteSession(atletaId, cognome, laneIdx, opts = {}) {
  return {
    id: `at-${atletaId}`, atletaId, cognome,
    repStart: opts.repStart ?? null, restUntil: opts.restUntil ?? null,
    lastRepStart: opts.lastRepStart ?? null, primoVia: opts.primoVia ?? FIXED_TS - 240000,
    started: opts.started ?? true, fermo: opts.fermo ?? false,
    laps: opts.laps ?? [], ripartenzaAtleta: null,
    targetLaps: opts.targetLaps ?? 10, autoAnchorT: null, autoWarned: false,
  };
}
const lap = (t, start) => ({ t, wall: t, start });

// Sessioni "live" costruite a mano: stati misti per gli screenshot.
function makeSession(kind) {
  const target = kind === 'live3' ? 3 : 10;
  const lanes = [];
  for (let li = 0; li < 6; li++) {
    const ids = presentiIds.slice(li * 8, li * 8 + 8);
    const atleti = ids.map((aid, ai) => {
      const a = atletiPerId.get(aid);
      let cognome = a?.cognome ?? `Atleta${aid}`;
      // Nomira di stress anche nelle tessere (live1): 8 e 19 caratteri.
      if (kind === 'live1' && li === 0 && ai === 0) cognome = 'Ferrante';
      if (kind === 'live1' && li === 0 && ai === 1) cognome = 'DellaSpinaMontesano';
      // Tempi di gara variati: 15-37 s per le ripetizioni normali.
      const durRep = 15000 + ((ai * 7 + li * 13) % 23) * 1000;
      const laps = [];
      const nLaps = kind === 'live4' ? 4 + ((ai + li) % 5) : kind === 'live3' ? target : (ai + li) % 4;
      for (let k = 0; k < nLaps; k++) {
        const t = FIXED_TS - (nLaps - k) * 40000 + (ai * 7000) % 30000;
        laps.push(lap(t, t - durRep));
      }
      // miscela stati: nuoto / ripartenza / ritardo / attesa / fermo
      const modo = (ai + li) % 7;
      if (kind === 'done') {
        return athleteSession(aid, cognome, li, { laps: Array.from({ length: target }, (_, k) => { const t = FIXED_TS - (target - k) * 42000 + ((ai * 5 + k * 3) % 9000); return lap(t, t - durRep); }), started: true });
      }
      if (modo === 0) {
        // ~1/3 dei nuotatori "lenti": 62-90 s in corso (mai 27.00 fisso).
        const lento = (ai + li) % 3 === 0;
        const repStart = lento
          ? FIXED_TS - (62000 + ((ai + li) % 4) * 7000)
          : FIXED_TS - durRep - (ai * 400) % 5000;
        return athleteSession(aid, cognome, li, { laps, repStart });
      }
      if (modo === 1) return athleteSession(aid, cognome, li, { laps, restUntil: FIXED_TS + 12000 + ai * 3000 });
      if (modo === 2) return athleteSession(aid, cognome, li, { laps, repStart: FIXED_TS - 52000 - ai * 1500 }); // oltre 30s = ritardo
      if (modo === 3) return athleteSession(aid, cognome, li, { laps, started: false, repStart: null });
      if (modo === 4 && li === 0) return athleteSession(aid, cognome, li, { laps, fermo: true });
      return athleteSession(aid, cognome, li, { laps, restUntil: FIXED_TS + 5000 + ai * 2500 });
    });
    lanes.push({ numero: li + 1, ripartenzaCorsia: null, intervalloPartenza: 5, atleti, pendingAuto: null });
  }
  const completata = kind === 'done';
  return {
    id: `ses-qa-${kind}`, t0: FIXED_TS - 300000,
    stato: completata ? 'in_corso' : 'in_corso',
    ripartenzaGenerale: 30, shiftMs: 0, pausedSessionAt: null, pausedWallAt: null,
    lanes,
    serie: {
      id: `serie-qa-${kind}`, nome: target === 3 ? '3×25 a 30 s' : '10×25 a 30 s',
      targetLaps: target, distanzaMetri: 25, stile: 'STILE_LIBERO',
      ...(completata ? { salvata: false } : {}),
    },
  };
}

const SESSIONI = {
  pronta: {
    id: 'ses-qa-pronta', t0: null, stato: 'pronta', ripartenzaGenerale: 30,
    shiftMs: 0, pausedSessionAt: null, pausedWallAt: null,
    lanes: [], serie: null,
  },
  live1: makeSession('live1'),
  live4: makeSession('live4'),
  // Stato fermo: stessi dati di live1 ma SESSIONE congelata (pausedSessionAt).
  ferma: { ...makeSession('live1'), id: 'ses-qa-ferma', stato: 'ferma', pausedSessionAt: FIXED_TS, pausedWallAt: FIXED_TS },
  risultati3: makeSession('live3'),
  risultati10: makeSession('done'),
};

// ------------------------------------------------------------- asserzioni
const ASSERT_JS = `(() => {
  const out = { a: [], b: [], c: [], warnings: [] };
  const vw = window.innerWidth, vh = window.innerHeight;
  const visibile = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05;
  };
  const testoProprio = (el) => {
    let t = '';
    for (const n of el.childNodes) if (n.nodeType === 3) t += n.textContent;
    return t.trim();
  };
  const fontSize = (el) => parseFloat(getComputedStyle(el).fontSize) || 12;

  // --- (a) parole non spezzate a meta' riga -------------------------------
  const candidati = [...document.querySelectorAll('body *')].filter(el => {
    if (!visibile(el)) return false;
    const t = testoProprio(el);
    return t.length >= 5 && t.split(/\\s+/).length >= 1;
  });
  for (const el of candidati) {
    const t = testoProprio(el);
    const parole = t.split(/\\s+/).filter(Boolean);
    if (parole.length < 2 && t.length < 12) continue;
    const fs = fontSize(el);
    const w = el.getBoundingClientRect().width;
    // Se tutto sta su una riga con margine ampio, ok.
    const range = document.createRange();
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = tw.nextNode())) nodes.push(n);
    if (!nodes.length) continue;
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter(r => r.width > 0.5);
    const righe = new Set(rects.map(r => Math.round(r.top))).size;
    if (righe <= 1) continue;
    if (w >= t.length * 0.45 * fs) continue; // teoricamente basterebbe: non e' un wrap forzato
    // Controlla che nessuna parola sia spezzata: ogni parola deve stare in una riga sola.
    let spezzate = 0;
    for (const tn of nodes) {
      const txt = tn.textContent;
      let idx = 0;
      for (const m of txt.matchAll(/\\S+/g)) {
        const word = m[0];
        if (word.length < 4) { idx = m.index + word.length; continue; }
        const r = document.createRange();
        r.setStart(tn, m.index); r.setEnd(tn, m.index + word.length);
        const tops = new Set([...r.getClientRects()].map(x => Math.round(x.top)));
        if (tops.size > 1) spezzate++;
        idx = m.index + word.length;
      }
    }
    if (spezzate > 0) {
      out.a.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,60), testo: t.slice(0,40), spezzate });
    }
  }

  // --- (b) testo tagliato da overflow nascosto ----------------------------
  // Per ogni nodo di testo, il "clipper" e' il parente piu' vicino con
  // overflow hidden/clip; se il testo esce dal clipper => testo tagliato.
  // Le liste scorrevoli (auto/scroll) non sono clippers: il contenuto fuori
  // schermo e' per costruzione.
  const clipXof = (el) => { const o = getComputedStyle(el).overflowX; return o === 'hidden' || o === 'clip'; };
  const clipYof = (el) => { const o = getComputedStyle(el).overflowY; return o === 'hidden' || o === 'clip'; };
  const clipperDi = (node) => {
    let p = node.parentElement;
    while (p && p !== document.body) {
      // position:fixed e' ancorato al viewport: nessun antenato con
      // overflow:hidden lo ritaglia (falso positivo sui dialoghi).
      if (getComputedStyle(p).position === 'fixed') return null;
      if (clipXof(p) || clipYof(p)) return p;
      p = p.parentElement;
    }
    return null;
  };
  const controllati = new Set();
  const twAll = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let tn;
  while ((tn = twAll.nextNode())) {
    if (!tn.textContent.trim()) continue;
    const clipper = clipperDi(tn);
    if (!clipper || controllati.has(clipper)) continue;
    controllati.add(clipper);
    const ccs = getComputedStyle(clipper);
    if (ccs.textOverflow === 'ellipsis') continue; // ellissi gestita da (c)
    if (!visibile(clipper)) continue;
    const clipX = clipXof(clipper), clipY = clipYof(clipper);
    const cr = clipper.getBoundingClientRect();
    const tol = 1.5;
    // solo i nodi di testo il cui clipper e' QUESTO elemento
    const tw = document.createTreeWalker(clipper, NodeFilter.SHOW_TEXT);
    let n; let fuori = false; let testo = ''; let offender = '';
    while ((n = tw.nextNode())) {
      if (clipperDi(n) !== clipper || !n.textContent.trim()) continue;
      if (!testo) testo = n.textContent.trim().slice(0, 40);
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const rc of r.getClientRects()) {
        if (rc.width < 0.5 || rc.height < 0.5) continue;
        const dx = clipX && (rc.left < cr.left - tol || rc.right > cr.right + tol);
        const dy = clipY && (rc.top < cr.top - tol || rc.bottom > cr.bottom + tol);
        if (!dx && !dy) continue;
        // Se fra nodo e clipper esiste uno scrollable (auto/scroll) sull'asse
        // della violazione, il taglio e' intenzionale: non e' una violazione.
        let q = n.parentElement; let scrollabile = false;
        while (q && q !== clipper) {
          const qo = getComputedStyle(q);
          if ((dx && (qo.overflowX === 'auto' || qo.overflowX === 'scroll'))
            || (dy && (qo.overflowY === 'auto' || qo.overflowY === 'scroll'))) { scrollabile = true; break; }
          q = q.parentElement;
        }
        if (scrollabile) continue;
        fuori = true;
        const nr = document.createRange(); nr.selectNodeContents(n);
        const nrc = nr.getClientRects()[0];
        offender = n.textContent.trim().slice(0, 30) + ' @' + n.parentElement?.tagName + '.' + (n.parentElement?.className || '').toString().slice(0, 40)
          + ' rect=' + (nrc ? Math.round(nrc.left) + ',' + Math.round(nrc.top) + '-' + Math.round(nrc.right) + ',' + Math.round(nrc.bottom) : '?')
          + ' clip=' + Math.round(cr.left) + ',' + Math.round(cr.top) + '-' + Math.round(cr.right) + ',' + Math.round(cr.bottom);
        break;
      }
      if (fuori) break;
    }
    if (fuori) {
      out.b.push({ tag: clipper.tagName, cls: (clipper.className || '').toString().slice(0, 60), testo, offender });
    }
  }

  // --- (c) ellissi mirate + overflow orizzontale + interattivi --------------
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) {
    out.c.push({ tipo: 'overflow-pagina', scrollWidth: de.scrollWidth, clientWidth: de.clientWidth });
  }
  const mirato = (el) => {
    const cls = (el.className||'').toString();
    const testo = (el.textContent||'').trim();
    if (/^C\\d+\\b/.test(testo)) return true;                       // intestazione corsia
    if (/^(h[1-4]|button)$/i.test(el.tagName)) return true;        // titoli e pulsanti
    if (/headline|font-bold|font-headline/.test(cls)) return true;  // titoli stilizzati
    return false;
  };
  for (const el of document.querySelectorAll('body *')) {
    if (!visibile(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.textOverflow !== 'ellipsis') continue;
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    if (mirato(el)) {
      out.c.push({ tipo: 'ellissi', tag: el.tagName, cls: (el.className||'').toString().slice(0,60), testo: (el.textContent||'').trim().slice(0,40) });
    } else {
      out.warnings.push({ tipo: 'ellissi-secondaria', testo: (el.textContent||'').trim().slice(0,40) });
    }
  }
  const interattivi = document.querySelectorAll('button, a[href], [role="button"], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  for (const el of interattivi) {
    if (!visibile(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1.5 || r.left < -1.5) {
      // Elementi dentro un contenitore scorrevole orizzontalmente sono
      // raggiungibili via scroll interno (es. tab bar overflow-x-auto): non
      // e' una violazione, come per i clipper gia' gestiti sopra.
      let q = el.parentElement; let scrollabile = false;
      while (q && q !== document.body) {
        const qo = getComputedStyle(q);
        if (qo.overflowX === 'auto' || qo.overflowX === 'scroll') { scrollabile = true; break; }
        q = q.parentElement;
      }
      if (scrollabile) continue;
      out.c.push({ tipo: 'interattivo-fuori', tag: el.tagName, testo: (el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,40), right: Math.round(r.right) });
    }
  }

  // --- (d) nomi sempre visibili, niente testo a larghezza 0, tempi lunghi ---
  out.d = [];
  // Un elemento puo' avere il proprio display diverso da none ma essere
  // dentro un antenato nascosto: in quel caso non e' "testo a larghezza 0".
  const antenatoNascosto = (el) => {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const pcs = getComputedStyle(p);
      if (pcs.display === 'none' || pcs.visibility === 'hidden') return true;
      p = p.parentElement;
    }
    return false;
  };
  const tilePadre = (el) => el.closest('[role="button"]') || el.parentElement;
  for (const el of document.querySelectorAll('.tile-name, .chip-name')) {
    if (!visibile(el) || antenatoNascosto(el)) continue;
    const r = el.getBoundingClientRect();
    const entry = { testo: el.textContent.trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) };
    if (r.width < 1 || r.height < 1) {
      out.d.push({ tipo: 'nome-nulls', ...entry });
      continue;
    }
    const fs = parseFloat(getComputedStyle(el).fontSize) || 12;
    // Se troncato con ellissi resta visibile se largo almeno ~4 caratteri.
    const troncato = el.scrollWidth > el.clientWidth + 1;
    if (troncato && r.width < 4 * fs * 0.5) {
      out.d.push({ tipo: 'nome-poco-visibile', ...entry });
    }
    // Un nome fino a 16 caratteri deve stare per intero nel rettangolo:
    // l'ellissi su un nome corto e' sempre una violazione.
    const nome = el.textContent.trim();
    if (troncato && nome.length <= 16 && !/^C\d+\b/.test(nome)) {
      out.d.push({ tipo: 'nome-troncato', ...entry });
    }
    // Se il testo e' troncato con ellissi i rettangoli delle parole escono
    // dalla clip: e' il comportamento previsto (mai a meta' parola).
    if (troncato) continue;
    // Il nome (ed ogni sua parola) deve stare dentro la tessera/chip.
    const tile = tilePadre(el);
    const tr = tile ? tile.getBoundingClientRect() : null;
    if (tr && (r.left < tr.left - 1.5 || r.right > tr.right + 1.5)) {
      out.d.push({ tipo: 'nome-fuori-tessera', ...entry });
    }
    if (tr) {
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let tn; let spezzate = 0;
      while ((tn = tw.nextNode())) {
        for (const m of tn.textContent.matchAll(/\\S+/g)) {
          const word = m[0];
          if (word.length < 3) continue;
          const wr = document.createRange();
          wr.setStart(tn, m.index); wr.setEnd(tn, m.index + word.length);
          const wrects = [...wr.getClientRects()].filter(x => x.width > 0.5);
          const tops = new Set(wrects.map(x => Math.round(x.top)));
          if (tops.size > 1) spezzate++;
          for (const x of wrects) {
            if (x.left < tr.left - 1.5 || x.right > tr.right + 1.5) {
              out.d.push({ tipo: 'parola-fuori', parola: word.slice(0, 20), ...entry });
              break;
            }
          }
        }
      }
      if (spezzate > 0) out.d.push({ tipo: 'nome-spezzato', n: spezzate, ...entry });
    }
  }

  // Nessun testo visibile con larghezza/altezza ~0 (i nodi "morti" del DOM).
  for (const el of document.querySelectorAll('body *')) {
    // OPTION non ha box di layout (vive nel popup nativo della select).
    if (el.tagName === 'OPTION' || el.closest('select') && el.tagName !== 'SELECT') continue;
    if (!testoProprio(el) || antenatoNascosto(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) <= 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) {
      let anc = el.parentElement; let catena = '';
      for (let i = 0; i < 4 && anc && anc !== document.body; i++, anc = anc.parentElement) {
        catena += ' < ' + anc.tagName + '.' + (anc.className || '').toString().slice(0, 40);
      }
      const tile0 = tilePadre(el);
      const tr0 = tile0 ? tile0.getBoundingClientRect() : null;
      out.d.push({ tipo: 'testo-larghezza-0', tag: el.tagName, cls: (el.className || '').toString().slice(0, 50), testo: testoProprio(el).slice(0, 30), w: Math.round(r.width), h: Math.round(r.height), tileW: tr0 ? Math.round(tr0.width) : -1, catena });
    }
  }

  // Tempi lunghi (>= 1:00) non devono andare a capo.
  // Copre "MM:SS.cc" di formatMs (>=01:00) e "m:ss" ("rip 1:05").
  const LUNGO_RE = /\b(?:0[1-9]|[1-9]\d*):\d{2}(?:\.\d{2})?\b/;
  for (const el of document.querySelectorAll('body *')) {
    const t = testoProprio(el);
    if (!LUNGO_RE.test(t)) continue;
    if (!visibile(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = new Set([...range.getClientRects()].filter(r2 => r2.width > 0.5).map(r2 => Math.round(r2.top)));
    if (tops.size > 1) {
      out.d.push({ tipo: 'tempo-lungo-a-capo', testo: t.slice(0, 40) });
    }
  }

  // OGNI tempo delle tessere/orologi resta su una riga sola: formato corto
  // "20.64" / "1:05.2" e "mm:ss.cc" / "rip 12s" non devono mai andare a capo.
  const TEMPO_RE = /^(?:\d{1,3}:)?\d{1,2}\.\d{2}$|^\d{2}:\d{2}\.\d{2}$|^rip \d/;
  for (const el of document.querySelectorAll('body *')) {
    const t = testoProprio(el).trim();
    if (!TEMPO_RE.test(t)) continue;
    if (!visibile(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = new Set([...range.getClientRects()].filter(r2 => r2.width > 0.5).map(r2 => Math.round(r2.top)));
    if (tops.size > 1) {
      out.d.push({ tipo: 'tempo-a-capo', testo: t.slice(0, 40) });
    }
  }
  return out;
})()`;

// Dialoghi visibili: role=dialog con measure reale + l'overlay "Sessione
// interrotta" (che non ha role=dialog: lo segnala l'heading).
const DIALOG_JS = `(() => {
  const out = [...document.querySelectorAll('[role="dialog"]')]
    .filter(el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none';
    })
    .map(el => el.getAttribute('aria-label') || '(senza label)');
  const interrotta = [...document.querySelectorAll('h1,h2,h3')]
    .some(h => /Sessione interrotta/.test(h.textContent || '') && h.getBoundingClientRect().height > 0);
  if (interrotta) out.push('SESSIONE_INTERROTTA');
  const onboarding = [...document.querySelectorAll('h1,h2,h3,button')]
    .some(h => /Inizia ad Allenare|Benvenuto in FINP/i.test(h.textContent || ''));
  if (onboarding) out.push('ONBOARDING');
  return out;
})()`;

// Dialoghi attesi per stato (i risultati serie aprono il loro overlay).
const DIALOG_ATTESI = {
  'risultati-10': ['Risultati serie'],
  'risultati-3': ['Risultati serie'],
  'storico': ['Risultati serie', 'Serie di ripetizioni', 'Storico serie'],
};

// ------------------------------------------------------------- navigazione
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function nav(page, tab) {
  await page.evaluate((t) => {
    window.dispatchEvent(new CustomEvent('finp:navigate', { detail: t }));
  }, tab);
  await sleep(700);
}
async function vistaVasca(page, vista) {
  await page.evaluate((v) => {
    window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: v }));
  }, vista);
  await sleep(900);
}

// Stati da renderizzare. `session` = chiave in SESSIONI da iniettare in IDB
// prima del reload; `pre` = JS eseguito dopo il load e prima dello shot.
const STATI = [
  { id: 'oggi', steps: [p => nav(p, 'oggi')] },
  { id: 'squadra', steps: [p => nav(p, 'squadra')] },
  { id: 'piano', steps: [p => nav(p, 'altro')] },
  { id: 'regia', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'regia')] },
  { id: 'cronometro-pronta', session: 'pronta', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')] },
  { id: 'cronometro-live1', session: 'live1', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')] },
  { id: 'cronometro-live4', session: 'live4', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')] },
  { id: 'cronometro-ferma', session: 'ferma', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')] },
  { id: 'risultati-10', session: 'risultati10', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')], waitAuto: true },
  { id: 'risultati-3', session: 'risultati3', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')], waitAuto: true },
  { id: 'risultati-10', session: 'risultati10', steps: [p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro')], waitAuto: true },
  { id: 'storico', session: 'risultati10', steps: [
    p => nav(p, 'vasca'), p => vistaVasca(p, 'cronometro'),
    async p => {
      await sleep(2600); // attende l'apertura automatica dei risultati
      await p.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find(x => /Chiudi/.test(x.getAttribute('aria-label') || '') || /chiudi/i.test(x.textContent || ''));
        b?.click();
      });
      await sleep(600);
      await p.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '') === 'Serie di ripetizioni');
        b?.click();
      });
      await sleep(700);
      await p.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find(x => /Storico serie/.test(x.textContent || ''));
        b?.click();
      });
      await sleep(900);
    },
  ]},
];

// Stati ripetuti anche a font 1.3 (zoom CSS) in portrait.
const ZOOM13 = new Set(['oggi', 'squadra', 'regia', 'cronometro-live1', 'cronometro-ferma', 'risultati-10']);

// ------------------------------------------------------------------ main
async function main() {
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('dist/ non trovato: esegui prima `npm run build`.');
    process.exit(2);
  }
  mkdirSync(OUT, { recursive: true });
  const srv = await serveDist();
  // Preferisce un Chrome locale (sparticuz e' pensato per AWS Lambda/Linux);
  // in locale o in CI si puo' forzare con CHROME_PATH.
  const candidati = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  let executablePath = candidati.find(existsSyncFs);
  let args = ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'];
  if (!executablePath) {
    executablePath = await chromium.executablePath();
    args = [...chromium.args, ...args];
  }
  const browser = await puppeteer.launch({
    args,
    executablePath,
    headless: 'shell',
  });

  const report = [];
  let totaleViolazioni = 0;

  try {
    for (const view of VIEWS) {
      for (const zoom13 of [false, true]) {
        // font 1.3 (zoom CSS) solo in portrait e solo su stati chiave
        if (zoom13 && (view.id !== 'portrait' || !ZOOM13.size)) continue;
        const page = await browser.newPage();
        await page.setViewport({ width: view.width, height: view.height, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
        await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);

        // Seed pre-boot: dati + tema + data finta + (opz.) zoom 1.3
        await page.evaluateOnNewDocument((seed) => {
          const FIXED = Date.parse('2026-11-19T10:00:00.000Z');
          const RealDate = Date;
          class FakeDate extends RealDate {
            constructor(...a) { super(...(a.length ? a : [FIXED])); }
            static now() { return FIXED; }
          }
          window.Date = FakeDate;
          for (const [k, v] of Object.entries(seed.ls)) {
            try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch {}
          }
          sessionStorage.setItem('finp_active_tab', 'oggi');
          // Le sessioni di test sono iniettate via IDB e ricaricate: senza
          // questo flag ogni reload ripropone "Sessione interrotta". Il
          // provider carica comunque la sessione persistita (in_corso),
          // quindi saltare il dialogo non cambia lo stato sotto test.
          sessionStorage.setItem('finp_vasca_resume_asked', '1');
          if (seed.zoom) {
            const apply = () => { document.documentElement.style.zoom = '1.3'; };
            if (document.documentElement) apply();
            document.addEventListener('DOMContentLoaded', apply);
            setInterval(apply, 500);
          }
        }, {
          ls: {
            finp_mode: 'live',
            finp_onboarded: 'true',
            finp_theme_mode: 'scuro',
            finp_backup_meta: JSON.stringify({ simulato: true }),
            finp_altro_sezione: 'piano',
            ...Object.fromEntries(Object.entries(MAPPA).map(([sezione, chiave]) => [chiave, JSON.stringify(bk[sezione] ?? (sezione === 'assegnazioneVasca' ? assegnazione : null))])),
          },
          zoom: zoom13,
        });

        await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle2', timeout: 60000 });
        await sleep(1800);

        for (const st of STATI) {
          if (QA_ONLY.length && !QA_ONLY.includes(`${st.id}:${view.id}`) && !QA_ONLY.includes(st.id)) continue;
          if (zoom13 && !ZOOM13.has(st.id)) continue;
          // reinietta la sessione desiderata (se diversa da quella corrente)
          if (st.session) {
            // Innanzitutto si sostituisce sessionRef.current: il motore
            // (tick 200ms + persist debounced) scriverebbe altrimenti la
            // sessione precedente in IDB e sovrascriverebbe il seed.
            await page.evaluate((sJson) => {
              try {
                const s = JSON.parse(sJson);
                const ref = window.__FINP_VASCA_SESSION__;
                if (ref && ref.current) {
                  ref.current = s;
                  window.dispatchEvent(new Event('finp:vasca-session'));
                }
              } catch { /* fallback: solo IDB */ }
            }, JSON.stringify(SESSIONI[st.session]));
            // Il motore persiste sessionRef ogni ~450ms: attenderlo fa si'
            // che la cache/IDB dell'app scriva la NUOVA sessione. Solo dopo si
            // fa la put IDB diretta (ridondante) e si ricarica — cosi' un
            // flush in sospeso non puo' risovrascrivere il seed con la
            // sessione precedente (falso "Risultati serie" sui live).
            await sleep(900);
            await page.evaluate(async (sJson) => {
              const put = async (k, v) => new Promise((res, rej) => {
                const r = indexedDB.open('finpcoach-kv', 1);
                r.onupgradeneeded = () => { try { r.result.createObjectStore('kv', { keyPath: 'k' }); } catch {} };
                r.onerror = () => rej(r.error);
                r.onsuccess = () => {
                  const db = r.result;
                  const tx = db.transaction('kv', 'readwrite');
                  tx.objectStore('kv').put({ k, v });
                  tx.oncomplete = () => { db.close(); res(true); };
                  tx.onerror = () => { db.close(); rej(tx.error); };
                };
              });
              await put('finp_vasca_session_v1', sJson);
            }, JSON.stringify(SESSIONI[st.session]));
            await page.reload({ waitUntil: 'networkidle2' });
            await sleep(1600);
          }
          // "Sessione interrotta" e' atteso dopo ogni reload con sessione
          // iniettata: si sceglie "Riprendi" (tiene la sessione del test).
          // L'overlay arriva dopo l'idratazione IDB, in tempo imprevedibile:
          // si polling fino a ~9s e si esce solo dopo 3 giri consecutivi
          // senza overlay (cosi' un dialogo tardivo non sfugge al check).
          // Se restasse aperto, DIALOG_JS lo segnala come inatteso -> fail.
          if (st.session) {
            let puliti = 0;
            for (let i = 0; i < 12 && puliti < 3; i++) {
              await sleep(750);
              puliti = await page.evaluate(() => {
                const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Riprendi' && x.getBoundingClientRect().height > 0);
                if (b) { b.click(); return 0; }
                const h = [...document.querySelectorAll('h1,h2,h3')].find(x => /Sessione interrotta/.test(x.textContent || '') && x.getBoundingClientRect().height > 0);
                return h ? 0 : 1;
              });
            }
            await sleep(400);
          }
          for (const step of st.steps) await step(page);
          if (st.waitAuto) await sleep(2500); // apertura automatica risultati

          // Dialoghi: fallisce se ce n'e' uno non atteso; lo screenshot si
          // salva solo quando non copre la scena.
          const dialogs = await page.evaluate(DIALOG_JS);
          const attesi = DIALOG_ATTESI[st.id] ?? [];
          const inattesi = dialogs.filter(d => !attesi.includes(d));
          const nomeFile = `${st.id}-${view.id}${zoom13 ? '-font13' : ''}`;
          let shot = null;
          if (inattesi.length === 0) {
            shot = join(OUT, `${nomeFile}.jpg`);
            const image = await page.screenshot({ type: 'jpeg', quality: 72 });
            writeFileSync(shot, image);
          } else {
            console.log(`${nomeFile}: SCARTATO — dialogo inatteso ${JSON.stringify(inattesi)}`);
          }

          const viol = inattesi.length
            ? { a: [], b: [], c: [{ tipo: 'dialogo-inatteso', labels: inattesi }], d: [], warnings: [] }
            : await page.evaluate(ASSERT_JS);
          const n = viol.a.length + viol.b.length + viol.c.length + (viol.d?.length ?? 0);
          totaleViolazioni += n;
          report.push({
            file: shot ? `${nomeFile}.jpg` : '(saltato)', stato: st.id, view: view.id, zoom13,
            a: viol.a.length, b: viol.b.length, c: viol.c.length, d: viol.d?.length ?? 0,
            warnings: viol.warnings.length,
            dettagli: { a: viol.a.slice(0, 5), b: viol.b.slice(0, 5), c: viol.c.slice(0, 8), d: (viol.d ?? []).slice(0, 8) },
          });
          console.log(`${nomeFile}: a=${viol.a.length} b=${viol.b.length} c=${viol.c.length} d=${viol.d?.length ?? 0} warn=${viol.warnings.length}`);
        }
        await page.close();
      }
    }
  } finally {
    const process = browser.process();
    const closed = await Promise.race([
      browser.close().then(() => true, error => {
        console.warn(`Chromium cleanup failed: ${error.message}`);
        return false;
      }),
      new Promise(resolve => setTimeout(() => resolve(false), 5000)),
    ]);
    if (!closed && process?.exitCode === null) {
      process.kill();
      console.warn('Chromium cleanup timed out; stopped the renderer process.');
    }
    srv.close();
  }

  // ------------------------------------------------------------- report
  let md = `# Render audit — ${new Date().toISOString()}\n\n`;
  md += `Viewport: 411x923 (portrait) e 923x411 (landscape), tema scuro, data finta 2026-11-19, dataset stress-100.\n\n`;
  md += `| Screenshot | Stato | View | Font | a) testo spezzato | b) testo tagliato | c) ellissi/overflow | d) nomi/zero-width/tempi | Warning |\n`;
  md += `|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of report) {
    md += `| ${r.file} | ${r.stato} | ${r.view} | ${r.zoom13 ? '1.3' : '1.0'} | ${r.a} | ${r.b} | ${r.c} | ${r.d} | ${r.warnings} |\n`;
  }
  md += `\n## Dettagli violazioni (prime 5 per categoria)\n\n`;
  for (const r of report) {
    if (!r.dettagli.a.length && !r.dettagli.b.length && !r.dettagli.c.length && !(r.dettagli.d?.length)) continue;
    md += `### ${r.file}\n\n\`\`\`json\n${JSON.stringify(r.dettagli, null, 1)}\n\`\`\`\n\n`;
  }
  md += `\n**Totale violazioni: ${totaleViolazioni}**\n`;
  writeFileSync(AUDIT, md);
  console.log(`\nRENDER-AUDIT.md scritto. Totale violazioni: ${totaleViolazioni}`);
  process.exit(totaleViolazioni > 0 ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(2); });
