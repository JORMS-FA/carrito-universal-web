import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';

interface UIState {
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  guestMode: boolean;
  setGuestMode: (val: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  authModalOpen: false,
  setAuthModalOpen: (open) => set({ authModalOpen: open }),
  cartDrawerOpen: false,
  setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),
  user: null,
  setUser: (user) => set({ user }),
  guestMode: false,
  setGuestMode: (val) => set({ guestMode: val }),
}));
