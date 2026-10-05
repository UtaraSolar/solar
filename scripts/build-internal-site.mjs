import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'internal-site');
const files = [
  'index.html',
  'quotation-centre.js',
  'quotation-centre.css',
  'quotation-language.js',
  'quotation-template-editor.js',
  'quotation-template-validation.js',
  'spower-residential-engine.js',
  'assets',
  'instalment',
  'agreement',
  'ai-client',
  'ag-core.js',
  'ag-validation.js',
  'ag-equipment.js',
  'ag-clauses.js',
  'ag-template-20260903.js',
  'ag-official-preview.js',
  'ag-pdf-template.js',
  'ag-pdf-export.js',
  'ag-ui.js',
  'ag-main-import.js',
  'ag-main-import.css',
  'flow-board.css',
  'flow-board.js',
  'flow-shell.css',
  'flow-shell.js',
  'solar-hero.png',
  'spower-auth-network.png',
  'spower-auth.css',
  'spower-auth.js',
  'spower-command.css',
  'spower-command.js',
  'v41-shell.css',
  'v41-shell.js',
  'spower-ai.css',
  'spower-ai.js',
  'spower-proposal-builder.css',
  'spower-proposal-builder.js',
  'manifest.json',
  'sw.js',
  'icon-192.png',
  'icon-512.png',
  'spower-logo.svg',
  'vendor',
  'spower_qt_commercial_template.pptx',
  'spower_commercial_official_template.pptx',
  'proposal-template-preview',
  'spower-user-guide.pdf',
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(files.map((file) => cp(resolve(root, file), resolve(output, file), { recursive: true })));
// Publish browser UI modules only, never server source/configuration.
await mkdir(resolve(output,'ai-service'),{recursive:true});
await Promise.all(['status.mjs','dashboard.mjs','dashboard.css'].map(file=>cp(resolve(root,'ai-service',file),resolve(output,'ai-service',file))));
console.log(`Prepared ${files.length} internal-site assets.`);


