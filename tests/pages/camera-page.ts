import { expect, type Locator } from '@playwright/test';
import type { Camera, ReviewParams } from '../../src/types';
import { LoadableComponent, Modal } from '../components/base';

const makeCameraPath = (id: number) => `cameras/${id}`;

export class CameraPage extends LoadableComponent {
  private readonly openReviewLabel = 'Оставить свой отзыв';
  private readonly submitReviewLabel = 'Отправить отзыв';
  private readonly reviewSuccessMessage = 'Спасибо за отзыв';
  private readonly buyLabel = 'Купить';

  private get activeTab(): Locator {
    return this.page.locator('.product__tabs .tabs__element.is-active');
  }
  private get reviewDialog(): Locator {
    return this.page.getByRole('dialog');
  }

  async open(camera: Readonly<Camera>): Promise<this> {
    return this.load(makeCameraPath(camera.id));
  }
  async waitForLoaded(): Promise<this> {
    await expect(this.page.locator('.product h1')).toBeVisible();
    return this;
  }
  async expectCamera(camera: Readonly<Camera>): Promise<void> {
    await expect(
      this.page.getByRole('heading', { level: 1, name: camera.name, exact: true })
    ).toBeVisible();
  }
  async tab(name: string): Promise<void> {
    await this.page.getByRole('button', { name, exact: true }).click();
  }
  async expectDescription(text: string): Promise<void> {
    await expect(this.activeTab).toContainText(text);
  }
  async expectProperties(vendor: string): Promise<void> {
    await expect(this.activeTab).toContainText(vendor);
  }
  async openReview(): Promise<void> {
    await this.page.getByRole('button', { name: this.openReviewLabel }).click();
  }
  async fillReview(review: Readonly<ReviewParams>): Promise<void> {
    for (const [field, value] of Object.entries(review)) {
      if (!['rating', 'cameraId'].includes(field))
        await this.reviewDialog.locator(`[name="${field}"]`).fill(String(value));
    }
    await this.reviewDialog.locator(`label[for="star-${review.rating}"]`).click();
  }
  async sendReview(): Promise<void> {
    await this.reviewDialog.getByRole('button', { name: this.submitReviewLabel }).click();
  }
  async expectInvalidReview(): Promise<void> {
    await expect(this.reviewDialog.locator('.is-invalid').first()).toBeVisible();
  }
  async buySimilar(name: string): Promise<void> {
    await this.page
      .locator('.product-similar .product-card')
      .filter({ hasText: name })
      .getByRole('button', { name: this.buyLabel, exact: true })
      .click();
    const modal = new Modal(this.page);
    await modal.expectText(name);
    await modal.confirmAdd();
    await modal.continueShopping();
  }
  async expectReviewSuccess(): Promise<void> {
    await expect(this.reviewDialog).toContainText(this.reviewSuccessMessage);
  }
}
