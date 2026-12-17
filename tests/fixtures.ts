import { test as base, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { installApi } from './mocks/api';
import { createPages } from './pages/page.factory';
export const reportTest = base.extend<{ allureMetadata: void }>({
  allureMetadata: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires fixture arguments to be destructured.
    async ({}, use, info) => {
      await allure.epic('Camera Shop');
      await allure.feature(info.file.split('/').at(-1) || 'UI');
      await allure.severity(info.title.includes('@smoke') ? 'critical' : 'normal');
      const id = info.title.match(/[A-Z]+-\d+/)?.[0];
      if (id) {
        await allure.story(id);
        await allure.link(
          `https://github.com/ElenaVlasenko/camera-shop/blob/feat/final-testing/docs/testing/requirements-matrix.md#${id.toLowerCase()}`,
          id,
          'requirement'
        );
      }
      await use();
    },
    { auto: true }
  ]
});

export const test = reportTest.extend<{
  api: Awaited<ReturnType<typeof installApi>>;
  pages: ReturnType<typeof createPages>;
}>({
  api: [
    async ({ page }, use, info) => {
      const api = await installApi(page);
      try {
        await use(api);
      } finally {
        await info.attach('api-calls', {
          body: JSON.stringify(api.calls, null, 2),
          contentType: 'application/json'
        });
        expect(api.unexpected).toEqual([]);
      }
    },
    { auto: true }
  ],
  pages: async ({ page }, use) => {
    await use(createPages(page));
  }
});
export { expect };
