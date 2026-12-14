import { describe, expect, it } from 'vitest';
import { validateAdbArgs, PKG, ACTIVITY } from '../../scripts/qa/adb-safe.mjs';

const ok = (args: string[]) => validateAdbArgs(args).ok === true;
const ko = (args: string[]) => validateAdbArgs(args).ok === false;

describe('adb-safe: comandi CONSENTITI', () => {
  const allowed: string[][] = [
    ['devices'],
    ['devices', '-l'],
    ['install', '-r', 'app/build/outputs/apk/debug/app-debug.apk'],
    ['install', '-r', '-d', 'C:/tmp/FINPcoach.apk'],
    ['shell', 'am', 'start', '-n', ACTIVITY],
    ['shell', 'am', 'force-stop', PKG],
    ['shell', 'pidof', PKG],
    ['shell', 'dumpsys', 'meminfo', PKG],
    ['shell', 'dumpsys', 'gfxinfo', PKG],
    ['shell', 'dumpsys', 'gfxinfo', PKG, 'reset'],
    ['shell', 'dumpsys', 'gfxinfo', PKG, 'framestats'],
    ['shell', 'pm', 'list', 'packages'],
    ['shell', 'pm', 'list', 'packages', 'mattia'],
    ['shell', 'pm', 'path', PKG],
    ['shell', 'ls', '/sdcard/Download'],
    ['shell', 'ls', '/sdcard/Download/backup.json'],
    ['logcat', '-d'],
    ['logcat', '-d', '--pid=1234', '*:S', 'chromium:V'],
    ['logcat', '-t', '500', 'FINPcoach:V'],
    ['pull', '/sdcard/Download/FINPcoach_backup_1.json', 'docs/qa/out/b1.json'],
    ['push', 'scripts/qa/out/dataset.json', '/sdcard/Download/FINPcoach_dataset.json'],
    ['forward', 'tcp:9222', `localabstract:webview_devtools_remote_1234`],
    ['forward', '--remove', 'tcp:9222'],
    ['forward', '--list'],
    ['reverse', 'tcp:8080', 'tcp:8080'],
    ['reverse', '--remove', 'tcp:8080'],
    ['reverse', '--remove-all'],
    ['exec-out', 'screencap', '-p'],
    ['shell', 'ps -A'],
    ['shell', 'ps', '-A'],
    ['shell', 'cat /proc/1234/status'],
    ['shell', 'cat /proc/1234/status 2>/dev/null'],
    ['shell', 'cat', '/proc/1234/cmdline'],
  ];
  it.each(allowed)('consente: %j', (...args: string[]) => {
    expect(ok(args)).toBe(true);
  });
});

describe('adb-safe: comandi VIETATI (confinamento)', () => {
  const forbidden: string[][] = [
    // impostazioni di sistema
    ['shell', 'settings', 'put', 'system', 'font_scale', '1.3'],
    ['shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0'],
    ['shell', 'settings', 'put', 'system', 'user_rotation', '1'],
    ['shell', 'settings', 'put', 'secure', 'ui_night_mode', '2'],
    ['shell', 'settings', 'delete', 'system', 'user_rotation'],
    ['shell', 'settings', 'get', 'system', 'font_scale'],
    // dimensioni/densità schermo
    ['shell', 'wm', 'size', '1080x2400'],
    ['shell', 'wm', 'size', 'reset'],
    ['shell', 'wm', 'density', '420'],
    ['shell', 'wm', 'density', 'reset'],
    // cmd / svc
    ['shell', 'cmd', 'statusbar', 'expand'],
    ['shell', 'svc', 'power', 'stayon', 'true'],
    ['shell', 'cmd', 'jobscheduler', 'run', '-f', 'x', '1'],
    // broadcast e avvio componenti non-app
    ['shell', 'am', 'broadcast', '-a', 'android.intent.action.BOOT_COMPLETED'],
    ['shell', 'am', 'start', '-n', 'com.android.settings/.Settings'],
    ['shell', 'am', 'start', '-a', 'android.intent.action.MAIN'],
    ['shell', 'am', 'startservice', '-n', `${PKG}/.Svc`],
    ['shell', 'am', 'kill', PKG],
    // input fisico
    ['shell', 'input', 'tap', '100', '200'],
    ['shell', 'input', 'swipe', '1', '2', '3', '4'],
    ['shell', 'input', 'keyevent', 'KEYCODE_HOME'],
    ['shell', 'input', 'keyevent', '26'],
    ['shell', 'input', 'text', 'ciao'],
    ['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'],
    ['shell', 'input', 'keyevent', 'KEYCODE_BACK'],
    ['shell', 'input', 'motionevent', 'DOWN', '1', '2'],
    // monkey / KEYCODE
    ['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1'],
    // package manager distruttivo
    ['shell', 'pm', 'clear', PKG],
    ['shell', 'pm', 'grant', PKG, 'android.permission.CAMERA'],
    ['shell', 'pm', 'revoke', PKG, 'android.permission.CAMERA'],
    ['shell', 'pm', 'uninstall', PKG],
    ['shell', 'pm', 'disable', PKG],
    ['shell', 'pm', 'install', 'x.apk'],
    // varie vietate
    ['shell', 'setprop', 'debug.foo', '1'],
    ['shell', 'run-as', PKG, 'ls'],
    ['shell', 'su', '-c', 'id'],
    ['shell', 'uiautomator', 'dump', '/sdcard/ui.xml'],
    ['shell', 'sendevent', '/dev/input/event0', '1'],
    ['shell', 'reboot'],
    ['shell', 'svc', 'wifi', 'disable'],
    ['shell', 'settings', 'put', 'global', 'window_animation_scale', '0'],
    // top-level non in whitelist
    ['emulator', '-avd', 'x'],
    ['bugreport'],
    ['jdwp'],
    ['reboot', 'bootloader'],
    ['wait-for-device'],
    ['kill-server'],
    ['root'],
    ['unroot'],
    ['remount'],
    ['reconnect'],
    ['get-state'],
    ['get-serialno'],
    ['get-devpath'],
    // forme ambigue
    [],
    ['shell'],
    ['shell', 'am'],
    ['pull', '/sdcard/Download/x.json'],
    ['push', 'scripts/qa/out/x.json', '/sdcard/Download'],
    ['forward', 'tcp:80', 'localabstract:webview_devtools_remote_1'],
    ['forward', 'tcp:9222', 'tcp:9222'],
    ['reverse', 'tcp:1', 'tcp:2'],
    ['logcat', '-c'],
    ['exec-out', 'screencap'],
    ['exec-out', 'sh', '-c', 'ls'],
    ['install', 'app-debug.apk'],
    ['install', '-r', 'app-debug.zip'],
    ['shell', 'dumpsys', 'battery'],
    ['shell', 'dumpsys', 'meminfo', 'com.other.app'],
    ['shell', 'ls', '/sdcard'],
    ['shell', 'ls', '/sdcard/Download/../../etc'],
    ['pull', '/sdcard/ui.xml', 'docs/qa/ui.xml'],
    ['push', 'package.json', '/sdcard/Download/package.json'],
    ['push', 'scripts/qa/out/x.sh', '/sdcard/Download/x.sh'],
    ['pull', '/sdcard/Download/x.exe', 'docs/qa/x.exe'],
  ];
  it.each(forbidden)('rifiuta: %j', (...args: string[]) => {
    expect(ko(args)).toBe(true);
  });
});
