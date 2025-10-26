import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductsPage } from '../../pages/ProductsPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';

test('E2E: search product, add to cart, and simulate checkout', async ({ page }) => {
  const home = new HomePage(page);
  const products = new ProductsPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  await home.goto();
  await home.navigateToProducts();
  await products.searchProduct('Tshirt');
  await products.addFirstProductToCart();
  await products.goToCart();

  await cart.verifyCartNotEmpty();
  await cart.proceedToCheckout();

  await checkout.verifyCheckoutPageOrLoginPrompt();
});
