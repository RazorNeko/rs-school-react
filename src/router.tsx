import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { App } from './App';
import { useCatalogProducts } from './context/ProductsContext';
import { ProductList } from './components/ProductList';
import { CartPage } from './components/CartPage';

const rootRoute = createRootRoute({
  component: App,
});

function CatalogRoute() {
  const products = useCatalogProducts();
  return <ProductList products={products} />;
}

function CartRoute() {
  const products = useCatalogProducts();
  return <CartPage products={products} />;
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: CatalogRoute,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartRoute,
});

export const routeTree = rootRoute.addChildren([indexRoute, cartRoute]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
