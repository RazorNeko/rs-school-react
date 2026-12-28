import { createContext, useContext, type ReactNode } from 'react';
import type { Product } from '../clients/fakeStore';

const ProductsContext = createContext<Product[] | null>(null);

export function ProductsProvider({
  products,
  children,
}: {
  products: Product[];
  children: ReactNode;
}) {
  return <ProductsContext.Provider value={products}>{children}</ProductsContext.Provider>;
}

export function useCatalogProducts(): Product[] {
  const products = useContext(ProductsContext);
  if (!products) {
    throw new Error('useCatalogProducts must be used within ProductsProvider');
  }
  return products;
}
