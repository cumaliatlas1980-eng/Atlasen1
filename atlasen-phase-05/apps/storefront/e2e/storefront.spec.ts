import { expect, test } from '@playwright/test';

type MockConsent = {
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
  hasDecision: boolean;
  policyVersion: string;
  essential: true;
};

let writes: Array<{ analytics: boolean; personalization: boolean; marketing: boolean }> = [];
let failWrites = false;

const initialConsent: MockConsent = {
  analytics: false,
  personalization: false,
  marketing: false,
  hasDecision: false,
  policyVersion: 'e2e-test-v1',
  essential: true,
};

test.beforeEach(async ({ page }) => {
  writes = [];
  failWrites = false;

  await page.route('**/api/v1/consent', async (route) => {
    const request = route.request();
    if (request.method() === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(initialConsent) });
      return;
    }
    if (request.method() === 'PUT') {
      if (failWrites) {
        await route.abort('failed');
        return;
      }
      const body = request.postDataJSON() as { analytics: boolean; personalization: boolean; marketing: boolean };
      writes.push(body);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ...body, hasDecision: true, policyVersion: 'e2e-test-v1', essential: true }),
      });
      return;
    }
    await route.fulfill({ status: 405, body: 'Method not allowed' });
  });
});

test('homepage is a fashion storefront and all first-party campaign assets load', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/ATLASEN — Contemporary Fashion House/);
  await expect(page.getByRole('heading', { name: /Form follows attitude/i })).toBeVisible();
  await expect(page.locator('.shop-category-card')).toHaveCount(3);
  await expect(page.locator('.shop-product-card')).toHaveCount(5);

  const assets = [
    '/collection-001/hero-editorial.svg',
    '/collection-001/anatomical-heart-hoodie.svg',
    '/collection-001/star-map-heavy-tee.svg',
    '/collection-001/architectural-panel-trouser.svg',
    '/collection-001/sculpted-tailoring-blazer.svg',
    '/collection-001/menswear-overshirt.svg',
  ];
  for (const asset of assets) {
    const response = await request.get(asset);
    expect(response.status(), asset).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
  }
});

test('accept all persists all optional cookie categories', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Tümünü kabul et' }).click();

  expect(writes).toEqual([{ analytics: true, personalization: true, marketing: true }]);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Çerez tercihleri' })).toBeVisible();
});

test('essential-only choice saves every optional category as false', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Yalnızca zorunlu' }).click();

  expect(writes).toEqual([{ analytics: false, personalization: false, marketing: false }]);
  await expect(dialog).toHaveCount(0);
});

test('selected preferences persist only the checked categories', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('checkbox', { name: /Analitik/ }).check();
  await dialog.getByRole('checkbox', { name: /Pazarlama/ }).check();
  await dialog.getByRole('button', { name: 'Seçimlerimi kaydet' }).click();

  expect(writes).toEqual([{ analytics: true, personalization: false, marketing: true }]);
  await expect(dialog).toHaveCount(0);
});

test('failed consent write is understandable and remains retryable', async ({ page }) => {
  failWrites = true;
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Tümünü kabul et' }).click();

  await expect(dialog.getByRole('status')).toContainText('Bağlantı kurulamadı');
  await expect(dialog.getByText('Failed to fetch')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Tümünü kabul et' })).toBeEnabled();
  await expect(dialog.getByRole('checkbox', { name: /Pazarlama/ })).not.toBeChecked();
});

test('mobile storefront has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.getByText('MENÜ', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Kadın', exact: true }).last()).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
