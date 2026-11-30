#!/usr/bin/env node
/**
 * Screenshot delle schermate principali sulla .qa via CDP + screencap adb.
 * Uso: node scripts/qa/grafica-shots.mjs <sottodir> [schermate...]
 *   es. node scripts/qa/grafica-shots.mjs prima2
 *        node scripts/qa/grafica-shots.mjs dopo2 oggi squadra
 */
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const SUB = process.argv[2] || 'shots';
const ONLY = process.argv.slice(3);
const OUT = join(root, 'docs', 'qa', 'grafica', SUB);
const TMP = join(root, 'docs', 'qa', 'grafica', 'shots');
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  { id: 'oggi', dark: true, light: true, steps: [{ js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'oggi'}))` }] },
  { id: 'squadra', dark: true, light: true, steps: [{ js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'squadra'}))` }] },
  { id: 'scheda-atleta', dark: true, steps: [
    { js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'squadra'}))` },
    { js: `document.querySelector('.overflow-y-auto [role="button"]')?.click()`, wait: 1500 },
  ]},
  { id: 'piano', dark: true, light: true, steps: [{ js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'piano'}))` }] },
  { id: 'regia', dark: true, light: true, steps: [
    { js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'vasca'}))` },
    { js: `window.dispatchEvent(new CustomEvent('finp:vasca-vista',{detail:'regia'}))`, wait: 1000 },
  ]},
  { id: 'cronometro', dark: true, light: true, steps: [
    { js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'vasca'}))` },
    { js: `window.dispatchEvent(new CustomEvent('finp:vasca-vista',{detail:'cronometro'}))`, wait: 800 },
  ]},
  { id: 'dati', dark: true, steps: [
    { js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'altro'}))` },
    { js: `document.getElementById('tab-dati')?.click()`, wait: 1200 },
  ]},
  { id: 'fonti', dark: true, steps: [
    { js: `window.dispatchEvent(new CustomEvent('finp:navigate',{detail:'altro'}))` },
    { js: `document.getElementById('tab-fonti')?.click()`, wait: 1200 },
  ]},
];

import { spawnSync } from 'node:child_process';
function capture(name) {
  const png = join(TMP, `${name}.png`);
  const res = spawnSync(ADB, ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(png, res.stdout);
  // comprimi con PIL se disponibile
  try {
    const py = `import sys;from PIL import Image;im=Image.open(r"${png.replace(/\\/g,'/')}").convert('RGB');im.save(r"${join(OUT, name + '.jpg').replace(/\\/g,'/')}",'JPEG',quality=72,optimize=True)`;
    execFileSync('python', ['-c', py]);
  } catch {
    execFileSync('cp', [png, join(OUT, name + '.png')]);
  }
  console.log('  shot', name);
}

async function main() {
  const browser = await puppeteer.connect({ browserURL: CDP_URL, defaultViewport: null });
  const pages = await browser.pages();
  const page = pages.find((p) => p.url().includes('index.html')) || pages[0];
  await page.bringToFront();

  for (const s of SHOTS) {
    if (ONLY.length && !ONLY.includes(s.id)) continue;
    const variants = [];
    if (s.dark) variants.push('dark');
    if (s.light) variants.push('light');
    for (const variant of variants) {
      // tema: la classe .dark su <html> basta per lo screenshot
      await page.evaluate((v) => {
        const dark = v === 'dark';
        document.documentElement.classList.toggle('dark', dark);
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      }, variant);
      for (const st of s.steps) {
        await page.evaluate(st.js).catch(() => {});
        await sleep(st.wait ?? 1200);
      }
      await sleep(600);
      const name = variants.length > 1 ? `${s.id}-${variant}` : s.id;
      capture(name);
    }
  }
  await browser.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
