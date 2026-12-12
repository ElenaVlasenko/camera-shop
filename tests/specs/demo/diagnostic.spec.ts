import { test, expect } from '../../fixtures';
test('DEMO-01 Controlled failure for trace and screenshot demonstration', async ({ api, page }) => {
  api.errors['GET /cameras'] = 500;
  await page.goto('cameras');
  await expect(
    page.getByRole('heading', { name: 'Deliberately incorrect expectation' })
  ).toBeVisible();
});
