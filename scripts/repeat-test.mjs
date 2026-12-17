import { spawnSync } from 'node:child_process';
const result = spawnSync(
  process.execPath,
  ['scripts/run-tests.mjs', 'ui', '--grep', '@smoke', '--repeat-each=3', ...process.argv.slice(2)],
  { stdio: 'inherit', env: { ...process.env, REPORT_VARIANT: 'repeat', ALLURE_RESULTS_DIR: 'artifacts/repeat/allure-results' } }
);
process.exit(result.status ?? 1);
