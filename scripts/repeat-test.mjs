import { spawnSync } from 'node:child_process';
const result = spawnSync(
  process.execPath,
  ['scripts/run-tests.mjs', 'ui', '--repeat-each=3', ...process.argv.slice(2)],
  { stdio: 'inherit', env: { ...process.env, REPORT_VARIANT: 'repeat' } }
);
process.exit(result.status ?? 1);
