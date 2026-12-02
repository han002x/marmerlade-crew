// Copies the Marmerlade skills that apply inside Crew from the pinned npm package.
// marmerlade-setup is left out: it wires up other agents, and this app already is the setup.
// Usage: node scripts/sync-skills.mjs [path/to/marmerlade/dist/skills]
import { cp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const synced = ['marmerlade-director', 'marmerlade-codebase-map', 'marmerlade-docs'];
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = process.argv[2]
    ? resolve(process.argv[2])
    : join(dirname(createRequire(import.meta.url).resolve('marmerlade/package.json')), 'dist', 'skills');
  for (const name of synced) {
    await rm(join(root, 'skills', name), { recursive: true, force: true });
    await cp(join(source, name), join(root, 'skills', name), { recursive: true });
  }
  process.stdout.write(`Synced ${synced.join(', ')} from ${source}\n`);
}
