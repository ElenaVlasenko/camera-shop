import fs from 'node:fs/promises';
import { prometheus } from './metrics-lib.mjs';
const file = process.argv[2] || 'artifacts/metrics.json';
const metrics = JSON.parse(await fs.readFile(file, 'utf8'));
if (metrics.schemaVersion !== 1) throw new Error('Unsupported metrics schema');
const endpoint = process.env.PUSHGATEWAY_URL || 'http://127.0.0.1:19091';
// PUT replaces a fixed group: re-imports do not duplicate samples or leave stale labels.
const response = await fetch(`${endpoint.replace(/\/$/, '')}/metrics/job/camera_shop`, {
  method: 'PUT',
  headers: { 'Content-Type': 'text/plain; version=0.0.4' },
  body: prometheus(metrics),
  signal: AbortSignal.timeout(10000)
});
if (!response.ok) throw new Error(`Pushgateway ${response.status}: ${await response.text()}`);
console.log(`Imported ${metrics.runId} from ${file}`);
