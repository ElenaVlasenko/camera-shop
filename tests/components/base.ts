import { expect, type Locator, type Page } from '@playwright/test';
export class PageElement {
  constructor(private readonly locator: Locator) {}
  async click(): Promise<this> {
    await this.locator.click();
    return this;
  }
  async fill(value: string): Promise<this> {
    await this.locator.fill(value);
    return this;
  }
  async shouldBeVisible(): Promise<this> {
    await expect(this.locator).toBeVisible();
    return this;
  }
}
export abstract class LoadableComponent {
  constructor(protected readonly page: Page) {}
  abstract waitForLoaded(): Promise<this>;
  protected async load(path: string): Promise<this> {
    await this.page.goto(path);
    return this.waitForLoaded();
  }
}
export class Modal {
  constructor(private readonly page: Page) {}
  private get root(): Locator {
    return this.page.getByRole('dialog');
  }
  async confirmAdd(): Promise<void> {
    await this.root.getByRole('button', { name: 'Добавить в корзину', exact: true }).click();
  }
  async continueShopping(): Promise<void> {
    await this.root.getByRole('link', { name: /Продолжить покупки/ }).click();
  }
  async close(): Promise<void> {
    await this.root.getByRole('button', { name: 'Закрыть попап' }).click();
  }
  async expectText(text: string): Promise<void> {
    await expect(this.root).toContainText(text);
  }
}
