/**
 * No third-party test runner required. Verify Bootstrap compliance without
 * modifying or executing the backend or live authentication flow.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'src/main.jsx'), 'utf8');
const theme = readFileSync(resolve(root, 'src/style.css'), 'utf8');
const bootstrap = readFileSync(resolve(root, 'src/vendor/bootstrap.min.css'), 'utf8');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

assert.match(bootstrap.slice(0, 260), /Bootstrap\s+v5\.3\.6/);
assert.ok(pkg.dependencies.bootstrap, 'Bootstrap must be a declared dependency');
assert.ok(
  source.indexOf("import './vendor/bootstrap.min.css'") < source.indexOf("import './style.css'"),
  'Bootstrap must be imported before the SakloloPH theme',
);
for (const cls of ['btn-primary', 'btn-outline-primary', 'card', 'form-control', 'form-select', 'table-responsive', 'badge', 'alert-danger', 'nav-link', 'progress-bar', 'modal-content']) {
  assert.ok(source.includes(cls), `Missing Bootstrap component: ${cls}`);
}
for (const color of ['#0038a8', '#ce1126', '#f2b705']) {
  assert.ok(theme.toLowerCase().includes(color), `Missing logo palette color ${color}`);
}
for (const asset of ['/branding/logo.svg', '/branding/mark.svg', '/branding/mark-small.svg']) {
  assert.ok(source.includes(asset), `Missing original branding path ${asset}`);
}
console.log('Bootstrap 5.3.6 integration, theme, components, and branding checks passed.');
