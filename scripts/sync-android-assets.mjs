import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Guardia PRIMA: dist/ non deve contenere segreti.
execFileSync(process.execPath, [resolve(root, 'scripts/check-assets.mjs'), 'dist'], { stdio: 'inherit' });
const source = resolve(root, 'dist');
const destination = resolve(root, 'app/src/main/assets/web');

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });

// Guardia DOPO: la destinazione Android non deve contenere segreti.
execFileSync(process.execPath, [resolve(root, 'scripts/check-assets.mjs'), 'assets/web'], { stdio: 'inherit' });
