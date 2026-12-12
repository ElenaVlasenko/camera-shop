import { spawnSync } from 'node:child_process';
const result = spawnSync(process.execPath, ['scripts/run-tests.mjs', 'ui', '--grep', '@smoke'], {
  stdio: 'inherit',
  env: { ...process.env, PREVIEW: '1', REPORT_VARIANT: 'preview' }
});
process.exit(result.status ?? 1);
