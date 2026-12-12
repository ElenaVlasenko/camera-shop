import { expect } from '@playwright/test';
import type { Camera } from '../../src/types';
import { LoadableComponent, Modal, PageElement } from '../components/base';
import { CameraRef } from '../value-objects/entities';
export class CatalogPage extends LoadableComponent {
  async open(query = ''): Promise<this> {
    return this.load(`cameras${query}`);
  }
  async waitForLoaded(): Promise<this> {
    await expect(
      this.page.getByRole('heading', { name: 'Каталог фото- и видеотехники' })
    ).toBeVisible();
    await expect(this.page.locator('.product-card').first()).toBeVisible();
    return this;
  }
  async expectCards(cameras: readonly Pick<Camera, 'name'>[]): Promise<this> {
    await expect(this.page.locator('.catalog__cards .product-card__title')).toHaveText(
      cameras.map((camera) => camera.name)
    );
    return this;
  }
  async openCamera(camera: CameraRef): Promise<void> {
    await this.page
      .getByTestId(`camera-card-${camera.id}`)
      .getByRole('link', { name: 'Подробнее' })
      .click();
  }
  async buy(camera: CameraRef): Promise<this> {
    await this.page
      .getByTestId(`camera-card-${camera.id}`)
      .getByRole('button', { name: 'Купить', exact: true })
      .click();
    const modal = new Modal(this.page);
    await modal.confirmAdd();
    await modal.continueShopping();
    return this;
  }
  async filter(label: string): Promise<this> {
    await this.page.locator('.catalog-filter').getByText(label, { exact: true }).click();
    return this;
  }
  async expectDisabled(label: string): Promise<void> {
    await expect(
      this.page.locator('.catalog-filter').getByLabel(label, { exact: true })
    ).toBeDisabled();
  }
  async reset(): Promise<this> {
    await new PageElement(this.page.getByRole('button', { name: 'Сбросить фильтры' })).click();
    return this;
  }
  async price(label: 'Минимальная цена' | 'Максимальная цена', value: string): Promise<this> {
    const input = this.page.getByLabel(label);
    await input.fill(value);
    await input.blur();
    return this;
  }
  async sort(label: string, direction: 'По возрастанию' | 'По убыванию'): Promise<this> {
    if (!(await this.page.getByLabel(label, { exact: true }).isChecked()))
      await this.page.getByText(label, { exact: true }).click();
    if (!(await this.page.getByLabel(direction, { exact: true }).isChecked()))
      await this.page
        .locator(`label[for="${direction === 'По возрастанию' ? 'up' : 'down'}"]`)
        .click();
    return this;
  }
  async turnPage(name: string): Promise<this> {
    await this.page.locator('.pagination').getByRole('link', { name, exact: true }).click();
    return this;
  }
  async expectEmpty(): Promise<void> {
    await expect(this.page.getByRole('status')).toHaveText('По вашему запросу ничего не найдено');
    await expect(this.page.locator('.catalog__cards .product-card')).toHaveCount(0);
  }
  async search(value: string): Promise<this> {
    await new PageElement(this.page.getByPlaceholder('Поиск по сайту')).fill(value);
    return this;
  }
  async expectSuggestions(names: string[]): Promise<void> {
    await expect(this.page.locator('.form-search__select-item')).toHaveText(names);
  }
  async chooseSuggestion(name: string): Promise<void> {
    await this.page.locator('.form-search').getByRole('link', { name, exact: true }).click();
  }
  async resetSearch(): Promise<void> {
    await this.page.getByRole('button', { name: 'Сбросить поиск' }).click();
  }
  async expectError(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'System error:' })).toBeVisible();
  }
}
