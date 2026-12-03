#!/usr/bin/env node
/**
 * Genera il dataset di stress (NON committato, in scripts/qa/out/).
 *
 * Uso: node scripts/qa/gen-stress.mjs [--seme N] [--atleti N] [--stagioni S] [--presenti P] [--out NOME]
 *   --atleti N    numero di atleti            (default 100)
 *   --stagioni S  stagioni (1 = solo attiva; >1 = storico con log+tempi)  (default 1)
 *   --presenti P  presenti attesi nel giorno di prova                     (default 48)
 *   --out NOME    prefisso file output (default stress-100 o stress-NxS)
 *
 * Deterministico: stessi parametri => JSON identico byte per byte.
 * Output: <out>.json, <out>-manifest.json, <out>-cifrato.finpbackup.
 */
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { webcrypto, getRandomValues } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = join(root, 'scripts', 'qa', 'out');
mkdirSync(outDir, { recursive: true });

function arg(nome, fallback) {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const semeArg = arg('--seme', null);
const seme = semeArg != null ? parseInt(semeArg, 10) : undefined;
const livello = arg('--livello', null); // L1 | L2 | L3
const atleti = parseInt(arg('--atleti', '100'), 10);
const stagioni = parseInt(arg('--stagioni', '1'), 10);
const presenti = parseInt(arg('--presenti', '48'), 10);
const oggiProva = arg('--oggi', null);
const outName = arg('--out', null);

// Livelli di stress (FASE 2.1): preset deterministici, sovrascrivibili
// con i flag atomici qui sotto.
const PRESET = {
  // "pesante": ~300 atleti, 3 stagioni, ~60k log, ~15k+ tempi, 40 gare, ~20k iscrizioni
  L1: { atleti: 300, stagioni: 3, gare: 70, iscrProb: 0.95, logKeep: 0.45, tempiMin: 10, tempiMax: 90, assenzePeriodiMax: 3 },
  // "estremo": ~500 atleti, 8 stagioni, ~300k log, ~60k+ tempi, 2000 assenze,
  // condizioni per tutti, note da 10.000 caratteri, 60 gare
  L2: { atleti: 500, stagioni: 8, gare: 60, iscrProb: 0.9, logKeep: 0.5, tempiMin: 20, tempiMax: 60, assenzePeriodiMax: 7, condizioniTutte: true, noteLunghe: 40 },
  // "avverso": dati strani ma validi (nomi/etichette ai limiti)
  L3: { atleti: 150, stagioni: 2, gare: 20, iscrProb: 0.2, logKeep: 0.8, caos: true },
}[livello] ?? {};

const opzioni = {
  atleti: parseInt(arg('--atleti', String(PRESET.atleti ?? atleti)), 10),
  stagioni: parseInt(arg('--stagioni', String(PRESET.stagioni ?? stagioni)), 10),
  presenti,
  ...(oggiProva ? { oggiProva } : {}),
};
for (const k of ['gare', 'iscrProb', 'tempiMin', 'tempiMax', 'logKeep', 'assenzePeriodiMax', 'noteLunghe']) {
  const v = arg(`--${k}`, PRESET[k] != null ? String(PRESET[k]) : null);
  if (v != null) opzioni[k] = k === 'iscrProb' || k === 'logKeep' ? parseFloat(v) : parseInt(v, 10);
}
for (const k of ['condizioniTutte', 'caos']) {
  const v = arg(`--${k}`, PRESET[k] ? '1' : null);
  if (v != null) opzioni[k] = v === '1' || v === 'true';
}

const tag = outName ?? (livello ? `stress-${livello.toLowerCase()}` : ((opzioni.atleti === 100 && opzioni.stagioni === 1 && opzioni.presenti === 48)
  ? 'stress-100'
  : `stress-${opzioni.atleti}x${opzioni.stagioni}${opzioni.presenti !== 48 ? `-p${opzioni.presenti}` : ''}`));

// Bundle del core TS (importa src/domain + JSON) in un modulo ESM temporaneo.
const bundlePath = join(outDir, '.gen-stress.bundle.mjs');
await build({
  entryPoints: [join(root, 'scripts', 'qa', 'gen-stress-core.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundlePath,
  logLevel: 'silent',
});

const { generaDatasetStress, SEME_DEFAULT } = await import(pathToFileURL(bundlePath).href);
const { backup, manifest } = generaDatasetStress(seme ?? SEME_DEFAULT, opzioni);

const json = JSON.stringify(backup, null, 2);
writeFileSync(join(outDir, `${tag}.json`), json, 'utf8');
writeFileSync(join(outDir, `${tag}-manifest.json`), JSON.stringify(manifest, null, 2), 'utf8');

// Backup cifrato (.finpbackup): AES-GCM-256 + PBKDF2-SHA256, come src/lib/backupCrypto.ts.
const PASSWORD = 'qa-test-2026';
const PBKDF2_ITER = 100_000;
const subtle = webcrypto.subtle;
const te = new TextEncoder();
const b64 = (buf) => Buffer.from(buf).toString('base64');
const salt = getRandomValues(new Uint8Array(16));
const iv = getRandomValues(new Uint8Array(12));
const baseKey = await subtle.importKey('raw', te.encode(PASSWORD), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' },
  baseKey,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt']
);
const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(json));
const cifrato = JSON.stringify({
  tipo: 'finpcoach-backup-cifrato',
  v: 1,
  kdf: 'PBKDF2-SHA256',
  iter: PBKDF2_ITER,
  salt: b64(salt),
  iv: b64(iv),
  data: b64(ct),
});
writeFileSync(join(outDir, `${tag}-cifrato.finpbackup`), cifrato, 'utf8');

const kb = (s) => (Buffer.byteLength(s, 'utf8') / 1024).toFixed(1);
console.log(`${tag}.json: ${kb(json)} KiB`);
console.log(`${tag}-cifrato.finpbackup: ${kb(cifrato)} KiB`);
console.log(`manifest: ${JSON.stringify(manifest.conteggi)}`);
console.log(`giorno prova: ${JSON.stringify(manifest.giornoProva)}`);
