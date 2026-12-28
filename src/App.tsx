import { Link, Outlet } from '@tanstack/react-router';
import { useProducts } from './hooks/useProducts';
import { ProductsProvider } from './context/ProductsContext';
import { ThemeToggle } from './components/ThemeToggle';
import { CartSummary } from './components/CartSummary';

export function App() {
  const { products, isLoading, error } = useProducts();

  return (
    <>
      <header>
        <Link to="/">Mini-shop</Link> | <ThemeToggle /> | <Link to="/cart">Cart</Link>
        {!isLoading && !error && (
          <>
            {' | '}
            <CartSummary products={products} />
          </>
        )}
      </header>
      <main>
        {isLoading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <ProductsProvider products={products}>
            <Outlet />
          </ProductsProvider>
        )}
      </main>
    </>
  );
}
