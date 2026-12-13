import { expect, test } from '@playwright/test';

test.describe('QuickMart End-to-End Acceptance Suite', () => {
  test('Scenarios 1 & 3: Buyer storefront, catalog, cart persistence & checkout', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByText('Fresh groceries')).toBeVisible();

    // Navigate to catalog & search
    await page.goto('/products');
    await expect(page.getByRole('heading', { name: 'All Products' })).toBeVisible();

    // Add first product to cart
    const addButtons = page.getByRole('button', { name: 'ADD', exact: true });
    await addButtons.first().click();
    await expect(page.getByRole('button', { name: 'Open shopping cart' })).toContainText('1');

    // Reload and verify cart persistence in header badge
    await page.reload();
    await expect(page.getByRole('button', { name: 'Open shopping cart' })).toContainText('1');

    // Go to cart & checkout
    await page.goto('/cart');
    await expect(page.getByRole('heading', { name: /Shopping Cart/i })).toBeVisible();
    await page.goto('/checkout');
    await page.getByRole('button', { name: /Confirm & Place Demo Order/i }).click();
    await expect(page).toHaveURL(/\/orders\/ord_/);
    await expect(page.getByText('Demo Delivery OTP')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Scenarios 2, 4, 5, 6, 7, 8 & 10: Cross-portal workflows & persistence', async ({
    page,
  }) => {
    // 1. Unauthenticated seller dashboard redirects to /seller/login
    await page.goto('/seller/dashboard');
    await expect(page).toHaveURL(/\/seller\/login/);

    // 2. Seller login & create product
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/seller\/dashboard/);

    await page.goto('/seller/products/new');
    await page.getByLabel('Product Name').fill('E2E Fresh Dragonfruit');
    await page.getByLabel('Brand').fill('ExoticFarms');
    await page.getByLabel('Product Description').fill('Vibrant pink dragonfruit rich in antioxidants.');
    await page.getByRole('button', { name: /Submit Product/i }).click();
    await expect(page).toHaveURL(/\/seller\/products/);
    await expect(page.getByText('E2E Fresh Dragonfruit')).toBeVisible();

    // 3. Role isolation: seller cannot open /admin/dashboard
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/unauthorized/);

    // 4. Admin login, approve product & verify Buyer catalog shows it
    await page.goto('/admin/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);

    await page.goto('/admin/products');
    await page.getByPlaceholder('Search products, SKU, brand...').fill('E2E Fresh Dragonfruit');
    await page.getByRole('button', { name: 'Approve' }).first().click();

    await page.goto('/products?q=Dragonfruit');
    await expect(page.getByText('E2E Fresh Dragonfruit')).toBeVisible();

    // 5. Warehouse, Delivery, Support portals
    await page.goto('/warehouse/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/warehouse\/dashboard/);

    await page.goto('/delivery/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/delivery\/dashboard/);

    await page.goto('/support/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/support\/dashboard/);
  });

  test('Scenario 9 & Theme: Mobile 375px responsiveness and dark theme persistence', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByText('Fresh groceries')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Toggle dark mode and verify persistence across reload
    await page.getByRole('button', { name: /Switch to dark mode/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
