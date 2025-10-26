import { Page } from '@playwright/test';

export class ProductsPage {
  constructor(private page: Page) {}

  private searchBox = this.page.locator('#search_product');
  private searchButton = this.page.locator('#submit_search');
  private firstProductAddButton = this.page.locator('body > section:nth-child(3) > div > div > div.col-sm-9.padding-right > div > div:nth-child(3) > div > div.single-products > div.productinfo.text-center > a').first();
  private continueShoppingButton = this.page.locator('button.close-modal');

  async searchProduct(keyword: string) {
    await this.searchBox.fill(keyword);
    await this.searchButton.click();
  }

  async addFirstProductToCart() {
  await this.firstProductAddButton.first().click();

  const modal = this.page.locator('.modal-content');
  await modal.waitFor({ state: 'visible', timeout: 10000 });

  await this.continueShoppingButton.click();
}

  async goToCart() {
    await this.page.click('a[href="/view_cart"]');
  }
}
