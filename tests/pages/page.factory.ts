import type { Page } from '@playwright/test';
import { CatalogPage } from './catalog-page';
import { CameraPage } from './camera-page';
import { CartPage } from './cart-page';

export function createPages(page: Page) {
  return {
    catalog: new CatalogPage(page),
    camera: new CameraPage(page),
    cart: new CartPage(page)
  };
}
