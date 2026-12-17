import { test, expect } from '../../fixtures';
import { getCameraById } from '../../data/catalog';
import { makeValidReview } from '../../data/review';

test('CAM-01 Описание и характеристики камеры', async ({ pages }) => {
  const camera = getCameraById(2);
  const cameraPage = await pages.camera.open(camera);
  await cameraPage.expectCamera(camera);
  await cameraPage.expectDescription(camera.description);
  await cameraPage.tab('Характеристики');
  await cameraPage.expectProperties(camera.vendorCode);
});

test('CAM-02 Покупка похожего товара выбирает именно его', async ({ pages }) => {
  const camera = await pages.camera.open(getCameraById(2));
  await camera.buySimilar('Camera 01');
  const cart = await pages.cart.open();
  await cart.expectCount(getCameraById(1), 1);
});

test('REV-02 @smoke Отправка валидного отзыва', async ({ pages, api }) => {
  const camera = await pages.camera.open(getCameraById(2));
  await camera.openReview();
  const review = makeValidReview(2);
  await camera.fillReview(review);
  await camera.sendReview();
  await camera.expectReviewSuccess();
  expect(api.calls.find((call) => call.path === '/reviews')?.body).toEqual(review);
});

test('REV-04 Обязательные поля и рейтинг', async ({ pages, api }) => {
  const camera = await pages.camera.open(getCameraById(2));
  await camera.openReview();
  await camera.sendReview();
  await camera.expectInvalidReview();
  expect(api.calls.filter((call) => call.path === '/reviews')).toHaveLength(0);
});
