import { test as base, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
export const test = base.extend<{ diagnostics: void }>({
  diagnostics: [
    async ({ page }, use, info) => {
      const logs: unknown[] = [];
      const pageErrors: string[] = [];
      const responseBodies: Promise<void>[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') logs.push({ type: 'console', message: message.text() });
      });
      page.on('pageerror', (error) => {
        pageErrors.push(error.message);
        logs.push({ type: 'pageerror', message: error.message });
      });
      page.on('requestfailed', (request) =>
        logs.push({
          type: 'requestfailed',
          url: request.url(),
          reason: request.failure()?.errorText
        })
      );
      page.on('request', (request) => {
        if (request.url().includes('accelerator.htmlacademy.pro'))
          logs.push({
            type: 'request',
            time: Date.now(),
            method: request.method(),
            url: request.url(),
            body: request.postData()?.slice(0, 2000)
          });
      });
      page.on('response', (response) => {
        if (response.url().includes('accelerator.htmlacademy.pro')) {
          logs.push({
            type: 'response',
            url: response.url(),
            status: response.status(),
            timing: response.request().timing()
          });
          responseBodies.push(
            response
              .text()
              .then((body) => {
                logs.push({
                  type: 'response-body',
                  url: response.url(),
                  body: body.slice(0, 2000)
                });
              })
              .catch(() => undefined)
          );
        }
      });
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
      try {
        await use();
      } finally {
        await Promise.allSettled(responseBodies);
        await info.attach('browser-and-network-log', {
          body: JSON.stringify({ url: page.url(), logs }, null, 2),
          contentType: 'application/json'
        });
        expect(pageErrors, 'No unhandled browser exceptions').toEqual([]);
      }
    },
    { auto: true }
  ]
});
export { expect };
