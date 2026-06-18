import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, CartItem } from '../types';

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product) => set((state) => {
        const existing = state.items.find(i => i.product_id === product.id);
        if (existing) {
          return { items: state.items.map(i => 
            i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          )};
        }
        return { items: [...state.items, { product_id: product.id, quantity: 1, price_at_addition: product.price }] };
      }),
      removeItem: (productId) => set((state) => ({
        items: state.items.filter(i => i.product_id !== productId)
      })),
      updateQuantity: (productId, qty) => set((state) => ({
        items: state.items.map(i => i.product_id === productId ? { ...i, quantity: Math.max(1, qty) } : i)
      })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'universal-cart-storage' }
  )
);