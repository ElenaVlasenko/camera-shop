import { expect } from '@playwright/test';
import { LoadableComponent } from '../components/base';
import type { CameraRef, Coupon } from '../value-objects/entities';
export class CartPage extends LoadableComponent {
  async open(): Promise<this> {
    return this.load('cart');
  }
  async waitForLoaded(): Promise<this> {
    await expect(this.page.getByRole('heading', { name: 'Корзина', exact: true })).toBeVisible();
    return this;
  }
  private item(camera: CameraRef) {
    return this.page.getByTestId(`cart-item-${camera.id}`);
  }
  async count(camera: CameraRef, value: string): Promise<this> {
    await this.item(camera).getByLabel('количество товара', { exact: true }).fill(value);
    await this.item(camera).getByLabel('количество товара', { exact: true }).blur();
    return this;
  }
  async increment(camera: CameraRef): Promise<void> {
    await this.item(camera).getByRole('button', { name: 'увеличить количество товара' }).click();
  }
  async decrement(camera: CameraRef): Promise<void> {
    await this.item(camera).getByRole('button', { name: 'уменьшить количество товара' }).click();
  }
  async expectCount(camera: CameraRef, count: number): Promise<void> {
    await expect(this.item(camera).getByLabel('количество товара', { exact: true })).toHaveValue(
      String(count)
    );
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
  async apply(coupon: Coupon | string): Promise<this> {
    await this.page
      .getByPlaceholder('Введите промокод')
      .fill(typeof coupon === 'string' ? coupon : coupon.code);
    await this.page.getByRole('button', { name: 'Применить', exact: true }).click();
    return this;
  }
  async expectCoupon(valid: boolean): Promise<void> {
    await expect(
      this.page.getByText(valid ? 'Промокод принят!' : 'Промокод неверный', { exact: true })
    ).toBeVisible();
  }
  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Оформить заказ' }).click();
  }
  async expectOrderDisabled(): Promise<void> {
    await expect(this.page.getByRole('button', { name: 'Оформить заказ' })).toBeDisabled();
  }
  async expectOrder(success: boolean): Promise<void> {
    await expect(this.page.getByRole('dialog')).toContainText(
      success ? 'Спасибо за покупку' : 'При создании заказа произошла ошибка'
    );
  }
  async closeModal(): Promise<void> {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Закрыть попап' }).click();
  }
  async delete(camera: CameraRef, confirm: boolean): Promise<void> {
    await this.item(camera).getByRole('button', { name: 'Удалить товар' }).click();
    await this.page
      .getByRole('dialog')
      .getByRole('button', { name: confirm ? 'Удалить' : 'Закрыть попап', exact: true })
      .click();
  }
}
