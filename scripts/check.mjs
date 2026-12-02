// Validates app.json the way Crew does at install, plus what only this repo can know.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const manifest = read('app.json');
const pkg = read('package.json');

assert.match(manifest.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'name is kebab-case');
assert.match(manifest.version, /^\d+\.\d+\.\d+$/, 'version is semver');
for (const field of ['displayName', 'description', 'author']) assert.ok(manifest[field]?.trim(), `${field} is set`);
assert.equal(pkg.version, manifest.version, 'package.json and app.json versions match');
assert.match(pkg.dependencies.marmerlade, /^\d+\.\d+\.\d+$/, 'marmerlade is pinned to an exact version');

const inside = path => { assert.ok(!isAbsolute(path) && !normalize(path).startsWith('..'), `${path} stays inside the app`); return join(root, path); };
for (const path of [manifest.iconPath, manifest.backend.entryPoint, join('ui', manifest.ui.entry)]) assert.ok(existsSync(inside(path)), `${path} exists`);
assert.ok(manifest.ui.pages.every(page => page.route && page.label), 'pages have route and label');

for (const path of manifest.skills) {
  const file = join(inside(path), 'SKILL.md');
  assert.ok(existsSync(file), `${path}/SKILL.md exists`);
  const front = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  assert.equal(front.match(/^name:\s*(.+)$/m)?.[1].trim(), path.split('/').pop(), `${path} name matches its folder`);
  assert.ok(/^description:\s*\S/m.test(front), `${path} has a description`);
}

const url = new URL(manifest.mcpServers.marmerlade.url);
assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname) && url.pathname === '/mcp', 'MCP url is the loopback /mcp endpoint, which Crew points at the backend port');
assert.equal(manifest.backend.webOrigin, true, 'the editor is served on the app origin');
assert.ok(manifest.permissions.api.length === 0, 'the app asks for no gateway API access');
console.log(`marmerlade ${manifest.version} (marmerlade@${pkg.dependencies.marmerlade}): ok`);
