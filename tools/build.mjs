import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const files = [];
let totalBytes = 0;

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  const size = fs.statSync(to).size;
  totalBytes += size;
  files.push({ rel: path.relative(DIST, to), size });
}

function copyDir(src, dest, { skip = () => false } = {}) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(from, to, { skip });
    } else {
      copyFile(from, to);
    }
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

copyFile(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
copyFile(path.join(ROOT, 'manifest.webmanifest'), path.join(DIST, 'manifest.webmanifest'));
copyDir(path.join(ROOT, 'css'), path.join(DIST, 'css'));
copyDir(path.join(ROOT, 'js'), path.join(DIST, 'js'), { skip: (name) => name === 'mock.js' });
// The CSV is the editing source for creators.json; it is not part of the public site.
copyDir(path.join(ROOT, 'data'), path.join(DIST, 'data'), {
  skip: (name) => name === 'creators-source.csv',
});
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { skip: (name) => name === 'src' });

// A built site always runs in real mode (js/mock.js is not shipped), even on localhost.
const configPath = path.join(DIST, 'js', 'config.js');
const configSource = fs.readFileSync(configPath, 'utf8');
if (!configSource.includes('IS_BUILD = false')) {
  console.error('build failed: "IS_BUILD = false" not found in dist/js/config.js');
  process.exit(1);
}
fs.writeFileSync(configPath, configSource.replace('IS_BUILD = false', 'IS_BUILD = true'));

for (const file of files) {
  console.log(`${file.rel}  (${file.size} bytes)`);
}
console.log('');
console.log(`${files.length} files, ${(totalBytes / 1024).toFixed(1)} KB`);
