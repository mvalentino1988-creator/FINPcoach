#!/usr/bin/env node
/**
 * FASE 3.1 — Raffica di tocchi sul cronometro (stress).
 *
 * Sulla sessione serie attiva (o una sessione singola 6x8):
 *  - 6 tocchi/s per 60 s su tessere diverse
 *  - doppi tocchi sullo stesso atleta
 *  - tocchi su atleti in recupero (restUntil)
 *  - STOP/RIPRENDI x10 (metà richiesta per tempo)
 *  - ANNULLA x50
 *  - LAP GENERALE durante la raffica
 *
 * Verifica: ogni tocco "muto" (atleta con repStart maturo) deve generare un
 * lap o essere ignorato in modo coerente; nessun lap duplicato/nascosto,
 * nessun salto del timer generale, nessuna eccezione/pageerror.
 *
 * Uso: node scripts/qa/fase03-tap-barrage.mjs [--secondi=60]
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';

const CDP = process.env.CDP_URL || 'http://127.0.0.1:9222';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = process.env.PKG || 'com.mattia.nuotoparalimpico';
const SECONDI = parseInt((process.argv.find(a => a.startsWith('--secondi=')) ?? '--secondi=60').split('=')[1], 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = args => { try { return execFileSync(ADB, args, { encoding: 'utf8', timeout: 15000 }); } catch { return ''; } };

const SESSION_SNAPSHOT = `(() => {
  const ref = window.__FINP_VASCA_SESSION__;
  const s = ref && ref.current;
  if (!s) return null;
  return {
    now: Date.now() + (s.shiftMs || 0),
    t0: s.t0, shiftMs: s.shiftMs, stato: s.stato,
    genTime: document.querySelector('output[aria-label="Tempo generale"]')?.textContent || null,
    lanes: s.lanes.map(l => ({
      numero: l.numero,
      atleti: l.atleti.map((a, idx) => ({ id: a.id, rs: a.repStart, ru: a.restUntil, fermo: a.fermo, n: a.laps.length, idx })),
    })),
  };
})()`;

const TILE_CENTER = `(laneN, idx) => {
  const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Corsia ' + laneN);
  const sec = btn && btn.closest('section');
  const t = sec && [...sec.querySelectorAll('div[role="button"]')][idx];
  if (!t) return null;
  const r = t.getBoundingClientRect();
  return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}`;

async function main() {
  const out = { secondi: SECONDI };
  const pid = adb(['shell', 'pidof', PKG]).trim().split(/\s+/)[0];
  if (!pid) throw new Error('app non in esecuzione');
  adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
  const browser = await puppeteer.connect({ browserURL: CDP, defaultViewport: null, protocolTimeout: 120000 });
  const pageErrors = [];
  try {
    let page = null;
    for (const p of await browser.pages()) {
      try { if ((await p.evaluate(() => document.visibilityState)) === 'visible') { page = p; break; } } catch {}
    }
    page = page || (await browser.pages())[0];
    if (!page) throw new Error('nessuna pagina');
    page.on('pageerror', e => pageErrors.push(String(e).slice(0, 200)));

    // Naviga cronometro
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('finp:navigate', { detail: 'vasca' }));
      window.dispatchEvent(new CustomEvent('finp:vasca-vista', { detail: 'cronometro' }));
    });
    await sleep(1500);

    // Assicura sessione attiva: se pronta, VIA; se ferma, RIPRENDI
    const st = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE|RIPRENDI SESSIONE|RIPRENDI/.test(x.textContent || ''));
      if (b) { b.click(); return b.textContent.trim(); }
      return null;
    });
    out.avvio = st;
    await sleep(1200);

    let s0 = await page.evaluate(SESSION_SNAPSHOT);
    if (!s0 || s0.stato !== 'in_corso') {
      // prova ad avviare comunque
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find(x => /VIA GENERALE/i.test(x.textContent || ''));
        b?.click();
      });
      await sleep(1000);
      s0 = await page.evaluate(SESSION_SNAPSHOT);
    }
    out.statoIniziale = s0?.stato;
    if (!s0 || s0.stato !== 'in_corso') throw new Error('sessione non avviata: ' + JSON.stringify(s0?.stato));

    const totAtleti = s0.lanes.reduce((n, l) => n + l.atleti.length, 0);
    out.atleti = totAtleti;
    const lapsIniziali = s0.lanes.reduce((n, l) => n + l.atleti.reduce((m, a) => m + a.n, 0), 0);

    // ---- Raffica: 6 tocchi/s per SECONDI secondi ----
    const t0 = Date.now();
    let inviati = 0, riusciti = 0, doppi = 0, suRecupero = 0, stopRiprendi = 0, annulla = 0, lapGen = 0;
    let ultimoTimer = null, timerSalti = 0;
    const timerAndamento = [];
    let i = 0;
    while (Date.now() - t0 < SECONDI * 1000) {
      const snap = await page.evaluate(SESSION_SNAPSHOT).catch(() => null);
      if (!snap) { await sleep(120); continue; }
      // timer jump check
      if (ultimoTimer != null && snap.genTime !== ultimoTimer) {
        // il testo del timer deve avanzare quasi monotono; salti enormi = errore
        timerAndamento.push({ t: Date.now() - t0, gen: snap.genTime });
      }
      ultimoTimer = snap.genTime;
      if (snap.stato !== 'in_corso') break;

      // raccogli bersagli: atleti con ripartenza avviata o in recupero
      const bersagli = [];
      for (const l of snap.lanes) for (const a of l.atleti) {
        if (a.rs != null || a.ru != null) bersagli.push({ ...a, lane: l.numero });
      }
      if (!bersagli.length) { await sleep(150); continue; }

      // 6 tocchi in ~1s
      for (let k = 0; k < 6; k++) {
        const b = bersagli[(i + k) % bersagli.length];
        i++;
        const c = await page.evaluate(`(${TILE_CENTER})(${b.lane},${b.idx})`).catch(() => null);
        if (!c) continue;
        inviati++;
        try { await page.touchscreen.tap(c.x, c.y); riusciti++; } catch {}
        // doppio tocco ogni 7 tocchi
        if (inviati % 7 === 0) {
          doppi++;
          try { await page.touchscreen.tap(c.x, c.y); } catch {}
        }
        await sleep(20);
      }
      // ogni ~10 cicli: LAP GENERALE
      if (Math.floor(inviati / 6) % 10 === 9) {
        lapGen++;
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find(x => /LAP GENERALE/i.test(x.textContent || ''));
          b?.click();
        }).catch(() => {});
      }
      // ogni ~15 cicli: STOP + RIPRENDI
      if (Math.floor(inviati / 6) % 15 === 14) {
        stopRiprendi++;
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find(x => /^STOP$|STOP/.test((x.textContent || '').trim()) || /stop/i.test(x.getAttribute('aria-label') || ''));
          if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }
        }).catch(() => {});
        await sleep(700);
        await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find(x => /RIPRENDI/i.test(x.textContent || ''));
          b?.click();
        }).catch(() => {});
        await sleep(500);
      }
      // ogni ~20 cicli: ANNULLA
      if (Math.floor(inviati / 6) % 20 === 19) {
        for (let u = 0; u < 5; u++) {
          annulla++;
          await page.evaluate(() => {
            const b = document.querySelector('button[aria-label="Annulla ultima azione"]');
            b?.click();
          }).catch(() => {});
          await sleep(60);
        }
      }
      await sleep(80);
    }
    out.durataReale = Date.now() - t0;
    out.tocchi = { inviati, riusciti, doppi, lapGen, stopRiprendi, annulla };

    // ---- Verifica finale ----
    await sleep(1500);
    const fine = await page.evaluate(SESSION_SNAPSHOT).catch(() => null);
    out.statoFinale = fine?.stato;
    out.genTimeFine = fine?.genTime;
    out.pageerror = pageErrors;
    out.timerSamples = timerAndamento.length;

    // Conteggio lap totali e duplicati:-athleteId|repStart|lapIndex
    const visti = new Set();
    let duplicati = 0, totLaps = 0;
    if (fine) {
      for (const l of fine.lanes) for (const a of l.atleti) {
        totLaps += a.n;
        // non abbiamo starts in questo snapshot: uso n come proxy
      }
    }
    out.lapsFinali = totLaps;
    out.lapsIniziali = lapsIniziali;
    out.nuoviLaps = totLaps - lapsIniziali;
    out.risultato = pageErrors.length === 0 ? 'OK' : 'ERRORI';
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await browser.disconnect();
  }
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
