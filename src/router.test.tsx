import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppRouter } from './router';

const mockListResponse = {
  info: { count: 2, pages: 2, next: 'page=2', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.com',
    },
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.com',
    },
  ],
};

function renderWithRoute(initialEntry = '/') {
  const history = createMemoryHistory({ initialEntries: [initialEntry] });
  const testRouter = createAppRouter(history);
  return {
    ...render(<RouterProvider router={testRouter} />),
    router: testRouter,
  };
}

function setupFetchMock() {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

    if (url.includes('/api/character/1')) {
      return Promise.resolve(
        new Response(JSON.stringify(mockListResponse.results[0]), { status: 200 }),
      );
    }

    if (url.includes('/api/character/999')) {
      return Promise.resolve(new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }));
    }

    if (url.includes('name=unknown')) {
      return Promise.resolve(new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }));
    }

    return Promise.resolve(new Response(JSON.stringify(mockListResponse), { status: 200 }));
  });
}
describe('Catalog navigation and search', () => {
  beforeEach(setupFetchMock);
  afterEach(() => vi.restoreAllMocks());

  it('renders catalog list and opens/closes detail route via Outlet', async () => {
    const user = userEvent.setup();
    const { router } = renderWithRoute('/');

    expect(await screen.findByText(/Rick Sanchez/u)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Rick Sanchez/u }));
    expect(await screen.findByText('Status: Alive')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/detail/1');

    await user.click(screen.getByRole('link', { name: /Close/u }));
    expect(screen.queryByText('Status: Alive')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('updates URL search params on search submit and pagination', async () => {
    const user = userEvent.setup();
    const { router } = renderWithRoute('/');

    await screen.findByText(/Rick Sanchez/u);
    await user.type(screen.getByPlaceholderText('Search character...'), 'Rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(router.state.location.search.search).toBe('Rick');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(router.state.location.search.page).toBe(2);
  });
});

describe('Edge cases, About, and 404 routes', () => {
  beforeEach(setupFetchMock);
  afterEach(() => vi.restoreAllMocks());

  it('handles empty search results', async () => {
    const user = userEvent.setup();
    renderWithRoute('/');

    await screen.findByText(/Rick Sanchez/u);
    await user.type(screen.getByPlaceholderText('Search character...'), 'unknown');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No characters found')).toBeInTheDocument();
  });

  it('renders detail error, About page, and 404 route', async () => {
    const user = userEvent.setup();
    renderWithRoute('/detail/999');

    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(
      await screen.findByRole('link', { name: /RS School React Course/u }),
    ).toBeInTheDocument();
  });

  it('renders 404 page on unknown route', async () => {
    renderWithRoute('/non-existent-path');
    expect(await screen.findByText(/404 — Page Not Found/u)).toBeInTheDocument();
  });
});
