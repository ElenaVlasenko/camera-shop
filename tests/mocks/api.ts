import type { Page } from '@playwright/test';
import { cameras, promo, reviews } from '../data/catalog';
export interface ApiCall {
  method: string;
  path: string;
  body: unknown;
}
export async function installApi(page: Page) {
  const state = {
    calls: [] as ApiCall[],
    unexpected: [] as string[],
    errors: {} as Record<string, number>,
    reviewList: [...reviews]
  };
  await page.route(
    `${process.env.VITE_API_BASE_URL || 'https://camera-shop.accelerator.htmlacademy.pro'}/**`,
    async (route) => {
      const request = route.request();
      const method = request.method();
      const path = new URL(request.url()).pathname;
      const body = request.postData() ? (request.postDataJSON() as unknown) : null;
      state.calls.push({ method, path, body });
      const failure = state.errors[`${method} ${path}`];
      if (failure)
        return route.fulfill({ status: failure, json: { message: 'Controlled API error' } });
      if (method === 'GET' && path === '/cameras') return route.fulfill({ json: cameras });
      if (method === 'GET' && path === '/promo') return route.fulfill({ json: promo });
      if (method === 'GET' && /^\/cameras\/\d+\/similar$/.test(path))
        return route.fulfill({
          json: cameras.filter((camera) => camera.id !== Number(path.split('/')[2])).slice(0, 4)
        });
      if (method === 'GET' && /^\/cameras\/\d+\/reviews$/.test(path))
        return route.fulfill({
          json: state.reviewList.map((review) => ({
            ...review,
            cameraId: Number(path.split('/')[2])
          }))
        });
      if (method === 'POST' && path === '/coupons') {
        const valid = (body as { coupon: string }).coupon === 'camera-333';
        return route.fulfill(
          valid ? { json: 15 } : { status: 400, json: { message: 'Invalid coupon' } }
        );
      }
      if (method === 'POST' && path === '/orders') {
        return route.fulfill({ status: 204 });
      }
      if (method === 'POST' && path === '/reviews') {
        const review = {
          ...(body as object),
          id: 'new-review',
          createAt: '2026-12-12T12:00:00.000Z'
        } as (typeof reviews)[number];
        state.reviewList.unshift(review);
        return route.fulfill({ status: 201, json: review });
      }
      state.unexpected.push(`${method} ${path}`);
      return route.fulfill({ status: 501, json: { message: 'Unexpected test request' } });
    }
  );
  return state;
}
