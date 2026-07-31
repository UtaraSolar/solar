import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const out = resolve(import.meta.dirname, '..', 'www');
const files = ['index.html', 'v41-shell.js', 'v41-shell.css', 'sw.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'spower-customer-advisor.html'];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await Promise.all(files.map(file => cp(resolve(root, file), resolve(out, file))));
await writeFile(resolve(out, 'app-shell.html'), '<!doctype html><meta charset="utf-8"><title>SPOWER SOLAR</title>');
console.log('Prepared mobile web bundle.');
