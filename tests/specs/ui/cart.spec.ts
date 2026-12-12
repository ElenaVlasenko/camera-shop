import { test, expect } from '../../fixtures';
import { registry } from '../../data/registry';
import { Coupon } from '../../value-objects/entities';
const camera = registry.camera(2);
test('CART-01 @smoke Каталог → корзина → купон → заказ', async ({ pages, api, page }) => {
  await test.step('Добавить выбранную камеру', async () => {
    await (await pages.catalog().open()).buy(camera);
  });
  const cart = await pages.cart().open();
  await cart.expectCount(camera, 1);
  await cart.expectTotal(2000, 0, 2000);
  await cart.apply(new Coupon('camera-333'));
  await cart.expectCoupon(true);
  await cart.expectTotal(2000, 300, 1700);
  await cart.submit();
  await cart.expectOrder(true);
  expect(api.calls.filter((call) => call.path === '/orders')).toEqual([
    { method: 'POST', path: '/orders', body: { camerasIds: [2], coupon: 'camera-333' } }
  ]);
  expect(await page.evaluate(() => localStorage.getItem('cart'))).toBeNull();
  await cart.closeModal();
  await pages.catalog().waitForLoaded();
});
test('CART-02 Количество, границы, независимость позиций и reload', async ({ pages, page }) => {
  const catalog = await pages.catalog().open();
  await catalog.buy(camera);
  await catalog.buy(registry.camera(3));
  const cart = await pages.cart().open();
  await cart.increment(camera);
  await cart.expectCount(camera, 2);
  await cart.decrement(camera);
  await cart.expectCount(camera, 1);
  for (const [input, expected] of [
    ['0', 1],
    ['10', 9],
    ['3', 3]
  ] as const) {
    await cart.count(camera, input);
    await cart.expectCount(camera, expected);
  }
  await cart.expectCount(registry.camera(3), 1);
  await cart.expectTotal(9000, 450, 8550);
  await page.reload();
  await cart.expectCount(camera, 3);
  await cart.expectSize(2);
});
test('CART-03 Удаление, отмена и пустая корзина', async ({ pages }) => {
  await (await pages.catalog().open()).buy(camera);
  const cart = await pages.cart().open();
  await cart.delete(camera, false);
  await cart.expectSize(1);
  await cart.delete(camera, true);
  await pages.catalog().waitForLoaded();
  await cart.open();
  await cart.expectSize(0);
  await cart.expectOrderDisabled();
});
for (const coupon of ['invalid', ''])
  test(`CART-04 Неверный промокод ${coupon || 'empty'}`, async ({ pages, api }) => {
    await (await pages.catalog().open()).buy(camera);
    const cart = await pages.cart().open();
    await cart.apply(coupon);
    await cart.expectCoupon(false);
    await cart.expectTotal(2000, 0, 2000);
    expect(api.calls.filter((call) => call.path === '/orders')).toHaveLength(0);
  });
test('CART-05 Ошибка заказа сохраняет корзину и позволяет повторить', async ({ pages, api }) => {
  await (await pages.catalog().open()).buy(camera);
  const cart = await pages.cart().open();
  api.errors['POST /orders'] = 500;
  await cart.submit();
  await cart.expectOrder(false);
  await cart.expectSize(1);
  await cart.closeModal();
  delete api.errors['POST /orders'];
  await cart.submit();
  await cart.expectOrder(true);
});
test('CART-06 Повторный клик при pending не создаёт второй заказ', async ({ pages, api, page }) => {
  await (await pages.catalog().open()).buy(camera);
  const cart = await pages.cart().open();
  api.orderDelay = 700;
  await cart.submit();
  await expect(page.locator('.block-ui-container')).toBeVisible();
  await cart.expectOrderDisabled();
  await cart.expectOrder(true);
  expect(api.calls.filter((call) => call.path === '/orders')).toHaveLength(1);
});
test('CART-07 Промотовар исключён из базы скидки', async ({ pages }) => {
  const catalog = await pages.catalog().open();
  await catalog.buy(registry.camera(1));
  await catalog.buy(camera);
  const cart = await pages.cart().open();
  await cart.count(camera, '2');
  await cart.expectCount(camera, 2);
  await cart.expectTotal(5000, 120, 4880);
  await cart.apply('camera-333');
  await cart.expectCoupon(true);
  await cart.expectTotal(5000, 720, 4280);
});
test('CART-08 Неуспешная повторная проверка купона снимает старую скидку', async ({ pages }) => {
  await (await pages.catalog().open()).buy(camera);
  const cart = await pages.cart().open();
  await cart.apply('camera-333');
  await cart.expectCoupon(true);
  await cart.apply('invalid');
  await cart.expectCoupon(false);
  await cart.expectTotal(2000, 0, 2000);
});

for (const failure of [500, 'abort'] as const)
  test(`CART-10 Ошибка проверки купона ${failure}`, async ({ pages, api, page }) => {
    await (await pages.catalog().open()).buy(camera);
    const cart = await pages.cart().open();
    api.errors['POST /coupons'] = failure;
    await cart.apply('camera-333');
    await expect(page.locator('.block-ui-container')).toHaveCount(0);
    await cart.expectTotal(2000, 0, 2000);
    delete api.errors['POST /coupons'];
    await cart.apply('camera-333');
    await cart.expectCoupon(true);
  });
