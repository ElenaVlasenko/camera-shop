import { test, expect } from '../../diagnostics';
// Published deployment predates the new POM test ids and dialog roles.
// This smoke deliberately uses its existing DOM and never sends writes to the backend.
test('PUBLISHED-01 @smoke Опубликованный каталог, камера и локальная корзина', async ({ page }) => {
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
  await page
    .locator('.modal.is-active')
    .getByRole('button', { name: 'Добавить в корзину', exact: true })
    .click();
  await page.locator('.modal.is-active').getByRole('button', { name: 'Перейти в корзину' }).click();
  await expect(page.locator('.basket-item__title')).toHaveText(name);
  expect(await page.evaluate(() => localStorage.getItem('cart'))).not.toBeNull();
  // A fresh root navigation reloads Redux without hitting an unsupported deep URL.
  await page.goto('./');
  await expect(page.locator('.header__basket-link')).toBeVisible();
  await page.locator('.header__basket-link').click();
  await expect(page.locator('.basket-item__title')).toHaveText(name);
  // Direct deep links are verified separately: static hosting can serve a 404 on reload.
  expect(writes).toEqual([]);
});
test('PUBLISHED-02 Прямые ссылки и reload вложенных маршрутов', async ({ page }) => {
  await page.goto('cart');
  await expect(page.getByRole('heading', { name: 'Корзина', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Корзина', exact: true })).toBeVisible();
});
