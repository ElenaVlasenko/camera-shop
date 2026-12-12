import { test, expect } from '../../fixtures';
import { readFile } from 'node:fs/promises';
test('NAV-02 GitHub Pages 404 redirects to SPA and restores original URL', async ({ page }) => {
  const html = await readFile('public/404.html', 'utf8');
  await page.route(
    'http://127.0.0.1:5185/camera-shop/cart?from=link',
    (route) => route.fulfill({ status: 404, contentType: 'text/html', body: html }),
    { times: 1 }
  );
  await page.goto('cart?from=link');
  await expect(page.getByRole('heading', { name: 'Корзина', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/camera-shop\/cart\?from=link$/);
});
