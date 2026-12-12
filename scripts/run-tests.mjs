import { spawnSync } from 'node:child_process';
const [target = 'ui', ...args] = process.argv.slice(2);
if (!['ui', 'api', 'published', 'demo'].includes(target)) throw new Error('Unknown test target');
const result = spawnSync(
  process.execPath,
  [
    'node_modules/@playwright/test/cli.js',
    'test',
    '-c',
    'tests/playwright.config.ts',
    `--project=${target}`,
    ...args
  ],
  { stdio: 'inherit', env: { ...process.env, TEST_TARGET: target } }
);
process.exit(result.status ?? 1);
