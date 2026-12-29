import { expect, type Locator } from '@playwright/test';
import type { Camera } from '../../src/types';
import { LoadableComponent, Modal } from '../components/base';

export class CatalogPage extends LoadableComponent {
  private readonly heading = 'Каталог фото- и видеотехники';
  private readonly detailsLabel = 'Подробнее';
  private readonly buyLabel = 'Купить';
  private readonly sortByPriceLabel = 'по цене';
  private readonly searchPlaceholder = 'Поиск по сайту';

  private card(camera: Readonly<Camera>): Locator {
    return this.page.getByTestId(`camera-card-${camera.id}`);
  }

  async open(query = ''): Promise<this> {
    return this.load(`cameras${query}`);
  }
  async waitForLoaded(): Promise<this> {
    await expect(this.page.getByRole('heading', { name: this.heading })).toBeVisible();
    await expect(this.page.locator('.product-card').first()).toBeVisible();
    return this;
  }
  async expectCards(cameras: readonly Pick<Camera, 'name'>[]): Promise<this> {
    await expect(this.page.locator('.catalog__cards .product-card__title')).toHaveText(
      cameras.map((camera) => camera.name)
    );
    return this;
  }
  async openCamera(camera: Readonly<Camera>): Promise<void> {
    await this.card(camera).getByRole('link', { name: this.detailsLabel }).click();
  }
  async buy(camera: Readonly<Camera>): Promise<this> {
    await this.card(camera).getByRole('button', { name: this.buyLabel, exact: true }).click();
    const modal = new Modal(this.page);
    await modal.confirmAdd();
    await modal.continueShopping();
    return this;
  }
  async filter(label: string): Promise<this> {
    await this.page.locator('.catalog-filter').getByText(label, { exact: true }).click();
    return this;
  }
  async sortByDescendingPrice(): Promise<void> {
    if (!(await this.page.getByLabel(this.sortByPriceLabel, { exact: true }).isChecked())) {
      await this.page.getByText(this.sortByPriceLabel, { exact: true }).click();
    }
    await this.page.locator('label[for="down"]').click();
  }
  async search(value: string): Promise<this> {
    await this.page.getByPlaceholder(this.searchPlaceholder).fill(value);
    return this;
  }
  async expectSuggestions(names: string[]): Promise<void> {
    await expect(this.page.locator('.form-search__select-item')).toHaveText(names);
  }
}
