import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?:\s+id="[^"]+")?[^>]*>([\s\S]*?)<\/script>/g)];
let checked = 0;

for (const [, body] of scripts) {
  if (!body.trim()) continue;
  new Function(body);
  checked += 1;
}

console.log(`Inline scripts passed syntax check: ${checked}`);
