#!/usr/bin/env node
/* Guardia permanente sugli asset di build.
   Fallisce (exit 1) se in dist/ o app/src/main/assets/web/ trova:
   - una chiave API Firebase reale (AIza + 20+ caratteri)
   - il dominio Firebase del progetto (sottodomini firebaseapp.com / web.app)
     fuori dal chunk vendor-firebase (che contiene solo testo SDK di aiuto)
   - file .env / .env.*
   Uso: node scripts/check-assets.mjs  (chiamato da postbuild, sync-assets, pre-commit) */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Argomento opzionale: controlla solo una sotto-cartella (es. "dist").
const only = process.argv[2];
const targets = [
  resolve(root, 'dist'),
  resolve(root, 'app/src/main/assets/web'),
].filter((t) => !only || t.endsWith(only));

/* Niente regex con classe ripetuta prima di un letterale: su file minificati
   da MB il backtracking e' O(n^2) e la guardia si blocca. Si usa includes()
   (cerca il letterale) e si valida solo i rari candidati. */
const API_KEY_RE = /AIza[0-9A-Za-z_\-]{20,}/;
function findFirebaseHost(content) {
  for (const needle of ['firebaseapp.com', '.web.app']) {
    let idx = content.indexOf(needle);
    while (idx !== -1) {
      // niente backtracking: si espande a sinistra di caratteri minuscoli/digit/-
      let start = idx;
      while (start > 0 && /[a-z0-9-]/i.test(content[start - 1])) start--;
      const host = content.slice(start, idx + needle.length);
      if (/[a-z0-9-]+\./i.test(host)) return host;
      idx = content.indexOf(needle, idx + 1);
    }
  }
  return null;
}
const ENV_FILE_RE = /(^|[/\\])\.env(\..*)?$/;
const TEXT_EXT = /\.(js|mjs|cjs|html|css|json|txt|map|svg|webmanifest)$/i;

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const violations = [];

for (const target of targets) {
  for (const file of walk(target)) {
    const rel = relative(root, file);
    if (ENV_FILE_RE.test(file)) {
      violations.push(`${rel}: file .env negli asset`);
      continue;
    }
    if (!TEXT_EXT.test(file)) continue;
    // Il chunk vendor-firebase e' codice SDK: "firebaseapp.com" compare solo
    // come testo di aiuto, mai come configurazione. Le chiavi AIza NON sono
    // mai ammesse da nessuna parte.
    const isVendorFirebase = /vendor-firebase-[^/\\]+\.js$/.test(file);
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    if (process.env.CHECK_ASSETS_DEBUG) console.error('scan', rel);
    if (content.includes('AIza') && API_KEY_RE.test(content)) {
      violations.push(`${rel}: chiave API Firebase (AIza…) rilevata`);
    }
    if (!isVendorFirebase) {
      const host = content.includes('firebaseapp.com') || content.includes('.web.app')
        ? findFirebaseHost(content)
        : null;
      if (host) violations.push(`${rel}: dominio Firebase (${host})`);
    }
  }
}

if (violations.length > 0) {
  console.error('check-assets: TROVATI SECRETI NEGLI ASSET DI BUILD');
  for (const v of violations) console.error('  - ' + v);
  console.error('Rigenera con build pulita (senza .env / VITE_FIREBASE_*).');
  process.exit(1);
}
console.log('check-assets: OK — nessun segreto negli asset.');
