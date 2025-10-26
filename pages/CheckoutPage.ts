import { Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}

  private registerLoginLink = this.page.locator('a[href="/login"]',{hasText: 'Register / Login'});
  private checkoutHeader = this.page.locator('h2:has-text("Address Details")');

  async verifyCheckoutPageOrLoginPrompt() {
    if (await this.registerLoginLink.isVisible()) {
      console.log('Login required before checkout');
      await this.registerLoginLink.click();
    } else {
      await expect(this.checkoutHeader).toBeVisible();
    }
  }
}
