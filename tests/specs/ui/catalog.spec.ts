import { test, expect } from '../../fixtures';
import { cameras } from '../../data/catalog';
import { registry, DataProvider } from '../../data/registry';
test('CAT-01 @smoke Каталог и выбранная камера', async ({ pages }) => {
  const catalog = await pages.catalog().open();
  await catalog.expectCards(cameras.slice(0, 9));
  const camera = registry.camera(2);
  await catalog.openCamera(camera);
  await pages.camera().expectCamera(camera);
});
for (const category of DataProvider.categories)
  test(`CAT-02 Фильтр ${category}`, async ({ pages }) => {
    const catalog = await pages.catalog().open();
    await catalog.filter(category);
    await catalog.expectCards(cameras.filter((camera) => camera.category === category).slice(0, 9));
    if (category === 'Видеокамера') {
      await catalog.expectDisabled('Плёночная');
      await catalog.expectDisabled('Моментальная');
    }
    await (await catalog.reset()).expectCards(cameras.slice(0, 9));
  });
for (const sort of DataProvider.sorting)
  for (const direction of ['По возрастанию', 'По убыванию'] as const)
    test(`CAT-03 ${sort.key} ${direction}`, async ({ pages, page }) => {
      const catalog = await pages.catalog().open();
      await catalog.sort(sort.label, direction);
      const key = sort.key as 'price' | 'rating';
      const expected = [...cameras].sort((a, b) =>
        direction === 'По возрастанию' ? a[key] - b[key] : b[key] - a[key]
      );
      await catalog.expectCards(expected.slice(0, 9));
      await page.reload();
      await catalog.expectCards(expected.slice(0, 9));
    });
test('CAT-04 Пагинация, группы и сброс фильтром', async ({ pages, page }) => {
  const catalog = await pages.catalog().open();
  await catalog.turnPage('2');
  await catalog.expectCards(cameras.slice(9, 18));
  await page.reload();
  await catalog.expectCards(cameras.slice(9, 18));
  await catalog.turnPage('Далее');
  await catalog.expectCards(cameras.slice(27, 36));
  await catalog.turnPage('5');
  await catalog.expectCards(cameras.slice(36));
  await catalog.turnPage('Назад');
  await catalog.expectCards(cameras.slice(18, 27));
  await catalog.filter('Профессиональный');
  await catalog.expectCards(
    cameras.filter((camera) => camera.level === 'Профессиональный').slice(0, 9)
  );
  expect(new URL(page.url()).searchParams.get('page')).toBe('1');
});
test('CAT-05 Прямая ссылка, цены, повторяющиеся типы, reload и Back', async ({ pages, page }) => {
  const query = new URLSearchParams({
    minPrice: '5000',
    maxPrice: '16000',
    category: 'Фотоаппарат'
  });
  query.append('type', 'Плёночная');
  query.append('type', 'Моментальная');
  const catalog = await pages.catalog().open(`?${query}`);
  const expected = cameras.filter(
    (camera) => camera.category === 'Фотоаппарат' && camera.price >= 5000 && camera.price <= 16000
  );
  await catalog.expectCards(expected);
  await page.reload();
  await catalog.expectCards(expected);
  await catalog.filter('Нулевой');
  await catalog.expectCards(expected.filter((camera) => camera.level === 'Нулевой'));
  await page.goBack();
  await catalog.expectCards(expected);
});
test('CAT-06 Ввод цены, пустая выдача и сброс', async ({ pages }) => {
  const catalog = await pages.catalog().open();
  await catalog.price('Минимальная цена', '35000');
  await catalog.expectCards(cameras.slice(34));
  await catalog.filter('Цифровая');
  await catalog.filter('Фотоаппарат');
  await catalog.expectEmpty();
  await (await catalog.reset()).expectCards(cameras.slice(0, 9));
});
for (const value of ['0', '-1', '999', 'wrong'])
  test(`CAT-07 Неверная страница ${value}`, async ({ pages, page }) => {
    await (await pages.catalog().open(`?page=${value}`)).expectCards(cameras.slice(0, 9));
    await expect(page).toHaveURL(/page=1/);
  });
test('SEARCH-01 Подсказки от трёх символов, регистр, выбор и сброс', async ({ pages }) => {
  const catalog = await pages.catalog().open();
  await catalog.search('Ca');
  await catalog.expectSuggestions([]);
  await catalog.search('cAMera 02');
  await catalog.expectSuggestions(['Camera 02']);
  await catalog.resetSearch();
  await catalog.expectSuggestions([]);
  await catalog.search('Camera 02');
  await catalog.chooseSuggestion('Camera 02');
  await pages.camera().expectCamera(registry.camera(2));
});
test('SEARCH-02 Нет совпадений; клавиатура не меняет сортировку', async ({ pages, page }) => {
  const catalog = await pages.catalog().open();
  await catalog.search('zzzz');
  await catalog.expectSuggestions([]);
  await catalog.search('Camera 02');
  const query = new URL(page.url()).search;
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await pages.camera().expectCamera(registry.camera(2));
  expect(query).not.toContain('sortingOrder=DESC');
});
for (const failure of [500, 'abort'] as const)
  test(`ERROR-01 Ошибка каталога ${failure}`, async ({ pages, api, page }) => {
    api.errors['GET /cameras'] = failure;
    await page.goto('cameras');
    await pages.catalog().expectError();
  });
test('NAV-01 Неизвестный маршрут и камера', async ({ page }) => {
  for (const path of ['missing', 'cameras/99999']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: /404/ })).toBeVisible();
  }
});
