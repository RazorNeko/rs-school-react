import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from './context/ThemeContext';
import { routeTree } from './router';
import { useCartStore } from './store/cartStore';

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
];

function renderApp() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  useCartStore.persist.clearStorage();
  useCartStore.setState({ items: [] });
  localStorage.removeItem('theme');
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify(products), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('catalog → cart → total', () => {
  it('adds a product, shows the summary and updates the cart total', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByText('Test Backpack')).toBeInTheDocument();
    expect(screen.getByText('Товаров: 0 · Итого: 0.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'В корзину' }));
    expect(screen.getByText('Товаров: 1 · Итого: 100.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Cart' }));
    expect(await screen.findByRole('heading', { name: 'Корзина' })).toBeInTheDocument();
    expect(screen.getByText('Итого: 100.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Увеличить количество' }));
    expect(screen.getByText('Итого: 200.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Уменьшить количество' }));
    expect(screen.getByText('Итого: 100.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(screen.getByText('Корзина пуста')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Товаров: 0 · Итого: 0.00 $')).toBeInTheDocument();
    });
  });
});
