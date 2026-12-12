import { test as base, expect } from './diagnostics';
import { installApi } from './mocks/api';
import { PageFactory } from './pages/page.factory';
export const test = base.extend<{
  api: Awaited<ReturnType<typeof installApi>>;
  pages: PageFactory;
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
    await use(new PageFactory(page));
  }
});
export { expect };
