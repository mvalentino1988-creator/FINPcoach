/**
 * adb-safe — UNICO punto di esecuzione dei comandi adb per il collaudo FINPcoach.
 *
 * Whitelist ESATTA (regex sulle singole argomento, nessuna shell, nessuna pipe):
 *   adb devices [-l]
 *   adb install -r <apk>            (solo file .apk)
 *   adb shell am start -n com.mattia.nuotoparalimpico/.MainActivity
 *   adb shell am force-stop com.mattia.nuotoparalimpico
 *   adb logcat [filtri]             (NO -c: il buffer non si cancella)
 *   adb shell pidof com.mattia.nuotoparalimpico
 *   adb shell dumpsys meminfo|gfxinfo com.mattia.nuotoparalimpico [reset|framestats]
 *   adb shell pm list packages [ filtro ]
 *   adb shell pm path com.mattia.nuotoparalimpico
 *   adb shell ls /sdcard/Download[/<nome>]
 *   adb pull /sdcard/Download/<file> <dest dentro il repo, estensioni ammesse>
 *   adb push <src dentro il repo> /sdcard/Download/<file di prova>
 *   adb forward [--remove] tcp:<porta> localabstract:webview_devtools_remote_<pid>
 *   adb reverse [--remove] tcp:<p> tcp:<p>   (solo forwarding di rete, v. DECISIONI.md)
 *   adb exec-out screencap -p          (sola lettura dei pixel, v. DECISIONI.md)
 *
 * OGNI comando viene registrato in docs/qa/adb-audit.log (data, args, esito).
 *
 * Uso come libreria:
 *   import { adbSafe, validateAdbArgs } from './adb-safe.mjs';
 *   const out = adbSafe(['shell','pidof',PKG]);            // -> string utf8
 *   const png = adbSafe(['exec-out','screencap','-p'], { encoding: 'buffer' });
 *
 * Uso CLI:  node scripts/qa/adb-safe.mjs [--buf] <arg1> <arg2> ...
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PKG = 'com.mattia.nuotoparalimpico';
// Variante QA dello stesso progetto (applicationIdSuffix .qa): stesso codice,
// pacchetto separato per il collaudo. Vedi docs/DECISIONI.md.
export const PKG_QA = 'com.mattia.nuotoparalimpico.qa';
export const PKGS = [PKG, PKG_QA];
export const ACTIVITY = `${PKG}/.MainActivity`;
// Componenti ammessi per `am start -n` (activity dichiarate nel manifest).
export const ACTIVITIES = new Set([
  `${PKG}/.MainActivity`,
  `${PKG}/com.mattia.nuotoparalimpico.MainActivity`,
  `${PKG_QA}/.MainActivity`,
  `${PKG_QA}/com.mattia.nuotoparalimpico.MainActivity`,
]);
export const ADB = process.env.ADB || 'C:/Users/matti/AppData/Local/Android/Sdk/platform-tools/adb.exe';

const QA_DIR = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(QA_DIR, '..', '..');
const AUDIT_LOG = resolve(REPO_ROOT, 'docs', 'qa', 'adb-audit.log');

const RE_PORT = /^tcp:(\d{2,5})$/;
const RE_PORT_NUM = /^\d{2,5}$/;
const RE_SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._()\-]{0,120}$/;
const RE_DEVTOOLS = /^localabstract:webview_devtools_remote_\d+$/;
const RE_APK = /^[A-Za-z0-9][A-Za-z0-9 ._()\-\/\\:]{0,300}\.apk$/i;
const RE_DOWNLOAD = /^\/sdcard\/Download(\/[A-Za-z0-9][A-Za-z0-9 ._()\-]{0,120})?$/;
const RE_PULL_EXT = /\.(json|finpbackup|apk|jpg|jpeg|png|csv|txt|log)$/i;
const RE_PUSH_EXT = /\.(json|finpbackup|csv|txt)$/i;
const RE_PM_FILTER = /^[A-Za-z0-9_.\-]{1,60}$/;
const RE_LOGCAT_ARG = /^[A-Za-z0-9_*.:,=+\- ]{1,80}$/;
const LOGCAT_FLAGS = new Set(['-d', '-v', '-t', '--pid=']);

function portOk(a) {
  const m = RE_PORT.exec(a);
  if (!m) return false;
  const n = Number(m[1]);
  return n >= 1024 && n <= 65535;
}

function inRepo(p) {
  try {
    const real = realpathSync(resolve(REPO_ROOT, p));
    return real === REPO_ROOT || real.startsWith(REPO_ROOT + sep);
  } catch {
    // il file potrebbe non esistere ancora (push): controlla il path risolto
    const abs = resolve(REPO_ROOT, p);
    return abs === REPO_ROOT || abs.startsWith(REPO_ROOT + sep);
  }
}

/**
 * Valida un array di argomenti adb. Ritorna { ok:true } o { ok:false, reason }.
 */
