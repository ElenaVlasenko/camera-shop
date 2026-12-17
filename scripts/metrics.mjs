import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { summarizePlaywright, summarizeUnit } from './metrics-lib.mjs';
async function read(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}
const targets = (process.env.METRIC_SUITES || 'unit,ui,api,published,repeat').split(',');
const suites = {};
for (const target of targets) {
  const report = await read(`artifacts/${target}/results.json`);
  suites[target] = report
    ? {
        ...(target === 'unit' ? summarizeUnit(report) : summarizePlaywright(report)),
        source: `artifacts/${target}/results.json`
      }
    : { status: 'missing' };
}
const coverage =
  (await read('coverage/coverage-summary.json')) || (await read('artifacts/coverage-summary.json'));
const definitions = await read('docs/testing/requirements.json');
const evidence = Object.values(suites).flatMap((suite) => suite.tests || []);
async function sourceTree(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? sourceTree(path.join(dir, entry.name))
          : entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')
            ? fs.readFile(path.join(dir, entry.name), 'utf8')
            : ''
      )
    )
  )
    .flat()
    .join('\n');
}
const source = (await sourceTree('tests/specs')) + (await sourceTree('src'));
const items = definitions.map((item) => {
  const matches = (suites[item.project]?.tests || []).filter((test) => test.title.includes(item.id));
  return {
    ...item,
    implemented: source.includes(item.id),
    result: !matches.length
      ? 'not-run'
      : matches.every((test) => test.outcome === 'expected')
        ? 'passed'
        : 'failed'
  };
});
let revision = 'unknown';
try {
  revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
} catch {
  /* archive checkout */
}
const generatedAt = new Date().toISOString();
const metrics = {
  schemaVersion: 1,
  runId: process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT || 1}`
    : `local-${generatedAt.replace(/[:.]/g, '-')}`,
  revision,
  generatedAt,
  note: 'Latest supplied reports; published tests cover the deployed version, not necessarily this revision.',
  suites,
  coverage: coverage
    ? Object.fromEntries(
        ['lines', 'branches', 'functions', 'statements'].map((key) => [
          key,
          coverage.total[key].pct
        ])
      )
    : null,
  requirements: {
    total: items.length,
    implementedRatio: items.filter((item) => item.implemented).length / items.length,
    verifiedRatio: evidence.length
      ? items.filter((item) => item.result === 'passed').length / items.length
      : null,
    items
  }
};
await fs.mkdir('artifacts/history', { recursive: true });
await fs.writeFile('artifacts/metrics.json', JSON.stringify(metrics, null, 2));
await fs.writeFile(`artifacts/history/${metrics.runId}.json`, JSON.stringify(metrics, null, 2));
console.log(
  JSON.stringify(
    {
      runId: metrics.runId,
      suites: Object.fromEntries(
        Object.entries(suites).map(([name, value]) => [
          name,
          { status: value.status, passed: value.passed, failed: value.failed }
        ])
      ),
      coverage: metrics.coverage,
      requirements: {
        total: items.length,
        implementedRatio: metrics.requirements.implementedRatio,
        verifiedRatio: metrics.requirements.verifiedRatio
      }
    },
    null,
    2
  )
);
