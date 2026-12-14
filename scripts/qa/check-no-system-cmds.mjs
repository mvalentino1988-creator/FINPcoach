#!/usr/bin/env node
/**
 * check-no-system-cmds — controllo di repo per il CONFINAMENTO sul dispositivo.
 *
 * Fallisce (exit 1) se in scripts/, package.json o docs/qa compaiono comandi
 * vietati dal regolamento di collaudo, FUORI da adb-safe.mjs (che è l'unico
 * punto ammesso per le stringhe dei pattern).
 *
 * Uso: npm run qa:confinamento
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

// File che CONTENGONO i pattern per definizione (non sono eseguiti come comandi)
const SELF_EXEMPT = new Set([
  'scripts/qa/adb-safe.mjs',
  'scripts/qa/check-no-system-cmds.mjs',
]);

// Estensioni scandite come "codice eseguibile" (documenti .md dei report
// possono citare i comandi storici senza violare il confinamento).
const CODE_EXT = /\.(mjs|cjs|js|jsx|ts|tsx|sh|bash|ps1|bat|cmd|json|ya?ml)$/i;

const PATTERNS = [
  { name: 'settings put/delete', re: /\bsettings\s+(put|delete)\b/ },
  { name: 'wm size/density', re: /\bwm\s+(size|density)\b/ },
  { name: 'input tap/swipe/keyevent/text/...', re: /\binput\s+(tap|swipe|keyevent|text|motionevent|roll|press)\b/ },
  { name: 'KEYCODE_', re: /\bKEYCODE_[A-Z_]+\b/ },
  { name: 'monkey', re: /\bmonkey\s+-p\b|\bmonkey\b[^\n]*android\.intent\.category/ },
  { name: 'am broadcast', re: /\bam\s+broadcast\b/ },
  { name: 'am start non-app', re: /\bam\s+start\b(?![^\n]*com\.mattia\.nuotoparalimpico)/ },
  { name: 'pm clear/grant/revoke/uninstall/disable/install', re: /\bpm\s+(clear|grant|revoke|uninstall|disable|install|enable)\b/ },
  { name: 'shell cmd/svc', re: /\bshell\s+(cmd|svc)\b|\badb\s+shell\s+(cmd|svc)\b/ },
  { name: 'setprop', re: /\bsetprop\b/ },
  { name: 'run-as', re: /\brun-as\b/ },
  { name: 'su/root adb', re: /\b(adb\s+(root|unroot|remount)\b|shell\s+(su|root|unroot|remount)\b)/ },
  { name: 'uiautomator dump', re: /\buiautomator\b/ },
  { name: 'sendevent', re: /\bsendevent\b/ },
  { name: 'reboot', re: /\badb\s+reboot\b|\bshell\s+reboot\b/ },
  { name: 'schermo/sysui', re: /\bsvc\s+(power|wifi|data|usb|nfc)\b|\bcmd\s+(statusbar|notification|power|wifi)\b/ },
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (['node_modules', '.git', 'out', 'shots', 'dist', 'build', 'grafica'].includes(name)) continue;
      yield* walk(p);
    } else if (CODE_EXT.test(name)) {
      yield p;
    }
  }
}

const targets = [];
for (const sub of ['scripts', 'docs/qa']) {
  const abs = join(ROOT, sub);
  try { for (const f of walk(abs)) targets.push(f); } catch { /* dir assente */ }
}
targets.push(join(ROOT, 'package.json'));

const violations = [];
for (const file of targets) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');
  if (SELF_EXEMPT.has(rel)) continue;
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { continue; }
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    for (const { name, re } of PATTERNS) {
      if (re.test(line)) {
        violations.push({ file: rel, line: i + 1, pattern: name, text: line.trim().slice(0, 160) });
      }
    }
  });
}

if (violations.length) {
  console.error(`check-no-system-cmds: ${violations.length} violazioni di confinamento:`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}  [${v.pattern}]  ${v.text}`);
  }
  console.error('\nMigrare a CDP dentro la WebView o passare da scripts/qa/adb-safe.mjs.');
  process.exit(1);
}
console.log('check-no-system-cmds: OK — nessun comando di sistema vietato negli script.');
