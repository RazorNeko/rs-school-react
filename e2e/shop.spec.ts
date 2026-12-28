import { expect, test } from '@playwright/test';

const products = [
  {
    id: 1,
    title: 'Test Backpack',
    price: 100,
    description: 'A backpack',
    category: 'bags',
    image: 'https://example.com/bag.png',
    rating: { rate: 4, count: 2 },
  },
  {
    id: 2,
    title: 'Test Mug',
    price: 50,
    description: 'A mug',
    category: 'home',
    image: 'https://example.com/mug.png',
    rating: { rate: 5, count: 1 },
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('**/products*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(products),
    }),
  );
});

test('adds a product to the cart and shows the summary', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  await page.getByRole('button', { name: 'В корзину' }).first().click();

  await expect(page.getByText('Товаров: 1 · Итого: 100.00 $')).toBeVisible();
});

test('changes quantity and removes a cart item', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await page.getByRole('link', { name: 'Cart' }).click();

  await expect(page.getByRole('heading', { name: 'Корзина' })).toBeVisible();
  await expect(page.getByText('Итого: 100.00 $', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Увеличить количество' }).click();
  await expect(page.getByText('Итого: 200.00 $', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Уменьшить количество' }).click();
  await expect(page.getByText('Итого: 100.00 $', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByText('Корзина пуста')).toBeVisible();
});

test('keeps the cart across navigation and reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'В корзину' }).first().click();

  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByText('Test Backpack')).toBeVisible();

  await page.getByRole('link', { name: 'Mini-shop' }).click();
  await expect(page.getByText('Товаров: 1 · Итого: 100.00 $')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Товаров: 1 · Итого: 100.00 $')).toBeVisible();

  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByText('Итого: 100.00 $', { exact: true })).toBeVisible();
});

test('toggles the theme and remembers it after reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Light theme' })).toBeVisible();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Light theme' })).toBeVisible();
});
