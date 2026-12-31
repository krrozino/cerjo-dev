/**
 * Unified reproducible builder for Cerjo Authentic Showcase demos.
 * Usage:
 *   node scripts/build-authentic-demos.mjs all
 *   node scripts/build-authentic-demos.mjs academia|winlab|floodsim|taekwondo|livro
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TARGETS = {
  academia: path.join(HERE, 'build-academia-demos.mjs'),
  winlab: path.join(HERE, 'build-winlab-demo.mjs'),
  floodsim: path.join(HERE, 'build-floodsim-demo.mjs'),
  taekwondo: path.join(HERE, 'build-taekwondo-demo.mjs'),
  livro: path.join(HERE, 'build-livro-demo.mjs'),
};

const req = process.argv[2] || 'all';
const runList = req === 'all' ? Object.keys(TARGETS) : [req];

for (const name of runList) {
  const script = TARGETS[name];
  if (!script) {
    console.error(`Unknown target: ${name}. Valid: all, ${Object.keys(TARGETS).join(', ')}`);
    process.exit(1);
  }
  console.log(`\n========================================\n>>> Building demo: ${name}\n========================================`);
  const res = spawnSync(process.execPath, [script, ...(name === 'academia' ? ['all'] : [])], {
    stdio: 'inherit',
  });
  if (res.status !== 0) process.exit(res.status || 1);
}
console.log('\nAll requested authentic demos built successfully.');
