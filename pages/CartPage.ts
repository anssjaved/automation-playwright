import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  private checkoutButton = this.page.locator('.check_out');
  private cartItems = this.page.locator('tbody tr');

  async verifyCartNotEmpty() {
    await expect(this.cartItems.first()).toBeVisible();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }
}
