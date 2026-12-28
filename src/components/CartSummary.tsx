import type { Product } from '../clients/fakeStore';
import { selectCartCount, useCartStore } from '../store/cartStore';
import { computeCartTotal } from '../utils/cartTotals';

export function CartSummary({ products }: { products: Product[] }) {
  const count = useCartStore(selectCartCount);
  const items = useCartStore((state) => state.items);
  const total = computeCartTotal(items, products);

  return (
    <span>
      Товаров: {count} · Итого: {total.toFixed(2)} $
    </span>
  );
}