export function validateAdbArgs(args) {
  if (!Array.isArray(args) || args.length === 0) return { ok: false, reason: 'args vuoti' };
  if (args.some(a => typeof a !== 'string' || a.length === 0 || a.includes('\0'))) {
    return { ok: false, reason: 'argomento non valido' };
  }
  const [cmd, ...rest] = args;

  // Vietati esplicitamente (difesa in profondità: la whitelist basta, ma
  // rendiamo esplicito il motivo nel log di audit).
  const joined = args.join(' ');
  if (/\b(settings\s+(put|delete)|wm\s+(size|density)|input\s+(tap|swipe|keyevent|text)|monkey|KEYCODE_|setprop|run-as|am\s+broadcast|shell\s+cmd\b|shell\s+svc\b|pm\s+(clear|grant|revoke|uninstall|disable|install|enable)|uiautomator|sendevent|reboot|root|unroot)\b/.test(joined)) {
    return { ok: false, reason: 'comando vietato dal confinamento' };
  }

  switch (cmd) {
    case 'devices':
      return rest.length === 0 || (rest.length === 1 && rest[0] === '-l')
        ? { ok: true } : { ok: false, reason: 'devices: solo -l' };

    case 'install': {
      // install [-r|-d|-t]... <file.apk> — niente altre opzioni
      const flags = rest.slice(0, -1);
      const file = rest[rest.length - 1];
      if (!file || !RE_APK.test(file)) return { ok: false, reason: 'install: serve un file .apk' };
      if (!flags.includes('-r')) return { ok: false, reason: 'install: serve -r' };
      if (!flags.every(f => ['-r', '-d', '-t', '-g'].includes(f) || /^--user=\d+$/.test(f))) {
        return { ok: false, reason: 'install: opzione non consentita' };
      }
      return { ok: true };
    }

    case 'logcat': {
      // niente -c (cancella il buffer), niente shell, solo filtri/flag semplici
      for (const a of rest) {
        if (a === '-c') return { ok: false, reason: 'logcat: -c non consentito' };
        if (a.startsWith('-')) {
          const flag = a.split('=')[0];
          if (!LOGCAT_FLAGS.has(flag) && flag !== '--pid') {
            return { ok: false, reason: `logcat: flag non consentita ${a}` };
          }
          if (flag === '--pid' && !/^--pid=\d+$/.test(a)) {
            return { ok: false, reason: `logcat: --pid non valido ${a}` };
          }
        } else if (!RE_LOGCAT_ARG.test(a)) {
          return { ok: false, reason: `logcat: filtro non valido ${a}` };
        }
      }
      return { ok: true };
    }

    case 'pull': {
      if (rest.length !== 2) return { ok: false, reason: 'pull: servono src e dest' };
      const [src, dst] = rest;
      if (!RE_DOWNLOAD.test(src) || src.endsWith('/')) return { ok: false, reason: 'pull: src deve essere /sdcard/Download/<file>' };
      if (!RE_PULL_EXT.test(src)) return { ok: false, reason: 'pull: estensione non ammessa' };
      if (!inRepo(dst)) return { ok: false, reason: 'pull: dest fuori dal repo' };
      return { ok: true };
    }

    case 'push': {
      if (rest.length !== 2) return { ok: false, reason: 'push: servono src e dest' };
      const [src, dst] = rest;
      // solo file generati dalle procedure QA (dataset, backup di prova)
      if (!/^(scripts\/qa\/out|docs\/qa|scripts\/qa\/shots)\//.test(src.replace(/\\/g, '/'))) {
        return { ok: false, reason: 'push: src deve essere in scripts/qa/out, docs/qa o scripts/qa/shots' };
      }
      if (!inRepo(src)) return { ok: false, reason: 'push: src fuori dal repo' };
      if (!RE_DOWNLOAD.test(dst) || dst.endsWith('/')) return { ok: false, reason: 'push: dest deve essere /sdcard/Download/<file>' };
      const base = dst.split('/').pop();
      if (!RE_SAFE_NAME.test(base) || !RE_PUSH_EXT.test(base)) {
        return { ok: false, reason: 'push: nome file di prova non valido' };
      }
      return { ok: true };
    }

    case 'forward': {
      if (rest.length === 1 && rest[0] === '--list') return { ok: true };
      if (rest.length === 2 && rest[0] === '--remove' && portOk(rest[1])) return { ok: true };
      if (rest.length === 2 && portOk(rest[0]) && RE_DEVTOOLS.test(rest[1])) return { ok: true };
      return { ok: false, reason: 'forward: solo tcp:<porta> -> webview_devtools_remote_<pid>' };
    }

    case 'reverse': {
      // Forward di rete locale per import via HTTP (scripts/qa/fase02-*).
      // Non modifica il sistema: solo instrada una porta del device al PC.
      if (rest.length === 2 && portOk(rest[0]) && portOk(rest[1])) return { ok: true };
      if (rest.length === 2 && rest[0] === '--remove' && portOk(rest[1])) return { ok: true };
      if (rest.length === 1 && rest[0] === '--remove-all') return { ok: true };
      return { ok: false, reason: 'reverse: solo tcp:<p> tcp:<p>, --remove tcp:<p>, --remove-all' };
    }

    case 'exec-out': {
      // Solo screencap -p (lettura pixel). Niente shell, niente rm, niente cat.
      return rest.length === 2 && rest[0] === 'screencap' && rest[1] === '-p'
        ? { ok: true } : { ok: false, reason: 'exec-out: solo screencap -p' };
    }

    case 'shell': {
      const [sub, ...srest] = rest;
      if (sub === 'am') {
        if (srest.length === 3 && srest[0] === 'start' && srest[1] === '-n' && ACTIVITIES.has(srest[2])) return { ok: true };
        if (srest.length === 2 && srest[0] === 'force-stop' && PKGS.includes(srest[1])) return { ok: true };
        return { ok: false, reason: 'am: solo start -n <componente app> e force-stop <pkg>' };
      }
      if (sub === 'pidof' && srest.length === 1 && PKGS.includes(srest[0])) return { ok: true };
      if (sub === 'dumpsys') {
        const svc = srest[0];
        if ((svc === 'meminfo' || svc === 'gfxinfo') && PKGS.includes(srest[1])) {
          const extra = srest.slice(2);
          if (svc === 'meminfo') return extra.length === 0 ? { ok: true } : { ok: false, reason: 'dumpsys meminfo: niente argomenti extra' };
          return extra.every(a => ['reset', 'framestats'].includes(a)) ? { ok: true } : { ok: false, reason: 'dumpsys gfxinfo: solo reset|framestats' };
        }
        return { ok: false, reason: 'dumpsys: solo meminfo|gfxinfo <pkg>' };
      }
      if (sub === 'pm') {
        if (srest[0] === 'list' && srest[1] === 'packages' && srest.slice(2).every(a => RE_PM_FILTER.test(a))) return { ok: true };
        if (srest.length === 2 && srest[0] === 'path' && PKGS.includes(srest[1])) return { ok: true };
        return { ok: false, reason: 'pm: solo list packages e path <pkg>' };
      }
      if (sub === 'ls') {
        return srest.length >= 1 && srest.length <= 2 && srest.every(a => RE_DOWNLOAD.test(a))
          ? { ok: true } : { ok: false, reason: 'ls: solo /sdcard/Download[/<nome>]' };
      }
      // Letture diagnostiche pure (nessun effetto): usate da fase02 per la
      // stima PSS dei processi dell'app. Documentate in DECISIONI.md.
      // `rest.join(' ')` copre sia la forma a più argomenti sia quella con
      // l'intero comando in un'unica stringa (uso adb shell).
      const full = rest.join(' ');
      if (/^ps( -A|-ef)?$/.test(full)) return { ok: true };
      if (/^cat \/proc\/\d+\/(status|stat|cmdline)( 2>\/dev\/null)?$/.test(full)) return { ok: true };
      return { ok: false, reason: `shell ${sub}: non consentito` };
    }

    default:
      return { ok: false, reason: `comando adb "${cmd}" non in whitelist` };
  }
}

