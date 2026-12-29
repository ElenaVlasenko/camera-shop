import { test, expect } from '../../fixtures';
import { getCameraById } from '../../data/catalog';

const camera = getCameraById(2);

test('CART-01 @smoke Каталог → корзина → купон → заказ', async ({ pages, api, page }) => {
  await test.step('Добавить выбранную камеру', async () => {
    await pages.catalog.open();
    await pages.catalog.buy(camera);
  });
  const cart = await pages.cart.open();
  await cart.expectCount(camera, 1);
  await cart.expectTotal(2000, 0, 2000);
  await cart.apply('camera-333');
  await cart.expectCoupon(true);
  await cart.expectTotal(2000, 300, 1700);
  await cart.submit();
  await cart.expectOrder(true);
  expect(api.calls.filter((call) => call.path === '/orders')).toEqual([
    { method: 'POST', path: '/orders', body: { camerasIds: [2], coupon: 'camera-333' } }
  ]);
  expect(await page.evaluate(() => localStorage.getItem('cart'))).toBeNull();
  await cart.closeModal();
  await pages.catalog.waitForLoaded();
});

const quantities = [
  { id: 'CART-02', input: '0', expected: 1 },
  { id: 'CART-06', input: '3', expected: 3 },
  { id: 'CART-07', input: '10', expected: 9 }
];

for (const { id, input, expected } of quantities) {
  test(`${id} Количество товара ${input} → ${expected}`, async ({ pages }) => {
    await pages.catalog.open();
    await pages.catalog.buy(camera);
    const cart = await pages.cart.open();
    await cart.count(camera, input);
    await cart.expectCount(camera, expected);
  });
}

test('CART-03 Удаление единственного товара', async ({ pages }) => {
  await pages.catalog.open();
  await pages.catalog.buy(camera);
  const cart = await pages.cart.open();
  await cart.delete(camera);
  await pages.catalog.waitForLoaded();
  await cart.open();
  await cart.expectSize(0);
});

test('CART-05 Ошибка заказа сохраняет корзину', async ({ pages, api }) => {
  await pages.catalog.open();
  await pages.catalog.buy(camera);
  const cart = await pages.cart.open();
  api.errors['POST /orders'] = 500;
  await cart.submit();
  await cart.expectOrder(false);
  await cart.expectSize(1);
});

test('CART-08 Неуспешная повторная проверка купона снимает старую скидку', async ({ pages }) => {
  await pages.catalog.open();
  await pages.catalog.buy(camera);
  const cart = await pages.cart.open();
  await cart.apply('camera-333');
  await cart.expectCoupon(true);
  await cart.apply('invalid');
  await cart.expectCoupon(false);
  await cart.expectTotal(2000, 0, 2000);
});
