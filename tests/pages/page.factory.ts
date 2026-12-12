import type { Page } from '@playwright/test';
import { CatalogPage } from './catalog-page';
import { CameraPage } from './camera-page';
import { CartPage } from './cart-page';
export class PageFactory {
  constructor(private readonly page: Page) {}
  catalog(): CatalogPage {
    return new CatalogPage(this.page);
  }
  camera(): CameraPage {
    return new CameraPage(this.page);
  }
  cart(): CartPage {
    return new CartPage(this.page);
  }
}
