import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(root, 'frontend/package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(root, 'docs/delivery/INFORME_ACADEMICO.html'), { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())));
  const images = await page.locator('img').evaluateAll(xs => xs.map(x => ({ loaded: x.complete && x.naturalWidth > 0, width: x.naturalWidth })));
  if (images.some(image => !image.loaded)) throw new Error('Hay imágenes no cargadas: ' + JSON.stringify(images));
  await page.pdf({ path: path.join(root, 'docs/delivery/INFORME_ACADEMICO.pdf'), format: 'A4', printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: '<div style="font-family:Arial,sans-serif;font-size:8px;color:#526575;width:100%;text-align:right;padding-right:17mm;">Credit Validation · CUN &nbsp; | &nbsp; Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>',
    margin: { top: '18mm', right: '17mm', bottom: '20mm', left: '17mm' } });
  console.log(`PDF generado. Imágenes verificadas: ${images.length}.`);
} finally { await browser.close(); }
