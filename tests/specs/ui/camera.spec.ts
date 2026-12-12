import { test, expect } from '../../fixtures';
import { cameras, reviews } from '../../data/catalog';
import { registry, DataProvider } from '../../data/registry';
import { ReviewData } from '../../value-objects/entities';
test('CAM-01 Карточка, вкладки, reload и покупка', async ({ pages, page }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.expectCamera(registry.camera(2));
  await camera.expectDescription(cameras[1].description);
  await camera.tab('Характеристики');
  await camera.expectProperties(cameras[1].vendorCode);
  await page.reload();
  await camera.expectProperties(cameras[1].vendorCode);
  await camera.buy();
  await pages.cart().open();
  await pages.cart().expectSize(1);
});
test('REV-01 Порядок отзывов и показ следующей порции', async ({ pages }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.expectReviews(
    [...reviews]
      .reverse()
      .slice(0, 3)
      .map((review) => review.userName)
  );
  await camera.showMoreReviews();
  await camera.expectReviews(
    [...reviews]
      .reverse()
      .slice(0, 6)
      .map((review) => review.userName)
  );
});
test('REV-02 @smoke Отправка валидного отзыва', async ({ pages, api }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.openReview();
  const data = ReviewData.valid(2);
  await camera.fillReview(data);
  await camera.sendReview();
  await camera.expectReviewSuccess();
  expect(api.calls.find((call) => call.path === '/reviews')?.body).toEqual(data.value);
});
for (const data of DataProvider.invalidReviews)
  test(`REV-03 ${data.field} length=${data.length}`, async ({ pages, api }) => {
    const camera = await pages.camera().open(registry.camera(2));
    await camera.openReview();
    await camera.fillReview(ReviewData.valid(2));
    await camera.changeReviewField(data.field, 'а'.repeat(data.length));
    await camera.sendReview();
    await camera.expectInvalidReview();
    expect(api.calls.filter((call) => call.path === '/reviews')).toHaveLength(0);
  });
test('REV-04 Обязательные поля и рейтинг', async ({ pages, api }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.openReview();
  await camera.sendReview();
  await camera.expectInvalidReview();
  expect(api.calls.filter((call) => call.path === '/reviews')).toHaveLength(0);
});
test('REV-05 Ошибка отправки и повторная попытка', async ({ pages, api }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.openReview();
  await camera.fillReview(ReviewData.valid(2));
  api.errors['POST /reviews'] = 500;
  await camera.sendReview();
  await camera.expectReviewError();
  delete api.errors['POST /reviews'];
  await camera.sendReview();
  await camera.expectReviewSuccess();
});
test('MODAL-01 Escape закрывает окно и восстанавливает прокрутку', async ({ pages, page }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.openReview();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

for (const length of [2, 15])
  test(`REV-06 Имя на допустимой границе ${length}`, async ({ pages }) => {
    const camera = await pages.camera().open(registry.camera(2));
    await camera.openReview();
    await camera.fillReview(ReviewData.valid(2));
    await camera.changeReviewField('userName', 'а'.repeat(length));
    await camera.sendReview();
    await camera.expectReviewSuccess();
  });
for (const length of [10, 160])
  test(`REV-07 Текст на допустимой границе ${length}`, async ({ pages }) => {
    const camera = await pages.camera().open(registry.camera(2));
    await camera.openReview();
    await camera.fillReview(ReviewData.valid(2));
    for (const field of ['advantage', 'disadvantage', 'review'])
      await camera.changeReviewField(field, 'а'.repeat(length));
    await camera.sendReview();
    await camera.expectReviewSuccess();
  });
for (const rating of [1, 2, 3, 4, 5])
  test(`REV-08 Рейтинг ${rating}`, async ({ pages, api }) => {
    const camera = await pages.camera().open(registry.camera(2));
    await camera.openReview();
    await camera.fillReview(new ReviewData({ ...ReviewData.valid(2).value, rating }));
    await camera.sendReview();
    await camera.expectReviewSuccess();
    expect(api.calls.find((call) => call.path === '/reviews')?.body).toMatchObject({ rating });
  });

test('CAM-02 Покупка похожего товара выбирает именно его', async ({ pages }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.buySimilar('Camera 01');
  const cart = await pages.cart().open();
  await cart.expectCount(registry.camera(1), 1);
});
test('CAM-03 Переход на выбранный похожий товар', async ({ pages }) => {
  const camera = await pages.camera().open(registry.camera(2));
  await camera.chooseSimilar('Camera 01');
  await camera.expectCamera(registry.camera(1));
});
