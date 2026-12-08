import { test, expect } from '@playwright/test';

test('checkout shows the order total', async ({ page }) => {
  await page.goto('http://localhost:3000/cart');
  await page.waitForTimeout(3000);
  await page.click('#root > div.cart > div:nth-child(3) > button.btn-primary');
  await page.waitForLoadState('networkidle');
  await page.fill('.checkout-form input:nth-child(2)', 'ada@example.com');
  await page.click('.checkout-form .btn-primary');
  await page.waitForTimeout(5000);
  const total = await page.locator('.summary .total').textContent();
  expect(total).toBe('Total: $42.00');
});
