export function summarizePlaywright(report) {
  const tests = [];
  function walk(suites, prefix = []) {
    for (const suite of suites || []) {
      const chain = [...prefix, suite.title].filter(Boolean);
      for (const spec of suite.specs || [])
        for (const test of spec.tests || []) {
          tests.push({
            id: spec.id || [...chain, spec.title].join(' / '),
            title: [...chain, spec.title].join(' / '),
            outcome: test.status,
            expectedStatus: test.expectedStatus,
            attempts: (test.results || []).map((r) => ({
              status: r.status,
              durationMs: r.duration,
              retry: r.retry
            }))
          });
        }
      walk(suite.suites, chain);
    }
  }
  walk(report.suites);
  return summarize(
    tests,
    report.stats?.duration ?? 0,
    (report.errors || []).map((error) => error.message)
  );
}
export function summarizeUnit(report) {
  const tests = (report.testResults || []).flatMap((file) =>
    file.assertionResults.map((item) => ({
      id: `${file.name} ${item.fullName}`,
      title: item.fullName,
      outcome:
        item.status === 'passed'
          ? 'expected'
          : ['pending', 'skipped', 'todo'].includes(item.status)
            ? 'skipped'
            : 'unexpected',
      expectedStatus: 'passed',
      attempts: [
        {
          status:
            item.status === 'passed'
              ? 'passed'
              : ['pending', 'skipped', 'todo'].includes(item.status)
                ? 'skipped'
                : 'failed',
          durationMs: item.duration || 0,
          retry: 0
        }
      ]
    }))
  );
  return summarize(
    tests,
    Math.max(0, ...report.testResults.map((r) => r.endTime || 0)) - report.startTime,
    report.success ? [] : ['Vitest reported failure']
  );
}
function summarize(tests, durationMs, errors) {
  const count = (value) => tests.filter((test) => test.outcome === value).length;
  const passed = count('expected'),
    failed = count('unexpected'),
    skipped = count('skipped'),
    flaky = count('flaky');
  const executed = tests.filter((test) => test.outcome !== 'skipped');
  const firstPassed = executed.filter(
    (test) => test.attempts[0]?.status === (test.expectedStatus || 'passed')
  ).length;
  const byId = new Map();
  for (const test of executed) {
    const samples = byId.get(test.id) || [];
    samples.push(test);
    byId.set(test.id, samples);
  }
  const repeatUnstable = [...byId.values()].filter(
    (samples) =>
      samples.length > 1 &&
      samples.some((t) => t.outcome === 'expected') &&
      samples.some((t) => t.outcome === 'unexpected')
  ).length;
  return {
    status: errors.length || failed || !executed.length ? 'failed' : flaky ? 'unstable' : 'passed',
    passed,
    failed,
    skipped,
    flaky,
    repeatUnstable,
    durationMs,
    passRate: executed.length ? (passed + flaky) / executed.length : null,
    firstAttemptPassRate: executed.length ? firstPassed / executed.length : null,
    errors,
    tests
  };
}
export function prometheus(metrics) {
  const lines = [
    '# HELP camera_tests_count Test outcomes of the last imported snapshot',
    '# TYPE camera_tests_count gauge'
  ];
  for (const [suite, result] of Object.entries(metrics.suites)) {
    lines.push(`camera_suite_available{suite="${suite}"} ${result.status === 'missing' ? 0 : 1}`);
    if (result.status === 'missing') continue;
    for (const outcome of ['passed', 'failed', 'skipped', 'flaky'])
      lines.push(`camera_tests_count{suite="${suite}",outcome="${outcome}"} ${result[outcome]}`);
    lines.push(`camera_run_duration_seconds{suite="${suite}"} ${result.durationMs / 1000}`);
    lines.push(`camera_suite_success{suite="${suite}"} ${result.status === 'passed' ? 1 : 0}`);
    lines.push(`camera_repeat_unstable_tests{suite="${suite}"} ${result.repeatUnstable}`);
    if (result.firstAttemptPassRate !== null)
      lines.push(
        `camera_first_attempt_pass_ratio{suite="${suite}"} ${result.firstAttemptPassRate}`
      );
  }
  if (metrics.coverage)
    for (const key of ['lines', 'branches', 'functions', 'statements'])
      lines.push(`camera_code_coverage_ratio{kind="${key}"} ${metrics.coverage[key] / 100}`);
  lines.push(`camera_requirements_implemented_ratio ${metrics.requirements.implementedRatio}`);
  if (metrics.requirements.verifiedRatio !== null)
    lines.push(`camera_requirements_verified_ratio ${metrics.requirements.verifiedRatio}`);
  lines.push(`camera_snapshot_timestamp_seconds ${Date.parse(metrics.generatedAt) / 1000}`);
  return lines.join('\n') + '\n';
}
