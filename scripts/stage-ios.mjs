import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const webDir = join(root, 'www-ios');
const pages = new Set(['index.html', 'privacy.html', 'to-be-continued.html', 'assets/fish-beat-kitchen/index.html',
  'assets/sushi-making/index.html', 'level04/index.html']);
// Preserve the engines' relative URLs, including filenames constructed in JS,
// percent-encoded music names and separate prerecorded sound effects.
const assetTypes = new Set(['.css', '.js', '.json', '.svg', '.webp', '.gif', '.png',
  '.ttf', '.mp3', '.wav', '.flac', '.wasm', '.scsyndef', '.txt']);
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
const files = tracked.split('\0').filter(path => !/^level04\/(vendor\/supersonic\/|audio-supersonic\.js$)/.test(path)).filter(path => pages.has(path) ||
  (/^(assets|level04)\//.test(path) && assetTypes.has(extname(path))) ||
  (!path.includes('/') && ['.css', '.js', '.mp3'].includes(extname(path))));

await rm(webDir, { recursive: true, force: true });
for (const file of files) {
  const destination = join(webDir, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, file), destination);
}
console.log('Staged ' + files.length + ' web files for iOS.');
