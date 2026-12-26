import { test, expect } from '@playwright/test';

const ROUTES = [
  '/pages/dashboard.html',
  '/pages/projects.html',
  '/pages/quotations.html',
  '/pages/invoices.html',
  '/pages/expenses.html',
  '/pages/payments.html',
  '/pages/reports.html',
  '/pages/team-access.html',
  '/pages/settings.html'
];

for (const route of ROUTES) {
  test(`smoke: ${route} renders without console or page errors`, async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.locator('#sidebar a[aria-current="page"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}