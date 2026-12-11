#!/usr/bin/env node
// FASE 3.4 — Ritardo tocco->lap misurato DENTRO la pagina.
// window.__tapDelays (popolato da CronometroVasca) contiene per ogni lap
// {id, delay} con delay = istante dominio - event.timeStamp del tocco.
// Uso: dopo una sessione con tocchi, `node scripts/qa/fase03-tap-delay.mjs`
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';
const PKG = 'com.mattia.nuotoparalimpico';
const adb = a => execFileSync(ADB, a, { encoding: 'utf8' });
const pid = adb(['shell', 'pidof', PKG]).trim().split(/\s+/)[0];
adb(['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const page = (await browser.pages()).find(p => p.url().includes('index.html')) || (await browser.pages())[0];
const res = await page.evaluate(() => {
  const arr = (window.__tapDelays || []).map(d => d.delay);
  arr.sort((a, b) => a - b);
  const q = p => arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] : null;
  return {
    n: arr.length,
    p50: q(0.5), p90: q(0.9), p95: q(0.95), p99: q(0.99),
    max: arr.length ? arr[arr.length - 1] : null,
    min: arr.length ? arr[0] : null,
    media: arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null,
  };
});
console.log(JSON.stringify(res, null, 2));
await browser.disconnect();
