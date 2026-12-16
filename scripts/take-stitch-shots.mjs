import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, 'dist');
const OUT = join(root, 'stitch-screenshots');
const DATASET = join(root, 'scripts', 'qa', 'out', 'stress-100.json');
const PORT = 4173;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};

async function serveDist() {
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

async function main() {
  if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
  if (!existsSync(DATASET)) {
    console.error('Dataset stress-100.json non trovato. Esegui prima npm run build.');
    process.exit(1);
  }

  const dataset = JSON.parse(readFileSync(DATASET, 'utf8'));
  const bk = dataset.backup ?? dataset;

  console.log('Avvio server locale su dist/...');
  const server = await serveDist();

  let executablePath = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].find(existsSync);

  let args = ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'];
  if (!executablePath) {
    executablePath = await chromium.executablePath();
    args = [...chromium.args, ...args];
  }

  console.log('Avvio browser headless (390x844)...');
  const browser = await puppeteer.launch({ args, executablePath, headless: 'shell' });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });

  await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'networkidle0' });

  await page.evaluate((data) => {
    localStorage.setItem('finp_onboarded', 'true');
    localStorage.setItem('finp_vasca_resume_asked', 'true');
    localStorage.setItem('finp_atleti', JSON.stringify(data.atleti || []));
    localStorage.setItem('finp_stagione', JSON.stringify(data.stagione || {}));
    localStorage.setItem('finp_impostazioni', JSON.stringify(data.impostazioni || {}));
    localStorage.setItem('finp_condizioni', JSON.stringify(data.condizioni || []));
    localStorage.setItem('finp_assenze', JSON.stringify(data.assenze || []));
    localStorage.setItem('finp_tempi', JSON.stringify(data.tempi || []));
    localStorage.setItem('finp_log_sedute', JSON.stringify(data.logSedute || []));
    localStorage.setItem('finp_gare', JSON.stringify(data.gare || []));
    localStorage.setItem('finp_macrocicli', JSON.stringify(data.macrocicli || []));
    localStorage.setItem('finp_mesocicli', JSON.stringify(data.mesocicli || []));
    localStorage.setItem('finp_microcicli', JSON.stringify(data.microcicli || []));
    localStorage.setItem('finp_chiusure', JSON.stringify(data.chiusure || []));
    window.location.reload();
  }, bk);

  await page.waitForNavigation({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));

  const shots = [
    { name: '01-oggi-cockpit.png' },
    { name: '02-vasca-hub.png', tab: 'Vasca' },
    { name: '03-vasca-cronometro.png', clickText: 'Cronometro' },
    { name: '04-vasca-regia.png', clickText: 'Regia' },
    { name: '05-squadra-lista.png', tab: 'Squadra' },
    { name: '06-squadra-dettaglio.png', clickSelector: '.ds-bento-card, article' },
    { name: '07-piano-stagione.png', tab: 'Piano' },
    { name: '08-seduta-lavagna.png', clickText: 'Lavagna' },
  ];

  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    try {
      if (s.tab) {
        const buttons = await page.$$('button, nav button');
        for (const b of buttons) {
          const t = await page.evaluate(el => el.textContent, b);
          if (t && t.includes(s.tab)) { await b.click(); break; }
        }
      } else if (s.clickText) {
        const buttons = await page.$$('button');
        for (const b of buttons) {
          const t = await page.evaluate(el => el.textContent, b);
          if (t && t.includes(s.clickText)) { await b.click(); break; }
        }
      } else if (s.clickSelector) {
        const el = await page.$(s.clickSelector);
        if (el) await el.click();
      }
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) {
      console.log(`Nota per ${s.name}:`, e.message);
    }
    const dest = join(OUT, s.name);
    await page.screenshot({ path: dest, type: 'png' });
    console.log(`Salvato: ${s.name}`);
  }

  await browser.close();
  server.close();
  console.log(`\nTutti gli 8 screenshot salvati in: ${OUT}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

