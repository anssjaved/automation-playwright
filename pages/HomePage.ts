import { Page } from '@playwright/test';

export class HomePage {
  constructor(private page: Page) {}

  private productsLink = this.page.locator('a[href="/products"]');

  async goto() {
    await this.page.goto('https://www.automationexercise.com', { waitUntil: 'domcontentloaded' });
  }

  async navigateToProducts() {
    await this.productsLink.click();
  }
}
