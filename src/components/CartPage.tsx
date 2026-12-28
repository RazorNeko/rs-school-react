import type { Product } from '../clients/fakeStore';
import { useCartStore, type CartItem } from '../store/cartStore';
import { buildProductMap, computeCartTotal } from '../utils/cartTotals';

function CartRow({ item, product }: { item: CartItem; product?: Product }) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <li>
      <span>
        {product ? product.title : `Товар #${item.id}`} —{' '}
        {product ? `${product.price.toFixed(2)} $` : '—'}
      </span>
      <button
        type="button"
        aria-label="Уменьшить количество"
        onClick={() => updateQuantity(item.id, item.quantity - 1)}
      >
        −
      </button>
      <span>{item.quantity}</span>
      <button
        type="button"
        aria-label="Увеличить количество"
        onClick={() => updateQuantity(item.id, item.quantity + 1)}
      >
        +
      </button>
      <button type="button" onClick={() => removeItem(item.id)}>
        Удалить
      </button>
    </li>
  );
}

export function CartPage({ products }: { products: Product[] }) {
  const items = useCartStore((state) => state.items);
  const byId = buildProductMap(products);
  const total = computeCartTotal(items, products);

  if (items.length === 0) {
    return <p>Корзина пуста</p>;
  }

  return (
    <section>
      <h2>Корзина</h2>
      <ul className="cart-list">
        {items.map((item) => (
          <CartRow key={item.id} item={item} product={byId.get(item.id)} />
        ))}
      </ul>
      <p>
        <strong>Итого: {total.toFixed(2)} $</strong>
      </p>
    </section>
  );
}