function audit(args, esito, extra = '') {
  try {
    appendFileSync(AUDIT_LOG, `${new Date().toISOString()}\t${esito}\t${args.join(' ')}${extra ? '\t' + extra : ''}\n`);
  } catch { /* audit best-effort */ }
}

/**
   Esegue adb se e solo se args supera la whitelist. Ritorna stdout.
   encoding: 'utf8' (default) o 'buffer' per output binari (screencap). */
export function adbSafe(args, opts = {}) {
  const v = validateAdbArgs(args);
  if (!v.ok) {
    audit(args, 'RIFIUTATO', v.reason);
    throw new Error(`adb-safe: ${v.reason} [${args.join(' ')}]`);
  }
  const encoding = opts.encoding === 'buffer' ? undefined : 'utf8';
  try {
    const out = execFileSync(ADB, args, {
      encoding,
      timeout: opts.timeout ?? 120000,
      maxBuffer: opts.maxBuffer ?? 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    audit(args, 'OK');
    return out;
  } catch (e) {
    audit(args, 'ERRORE', String(e.message).slice(0, 200));
    throw e;
  }
}

// ---------------- CLI ----------------
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const argv = process.argv.slice(2);
  const buf = argv[0] === '--buf';
  const args = buf ? argv.slice(1) : argv;
  try {
    const out = adbSafe(args, { encoding: buf ? 'buffer' : 'utf8' });
    if (buf && Buffer.isBuffer(out)) process.stdout.write(out);
    else process.stdout.write(String(out ?? ''));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
