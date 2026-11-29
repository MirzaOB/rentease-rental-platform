import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) => i.productId === item.productId && i.tenureMonths === item.tenureMonths
          );
          if (idx > -1) {
            const updated = [...state.items];
            updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
            return { items: updated };
          }
          return { items: [...state.items, { ...item, quantity: 1 }] };
        }),
      updateQuantity: (productId, tenureMonths, delta) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId && i.tenureMonths === tenureMonths
                ? { ...i, quantity: i.quantity + delta }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (productId, tenureMonths) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.tenureMonths === tenureMonths)
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'rentease-cart' }
  )
);

export default useCartStore;
