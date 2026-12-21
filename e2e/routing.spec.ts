import { expect, test } from '@playwright/test';

const page1Fixture = {
  info: { count: 2, pages: 2, next: 'page=2', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com',
    },
  ],
};

const page2Fixture = {
  info: { count: 2, pages: 2, next: null, prev: 'page=1' },
  results: [
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com',
    },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/character/**', async (route) => {
    const url = route.request().url();
    if (url.endsWith('/api/character/1')) {
      await route.fulfill({ json: page1Fixture.results[0] });
      return;
    }
    if (url.includes('page=2')) {
      await route.fulfill({ json: page2Fixture });
      return;
    }
    await route.fulfill({ json: page1Fixture });
  });
});

test('paginates character list via URL', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Rick Sanchez (Human)')).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/u);
  await expect(page.getByText('Morty Smith (Human)')).toBeVisible();
});

test('filters characters by search query in URL', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Search character...').fill('Rick');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/search=Rick/u);
  await expect(page.getByText('Rick Sanchez (Human)')).toBeVisible();
});

test('opens and closes character detail via Outlet', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Rick Sanchez/u }).click();

  await expect(page).toHaveURL(/\/detail\/1/u);
  await expect(page.getByText('Status: Alive')).toBeVisible();

  await page.getByRole('link', { name: /Close/u }).click();
  await expect(page).not.toHaveURL(/\/detail\/1/u);
});

test('renders 404 page on unknown route', async ({ page }) => {
  await page.goto('/unknown-page');
  await expect(page.getByText('404 — Page Not Found')).toBeVisible();
});
