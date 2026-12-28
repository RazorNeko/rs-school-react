import { selectCartCount, useCartStore } from './cartStore';

beforeEach(() => {
  useCartStore.persist.clearStorage();
  useCartStore.setState({ items: [] });
});

describe('cart store', () => {
  it('adds a new item with quantity 1', () => {
    useCartStore.getState().addItem(1);
    expect(useCartStore.getState().items).toEqual([{ id: 1, quantity: 1 }]);
  });

  it('increments quantity when adding an existing item', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(1);
    expect(useCartStore.getState().items).toEqual([{ id: 1, quantity: 2 }]);
  });

  it('does not allow quantity below 1', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().updateQuantity(1, 0);
    useCartStore.getState().updateQuantity(1, -5);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('updates quantity for the matching id only', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().updateQuantity(2, 4);
    expect(useCartStore.getState().items).toEqual([
      { id: 1, quantity: 1 },
      { id: 2, quantity: 4 },
    ]);
  });

  it('removes an item by id', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().removeItem(1);
    expect(useCartStore.getState().items).toEqual([{ id: 2, quantity: 1 }]);
  });

  it('clears the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('cart store — selectors and persistence', () => {
  it('computes total item count with selectCartCount', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    expect(selectCartCount(useCartStore.getState())).toBe(3);
  });

  it('persists only items to localStorage', () => {
    useCartStore.getState().addItem(1);
    const raw = localStorage.getItem('cart-storage');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).state).toEqual({ items: [{ id: 1, quantity: 1 }] });
  });
});
