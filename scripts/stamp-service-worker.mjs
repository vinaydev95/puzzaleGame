import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const serviceWorkerPath = resolve('dist/sw.js');
const placeholder = '__BUILD_VERSION__';
const buildVersion = new Date().toISOString().replace(/[:.]/g, '-');
const source = await readFile(serviceWorkerPath, 'utf8');

if (!source.includes(placeholder)) {
  throw new Error('The service-worker build version placeholder was not found.');
}

await writeFile(serviceWorkerPath, source.replaceAll(placeholder, buildVersion), 'utf8');
