import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, ProductInsert } from '../../types';
import { supabase } from '../supabase';

interface ProductStoreState {
  products: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: (userId: string) => Promise<void>;
  addProduct: (userId: string, product: ProductInsert) => Promise<void>;
  updateProduct: (productId: string, updates: Partial<ProductInsert>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  getProductById: (productId: string) => Product | undefined;
  guestProducts: Product[];
  addGuestProduct: (product: ProductInsert) => void;
  updateGuestProduct: (productId: string, updates: Partial<ProductInsert>) => void;
  deleteGuestProduct: (productId: string) => void;
  migrateGuestProducts: (userId: string) => Promise<void>;
}

export const useProductStore = create<ProductStoreState>()(
  persist(
    (set, get) => ({
      products: [],
      loading: false,
      error: null,

      fetchProducts: async (userId) => {
        set({ loading: true, error: null });
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        if (error) {
          set({ error: error.message, loading: false });
        } else {
          set({ products: data as Product[], loading: false });
        }
      },

      addProduct: async (userId, product) => {
        set({ loading: true, error: null });
        const { error } = await supabase
          .from('products')
          .insert({ ...product, user_id: userId })
          .select()
          .single();
        if (error) {
          set({ error: error.message, loading: false });
        } else {
          await get().fetchProducts(userId);
        }
      },

      updateProduct: async (productId, updates) => {
        set({ loading: true, error: null });
        const { error } = await supabase
          .from('products')
          .update(updates)
          .eq('id', productId);
        if (error) {
          set({ error: error.message, loading: false });
        } else {
          const { products } = get();
          const target = products.find(p => p.id === productId);
          if (target) {
            await get().fetchProducts(target.user_id);
          } else {
            set({ loading: false });
          }
        }
      },

      deleteProduct: async (productId) => {
        set({ loading: true, error: null });
        const { products } = get();
        const target = products.find(p => p.id === productId);
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', productId);
        if (error) {
          set({ error: error.message, loading: false });
        } else if (target) {
          await get().fetchProducts(target.user_id);
        } else {
          set({ loading: false });
        }
      },

      getProductById: (productId) => {
        return get().products.find(p => p.id === productId);
      },

      guestProducts: [],

      addGuestProduct: (product) => {
        const now = new Date().toISOString();
        const newProduct: Product = {
          id: crypto.randomUUID(),
          user_id: '',
          local_id: null,
          title: product.title,
          url: product.url ?? '',
          brand: product.brand ?? '',
          image_url: product.image_url ?? '',
          price: product.price ?? 0,
          currency: product.currency ?? 'USD',
          category: product.category ?? '',
          priority: (product.priority ?? 'Media') as Product['priority'],
          status: (product.status ?? 'Por revisar') as Product['status'],
          reminder_date: product.reminder_date ?? null,
          rating: product.rating ?? 0,
          summary_md: product.summary_md ?? '',
          notes: product.notes ?? '',
          source_store: product.source_store ?? '',
          comparison_group_id: null,
          quality: product.quality ?? 0,
          pros: product.pros ?? '',
          contras: product.contras ?? '',
          score: product.score ?? 0,
          price_alert_enabled: product.price_alert_enabled ?? false,
          price_alert_threshold: product.price_alert_threshold ?? 0,
          price_history: product.price_history ?? '',
          created_at: now,
          updated_at: now,
        };
        set((state) => ({ guestProducts: [...state.guestProducts, newProduct] }));
      },

      updateGuestProduct: (productId, updates) => {
        set((state) => ({
          guestProducts: state.guestProducts.map((p) =>
            p.id === productId
              ? { ...p, ...updates, updated_at: new Date().toISOString() }
              : p
          ),
        }));
      },

      deleteGuestProduct: (productId) => {
        set((state) => ({
          guestProducts: state.guestProducts.filter((p) => p.id !== productId),
        }));
      },

      migrateGuestProducts: async (userId) => {
        const { guestProducts } = get();
        for (const product of guestProducts) {
          const { title, url, brand, image_url, price, currency, category, priority, status, reminder_date, rating, summary_md, notes, source_store, quality, pros, contras, score, price_alert_enabled, price_alert_threshold, price_history } = product;
          await supabase
            .from('products')
            .insert({
              title,
              url,
              brand,
              image_url,
              price,
              currency,
              category,
              priority,
              status,
              reminder_date,
              rating,
              summary_md,
              notes,
              source_store,
              quality,
              pros,
              contras,
              score,
              price_alert_enabled,
              price_alert_threshold,
              price_history,
              user_id: userId,
            })
            .select()
            .single();
        }
        set({ guestProducts: [] });
      },
    }),
    {
      name: 'carrito-products',
      partialize: (state) => ({ guestProducts: state.guestProducts }),
    }
  )
);
