// Runs `marmerlade serve` as this app's backend. The one process owns the workspace file and
// offers the editor and the MCP endpoint, so every agent session and the browser share it.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join } from 'node:path';

const fail = message => { process.stderr.write(`marmerlade: ${message}\n`); process.exit(1); };
const name = process.env.KIROCREW_APP_NAME || 'marmerlade';
const port = process.env.PORT;
if (!/^\d+$/.test(port ?? '')) fail('PORT is not set. Run this as a Kiro Crew app backend.');

const data = join(process.env.KIROCREW_HOME || join(homedir(), '.kiro', 'crew'), 'apps', name, 'data');
let config = {};
try { config = JSON.parse(readFileSync(join(data, 'config.json'), 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') fail(`cannot read config.json: ${error.message}`); }
const chosen = typeof config.workspaceFile === 'string' ? config.workspaceFile.trim() : '';
if (chosen && !isAbsolute(chosen)) fail('workspaceFile must be an absolute path.');
const file = chosen || join(data, 'docs.marmerlade.json');
mkdirSync(dirname(file), { recursive: true });

// The editor loads from <name>.apps.localhost on the dashboard's port, so serve must trust it.
const args = ['serve', '--file', file, '--port', port];
try { args.push('--origin', `http://${name}.apps.localhost:${new URL(process.env.KIROCREW_GATEWAY_ORIGIN).port}`); }
catch { process.stderr.write('marmerlade: no gateway origin; the editor opens only on 127.0.0.1.\n'); }

const cli = join(dirname(createRequire(import.meta.url).resolve('marmerlade/package.json')), 'dist', 'cli.js');
const child = spawn(process.execPath, [cli, ...args], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
child.once('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
