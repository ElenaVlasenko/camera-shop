import { test, expect } from '@playwright/test';
import { assertContract } from '../../api/contracts';
import type { Camera } from '../../../src/types';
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
  assertContract('cameras', cameras);
  expect((cameras as Camera[]).length).toBeGreaterThan(0);
});
test('API-02 Настоящее промо соответствует контракту', async ({ request }, info) => {
  assertContract('promo', await read(request, '/promo', info));
});
for (const endpoint of ['similar', 'reviews'] as const)
  test(`API-03 Настоящие ${endpoint} для существующей камеры`, async ({ request }, info) => {
    const cameras = (await read(request, '/cameras', info)) as Camera[];
    assertContract('cameras', cameras);
    expect(cameras.length).toBeGreaterThan(0);
    const id = cameras[0].id;
    const data = await read(request, `/cameras/${id}/${endpoint}`, info);
    assertContract(endpoint === 'similar' ? 'cameras' : 'reviews', data);
    if (endpoint === 'reviews')
      for (const review of data as { cameraId: number }[]) expect(review.cameraId).toBe(id);
  });
