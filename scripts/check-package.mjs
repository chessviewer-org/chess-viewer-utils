import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const result = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }));
const pack = Array.isArray(result) ? result[0] : Object.values(result)[0];
const packed = new Set(pack.files.map((file) => file.path));

const required = new Set(['README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'package.json']);
for (const target of Object.values(manifest.exports))
  for (const file of typeof target === 'string' ? [target] : Object.values(target)) required.add(file.replace(/^\.\//, ''));

const missing = [...required].filter((file) => !packed.has(file));
if (missing.length) {
  console.error(`Missing from the package: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`${pack.name}@${pack.version}: ${packed.size} files, every export target present`);
