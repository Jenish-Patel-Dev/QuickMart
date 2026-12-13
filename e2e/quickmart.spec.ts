import { expect, test } from '@playwright/test';

test.describe('QuickMart Unified Data Flow E2E Suite', () => {
  test('Scenarios 1, 3, 6 & 7: Buyer checkout -> Warehouse -> Delivery OTP -> Buyer Tracking', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => {
      console.log('PAGEERROR:', err.message);
      errors.push(err.message);
    });

    await page.goto('/products');
    await expect(page.getByRole('heading', { name: 'All Products' })).toBeVisible();

    // Add first product to cart & verify reload persistence
    await page.getByRole('button', { name: 'ADD', exact: true }).first().click();
    await expect(page.getByRole('button', { name: 'Open shopping cart' })).toContainText('1');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Open shopping cart' })).toContainText('1');

    // Place order at checkout
    await page.goto('/checkout');
    await page.getByRole('button', { name: /Confirm & Place Demo Order/i }).click();
    await expect(page).toHaveURL(/\/orders\/ord_/);
    const orderUrl = page.url();
    const orderNumber = (await page.locator('h1').textContent())?.trim() ?? '';
    const otpText = (await page.getByText(/Demo Delivery OTP:/).textContent()) ?? '';
    const otp = otpText.replace(/\D/g, '').slice(-4);
    expect(otp.length).toBe(4);

    // Warehouse starts picking for the exact new order
    await page.goto('/warehouse/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/warehouse\/dashboard/);

    await page.goto('/warehouse/orders');
    await page
      .locator('tr')
      .filter({ hasText: orderNumber })
      .getByRole('button', { name: /Start Picking/i })
      .click();

    await page.goto('/warehouse/picking');
    await page
      .locator('.neu-raised')
      .filter({ hasText: orderNumber })
      .getByRole('button', { name: /Complete Picking/i })
      .click();

    await page.goto('/warehouse/packing');
    await page
      .locator('.neu-raised')
      .filter({ hasText: orderNumber })
      .getByRole('button', { name: /Confirm Pack/i })
      .click();

    // Delivery partner accepts, picks up, marks out for delivery, completes with Demo OTP
    await page.goto('/delivery/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(page).toHaveURL(/\/delivery\/dashboard/);

    await page.goto('/delivery/tasks');
    await page
      .locator('.neu-raised-sm')
      .filter({ hasText: orderNumber })
      .getByRole('button', { name: /Accept Delivery Task/i })
      .click();
    await expect(page).toHaveURL(/\/delivery\/active-order/);

    await page.getByRole('button', { name: /Confirm Pickup/i }).click();
    await page.getByRole('button', { name: /Mark Out for Delivery/i }).click();
    await page.getByLabel('Enter 4-Digit Delivery OTP').fill(otp);
    await page.getByRole('button', { name: /Verify OTP & Complete Delivery/i }).click();

    // Buyer tracking page shows DELIVERED
    await page.goto(orderUrl);
    await expect(page.getByText('DELIVERED', { exact: true }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Scenarios 2, 5 & 9: Seller creates product, Admin approves & edits, Cross-Tab sync updates Buyer without reload', async ({
    context,
  }) => {
    const sellerPage = await context.newPage();
    const buyerPage = await context.newPage();

    await buyerPage.goto('/products?q=SyncStarfruit');
    await expect(buyerPage.getByText('No matching products')).toBeVisible();

    await sellerPage.goto('/seller/login');
    await sellerPage.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(sellerPage).toHaveURL(/\/seller\/dashboard/);

    await sellerPage.goto('/seller/products/new');
    await sellerPage.getByLabel('Product Name').fill('E2E SyncStarfruit');
    await sellerPage.getByLabel('Brand').fill('SyncFarms');
    await sellerPage.getByLabel('Product Description').fill('Fresh starfruit for cross-tab sync test.');
    await sellerPage.getByRole('button', { name: /Submit Product/i }).click();
    await expect(sellerPage).toHaveURL(/\/seller\/products/);

    await sellerPage.goto('/admin/login');
    await sellerPage.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await expect(sellerPage).toHaveURL(/\/admin\/dashboard/);

    await sellerPage.goto('/admin/products');
    await sellerPage.getByPlaceholder('Search products, SKU, brand...').fill('E2E SyncStarfruit');
    await sellerPage.getByRole('button', { name: 'Approve' }).first().click();

    // Cross-tab verification without reload
    await expect(buyerPage.getByText('E2E SyncStarfruit')).toBeVisible({ timeout: 5000 });

    // Admin edits canonical price -> Buyer tab reflects ₹133 automatically
    await sellerPage.getByRole('button', { name: 'Edit' }).first().click();
    await sellerPage.getByLabel('Selling Price (₹)').fill('133');
    await sellerPage.getByRole('button', { name: /Save Canonical Product/i }).click();
    await expect(buyerPage.getByText('₹133')).toBeVisible({ timeout: 5000 });
  });

  test('Scenario 8 & Mobile Responsiveness: Support reply visible in Buyer Tickets & 375px layout clean', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByText('Fresh groceries')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Support logs in and replies specifically to Aarav Sharma's ticket SUP-3001
    await page.goto('/support/login');
    await page.getByRole('button', { name: /One-Click Demo Sign In/i }).click();
    await page.goto('/support/tickets');
    await page
      .locator('.neu-raised-sm')
      .filter({ hasText: 'SUP-3001' })
      .getByRole('button', { name: /Thread/i })
      .click();
    await page
      .getByPlaceholder('Write a customer reply or internal note...')
      .fill('Refund confirmed for buyer view.');
    await page.getByRole('button', { name: /Send Reply/i }).click();

    // Buyer logs in and sees public reply in /tickets, never internal note
    await page.goto('/login');
    await page.getByRole('button', { name: /One-Click Demo Buyer Sign In/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/tickets');
    await expect(page.getByText('Refund confirmed for buyer view.')).toBeVisible();
    await expect(page.getByText('Queued for Admin refund approval.')).not.toBeVisible();
  });
});
