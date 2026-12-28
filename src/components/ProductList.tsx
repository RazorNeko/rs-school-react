import type { Product } from '../clients/fakeStore';
import { useCartStore } from '../store/cartStore';

export function ProductList({ products }: { products: Product[] }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div className="product-grid">
      {products.map((product) => (
        <article className="product-card" key={product.id}>
          <img src={product.image} alt={product.title} />
          <h3>{product.title}</h3>
          <p>{product.price.toFixed(2)} $</p>
          <button type="button" onClick={() => addItem(product.id)}>
            В корзину
          </button>
        </article>
      ))}
    </div>
  );
}
