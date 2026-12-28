import type { Product } from '../clients/fakeStore';
import type { CartItem } from '../store/cartStore';

export function buildProductMap(products: Product[]): Map<number, Product> {
  return new Map(products.map((product) => [product.id, product]));
}

export function computeCartTotal(items: CartItem[], products: Product[]): number {
  const byId = buildProductMap(products);
  return items.reduce((sum, item) => sum + (byId.get(item.id)?.price ?? 0) * item.quantity, 0);
}
