// Give every build its own id so a cached index.html can notice a newer deploy.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../../docs');
const build = Date.now().toString(36);
const htmlPath = resolve(outDir, 'index.html');
const html = readFileSync(htmlPath, 'utf8');
if (!html.includes('__BUILD_ID__')) {
  console.error('stamp-build: no __BUILD_ID__ placeholder in docs/index.html');
  process.exit(1);
}
writeFileSync(htmlPath, html.replace(/__BUILD_ID__/g, build));
writeFileSync(resolve(outDir, 'version.json'), JSON.stringify({ build }) + '\n');
console.log('stamp-build: ' + build);
