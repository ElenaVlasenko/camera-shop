import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizePlaywright, prometheus } from './metrics-lib.mjs';
const report = (tests) => ({
  suites: [
    {
      title: 'suite',
      specs: tests.map((value) => ({ id: 'same-test', title: 'CAT-01 example', tests: [value] }))
    }
  ],
  stats: { duration: 100 },
  errors: []
});
test('first failure remains visible after a successful retry', () => {
  const result = summarizePlaywright(
    report([
      {
        status: 'flaky',
        expectedStatus: 'passed',
        results: [
          { status: 'failed', duration: 10 },
          { status: 'passed', duration: 20 }
        ]
      }
    ])
  );
  assert.equal(result.flaky, 1);
  assert.equal(result.firstAttemptPassRate, 0);
  assert.equal(result.status, 'unstable');
});
test('repeat instability and skipped denominator are accounted for', () => {
  const result = summarizePlaywright(
    report([
      { status: 'expected', results: [{ status: 'passed', duration: 10 }] },
      { status: 'unexpected', results: [{ status: 'failed', duration: 10 }] },
      { status: 'skipped', results: [] }
    ])
  );
  assert.equal(result.repeatUnstable, 1);
  assert.equal(result.passRate, 0.5);
  assert.equal(result.skipped, 1);
});
test('missing suite is not exported as a passing suite', () => {
  const output = prometheus({
    suites: { api: { status: 'missing' } },
    coverage: null,
    requirements: { implementedRatio: 0, verifiedRatio: null },
    generatedAt: '2026-01-01T00:00:00Z'
  });
  assert.match(output, /camera_suite_available\{suite="api"\} 0/);
  assert.doesNotMatch(output, /camera_suite_success/);
  assert.doesNotMatch(output, /NaN|undefined/);
});
