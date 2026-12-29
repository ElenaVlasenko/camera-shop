import { reportTest as test, expect } from '../../fixtures';

test('PUBLISHED-01 @smoke Опубликованный каталог, камера и добавление в корзину', async ({ page }) => {
  const writes: string[] = [];
  await page.route('**/orders', (route) => {
    if (route.request().method() === 'GET') return route.continue();
    writes.push(route.request().url());
    return route.abort();
  });
  await page.route('**/reviews', (route) => {
    if (route.request().method() === 'GET') return route.continue();
    writes.push(route.request().url());
    return route.abort();
  });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Каталог фото- и видеотехники' })).toBeVisible();
  const card = page.locator('.catalog__cards .product-card').first();
  await expect(card).toBeVisible();
  const name = (await card.locator('.product-card__title').innerText()).trim();
  await card.getByRole('link', { name: 'Подробнее' }).click();
  await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
  await page.locator('.product').getByRole('button', { name: 'Добавить в корзину' }).click();
  const modal = page.locator('.modal.is-active');
  await modal.getByRole('button', { name: 'Добавить в корзину', exact: true }).click();
  await modal.getByRole('button', { name: 'Перейти в корзину' }).click();
  await expect(page.locator('.basket-item__title')).toHaveText(name);
  expect(writes).toEqual([]);
});
test('PUBLISHED-02 Прямые ссылки и reload вложенных маршрутов', async ({ page }) => {
  const cartHeading = page.getByRole('heading', { name: 'Корзина', exact: true });
  await page.goto('cart');
  await expect(cartHeading).toBeVisible();
  await page.reload();
  await expect(cartHeading).toBeVisible();
});
