import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');

for (const target of ['dist', 'server.js']) {
  rmSync(resolve(projectRoot, target), { recursive: true, force: true });
}
