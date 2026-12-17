import { expect, type Locator } from '@playwright/test';
import type { Camera } from '../../src/types';
import { LoadableComponent } from '../components/base';

export class CartPage extends LoadableComponent {
  private readonly heading = 'Корзина';
  private readonly quantityLabel = 'количество товара';
  private readonly couponPlaceholder = 'Введите промокод';
  private readonly applyCouponLabel = 'Применить';
  private readonly couponAcceptedMessage = 'Промокод принят!';
  private readonly couponRejectedMessage = 'Промокод неверный';
  private readonly submitOrderLabel = 'Оформить заказ';
  private readonly orderSuccessMessage = 'Спасибо за покупку';
  private readonly orderErrorMessage = 'При создании заказа произошла ошибка';
  private readonly closeDialogLabel = 'Закрыть попап';
  private readonly removeItemLabel = 'Удалить товар';
  private readonly confirmRemovalLabel = 'Удалить';

  private get dialog(): Locator {
    return this.page.getByRole('dialog');
  }
  private item(camera: Readonly<Camera>): Locator {
    return this.page.getByTestId(`cart-item-${camera.id}`);
  }
  private quantityInput(camera: Readonly<Camera>): Locator {
    return this.item(camera).getByLabel(this.quantityLabel, { exact: true });
  }

  async open(): Promise<this> {
    return this.load('cart');
  }
  async waitForLoaded(): Promise<this> {
    await expect(this.page.getByRole('heading', { name: this.heading, exact: true })).toBeVisible();
    return this;
  }
  async count(camera: Readonly<Camera>, value: string): Promise<this> {
    const input = this.quantityInput(camera);
    await input.fill(value);
    await input.blur();
    return this;
  }
  async expectCount(camera: Readonly<Camera>, count: number): Promise<void> {
    await expect(this.quantityInput(camera)).toHaveValue(String(count));
    await expect
      .poll(async () =>
        this.page.evaluate(
          (id) => JSON.parse(localStorage.getItem('cart') || '{}').camerasCounts?.[id],
          camera.id
        )
      )
      .toBe(count);
  }
  async expectSize(size: number): Promise<void> {
    await expect(this.page.locator('.basket__list > li')).toHaveCount(size);
  }
  async expectTotal(total: number, discount: number, payable: number): Promise<void> {
    await expect(this.page.locator('.basket__summary-value')).toHaveText(
      [total, discount, payable].map((value) => `${value.toLocaleString('ru')} ₽`)
    );
  }
  async apply(coupon: string): Promise<this> {
    await this.page.getByPlaceholder(this.couponPlaceholder).fill(coupon);
    await this.page.getByRole('button', { name: this.applyCouponLabel, exact: true }).click();
    return this;
  }
  async expectCoupon(valid: boolean): Promise<void> {
    const message = valid ? this.couponAcceptedMessage : this.couponRejectedMessage;
    await expect(this.page.getByText(message, { exact: true })).toBeVisible();
  }
  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: this.submitOrderLabel }).click();
  }
  async expectOrder(success: boolean): Promise<void> {
    await expect(this.dialog).toContainText(
      success ? this.orderSuccessMessage : this.orderErrorMessage
    );
  }
  async closeModal(): Promise<void> {
    await this.dialog.getByRole('button', { name: this.closeDialogLabel }).click();
  }
  async delete(camera: Readonly<Camera>): Promise<void> {
    await this.item(camera).getByRole('button', { name: this.removeItemLabel }).click();
    await this.dialog.getByRole('button', { name: this.confirmRemovalLabel, exact: true }).click();
  }
}
