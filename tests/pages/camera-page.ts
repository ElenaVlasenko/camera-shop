import { expect } from '@playwright/test';
import { LoadableComponent, Modal } from '../components/base';
import type { CameraRef, ReviewData } from '../value-objects/entities';
export class CameraPage extends LoadableComponent {
  async open(camera: CameraRef): Promise<this> {
    return this.load(camera.path);
  }
  async waitForLoaded(): Promise<this> {
    await expect(this.page.locator('.product h1')).toBeVisible();
    return this;
  }
  async expectCamera(camera: CameraRef): Promise<void> {
    await expect(
      this.page.getByRole('heading', { level: 1, name: camera.name, exact: true })
    ).toBeVisible();
  }
  async tab(name: string): Promise<void> {
    await this.page.getByRole('button', { name, exact: true }).click();
  }
  async expectDescription(text: string): Promise<void> {
    await expect(this.page.locator('.product__tabs .tabs__element.is-active')).toContainText(text);
  }
  async expectProperties(vendor: string): Promise<void> {
    await expect(this.page.locator('.product__tabs .tabs__element.is-active')).toContainText(
      vendor
    );
  }
  async buy(): Promise<void> {
    await this.page.locator('.product').getByRole('button', { name: 'Добавить в корзину' }).click();
    const modal = new Modal(this.page);
    await modal.confirmAdd();
    await modal.continueShopping();
  }
  async openReview(): Promise<void> {
    await this.page.getByRole('button', { name: 'Оставить свой отзыв' }).click();
  }
  async fillReview(data: ReviewData): Promise<void> {
    const root = this.page.getByRole('dialog');
    for (const [field, value] of Object.entries(data.value)) {
      if (!['rating', 'cameraId'].includes(field))
        await root.locator(`[name="${field}"]`).fill(String(value));
    }
    await root.locator(`label[for="star-${data.value.rating}"]`).click();
  }
  async changeReviewField(field: string, value: string): Promise<void> {
    await this.page.getByRole('dialog').locator(`[name="${field}"]`).fill(value);
  }
  async sendReview(): Promise<void> {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Отправить отзыв' }).click();
  }
  async expectInvalidReview(): Promise<void> {
    await expect(this.page.getByRole('dialog').locator('.is-invalid').first()).toBeVisible();
  }
  async chooseSimilar(name: string): Promise<void> {
    await this.page
      .locator('.product-similar .product-card')
      .filter({ hasText: name })
      .getByRole('link', { name: 'Подробнее' })
      .click();
  }
  async buySimilar(name: string): Promise<void> {
    await this.page
      .locator('.product-similar .product-card')
      .filter({ hasText: name })
      .getByRole('button', { name: 'Купить', exact: true })
      .click();
    const modal = new Modal(this.page);
    await modal.expectText(name);
    await modal.confirmAdd();
    await modal.continueShopping();
  }
  async expectReviewSuccess(): Promise<void> {
    await expect(this.page.getByRole('dialog')).toContainText('Спасибо за отзыв');
  }
  async expectReviewError(): Promise<void> {
    await expect(this.page.getByRole('alert')).toHaveText(
      'Не удалось отправить отзыв. Повторите попытку.'
    );
  }
  async expectReviews(names: string[]): Promise<void> {
    await expect(this.page.locator('.review-card__head .title')).toHaveText(names);
  }
  async showMoreReviews(): Promise<void> {
    await this.page.getByRole('button', { name: 'Показать больше отзывов' }).click();
  }
}
