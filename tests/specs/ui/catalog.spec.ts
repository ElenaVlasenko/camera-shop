import { test } from '../../fixtures';
import { cameras, getCameraById } from '../../data/catalog';

test('CAT-01 @smoke Каталог и выбранная камера', async ({ pages }) => {
  const catalog = await pages.catalog.open();
  await catalog.expectCards(cameras);
  const camera = getCameraById(2);
  await catalog.openCamera(camera);
  await pages.camera.expectCamera(camera);
});

const categories = [
  { id: 'CAT-02', category: 'Видеокамера' },
  { id: 'CAT-06', category: 'Фотоаппарат' }
] as const;

for (const { id, category } of categories) {
  test(`${id} Фильтрация по категории «${category}»`, async ({ pages }) => {
    const catalog = await pages.catalog.open();
    await catalog.filter(category);
    await catalog.expectCards(cameras.filter((camera) => camera.category === category));
  });
}

test('CAT-03 Сортировка по убыванию цены', async ({ pages }) => {
  const catalog = await pages.catalog.open();
  await catalog.sortByDescendingPrice();
  await catalog.expectCards([...cameras].reverse());
});

test('CAT-05 Диапазон цен из URL сохраняется после перезагрузки', async ({ pages, page }) => {
  const catalog = await pages.catalog.open('?minPrice=2000&maxPrice=4000');
  const expected = cameras.filter(({ price }) => price >= 2000 && price <= 4000);
  await catalog.expectCards(expected);
  await page.reload();
  await catalog.expectCards(expected);
});

test('SEARCH-01 Подсказка по названию камеры', async ({ pages }) => {
  const catalog = await pages.catalog.open();
  await (await catalog.search('Camera 02')).expectSuggestions(['Camera 02']);
});
