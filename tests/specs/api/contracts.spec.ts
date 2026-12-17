import { reportTest as test, expect } from '../../fixtures';
import Ajv from 'ajv';
import { createRequire } from 'node:module';

const schema = createRequire(import.meta.url)('../../api/schemas/cameras.json');

const validate = new Ajv({ allErrors: true }).compile(schema);

async function read(
  request: import('@playwright/test').APIRequestContext,
  path: string,
  info: import('@playwright/test').TestInfo
): Promise<unknown> {
  const started = Date.now();
  const response = await request.get(path, { timeout: 15000 });
  const body = await response.text();
  await info.attach(`GET ${path}`, {
    body: JSON.stringify(
      {
        url: response.url(),
        status: response.status(),
        durationMs: Date.now() - started,
        body: body.slice(0, 12000)
      },
      null,
      2
    ),
    contentType: 'application/json'
  });
  expect(response.status(), body).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  return JSON.parse(body) as unknown;
}
test('API-01 Настоящий каталог соответствует потребительскому контракту', async ({
  request
}, info) => {
  const cameras = await read(request, '/cameras', info);
  expect(validate(cameras), JSON.stringify(validate.errors)).toBe(true);
  expect(cameras).not.toHaveLength(0);
});
